import { Env } from '../../types';
import { getUserFromRequest } from '../../auth';
import { consumeRateLimitAtomic } from '../../security';

export interface DeezerTrackItem {
  id: string;
  title: string;
  artist: string;
  cover_hash: string;
  duration: number;
}

const DEEZER_API_BASE = 'https://api.deezer.com';
const DEEZER_COVER_RE = /^https:\/\/(?:cdn-images|e-cdns-images)\.dzcdn\.net\/images\/cover\/([a-f0-9]{32})\//i;
const TRACK_ID_RE = /^[0-9]{1,18}$/;
const COVER_HASH_RE = /^[a-f0-9]{32}$/;
const RANGE_HEADER_RE = /^bytes=\d*-\d*$/;

const CHART_TTL_MS = 5 * 60 * 1000;
const SEARCH_TTL_MS = 2 * 60 * 1000;
const PREVIEW_TTL_MS = 5 * 60 * 1000;
const MAX_SEARCH_CACHE = 60;
const MAX_PREVIEW_CACHE = 200;

let chartCache: { ts: number; tracks: DeezerTrackItem[] } | null = null;
const searchCache = new Map<string, { ts: number; tracks: DeezerTrackItem[] }>();
const previewCache = new Map<string, { ts: number; previewUrl: string }>();

function jsonRes(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(extraHeaders || {}),
    },
  });
}

export function extractDeezerCoverHash(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  const m = DEEZER_COVER_RE.exec(rawUrl.trim());
  return m ? m[1].toLowerCase() : '';
}

export function isValidDeezerTrackId(raw: unknown): boolean {
  return typeof raw === 'string' && TRACK_ID_RE.test(raw.trim());
}

export function isValidDeezerCoverHash(raw: unknown): boolean {
  return typeof raw === 'string' && COVER_HASH_RE.test(raw.trim());
}

function isAllowedDeezerPreviewUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    return host.endsWith('.dzcdn.net') && host.includes('preview');
  } catch {
    return false;
  }
}

function normalizeTrack(raw: unknown): { item: DeezerTrackItem; previewUrl: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const idStr = obj.id !== undefined && obj.id !== null ? String(obj.id).trim() : '';
  if (!TRACK_ID_RE.test(idStr)) return null;
  const title = typeof obj.title_short === 'string' && obj.title_short.trim()
    ? obj.title_short.trim().slice(0, 120)
    : (typeof obj.title === 'string' ? obj.title.trim().slice(0, 120) : '');
  const artistObj = obj.artist && typeof obj.artist === 'object' ? (obj.artist as Record<string, unknown>) : null;
  const artist = artistObj && typeof artistObj.name === 'string' ? artistObj.name.trim().slice(0, 100) : '';
  if (!title || !artist) return null;
  const previewUrl = typeof obj.preview === 'string' ? obj.preview.trim() : '';
  if (!isAllowedDeezerPreviewUrl(previewUrl)) return null;
  const albumObj = obj.album && typeof obj.album === 'object' ? (obj.album as Record<string, unknown>) : null;
  const coverHash = albumObj
    ? (extractDeezerCoverHash(albumObj.cover_medium) || extractDeezerCoverHash(albumObj.cover) || extractDeezerCoverHash(albumObj.cover_small))
    : '';
  const duration = Number.isFinite(Number(obj.duration)) ? Math.max(0, Math.min(3600, Math.round(Number(obj.duration)))) : 30;
  return {
    item: {
      id: idStr,
      title,
      artist,
      cover_hash: coverHash,
      duration,
    },
    previewUrl,
  };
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

async function fetchJsonWithTimeout(url: string, timeoutMs: number): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchChartTracks(): Promise<DeezerTrackItem[]> {
  const now = Date.now();
  if (chartCache && now - chartCache.ts < CHART_TTL_MS) {
    return chartCache.tracks;
  }
  const data = await fetchJsonWithTimeout(`${DEEZER_API_BASE}/chart/0/tracks?limit=30`, 6500) as { data?: unknown[] } | null;
  const rawList = data && Array.isArray(data.data) ? data.data : [];
  const tracks: DeezerTrackItem[] = [];
  const seen = new Set<string>();
  for (const row of rawList) {
    const parsed = normalizeTrack(row);
    if (!parsed || seen.has(parsed.item.id)) continue;
    seen.add(parsed.item.id);
    tracks.push(parsed.item);
    setBoundedCache(previewCache, parsed.item.id, { ts: now, previewUrl: parsed.previewUrl }, MAX_PREVIEW_CACHE);
  }
  if (tracks.length > 0) {
    chartCache = { ts: now, tracks };
  }
  return tracks;
}

async function resolvePreviewUrl(trackId: string, forceFresh: boolean = false): Promise<string | null> {
  const now = Date.now();
  if (!forceFresh) {
    const cached = previewCache.get(trackId);
    if (cached && now - cached.ts < PREVIEW_TTL_MS && isAllowedDeezerPreviewUrl(cached.previewUrl)) {
      return cached.previewUrl;
    }
  }
  const data = await fetchJsonWithTimeout(`${DEEZER_API_BASE}/track/${encodeURIComponent(trackId)}`, 6500);
  const parsed = normalizeTrack(data);
  if (!parsed) return null;
  setBoundedCache(previewCache, trackId, { ts: now, previewUrl: parsed.previewUrl }, MAX_PREVIEW_CACHE);
  return parsed.previewUrl;
}

export async function handleDeezerChart(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Необходима авторизация' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `deezer:chart:${currentUser.id}`, 30, 60);
  if (!allowed) return jsonRes({ error: 'Слишком много запросов' }, 429);

  const tracks = await fetchChartTracks();
  return jsonRes({ tracks }, 200, { 'Cache-Control': 'private, max-age=120' });
}

export async function handleDeezerSearch(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Необходима авторизация' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `deezer:search:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonRes({ error: 'Слишком много запросов' }, 429);

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  if (!q) {
    const tracks = await fetchChartTracks();
    return jsonRes({ tracks }, 200, { 'Cache-Control': 'private, max-age=120' });
  }

  const key = q.toLowerCase();
  const now = Date.now();
  const cached = searchCache.get(key);
  if (cached && now - cached.ts < SEARCH_TTL_MS) {
    return jsonRes({ tracks: cached.tracks }, 200, { 'Cache-Control': 'private, max-age=60' });
  }

  const data = await fetchJsonWithTimeout(
    `${DEEZER_API_BASE}/search/track?q=${encodeURIComponent(q)}&limit=25`,
    6500,
  ) as { data?: unknown[] } | null;

  const rawList = data && Array.isArray(data.data) ? data.data : [];
  const tracks: DeezerTrackItem[] = [];
  const seen = new Set<string>();
  for (const row of rawList) {
    const parsed = normalizeTrack(row);
    if (!parsed || seen.has(parsed.item.id)) continue;
    seen.add(parsed.item.id);
    tracks.push(parsed.item);
    setBoundedCache(previewCache, parsed.item.id, { ts: now, previewUrl: parsed.previewUrl }, MAX_PREVIEW_CACHE);
  }
  setBoundedCache(searchCache, key, { ts: now, tracks }, MAX_SEARCH_CACHE);
  return jsonRes({ tracks }, 200, { 'Cache-Control': 'private, max-age=60' });
}

export async function handleDeezerStream(request: Request, env: Env, trackId: string): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return new Response('Unauthorized', { status: 401 });

  const cleanId = (trackId || '').trim();
  if (!TRACK_ID_RE.test(cleanId)) {
    return new Response('Bad Request', { status: 400 });
  }

  const allowed = await consumeRateLimitAtomic(env, `deezer:stream:${currentUser.id}`, 120, 60);
  if (!allowed) return new Response('Too Many Requests', { status: 429 });

  const reqRange = (request.headers.get('range') || '').trim();
  const upstreamHeaders: Record<string, string> = {};
  if (reqRange && RANGE_HEADER_RE.test(reqRange)) {
    upstreamHeaders.Range = reqRange;
  }

  let previewUrl = await resolvePreviewUrl(cleanId, false);
  if (!previewUrl) return new Response('Not Found', { status: 404 });

  let upstream = await fetch(previewUrl, { method: 'GET', headers: upstreamHeaders });
  if (upstream.status === 403 || upstream.status === 410) {
    previewCache.delete(cleanId);
    previewUrl = await resolvePreviewUrl(cleanId, true);
    if (!previewUrl) return new Response('Not Found', { status: 404 });
    upstream = await fetch(previewUrl, { method: 'GET', headers: upstreamHeaders });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new Response('Bad Gateway', { status: 502 });
  }

  const ct = (upstream.headers.get('content-type') || 'audio/mpeg').toLowerCase();
  if (!ct.startsWith('audio/') && ct !== 'application/octet-stream') {
    return new Response('Bad Gateway', { status: 502 });
  }

  const outHeaders = new Headers();
  outHeaders.set('Content-Type', ct.startsWith('audio/') ? ct : 'audio/mpeg');
  outHeaders.set('Accept-Ranges', 'bytes');
  outHeaders.set('Cache-Control', 'private, max-age=300');
  outHeaders.set('X-Content-Type-Options', 'nosniff');
  outHeaders.set('Content-Security-Policy', "default-src 'none'");
  const contentLength = upstream.headers.get('content-length');
  if (contentLength) outHeaders.set('Content-Length', contentLength);
  const contentRange = upstream.headers.get('content-range');
  if (contentRange) outHeaders.set('Content-Range', contentRange);

  return new Response(upstream.body, {
    status: upstream.status === 206 ? 206 : 200,
    headers: outHeaders,
  });
}

export async function handleDeezerCover(request: Request, env: Env, coverHash: string): Promise<Response> {
  const cleanHash = (coverHash || '').trim().toLowerCase();
  if (!COVER_HASH_RE.test(cleanHash)) {
    return new Response('Bad Request', { status: 400 });
  }

  const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default || null;
  const cacheUrl = `https://media-cache.photogram.internal/deezer-cover/${cleanHash}`;
  if (edgeCache && request.method === 'GET') {
    try {
      const hit = await edgeCache.match(cacheUrl);
      if (hit) return hit;
    } catch {}
  }

  const upstream = await fetch(`https://cdn-images.dzcdn.net/images/cover/${cleanHash}/250x250-000000-80-0-0.jpg`);
  if (!upstream.ok) {
    return new Response('Not Found', { status: 404 });
  }
  const ct = (upstream.headers.get('content-type') || '').toLowerCase();
  if (!ct.startsWith('image/')) {
    return new Response('Bad Gateway', { status: 502 });
  }

  const outHeaders = new Headers();
  outHeaders.set('Content-Type', ct);
  outHeaders.set('Cache-Control', 'public, max-age=86400');
  outHeaders.set('X-Content-Type-Options', 'nosniff');
  outHeaders.set('Content-Security-Policy', "default-src 'none'");

  const resp = new Response(upstream.body, { status: 200, headers: outHeaders });
  if (edgeCache && request.method === 'GET') {
    try {
      await edgeCache.put(cacheUrl, resp.clone());
    } catch {}
  }
  return resp;
}
