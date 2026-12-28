import { Env } from '../../types';
import { getUserFromRequest } from '../../auth';
import { consumeRateLimitAtomic } from '../../security';

export interface KlipyGifItem {
  id: string;
  title: string;
  preview_url: string;
  poster_url: string;
  url: string;
  width: number;
  height: number;
}

const KLIPY_API_BASE = 'https://api.klipy.com/api/v1';
const KLIPY_ALLOWED_HOSTS = new Set(['static.klipy.com', 'static2.klipy.com', 'media.klipy.com']);
const TRENDING_TTL_MS = 20 * 60 * 1000;
const SEARCH_TTL_MS = 20 * 60 * 1000;
const MAX_FULL_GIF_BYTES = 420 * 1024;
const MAX_CACHE_ENTRIES = 120;
const MAX_GIF_URL_LEN = 460;
const GIF_COMMENT_PREFIX = '[gif:';
const GIF_COMMENT_SUFFIX = ']';

interface CachedGifPage {
  ts: number;
  items: KlipyGifItem[];
  has_next: boolean;
}

const trendingCache = new Map<string, CachedGifPage>();
const searchCache = new Map<string, CachedGifPage>();

function jsonRes(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(extraHeaders || {}),
    },
  });
}

function getEdgeCache(): Cache | null {
  try {
    const g = globalThis as unknown as { caches?: { default?: Cache } };
    return g.caches && g.caches.default ? g.caches.default : null;
  } catch {
    return null;
  }
}

async function edgeJsonGet<T>(cacheKey: string): Promise<T | null> {
  const cache = getEdgeCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(cacheKey);
    if (!hit) return null;
    return (await hit.json()) as T;
  } catch {
    return null;
  }
}

async function edgeJsonSet(cacheKey: string, payload: unknown, ttlSec: number): Promise<void> {
  const cache = getEdgeCache();
  if (!cache) return;
  try {
    await cache.put(
      cacheKey,
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `public, max-age=${ttlSec}`,
        },
      }),
    );
  } catch {}
}

function setBoundedCache<T>(map: Map<string, T>, key: string, value: T, maxSize: number): void {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  while (map.size > maxSize) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
}

export function isAllowedKlipyMediaUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_GIF_URL_LEN) return false;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:') return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    if (!KLIPY_ALLOWED_HOSTS.has(host)) return false;
    const lp = u.pathname.toLowerCase();
    return lp.endsWith('.webp') || lp.endsWith('.gif') || lp.endsWith('.jpg') || lp.endsWith('.jpeg') || lp.endsWith('.png');
  } catch {
    return false;
  }
}

export function normalizeKlipyMediaUrl(rawUrl: unknown): string | null {
  if (!isAllowedKlipyMediaUrl(rawUrl)) return null;
  return String(rawUrl).trim();
}

export function parseGifCommentUrl(content: string | null | undefined): string | null {
  if (typeof content !== 'string') return null;
  const trimmed = content.trim();
  if (!trimmed.startsWith(GIF_COMMENT_PREFIX) || !trimmed.endsWith(GIF_COMMENT_SUFFIX)) return null;
  const inner = trimmed.slice(GIF_COMMENT_PREFIX.length, -GIF_COMMENT_SUFFIX.length).trim();
  return normalizeKlipyMediaUrl(inner);
}

export function formatGifCommentContent(validUrl: string): string {
  return `${GIF_COMMENT_PREFIX}${validUrl}${GIF_COMMENT_SUFFIX}`;
}

interface MediaVariant {
  url: string;
  width: number;
  height: number;
  size: number;
}

function readMediaVariant(fileObj: Record<string, unknown>, size: string, format: string): MediaVariant | null {
  const bucket = fileObj[size];
  if (!bucket || typeof bucket !== 'object') return null;
  const media = (bucket as Record<string, unknown>)[format];
  if (!media || typeof media !== 'object') return null;
  const m = media as Record<string, unknown>;
  const url = normalizeKlipyMediaUrl(m.url);
  if (!url) return null;
  const w = Number(m.width);
  const h = Number(m.height);
  const bytes = Number(m.size);
  return {
    url,
    width: Number.isFinite(w) && w > 0 ? Math.min(2000, Math.round(w)) : 240,
    height: Number.isFinite(h) && h > 0 ? Math.min(2000, Math.round(h)) : 240,
    size: Number.isFinite(bytes) && bytes > 0 ? bytes : 0,
  };
}

function pickMediaVariant(fileObj: Record<string, unknown>, preferredSizes: string[], formats = ['webp', 'gif']): MediaVariant | null {
  for (const sz of preferredSizes) {
    for (const fmt of formats) {
      const variant = readMediaVariant(fileObj, sz, fmt);
      if (variant) return variant;
    }
  }
  return null;
}

function pickFullVariant(fileObj: Record<string, unknown>): MediaVariant | null {
  const md = readMediaVariant(fileObj, 'md', 'webp');
  const hd = readMediaVariant(fileObj, 'hd', 'webp');
  const large = md && hd && hd.size > 0 && hd.size < md.size ? hd : md || hd;
  const small = readMediaVariant(fileObj, 'sm', 'webp');
  if (large && small && large.size > MAX_FULL_GIF_BYTES && small.size > 0 && small.size < large.size) return small;
  return large || pickMediaVariant(fileObj, ['md', 'sm', 'hd', 'xs']);
}

function withMediaHint(url: string, width: number, height: number, posterUrl: string): string {
  const base = url.split('#')[0];
  const dir = base.slice(0, base.lastIndexOf('/') + 1);
  const posterName = posterUrl.startsWith(dir) ? posterUrl.slice(dir.length) : '';
  const hint = `#${width}x${height}${/^[A-Za-z0-9_-]{1,80}\.jpe?g$/.test(posterName) ? `/${posterName}` : ''}`;
  return base.length + hint.length <= MAX_GIF_URL_LEN ? base + hint : base;
}

function normalizeKlipyItem(raw: unknown): KlipyGifItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const idRaw = obj.id !== undefined && obj.id !== null ? String(obj.id).trim() : '';
  const slugRaw = typeof obj.slug === 'string' ? obj.slug.trim() : '';
  const id = (idRaw || slugRaw).slice(0, 80);
  if (!id) return null;
  const title = typeof obj.title === 'string' ? obj.title.trim().slice(0, 120) : '';

  const fileObj = obj.file && typeof obj.file === 'object' ? (obj.file as Record<string, unknown>) : null;
  if (fileObj) {
    const preview = pickMediaVariant(fileObj, ['sm', 'xs', 'md', 'hd']);
    const full = pickFullVariant(fileObj);
    if (!preview || !full) return null;
    const poster = pickMediaVariant(fileObj, ['sm', 'md', 'xs', 'hd'], ['jpg'])?.url || '';
    return {
      id,
      title,
      preview_url: preview.url,
      poster_url: poster,
      url: withMediaHint(full.url, full.width, full.height, poster),
      width: full.width,
      height: full.height,
    };
  }

  const mf = obj.media_formats && typeof obj.media_formats === 'object' ? (obj.media_formats as Record<string, unknown>) : null;
  if (mf) {
    const pickMf = (keys: string[]) => {
      for (const k of keys) {
        const entry = mf[k];
        if (!entry || typeof entry !== 'object') continue;
        const e = entry as Record<string, unknown>;
        const url = normalizeKlipyMediaUrl(e.url);
        if (!url) continue;
        const dims = Array.isArray(e.dims) ? e.dims : [];
        const w = Number(dims[0]);
        const h = Number(dims[1]);
        return {
          url,
          width: Number.isFinite(w) && w > 0 ? Math.min(2000, Math.round(w)) : 240,
          height: Number.isFinite(h) && h > 0 ? Math.min(2000, Math.round(h)) : 240,
        };
      }
      return null;
    };
    const preview = pickMf(['tinygif', 'nanogif', 'mediumgif', 'gif']);
    const full = pickMf(['mediumgif', 'gif', 'tinygif']);
    if (!preview || !full) return null;
    return {
      id,
      title,
      preview_url: preview.url,
      poster_url: '',
      url: withMediaHint(full.url, full.width, full.height, ''),
      width: full.width,
      height: full.height,
    };
  }

  return null;
}

async function fetchKlipyJson(url: string, timeoutMs: number): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractKlipyPage(data: unknown): { items: KlipyGifItem[]; has_next: boolean } {
  if (!data || typeof data !== 'object') return { items: [], has_next: false };
  const root = data as Record<string, unknown>;
  const inner = root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : null;
  const rawList = inner && Array.isArray(inner.data)
    ? inner.data
    : (Array.isArray(root.results) ? root.results : []);
  const items: KlipyGifItem[] = [];
  const seen = new Set<string>();
  for (const row of rawList) {
    const item = normalizeKlipyItem(row);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    items.push(item);
  }
  const hasNext = inner ? Boolean(inner.has_next) : Boolean(root.next);
  return { items, has_next: hasNext && items.length > 0 };
}

function parsePageParam(raw: string | null): number {
  const n = parseInt(String(raw || '1'), 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(20, n);
}

export async function handleKlipyTrending(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Unauthorized' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `klipy:u:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonRes({ error: 'Too many requests' }, 429);

  const apiKey = typeof env.KLIPY_API === 'string' ? env.KLIPY_API.trim() : '';
  if (!apiKey) {
    return jsonRes({ items: [], page: 1, has_next: false, unavailable: true }, 503, { 'Cache-Control': 'no-store' });
  }

  const url = new URL(request.url);
  const page = parsePageParam(url.searchParams.get('page'));
  const cacheKey = `p:${page}`;
  const now = Date.now();

  const memHit = trendingCache.get(cacheKey);
  if (memHit && now - memHit.ts < TRENDING_TTL_MS) {
    return jsonRes({ items: memHit.items, page, has_next: memHit.has_next }, 200, { 'Cache-Control': 'private, max-age=120' });
  }

  const edgeKey = `https://media-cache.photogram.internal/klipy-trending/v2/${page}`;
  const edgeHit = await edgeJsonGet<{ items: KlipyGifItem[]; has_next: boolean }>(edgeKey);
  if (edgeHit && Array.isArray(edgeHit.items) && edgeHit.items.length > 0) {
    setBoundedCache(trendingCache, cacheKey, { ts: now, items: edgeHit.items, has_next: Boolean(edgeHit.has_next) }, MAX_CACHE_ENTRIES);
    return jsonRes({ items: edgeHit.items, page, has_next: Boolean(edgeHit.has_next) }, 200, { 'Cache-Control': 'private, max-age=120' });
  }

  const upstreamUrl = `${KLIPY_API_BASE}/${encodeURIComponent(apiKey)}/gifs/trending?page=${page}&per_page=24&customer_id=${encodeURIComponent(`pg_${currentUser.id}`)}&content_filter=medium`;
  const data = await fetchKlipyJson(upstreamUrl, 6500);
  if (!data) {
    return jsonRes({ items: [], page, has_next: false, upstream_error: true }, 502, { 'Cache-Control': 'no-store' });
  }

  const parsed = extractKlipyPage(data);
  if (parsed.items.length > 0) {
    setBoundedCache(trendingCache, cacheKey, { ts: now, items: parsed.items, has_next: parsed.has_next }, MAX_CACHE_ENTRIES);
    await edgeJsonSet(edgeKey, parsed, TRENDING_TTL_MS / 1000);
  }

  return jsonRes({ items: parsed.items, page, has_next: parsed.has_next }, 200, { 'Cache-Control': 'private, max-age=120' });
}

export async function handleKlipySearch(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Unauthorized' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `klipy:u:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonRes({ error: 'Too many requests' }, 429);

  const apiKey = typeof env.KLIPY_API === 'string' ? env.KLIPY_API.trim() : '';
  if (!apiKey) {
    return jsonRes({ items: [], page: 1, has_next: false, unavailable: true }, 503, { 'Cache-Control': 'no-store' });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  if (!q) {
    return handleKlipyTrending(request, env);
  }
  const page = parsePageParam(url.searchParams.get('page'));
  const cacheKey = `${q.toLowerCase()}:${page}`;
  const now = Date.now();

  const memHit = searchCache.get(cacheKey);
  if (memHit && now - memHit.ts < SEARCH_TTL_MS) {
    return jsonRes({ items: memHit.items, page, has_next: memHit.has_next }, 200, { 'Cache-Control': 'private, max-age=60' });
  }

  const edgeKey = `https://media-cache.photogram.internal/klipy-search/v2/${encodeURIComponent(q.toLowerCase())}/${page}`;
  const edgeHit = await edgeJsonGet<{ items: KlipyGifItem[]; has_next: boolean }>(edgeKey);
  if (edgeHit && Array.isArray(edgeHit.items) && edgeHit.items.length > 0) {
    setBoundedCache(searchCache, cacheKey, { ts: now, items: edgeHit.items, has_next: Boolean(edgeHit.has_next) }, MAX_CACHE_ENTRIES);
    return jsonRes({ items: edgeHit.items, page, has_next: Boolean(edgeHit.has_next) }, 200, { 'Cache-Control': 'private, max-age=60' });
  }

  const upstreamUrl = `${KLIPY_API_BASE}/${encodeURIComponent(apiKey)}/gifs/search?q=${encodeURIComponent(q)}&page=${page}&per_page=24&customer_id=${encodeURIComponent(`pg_${currentUser.id}`)}&content_filter=medium`;
  const data = await fetchKlipyJson(upstreamUrl, 6500);
  if (!data) {
    return jsonRes({ items: [], page, has_next: false, upstream_error: true }, 502, { 'Cache-Control': 'no-store' });
  }

  const parsed = extractKlipyPage(data);
  if (parsed.items.length > 0) {
    setBoundedCache(searchCache, cacheKey, { ts: now, items: parsed.items, has_next: parsed.has_next }, MAX_CACHE_ENTRIES);
    await edgeJsonSet(edgeKey, parsed, SEARCH_TTL_MS / 1000);
  }

  return jsonRes({ items: parsed.items, page, has_next: parsed.has_next }, 200, { 'Cache-Control': 'private, max-age=60' });
}
