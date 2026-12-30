import { emitUserEvent } from './realtime';
import { Env, User } from './types';
import { getUserFromRequest } from './auth';
import { moderatePostImages } from './functions/moderation';
import { isValidItunesTrackId } from './functions/itunes';
import { detectLanguage } from './languages';
import { createNotification, removeNotification } from './notifications';
import { adjustAffinity } from './recommendations';
import {
  acquireCooldownAtomic,
  checkContentLength,
  consumeRateLimitAtomic,
  getClientIp,
  hasAdminPermission,
  parsePositiveId,
  PUBLIC_STORY_CACHE_CONTROL,
  purgePublicMediaEdgeCache,
  readJsonWithLimit,
  validateImageBytes,
} from './security';

const MAX_STORY_IMAGE_SIZE = 5 * 1024 * 1024;
const STORY_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ACTIVE_STORIES_PER_USER = 30;
const MIN_STORY_ASPECT = 0.45;
const MAX_STORY_ASPECT = 1.95;
const STORY_LIKE_AFFINITY = 3;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export interface SerializedStoryMusic {
  id: string;
  title: string;
  artist: string;
  cover_hash: string;
  start: number;
  end: number;
}

export interface SerializedStoryViewer {
  userId: number;
  username: string;
  displayName: string;
  avatarKey: string;
  isVerified: boolean;
  viewedAt: number;
  liked: boolean;
}

export interface SerializedStoryItem {
  id: string;
  imageKey: string;
  imageUrl: string;
  createdAt: number;
  expiresAt: number;
  authorId: number;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatar: string;
  authorVerified: boolean;
  music: SerializedStoryMusic | null;
  liked: boolean;
  viewedByMe: boolean;
  canDelete: boolean;
  viewersCount?: number;
  viewers?: SerializedStoryViewer[];
}

export interface FollowedStoryGroup {
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarKey: string;
    isVerified: boolean;
  };
  stories: SerializedStoryItem[];
  allSeen: boolean;
  latestCreatedAt: number;
  rankScore: number;
}

export interface StoryAuthorSignals {
  affinity: number;
  lastChatAt: number;
  followsBack: boolean;
}

interface StoryDbRow {
  id: number;
  user_id: number;
  image_key: string;
  music_id?: string | null;
  music_title?: string | null;
  music_artist?: string | null;
  music_cover?: string | null;
  music_start?: number | null;
  music_end?: number | null;
  created_at: string;
  expires_at: string;
  author_username: string;
  author_display_name: string | null;
  author_avatar_key: string | null;
  author_is_verified: number | boolean;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'private, no-store',
    },
  });
}

function jsonError(message: string, status: number, extra: Record<string, unknown> = {}): Response {
  return jsonResponse({ success: false, error: message, ...extra }, status);
}

export function parseDbTimestampMs(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const s = String(raw || '').trim();
  if (!s) return 0;
  const iso = s.includes('T')
    ? s.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(s)
      ? s
      : `${s}Z`
    : `${s.replace(' ', 'T')}Z`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function parseStoryMusicFromForm(form: FormData):
  | { ok: true; music: SerializedStoryMusic | null }
  | { ok: false; error: string } {
  const rawId = typeof form.get('music_id') === 'string' ? (form.get('music_id') as string).trim() : '';
  if (!rawId) return { ok: true, music: null };
  if (!isValidItunesTrackId(rawId)) {
    return { ok: false, error: 'Invalid track id' };
  }
  const title = typeof form.get('music_title') === 'string' ? (form.get('music_title') as string).trim().slice(0, 140) : '';
  const artist = typeof form.get('music_artist') === 'string' ? (form.get('music_artist') as string).trim().slice(0, 140) : '';
  if (!title) return { ok: false, error: 'Invalid track metadata' };
  const rawCover = typeof form.get('music_cover') === 'string' ? (form.get('music_cover') as string).trim() : '';
  const cover = rawCover && isValidItunesTrackId(rawCover) ? rawCover : rawId;
  const rawStart = Number(form.get('music_start') || 0);
  const rawEnd = Number(form.get('music_end') || 15);
  let start = Number.isFinite(rawStart) && rawStart >= 0 && rawStart <= 30 ? Math.round(rawStart * 10) / 10 : 0;
  let end = Number.isFinite(rawEnd) && rawEnd > start && rawEnd <= 31 ? Math.round(rawEnd * 10) / 10 : Math.min(30, start + 15);
  if (end - start > 15.5) end = Math.min(30, Math.round((start + 15) * 10) / 10);
  if (end - start < 4.5) end = Math.min(30, start + 15);
  if (start >= end) {
    start = 0;
    end = 15;
  }
  return {
    ok: true,
    music: {
      id: rawId,
      title,
      artist,
      cover_hash: cover,
      start,
      end,
    },
  };
}

export async function pruneExpiredStories(env: Env, force = false): Promise<void> {
  try {
    if (!force) {
      const ok = await acquireCooldownAtomic(env, 'stories:gc', 300);
      if (!ok) return;
    }
    const nowIso = new Date().toISOString();
    const expired = await env.DB.prepare(
      'SELECT id, image_key FROM stories WHERE expires_at <= ? LIMIT 25',
    )
      .bind(nowIso)
      .all<{ id: number; image_key: string }>();

    const rows = expired.results || [];
    if (rows.length === 0) return;

    const expiredKeys = rows
      .map((r) => r.image_key)
      .filter((k): k is string => Boolean(k && k.startsWith('stories/')));
    await Promise.all(expiredKeys.map((k) => env.STORAGE.delete(k).catch(() => {})));
    await purgePublicMediaEdgeCache(expiredKeys);

    const ids = rows.map((r) => Number(r.id)).filter((id) => Number.isInteger(id) && id > 0);
    if (ids.length > 0) {
      const ph = ids.map((_, idx) => `?${idx + 1}`).join(', ');
      await env.DB.prepare(`DELETE FROM stories WHERE id IN (${ph})`)
        .bind(...ids)
        .run();
    }
  } catch {}
}

async function hydrateStoriesForRows(
  env: Env,
  rows: StoryDbRow[],
  viewerUserId: number,
  canDeleteAny: boolean,
): Promise<SerializedStoryItem[]> {
  if (!rows || rows.length === 0) return [];

  const storyIds = Array.from(new Set(rows.map((r) => Number(r.id)).filter((id) => Number.isInteger(id) && id > 0)));
  const ownStoryIds = viewerUserId > 0
    ? rows.filter((r) => Number(r.user_id) === viewerUserId).map((r) => Number(r.id))
    : [];

  const likedByMeSet = new Set<number>();
  const viewedByMeSet = new Set<number>();
  const viewersByStory = new Map<number, SerializedStoryViewer[]>();

  if (viewerUserId > 0 && storyIds.length > 0) {
    const ph = storyIds.map((_, idx) => `?${idx + 2}`).join(', ');
    const [likesRes, viewsRes] = await Promise.all([
      env.DB.prepare(`SELECT story_id FROM story_likes WHERE user_id = ?1 AND story_id IN (${ph})`)
        .bind(viewerUserId, ...storyIds)
        .all<{ story_id: number }>(),
      env.DB.prepare(`SELECT story_id FROM story_views WHERE viewer_id = ?1 AND story_id IN (${ph})`)
        .bind(viewerUserId, ...storyIds)
        .all<{ story_id: number }>(),
    ]);
    for (const r of likesRes.results || []) likedByMeSet.add(Number(r.story_id));
    for (const r of viewsRes.results || []) viewedByMeSet.add(Number(r.story_id));
  }

  if (ownStoryIds.length > 0 && viewerUserId > 0) {
    const phOwn = ownStoryIds.map((_, idx) => `?${idx + 2}`).join(', ');
    const [viewRowsRes, likeRowsRes] = await Promise.all([
      env.DB.prepare(
        `SELECT sv.story_id, sv.viewer_id, sv.viewed_at,
                u.username, u.display_name, u.avatar_key, u.is_verified
         FROM story_views sv
         JOIN users u ON u.id = sv.viewer_id
         WHERE sv.viewer_id != ?1 AND sv.story_id IN (${phOwn})
         ORDER BY sv.viewed_at DESC`,
      )
        .bind(viewerUserId, ...ownStoryIds)
        .all<{
          story_id: number;
          viewer_id: number;
          viewed_at: string;
          username: string;
          display_name: string | null;
          avatar_key: string | null;
          is_verified: number | boolean;
        }>(),
      env.DB.prepare(
        `SELECT story_id, user_id
         FROM story_likes
         WHERE user_id != ?1 AND story_id IN (${phOwn})`,
      )
        .bind(viewerUserId, ...ownStoryIds)
        .all<{ story_id: number; user_id: number }>(),
    ]);

    const likedPairSet = new Set<string>();
    for (const lr of likeRowsRes.results || []) {
      likedPairSet.add(`${Number(lr.story_id)}:${Number(lr.user_id)}`);
    }

    for (const vr of viewRowsRes.results || []) {
      const sid = Number(vr.story_id);
      const vid = Number(vr.viewer_id);
      if (!viewersByStory.has(sid)) viewersByStory.set(sid, []);
      viewersByStory.get(sid)!.push({
        userId: vid,
        username: vr.username,
        displayName: vr.display_name || vr.username,
        avatarKey: vr.avatar_key || '',
        isVerified: Boolean(vr.is_verified),
        viewedAt: parseDbTimestampMs(vr.viewed_at),
        liked: likedPairSet.has(`${sid}:${vid}`),
      });
    }
    for (const [, list] of viewersByStory) {
      list.sort((a, b) => {
        if (a.liked !== b.liked) return a.liked ? -1 : 1;
        return b.viewedAt - a.viewedAt;
      });
    }
  }

  return rows.map((r) => {
    const sidNum = Number(r.id);
    const createdMs = parseDbTimestampMs(r.created_at) || Date.now();
    const expiresMs = parseDbTimestampMs(r.expires_at) || createdMs + STORY_TTL_MS;
    const isOwn = viewerUserId > 0 && Number(r.user_id) === viewerUserId;
    const music: SerializedStoryMusic | null = r.music_id
      ? {
          id: String(r.music_id),
          title: String(r.music_title || ''),
          artist: String(r.music_artist || ''),
          cover_hash: String(r.music_cover || r.music_id),
          start: typeof r.music_start === 'number' && Number.isFinite(r.music_start) ? r.music_start : 0,
          end: typeof r.music_end === 'number' && Number.isFinite(r.music_end) ? r.music_end : 15,
        }
      : null;

    const item: SerializedStoryItem = {
      id: String(sidNum),
      imageKey: r.image_key,
      imageUrl: `/media/${encodeURIComponent(r.image_key)}`,
      createdAt: createdMs,
      expiresAt: expiresMs,
      authorId: Number(r.user_id),
      authorUsername: r.author_username,
      authorDisplayName: r.author_display_name || r.author_username,
      authorAvatar: r.author_avatar_key || '',
      authorVerified: Boolean(r.author_is_verified),
      music,
      liked: likedByMeSet.has(sidNum),
      viewedByMe: viewedByMeSet.has(sidNum),
      canDelete: isOwn || canDeleteAny,
    };

    if (isOwn) {
      const viewersList = viewersByStory.get(sidNum) || [];
      item.viewers = viewersList;
      item.viewersCount = viewersList.length;
    }

    return item;
  });
}

export function scoreStoryAuthor(signals: StoryAuthorSignals, latestCreatedAt: number, nowMs: number): number {
  const affinity = signals.affinity > 0
    ? 4 * Math.min(1, Math.log1p(signals.affinity) / Math.log1p(50))
    : Math.max(-1.5, signals.affinity * 0.3);
  const chat = signals.lastChatAt > 0
    ? 3 * Math.exp(-Math.max(0, nowMs - signals.lastChatAt) / (7 * DAY_MS))
    : 0;
  const freshness = 2.5 * Math.exp(-Math.max(0, nowMs - latestCreatedAt) / (8 * HOUR_MS));
  return Math.round((affinity + chat + (signals.followsBack ? 1.2 : 0) + freshness) * 1000) / 1000;
}

async function loadStoryAuthorSignals(
  env: Env,
  viewerId: number,
  authorIds: number[],
  nowMs: number,
): Promise<Map<number, StoryAuthorSignals>> {
  const out = new Map<number, StoryAuthorSignals>();
  for (const id of authorIds) out.set(id, { affinity: 0, lastChatAt: 0, followsBack: false });
  if (authorIds.length === 0) return out;
  const ph = authorIds.map((_, idx) => `?${idx + 2}`).join(', ');

  await Promise.all([
    env.DB.prepare(
      `SELECT author_id, affinity_score, updated_at FROM user_affinity WHERE user_id = ?1 AND author_id IN (${ph})`,
    )
      .bind(viewerId, ...authorIds)
      .all<{ author_id: number; affinity_score: number; updated_at: string }>()
      .then((res) => {
        for (const r of res.results || []) {
          const entry = out.get(Number(r.author_id));
          const raw = Number(r.affinity_score);
          if (!entry || !Number.isFinite(raw)) continue;
          const ageDays = Math.max(0, nowMs - (parseDbTimestampMs(r.updated_at) || nowMs)) / DAY_MS;
          entry.affinity = raw / (1 + ageDays / 14);
        }
      })
      .catch(() => {}),
    env.DB.prepare(
      `SELECT follower_id FROM follows WHERE following_id = ?1 AND follower_id IN (${ph})`,
    )
      .bind(viewerId, ...authorIds)
      .all<{ follower_id: number }>()
      .then((res) => {
        for (const r of res.results || []) {
          const entry = out.get(Number(r.follower_id));
          if (entry) entry.followsBack = true;
        }
      })
      .catch(() => {}),
    env.DB.prepare(
      `SELECT user2_id AS partner_id, last_message_at FROM conversations
       WHERE user1_id = ?1 AND user2_id IN (${ph})
         AND request_status = 'accepted' AND user1_hidden = 0 AND last_message_id IS NOT NULL
       UNION ALL
       SELECT user1_id AS partner_id, last_message_at FROM conversations
       WHERE user2_id = ?1 AND user1_id IN (${ph})
         AND request_status = 'accepted' AND user2_hidden = 0 AND last_message_id IS NOT NULL`,
    )
      .bind(viewerId, ...authorIds)
      .all<{ partner_id: number; last_message_at: string }>()
      .then((res) => {
        for (const r of res.results || []) {
          const entry = out.get(Number(r.partner_id));
          if (entry) entry.lastChatAt = Math.max(entry.lastChatAt, parseDbTimestampMs(r.last_message_at));
        }
      })
      .catch(() => {}),
  ]);
  return out;
}

export async function getStoriesFeedForUser(
  env: Env,
  currentUserId: number,
  canDeleteAny: boolean,
): Promise<{
  ownStories: SerializedStoryItem[];
  followedGroups: FollowedStoryGroup[];
}> {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const rowsRes = await env.DB.prepare(
    `SELECT s.id, s.user_id, s.image_key,
            s.music_id, s.music_title, s.music_artist, s.music_cover, s.music_start, s.music_end,
            s.created_at, s.expires_at,
            u.username AS author_username, u.display_name AS author_display_name,
            u.avatar_key AS author_avatar_key, u.is_verified AS author_is_verified
     FROM stories s
     JOIN users u ON u.id = s.user_id
     WHERE s.expires_at > ?1
       AND (
         s.user_id = ?2
         OR EXISTS (SELECT 1 FROM follows f WHERE f.follower_id = ?2 AND f.following_id = s.user_id)
       )
     ORDER BY s.created_at DESC, s.id DESC
     LIMIT 400`,
  )
    .bind(nowIso, currentUserId)
    .all<StoryDbRow>();

  const hydrated = await hydrateStoriesForRows(env, (rowsRes.results || []).slice().reverse(), currentUserId, canDeleteAny);
  const ownStories: SerializedStoryItem[] = [];
  const byAuthor = new Map<number, SerializedStoryItem[]>();

  for (const st of hydrated) {
    if (st.authorId === currentUserId) {
      ownStories.push(st);
    } else {
      if (!byAuthor.has(st.authorId)) byAuthor.set(st.authorId, []);
      byAuthor.get(st.authorId)!.push(st);
    }
  }

  const signals = await loadStoryAuthorSignals(env, currentUserId, Array.from(byAuthor.keys()), nowMs);
  const followedGroups: FollowedStoryGroup[] = [];
  for (const [uid, list] of byAuthor) {
    if (!list.length) continue;
    const first = list[0];
    let latest = 0;
    let allSeen = true;
    for (const s of list) {
      if (s.createdAt > latest) latest = s.createdAt;
      if (!s.viewedByMe) allSeen = false;
    }
    followedGroups.push({
      user: {
        id: uid,
        username: first.authorUsername,
        displayName: first.authorDisplayName,
        avatarKey: first.authorAvatar,
        isVerified: first.authorVerified,
      },
      stories: list,
      allSeen,
      latestCreatedAt: latest,
      rankScore: scoreStoryAuthor(signals.get(uid)!, latest, nowMs),
    });
  }

  followedGroups.sort((a, b) => {
    if (a.allSeen !== b.allSeen) return a.allSeen ? 1 : -1;
    if (a.rankScore !== b.rankScore) return b.rankScore - a.rankScore;
    return b.latestCreatedAt - a.latestCreatedAt;
  });

  return { ownStories, followedGroups };
}

export async function handleCreateStory(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const burstAllowed = await consumeRateLimitAtomic(env, `story:burst:${currentUser.id}`, 15, 60);
  if (!burstAllowed) {
    return jsonError('Too many requests', 429);
  }

  if (!checkContentLength(request, MAX_STORY_IMAGE_SIZE + 131072)) {
    return jsonError('File too large', 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError('Bad request', 400);
  }

  const file = form.get('image');
  if (!file || typeof file === 'string') {
    return jsonError('Image required', 400);
  }
  if (file.size <= 0 || file.size > MAX_STORY_IMAGE_SIZE) {
    return jsonError('Max image size is 5 MB', 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength <= 0 || bytes.byteLength > MAX_STORY_IMAGE_SIZE) {
    return jsonError('Max image size is 5 MB', 400);
  }

  const detected = validateImageBytes(bytes);
  if (!detected) {
    return jsonError('Only JPEG, PNG, and WEBP are allowed', 400);
  }
  const ratio = detected.width / detected.height;
  if (!Number.isFinite(ratio) || ratio < MIN_STORY_ASPECT || ratio > MAX_STORY_ASPECT) {
    return jsonError('Invalid story image aspect ratio', 400);
  }

  const musicParsed = parseStoryMusicFromForm(form);
  if (!musicParsed.ok) {
    return jsonError(musicParsed.error, 400);
  }

  const modResult = await moderatePostImages(
    env,
    currentUser.id,
    getClientIp(request),
    [{ bytes, mime: detected.mime }],
    detectLanguage(request),
  );
  if (!modResult.ok) {
    return jsonResponse({ success: false, code: modResult.code, error: modResult.error }, modResult.status);
  }

  const cdAllowed = await acquireCooldownAtomic(env, `story:cd:${currentUser.id}`, 3);
  if (!cdAllowed) {
    return jsonError('Please wait a few seconds before publishing another story', 429);
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const expiresIso = new Date(nowMs + STORY_TTL_MS).toISOString();

  const activeCntRow = await env.DB.prepare(
    'SELECT COUNT(*) AS cnt FROM stories WHERE user_id = ?1 AND expires_at > ?2',
  )
    .bind(currentUser.id, nowIso)
    .first<{ cnt: number }>();
  if (Number(activeCntRow?.cnt || 0) >= MAX_ACTIVE_STORIES_PER_USER) {
    return jsonError('Active story limit reached', 429);
  }

  const uid = crypto.randomUUID().slice(0, 10);
  const imageKey = `stories/${currentUser.id}_${nowMs}_${uid}.${detected.ext}`;

  await env.STORAGE.put(imageKey, bytes, {
    httpMetadata: {
      contentType: detected.mime,
      cacheControl: PUBLIC_STORY_CACHE_CONTROL,
    },
  });

  const m = musicParsed.music;
  const ins = await env.DB.prepare(
    `INSERT INTO stories (
       user_id, image_key,
       music_id, music_title, music_artist, music_cover, music_start, music_end,
       created_at, expires_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      currentUser.id,
      imageKey,
      m ? m.id : null,
      m ? m.title : null,
      m ? m.artist : null,
      m ? m.cover_hash : null,
      m ? m.start : null,
      m ? m.end : null,
      nowIso,
      expiresIso,
    )
    .run();

  const storyId = Number(ins.meta?.last_row_id || 0);
  if (!storyId) {
    await env.STORAGE.delete(imageKey).catch(() => {});
    return jsonError('Failed to save story', 500);
  }

  await pruneExpiredStories(env);

  const storyItem: SerializedStoryItem = {
    id: String(storyId),
    imageKey,
    imageUrl: `/media/${encodeURIComponent(imageKey)}`,
    createdAt: nowMs,
    expiresAt: nowMs + STORY_TTL_MS,
    authorId: Number(currentUser.id),
    authorUsername: currentUser.username,
    authorDisplayName: currentUser.display_name || currentUser.username,
    authorAvatar: currentUser.avatar_key || '',
    authorVerified: Boolean(currentUser.is_verified),
    music: m,
    liked: false,
    viewedByMe: false,
    canDelete: true,
    viewers: [],
    viewersCount: 0,
  };

  return jsonResponse({ success: true, story: storyItem }, 201);
}

export async function handleGetStoriesFeed(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const allowed = await consumeRateLimitAtomic(env, `story:feed:${currentUser.id}`, 90, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  await pruneExpiredStories(env);
  const feed = await getStoriesFeedForUser(env, currentUser.id, hasAdminPermission(currentUser, env, 'posts.delete'));
  return jsonResponse({
    success: true,
    currentUserId: Number(currentUser.id),
    ownStories: feed.ownStories,
    followedGroups: feed.followedGroups,
  });
}

export async function handleGetStoryRings(request: Request, env: Env, url: URL): Promise<Response> {
  const viewer = await getUserFromRequest(env, request);
  const viewerId = viewer ? Number(viewer.id) : 0;
  const rlKey = viewerId > 0 ? `story:rings:u:${viewerId}` : `story:rings:ip:${getClientIp(request)}`;
  const allowed = await consumeRateLimitAtomic(env, rlKey, 90, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const rawIds = (url.searchParams.get('user_ids') || '').trim();
  const rawNames = (url.searchParams.get('usernames') || '').trim();

  const userIds = Array.from(
    new Set(
      rawIds
        .split(',')
        .map((s) => parsePositiveId(s.trim()))
        .filter((id): id is number => id !== null),
    ),
  ).slice(0, 100);

  const usernames = Array.from(
    new Set(
      rawNames
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter((s) => /^[a-z0-9._]{1,30}$/.test(s)),
    ),
  ).slice(0, 100);

  if (userIds.length === 0 && usernames.length === 0) {
    return jsonResponse({ success: true, rings: [] });
  }

  const nowIso = new Date().toISOString();
  const params: unknown[] = [nowIso];
  const conditions: string[] = [];

  if (userIds.length > 0) {
    const ph = userIds.map((id) => {
      params.push(id);
      return `?${params.length}`;
    }).join(', ');
    conditions.push(`u.id IN (${ph})`);
  }
  if (usernames.length > 0) {
    const ph = usernames.map((name) => {
      params.push(name);
      return `?${params.length}`;
    }).join(', ');
    conditions.push(`LOWER(u.username) IN (${ph})`);
  }

  const rowsRes = await env.DB.prepare(
    `SELECT s.id, s.user_id, u.username, s.created_at
     FROM stories s
     JOIN users u ON u.id = s.user_id
     WHERE s.expires_at > ?1 AND (${conditions.join(' OR ')})
     ORDER BY s.created_at ASC, s.id ASC`,
  )
    .bind(...params)
    .all<{ id: number; user_id: number; username: string; created_at: string }>();

  const rows = rowsRes.results || [];
  if (rows.length === 0) {
    return jsonResponse({ success: true, rings: [] });
  }

  const storyIds = rows.map((r) => Number(r.id));
  const seenSet = new Set<number>();
  if (viewerId > 0 && storyIds.length > 0) {
    const ph = storyIds.map((_, idx) => `?${idx + 2}`).join(', ');
    const seenRes = await env.DB.prepare(
      `SELECT story_id FROM story_views WHERE viewer_id = ?1 AND story_id IN (${ph})`,
    )
      .bind(viewerId, ...storyIds)
      .all<{ story_id: number }>();
    for (const sr of seenRes.results || []) seenSet.add(Number(sr.story_id));
  }

  const byUser = new Map<number, { username: string; allSeen: boolean; count: number; latestCreatedAt: number }>();
  for (const r of rows) {
    const uid = Number(r.user_id);
    const sid = Number(r.id);
    const cr = parseDbTimestampMs(r.created_at);
    let entry = byUser.get(uid);
    if (!entry) {
      entry = { username: r.username, allSeen: true, count: 0, latestCreatedAt: 0 };
      byUser.set(uid, entry);
    }
    entry.count++;
    if (cr > entry.latestCreatedAt) entry.latestCreatedAt = cr;
    if (!seenSet.has(sid)) entry.allSeen = false;
  }

  const rings = Array.from(byUser.entries()).map(([uid, info]) => ({
    userId: uid,
    username: info.username,
    allSeen: viewerId > 0 ? info.allSeen : false,
    count: info.count,
    latestCreatedAt: info.latestCreatedAt,
  }));

  return jsonResponse({ success: true, rings });
}

export async function handleGetUserStories(request: Request, env: Env, url: URL): Promise<Response> {
  const viewer = await getUserFromRequest(env, request);
  const viewerId = viewer ? Number(viewer.id) : 0;
  const rlKey = viewerId > 0 ? `story:user:u:${viewerId}` : `story:user:ip:${getClientIp(request)}`;
  const allowed = await consumeRateLimitAtomic(env, rlKey, 90, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const reqUid = parsePositiveId(url.searchParams.get('user_id'));
  const reqUsername = (url.searchParams.get('username') || '').trim().toLowerCase();
  if (!reqUid && !reqUsername) {
    return jsonError('Target user required', 400);
  }

  let targetUser: Pick<User, 'id' | 'username'> | null = null;
  if (reqUid) {
    targetUser = await env.DB.prepare('SELECT id, username FROM users WHERE id = ?1')
      .bind(reqUid)
      .first<Pick<User, 'id' | 'username'>>();
  } else if (/^[a-z0-9._]{1,30}$/.test(reqUsername)) {
    targetUser = await env.DB.prepare('SELECT id, username FROM users WHERE LOWER(username) = ?1')
      .bind(reqUsername)
      .first<Pick<User, 'id' | 'username'>>();
  }
  if (!targetUser) {
    return jsonResponse({ success: true, stories: [] });
  }

  const nowIso = new Date().toISOString();
  const rowsRes = await env.DB.prepare(
    `SELECT s.id, s.user_id, s.image_key,
            s.music_id, s.music_title, s.music_artist, s.music_cover, s.music_start, s.music_end,
            s.created_at, s.expires_at,
            u.username AS author_username, u.display_name AS author_display_name,
            u.avatar_key AS author_avatar_key, u.is_verified AS author_is_verified
     FROM stories s
     JOIN users u ON u.id = s.user_id
     WHERE s.user_id = ?1 AND s.expires_at > ?2
     ORDER BY s.created_at ASC, s.id ASC
     LIMIT 30`,
  )
    .bind(targetUser.id, nowIso)
    .all<StoryDbRow>();

  const stories = await hydrateStoriesForRows(env, rowsRes.results || [], viewerId, hasAdminPermission(viewer, env, 'posts.delete'));
  return jsonResponse({ success: true, userId: Number(targetUser.id), stories });
}

async function recordStoryView(
  env: Env,
  storyId: number,
  ownerId: number,
  viewerId: number,
  nowIso: string,
  ctx?: ExecutionContext,
): Promise<void> {
  const res = await env.DB.prepare(
    'INSERT OR IGNORE INTO story_views (story_id, viewer_id, viewed_at) VALUES (?1, ?2, ?3)',
  )
    .bind(storyId, viewerId, nowIso)
    .run();
  if (ownerId === viewerId || !(Number(res.meta?.changes) > 0)) return;
  const sent = emitUserEvent(env, ownerId, { type: 'story.viewed', story_id: storyId, viewer_id: viewerId });
  if (ctx) ctx.waitUntil(sent);
  else await sent;
}

export async function handleMarkStoryViewed(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const allowed = await consumeRateLimitAtomic(env, `story:view:${currentUser.id}`, 120, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const parsed = await readJsonWithLimit<{ story_id?: unknown }>(request, 4096);
  if (!parsed.ok) return jsonError('Bad request', parsed.status);
  const storyId = parsePositiveId(parsed.data?.story_id);
  if (!storyId) return jsonError('Invalid story id', 400);

  const nowIso = new Date().toISOString();
  const story = await env.DB.prepare(
    'SELECT id, user_id FROM stories WHERE id = ?1 AND expires_at > ?2',
  )
    .bind(storyId, nowIso)
    .first<{ id: number; user_id: number }>();

  if (!story) return jsonError('Story not found', 404);

  await recordStoryView(env, storyId, Number(story.user_id), Number(currentUser.id), nowIso, ctx);

  return jsonResponse({ success: true });
}

export async function handleToggleStoryLike(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const allowed = await consumeRateLimitAtomic(env, `story:like:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const parsed = await readJsonWithLimit<{ story_id?: unknown; liked?: unknown }>(request, 4096);
  if (!parsed.ok) return jsonError('Bad request', parsed.status);
  const storyId = parsePositiveId(parsed.data?.story_id);
  if (!storyId) return jsonError('Invalid story id', 400);

  const nowIso = new Date().toISOString();
  const story = await env.DB.prepare(
    'SELECT id, user_id FROM stories WHERE id = ?1 AND expires_at > ?2',
  )
    .bind(storyId, nowIso)
    .first<{ id: number; user_id: number }>();

  if (!story) return jsonError('Story not found', 404);
  if (Number(story.user_id) === Number(currentUser.id)) {
    return jsonError('Cannot like own story', 400);
  }

  await recordStoryView(env, storyId, Number(story.user_id), Number(currentUser.id), nowIso, ctx);

  const existing = await env.DB.prepare(
    'SELECT story_id FROM story_likes WHERE story_id = ?1 AND user_id = ?2',
  )
    .bind(storyId, currentUser.id)
    .first<{ story_id: number }>();

  const wanted = typeof parsed.data?.liked === 'boolean' ? parsed.data.liked : !existing;
  if (wanted === Boolean(existing)) {
    return jsonResponse({ success: true, liked: wanted });
  }

  if (existing) {
    await env.DB.prepare('DELETE FROM story_likes WHERE story_id = ?1 AND user_id = ?2')
      .bind(storyId, currentUser.id)
      .run();
    await removeNotification(env, {
      userId: Number(story.user_id),
      actorId: Number(currentUser.id),
      type: 'story_like',
      storyId,
    });
  } else {
    await env.DB.prepare('INSERT OR IGNORE INTO story_likes (story_id, user_id, created_at) VALUES (?1, ?2, ?3)')
      .bind(storyId, currentUser.id, nowIso)
      .run();
    await createNotification(env, {
      userId: Number(story.user_id),
      actorId: Number(currentUser.id),
      type: 'story_like',
      storyId,
    });
  }
  await adjustAffinity(env, Number(currentUser.id), Number(story.user_id), wanted ? STORY_LIKE_AFFINITY : -STORY_LIKE_AFFINITY);

  return jsonResponse({ success: true, liked: wanted });
}

export async function handleDeleteStory(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const allowed = await consumeRateLimitAtomic(env, `story:del:${currentUser.id}`, 30, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const parsed = await readJsonWithLimit<{ story_id?: unknown }>(request, 4096);
  if (!parsed.ok) return jsonError('Bad request', parsed.status);
  const storyId = parsePositiveId(parsed.data?.story_id);
  if (!storyId) return jsonError('Invalid story id', 400);

  const story = await env.DB.prepare('SELECT id, user_id, image_key FROM stories WHERE id = ?1')
    .bind(storyId)
    .first<{ id: number; user_id: number; image_key: string }>();

  if (!story) return jsonError('Story not found', 404);
  if (Number(story.user_id) !== Number(currentUser.id) && !hasAdminPermission(currentUser, env, 'posts.delete')) {
    return jsonError('Forbidden', 403);
  }

  if (story.image_key && story.image_key.startsWith('stories/')) {
    await env.STORAGE.delete(story.image_key).catch(() => {});
    await purgePublicMediaEdgeCache([story.image_key]);
  }
  await env.DB.prepare('DELETE FROM stories WHERE id = ?1').bind(storyId).run();

  return jsonResponse({ success: true });
}

export async function handleGetStoryViewers(request: Request, env: Env, url: URL): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Unauthorized', 401);

  const allowed = await consumeRateLimitAtomic(env, `story:viewers:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonError('Too many requests', 429);

  const storyId = parsePositiveId(url.searchParams.get('story_id'));
  if (!storyId) return jsonError('Invalid story id', 400);

  const nowIso = new Date().toISOString();
  const story = await env.DB.prepare(
    'SELECT id, user_id FROM stories WHERE id = ?1 AND expires_at > ?2',
  )
    .bind(storyId, nowIso)
    .first<{ id: number; user_id: number }>();

  if (!story) return jsonError('Story not found', 404);
  if (Number(story.user_id) !== Number(currentUser.id)) {
    return jsonError('Forbidden', 403);
  }

  const [viewRowsRes, likeRowsRes] = await Promise.all([
    env.DB.prepare(
      `SELECT sv.viewer_id, sv.viewed_at,
              u.username, u.display_name, u.avatar_key, u.is_verified
       FROM story_views sv
       JOIN users u ON u.id = sv.viewer_id
       WHERE sv.story_id = ?1 AND sv.viewer_id != ?2
       ORDER BY sv.viewed_at DESC
       LIMIT 300`,
    )
      .bind(storyId, currentUser.id)
      .all<{
        viewer_id: number;
        viewed_at: string;
        username: string;
        display_name: string | null;
        avatar_key: string | null;
        is_verified: number | boolean;
      }>(),
    env.DB.prepare('SELECT user_id FROM story_likes WHERE story_id = ?1 AND user_id != ?2')
      .bind(storyId, currentUser.id)
      .all<{ user_id: number }>(),
  ]);

  const likedSet = new Set<number>();
  for (const lr of likeRowsRes.results || []) likedSet.add(Number(lr.user_id));

  const viewers: SerializedStoryViewer[] = (viewRowsRes.results || []).map((vr) => {
    const vid = Number(vr.viewer_id);
    return {
      userId: vid,
      username: vr.username,
      displayName: vr.display_name || vr.username,
      avatarKey: vr.avatar_key || '',
      isVerified: Boolean(vr.is_verified),
      viewedAt: parseDbTimestampMs(vr.viewed_at),
      liked: likedSet.has(vid),
    };
  });

  viewers.sort((a, b) => {
    if (a.liked !== b.liked) return a.liked ? -1 : 1;
    return b.viewedAt - a.viewedAt;
  });

  return jsonResponse({ success: true, viewers });
}
