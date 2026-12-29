import { cleanErrorMessage } from './errorReports';
import { Env, User, SavedAccountItem } from './types';
import { detectLanguage, getTranslations } from './languages';
import { isBlockedUsername } from './blockedUsernames';
import { revokeUserRealtimeSessions } from './realtime';
import {
  derivePasswordProof,
  formatPasswordKdf,
  isPasswordKdf,
  isPasswordProof,
  passwordProblem,
} from './passwordProof';
import { invalidateRecommendationCaches } from './recommendations';
import {
  checkContentLength,
  consumeBurstWithLockoutAtomic,
  consumeRateLimitAtomic,
  getClientIp,
  parsePositiveId,
  purgePublicMediaEdgeCache,
  readJsonWithLimit,
  releaseQuotaSlotAtomic,
  reserveQuotaSlotAtomic,
} from './security';

const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;
const SESSION_TOKEN_BYTES = 32;
const SESSION_MAX_AGE = 2_592_000;
export const NEW_DEVICE_ACTION_COOLDOWN_SECONDS = 3600;
const USERNAME_RE = /^[a-z0-9_]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_LEN = 256;
const MAX_DISPLAY_NAME_LEN = 40;
const MAX_EMAIL_LEN = 254;
const TOKEN_HEX_RE = /^[a-f0-9]{64}$/;
const HEX_RE = /^[a-f0-9]+$/i;
export const MAX_SAVED_ACCOUNTS = 5;
const MAX_CANDIDATE_TOKENS = MAX_SAVED_ACCOUNTS + 2;
const REG_ATTEMPT_LIMIT = 15;
const REG_ATTEMPT_WINDOW_SEC = 900;
const REG_SUCCESS_LIMIT = 5;
const REG_SUCCESS_WINDOW_SEC = 3600;

export class PasswordConfigError extends Error {
  constructor() {
    super('PASSWORD_PEPPER is not configured');
    this.name = 'PasswordConfigError';
  }
}

export function isUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const rec = err as { code?: unknown; errcode?: unknown; message?: unknown; cause?: { code?: unknown; message?: unknown } };
  const code = typeof rec.code === 'string' ? rec.code : '';
  const causeCode = rec.cause && typeof rec.cause.code === 'string' ? rec.cause.code : '';
  if (
    code === '23505' ||
    causeCode === '23505' ||
    code === 'SQLITE_CONSTRAINT_UNIQUE' ||
    code === 'SQLITE_CONSTRAINT_PRIMARYKEY' ||
    rec.errcode === 2067
  ) {
    return true;
  }
  const msg = `${typeof rec.message === 'string' ? rec.message : ''} ${rec.cause && typeof rec.cause.message === 'string' ? rec.cause.message : ''}`.toLowerCase();
  return (
    msg.includes('unique constraint failed') ||
    msg.includes('duplicate key value violates unique constraint')
  );
}

function getSafeDbErrorMeta(err: unknown): { code: string; message: string } {
  if (!err || typeof err !== 'object') {
    return { code: '', message: cleanErrorMessage(err) || 'unknown' };
  }
  const rec = err as { code?: unknown; errcode?: unknown; message?: unknown };
  const code = typeof rec.code === 'string'
    ? rec.code
    : (typeof rec.errcode === 'number' ? String(rec.errcode) : '');
  const message = cleanErrorMessage(rec.message) || 'unknown';
  return { code, message };
}

function getPasswordPepper(env?: Pick<Env, 'PASSWORD_PEPPER'> | null): string {
  const raw = env && typeof env.PASSWORD_PEPPER === 'string' ? env.PASSWORD_PEPPER.trim() : '';
  if (!raw) throw new PasswordConfigError();
  return raw;
}


function hex(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function unhex(str: string): Uint8Array {
  const bytes = new Uint8Array(str.length / 2);
  for (let i = 0; i < str.length; i += 2) {
    bytes[i / 2] = parseInt(str.substring(i, i + 2), 16);
  }
  return bytes;
}

async function sha256(data: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return hex(buf);
}

export function parseCookie(header: string, name: string): string | null {
  const m = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? m[1] : null;
}

export async function getSessionHashFromRequest(request: Request): Promise<string | null> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const raw = parseCookie(cookieHeader, 'session');
  if (!raw || !TOKEN_HEX_RE.test(raw)) return null;
  return sha256(raw);
}

function parseSessionTimestampMs(raw: unknown): number | null {
  if (raw instanceof Date) {
    const ms = raw.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const normalized = trimmed.includes('T')
    ? (/[zZ]|[+-]\d{2}:?\d{2}$/.test(trimmed) ? trimmed : `${trimmed}Z`)
    : `${trimmed.replace(' ', 'T')}Z`;
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : null;
}

export type NewDeviceCooldownResult =
  | { allowed: true }
  | { allowed: false; remainingSeconds: number; remainingMinutes: number };

export async function getSessionCreatedAtMs(env: Env, tokenHash: string, userId: number): Promise<number | null> {
  const row = await env.DB.prepare('SELECT created_at FROM sessions WHERE token_hash = ? AND user_id = ?')
    .bind(tokenHash, userId)
    .first<{ created_at?: string | Date | null }>();
  return parseSessionTimestampMs(row?.created_at);
}

export async function getSessionAgeSeconds(env: Env, request: Request, userId: number): Promise<number | null> {
  const tokenHash = await getSessionHashFromRequest(request);
  if (!tokenHash) return null;
  const row = await env.DB.prepare('SELECT created_at FROM sessions WHERE token_hash = ? AND user_id = ?')
    .bind(tokenHash, userId)
    .first<{ created_at?: string | Date | null }>();
  const createdMs = parseSessionTimestampMs(row?.created_at);
  return createdMs === null ? null : Math.max(0, Math.floor((Date.now() - createdMs) / 1000));
}

export async function checkNewDeviceSessionCooldown(
  env: Env,
  request: Request,
  userId: number,
): Promise<NewDeviceCooldownResult> {
  const tokenHash = await getSessionHashFromRequest(request);
  if (!tokenHash) {
    return {
      allowed: false,
      remainingSeconds: NEW_DEVICE_ACTION_COOLDOWN_SECONDS,
      remainingMinutes: Math.ceil(NEW_DEVICE_ACTION_COOLDOWN_SECONDS / 60),
    };
  }
  const row = await env.DB.prepare(
    'SELECT created_at FROM sessions WHERE token_hash = ? AND user_id = ?',
  )
    .bind(tokenHash, userId)
    .first<{ created_at?: string | Date | null }>();
  const createdMs = parseSessionTimestampMs(row?.created_at);
  if (createdMs === null) {
    return {
      allowed: false,
      remainingSeconds: NEW_DEVICE_ACTION_COOLDOWN_SECONDS,
      remainingMinutes: Math.ceil(NEW_DEVICE_ACTION_COOLDOWN_SECONDS / 60),
    };
  }
  const elapsedSeconds = Math.floor((Date.now() - createdMs) / 1000);
  if (elapsedSeconds >= NEW_DEVICE_ACTION_COOLDOWN_SECONDS) {
    return { allowed: true };
  }
  const remainingSeconds = Math.max(1, NEW_DEVICE_ACTION_COOLDOWN_SECONDS - Math.max(0, elapsedSeconds));
  const remainingMinutes = Math.max(1, Math.ceil(remainingSeconds / 60));
  return { allowed: false, remainingSeconds, remainingMinutes };
}

export function newDeviceCooldownResponse(
  message: string,
  remainingSeconds: number,
  remainingMinutes: number,
): Response {
  return jsonResponse(
    {
      error: message,
      code: 'NEW_DEVICE_COOLDOWN',
      retry_after_seconds: remainingSeconds,
      remaining_minutes: remainingMinutes,
    },
    403,
    { 'Retry-After': String(remainingSeconds) },
  );
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  headers?: Record<string, string>,
  extraSetCookies?: string[],
): Response {
  const resHeaders = new Headers({ 'Content-Type': 'application/json' });
  if (headers) {
    for (const [k, v] of Object.entries(headers)) {
      if (k.toLowerCase() === 'set-cookie') resHeaders.append('Set-Cookie', v);
      else resHeaders.set(k, v);
    }
  }
  if (extraSetCookies) {
    for (const c of extraSetCookies) {
      resHeaders.append('Set-Cookie', c);
    }
  }
  return new Response(JSON.stringify(body), {
    status,
    headers: resHeaders,
  });
}

function jsonError(message: string, status: number, code?: string): Response {
  return jsonResponse(code ? { error: message, code } : { error: message }, status);
}

async function applyPasswordPepper(password: string, pepper: string): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const hmacKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(pepper),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(password));
  return new Uint8Array(mac);
}

async function deriveKey(
  material: Uint8Array,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    material,
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    HASH_BITS,
  );
  return new Uint8Array(bits);
}

export function splitStoredPassword(stored: string): { kdf: string; hash: string } {
  const value = typeof stored === 'string' ? stored : '';
  if (!value.startsWith('c1:')) return { kdf: '', hash: value };
  const end = value.indexOf(':', 3);
  return end > 3 ? { kdf: value.slice(3, end), hash: value.slice(end + 1) } : { kdf: '', hash: '' };
}

function isOutdatedPasswordFormat(password: string, stored: string): boolean {
  return Boolean(splitStoredPassword(stored).kdf) && !isPasswordProof(password);
}

export function checkNewPassword(
  password: string,
  kdfValue: unknown,
  username: string,
): { problem: '' | 'short' | 'weak' | 'invalid'; kdf: string } {
  const kdf = typeof kdfValue === 'string' ? kdfValue : '';
  if (kdf || isPasswordProof(password)) {
    return { problem: isPasswordProof(password) && isPasswordKdf(kdf) ? '' : 'invalid', kdf };
  }
  if (password.length > MAX_PASSWORD_LEN) return { problem: 'short', kdf: '' };
  return { problem: passwordProblem(password, username), kdf: '' };
}

export async function hashPassword(
  password: string,
  env: Pick<Env, 'PASSWORD_PEPPER'>,
  kdf: string = '',
): Promise<string> {
  const pepper = getPasswordPepper(env);
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const peppered = await applyPasswordPepper(password, pepper);
  const hash = await deriveKey(peppered, salt, PBKDF2_ITERATIONS);
  const stored = `v2:${PBKDF2_ITERATIONS}:${hex(salt)}:${hex(hash)}`;
  return kdf ? `c1:${kdf}:${stored}` : stored;
}

export function needsPasswordRehash(stored: string): boolean {
  const { hash } = splitStoredPassword(stored);
  if (!hash.startsWith('v2:')) return true;
  const parts = hash.split(':');
  return parts.length !== 4 || parseInt(parts[1], 10) !== PBKDF2_ITERATIONS;
}

export async function verifyPassword(
  password: string,
  storedValue: string,
  env: Pick<Env, 'PASSWORD_PEPPER'>,
): Promise<boolean> {
  const pepper = getPasswordPepper(env);
  const { kdf, hash: stored } = splitStoredPassword(storedValue);
  if (!stored || Boolean(kdf) !== isPasswordProof(password)) return false;
  const parts = stored.split(':');
  if (parts.length === 4 && parts[0] === 'v2') {
    const iterations = parseInt(parts[1], 10);
    if (!Number.isInteger(iterations) || iterations <= 0 || iterations > PBKDF2_ITERATIONS) return false;
    if (!parts[2] || !parts[3] || parts[2].length % 2 !== 0 || parts[3].length % 2 !== 0) return false;
    if (!HEX_RE.test(parts[2]) || !HEX_RE.test(parts[3])) return false;
    const salt = unhex(parts[2]);
    const storedHash = unhex(parts[3]);
    const peppered = await applyPasswordPepper(password, pepper);
    const computed = await deriveKey(peppered, salt, iterations);
    if (computed.byteLength !== storedHash.byteLength) return false;
    return crypto.subtle.timingSafeEqual(computed, storedHash);
  }
  if (parts.length === 3) {
    const iterations = parseInt(parts[0], 10);
    if (!Number.isInteger(iterations) || iterations <= 0 || iterations > PBKDF2_ITERATIONS) return false;
    if (!parts[1] || !parts[2] || parts[1].length % 2 !== 0 || parts[2].length % 2 !== 0) return false;
    if (!HEX_RE.test(parts[1]) || !HEX_RE.test(parts[2])) return false;
    const salt = unhex(parts[1]);
    const storedHash = unhex(parts[2]);
    const computed = await deriveKey(new TextEncoder().encode(password), salt, iterations);
    if (computed.byteLength !== storedHash.byteLength) return false;
    return crypto.subtle.timingSafeEqual(computed, storedHash);
  }
  return false;
}

export function isSecure(request: Request): boolean {
  const url = new URL(request.url);
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    return url.protocol === 'https:';
  }
  return true;
}

export function sessionCookie(token: string, secure: boolean): string {
  const parts = [
    `session=${token}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_MAX_AGE}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function clearSessionCookie(secure: boolean): string {
  const parts = ['session=', 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function buildAccountsCookie(tokens: string[], secure: boolean): string {
  const clean = tokens.filter((t) => TOKEN_HEX_RE.test(t)).slice(0, MAX_SAVED_ACCOUNTS);
  if (clean.length === 0) {
    const emptyParts = ['pg_accounts=', 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
    if (secure) emptyParts.push('Secure');
    return emptyParts.join('; ');
  }
  const parts = [
    `pg_accounts=${clean.join('.')}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/',
    `Max-Age=${SESSION_MAX_AGE}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

interface DeviceSessionEntry {
  rawToken: string;
  tokenHash: string;
  user: SavedAccountItem;
}

export async function resolveDeviceSessions(env: Env, request: Request): Promise<{
  entries: DeviceSessionEntry[];
  activeRaw: string | null;
  rawCookieValue: string;
}> {
  const cookieHeader = request.headers.get('Cookie') || '';
  const activeRaw = parseCookie(cookieHeader, 'session');
  const rawCookieValue = parseCookie(cookieHeader, 'pg_accounts') || '';
  const candidateTokens: string[] = [];
  const seenRaw = new Set<string>();

  for (const part of rawCookieValue.split('.')) {
    if (candidateTokens.length >= MAX_CANDIDATE_TOKENS) break;
    const trimmed = part.trim().toLowerCase();
    if (TOKEN_HEX_RE.test(trimmed) && !seenRaw.has(trimmed)) {
      seenRaw.add(trimmed);
      candidateTokens.push(trimmed);
    }
  }
  if (activeRaw && TOKEN_HEX_RE.test(activeRaw.trim().toLowerCase())) {
    const cleanActive = activeRaw.trim().toLowerCase();
    if (!seenRaw.has(cleanActive)) {
      seenRaw.add(cleanActive);
      candidateTokens.unshift(cleanActive);
      if (candidateTokens.length > MAX_CANDIDATE_TOKENS) {
        candidateTokens.length = MAX_CANDIDATE_TOKENS;
      }
    }
  }

  const byUserId = new Map<number, DeviceSessionEntry>();
  const now = new Date();

  for (const raw of candidateTokens) {
    if (byUserId.size >= MAX_SAVED_ACCOUNTS && !activeRaw) break;
    const tokenHash = await sha256(raw);
    const session = await env.DB.prepare(
      'SELECT user_id, expires_at FROM sessions WHERE token_hash = ?',
    )
      .bind(tokenHash)
      .first<{ user_id: number; expires_at: string }>();

    if (!session) continue;
    if (new Date(session.expires_at) < now) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
      continue;
    }

    const existingForUser = byUserId.get(session.user_id);
    if (existingForUser) {
      if (activeRaw && raw === activeRaw.trim().toLowerCase()) {
        existingForUser.rawToken = raw;
        existingForUser.tokenHash = tokenHash;
        existingForUser.user.is_current = true;
      }
      continue;
    }

    if (byUserId.size >= MAX_SAVED_ACCOUNTS) continue;

    const u = await env.DB.prepare(
      'SELECT id, username, display_name, avatar_key, is_verified FROM users WHERE id = ?',
    )
      .bind(session.user_id)
      .first<{ id: number; username: string; display_name: string; avatar_key: string; is_verified?: number | boolean }>();

    if (!u) continue;

    byUserId.set(u.id, {
      rawToken: raw,
      tokenHash,
      user: {
        id: u.id,
        username: u.username,
        display_name: u.display_name || u.username,
        avatar_key: u.avatar_key || '',
        is_verified: u.is_verified,
        is_current: Boolean(activeRaw && raw === activeRaw.trim().toLowerCase()),
      },
    });
  }

  return {
    entries: Array.from(byUserId.values()).slice(0, MAX_SAVED_ACCOUNTS),
    activeRaw: activeRaw ? activeRaw.trim().toLowerCase() : null,
    rawCookieValue,
  };
}

export async function getSavedAccountsForPage(
  env: Env,
  request: Request,
  currentUser: User,
): Promise<{ accounts: SavedAccountItem[]; syncCookie?: string }> {
  const resolved = await resolveDeviceSessions(env, request);
  const accounts = resolved.entries.map((e) => ({
    ...e.user,
    is_current: e.user.id === currentUser.id,
  }));
  const joined = resolved.entries.map((e) => e.rawToken).join('.');
  const syncCookie = joined !== resolved.rawCookieValue
    ? buildAccountsCookie(resolved.entries.map((e) => e.rawToken), isSecure(request))
    : undefined;
  return { accounts, syncCookie };
}

export async function getDeviceSessionUserIds(env: Env, request: Request): Promise<Set<number>> {
  const resolved = await resolveDeviceSessions(env, request);
  const out = new Set<number>();
  for (const entry of resolved.entries) {
    out.add(Number(entry.user.id));
  }
  return out;
}

export async function createSession(env: Env, userId: number): Promise<string> {
  try {
    await env.DB.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  } catch {}
  const raw = hex(crypto.getRandomValues(new Uint8Array(SESSION_TOKEN_BYTES)));
  const tokenHash = await sha256(raw);
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(tokenHash, userId, expiresAt, nowIso)
    .run();
  return raw;
}

export async function getUserFromRequest(env: Env, request: Request): Promise<User | null> {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) return null;

  const raw = parseCookie(cookieHeader, 'session');
  if (!raw) return null;

  const tokenHash = await sha256(raw);

  if (env.DATABASE_URL) {
    const row = await env.DB.prepare(
      `SELECT s.expires_at, u.id, u.username, u.email, u.display_name, u.bio, u.avatar_key, u.is_verified, u.notifications_enabled, u.link_previews_enabled, u.message_requests_policy, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
      .bind(tokenHash)
      .first<User & { expires_at: string }>();

    if (!row) return null;
    if (new Date(row.expires_at) < new Date()) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
      return null;
    }
    const { expires_at: _expiresAt, ...user } = row;
    return user;
  }

  const session = await env.DB.prepare(
    'SELECT user_id, expires_at FROM sessions WHERE token_hash = ?',
  )
    .bind(tokenHash)
    .first<{ user_id: number; expires_at: string }>();

  if (!session) return null;

  if (new Date(session.expires_at) < new Date()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }

  return (
    (await env.DB.prepare(
      'SELECT id, username, email, display_name, bio, avatar_key, is_verified, notifications_enabled, link_previews_enabled, message_requests_policy, created_at FROM users WHERE id = ?',
    )
      .bind(session.user_id)
      .first<User>()) ?? null
  );
}

export async function handleRegister(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const ip = getClientIp(request);
  const attemptRateKey = `reg:attempt:${ip}`;
  const successRateKey = `reg:${ip}`;
  const now = Math.floor(Date.now() / 1000);

  const attemptCheck = await consumeBurstWithLockoutAtomic(
    env,
    attemptRateKey,
    REG_ATTEMPT_LIMIT,
    REG_ATTEMPT_WINDOW_SEC,
    REG_ATTEMPT_WINDOW_SEC,
  );
  if (!attemptCheck.allowed) {
    const remainingMinutes = Math.max(1, Math.ceil(Math.max(1, attemptCheck.lockedUntil - now) / 60));
    return jsonError(t.auth.errTooManyRegAttempts(remainingMinutes), 429);
  }

  if (!checkContentLength(request, 65536)) {
    return jsonError(t.common.networkError, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(t.common.networkError, 400);
  }

  const username = (typeof form.get('username') === 'string' ? (form.get('username') as string) : '').toLowerCase().trim();
  const rawEmail = (typeof form.get('email') === 'string' ? (form.get('email') as string) : '').toLowerCase().trim();
  if (rawEmail.length > MAX_EMAIL_LEN) {
    return jsonError(t.common.networkError, 400);
  }
  const email =
    rawEmail && EMAIL_RE.test(rawEmail) && !rawEmail.endsWith('@photogram.local')
      ? rawEmail
      : `${username}@photogram.local`;
  const password = typeof form.get('password') === 'string' ? (form.get('password') as string) : '';
  const displayName = (typeof form.get('display_name') === 'string' ? (form.get('display_name') as string) : '').trim();

  if (!USERNAME_RE.test(username)) {
    return jsonError(t.auth.errUsernameFormat, 400);
  }

  if (isBlockedUsername(username)) {
    return jsonError(t.auth.errUsernameForbidden, 400);
  }

  if (!displayName || displayName.length > MAX_DISPLAY_NAME_LEN) {
    return jsonError(t.auth.errDisplayNameRequired, 400);
  }

  const terms = form.get('terms');
  if (!terms) {
    return jsonError(t.auth.errTermsRequired, 400);
  }

  const newPw = checkNewPassword(password, form.get('password_kdf'), username);
  if (newPw.problem) {
    return jsonError(newPw.problem === 'weak' ? t.auth.errPasswordWeak : t.auth.errPasswordMin, 400);
  }

  try {
    getPasswordPepper(env);
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:register] PASSWORD_PEPPER is not configured');
      return jsonError(t.auth.errServerConfig, 500);
    }
    throw err;
  }

  const quota = await reserveQuotaSlotAtomic(env, successRateKey, REG_SUCCESS_LIMIT, REG_SUCCESS_WINDOW_SEC);
  if (!quota.allowed) {
    const remainingMinutes = Math.max(1, Math.ceil(Math.max(1, quota.remainingSeconds) / 60));
    return jsonError(t.auth.errTooManyRegAttempts(remainingMinutes), 429);
  }

  let userCreated = false;
  let createdUserId = 0;
  let deviceSessions: { entries: DeviceSessionEntry[]; activeRaw: string | null; rawCookieValue: string };
  try {
    deviceSessions = await resolveDeviceSessions(env, request);
    if (deviceSessions.entries.length >= MAX_SAVED_ACCOUNTS) {
      return jsonError(t.auth.errAccountsLimitReached, 400);
    }

    const existing = await env.DB.prepare(
      'SELECT id FROM users WHERE username = ? OR email = ?',
    )
      .bind(username, email)
      .first();

    if (existing) return jsonError(t.auth.errUsernameTaken, 409);

    let pwHash: string;
    try {
      pwHash = await hashPassword(password, env, newPw.kdf);
    } catch (err) {
      if (err instanceof PasswordConfigError) {
        console.error('[auth:register] PASSWORD_PEPPER is not configured');
        return jsonError(t.auth.errServerConfig, 500);
      }
      throw err;
    }

    try {
      await env.DB.prepare(
        'INSERT INTO users (username, email, password_hash, display_name, link_previews_enabled) VALUES (?, ?, ?, ?, 1)',
      )
        .bind(username, email, pwHash, displayName || username)
        .run();
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        return jsonError(t.auth.errUsernameTaken, 409);
      }
      console.error('[auth:register] db insert failed', getSafeDbErrorMeta(err));
      return jsonError(t.auth.errAccountCreate, 500);
    }

    const user = await env.DB.prepare('SELECT id FROM users WHERE username = ?')
      .bind(username)
      .first<{ id: number }>();

    if (!user) return jsonError(t.auth.errAccountCreate, 500);
    createdUserId = Number(user.id);
    userCreated = true;
  } finally {
    if (!userCreated) {
      await releaseQuotaSlotAtomic(env, successRateKey, quota.windowStart);
    }
  }

  const secure = isSecure(request);
  let token: string;
  try {
    token = await createSession(env, createdUserId);
  } catch (err) {
    console.error('[auth:register] session create failed', {
      user_id: createdUserId,
      ...getSafeDbErrorMeta(err),
    });
    return jsonResponse(
      {
        error: t.auth.errSessionCreateLogin,
        code: 'SESSION_CREATE_FAILED',
        account_created: true,
        redirect: '/login',
      },
      503,
    );
  }

  const updatedTokens = [...deviceSessions.entries.map((e) => e.rawToken), token].slice(0, MAX_SAVED_ACCOUNTS);

  return jsonResponse({ success: true, user_id: createdUserId }, 201, undefined, [
    sessionCookie(token, secure),
    buildAccountsCookie(updatedTokens, secure),
  ]);
}

const LOGIN_ATTEMPT_LIMIT = 5;
const LOGIN_LOCK_SEC = 900;

const loginRateKey = (userId: number): string => `login:uid:${Number(userId)}`;

const DUMMY_PASSWORD_HASH = 'v2:100000:00112233445566778899aabbccddeeff:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const ip = getClientIp(request);
  const ipRateKey = `login:ip:${ip}`;
  const now = Math.floor(Date.now() / 1000);

  try {
    await env.DB.prepare('DELETE FROM auth_rate_limits WHERE updated_at < ? AND locked_until < ?')
      .bind(now - 86400, now)
      .run();
  } catch {}

  if (!checkContentLength(request, 65536)) {
    return jsonError(t.common.networkError, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError(t.common.networkError, 400);
  }
  const login = (typeof form.get('login') === 'string' ? (form.get('login') as string) : '').toLowerCase().trim();
  const password = typeof form.get('password') === 'string' ? (form.get('password') as string) : '';

  if (!login || !password) return jsonError(t.auth.errLoginRequired, 400);
  if (login.length > MAX_EMAIL_LEN || password.length > MAX_PASSWORD_LEN) {
    return jsonError(t.auth.errInvalidCredentials, 400);
  }

  const ipRate = await consumeBurstWithLockoutAtomic(env, ipRateKey, LOGIN_ATTEMPT_LIMIT, LOGIN_LOCK_SEC, LOGIN_LOCK_SEC);
  if (!ipRate.allowed) {
    const remainingMinutes = Math.max(1, Math.ceil((ipRate.lockedUntil - now) / 60));
    return jsonError(t.auth.errTooManyIpAttempts(remainingMinutes), 429);
  }

  const user = await env.DB.prepare(
    'SELECT id, password_hash FROM users WHERE username = ? OR email = ?',
  )
    .bind(login, login)
    .first<{ id: number; password_hash: string }>();

  const userRateKey = user ? loginRateKey(user.id) : `login:user:${login}`;
  const userRate = await consumeBurstWithLockoutAtomic(env, userRateKey, LOGIN_ATTEMPT_LIMIT, LOGIN_LOCK_SEC, LOGIN_LOCK_SEC);
  if (!userRate.allowed) {
    const remainingMinutes = Math.max(1, Math.ceil((userRate.lockedUntil - now) / 60));
    return jsonError(t.auth.errAccountLocked(remainingMinutes), 429);
  }

  if (user && isOutdatedPasswordFormat(password, user.password_hash)) {
    return jsonError(t.auth.errPageOutdated, 409, 'CLIENT_OUTDATED');
  }

  let valid = false;
  try {
    if (user) {
      valid = await verifyPassword(password, user.password_hash, env);
    } else {
      await verifyPassword(password, DUMMY_PASSWORD_HASH, env);
    }
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:login] PASSWORD_PEPPER is not configured');
      return jsonError(t.auth.errServerConfig, 500);
    }
    throw err;
  }

  if (!user || !valid) {
    if (ipRate.attempts >= LOGIN_ATTEMPT_LIMIT || userRate.attempts >= LOGIN_ATTEMPT_LIMIT) {
      return jsonError(t.auth.errLoginLocked15m, 429);
    }
    return jsonError(t.auth.errInvalidCredentials, 401);
  }

  if (needsPasswordRehash(user.password_hash)) {
    try {
      const upgradedHash = await hashPassword(password, env, splitStoredPassword(user.password_hash).kdf);
      await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        .bind(upgradedHash, user.id)
        .run();
    } catch (err) {
      if (err instanceof PasswordConfigError) {
        console.error('[auth:login] PASSWORD_PEPPER is not configured');
        return jsonError(t.auth.errServerConfig, 500);
      }
      console.error('[auth:login] password rehash update failed', {
        user_id: Number(user.id),
        ...getSafeDbErrorMeta(err),
      });
    }
  }

  const deviceSessions = await resolveDeviceSessions(env, request);
  const existingDeviceEntry = deviceSessions.entries.find((e) => e.user.id === user.id);
  if (!existingDeviceEntry && deviceSessions.entries.length >= MAX_SAVED_ACCOUNTS) {
    return jsonError(t.auth.errAccountsLimitReached, 400);
  }

  await env.DB.prepare('DELETE FROM auth_rate_limits WHERE key IN (?, ?)')
    .bind(ipRateKey, userRateKey)
    .run();

  if (existingDeviceEntry) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(existingDeviceEntry.tokenHash)
      .run();
  }

  const secure = isSecure(request);
  const token = await createSession(env, user.id);
  const otherTokens = deviceSessions.entries
    .filter((e) => e.user.id !== user.id)
    .map((e) => e.rawToken);
  const updatedTokens = [...otherTokens, token].slice(0, MAX_SAVED_ACCOUNTS);

  return jsonResponse({ success: true, user_id: Number(user.id) }, 200, undefined, [
    sessionCookie(token, secure),
    buildAccountsCookie(updatedTokens, secure),
  ]);
}

export async function handleLogout(request: Request, env: Env): Promise<Response> {
  const cookieHeader = request.headers.get('Cookie');
  const secure = isSecure(request);
  const ip = getClientIp(request);
  const allowed = await consumeRateLimitAtomic(env, `logout:ip:${ip}`, 30, 60);
  if (!allowed) {
    return jsonError('Too many requests', 429);
  }
  const resolved = await resolveDeviceSessions(env, request);
  const activeEntry = resolved.entries.find((e) => e.rawToken === resolved.activeRaw);
  const loggedOutUserId = activeEntry ? activeEntry.user.id : 0;

  if (cookieHeader) {
    const raw = parseCookie(cookieHeader, 'session');
    if (raw) {
      const tokenHash = await sha256(raw);
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
      if (loggedOutUserId > 0) {
        await revokeUserRealtimeSessions(env, loggedOutUserId, { sessionKey: tokenHash.slice(0, 32) });
      }
    }
  }

  const remaining = resolved.entries.filter((e) => e.rawToken !== resolved.activeRaw);
  if (remaining.length > 0) {
    const nextActive = remaining[0].rawToken;
    return jsonResponse({ success: true, redirect: '/feed', logged_out_user_id: loggedOutUserId }, 200, undefined, [
      sessionCookie(nextActive, secure),
      buildAccountsCookie(remaining.map((e) => e.rawToken), secure),
    ]);
  }

  return jsonResponse({ success: true, redirect: '/login', logged_out_user_id: loggedOutUserId }, 200, undefined, [
    clearSessionCookie(secure),
    buildAccountsCookie([], secure),
  ]);
}

export async function handleChangePassword(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) {
    return jsonError(t.common.authRequired, 401);
  }

  const rateKey = `pwchange:user:${currentUser.id}`;
  const now = Math.floor(Date.now() / 1000);

  const cooldown = await checkNewDeviceSessionCooldown(env, request, currentUser.id);
  if (!cooldown.allowed) {
    return newDeviceCooldownResponse(
      t.auth.errNewDeviceCooldown(cooldown.remainingMinutes),
      cooldown.remainingSeconds,
      cooldown.remainingMinutes,
    );
  }

  const parsed = await readJsonWithLimit<{
    current_password?: unknown;
    new_password?: unknown;
    confirm_password?: unknown;
    password_kdf?: unknown;
  }>(request, 8192);
  if (!parsed.ok) {
    return jsonError(t.common.networkError, parsed.status);
  }
  const body = parsed.data;

  const currentPassword = typeof body?.current_password === 'string' ? body.current_password : '';
  const newPassword = typeof body?.new_password === 'string' ? body.new_password : '';
  const confirmPassword = typeof body?.confirm_password === 'string' ? body.confirm_password : '';

  if (!currentPassword) {
    return jsonError(t.auth.errCurrentPasswordRequired, 400);
  }

  if (currentPassword.length > MAX_PASSWORD_LEN || newPassword.length > MAX_PASSWORD_LEN || confirmPassword.length > MAX_PASSWORD_LEN) {
    return jsonError(t.auth.errPasswordMin, 400);
  }

  if (newPassword !== confirmPassword) {
    return jsonError(t.auth.errPasswordsMismatch, 400);
  }

  if (newPassword === currentPassword) {
    return jsonError(t.auth.errPasswordSame, 400);
  }

  const newPw = checkNewPassword(newPassword, body?.password_kdf, currentUser.username);
  if (newPw.problem) {
    return jsonError(newPw.problem === 'weak' ? t.auth.errPasswordWeak : t.auth.errPasswordMin, 400);
  }

  const userRow = await env.DB.prepare('SELECT id, password_hash FROM users WHERE id = ?')
    .bind(currentUser.id)
    .first<{ id: number; password_hash: string }>();

  if (!userRow) {
    return jsonError(t.common.authRequired, 401);
  }
  if (isOutdatedPasswordFormat(currentPassword, userRow.password_hash)) {
    return jsonError(t.auth.errPageOutdated, 409, 'CLIENT_OUTDATED');
  }

  const rate = await consumeBurstWithLockoutAtomic(env, rateKey, LOGIN_ATTEMPT_LIMIT, LOGIN_LOCK_SEC, LOGIN_LOCK_SEC);
  if (!rate.allowed) {
    const remainingMinutes = Math.max(1, Math.ceil((rate.lockedUntil - now) / 60));
    return jsonError(t.auth.errTooManyPwChangeAttempts(remainingMinutes), 429);
  }

  let valid = false;
  try {
    valid = await verifyPassword(currentPassword, userRow.password_hash, env);
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:change-password] PASSWORD_PEPPER is not configured');
      return jsonError(t.auth.errServerConfig, 500);
    }
    throw err;
  }
  if (!valid) {
    if (rate.attempts >= LOGIN_ATTEMPT_LIMIT) {
      return jsonError(t.auth.errTooManyPwChangeAttempts(15), 429);
    }
    return jsonError(t.auth.errCurrentPasswordWrong, 400);
  }

  const deviceSessions = await resolveDeviceSessions(env, request);
  const otherTokens = deviceSessions.entries
    .filter((e) => e.user.id !== currentUser.id)
    .map((e) => e.rawToken);

  let newHash: string;
  try {
    newHash = await hashPassword(newPassword, env, newPw.kdf);
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:change-password] PASSWORD_PEPPER is not configured');
      return jsonError(t.auth.errServerConfig, 500);
    }
    throw err;
  }
  await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    .bind(newHash, currentUser.id)
    .run();

  const oldSessionHash = await getSessionHashFromRequest(request);
  await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(currentUser.id).run();
  await revokeUserRealtimeSessions(env, currentUser.id, {
    all: true,
    refreshSessionKey: oldSessionHash ? oldSessionHash.slice(0, 32) : undefined,
  });

  await env.DB.prepare('DELETE FROM auth_rate_limits WHERE key IN (?, ?)')
    .bind(rateKey, loginRateKey(currentUser.id))
    .run();

  const secure = isSecure(request);
  const token = await createSession(env, currentUser.id);
  const updatedTokens = [...otherTokens, token].slice(0, MAX_SAVED_ACCOUNTS);

  return jsonResponse({ success: true, user_id: Number(currentUser.id) }, 200, undefined, [
    sessionCookie(token, secure),
    buildAccountsCookie(updatedTokens, secure),
  ]);
}

export async function handlePasswordKdf(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const ip = getClientIp(request) || 'unknown';
  if (!(await consumeRateLimitAtomic(env, `pwkdf:ip:${ip}`, 60, 600))) {
    return jsonError(t.auth.errTooManyIpAttempts(10), 429);
  }
  const parsed = await readJsonWithLimit<{ login?: unknown }>(request, 2048);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const login = typeof parsed.data?.login === 'string' ? parsed.data.login.toLowerCase().trim() : '';
  if (login.length > MAX_EMAIL_LEN) return jsonError(t.auth.errInvalidCredentials, 400);

  let row: { password_hash: string } | null;
  if (login) {
    row = await env.DB.prepare('SELECT password_hash FROM users WHERE username = ? OR email = ?')
      .bind(login, login)
      .first<{ password_hash: string }>();
  } else {
    const user = await getUserFromRequest(env, request);
    if (!user) return jsonError(t.common.authRequired, 401);
    row = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?')
      .bind(user.id)
      .first<{ password_hash: string }>();
  }
  const noStore = { 'Cache-Control': 'no-store' };
  if (row) {
    const { kdf } = splitStoredPassword(row.password_hash);
    return jsonResponse(kdf ? { kdf, legacy: false } : { kdf: '', legacy: true }, 200, noStore);
  }
  try {
    const salt = await applyPasswordPepper(`pg-unknown-login|${login}`, getPasswordPepper(env));
    return jsonResponse({ kdf: formatPasswordKdf(salt), legacy: false }, 200, noStore);
  } catch (err) {
    if (err instanceof PasswordConfigError) return jsonError(t.auth.errServerConfig, 500);
    throw err;
  }
}

export async function handleUpgradePassword(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  if (!(await consumeRateLimitAtomic(env, `pwupgrade:user:${user.id}`, 5, 900))) {
    return jsonError(t.auth.errTooManyPwChangeAttempts(15), 429);
  }
  const parsed = await readJsonWithLimit<{ password?: unknown; new_password?: unknown; password_kdf?: unknown }>(
    request,
    4096,
  );
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const password = typeof parsed.data?.password === 'string' ? parsed.data.password : '';
  const proof = typeof parsed.data?.new_password === 'string' ? parsed.data.new_password : '';
  const kdf = typeof parsed.data?.password_kdf === 'string' ? parsed.data.password_kdf : '';
  if (!password || password.length > MAX_PASSWORD_LEN || !isPasswordProof(proof) || !isPasswordKdf(kdf)) {
    return jsonError(t.common.networkError, 400, 'INVALID_PAYLOAD');
  }

  const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?')
    .bind(user.id)
    .first<{ password_hash: string }>();
  if (!row) return jsonError(t.common.authRequired, 401);
  if (splitStoredPassword(row.password_hash).kdf) return jsonError(t.common.networkError, 409, 'ALREADY_UPGRADED');

  let nextHash: string;
  try {
    if (!(await verifyPassword(password, row.password_hash, env))) {
      return jsonError(t.auth.errCurrentPasswordWrong, 403, 'INVALID_PASSWORD');
    }
    if ((await derivePasswordProof(password, kdf)) !== proof) {
      return jsonError(t.common.networkError, 400, 'PROOF_MISMATCH');
    }
    nextHash = await hashPassword(proof, env, kdf);
  } catch (err) {
    if (err instanceof PasswordConfigError) return jsonError(t.auth.errServerConfig, 500);
    throw err;
  }
  const saved = await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ? AND password_hash = ?')
    .bind(nextHash, user.id, row.password_hash)
    .run();
  if (Number(saved?.meta?.changes || 0) !== 1) return jsonError(t.common.networkError, 409, 'ALREADY_UPGRADED');
  return jsonResponse({ success: true }, 200);
}

export async function handleSwitchAccount(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) {
    return jsonError(t.common.authRequired, 401);
  }

  const allowed = await consumeRateLimitAtomic(env, `switch:user:${currentUser.id}`, 30, 60);
  if (!allowed) {
    return jsonError(t.common.networkError, 429);
  }

  const parsed = await readJsonWithLimit<{ user_id?: unknown }>(request, 4096);
  if (!parsed.ok) {
    return jsonError(t.common.networkError, parsed.status);
  }

  const targetId = parsePositiveId(parsed.data?.user_id);
  if (!targetId) {
    return jsonError(t.common.networkError, 400);
  }

  const resolved = await resolveDeviceSessions(env, request);
  const match = resolved.entries.find((e) => e.user.id === targetId);
  if (!match) {
    return jsonError(t.common.authRequired, 403);
  }

  const secure = isSecure(request);
  return jsonResponse(
    { success: true, username: match.user.username },
    200,
    undefined,
    [
      sessionCookie(match.rawToken, secure),
      buildAccountsCookie(resolved.entries.map((e) => e.rawToken), secure),
    ],
  );
}

export async function handleRemoveAccount(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) {
    return jsonError(t.common.authRequired, 401);
  }

  const allowed = await consumeRateLimitAtomic(env, `removeacc:user:${currentUser.id}`, 20, 60);
  if (!allowed) {
    return jsonError(t.common.networkError, 429);
  }

  const parsed = await readJsonWithLimit<{ user_id?: unknown }>(request, 4096);
  if (!parsed.ok) {
    return jsonError(t.common.networkError, parsed.status);
  }

  const targetId = parsePositiveId(parsed.data?.user_id);
  if (!targetId) {
    return jsonError(t.common.networkError, 400);
  }

  const resolved = await resolveDeviceSessions(env, request);
  const target = resolved.entries.find((e) => e.user.id === targetId);
  if (!target) {
    return jsonError(t.common.networkError, 404);
  }

  await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
    .bind(target.tokenHash)
    .run();
  await revokeUserRealtimeSessions(env, target.user.id, { sessionKey: target.tokenHash.slice(0, 32) });

  const remaining = resolved.entries.filter((e) => e.user.id !== targetId);
  const secure = isSecure(request);

  if (remaining.length === 0) {
    return jsonResponse(
      { success: true, redirect: '/login' },
      200,
      undefined,
      [clearSessionCookie(secure), buildAccountsCookie([], secure)],
    );
  }

  if (targetId === currentUser.id) {
    return jsonResponse(
      { success: true, switched: true, redirect: '/accountlist' },
      200,
      undefined,
      [
        sessionCookie(remaining[0].rawToken, secure),
        buildAccountsCookie(remaining.map((e) => e.rawToken), secure),
      ],
    );
  }

  return jsonResponse(
    { success: true, switched: false },
    200,
    undefined,
    [buildAccountsCookie(remaining.map((e) => e.rawToken), secure)],
  );
}

export async function handleDeleteAccount(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const currentUser = await getUserFromRequest(env, request);
  if (!currentUser) {
    return jsonError(t.common.authRequired, 401);
  }

  const userAllowed = await consumeRateLimitAtomic(env, `delacc:user:${currentUser.id}`, 5, 900);
  if (!userAllowed) {
    return jsonError(t.auth.errDeleteAccountRateLimit, 429);
  }
  const ipAllowed = await consumeRateLimitAtomic(env, `delacc:ip:${getClientIp(request) || 'unknown'}`, 10, 900);
  if (!ipAllowed) {
    return jsonError(t.auth.errDeleteAccountRateLimit, 429);
  }

  const cooldown = await checkNewDeviceSessionCooldown(env, request, currentUser.id);
  if (!cooldown.allowed) {
    return newDeviceCooldownResponse(
      t.auth.errNewDeviceCooldown(cooldown.remainingMinutes),
      cooldown.remainingSeconds,
      cooldown.remainingMinutes,
    );
  }

  const parsed = await readJsonWithLimit<{ password?: unknown }>(request, 4096);
  if (!parsed.ok) {
    return jsonError(t.common.networkError, parsed.status);
  }

  const password = typeof parsed.data?.password === 'string' ? parsed.data.password : '';
  if (!password) {
    return jsonError(t.auth.errCurrentPasswordRequired, 400);
  }
  if (password.length > MAX_PASSWORD_LEN) {
    return jsonError(t.auth.errCurrentPasswordWrong, 403);
  }

  const userRow = await env.DB.prepare('SELECT id, password_hash, avatar_key FROM users WHERE id = ?')
    .bind(currentUser.id)
    .first<{ id: number; password_hash: string; avatar_key?: string | null }>();

  if (!userRow) {
    return jsonError(t.common.authRequired, 401);
  }
  if (isOutdatedPasswordFormat(password, userRow.password_hash)) {
    return jsonError(t.auth.errPageOutdated, 409, 'CLIENT_OUTDATED');
  }

  let valid = false;
  try {
    valid = await verifyPassword(password, userRow.password_hash, env);
  } catch (err) {
    if (err instanceof PasswordConfigError) {
      console.error('[auth:delete-account] PASSWORD_PEPPER is not configured');
      return jsonError(t.auth.errServerConfig, 500);
    }
    throw err;
  }
  if (!valid) {
    return jsonError(t.auth.errCurrentPasswordWrong, 403);
  }

  const r2Keys = new Set<string>();
  const addPostKeyWithVariants = (k?: string | null) => {
    if (!k || typeof k !== 'string') return;
    r2Keys.add(k);
    if (k.startsWith('posts/') && k.endsWith('.webp') && !k.endsWith('_thumb.webp') && !k.endsWith('_full.webp')) {
      const base = k.slice(0, -5);
      r2Keys.add(`${base}_thumb.webp`);
      r2Keys.add(`${base}_full.webp`);
    }
  };

  if (userRow.avatar_key) r2Keys.add(userRow.avatar_key);

  try {
    const postRows = await env.DB.prepare('SELECT image_key FROM posts WHERE user_id = ?')
      .bind(currentUser.id)
      .all<{ image_key: string }>();
    for (const r of postRows.results || []) addPostKeyWithVariants(r.image_key);
  } catch {}

  try {
    const mediaRows = await env.DB.prepare(
      'SELECT pm.image_key FROM post_media pm INNER JOIN posts p ON p.id = pm.post_id WHERE p.user_id = ?',
    )
      .bind(currentUser.id)
      .all<{ image_key: string }>();
    for (const r of mediaRows.results || []) addPostKeyWithVariants(r.image_key);
  } catch {}

  try {
    const storyRows = await env.DB.prepare('SELECT image_key FROM stories WHERE user_id = ?')
      .bind(currentUser.id)
      .all<{ image_key: string }>();
    for (const r of storyRows.results || []) {
      if (r.image_key && r.image_key.startsWith('stories/')) r2Keys.add(r.image_key);
    }
  } catch {}

  try {
    const backupRows = await env.DB.prepare('SELECT r2_key FROM e2ee_backup_chunks WHERE user_id = ?')
      .bind(currentUser.id)
      .all<{ r2_key: string }>();
    for (const r of backupRows.results || []) {
      if (r.r2_key) r2Keys.add(r.r2_key);
    }
  } catch {}

  try {
    const transferRows = await env.DB.prepare('SELECT r2_key FROM e2ee_device_transfers WHERE user_id = ?')
      .bind(currentUser.id)
      .all<{ r2_key: string }>();
    for (const r of transferRows.results || []) {
      if (r.r2_key) r2Keys.add(r.r2_key);
    }
  } catch {}

  try {
    const dmRows = await env.DB.prepare(
      "SELECT m.image_key FROM messages m INNER JOIN conversations c ON c.id = m.conversation_id WHERE (c.user1_id = ? OR c.user2_id = ?) AND m.image_key IS NOT NULL AND m.image_key != ''",
    )
      .bind(currentUser.id, currentUser.id)
      .all<{ image_key: string }>();
    for (const r of dmRows.results || []) {
      if (r.image_key) r2Keys.add(r.image_key);
    }
  } catch {}

  const resolved = await resolveDeviceSessions(env, request);
  const remaining = resolved.entries.filter((e) => e.user.id !== currentUser.id);

  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(currentUser.id).run();

  try {
    await revokeUserRealtimeSessions(env, currentUser.id, { all: true });
  } catch {}

  const keysArray = Array.from(r2Keys);
  if (keysArray.length > 0 && env.STORAGE && typeof env.STORAGE.delete === 'function') {
    for (let i = 0; i < keysArray.length; i += 25) {
      const batch = keysArray.slice(i, i + 25);
      await Promise.all(batch.map((k) => env.STORAGE.delete(k).catch(() => {})));
    }
    await purgePublicMediaEdgeCache(keysArray);
  }

  try {
    await invalidateRecommendationCaches({ postChanged: true });
  } catch {}

  const secure = isSecure(request);
  if (remaining.length > 0) {
    return jsonResponse(
      { success: true, switched: true, redirect: '/profile' },
      200,
      undefined,
      [
        sessionCookie(remaining[0].rawToken, secure),
        buildAccountsCookie(remaining.map((e) => e.rawToken), secure),
      ],
    );
  }

  return jsonResponse(
    { success: true, redirect: '/login' },
    200,
    undefined,
    [clearSessionCookie(secure), buildAccountsCookie([], secure)],
  );
}
