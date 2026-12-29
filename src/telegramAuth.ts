import { Env } from './types';
import { detectLanguage, getTranslations } from './languages';
import { isBlockedUsername } from './blockedUsernames';
import { moderatePostImages } from './functions/moderation';
import {
  buildAccountsCookie,
  createSession,
  hashPassword,
  isSecure,
  isUniqueConstraintError,
  checkNewPassword,
  MAX_SAVED_ACCOUNTS,
  parseCookie,
  PasswordConfigError,
  resolveDeviceSessions,
  sessionCookie,
} from './auth';
import {
  checkContentLength,
  consumeRateLimitAtomic,
  getClientIp,
  validateImageBytes,
} from './security';

const BOT_USERNAME_RE = /^[A-Za-z0-9_]{3,64}$/;
const TELEGRAM_ID_RE = /^[1-9][0-9]{0,19}$/;
const HASH_HEX_RE = /^[a-f0-9]{64}$/i;
const USERNAME_RE = /^[a-z0-9_]{3,24}$/;
const MAX_DISPLAY_NAME_LEN = 40;
const MAX_BIO_LEN = 150;
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const AUTH_DATE_MAX_AGE_SEC = 300;
const AUTH_DATE_MAX_FUTURE_SEC = 60;
const PENDING_COOKIE_NAME = 'pg_tg_pending';
const PENDING_TTL_SEC = 600;
const STATE_COOKIE_NAME = 'pg_tg_state';
const STATE_TTL_SEC = 7 * 24 * 60 * 60;
const STATE_RE = /^[a-f0-9]{32}$/;

export interface TelegramPendingData {
  v: 1;
  tgId: string;
  tgUsername: string;
  displayName: string;
  bio: string;
  photoUrl: string;
  addMode: boolean;
  exp: number;
}

export type TelegramUsernameStatus = 'available' | 'taken' | 'invalid' | 'missing';

export function getTelegramBotUsername(env: Env): string {
  const token = (env.TELEGRAM_BOT_TOKEN || '').trim();
  const botUser = (env.TELEGRAM_BOT_USERNAME || '').trim().replace(/^@+/, '');
  if (!token || !BOT_USERNAME_RE.test(botUser)) return '';
  return botUser;
}

export function prepareTelegramLogin(
  env: Env,
  request: Request,
  url: URL,
  addMode: boolean,
): { bot: string; authUrl: string; stateCookie?: string } {
  const bot = getTelegramBotUsername(env);
  if (!bot) return { bot: '', authUrl: '' };
  const saved = parseCookie(request.headers.get('Cookie') || '', STATE_COOKIE_NAME) || '';
  const state = STATE_RE.test(saved) ? saved : crypto.randomUUID().replace(/-/g, '');
  const parts = [`${STATE_COOKIE_NAME}=${state}`, 'HttpOnly', 'SameSite=Lax', 'Path=/', `Max-Age=${STATE_TTL_SEC}`];
  if (isSecure(request)) parts.push('Secure');
  return {
    bot,
    authUrl: `${url.origin}/auth/telegram${addMode ? '/add' : ''}?state=${state}`,
    stateCookie: parts.join('; '),
  };
}

export async function hasDeviceLinkedTelegramAccount(env: Env, request: Request): Promise<boolean> {
  const deviceSessions = await resolveDeviceSessions(env, request);
  for (const entry of deviceSessions.entries) {
    const row = await env.DB.prepare('SELECT telegram_id FROM users WHERE id = ?')
      .bind(entry.user.id)
      .first<{ telegram_id?: string | null }>();
    if (row && row.telegram_id) return true;
  }
  return false;
}

function unhex(str: string): Uint8Array {
  const out = new Uint8Array(str.length / 2);
  for (let i = 0; i < str.length; i += 2) {
    out[i / 2] = parseInt(str.substring(i, i + 2), 16);
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array | null {
  if (!str || !/^[A-Za-z0-9_-]+$/.test(str)) return null;
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

function sanitizeSingleLine(raw: string, maxLen: number): string {
  return raw.replace(/[\r\n\t\u0000-\u001F\u007F]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

function sanitizeBio(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, MAX_BIO_LEN);
}

export function isAllowedTelegramPhotoUrl(rawUrl: string): boolean {
  if (!rawUrl || rawUrl.length > 512) return false;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== '443') return false;
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || /^[0-9.]+$/.test(host) || host.includes(':')) return false;
  return (
    host === 't.me' ||
    host.endsWith('.t.me') ||
    host === 'telegram.org' ||
    host.endsWith('.telegram.org') ||
    host.endsWith('.telesco.pe') ||
    host.endsWith('.telegram-cdn.org') ||
    host.endsWith('.cdn-telegram.org')
  );
}

export async function verifyTelegramLoginHash(
  fields: Record<string, string>,
  hashHex: string,
  botToken: string,
): Promise<boolean> {
  if (!botToken || !HASH_HEX_RE.test(hashHex)) return false;
  const encoder = new TextEncoder();
  const dataCheckString = Object.keys(fields)
    .filter((k) => k !== 'hash')
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join('\n');
  if (!dataCheckString) return false;

  const secretKeyBuf = await crypto.subtle.digest('SHA-256', encoder.encode(botToken));
  const hmacKey = await crypto.subtle.importKey(
    'raw',
    secretKeyBuf,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sigBuf = await crypto.subtle.sign('HMAC', hmacKey, encoder.encode(dataCheckString));
  const expected = new Uint8Array(sigBuf);
  const provided = unhex(hashHex.toLowerCase());
  if (expected.byteLength !== provided.byteLength) return false;
  return crypto.subtle.timingSafeEqual(expected, provided);
}

async function derivePendingHmacKey(botToken: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMat = await crypto.subtle.digest('SHA-256', enc.encode(`pg-tg-pending-v1:${botToken}`));
  return crypto.subtle.importKey('raw', keyMat, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
}

async function signPendingCookieValue(data: TelegramPendingData, botToken: string): Promise<string> {
  const payloadBytes = new TextEncoder().encode(JSON.stringify(data));
  const payloadB64 = toBase64Url(payloadBytes);
  const key = await derivePendingHmacKey(botToken);
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadB64}.${sigB64}`;
}

async function verifyPendingCookieValue(raw: string, botToken: string): Promise<TelegramPendingData | null> {
  if (!raw || !botToken || raw.length > 4096) return null;
  const dotIdx = raw.indexOf('.');
  if (dotIdx <= 0 || dotIdx !== raw.lastIndexOf('.')) return null;
  const payloadB64 = raw.slice(0, dotIdx);
  const sigB64 = raw.slice(dotIdx + 1);
  const providedSig = fromBase64Url(sigB64);
  if (!providedSig || providedSig.byteLength !== 32) return null;

  const key = await derivePendingHmacKey(botToken);
  const expectedBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  const expectedSig = new Uint8Array(expectedBuf);
  if (expectedSig.byteLength !== providedSig.byteLength) return null;
  if (!crypto.subtle.timingSafeEqual(expectedSig, providedSig)) return null;

  const payloadBytes = fromBase64Url(payloadB64);
  if (!payloadBytes) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(payloadBytes)) as Partial<TelegramPendingData>;
    if (!parsed || parsed.v !== 1) return null;
    if (typeof parsed.tgId !== 'string' || !TELEGRAM_ID_RE.test(parsed.tgId)) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof parsed.exp !== 'number' || !Number.isFinite(parsed.exp) || parsed.exp < nowSec) return null;
    return {
      v: 1,
      tgId: parsed.tgId,
      tgUsername: typeof parsed.tgUsername === 'string' ? parsed.tgUsername.slice(0, 64) : '',
      displayName: typeof parsed.displayName === 'string' ? sanitizeSingleLine(parsed.displayName, MAX_DISPLAY_NAME_LEN) : '',
      bio: typeof parsed.bio === 'string' ? sanitizeBio(parsed.bio) : '',
      photoUrl: typeof parsed.photoUrl === 'string' && isAllowedTelegramPhotoUrl(parsed.photoUrl) ? parsed.photoUrl : '',
      addMode: Boolean(parsed.addMode),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

function buildPendingCookie(value: string, secure: boolean): string {
  const parts = [
    `${PENDING_COOKIE_NAME}=${value}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${PENDING_TTL_SEC}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function clearPendingCookie(secure: boolean): string {
  const parts = [`${PENDING_COOKIE_NAME}=`, 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

async function fetchTelegramBioBestEffort(botToken: string, telegramId: string): Promise<string> {
  if (!/^[0-9]+:[A-Za-z0-9_-]+$/.test(botToken) || !TELEGRAM_ID_RE.test(telegramId)) return '';
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch {} }, 3000) : null;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/getChat?chat_id=${encodeURIComponent(telegramId)}`,
      { method: 'GET', signal: ctrl ? ctrl.signal : undefined },
    );
    if (!res.ok) return '';
    const data = (await res.json()) as { ok?: boolean; result?: { bio?: unknown } };
    if (data && data.ok && data.result && typeof data.result.bio === 'string') {
      return sanitizeBio(data.result.bio);
    }
    return '';
  } catch {
    return '';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchTelegramAvatarBytes(
  photoUrl: string,
): Promise<{ bytes: Uint8Array; mime: string; ext: string } | null> {
  if (!isAllowedTelegramPhotoUrl(photoUrl)) return null;
  let currentUrl = photoUrl;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch {} }, 5000) : null;
  try {
    for (let hops = 0; hops < 3; hops++) {
      if (!isAllowedTelegramPhotoUrl(currentUrl)) return null;
      const res = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('Location');
        if (!loc) return null;
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }
      if (!res.ok) return null;
      const contentLen = Number(res.headers.get('Content-Length') || 0);
      if (contentLen > MAX_AVATAR_BYTES) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength <= 0 || buf.byteLength > MAX_AVATAR_BYTES) return null;
      const bytes = new Uint8Array(buf);
      const detected = validateImageBytes(bytes);
      if (!detected) return null;
      return { bytes, mime: detected.mime, ext: detected.ext };
    }
    return null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function redirectWithCookies(path: string, request: Request, cookies: string[] = []): Response {
  const headers = new Headers({ Location: new URL(path, request.url).toString() });
  for (const c of cookies) {
    headers.append('Set-Cookie', c);
  }
  return new Response(null, { status: 302, headers });
}

function jsonResp(data: unknown, status: number, cookies: string[] = []): Response {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8' });
  for (const c of cookies) {
    headers.append('Set-Cookie', c);
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export async function handleTelegramCallback(
  request: Request,
  env: Env,
  url: URL,
  addMode: boolean,
): Promise<Response> {
  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  const botUsername = getTelegramBotUsername(env);
  if (!botToken || !botUsername) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=disabled' : '/login?tg_err=disabled', request);
  }

  const ip = getClientIp(request);
  const allowed = await consumeRateLimitAtomic(env, `tg:cb:ip:${ip}`, 30, 600);
  if (!allowed) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=rate' : '/login?tg_err=rate', request);
  }

  const savedState = parseCookie(request.headers.get('Cookie') || '', STATE_COOKIE_NAME) || '';
  if (!STATE_RE.test(savedState) || url.searchParams.get('state') !== savedState) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=expired' : '/login?tg_err=expired', request);
  }

  const fields: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    if (key !== 'state') fields[key] = value;
  });
  const hashHex = (fields.hash || '').trim();
  const tgId = (fields.id || '').trim();
  const authDate = parseInt(fields.auth_date || '', 10);
  const firstName = (fields.first_name || '').trim();

  if (!hashHex || !TELEGRAM_ID_RE.test(tgId) || !Number.isFinite(authDate) || !firstName) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=invalid' : '/login?tg_err=invalid', request);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (nowSec - authDate > AUTH_DATE_MAX_AGE_SEC || authDate - nowSec > AUTH_DATE_MAX_FUTURE_SEC) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=expired' : '/login?tg_err=expired', request);
  }

  const validSig = await verifyTelegramLoginHash(fields, hashHex, botToken);
  if (!validSig) {
    return redirectWithCookies(addMode ? '/login?add=1&tg_err=invalid' : '/login?tg_err=invalid', request);
  }

  const secure = isSecure(request);
  const existing = await env.DB.prepare('SELECT id, username FROM users WHERE telegram_id = ?')
    .bind(tgId)
    .first<{ id: number; username: string }>();

  if (existing) {
    const deviceSessions = await resolveDeviceSessions(env, request);
    const existingDeviceEntry = deviceSessions.entries.find((e) => Number(e.user.id) === Number(existing.id));
    if (addMode && existingDeviceEntry) {
      return redirectWithCookies('/login?add=1&tg_err=already_added', request);
    }
    if (!existingDeviceEntry && deviceSessions.entries.length >= MAX_SAVED_ACCOUNTS) {
      return redirectWithCookies(addMode ? '/login?add=1&tg_err=limit' : '/login?tg_err=limit', request);
    }
    if (existingDeviceEntry) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
        .bind(existingDeviceEntry.tokenHash)
        .run();
    }
    const token = await createSession(env, Number(existing.id));
    const otherTokens = deviceSessions.entries
      .filter((e) => Number(e.user.id) !== Number(existing.id))
      .map((e) => e.rawToken);
    const updatedTokens = [...otherTokens, token].slice(0, MAX_SAVED_ACCOUNTS);
    return redirectWithCookies('/feed', request, [
      sessionCookie(token, secure),
      buildAccountsCookie(updatedTokens, secure),
      clearPendingCookie(secure),
    ]);
  }

  const fullNameRaw = [fields.first_name || '', fields.last_name || ''].filter(Boolean).join(' ');
  const displayName = sanitizeSingleLine(fullNameRaw, MAX_DISPLAY_NAME_LEN) || 'User';
  const rawTgUsername = (fields.username || '').trim().toLowerCase();
  const rawPhotoUrl = (fields.photo_url || '').trim();
  const photoUrl = isAllowedTelegramPhotoUrl(rawPhotoUrl) ? rawPhotoUrl : '';
  const bio = await fetchTelegramBioBestEffort(botToken, tgId);

  const pending: TelegramPendingData = {
    v: 1,
    tgId,
    tgUsername: rawTgUsername.slice(0, 64),
    displayName,
    bio,
    photoUrl,
    addMode,
    exp: nowSec + PENDING_TTL_SEC,
  };
  const signedVal = await signPendingCookieValue(pending, botToken);
  return redirectWithCookies('/auth/telegram/complete', request, [buildPendingCookie(signedVal, secure)]);
}

export async function getPendingTelegramRegistration(
  request: Request,
  env: Env,
): Promise<{
  pending: TelegramPendingData;
  usernameStatus: TelegramUsernameStatus;
  suggestedUsername: string;
} | null> {
  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!botToken) return null;
  const rawCookie = parseCookie(request.headers.get('Cookie') || '', PENDING_COOKIE_NAME);
  if (!rawCookie) return null;
  const pending = await verifyPendingCookieValue(rawCookie, botToken);
  if (!pending) return null;

  const alreadyLinked = await env.DB.prepare('SELECT id FROM users WHERE telegram_id = ?')
    .bind(pending.tgId)
    .first<{ id: number }>();
  if (alreadyLinked) return null;

  const rawU = pending.tgUsername.toLowerCase().trim();
  if (!rawU) {
    return { pending, usernameStatus: 'missing', suggestedUsername: '' };
  }
  if (!USERNAME_RE.test(rawU) || isBlockedUsername(rawU)) {
    return { pending, usernameStatus: 'invalid', suggestedUsername: '' };
  }
  const taken = await env.DB.prepare('SELECT id FROM users WHERE LOWER(username) = LOWER(?)')
    .bind(rawU)
    .first<{ id: number }>();
  if (taken) {
    return { pending, usernameStatus: 'taken', suggestedUsername: '' };
  }
  return { pending, usernameStatus: 'available', suggestedUsername: rawU };
}

export async function handleTelegramAvatarPreview(request: Request, env: Env): Promise<Response> {
  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!botToken) return new Response('Not Found', { status: 404 });
  const rawCookie = parseCookie(request.headers.get('Cookie') || '', PENDING_COOKIE_NAME);
  if (!rawCookie) return new Response('Not Found', { status: 404 });
  const pending = await verifyPendingCookieValue(rawCookie, botToken);
  if (!pending || !pending.photoUrl) return new Response('Not Found', { status: 404 });

  const fetched = await fetchTelegramAvatarBytes(pending.photoUrl);
  if (!fetched) return new Response('Not Found', { status: 404 });
  return new Response(fetched.bytes, {
    status: 200,
    headers: {
      'Content-Type': fetched.mime,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function handleTelegramComplete(request: Request, env: Env): Promise<Response> {
  const lang = detectLanguage(request);
  const t = getTranslations(lang);
  const botToken = (env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!botToken) {
    return jsonResp({ error: t.common.networkError }, 503);
  }

  const ip = getClientIp(request);
  const allowed = await consumeRateLimitAtomic(env, `tg:reg:ip:${ip}`, 10, 3600);
  if (!allowed) {
    return jsonResp({ error: t.auth.errTooManyRegAttempts(60) }, 429);
  }

  if (!checkContentLength(request, 65536)) {
    return jsonResp({ error: t.common.networkError }, 413);
  }

  const rawCookie = parseCookie(request.headers.get('Cookie') || '', PENDING_COOKIE_NAME);
  const pending = rawCookie ? await verifyPendingCookieValue(rawCookie, botToken) : null;
  if (!pending) {
    return jsonResp({ error: t.auth.telegramSessionExpired }, 401);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonResp({ error: t.common.networkError }, 400);
  }

  const username = (typeof form.get('username') === 'string' ? (form.get('username') as string) : '').toLowerCase().trim();
  const displayName = sanitizeSingleLine(
    typeof form.get('display_name') === 'string' ? (form.get('display_name') as string) : pending.displayName,
    MAX_DISPLAY_NAME_LEN,
  );
  const bio = sanitizeBio(typeof form.get('bio') === 'string' ? (form.get('bio') as string) : pending.bio);
  const password = typeof form.get('password') === 'string' ? (form.get('password') as string) : '';
  const terms = form.get('terms');

  if (!USERNAME_RE.test(username)) {
    return jsonResp({ error: t.auth.errUsernameFormat }, 400);
  }
  if (isBlockedUsername(username)) {
    return jsonResp({ error: t.auth.errUsernameForbidden }, 400);
  }
  if (!displayName || displayName.length > MAX_DISPLAY_NAME_LEN) {
    return jsonResp({ error: t.auth.errDisplayNameRequired }, 400);
  }
  if (!terms) {
    return jsonResp({ error: t.auth.errTermsRequired }, 400);
  }
  const newPw = checkNewPassword(password, form.get('password_kdf'), username);
  if (newPw.problem) {
    return jsonResp({ error: newPw.problem === 'weak' ? t.auth.errPasswordWeak : t.auth.errPasswordMin }, 400);
  }

  const existingTg = await env.DB.prepare('SELECT id FROM users WHERE telegram_id = ?')
    .bind(pending.tgId)
    .first<{ id: number }>();
  if (existingTg) {
    return jsonResp({ error: t.auth.telegramAlreadyLinked }, 409);
  }

  const email = `${username}@photogram.local`;
  const existingUser = await env.DB.prepare('SELECT id FROM users WHERE username = ? OR email = ?')
    .bind(username, email)
    .first<{ id: number }>();
  if (existingUser) {
    return jsonResp({ error: t.auth.errUsernameTaken }, 409);
  }

  const deviceSessions = await resolveDeviceSessions(env, request);
  if (deviceSessions.entries.length >= MAX_SAVED_ACCOUNTS) {
    return jsonResp({ error: t.auth.errAccountsLimitReached }, 400);
  }

  let pwHash: string;
  try {
    pwHash = await hashPassword(password, env, newPw.kdf);
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:telegram] PASSWORD_PEPPER is not configured');
      return jsonResp({ error: t.auth.errServerConfig }, 500);
    }
    throw err;
  }

  try {
    await env.DB.prepare(
      'INSERT INTO users (username, email, password_hash, display_name, bio, telegram_id, link_previews_enabled) VALUES (?, ?, ?, ?, ?, ?, 1)',
    )
      .bind(username, email, pwHash, displayName, bio, pending.tgId)
      .run();
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      return jsonResp({ error: t.auth.errUsernameTaken }, 409);
    }
    console.error('[auth:telegram] db insert failed', {
      message: err instanceof Error ? err.message.slice(0, 200) : String(err).slice(0, 200),
    });
    return jsonResp({ error: t.auth.errAccountCreate }, 500);
  }

  const created = await env.DB.prepare('SELECT id FROM users WHERE telegram_id = ?')
    .bind(pending.tgId)
    .first<{ id: number }>();
  if (!created) {
    return jsonResp({ error: t.auth.errAccountCreate }, 500);
  }
  const userId = Number(created.id);

  if (pending.photoUrl) {
    try {
      const fetched = await fetchTelegramAvatarBytes(pending.photoUrl);
      if (fetched) {
        const mod = await moderatePostImages(
          env,
          userId,
          ip,
          [{ bytes: fetched.bytes, mime: fetched.mime }],
          lang,
          true,
        );
        if (mod.ok) {
          const avatarKey = `avatars/${userId}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${fetched.ext}`;
          await env.STORAGE.put(avatarKey, fetched.bytes, {
            httpMetadata: { contentType: fetched.mime },
          });
          await env.DB.prepare('UPDATE users SET avatar_key = ? WHERE id = ?')
            .bind(avatarKey, userId)
            .run();
        }
      }
    } catch {}
  }

  const secure = isSecure(request);
  const token = await createSession(env, userId);
  const updatedTokens = [...deviceSessions.entries.map((e) => e.rawToken), token].slice(0, MAX_SAVED_ACCOUNTS);

  return jsonResp({ success: true, user_id: userId }, 201, [
    sessionCookie(token, secure),
    buildAccountsCookie(updatedTokens, secure),
    clearPendingCookie(secure),
  ]);
}
