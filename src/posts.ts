import { Env, Post, PostMediaItem, FeedPost, Comment } from './types';
import { getUserFromRequest } from './auth';
import { savePostTags, adjustAffinity, adjustTagAffinity, adjustPostEngagementBatch, invalidateRecommendationCaches } from './recommendations';
import { createNotification, extractMentionUsernames, notifyMentionedUsers, removeNotification } from './notifications';
import { isValidItunesTrackId } from './functions/itunes';
import { normalizeKlipyMediaUrl, parseGifCommentUrl, formatGifCommentContent } from './functions/klipy';
import { moderatePostImages, ModerationImageInput } from './functions/moderation';
import { detectLanguage } from './languages';
import {
  acquireCooldownAtomic,
  checkContentLength,
  consumeBurstWithLockoutAtomic,
  consumeRateLimitAtomic,
  getClientIp,
  hasAdminPermission,
  parsePositiveId,
  readJsonWithLimit,
  validateImageBytes,
} from './security';

const MAX_POST_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_CAROUSEL_ITEMS = 10;
const MAX_CAROUSEL_TOTAL_SIZE = 25 * 1024 * 1024;
const MAX_CAROUSEL_ASPECT_DIFF = 0.04;
const MIN_POST_ASPECT = 0.54;
const MAX_POST_ASPECT = 1.95;
const MAX_CAPTION_LEN = 1000;
const PUBLIC_MEDIA_CACHE_CONTROL = 'public, max-age=31536000, immutable';

export async function attachPostMedia<T extends Post>(env: Env, posts: T[]): Promise<T[]> {
  if (!posts || posts.length === 0) return posts;
  const ids = Array.from(new Set(posts.map((p) => Number(p.id)).filter((id) => Number.isInteger(id) && id > 0)));
  if (ids.length === 0) return posts;
  try {
    const placeholders = ids.map((_, idx) => `?${idx + 1}`).join(', ');
    const rows = await env.DB.prepare(
      `SELECT post_id, image_key,
              COALESCE(image_width, 0) AS image_width,
              COALESCE(image_height, 0) AS image_height,
              position
       FROM post_media
       WHERE post_id IN (${placeholders})
       ORDER BY post_id ASC, position ASC`,
    )
      .bind(...ids)
      .all<{ post_id: number; image_key: string; image_width: number; image_height: number; position: number }>();

    const byPost = new Map<number, PostMediaItem[]>();
    for (const r of rows.results || []) {
      const pid = Number(r.post_id);
      if (!byPost.has(pid)) byPost.set(pid, []);
      byPost.get(pid)!.push({
        image_key: r.image_key,
        image_width: Number(r.image_width) || 0,
        image_height: Number(r.image_height) || 0,
        position: Number(r.position) || 0,
      });
    }
    for (const p of posts) {
      const list = byPost.get(Number(p.id));
      if (list && list.length > 1) {
        p.media = list;
      }
    }
  } catch {}
  return posts;
}

function isValidPostAspect(width: number, height: number): boolean {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return false;
  const ratio = width / height;
  return ratio >= MIN_POST_ASPECT && ratio <= MAX_POST_ASPECT;
}

function derivePostVariantKeys(imageKey: string): { thumbKey: string | null; fullKey: string | null } {
  if (
    !imageKey ||
    !imageKey.startsWith('posts/') ||
    !imageKey.endsWith('.webp') ||
    imageKey.endsWith('_thumb.webp') ||
    imageKey.endsWith('_full.webp')
  ) {
    return { thumbKey: null, fullKey: null };
  }
  const base = imageKey.slice(0, -5);
  return {
    thumbKey: `${base}_thumb.webp`,
    fullKey: `${base}_full.webp`,
  };
}

async function purgePublicMediaEdgeCache(keys: string[]): Promise<void> {
  try {
    const edge = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
    if (!edge) return;
    for (const k of keys) {
      if (!k) continue;
      for (const dl of ['0', '1']) {
        try {
          await edge.delete(`https://media-cache.photogram.internal/${encodeURIComponent(k)}?dl=${dl}`);
        } catch {}
      }
    }
  } catch {}
}

function parsePostMusicFromForm(form: FormData): {
  ok: true;
  music_id: string | null;
  music_title: string | null;
  music_artist: string | null;
  music_cover: string | null;
  music_start: number | null;
  music_end: number | null;
} | { ok: false; error: string } {
  const rawId = typeof form.get('music_id') === 'string' ? (form.get('music_id') as string).trim() : '';
  if (!rawId) {
    return {
      ok: true,
      music_id: null,
      music_title: null,
      music_artist: null,
      music_cover: null,
      music_start: null,
      music_end: null,
    };
  }
  if (!isValidItunesTrackId(rawId)) {
    return { ok: false, error: 'Некорректный идентификатор трека' };
  }
  const rawTitle = typeof form.get('music_title') === 'string' ? (form.get('music_title') as string).trim().slice(0, 120) : '';
  const rawArtist = typeof form.get('music_artist') === 'string' ? (form.get('music_artist') as string).trim().slice(0, 100) : '';
  if (!rawTitle || !rawArtist) {
    return { ok: false, error: 'Некорректные метаданные трека' };
  }
  const rawCover = typeof form.get('music_cover') === 'string' ? (form.get('music_cover') as string).trim() : '';
  const cover = rawCover && isValidItunesTrackId(rawCover) ? rawCover : rawId;

  const rawStart = typeof form.get('music_start') === 'string' ? (form.get('music_start') as string).trim() : '';
  const rawEnd = typeof form.get('music_end') === 'string' ? (form.get('music_end') as string).trim() : '';
  let musicStart: number | null = null;
  let musicEnd: number | null = null;
  if (rawStart !== '' || rawEnd !== '') {
    const sNum = Number(rawStart);
    const eNum = Number(rawEnd);
    if (
      !Number.isFinite(sNum) ||
      !Number.isFinite(eNum) ||
      sNum < 0 ||
      eNum > 31 ||
      eNum - sNum < 4.9
    ) {
      return { ok: false, error: 'Некорректный отрезок музыки (минимум 5 секунд)' };
    }
    musicStart = Math.round(sNum * 100) / 100;
    musicEnd = Math.round(eNum * 100) / 100;
  }

  return {
    ok: true,
    music_id: rawId,
    music_title: rawTitle,
    music_artist: rawArtist,
    music_cover: cover,
    music_start: musicStart,
    music_end: musicEnd,
  };
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function jsonError(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}

export async function handleCreatePost(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const burstAllowed = await consumeRateLimitAtomic(env, `post:burst:${currentUser.id}`, 20, 60);
  if (!burstAllowed) {
    return jsonError('Слишком часто. Публиковать можно не чаще одного раза в 10 секунд', 429);
  }

  if (!checkContentLength(request, MAX_CAROUSEL_TOTAL_SIZE + 131072)) {
    return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError('Неверный формат запроса', 400);
  }

  const rawMediaCount = form.get('media_count');
  const parsedCount = rawMediaCount !== null ? parseInt(String(rawMediaCount), 10) : 0;
  if (rawMediaCount !== null && (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > MAX_CAROUSEL_ITEMS)) {
    return jsonError(`Допустимо от 1 до ${MAX_CAROUSEL_ITEMS} фото в одной публикации`, 400);
  }

  const extraOverflow = form.get(`image_${MAX_CAROUSEL_ITEMS}`);
  if (extraOverflow && typeof extraOverflow !== 'string') {
    return jsonError(`Максимум ${MAX_CAROUSEL_ITEMS} фото в одной публикации`, 400);
  }

  interface ParsedSlideInput {
    bytes: Uint8Array;
    mime: string;
    ext: string;
    width: number;
    height: number;
  }

  const rawFiles: File[] = [];
  const indexedFirst = form.get('image_0');
  if (indexedFirst && typeof indexedFirst !== 'string') {
    const countToRead = parsedCount > 0 ? parsedCount : MAX_CAROUSEL_ITEMS;
    for (let i = 0; i < countToRead; i++) {
      const f = form.get(`image_${i}`);
      if (!f || typeof f === 'string') {
        if (parsedCount > 0) {
          return jsonError('Не все изображения карусели переданы', 400);
        }
        break;
      }
      rawFiles.push(f);
    }
  } else {
    const singleFile = form.get('image');
    if (!singleFile || typeof singleFile === 'string') {
      return jsonError('Файл изображения не передан', 400);
    }
    rawFiles.push(singleFile);
  }

  if (rawFiles.length === 0 || rawFiles.length > MAX_CAROUSEL_ITEMS) {
    return jsonError(`Допустимо от 1 до ${MAX_CAROUSEL_ITEMS} фото в одной публикации`, 400);
  }

  const validatedSlides: ParsedSlideInput[] = [];
  let totalBytes = 0;
  let firstRatio = 0;

  for (let i = 0; i < rawFiles.length; i++) {
    const file = rawFiles[i];
    if (file.size <= 0 || file.size > MAX_POST_IMAGE_SIZE) {
      return jsonError('Максимальный размер фото — 5 МБ', 400);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (bytes.byteLength <= 0 || bytes.byteLength > MAX_POST_IMAGE_SIZE) {
      return jsonError('Максимальный размер фото — 5 МБ', 400);
    }
    totalBytes += bytes.byteLength;
    if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
      return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
    }

    const detected = validateImageBytes(bytes);
    if (!detected) {
      return jsonError('Разрешены только форматы JPEG, PNG, WEBP', 400);
    }
    if (!isValidPostAspect(detected.width, detected.height)) {
      return jsonError('Недопустимые пропорции изображения (поддерживаются от 9:16 до 1.91:1)', 400);
    }

    const ratio = detected.width / detected.height;
    if (i === 0) {
      firstRatio = ratio;
    } else if (Math.abs(ratio - firstRatio) > MAX_CAROUSEL_ASPECT_DIFF) {
      return jsonError('Все фото в карусели должны соответствовать формату первого фото', 400);
    }

    validatedSlides.push({
      bytes,
      mime: detected.mime,
      ext: detected.ext,
      width: detected.width,
      height: detected.height,
    });
  }

  const captionRaw = typeof form.get('caption') === 'string' ? (form.get('caption') as string) : '';
  const caption = captionRaw.trim().slice(0, MAX_CAPTION_LEN);
  const musicParsed = parsePostMusicFromForm(form);
  if (!musicParsed.ok) {
    return jsonError(musicParsed.error, 400);
  }

  const imagesToModerate: ModerationImageInput[] = validatedSlides.map((s) => ({
    bytes: s.bytes,
    mime: s.mime,
  }));
  const modResult = await moderatePostImages(env, currentUser.id, getClientIp(request), imagesToModerate, detectLanguage(request));
  if (!modResult.ok) {
    return jsonResponse({ success: false, code: modResult.code, error: modResult.error }, modResult.status);
  }

  const cdAllowed = await acquireCooldownAtomic(env, `post:cd:${currentUser.id}`, 10);
  if (!cdAllowed) {
    return jsonError('Слишком часто. Публиковать можно не чаще одного раза в 10 секунд', 429);
  }

  const STOP_WORDS_18_PLUS = /(18\+|nsfw|nude|onlyfans|нюдс|интим|порно|секс|эротика|сиськи|писька|член|вагина|дикпик)/i;
  const isSensitive = STOP_WORDS_18_PLUS.test(caption) ? 1 : 0;
  const skinScore = 0;

  const uploadedKeys: string[] = [];
  const putTasks: Promise<unknown>[] = [];
  const savedMedia: PostMediaItem[] = [];
  const firstThumbKey: string | null = null;
  const firstFullKey: string | null = null;
  const stamp = Date.now();
  const groupUid = crypto.randomUUID().slice(0, 8);

  for (let i = 0; i < validatedSlides.length; i++) {
    const s = validatedSlides[i];
    const suffix = i === 0 ? '' : `_m${i}`;
    const baseKey = `posts/${currentUser.id}_${stamp}_${groupUid}${suffix}`;
    const imageKey = `${baseKey}.${s.ext}`;

    uploadedKeys.push(imageKey);
    putTasks.push(
      env.STORAGE.put(imageKey, s.bytes, {
        httpMetadata: { contentType: s.mime, cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
      }),
    );
    savedMedia.push({
      image_key: imageKey,
      image_width: s.width,
      image_height: s.height,
      position: i,
    });
  }
  await Promise.all(putTasks);

  const cover = savedMedia[0];
  try {
    const result = await env.DB.prepare(
      'INSERT INTO posts (user_id, image_key, image_width, image_height, caption, skin_score, is_sensitive, reports_count, music_id, music_title, music_artist, music_cover, music_start, music_end) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)',
    )
      .bind(
        currentUser.id,
        cover.image_key,
        cover.image_width || 0,
        cover.image_height || 0,
        caption,
        skinScore,
        isSensitive,
        musicParsed.music_id,
        musicParsed.music_title,
        musicParsed.music_artist,
        musicParsed.music_cover,
        musicParsed.music_start,
        musicParsed.music_end,
      )
      .run();

    const newPostId = result.meta?.last_row_id;
    if (newPostId && typeof newPostId === 'number' && savedMedia.length > 1) {
      const valueClauses = savedMedia.map(() => '(?, ?, ?, ?, ?)').join(', ');
      const bindVals: Array<number | string> = [];
      for (const m of savedMedia) {
        bindVals.push(newPostId, m.image_key, m.image_width || 0, m.image_height || 0, m.position);
      }
      await env.DB.prepare(
        `INSERT INTO post_media (post_id, image_key, image_width, image_height, position) VALUES ${valueClauses}`,
      )
        .bind(...bindVals)
        .run();
    }

    if (newPostId && typeof newPostId === 'number' && caption) {
      await Promise.all([
        savePostTags(env, newPostId, caption),
        notifyMentionedUsers(env, {
          text: caption,
          actorId: currentUser.id,
          postId: newPostId,
        }),
      ]);
    }
    await invalidateRecommendationCaches({ postChanged: true });

    return jsonResponse(
      {
        success: true,
        post_id: newPostId,
        image_key: cover.image_key,
        image_width: cover.image_width,
        image_height: cover.image_height,
        media: savedMedia.length > 1 ? savedMedia : undefined,
        variants: {
          thumb: Boolean(firstThumbKey),
          full: Boolean(firstFullKey),
        },
      },
      201,
    );
  } catch (err) {
    try {
      await Promise.all(uploadedKeys.map((k) => env.STORAGE.delete(k).catch(() => {})));
    } catch { }
    return jsonError('Ошибка сохранения публикации в базе данных', 500);
  }
}

export interface EditablePostData {
  id: number;
  author_username?: string;
  caption: string;
  media: PostMediaItem[];
  music?: {
    id: string;
    title: string;
    artist: string;
    cover_hash: string;
    start?: number | null;
    end?: number | null;
  } | null;
}

export async function getEditablePostForUser(
  env: Env,
  postId: number,
  userId: number,
  allowAdminEdit: boolean = false,
): Promise<EditablePostData | null> {
  if (!Number.isInteger(postId) || postId <= 0 || !Number.isInteger(userId) || userId <= 0) {
    return null;
  }
  const post = await env.DB.prepare(
    'SELECT p.id, p.user_id, p.image_key, COALESCE(p.image_width, 0) AS image_width, COALESCE(p.image_height, 0) AS image_height, COALESCE(p.caption, \'\') AS caption, p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end, u.username AS author_username FROM posts p LEFT JOIN users u ON u.id = p.user_id WHERE p.id = ?',
  )
    .bind(postId)
    .first<Post & { author_username?: string }>();
  if (!post || (Number(post.user_id) !== Number(userId) && !allowAdminEdit)) {
    return null;
  }
  await attachPostMedia(env, [post]);
  const media: PostMediaItem[] =
    post.media && post.media.length > 0
      ? post.media
      : [
          {
            image_key: post.image_key,
            image_width: Number(post.image_width) || 0,
            image_height: Number(post.image_height) || 0,
            position: 0,
          },
        ];
  const music = post.music_id && post.music_title && post.music_artist
    ? {
        id: String(post.music_id),
        title: String(post.music_title),
        artist: String(post.music_artist),
        cover_hash: String(post.music_cover || ''),
        start: post.music_start !== null && post.music_start !== undefined ? Number(post.music_start) : null,
        end: post.music_end !== null && post.music_end !== undefined ? Number(post.music_end) : null,
      }
    : null;
  return {
    id: Number(post.id),
    author_username: post.author_username ? String(post.author_username) : undefined,
    caption: String(post.caption || ''),
    media,
    music,
  };
}

export async function handleUpdatePost(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const allowed = await consumeRateLimitAtomic(env, `post:edit:${currentUser.id}`, 30, 60);
  if (!allowed) {
    return jsonError('Слишком много запросов. Подождите несколько секунд', 429);
  }

  if (!checkContentLength(request, MAX_CAROUSEL_TOTAL_SIZE + 131072)) {
    return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError('Неверный формат запроса', 400);
  }

  const postId = parsePositiveId(form.get('post_id'));
  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  const post = await env.DB.prepare(
    'SELECT id, user_id, image_key, COALESCE(image_width, 0) AS image_width, COALESCE(image_height, 0) AS image_height, COALESCE(caption, \'\') AS caption FROM posts WHERE id = ?',
  )
    .bind(postId)
    .first<Post>();

  if (!post) {
    return jsonError('Публикация не найдена', 404);
  }

  const canAdminEdit = hasAdminPermission(currentUser, env, 'posts.edit');
  if (Number(post.user_id) !== Number(currentUser.id) && !canAdminEdit) {
    return jsonError('Нет прав на редактирование этой публикации', 403);
  }

  const existingMediaMap = new Map<string, { image_key: string; image_width: number; image_height: number }>();
  try {
    const mediaRows = await env.DB.prepare(
      'SELECT image_key, COALESCE(image_width, 0) AS image_width, COALESCE(image_height, 0) AS image_height FROM post_media WHERE post_id = ? ORDER BY position ASC',
    )
      .bind(postId)
      .all<{ image_key: string; image_width: number; image_height: number }>();
    for (const r of mediaRows.results || []) {
      if (r.image_key) {
        existingMediaMap.set(r.image_key, {
          image_key: r.image_key,
          image_width: Number(r.image_width) || 0,
          image_height: Number(r.image_height) || 0,
        });
      }
    }
  } catch {}
  if (post.image_key && !existingMediaMap.has(post.image_key)) {
    existingMediaMap.set(post.image_key, {
      image_key: post.image_key,
      image_width: Number(post.image_width) || 0,
      image_height: Number(post.image_height) || 0,
    });
  }

  const rawPlan = form.get('media_plan');
  if (typeof rawPlan !== 'string' || rawPlan.length === 0 || rawPlan.length > 16384) {
    return jsonError('Неверный список изображений публикации', 400);
  }

  let parsedPlan: unknown;
  try {
    parsedPlan = JSON.parse(rawPlan);
  } catch {
    return jsonError('Неверный формат списка изображений', 400);
  }

  if (!Array.isArray(parsedPlan) || parsedPlan.length < 1 || parsedPlan.length > MAX_CAROUSEL_ITEMS) {
    return jsonError(`Допустимо от 1 до ${MAX_CAROUSEL_ITEMS} фото в одной публикации`, 400);
  }

  type ResolvedSlide =
    | {
        kind: 'existing';
        image_key: string;
        width: number;
        height: number;
      }
    | {
        kind: 'new';
        bytes: Uint8Array;
        mime: string;
        ext: string;
        width: number;
        height: number;
      };

  const resolvedSlides: ResolvedSlide[] = [];
  const usedExistingKeys = new Set<string>();
  const usedFileIndices = new Set<number>();
  let totalBytes = 0;

  for (let i = 0; i < parsedPlan.length; i++) {
    const entry = parsedPlan[i] as Record<string, unknown> | null;
    if (!entry || typeof entry !== 'object') {
      return jsonError('Неверный элемент списка изображений', 400);
    }
    if (entry.kind === 'existing') {
      const key = typeof entry.key === 'string' ? entry.key.trim() : '';
      const existing = key ? existingMediaMap.get(key) : undefined;
      if (!existing || usedExistingKeys.has(key)) {
        return jsonError('Указано недопустимое существующее изображение', 400);
      }
      usedExistingKeys.add(key);
      resolvedSlides.push({
        kind: 'existing',
        image_key: existing.image_key,
        width: existing.image_width,
        height: existing.image_height,
      });
    } else if (entry.kind === 'new') {
      const fileIdx = Number(entry.file_index);
      if (!Number.isInteger(fileIdx) || fileIdx < 0 || fileIdx >= MAX_CAROUSEL_ITEMS || usedFileIndices.has(fileIdx)) {
        return jsonError('Неверный индекс загружаемого изображения', 400);
      }
      usedFileIndices.add(fileIdx);
      const mainFile = form.get(`image_${fileIdx}`);
      if (!mainFile || typeof mainFile === 'string') {
        return jsonError('Не все изображения карусели переданы', 400);
      }
      if (mainFile.size <= 0 || mainFile.size > MAX_POST_IMAGE_SIZE) {
        return jsonError('Максимальный размер фото — 5 МБ', 400);
      }
      const bytes = new Uint8Array(await mainFile.arrayBuffer());
      if (bytes.byteLength <= 0 || bytes.byteLength > MAX_POST_IMAGE_SIZE) {
        return jsonError('Максимальный размер фото — 5 МБ', 400);
      }
      totalBytes += bytes.byteLength;
      if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
        return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
      }
      const detected = validateImageBytes(bytes);
      if (!detected) {
        return jsonError('Разрешены только форматы JPEG, PNG, WEBP', 400);
      }
      if (!isValidPostAspect(detected.width, detected.height)) {
        return jsonError('Недопустимые пропорции изображения (поддерживаются от 9:16 до 1.91:1)', 400);
      }

      resolvedSlides.push({
        kind: 'new',
        bytes,
        mime: detected.mime,
        ext: detected.ext,
        width: detected.width,
        height: detected.height,
      });
    } else {
      return jsonError('Неверный тип элемента изображения', 400);
    }
  }

  let firstRatio = 0;
  for (let i = 0; i < resolvedSlides.length; i++) {
    const s = resolvedSlides[i];
    if (s.width > 0 && s.height > 0) {
      const ratio = s.width / s.height;
      if (i === 0) {
        firstRatio = ratio;
      } else if (firstRatio > 0 && Math.abs(ratio - firstRatio) > MAX_CAROUSEL_ASPECT_DIFF) {
        return jsonError('Все фото в карусели должны соответствовать формату первого фото', 400);
      }
    }
  }

  const captionRaw = typeof form.get('caption') === 'string' ? (form.get('caption') as string) : '';
  const caption = captionRaw.trim().slice(0, MAX_CAPTION_LEN);
  const musicParsed = parsePostMusicFromForm(form);
  if (!musicParsed.ok) {
    return jsonError(musicParsed.error, 400);
  }

  const imagesToModerate: ModerationImageInput[] = [];
  for (const s of resolvedSlides) {
    if (s.kind === 'new') {
      imagesToModerate.push({ bytes: s.bytes, mime: s.mime });
    }
  }
  if (imagesToModerate.length > 0) {
    const modResult = await moderatePostImages(env, currentUser.id, getClientIp(request), imagesToModerate, detectLanguage(request));
    if (!modResult.ok) {
      return jsonResponse({ success: false, code: modResult.code, error: modResult.error }, modResult.status);
    }
  }

  const STOP_WORDS_18_PLUS = /(18\+|nsfw|nude|onlyfans|нюдс|интим|порно|секс|эротика|сиськи|писька|член|вагина|дикпик)/i;
  const isSensitive = STOP_WORDS_18_PLUS.test(caption) ? 1 : 0;

  const uploadedNewKeys: string[] = [];
  const putTasks: Promise<unknown>[] = [];
  const finalMedia: PostMediaItem[] = [];
  const stamp = Date.now();
  const groupUid = crypto.randomUUID().slice(0, 8);

  for (let i = 0; i < resolvedSlides.length; i++) {
    const s = resolvedSlides[i];
    if (s.kind === 'existing') {
      finalMedia.push({
        image_key: s.image_key,
        image_width: s.width,
        image_height: s.height,
        position: i,
      });
    } else {
      const suffix = i === 0 ? '' : `_m${i}`;
      const baseKey = `posts/${post.user_id}_${stamp}_${groupUid}${suffix}`;
      const imageKey = `${baseKey}.${s.ext}`;

      uploadedNewKeys.push(imageKey);
      putTasks.push(
        env.STORAGE.put(imageKey, s.bytes, {
          httpMetadata: { contentType: s.mime, cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
        }),
      );
      finalMedia.push({
        image_key: imageKey,
        image_width: s.width,
        image_height: s.height,
        position: i,
      });
    }
  }

  if (putTasks.length > 0) {
    await Promise.all(putTasks);
  }

  const cover = finalMedia[0];
  const editedAtIso = new Date().toISOString();
  try {
    await env.DB.prepare(
      "UPDATE posts SET image_key = ?, image_width = ?, image_height = ?, caption = ?, is_sensitive = ?, music_id = ?, music_title = ?, music_artist = ?, music_cover = ?, music_start = ?, music_end = ?, edited_at = datetime('now') WHERE id = ? AND user_id = ?",
    )
      .bind(
        cover.image_key,
        cover.image_width || 0,
        cover.image_height || 0,
        caption,
        isSensitive,
        musicParsed.music_id,
        musicParsed.music_title,
        musicParsed.music_artist,
        musicParsed.music_cover,
        musicParsed.music_start,
        musicParsed.music_end,
        postId,
        Number(post.user_id),
      )
      .run();

    await env.DB.prepare('DELETE FROM post_media WHERE post_id = ?').bind(postId).run();
    if (finalMedia.length > 1) {
      const valueClauses = finalMedia.map(() => '(?, ?, ?, ?, ?)').join(', ');
      const bindVals: Array<number | string> = [];
      for (const m of finalMedia) {
        bindVals.push(postId, m.image_key, m.image_width || 0, m.image_height || 0, m.position);
      }
      await env.DB.prepare(
        `INSERT INTO post_media (post_id, image_key, image_width, image_height, position) VALUES ${valueClauses}`,
      )
        .bind(...bindVals)
        .run();
    }

    await env.DB.prepare('DELETE FROM post_tags WHERE post_id = ?').bind(postId).run();
    if (caption) {
      await savePostTags(env, postId, caption);
      const prevMentions = extractMentionUsernames(String(post.caption || ''));
      const nextMentions = extractMentionUsernames(caption);
      const prevSet = new Set(prevMentions);
      const addedMentions = nextMentions.filter((m) => !prevSet.has(m));
      if (addedMentions.length > 0) {
        let excludeIds: number[] = [];
        if (prevMentions.length > 0) {
          try {
            const ph = prevMentions.map((_, idx) => `?${idx + 1}`).join(', ');
            const prevRows = await env.DB.prepare(
              `SELECT id FROM users WHERE LOWER(username) IN (${ph})`,
            )
              .bind(...prevMentions)
              .all<{ id: number }>();
            excludeIds = (prevRows.results || []).map((r) => Number(r.id)).filter((id) => id > 0);
          } catch {}
        }
        await notifyMentionedUsers(env, {
          text: caption,
          actorId: currentUser.id,
          postId,
          excludeUserIds: excludeIds,
        });
      }
    }

    await invalidateRecommendationCaches({ postChanged: true });
  } catch {
    if (uploadedNewKeys.length > 0) {
      try {
        await Promise.all(uploadedNewKeys.map((k) => env.STORAGE.delete(k).catch(() => {})));
      } catch {}
    }
    return jsonError('Ошибка сохранения изменений публикации', 500);
  }

  const keptKeys = new Set(finalMedia.map((m) => m.image_key));
  const keysToDeleteSet = new Set<string>();
  for (const oldKey of existingMediaMap.keys()) {
    if (!keptKeys.has(oldKey)) {
      keysToDeleteSet.add(oldKey);
      const { thumbKey, fullKey } = derivePostVariantKeys(oldKey);
      if (thumbKey) keysToDeleteSet.add(thumbKey);
      if (fullKey) keysToDeleteSet.add(fullKey);
    }
  }
  const keysToDelete = Array.from(keysToDeleteSet);
  if (keysToDelete.length > 0) {
    try {
      await Promise.all(keysToDelete.map((k) => env.STORAGE.delete(k).catch(() => {})));
    } catch {}
    await purgePublicMediaEdgeCache(keysToDelete);
  }

  return jsonResponse(
    {
      success: true,
      post_id: postId,
      image_key: cover.image_key,
      image_width: cover.image_width,
      image_height: cover.image_height,
      caption,
      edited_at: editedAtIso,
      media: finalMedia.length > 1 ? finalMedia : undefined,
    },
    200,
  );
}

export async function handleDeletePost(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const allowed = await consumeRateLimitAtomic(env, `post:del:${currentUser.id}`, 20, 60);
  if (!allowed) return jsonError('Слишком много запросов. Подождите несколько секунд', 429);

  let postId: number | null = null;
  const contentType = request.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ post_id?: unknown }>(request, 4096);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    postId = parsePositiveId(parsed.data?.post_id);
  } else {
    try {
      if (!checkContentLength(request, 8192)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      postId = parsePositiveId(form.get('post_id'));
    } catch { }
  }

  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  const post = await env.DB.prepare('SELECT id, user_id, image_key FROM posts WHERE id = ?')
    .bind(postId)
    .first<Post>();

  if (!post) {
    return jsonError('Публикация не найдена', 404);
  }

  if (post.user_id !== currentUser.id && !hasAdminPermission(currentUser, env, 'posts.delete')) {
    return jsonError('Нет прав на удаление этой публикации', 403);
  }

  let mediaKeys: string[] = [];
  try {
    const mediaRows = await env.DB.prepare('SELECT image_key FROM post_media WHERE post_id = ?')
      .bind(postId)
      .all<{ image_key: string }>();
    mediaKeys = (mediaRows.results || []).map((r) => r.image_key).filter(Boolean);
  } catch {}

  await env.DB.prepare('DELETE FROM likes WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM comment_likes WHERE comment_id IN (SELECT id FROM comments WHERE post_id = ?)').bind(postId).run();
  await env.DB.prepare('DELETE FROM comments WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM post_tags WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM post_reports WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM user_interactions WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM post_media WHERE post_id = ?').bind(postId).run();
  await env.DB.prepare('DELETE FROM posts WHERE id = ?').bind(postId).run();

  const keySet = new Set<string>();
  const allBaseKeys = [post.image_key, ...mediaKeys].filter(Boolean);
  for (const baseKey of allBaseKeys) {
    keySet.add(baseKey);
    const { thumbKey, fullKey } = derivePostVariantKeys(baseKey);
    if (thumbKey) keySet.add(thumbKey);
    if (fullKey) keySet.add(fullKey);
  }
  const keysToDelete = Array.from(keySet);
  try {
    await Promise.all(keysToDelete.map((k) => env.STORAGE.delete(k).catch(() => {})));
  } catch { }
  await purgePublicMediaEdgeCache(keysToDelete);

  await invalidateRecommendationCaches({ postChanged: true });

  return jsonResponse({ success: true, deleted_id: postId }, 200);
}

export async function handleToggleLike(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const rl = await consumeBurstWithLockoutAtomic(env, `like:${currentUser.id}`, 15, 5, 10);
  if (!rl.allowed) {
    return jsonError('Слишком много запросов. Действие временно заблокировано на 10 секунд', 429);
  }

  let postId: number | null = null;
  const contentType = request.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ post_id?: unknown }>(request, 4096);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    postId = parsePositiveId(parsed.data?.post_id);
  } else {
    try {
      if (!checkContentLength(request, 8192)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      postId = parsePositiveId(form.get('post_id'));
    } catch { }
  }

  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  const post = await env.DB.prepare('SELECT id, user_id FROM posts WHERE id = ?')
    .bind(postId)
    .first<{ id: number; user_id: number }>();
  if (!post) {
    return jsonError('Публикация не найдена', 404);
  }

  const existing = await env.DB.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?')
    .bind(postId, currentUser.id)
    .first();

  let liked = false;
  if (existing) {
    const delRow = await env.DB.prepare(
      'DELETE FROM likes WHERE post_id = ? AND user_id = ? RETURNING post_id',
    )
      .bind(postId, currentUser.id)
      .first<{ post_id: number }>();
    liked = false;
    if (delRow) {
      await Promise.all([
        adjustPostEngagementBatch(env, currentUser.id, postId, post.user_id, -3.5, -2.0),
        removeNotification(env, { userId: post.user_id, actorId: currentUser.id, type: 'like', postId }),
      ]);
    }
  } else {
    const insRow = await env.DB.prepare(
      'INSERT INTO likes (post_id, user_id) VALUES (?, ?) ON CONFLICT (post_id, user_id) DO NOTHING RETURNING post_id',
    )
      .bind(postId, currentUser.id)
      .first<{ post_id: number }>();
    liked = true;
    if (insRow) {
      await Promise.all([
        adjustPostEngagementBatch(env, currentUser.id, postId, post.user_id, 3.5, 2.0),
        createNotification(env, { userId: post.user_id, actorId: currentUser.id, type: 'like', postId }),
      ]);
    }
  }

  const countRow = await env.DB.prepare('SELECT COUNT(*) as count FROM likes WHERE post_id = ?')
    .bind(postId)
    .first<{ count: number }>();
  const likesCount = countRow ? Number(countRow.count) : 0;

  return jsonResponse({
    success: true,
    liked,
    likes_count: likesCount,
    post_id: postId,
  }, 200);
}

export async function handleGetPost(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  const rlKey = currentUser ? `postget:u:${currentUser.id}` : `postget:ip:${getClientIp(request)}`;
  const allowed = await consumeRateLimitAtomic(env, rlKey, 120, 60);
  if (!allowed) {
    return jsonError('Too many requests', 429);
  }
  const url = new URL(request.url);
  const postId = parsePositiveId(url.searchParams.get('id'));
  if (!postId) {
    return jsonError('Invalid post id', 400);
  }
  const viewerId = currentUser ? Number(currentUser.id) : 0;
  const row = await env.DB.prepare(
    `SELECT p.id, p.user_id, p.image_key,
            COALESCE(p.image_width, 0) AS image_width,
            COALESCE(p.image_height, 0) AS image_height,
            p.caption, p.created_at, p.edited_at,
            p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
            COALESCE(p.shares_count, 0) AS shares_count,
            u.username, u.display_name, u.avatar_key, u.is_verified,
            (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes_count,
            (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count,
            EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) AS is_liked
     FROM posts p
     JOIN users u ON p.user_id = u.id
     WHERE p.id = ?
     LIMIT 1`,
  )
    .bind(viewerId, postId)
    .first<FeedPost & { likes_count: number; comments_count: number; shares_count: number; is_liked: number | boolean }>();

  if (!row) {
    return jsonError('Post not found', 404);
  }

  const [withMedia] = await attachPostMedia(env, [row]);
  const toFullUrl = (key: string): string => {
    const base = `/media/${encodeURIComponent(key)}`;
    if (!key || !key.endsWith('.webp')) return base;
    return `${base}?v=full`;
  };
  const mediaUrls = Array.isArray(withMedia?.media) && withMedia.media.length > 1
    ? withMedia.media.map((m) => toFullUrl(m.image_key))
    : [];
  const isOwner = Boolean(currentUser && Number(currentUser.id) === Number(row.user_id));
  const canEdit = Boolean(isOwner || (currentUser && hasAdminPermission(currentUser, env, 'posts.edit')));
  const canDelete = Boolean(isOwner || (currentUser && hasAdminPermission(currentUser, env, 'posts.delete')));

  return new Response(
    JSON.stringify({
      ok: true,
      post: {
        id: Number(row.id),
        author_id: Number(row.user_id),
        author_username: row.username,
        author_avatar: row.avatar_key || '',
        author_verified: Boolean(row.is_verified),
        image_key: row.image_key,
        img: toFullUrl(row.image_key),
        media: mediaUrls,
        image_width: Number(row.image_width) || 0,
        image_height: Number(row.image_height) || 0,
        caption: row.caption || '',
        created_at: row.created_at,
        edited: Boolean(row.edited_at),
        music_id: row.music_id || '',
        music_title: row.music_title || '',
        music_artist: row.music_artist || '',
        music_cover: row.music_cover || '',
        music_start: row.music_start !== null && row.music_start !== undefined ? row.music_start : null,
        music_end: row.music_end !== null && row.music_end !== undefined ? row.music_end : null,
        likes_count: Number(row.likes_count) || 0,
        comments_count: Number(row.comments_count) || 0,
        shares_count: Number(row.shares_count) || 0,
        is_liked: Boolean(row.is_liked),
        can_edit: canEdit,
        can_delete: canDelete,
      },
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'private, no-store',
      },
    },
  );
}

export async function getFeedPosts(env: Env, viewerId: number): Promise<FeedPost[]> {
  try {
    const rows = await env.DB.prepare(
      `SELECT p.id, p.user_id, p.image_key,
              COALESCE(p.image_width, 0) AS image_width,
              COALESCE(p.image_height, 0) AS image_height,
              p.caption, p.created_at, p.edited_at,
              p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
              COALESCE(p.shares_count, 0) AS shares_count,
              u.username, u.display_name, u.avatar_key, u.is_verified,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id) AS likes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count,
              EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?1) AS is_liked,
              EXISTS(SELECT 1 FROM follows WHERE follower_id = ?1 AND following_id = p.user_id) AS is_followed_author
       FROM posts p
       JOIN users u ON p.user_id = u.id
       ORDER BY
         CASE
           WHEN p.user_id = ?1 THEN 0
           WHEN EXISTS(SELECT 1 FROM follows WHERE follower_id = ?1 AND following_id = p.user_id) THEN 0
           ELSE 1
         END,
         p.created_at DESC
       LIMIT 40`
    )
      .bind(viewerId)
      .all<FeedPost & { likes_count: number; comments_count: number; shares_count: number; is_liked: number | boolean; is_followed_author: number | boolean }>();

    if (rows.results) {
      const mapped = rows.results.map(p => ({
        ...p,
        image_width: Number(p.image_width) || 0,
        image_height: Number(p.image_height) || 0,
        likes_count: Number(p.likes_count) || 0,
        comments_count: Number(p.comments_count) || 0,
        shares_count: Number(p.shares_count) || 0,
        is_liked: Boolean(p.is_liked),
        is_followed_author: Boolean(p.is_followed_author)
      }));
      return await attachPostMedia(env, mapped);
    }
  } catch (err) { }
  return [];
}

export async function handleGetComments(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  const url = new URL(request.url);
  const postId = parsePositiveId(url.searchParams.get('post_id'));

  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  const post = await env.DB.prepare(
    `SELECT p.id, p.user_id, u.username, u.display_name, u.avatar_key
     FROM posts p
     JOIN users u ON u.id = p.user_id
     WHERE p.id = ?`,
  )
    .bind(postId)
    .first<{ id: number; user_id: number; username: string; display_name: string; avatar_key: string }>();

  if (!post) {
    return jsonError('Публикация не найдена', 404);
  }

  const viewerId = currentUser ? Number(currentUser.id) : 0;
  const rows = await env.DB.prepare(
    `SELECT c.id, c.post_id, c.user_id, c.parent_id, c.content, c.is_pinned, c.created_at,
            u.username, u.display_name, u.avatar_key, u.is_verified,
            (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS likes_count,
            EXISTS(SELECT 1 FROM comment_likes cl WHERE cl.comment_id = c.id AND cl.user_id = ?) AS is_liked,
            EXISTS(SELECT 1 FROM comment_likes cl WHERE cl.comment_id = c.id AND cl.user_id = ?) AS liked_by_author
     FROM comments c
     JOIN users u ON c.user_id = u.id
     WHERE c.post_id = ?
     ORDER BY c.is_pinned DESC, c.created_at ASC, c.id ASC
     LIMIT 200`
  )
    .bind(viewerId, post.user_id, postId)
    .all<{
      id: number;
      post_id: number;
      user_id: number;
      parent_id?: number | null;
      content: string;
      is_pinned?: number | boolean;
      created_at: string;
      username: string;
      display_name: string;
      avatar_key: string;
      is_verified?: number | boolean;
      likes_count?: number;
      is_liked?: number | boolean;
      liked_by_author?: number | boolean;
    }>();

  const totalRow = await env.DB.prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ?')
    .bind(postId)
    .first<{ count: number }>();

  const isPostAuthorViewer = Boolean(currentUser && Number(currentUser.id) === Number(post.user_id));
  const canAdminDeleteComments = Boolean(currentUser && hasAdminPermission(currentUser, env, 'comments.delete'));
  const comments: Comment[] = (rows.results || []).map(c => {
    const parentId = c.parent_id ? Number(c.parent_id) : null;
    return {
      id: c.id,
      post_id: c.post_id,
      user_id: c.user_id,
      parent_id: parentId,
      content: c.content,
      created_at: c.created_at,
      username: c.username,
      display_name: c.display_name,
      avatar_key: c.avatar_key,
      is_verified: c.is_verified,
      can_delete: Boolean(
        currentUser &&
        (Number(currentUser.id) === Number(c.user_id) ||
          Number(currentUser.id) === Number(post.user_id) ||
          canAdminDeleteComments),
      ),
      can_pin: Boolean(isPostAuthorViewer && !parentId),
      is_pinned: Boolean(c.is_pinned && !parentId),
      likes_count: Number(c.likes_count || 0),
      is_liked: Boolean(c.is_liked),
      liked_by_author: Boolean(c.liked_by_author),
    };
  });

  return jsonResponse({
    success: true,
    post_id: postId,
    post_author: {
      id: Number(post.user_id),
      username: post.username || '',
      display_name: post.display_name || post.username || '',
      avatar_key: post.avatar_key || '',
    },
    comments,
    comments_count: totalRow ? Number(totalRow.count) : comments.length
  }, 200);
}

export async function handleCreateComment(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const burstAllowed = await consumeRateLimitAtomic(env, `comment:burst:${currentUser.id}`, 30, 60);
  if (!burstAllowed) {
    return jsonError('Слишком часто, подождите пару секунд', 429);
  }

  let postId: number | null = null;
  let content = '';
  let rawGifUrl: unknown = undefined;
  let rawParentId: unknown = undefined;

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ post_id?: unknown; content?: unknown; gif_url?: unknown; parent_id?: unknown }>(request, 8192);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    postId = parsePositiveId(parsed.data?.post_id);
    if (typeof parsed.data?.content === 'string') content = parsed.data.content;
    rawGifUrl = parsed.data?.gif_url;
    rawParentId = parsed.data?.parent_id;
  } else {
    try {
      if (!checkContentLength(request, 16384)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      postId = parsePositiveId(form.get('post_id'));
      const rawContent = form.get('content');
      if (typeof rawContent === 'string') content = rawContent;
      rawGifUrl = form.get('gif_url');
      rawParentId = form.get('parent_id');
    } catch { }
  }

  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  let isGifComment = false;
  if (rawGifUrl !== undefined && rawGifUrl !== null && String(rawGifUrl).trim() !== '') {
    const validGif = normalizeKlipyMediaUrl(rawGifUrl);
    if (!validGif) {
      return jsonError('Некорректный GIF', 400);
    }
    content = formatGifCommentContent(validGif);
    isGifComment = true;
  } else {
    content = content.trim();
    if (!content) {
      return jsonError('Комментарий не может быть пустым', 400);
    }
    if (content.startsWith('[gif:')) {
      const parsedGif = parseGifCommentUrl(content);
      if (!parsedGif) {
        return jsonError('Некорректный GIF', 400);
      }
      content = formatGifCommentContent(parsedGif);
      isGifComment = true;
    } else if (content.length > 500) {
      return jsonError('Максимальная длина комментария — 500 символов', 400);
    }
  }

  const post = await env.DB.prepare('SELECT id, user_id FROM posts WHERE id = ?')
    .bind(postId)
    .first<{ id: number; user_id: number }>();

  if (!post) {
    return jsonError('Публикация не найдена', 404);
  }

  let resolvedParentId: number | null = null;
  let parentAuthorId = 0;
  if (rawParentId !== undefined && rawParentId !== null && rawParentId !== '') {
    const parsedParentId = parsePositiveId(rawParentId);
    if (!parsedParentId) {
      return jsonError('Неверный идентификатор родительского комментария', 400);
    }
    const parentRow = await env.DB.prepare(
      'SELECT id, post_id, user_id, parent_id FROM comments WHERE id = ?',
    )
      .bind(parsedParentId)
      .first<{ id: number; post_id: number; user_id: number; parent_id?: number | null }>();
    if (!parentRow || Number(parentRow.post_id) !== postId) {
      return jsonError('Комментарий не найден', 404);
    }
    resolvedParentId = parentRow.parent_id ? Number(parentRow.parent_id) : Number(parentRow.id);
    parentAuthorId = Number(parentRow.user_id);
  }

  const cdAllowed = await acquireCooldownAtomic(env, `comment:cd:${currentUser.id}`, 3);
  if (!cdAllowed) {
    return jsonError('Слишком часто, подождите пару секунд', 429);
  }

  const insertResult = await env.DB.prepare(
    'INSERT INTO comments (post_id, user_id, content, parent_id) VALUES (?, ?, ?, ?)'
  )
    .bind(postId, currentUser.id, content, resolvedParentId)
    .run();

  const commentId = Number(insertResult.meta.last_row_id) || 0;

  const notifyPromises: Promise<unknown>[] = [
    adjustPostEngagementBatch(env, currentUser.id, postId, post.user_id, 5.0, 2.5),
  ];
  const previewForNotification = isGifComment ? 'GIF' : content;
  const alreadyNotifiedIds: number[] = [Number(currentUser.id)];
  if (parentAuthorId > 0) {
    alreadyNotifiedIds.push(parentAuthorId);
    notifyPromises.push(
      createNotification(env, {
        userId: parentAuthorId,
        actorId: currentUser.id,
        type: 'comment_reply',
        postId,
        commentId: commentId || null,
        commentPreview: previewForNotification,
      }),
    );
    if (Number(post.user_id) !== parentAuthorId) {
      alreadyNotifiedIds.push(Number(post.user_id));
      notifyPromises.push(
        createNotification(env, {
          userId: post.user_id,
          actorId: currentUser.id,
          type: 'comment',
          postId,
          commentId: commentId || null,
          commentPreview: previewForNotification,
        }),
      );
    }
  } else {
    alreadyNotifiedIds.push(Number(post.user_id));
    notifyPromises.push(
      createNotification(env, {
        userId: post.user_id,
        actorId: currentUser.id,
        type: 'comment',
        postId,
        commentId: commentId || null,
        commentPreview: previewForNotification,
      }),
    );
  }
  if (!isGifComment) {
    notifyPromises.push(
      notifyMentionedUsers(env, {
        text: content,
        actorId: currentUser.id,
        postId,
        commentId: commentId || null,
        excludeUserIds: alreadyNotifiedIds,
      }),
    );
  }
  await Promise.all(notifyPromises);

  const countRow = await env.DB.prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ?')
    .bind(postId)
    .first<{ count: number }>();
  const commentsCount = countRow ? Number(countRow.count) : 1;

  const newComment: Comment = {
    id: commentId,
    post_id: postId,
    user_id: currentUser.id,
    parent_id: resolvedParentId,
    content,
    created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
    username: currentUser.username,
    display_name: currentUser.display_name,
    avatar_key: currentUser.avatar_key,
    is_verified: currentUser.is_verified,
    can_delete: true,
    can_pin: Boolean(Number(currentUser.id) === Number(post.user_id) && !resolvedParentId),
    is_pinned: false,
    liked_by_author: false,
    likes_count: 0,
    is_liked: false,
  };

  return jsonResponse({
    success: true,
    comment: newComment,
    comments_count: commentsCount
  }, 201);
}

export async function handleDeleteComment(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const allowed = await consumeRateLimitAtomic(env, `comment:del:${currentUser.id}`, 30, 60);
  if (!allowed) return jsonError('Слишком много запросов. Подождите несколько секунд', 429);

  let commentId: number | null = null;
  const contentType = request.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ comment_id?: unknown }>(request, 4096);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    commentId = parsePositiveId(parsed.data?.comment_id);
  } else {
    try {
      if (!checkContentLength(request, 8192)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      commentId = parsePositiveId(form.get('comment_id'));
    } catch { }
  }

  if (!commentId) {
    return jsonError('Идентификатор комментария не указан', 400);
  }

  const comment = await env.DB.prepare(
    `SELECT c.id, c.post_id, c.user_id, c.parent_id, p.user_id AS post_author_id
     FROM comments c
     JOIN posts p ON c.post_id = p.id
     WHERE c.id = ?`
  )
    .bind(commentId)
    .first<{ id: number; post_id: number; user_id: number; parent_id?: number | null; post_author_id: number }>();

  if (!comment) {
    return jsonError('Комментарий не найден', 404);
  }

  const canDelete =
    Number(currentUser.id) === Number(comment.user_id) ||
    Number(currentUser.id) === Number(comment.post_author_id) ||
    hasAdminPermission(currentUser, env, 'comments.delete');
  if (!canDelete) {
    return jsonError('Нет прав на удаление этого комментария', 403);
  }

  await env.DB.prepare('DELETE FROM comment_likes WHERE comment_id IN (SELECT id FROM comments WHERE parent_id = ?)').bind(commentId).run();
  await env.DB.prepare('DELETE FROM comment_likes WHERE comment_id = ?').bind(commentId).run();
  await env.DB.prepare('DELETE FROM comments WHERE parent_id = ?').bind(commentId).run();
  await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(commentId).run();
  await removeNotification(env, { userId: comment.post_author_id, actorId: comment.user_id, type: 'comment', commentId });

  const countRow = await env.DB.prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ?')
    .bind(comment.post_id)
    .first<{ count: number }>();
  const commentsCount = countRow ? countRow.count : 0;

  return jsonResponse({
    success: true,
    deleted_id: commentId,
    parent_id: comment.parent_id ? Number(comment.parent_id) : null,
    post_id: comment.post_id,
    comments_count: commentsCount
  }, 200);
}

export async function handleToggleCommentLike(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const rl = await consumeBurstWithLockoutAtomic(env, `comment_like:${currentUser.id}`, 20, 5, 10);
  if (!rl.allowed) {
    return jsonError('Слишком много запросов. Действие временно заблокировано на 10 секунд', 429);
  }

  let commentId: number | null = null;
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ comment_id?: unknown }>(request, 4096);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    commentId = parsePositiveId(parsed.data?.comment_id);
  } else {
    try {
      if (!checkContentLength(request, 8192)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      commentId = parsePositiveId(form.get('comment_id'));
    } catch { }
  }

  if (!commentId) {
    return jsonError('Идентификатор комментария не указан', 400);
  }

  const comment = await env.DB.prepare(
    `SELECT c.id, c.post_id, c.user_id, c.content, p.user_id AS post_author_id
     FROM comments c
     JOIN posts p ON p.id = c.post_id
     WHERE c.id = ?`,
  )
    .bind(commentId)
    .first<{ id: number; post_id: number; user_id: number; content: string; post_author_id: number }>();
  if (!comment) {
    return jsonError('Комментарий не найден', 404);
  }

  const existing = await env.DB.prepare('SELECT 1 FROM comment_likes WHERE comment_id = ? AND user_id = ?')
    .bind(commentId, currentUser.id)
    .first();

  let liked = false;
  if (existing) {
    const delRow = await env.DB.prepare(
      'DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ? RETURNING comment_id',
    )
      .bind(commentId, currentUser.id)
      .first<{ comment_id: number }>();
    liked = false;
    if (delRow) {
      await removeNotification(env, {
        userId: comment.user_id,
        actorId: currentUser.id,
        type: 'comment_like',
        postId: comment.post_id,
        commentId,
      });
    }
  } else {
    const insRow = await env.DB.prepare(
      'INSERT INTO comment_likes (comment_id, user_id) VALUES (?, ?) ON CONFLICT (comment_id, user_id) DO NOTHING RETURNING comment_id',
    )
      .bind(commentId, currentUser.id)
      .first<{ comment_id: number }>();
    liked = true;
    if (insRow) {
      await createNotification(env, {
        userId: comment.user_id,
        actorId: currentUser.id,
        type: 'comment_like',
        postId: comment.post_id,
        commentId,
        commentPreview: parseGifCommentUrl(comment.content) ? 'GIF' : comment.content,
      });
    }
  }

  const [countRow, authorLikedRow] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS count FROM comment_likes WHERE comment_id = ?')
      .bind(commentId)
      .first<{ count: number }>(),
    Number(currentUser.id) === Number(comment.post_author_id)
      ? Promise.resolve(liked ? { ok: 1 } : null)
      : env.DB.prepare('SELECT 1 AS ok FROM comment_likes WHERE comment_id = ? AND user_id = ?')
          .bind(commentId, comment.post_author_id)
          .first<{ ok: number }>(),
  ]);
  const likesCount = countRow ? Number(countRow.count) : 0;

  return jsonResponse({
    success: true,
    liked,
    liked_by_author: Boolean(authorLikedRow),
    likes_count: likesCount,
    comment_id: commentId,
  }, 200);
}

export async function handleToggleCommentPin(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonError('Необходима авторизация', 401);

  const allowed = await consumeRateLimitAtomic(env, `comment_pin:${currentUser.id}`, 30, 60);
  if (!allowed) {
    return jsonError('Слишком много запросов. Подождите несколько секунд', 429);
  }

  const parsed = await readJsonWithLimit<{ comment_id?: unknown }>(request, 4096);
  if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);

  const commentId = parsePositiveId(parsed.data?.comment_id);
  if (!commentId) {
    return jsonError('Идентификатор комментария не указан', 400);
  }

  const comment = await env.DB.prepare(
    `SELECT c.id, c.post_id, c.parent_id, c.is_pinned, p.user_id AS post_author_id
     FROM comments c
     JOIN posts p ON p.id = c.post_id
     WHERE c.id = ?`,
  )
    .bind(commentId)
    .first<{
      id: number;
      post_id: number;
      parent_id?: number | null;
      is_pinned?: number | boolean;
      post_author_id: number;
    }>();

  if (!comment) {
    return jsonError('Комментарий не найден', 404);
  }

  if (Number(currentUser.id) !== Number(comment.post_author_id)) {
    return jsonError('Закреплять комментарии может только автор публикации', 403);
  }

  if (comment.parent_id) {
    return jsonError('Закрепить можно только основной комментарий', 400);
  }

  const currentlyPinned = Boolean(comment.is_pinned);
  if (currentlyPinned) {
    await env.DB.prepare('UPDATE comments SET is_pinned = 0 WHERE id = ?')
      .bind(commentId)
      .run();
    return jsonResponse({
      success: true,
      comment_id: commentId,
      post_id: Number(comment.post_id),
      is_pinned: false,
      pinned_comment_id: null,
    }, 200);
  }

  await env.DB.prepare('UPDATE comments SET is_pinned = 0 WHERE post_id = ? AND is_pinned = 1')
    .bind(comment.post_id)
    .run();
  await env.DB.prepare('UPDATE comments SET is_pinned = 1 WHERE id = ?')
    .bind(commentId)
    .run();

  return jsonResponse({
    success: true,
    comment_id: commentId,
    post_id: Number(comment.post_id),
    is_pinned: true,
    pinned_comment_id: commentId,
  }, 200);
}

const LIKE_LIST_PAGE_SIZE = 50;
const LIKE_LIST_MAX_OFFSET = 500;

interface LikeListRow {
  id: number;
  username: string;
  display_name: string;
  avatar_key: string;
  is_verified: number | boolean;
  is_following: number | boolean;
}

export async function handleGetPostLikes(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  const rateKey = currentUser ? `likes:list:u:${currentUser.id}` : `likes:list:ip:${getClientIp(request)}`;
  const allowed = await consumeRateLimitAtomic(env, rateKey, 60, 60);
  if (!allowed) {
    return jsonError('Too many requests', 429);
  }

  const postId = parsePositiveId(url.searchParams.get('post_id'));
  if (!postId) {
    return jsonError('Post not found', 400);
  }

  const rawOffset = parseInt(url.searchParams.get('offset') || '0', 10);
  const offset = Number.isFinite(rawOffset) && rawOffset > 0 ? Math.min(LIKE_LIST_MAX_OFFSET, rawOffset) : 0;
  const viewerId = currentUser ? Number(currentUser.id) : 0;

  const post = await env.DB.prepare('SELECT id FROM posts WHERE id = ?')
    .bind(postId)
    .first<{ id: number }>();
  if (!post) {
    return jsonError('Post not found', 404);
  }

  const [countRow, rowsRes] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM likes WHERE post_id = ?')
      .bind(postId)
      .first<{ cnt: number }>(),
    env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.avatar_key, u.is_verified,
              EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.following_id = u.id) AS is_following
       FROM likes l
       JOIN users u ON u.id = l.user_id
       WHERE l.post_id = ?
       ORDER BY l.created_at DESC, u.id DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(viewerId, postId, LIKE_LIST_PAGE_SIZE + 1, offset)
      .all<LikeListRow>(),
  ]);

  const rawRows = rowsRes.results || [];
  const hasMore = rawRows.length > LIKE_LIST_PAGE_SIZE && offset + LIKE_LIST_PAGE_SIZE < LIKE_LIST_MAX_OFFSET;
  const users = rawRows.slice(0, LIKE_LIST_PAGE_SIZE).map((r) => ({
    id: Number(r.id),
    username: r.username,
    display_name: r.display_name || r.username,
    avatar_key: r.avatar_key || '',
    is_verified: Boolean(Number(r.is_verified)),
    is_following: Boolean(r.is_following),
  }));

  return jsonResponse(
    {
      success: true,
      post_id: postId,
      total_count: Number(countRow?.cnt || 0),
      current_user_id: viewerId,
      has_more: hasMore,
      users,
    },
    200,
  );
}

export async function handleGetCommentLikes(
  request: Request,
  env: Env,
  url: URL,
): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  const rateKey = currentUser ? `likes:list:u:${currentUser.id}` : `likes:list:ip:${getClientIp(request)}`;
  const allowed = await consumeRateLimitAtomic(env, rateKey, 60, 60);
  if (!allowed) {
    return jsonError('Too many requests', 429);
  }

  const commentId = parsePositiveId(url.searchParams.get('comment_id'));
  if (!commentId) {
    return jsonError('Comment not found', 400);
  }

  const rawOffset = parseInt(url.searchParams.get('offset') || '0', 10);
  const offset = Number.isFinite(rawOffset) && rawOffset > 0 ? Math.min(LIKE_LIST_MAX_OFFSET, rawOffset) : 0;
  const viewerId = currentUser ? Number(currentUser.id) : 0;

  const comment = await env.DB.prepare('SELECT id FROM comments WHERE id = ?')
    .bind(commentId)
    .first<{ id: number }>();
  if (!comment) {
    return jsonError('Comment not found', 404);
  }

  const [countRow, rowsRes] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM comment_likes WHERE comment_id = ?')
      .bind(commentId)
      .first<{ cnt: number }>(),
    env.DB.prepare(
      `SELECT u.id, u.username, u.display_name, u.avatar_key, u.is_verified,
              EXISTS(SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.following_id = u.id) AS is_following
       FROM comment_likes cl
       JOIN users u ON u.id = cl.user_id
       WHERE cl.comment_id = ?
       ORDER BY cl.created_at DESC, u.id DESC
       LIMIT ? OFFSET ?`,
    )
      .bind(viewerId, commentId, LIKE_LIST_PAGE_SIZE + 1, offset)
      .all<LikeListRow>(),
  ]);

  const rawRows = rowsRes.results || [];
  const hasMore = rawRows.length > LIKE_LIST_PAGE_SIZE && offset + LIKE_LIST_PAGE_SIZE < LIKE_LIST_MAX_OFFSET;
  const users = rawRows.slice(0, LIKE_LIST_PAGE_SIZE).map((r) => ({
    id: Number(r.id),
    username: r.username,
    display_name: r.display_name || r.username,
    avatar_key: r.avatar_key || '',
    is_verified: Boolean(Number(r.is_verified)),
    is_following: Boolean(r.is_following),
  }));

  return jsonResponse(
    {
      success: true,
      comment_id: commentId,
      total_count: Number(countRow?.cnt || 0),
      current_user_id: viewerId,
      has_more: hasMore,
      users,
    },
    200,
  );
}

export interface ExploreMusicPostItem extends Post {
  username: string;
  display_name: string;
  avatar_key: string;
  is_verified?: number | boolean;
}

export interface ExploreMusicPostsResult {
  posts: ExploreMusicPostItem[];
  total_count: number;
  has_more: boolean;
  next_cursor: number | null;
  fallbackMeta: {
    title: string;
    artist: string;
    cover: string;
  } | null;
}

export async function getPostsByMusicId(
  env: Env,
  trackId: string,
  cursor?: number | null,
  limit: number = 24,
): Promise<ExploreMusicPostsResult> {
  const cleanId = (trackId || '').trim();
  if (!isValidItunesTrackId(cleanId)) {
    return { posts: [], total_count: 0, has_more: false, next_cursor: null, fallbackMeta: null };
  }
  const safeLimit = Math.max(1, Math.min(36, Math.floor(limit) || 24));
  const safeCursor = cursor && Number.isInteger(cursor) && cursor > 0 ? cursor : null;

  const listQuery = safeCursor
    ? `SELECT p.id, p.user_id, p.image_key,
              COALESCE(p.image_width, 0) AS image_width,
              COALESCE(p.image_height, 0) AS image_height,
              p.caption, p.created_at, p.edited_at,
              p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
              u.username, u.display_name, u.avatar_key, u.is_verified,
              (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.music_id = ? AND p.id < ?
       ORDER BY p.id DESC
       LIMIT ?`
    : `SELECT p.id, p.user_id, p.image_key,
              COALESCE(p.image_width, 0) AS image_width,
              COALESCE(p.image_height, 0) AS image_height,
              p.caption, p.created_at, p.edited_at,
              p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
              u.username, u.display_name, u.avatar_key, u.is_verified,
              (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
       FROM posts p
       JOIN users u ON u.id = p.user_id
       WHERE p.music_id = ?
       ORDER BY p.id DESC
       LIMIT ?`;

  const [countRow, rowsRes] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS cnt FROM posts WHERE music_id = ?')
      .bind(cleanId)
      .first<{ cnt: number }>(),
    safeCursor
      ? env.DB.prepare(listQuery).bind(cleanId, safeCursor, safeLimit + 1).all<ExploreMusicPostItem>()
      : env.DB.prepare(listQuery).bind(cleanId, safeLimit + 1).all<ExploreMusicPostItem>(),
  ]);

  const rawRows = rowsRes.results || [];
  const hasMore = rawRows.length > safeLimit;
  const pagePosts: ExploreMusicPostItem[] = rawRows.slice(0, safeLimit).map((r) => ({
    ...r,
    id: Number(r.id),
    user_id: Number(r.user_id),
    image_width: Number(r.image_width) || 0,
    image_height: Number(r.image_height) || 0,
    likes_count: Number(r.likes_count) || 0,
    comments_count: Number(r.comments_count) || 0,
    is_verified: Boolean(Number(r.is_verified)),
    avatar_key: r.avatar_key || '',
    display_name: r.display_name || r.username,
  }));

  await attachPostMedia(env, pagePosts);

  let fallbackMeta: { title: string; artist: string; cover: string } | null = null;
  for (const p of pagePosts) {
    const title = typeof p.music_title === 'string' ? p.music_title.trim() : '';
    const artist = typeof p.music_artist === 'string' ? p.music_artist.trim() : '';
    if (title || artist) {
      fallbackMeta = {
        title,
        artist,
        cover: typeof p.music_cover === 'string' && p.music_cover.trim() ? p.music_cover.trim() : cleanId,
      };
      break;
    }
  }

  const nextCursor = hasMore && pagePosts.length > 0 ? pagePosts[pagePosts.length - 1].id : null;
  return {
    posts: pagePosts,
    total_count: Number(countRow?.cnt || 0),
    has_more: hasMore,
    next_cursor: nextCursor,
    fallbackMeta,
  };
}

const HASHTAG_BODY_RE = /^[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40}$/;
const HASHTAG_HAS_LETTER_RE = /[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/;
const HASHTAG_IN_TEXT_RE = /(^|[^a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_&/])#([a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_]{2,40})(?![a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ0-9_])/g;

export function normalizeHashtag(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^#+/, '').trim().toLowerCase();
  if (!cleaned || !HASHTAG_BODY_RE.test(cleaned)) return null;
  if (!HASHTAG_HAS_LETTER_RE.test(cleaned)) return null;
  return cleaned;
}

export function extractHashtagsFromCaption(caption: string | null | undefined): string[] {
  if (!caption || typeof caption !== 'string') return [];
  const tags: string[] = [];
  const seen = new Set<string>();
  const re = new RegExp(HASHTAG_IN_TEXT_RE.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(caption)) !== null) {
    const clean = m[2].toLowerCase();
    if (!HASHTAG_HAS_LETTER_RE.test(clean)) continue;
    if (!seen.has(clean)) {
      seen.add(clean);
      tags.push(clean);
    }
  }
  return tags;
}

export function captionHasExactHashtag(caption: string | null | undefined, normalizedTag: string): boolean {
  if (!caption || !normalizedTag) return false;
  const re = new RegExp(HASHTAG_IN_TEXT_RE.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(caption)) !== null) {
    if (m[2].toLowerCase() === normalizedTag) return true;
  }
  return false;
}

function escapeSqlLikeValue(val: string): string {
  return val.replace(/!/g, '!!').replace(/%/g, '!%').replace(/_/g, '!_');
}

export interface ExploreTagPostsResult {
  tag: string;
  posts: ExploreMusicPostItem[];
  total_count: number;
  has_more: boolean;
  next_cursor: number | null;
  cover_image_key: string;
}

export async function getPostsByHashtag(
  env: Env,
  rawTag: string,
  cursor?: number | null,
  limit: number = 24,
): Promise<ExploreTagPostsResult> {
  const tag = normalizeHashtag(rawTag);
  if (!tag) {
    return { tag: '', posts: [], total_count: 0, has_more: false, next_cursor: null, cover_image_key: '' };
  }
  const safeLimit = Math.max(1, Math.min(36, Math.floor(limit) || 24));
  const safeCursor = cursor && Number.isInteger(cursor) && cursor > 0 ? cursor : null;

  const likeLower = `%#${escapeSqlLikeValue(tag)}%`;
  const capTag = tag.charAt(0).toUpperCase() + tag.slice(1);
  const likeCap = `%#${escapeSqlLikeValue(capTag)}%`;

  const matchClause = `(p.reports_count IS NULL OR p.reports_count < 5)
       AND (
         LOWER(p.caption) LIKE ?1 ESCAPE '!'
         OR p.caption LIKE ?2 ESCAPE '!'
         OR EXISTS (SELECT 1 FROM post_tags pt WHERE pt.post_id = p.id AND LOWER(pt.tag) = ?3)
       )`;

  const batchLimit = Math.max(safeLimit * 3 + 12, 80);

  const countPromise = env.DB.prepare(
    `SELECT p.id, p.caption
     FROM posts p
     WHERE ${matchClause}
     ORDER BY p.id DESC
     LIMIT 5000`,
  )
    .bind(likeLower, likeCap, tag)
    .all<{ id: number; caption: string }>();

  const matchedPosts: ExploreMusicPostItem[] = [];
  let scanCursor = safeCursor;
  let reachedEnd = false;

  for (let iter = 0; iter < 5 && matchedPosts.length < safeLimit + 1; iter++) {
    const pageSql = scanCursor
      ? `SELECT p.id, p.user_id, p.image_key,
                COALESCE(p.image_width, 0) AS image_width,
                COALESCE(p.image_height, 0) AS image_height,
                p.caption, p.created_at, p.edited_at,
                p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
                u.username, u.display_name, u.avatar_key, u.is_verified,
                (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
                (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
         FROM posts p
         JOIN users u ON u.id = p.user_id
         WHERE ${matchClause} AND p.id < ?4
         ORDER BY p.id DESC
         LIMIT ?5`
      : `SELECT p.id, p.user_id, p.image_key,
                COALESCE(p.image_width, 0) AS image_width,
                COALESCE(p.image_height, 0) AS image_height,
                p.caption, p.created_at, p.edited_at,
                p.music_id, p.music_title, p.music_artist, p.music_cover, p.music_start, p.music_end,
                u.username, u.display_name, u.avatar_key, u.is_verified,
                (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS likes_count,
                (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comments_count
         FROM posts p
         JOIN users u ON u.id = p.user_id
         WHERE ${matchClause}
         ORDER BY p.id DESC
         LIMIT ?4`;

    const res = scanCursor
      ? await env.DB.prepare(pageSql).bind(likeLower, likeCap, tag, scanCursor, batchLimit).all<ExploreMusicPostItem>()
      : await env.DB.prepare(pageSql).bind(likeLower, likeCap, tag, batchLimit).all<ExploreMusicPostItem>();

    const rows = res.results || [];
    if (rows.length === 0) {
      reachedEnd = true;
      break;
    }

    for (const r of rows) {
      if (!captionHasExactHashtag(r.caption, tag)) continue;
      matchedPosts.push({
        ...r,
        id: Number(r.id),
        user_id: Number(r.user_id),
        image_width: Number(r.image_width) || 0,
        image_height: Number(r.image_height) || 0,
        likes_count: Number(r.likes_count) || 0,
        comments_count: Number(r.comments_count) || 0,
        is_verified: Boolean(Number(r.is_verified)),
        avatar_key: r.avatar_key || '',
        display_name: r.display_name || r.username,
      });
      if (matchedPosts.length >= safeLimit + 1) break;
    }

    const lastId = Number(rows[rows.length - 1].id);
    if (!Number.isInteger(lastId) || lastId <= 1 || rows.length < batchLimit) {
      reachedEnd = true;
      break;
    }
    scanCursor = lastId;
  }

  const countRowsRes = await countPromise;
  let totalCount = 0;
  for (const r of countRowsRes.results || []) {
    if (captionHasExactHashtag(r.caption, tag)) {
      totalCount++;
    }
  }

  const hasMore = matchedPosts.length > safeLimit || (!reachedEnd && matchedPosts.length === safeLimit);
  const pagePosts = matchedPosts.slice(0, safeLimit);
  await attachPostMedia(env, pagePosts);

  const nextCursor = hasMore && pagePosts.length > 0 ? pagePosts[pagePosts.length - 1].id : null;
  const coverImageKey = pagePosts.length > 0 ? pagePosts[0].image_key : '';

  return {
    tag,
    posts: pagePosts,
    total_count: Math.max(totalCount, pagePosts.length),
    has_more: hasMore && nextCursor !== null,
    next_cursor: nextCursor,
    cover_image_key: coverImageKey,
  };
}
