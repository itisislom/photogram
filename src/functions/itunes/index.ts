import { Env } from '../../types';
import { getUserFromRequest } from '../../auth';
import { consumeRateLimitAtomic } from '../../security';

export interface ItunesTrackItem {
  id: string;
  title: string;
  artist: string;
  cover_hash: string;
  duration: number;
  source: 'iTunes';
}

interface CachedTrackMedia {
  ts: number;
  previewUrl: string;
  artworkUrl: string;
}

const ITUNES_API_BASE = 'https://itunes.apple.com';
const TRACK_ID_RE = /^[0-9]{1,18}$/;
const RANGE_HEADER_RE = /^bytes=\d*-\d*$/;
const ITUNES_ARTWORK_HOST_RE = /^is[1-5]-ssl\.mzstatic\.com$/i;
const ARTWORK_SIZE_RE = /\/\d+x\d+bb\.(?:jpg|jpeg|png|webp)$/i;

const CHART_TTL_MS = 5 * 60 * 1000;
const SEARCH_TTL_MS = 2 * 60 * 1000;
const MEDIA_TTL_MS = 10 * 60 * 1000;
const MAX_SEARCH_CACHE = 60;
const MAX_MEDIA_CACHE = 300;

let chartCache: { ts: number; tracks: ItunesTrackItem[] } | null = null;
const searchCache = new Map<string, { ts: number; tracks: ItunesTrackItem[] }>();
const mediaCache = new Map<string, CachedTrackMedia>();

function jsonRes(body: Record<string, unknown>, status: number, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(extraHeaders || {}),
    },
  });
}

export function isValidItunesTrackId(raw: unknown): boolean {
  return typeof raw === 'string' && TRACK_ID_RE.test(raw.trim());
}

function isAllowedItunesPreviewUrl(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return false;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return false;
    if (u.username || u.password) return false;
    const host = u.hostname.toLowerCase();
    const isAppleHost =
      host === 'audio-ssl.itunes.apple.com' ||
      host.endsWith('.itunes.apple.com') ||
      host.endsWith('.mzstatic.com');
    if (!isAppleHost) return false;
    const lowerPath = u.pathname.toLowerCase();
    return lowerPath.endsWith('.m4a') || lowerPath.endsWith('.mp3') || lowerPath.endsWith('.aac');
  } catch {
    return false;
  }
}

function normalizeArtworkUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== 'https:') return '';
    if (u.username || u.password) return '';
    if (!ITUNES_ARTWORK_HOST_RE.test(u.hostname)) return '';
    if (!u.pathname.startsWith('/image/thumb/')) return '';
    const upgradedPath = ARTWORK_SIZE_RE.test(u.pathname)
      ? u.pathname.replace(ARTWORK_SIZE_RE, '/250x250bb.jpg')
      : u.pathname;
    return `https://${u.hostname.toLowerCase()}${upgradedPath}`;
  } catch {
    return '';
  }
}

function normalizeSearchTrack(raw: unknown): { item: ItunesTrackItem; previewUrl: string; artworkUrl: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const idStr = obj.trackId !== undefined && obj.trackId !== null ? String(obj.trackId).trim() : '';
  if (!TRACK_ID_RE.test(idStr)) return null;
  const title = typeof obj.trackName === 'string' ? obj.trackName.trim().slice(0, 120) : '';
  const artist = typeof obj.artistName === 'string' ? obj.artistName.trim().slice(0, 100) : '';
  if (!title || !artist) return null;
  const previewUrl = typeof obj.previewUrl === 'string' ? obj.previewUrl.trim() : '';
  if (!isAllowedItunesPreviewUrl(previewUrl)) return null;
  const artworkUrl =
    normalizeArtworkUrl(obj.artworkUrl100) ||
    normalizeArtworkUrl(obj.artworkUrl60) ||
    normalizeArtworkUrl(obj.artworkUrl30);
  const ms = Number(obj.trackTimeMillis);
  const duration = Number.isFinite(ms) && ms > 0 ? Math.max(1, Math.min(3600, Math.round(ms / 1000))) : 30;
  return {
    item: {
      id: idStr,
      title,
      artist,
      cover_hash: artworkUrl ? idStr : '',
      duration,
      source: 'iTunes',
    },
    previewUrl,
    artworkUrl,
  };
}

function normalizeRssEntry(raw: unknown): { item: ItunesTrackItem; previewUrl: string; artworkUrl: string } | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const idObj = obj.id && typeof obj.id === 'object' ? (obj.id as Record<string, unknown>) : null;
  const idAttrs = idObj && idObj.attributes && typeof idObj.attributes === 'object'
    ? (idObj.attributes as Record<string, unknown>)
    : null;
  const idStr = idAttrs && typeof idAttrs['im:id'] === 'string' ? idAttrs['im:id'].trim() : '';
  if (!TRACK_ID_RE.test(idStr)) return null;

  const nameObj = obj['im:name'] && typeof obj['im:name'] === 'object' ? (obj['im:name'] as Record<string, unknown>) : null;
  const artistObj = obj['im:artist'] && typeof obj['im:artist'] === 'object' ? (obj['im:artist'] as Record<string, unknown>) : null;
  const title = nameObj && typeof nameObj.label === 'string' ? nameObj.label.trim().slice(0, 120) : '';
  const artist = artistObj && typeof artistObj.label === 'string' ? artistObj.label.trim().slice(0, 100) : '';
  if (!title || !artist) return null;

  const links = Array.isArray(obj.link) ? obj.link : [];
  let previewUrl = '';
  for (const lk of links) {
    if (!lk || typeof lk !== 'object') continue;
    const attrs = (lk as Record<string, unknown>).attributes;
    if (!attrs || typeof attrs !== 'object') continue;
    const a = attrs as Record<string, unknown>;
    if (a.rel === 'enclosure' && typeof a.href === 'string' && isAllowedItunesPreviewUrl(a.href)) {
      previewUrl = a.href.trim();
      break;
    }
  }
  if (!previewUrl) return null;

  const images = Array.isArray(obj['im:image']) ? obj['im:image'] : [];
  let artworkUrl = '';
  for (let i = images.length - 1; i >= 0; i--) {
    const imgObj = images[i];
    if (!imgObj || typeof imgObj !== 'object') continue;
    const candidate = normalizeArtworkUrl((imgObj as Record<string, unknown>).label);
    if (candidate) {
      artworkUrl = candidate;
      break;
    }
  }

  return {
    item: {
      id: idStr,
      title,
      artist,
      cover_hash: artworkUrl ? idStr : '',
      duration: 30,
      source: 'iTunes',
    },
    previewUrl,
    artworkUrl,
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

async function fetchChartTracks(): Promise<ItunesTrackItem[]> {
  const now = Date.now();
  if (chartCache && now - chartCache.ts < CHART_TTL_MS) {
    return chartCache.tracks;
  }
  const data = await fetchJsonWithTimeout(`${ITUNES_API_BASE}/us/rss/topsongs/limit=30/json`, 6500) as {
    feed?: { entry?: unknown[] };
  } | null;
  const rawList = data && data.feed && Array.isArray(data.feed.entry) ? data.feed.entry : [];
  const tracks: ItunesTrackItem[] = [];
  const seen = new Set<string>();
  for (const row of rawList) {
    const parsed = normalizeRssEntry(row);
    if (!parsed || seen.has(parsed.item.id)) continue;
    seen.add(parsed.item.id);
    tracks.push(parsed.item);
    setBoundedCache(
      mediaCache,
      parsed.item.id,
      { ts: now, previewUrl: parsed.previewUrl, artworkUrl: parsed.artworkUrl },
      MAX_MEDIA_CACHE,
    );
  }
  if (tracks.length > 0) {
    chartCache = { ts: now, tracks };
  }
  return tracks;
}

async function resolveTrackMedia(trackId: string, forceFresh: boolean = false): Promise<CachedTrackMedia | null> {
  const now = Date.now();
  if (!forceFresh) {
    const cached = mediaCache.get(trackId);
    if (cached && now - cached.ts < MEDIA_TTL_MS) {
      return cached;
    }
  }
  const data = await fetchJsonWithTimeout(`${ITUNES_API_BASE}/lookup?id=${encodeURIComponent(trackId)}`, 6500) as {
    results?: unknown[];
  } | null;
  const results = data && Array.isArray(data.results) ? data.results : [];
  for (const row of results) {
    const parsed = normalizeSearchTrack(row);
    if (!parsed) continue;
    const entry: CachedTrackMedia = {
      ts: now,
      previewUrl: parsed.previewUrl,
      artworkUrl: parsed.artworkUrl,
    };
    setBoundedCache(mediaCache, trackId, entry, MAX_MEDIA_CACHE);
    return entry;
  }
  return null;
}

export async function handleItunesChart(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Необходима авторизация' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `itunes:chart:${currentUser.id}`, 30, 60);
  if (!allowed) return jsonRes({ error: 'Слишком много запросов' }, 429);

  const tracks = await fetchChartTracks();
  return jsonRes({ tracks, source: 'iTunes' }, 200, { 'Cache-Control': 'private, max-age=120' });
}

export async function handleItunesSearch(request: Request, env: Env): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return jsonRes({ error: 'Необходима авторизация' }, 401);

  const allowed = await consumeRateLimitAtomic(env, `itunes:search:${currentUser.id}`, 60, 60);
  if (!allowed) return jsonRes({ error: 'Слишком много запросов' }, 429);

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 80);
  if (!q) {
    const tracks = await fetchChartTracks();
    return jsonRes({ tracks, source: 'iTunes' }, 200, { 'Cache-Control': 'private, max-age=120' });
  }

  const key = q.toLowerCase();
  const now = Date.now();
  const cached = searchCache.get(key);
  if (cached && now - cached.ts < SEARCH_TTL_MS) {
    return jsonRes({ tracks: cached.tracks, source: 'iTunes' }, 200, { 'Cache-Control': 'private, max-age=60' });
  }

  const data = await fetchJsonWithTimeout(
    `${ITUNES_API_BASE}/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=25`,
    6500,
  ) as { results?: unknown[] } | null;

  const rawList = data && Array.isArray(data.results) ? data.results : [];
  const tracks: ItunesTrackItem[] = [];
  const seen = new Set<string>();
  for (const row of rawList) {
    const parsed = normalizeSearchTrack(row);
    if (!parsed || seen.has(parsed.item.id)) continue;
    seen.add(parsed.item.id);
    tracks.push(parsed.item);
    setBoundedCache(
      mediaCache,
      parsed.item.id,
      { ts: now, previewUrl: parsed.previewUrl, artworkUrl: parsed.artworkUrl },
      MAX_MEDIA_CACHE,
    );
  }
  setBoundedCache(searchCache, key, { ts: now, tracks }, MAX_SEARCH_CACHE);
  return jsonRes({ tracks, source: 'iTunes' }, 200, { 'Cache-Control': 'private, max-age=60' });
}

export async function handleItunesStream(request: Request, env: Env, trackId: string): Promise<Response> {
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) return new Response('Unauthorized', { status: 401 });

  const cleanId = (trackId || '').trim();
  if (!TRACK_ID_RE.test(cleanId)) {
    return new Response('Bad Request', { status: 400 });
  }

  const allowed = await consumeRateLimitAtomic(env, `itunes:stream:${currentUser.id}`, 120, 60);
  if (!allowed) return new Response('Too Many Requests', { status: 429 });

  const reqRange = (request.headers.get('range') || '').trim();
  const upstreamHeaders: Record<string, string> = {};
  if (reqRange && RANGE_HEADER_RE.test(reqRange)) {
    upstreamHeaders.Range = reqRange;
  }

  let media = await resolveTrackMedia(cleanId, false);
  if (!media || !isAllowedItunesPreviewUrl(media.previewUrl)) {
    return new Response('Not Found', { status: 404 });
  }

  let upstream = await fetch(media.previewUrl, { method: 'GET', headers: upstreamHeaders });
  if (upstream.status === 403 || upstream.status === 410) {
    mediaCache.delete(cleanId);
    media = await resolveTrackMedia(cleanId, true);
    if (!media || !isAllowedItunesPreviewUrl(media.previewUrl)) {
      return new Response('Not Found', { status: 404 });
    }
    upstream = await fetch(media.previewUrl, { method: 'GET', headers: upstreamHeaders });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return new Response('Bad Gateway', { status: 502 });
  }

  const ct = (upstream.headers.get('content-type') || 'audio/mp4').toLowerCase();
  if (!ct.startsWith('audio/') && ct !== 'application/octet-stream') {
    return new Response('Bad Gateway', { status: 502 });
  }
  const normalizedCt =
    ct.includes('m4a') || ct.includes('m4p') || ct.includes('mp4') || ct === 'application/octet-stream'
      ? 'audio/mp4'
      : ct;

  const outHeaders = new Headers();
  outHeaders.set('Content-Type', normalizedCt);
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

export async function handleItunesCover(request: Request, env: Env, trackId: string): Promise<Response> {
  const cleanId = (trackId || '').trim();
  if (!TRACK_ID_RE.test(cleanId)) {
    return new Response('Bad Request', { status: 400 });
  }

  const edgeCache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default || null;
  const cacheUrl = `https://media-cache.photogram.internal/itunes-cover/${cleanId}`;
  if (edgeCache && request.method === 'GET') {
    try {
      const hit = await edgeCache.match(cacheUrl);
      if (hit) return hit;
    } catch {}
  }

  const media = await resolveTrackMedia(cleanId, false);
  const artworkUrl = media ? normalizeArtworkUrl(media.artworkUrl) : '';
  if (!artworkUrl) {
    return new Response('Not Found', { status: 404 });
  }

  const upstream = await fetch(artworkUrl);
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
