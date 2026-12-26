import { Env } from '../../types';

const EMOJI_SOURCE = 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/';
const EMOJI_FILE_RE = /^[0-9a-f]{4,6}(?:-[0-9a-f]{4,6}){0,9}\.png$/;
const MAX_EMOJI_BYTES = 64 * 1024;
const FOUND_CACHE = 'public, max-age=31536000, immutable';
const MISSING_CACHE = 'public, max-age=86400';
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];

function missing(cacheControl: string): Response {
  return new Response('Not Found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain', 'Cache-Control': cacheControl, 'X-Content-Type-Options': 'nosniff' },
  });
}

export function isIosEmojiEnabled(env: Env): boolean {
  return !/^(off|0|false|no)$/i.test(String(env.IOS_EMOJI || '').trim());
}

export async function handleIosEmoji(
  env: Env,
  file: string,
  origin: string,
  ctx?: { waitUntil(p: Promise<unknown>): void },
): Promise<Response> {
  if (!isIosEmojiEnabled(env) || !EMOJI_FILE_RE.test(file)) return missing('no-store');

  const edgeCache = typeof globalThis !== 'undefined'
    ? (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default || null
    : null;
  const cacheUrl = `${origin}/emoji/ios/${file}`;
  if (edgeCache) {
    try {
      const hit = await edgeCache.match(cacheUrl);
      if (hit) return hit;
    } catch {}
  }

  let response: Response;
  try {
    const upstream = await fetch(EMOJI_SOURCE + file, { signal: AbortSignal.timeout(6000) });
    if (upstream.status === 404) {
      response = missing(MISSING_CACHE);
    } else {
      if (!upstream.ok) return missing('no-store');
      const bytes = new Uint8Array(await upstream.arrayBuffer());
      if (bytes.length > MAX_EMOJI_BYTES || PNG_MAGIC.some((b, i) => bytes[i] !== b)) return missing('no-store');
      response = new Response(bytes, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': FOUND_CACHE,
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'",
        },
      });
    }
  } catch {
    return missing('no-store');
  }

  if (edgeCache) {
    const put = edgeCache.put(cacheUrl, response.clone()).catch(() => {});
    if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(put);
  }
  return response;
}
