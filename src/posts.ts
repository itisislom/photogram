import { Env, Post, PostMediaItem, FeedPost, Comment } from './types';
import { getUserFromRequest } from './auth';
import { savePostTags, adjustAffinity, adjustTagAffinity, adjustPostEngagementBatch, invalidateRecommendationCaches } from './recommendations';
import { createNotification, extractMentionUsernames, notifyMentionedUsers, removeNotification } from './notifications';
import { isValidDeezerCoverHash, isValidDeezerTrackId } from './functions/deezer';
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
const MAX_THUMB_IMAGE_SIZE = 300 * 1024;
const MAX_FULL_IMAGE_SIZE = 2.5 * 1024 * 1024;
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
  if (!isValidDeezerTrackId(rawId)) {
    return { ok: false, error: 'Некорректный идентификатор трека' };
  }
  const rawTitle = typeof form.get('music_title') === 'string' ? (form.get('music_title') as string).trim().slice(0, 120) : '';
  const rawArtist = typeof form.get('music_artist') === 'string' ? (form.get('music_artist') as string).trim().slice(0, 100) : '';
  if (!rawTitle || !rawArtist) {
    return { ok: false, error: 'Некорректные метаданные трека' };
  }
  const rawCover = typeof form.get('music_cover') === 'string' ? (form.get('music_cover') as string).trim().toLowerCase() : '';
  const cover = rawCover && isValidDeezerCoverHash(rawCover) ? rawCover : null;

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
    thumbBytes: Uint8Array | null;
    fullBytes: Uint8Array | null;
  }

  const rawFiles: Array<{ main: File; thumb: File | null; full: File | null }> = [];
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
      const tf = i === 0 ? form.get('image_thumb_0') || form.get('image_thumb') : null;
      const ff = form.get(`image_full_${i}`);
      rawFiles.push({
        main: f,
        thumb: tf && typeof tf !== 'string' ? tf : null,
        full: ff && typeof ff !== 'string' ? ff : null,
      });
    }
  } else {
    const singleFile = form.get('image');
    if (!singleFile || typeof singleFile === 'string') {
      return jsonError('Файл изображения не передан', 400);
    }
    const tf = form.get('image_thumb');
    const ff = form.get('image_full');
    rawFiles.push({
      main: singleFile,
      thumb: tf && typeof tf !== 'string' ? tf : null,
      full: ff && typeof ff !== 'string' ? ff : null,
    });
  }

  if (rawFiles.length === 0 || rawFiles.length > MAX_CAROUSEL_ITEMS) {
    return jsonError(`Допустимо от 1 до ${MAX_CAROUSEL_ITEMS} фото в одной публикации`, 400);
  }

  const validatedSlides: ParsedSlideInput[] = [];
  let totalBytes = 0;
  let firstRatio = 0;

  for (let i = 0; i < rawFiles.length; i++) {
    const item = rawFiles[i];
    if (item.main.size <= 0 || item.main.size > MAX_POST_IMAGE_SIZE) {
      return jsonError('Максимальный размер фото — 5 МБ', 400);
    }
    const bytes = new Uint8Array(await item.main.arrayBuffer());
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

    let thumbBytes: Uint8Array | null = null;
    let fullBytes: Uint8Array | null = null;

    if (i === 0 && item.thumb) {
      if (item.thumb.size <= 0 || item.thumb.size > MAX_THUMB_IMAGE_SIZE) {
        return jsonError('Неверный размер миниатюры изображения', 400);
      }
      const tb = new Uint8Array(await item.thumb.arrayBuffer());
      totalBytes += tb.byteLength;
      if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
        return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
      }
      const detThumb = validateImageBytes(tb, 512);
      if (!detThumb || detThumb.ext !== 'webp' || !isValidPostAspect(detThumb.width, detThumb.height)) {
        return jsonError('Неверный формат миниатюры изображения', 400);
      }
      thumbBytes = tb;
    }

    if (item.full) {
      if (item.full.size <= 0 || item.full.size > MAX_FULL_IMAGE_SIZE) {
        return jsonError('Неверный размер полной версии изображения', 400);
      }
      const fb = new Uint8Array(await item.full.arrayBuffer());
      totalBytes += fb.byteLength;
      if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
        return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
      }
      const detFull = validateImageBytes(fb, 2048);
      if (!detFull || detFull.ext !== 'webp' || !isValidPostAspect(detFull.width, detFull.height)) {
        return jsonError('Неверный формат полной версии изображения', 400);
      }
      fullBytes = fb;
    }

    validatedSlides.push({
      bytes,
      mime: detected.mime,
      ext: detected.ext,
      width: detected.width,
      height: detected.height,
      thumbBytes,
      fullBytes,
    });
  }

  const captionRaw = typeof form.get('caption') === 'string' ? (form.get('caption') as string) : '';
  const caption = captionRaw.trim().slice(0, MAX_CAPTION_LEN);
  const musicParsed = parsePostMusicFromForm(form);
  if (!musicParsed.ok) {
    return jsonError(musicParsed.error, 400);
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
  let firstThumbKey: string | null = null;
  let firstFullKey: string | null = null;
  const stamp = Date.now();
  const groupUid = crypto.randomUUID().slice(0, 8);

  for (let i = 0; i < validatedSlides.length; i++) {
    const s = validatedSlides[i];
    const suffix = i === 0 ? '' : `_m${i}`;
    const baseKey = `posts/${currentUser.id}_${stamp}_${groupUid}${suffix}`;
    const imageKey = `${baseKey}.${s.ext}`;
    const thumbKey = i === 0 && s.ext === 'webp' && s.thumbBytes ? `${baseKey}_thumb.webp` : null;
    const fullKey = s.ext === 'webp' && s.fullBytes ? `${baseKey}_full.webp` : null;
    if (i === 0) {
      firstThumbKey = thumbKey;
      firstFullKey = fullKey;
    }

    uploadedKeys.push(imageKey);
    putTasks.push(
      env.STORAGE.put(imageKey, s.bytes, {
        httpMetadata: { contentType: s.mime, cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
      }),
    );
    if (thumbKey && s.thumbBytes) {
      uploadedKeys.push(thumbKey);
      putTasks.push(
        env.STORAGE.put(thumbKey, s.thumbBytes, {
          httpMetadata: { contentType: 'image/webp', cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
        }),
      );
    }
    if (fullKey && s.fullBytes) {
      uploadedKeys.push(fullKey);
      putTasks.push(
        env.STORAGE.put(fullKey, s.fullBytes, {
          httpMetadata: { contentType: 'image/webp', cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
        }),
      );
    }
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
): Promise<EditablePostData | null> {
  if (!Number.isInteger(postId) || postId <= 0 || !Number.isInteger(userId) || userId <= 0) {
    return null;
  }
  const post = await env.DB.prepare(
    'SELECT id, user_id, image_key, COALESCE(image_width, 0) AS image_width, COALESCE(image_height, 0) AS image_height, COALESCE(caption, \'\') AS caption, music_id, music_title, music_artist, music_cover, music_start, music_end FROM posts WHERE id = ?',
  )
    .bind(postId)
    .first<Post>();
  if (!post || Number(post.user_id) !== Number(userId)) {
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

  if (Number(post.user_id) !== Number(currentUser.id)) {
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
        thumbBytes: Uint8Array | null;
        fullBytes: Uint8Array | null;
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

      let thumbBytes: Uint8Array | null = null;
      let fullBytes: Uint8Array | null = null;

      if (i === 0) {
        const tf = form.get('image_thumb_0') || form.get(`image_thumb_${fileIdx}`);
        if (tf && typeof tf !== 'string') {
          if (tf.size <= 0 || tf.size > MAX_THUMB_IMAGE_SIZE) {
            return jsonError('Неверный размер миниатюры изображения', 400);
          }
          const tb = new Uint8Array(await tf.arrayBuffer());
          totalBytes += tb.byteLength;
          if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
            return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
          }
          const detThumb = validateImageBytes(tb, 512);
          if (!detThumb || detThumb.ext !== 'webp' || !isValidPostAspect(detThumb.width, detThumb.height)) {
            return jsonError('Неверный формат миниатюры изображения', 400);
          }
          thumbBytes = tb;
        }
      }

      const ff = form.get(`image_full_${fileIdx}`);
      if (ff && typeof ff !== 'string') {
        if (ff.size <= 0 || ff.size > MAX_FULL_IMAGE_SIZE) {
          return jsonError('Неверный размер полной версии изображения', 400);
        }
        const fb = new Uint8Array(await ff.arrayBuffer());
        totalBytes += fb.byteLength;
        if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
          return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
        }
        const detFull = validateImageBytes(fb, 2048);
        if (!detFull || detFull.ext !== 'webp' || !isValidPostAspect(detFull.width, detFull.height)) {
          return jsonError('Неверный формат полной версии изображения', 400);
        }
        fullBytes = fb;
      }

      resolvedSlides.push({
        kind: 'new',
        bytes,
        mime: detected.mime,
        ext: detected.ext,
        width: detected.width,
        height: detected.height,
        thumbBytes,
        fullBytes,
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

  let existingCoverThumbBytes: Uint8Array | null = null;
  let existingCoverThumbKey: string | null = null;
  if (resolvedSlides[0].kind === 'existing') {
    const ctf = form.get('cover_thumb');
    const derived = derivePostVariantKeys(resolvedSlides[0].image_key);
    if (ctf && typeof ctf !== 'string' && derived.thumbKey) {
      if (ctf.size <= 0 || ctf.size > MAX_THUMB_IMAGE_SIZE) {
        return jsonError('Неверный размер миниатюры изображения', 400);
      }
      const tb = new Uint8Array(await ctf.arrayBuffer());
      totalBytes += tb.byteLength;
      if (totalBytes > MAX_CAROUSEL_TOTAL_SIZE) {
        return jsonError('Слишком большой размер публикации (максимум 25 МБ)', 413);
      }
      const detThumb = validateImageBytes(tb, 512);
      if (!detThumb || detThumb.ext !== 'webp' || !isValidPostAspect(detThumb.width, detThumb.height)) {
        return jsonError('Неверный формат миниатюры изображения', 400);
      }
      existingCoverThumbBytes = tb;
      existingCoverThumbKey = derived.thumbKey;
    }
  }

  const captionRaw = typeof form.get('caption') === 'string' ? (form.get('caption') as string) : '';
  const caption = captionRaw.trim().slice(0, MAX_CAPTION_LEN);
  const musicParsed = parsePostMusicFromForm(form);
  if (!musicParsed.ok) {
    return jsonError(musicParsed.error, 400);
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
      const baseKey = `posts/${currentUser.id}_${stamp}_${groupUid}${suffix}`;
      const imageKey = `${baseKey}.${s.ext}`;
      const thumbKey = i === 0 && s.ext === 'webp' && s.thumbBytes ? `${baseKey}_thumb.webp` : null;
      const fullKey = s.ext === 'webp' && s.fullBytes ? `${baseKey}_full.webp` : null;

      uploadedNewKeys.push(imageKey);
      putTasks.push(
        env.STORAGE.put(imageKey, s.bytes, {
          httpMetadata: { contentType: s.mime, cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
        }),
      );
      if (thumbKey && s.thumbBytes) {
        uploadedNewKeys.push(thumbKey);
        putTasks.push(
          env.STORAGE.put(thumbKey, s.thumbBytes, {
            httpMetadata: { contentType: 'image/webp', cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
          }),
        );
      }
      if (fullKey && s.fullBytes) {
        uploadedNewKeys.push(fullKey);
        putTasks.push(
          env.STORAGE.put(fullKey, s.fullBytes, {
            httpMetadata: { contentType: 'image/webp', cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
          }),
        );
      }
      finalMedia.push({
        image_key: imageKey,
        image_width: s.width,
        image_height: s.height,
        position: i,
      });
    }
  }

  if (existingCoverThumbKey && existingCoverThumbBytes) {
    putTasks.push(
      env.STORAGE.put(existingCoverThumbKey, existingCoverThumbBytes, {
        httpMetadata: { contentType: 'image/webp', cacheControl: PUBLIC_MEDIA_CACHE_CONTROL },
      }),
    );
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
        currentUser.id,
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
  if (existingCoverThumbKey) {
    await purgePublicMediaEdgeCache([existingCoverThumbKey]);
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
      can_delete: Boolean(currentUser && (currentUser.id === c.user_id || currentUser.id === post.user_id)),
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
  let rawParentId: unknown = undefined;

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const parsed = await readJsonWithLimit<{ post_id?: unknown; content?: unknown; parent_id?: unknown }>(request, 8192);
    if (!parsed.ok) return jsonError('Неверный формат запроса', parsed.status);
    postId = parsePositiveId(parsed.data?.post_id);
    if (typeof parsed.data?.content === 'string') content = parsed.data.content;
    rawParentId = parsed.data?.parent_id;
  } else {
    try {
      if (!checkContentLength(request, 16384)) return jsonError('Неверный формат запроса', 413);
      const form = await request.formData();
      postId = parsePositiveId(form.get('post_id'));
      const rawContent = form.get('content');
      if (typeof rawContent === 'string') content = rawContent;
      rawParentId = form.get('parent_id');
    } catch { }
  }

  if (!postId) {
    return jsonError('Идентификатор публикации не указан', 400);
  }

  content = content.trim();
  if (!content) {
    return jsonError('Комментарий не может быть пустым', 400);
  }
  if (content.length > 500) {
    return jsonError('Максимальная длина комментария — 500 символов', 400);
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
        commentPreview: content,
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
          commentPreview: content,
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
        commentPreview: content,
      }),
    );
  }
  notifyPromises.push(
    notifyMentionedUsers(env, {
      text: content,
      actorId: currentUser.id,
      postId,
      commentId: commentId || null,
      excludeUserIds: alreadyNotifiedIds,
    }),
  );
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

  const canDelete = currentUser.id === comment.user_id || currentUser.id === comment.post_author_id;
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
        commentPreview: comment.content,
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
