import type { Env } from './types';
import { consumeRateLimitAtomic, getClientIp, readJsonWithLimit } from './security';

const DAY = 86400;
const KEEP_SECONDS = 30 * DAY;
const NEW_CLIENT_ERRORS_PER_DAY = 100;
const CLIENT_REPORTS_PER_HOUR = 20;
const ALERTS_PER_HOUR = 10;
const CLIENT_HITS_BEFORE_ALERT = 3;
const DB_DOWN_ALERT_SECONDS = 900;

let lastDbDownAlertAt = 0;

interface ErrorReport {
  source: 'server' | 'client';
  name: string;
  message: string;
  stack: string;
  route: string;
  version: string;
  browser: string;
}

interface StoredError {
  hits: number;
  alerted_at: number | string;
}

export function cleanErrorName(raw: unknown): string {
  const name = typeof raw === 'string' ? raw : '';
  return /^[A-Za-z][A-Za-z0-9_ ]{0,39}$/.test(name) ? name : 'Error';
}

export function cleanErrorMessage(raw: unknown): string {
  const text = (typeof raw === 'string' ? raw : '').slice(0, 2000);
  const property = /\((reading|setting) '([A-Za-z_$][\w$]{0,40})'\)/.exec(text);
  const cleaned = text
    .replace(property ? property[0] : '', '')
    .replace(/["'`\u00ab\u2018\u201c][\s\S]*["'`\u00bb\u2019\u201d]/, '*')
    .replace(/["`\u00ab\u2018\u201c][\s\S]*$/, '*')
    .replace(/[a-z][a-z0-9+.-]*:\/\/\S+/gi, 'URL')
    .replace(/\S+@\S+/g, 'EMAIL')
    .replace(/[A-Za-z0-9+/_=-]{24,}/g, '*')
    .replace(/\d{3,}/g, '#')
    .replace(/[^\x20-\x7e]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
  return property ? `${cleaned} [${property[1]} ${property[2]}]` : cleaned;
}

export function describeError(err: unknown): { name: string; code: string; message: string } {
  const rec = (err && typeof err === 'object' ? err : {}) as { name?: unknown; code?: unknown; message?: unknown };
  const code = typeof rec.code === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(rec.code) ? rec.code : '';
  return { name: cleanErrorName(rec.name), code, message: cleanErrorMessage(rec.message) };
}

export function cleanRoute(raw: unknown): string {
  const path = (typeof raw === 'string' ? raw : '').split(/[?#]/)[0];
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return '/';
  if (!/^[a-z0-9_.-]{1,40}$/i.test(parts[0])) return '/:x';
  if (parts[0] !== 'api') return `/${parts[0]}${parts.length > 1 ? '/:x' : ''}`;
  const kept = parts.slice(0, 4);
  if (kept[1] === 'itunes' && (kept[2] === 'cover' || kept[2] === 'stream')) return `/api/itunes/${kept[2]}/:x`;
  return `/${kept.map((p) => (/^[a-z0-9-]{1,40}$/.test(p) ? p : ':x')).join('/')}`;
}

export function cleanStack(raw: unknown): string {
  const lines = (typeof raw === 'string' ? raw : '').slice(0, 8000).split('\n');
  const frames: string[] = [];
  for (const line of lines) {
    const place = /(?:^|[\s(@])([^\s(@]*?):(\d{1,7})(?::(\d{1,7}))?\)?\s*$/.exec(line);
    if (!place) continue;
    const fn = /^\s*at (?:async )?(?:new )?([A-Za-z_$][\w$.]{0,60}) \(/.exec(line) || /^([A-Za-z_$][\w$.]{0,60})@/.exec(line);
    const path = place[1].replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]*/i, '');
    const file = /([A-Za-z0-9_-]{1,40}\.(?:js|mjs|ts))$/.exec(path.split(/[?#]/)[0]);
    const where = file ? file[1] : cleanRoute(path);
    frames.push(`${fn ? fn[1] : '?'} ${where}:${place[2]}${place[3] ? `:${place[3]}` : ''}`);
    if (frames.length === 6) break;
  }
  return frames.join('\n');
}

export function browserFamily(userAgent: string | null): string {
  const ua = userAgent || '';
  const system = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : 'Other';
  const browser = /Edg\//.exec(ua) ? 'Edge' : /OPR\//.exec(ua) ? 'Opera' : /Firefox\/|FxiOS\//.exec(ua) ? 'Firefox' : /Chrome\/|CriOS\//.exec(ua) ? 'Chrome' : /Safari\//.exec(ua) ? 'Safari' : 'Other';
  return `${browser} ${system}`;
}

async function shortHash(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  return Array.from(digest.slice(0, 12), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sendTelegramAlert(env: Env, text: string): Promise<boolean> {
  const token = (env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (env.ALERT_TELEGRAM_CHAT_ID || '').trim();
  if (!/^[0-9]+:[A-Za-z0-9_-]+$/.test(token) || !/^-?[0-9]{1,20}$/.test(chatId)) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function alertDatabaseDown(env: Env, report: ErrorReport): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  if (now - lastDbDownAlertAt < DB_DOWN_ALERT_SECONDS) return;
  lastDbDownAlertAt = now;
  const cache = typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined;
  const mark = 'https://photogramapp.com/__alert/database-down';
  try {
    if (cache && (await cache.match(mark))) return;
    await cache?.put(mark, new Response('1', { headers: { 'Cache-Control': `public, max-age=${DB_DOWN_ALERT_SECONDS}` } }));
  } catch {}
  await sendTelegramAlert(env, [
    'Photogram: ошибку не удалось записать, база может не отвечать',
    `${report.name}: ${report.message || '-'}`,
    `Где: ${report.route}`,
    `Версия: ${report.version}`,
  ].join('\n'));
}

async function storeError(env: Env, fingerprint: string, report: ErrorReport, now: number): Promise<StoredError | null> {
  const seen = await env.DB.prepare(
    `UPDATE error_events SET hits = hits + 1, last_seen_at = ?, stack = ?, app_version = ?, browser = ?
     WHERE fingerprint = ? RETURNING hits, alerted_at`,
  )
    .bind(now, report.stack, report.version, report.browser, fingerprint)
    .first<StoredError>();
  if (seen) return seen;
  if (report.source === 'client' && !(await consumeRateLimitAtomic(env, 'client-error:new', NEW_CLIENT_ERRORS_PER_DAY, DAY))) {
    return null;
  }
  await env.DB.prepare('DELETE FROM error_events WHERE last_seen_at < ?').bind(now - KEEP_SECONDS).run();
  return env.DB.prepare(
    `INSERT INTO error_events (fingerprint, source, name, message, stack, route, app_version, browser, hits, first_seen_at, last_seen_at, alerted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, 0)
     ON CONFLICT(fingerprint) DO UPDATE SET hits = error_events.hits + 1, last_seen_at = excluded.last_seen_at
     RETURNING hits, alerted_at`,
  )
    .bind(fingerprint, report.source, report.name, report.message, report.stack, report.route, report.version, report.browser, now, now)
    .first<StoredError>();
}

async function recordError(env: Env, report: ErrorReport): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const place = report.stack.split('\n')[0].replace(/(:\d+)+$/, '');
  const fingerprint = await shortHash([report.source, report.name, report.message, report.route, place].join('|'));
  let stored: StoredError | null;
  try {
    stored = await storeError(env, fingerprint, report, now);
  } catch {
    if (report.source === 'server') await alertDatabaseDown(env, report);
    return;
  }
  if (!stored || !env.ALERT_TELEGRAM_CHAT_ID) return;
  if (report.source === 'client' && Number(stored.hits) < CLIENT_HITS_BEFORE_ALERT) return;
  if (Number(stored.alerted_at) > now - DAY) return;
  const claimed = await env.DB.prepare(
    'UPDATE error_events SET alerted_at = ? WHERE fingerprint = ? AND alerted_at <= ? RETURNING hits',
  )
    .bind(now, fingerprint, now - DAY)
    .first<{ hits: number }>();
  if (!claimed) return;
  const sent = (await consumeRateLimitAtomic(env, 'error-alerts', ALERTS_PER_HOUR, 3600)) && (await sendTelegramAlert(env, [
    report.source === 'server' ? 'Photogram: ошибка на сервере' : 'Photogram: ошибка в браузере',
    `${report.name}: ${report.message || '-'}`,
    `Где: ${report.route}`,
    ...(report.browser ? [`Браузер: ${report.browser}`] : []),
    `Повторов: ${claimed.hits}`,
    `Версия: ${report.version}`,
    `Код: ${fingerprint.slice(0, 8)}`,
  ].join('\n')));
  if (!sent) {
    await env.DB.prepare('UPDATE error_events SET alerted_at = 0 WHERE fingerprint = ?').bind(fingerprint).run();
  }
}

export async function reportServerError(env: Env, request: Request, version: string, err: unknown): Promise<void> {
  try {
    const rec = (err && typeof err === 'object' ? err : {}) as { name?: unknown; message?: unknown; stack?: unknown; code?: unknown; constraint?: unknown };
    const extra = [rec.code, rec.constraint].filter((v): v is string => typeof v === 'string' && /^[A-Za-z0-9_]{1,63}$/.test(v));
    await recordError(env, {
      source: 'server',
      name: cleanErrorName(rec.name),
      message: [cleanErrorMessage(rec.message), ...extra].filter(Boolean).join(' '),
      stack: cleanStack(rec.stack),
      route: `${request.method} ${cleanRoute(new URL(request.url).pathname)}`,
      version,
      browser: '',
    });
  } catch {}
}

export async function handleClientError(env: Env, request: Request): Promise<Response> {
  const parsed = await readJsonWithLimit<Record<string, unknown>>(request, 8192);
  if (!parsed.ok) return new Response(null, { status: parsed.status });
  const data = parsed.data && typeof parsed.data === 'object' ? parsed.data : {};
  const message = cleanErrorMessage(data.message);
  if (message || data.name) {
    const visitor = await shortHash(`client-error:${getClientIp(request)}`);
    if (!(await consumeRateLimitAtomic(env, `client-error:${visitor}`, CLIENT_REPORTS_PER_HOUR, 3600))) {
      return new Response(null, { status: 429 });
    }
    await recordError(env, {
      source: 'client',
      name: cleanErrorName(data.name),
      message,
      stack: cleanStack(data.stack),
      route: cleanRoute(data.path),
      version: typeof data.version === 'string' && /^[0-9]{8}-v[0-9]{1,5}$/.test(data.version) ? data.version : '',
      browser: browserFamily(request.headers.get('User-Agent')),
    }).catch(() => {});
  }
  return new Response(null, { status: 204 });
}
