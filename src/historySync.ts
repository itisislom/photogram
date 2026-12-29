import { Env, MessageHistoryCopy } from './types';
import { getSessionAgeSeconds, getUserFromRequest } from './auth';
import { detectLanguage, getTranslations } from './languages';
import { consumeRateLimitAtomic, parsePositiveId, readJsonWithLimit } from './security';

const MAX_HISTORY_COPY_CT_BYTES = 32768;
const MAX_HISTORY_BATCH_SIZE = 50;
const MIN_KDF_ITERATIONS = 100000;
const MAX_KDF_ITERATIONS = 1000000;

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

function jsonError(message: string, status: number, code?: string, extra?: Record<string, unknown>): Response {
  return jsonResponse({ error: message, ...(code ? { code } : {}), ...(extra || {}) }, status);
}

function decodeBase64Strict(b64: string, maxLen: number): Uint8Array | null {
  if (typeof b64 !== 'string' || b64.length < 4 || b64.length > maxLen) return null;
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return null;
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

function isValidIvB64(b64: string): boolean {
  const raw = decodeBase64Strict(b64, 32);
  return Boolean(raw && raw.length === 12);
}

function isValidSaltB64(b64: string): boolean {
  const raw = decodeBase64Strict(b64, 64);
  return Boolean(raw && raw.length === 32);
}

function isValidWrappedKeyB64(b64: string): boolean {
  const raw = decodeBase64Strict(b64, 128);
  return Boolean(raw && raw.length === 48);
}

function isValidCiphertextB64(b64: string): boolean {
  const maxB64 = Math.ceil((MAX_HISTORY_COPY_CT_BYTES / 3) * 4) + 8;
  const raw = decodeBase64Strict(b64, maxB64);
  return Boolean(raw && raw.length >= 17 && raw.length <= MAX_HISTORY_COPY_CT_BYTES);
}

export function validateInlineHistoryCopy(raw: unknown): MessageHistoryCopy | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const keyVersion = Number(item.key_version);
  const editVersion = Number(item.edit_version ?? 0);
  const ivB64 = typeof item.iv_b64 === 'string' ? item.iv_b64.trim() : '';
  const ciphertextB64 = typeof item.ciphertext_b64 === 'string' ? item.ciphertext_b64.trim() : '';
  if (!Number.isInteger(keyVersion) || keyVersion < 1 || keyVersion > 100) return null;
  if (!Number.isInteger(editVersion) || editVersion < 0 || editVersion > 100000) return null;
  if (!isValidIvB64(ivB64) || !isValidCiphertextB64(ciphertextB64)) return null;
  return {
    key_version: keyVersion,
    edit_version: editVersion,
    iv_b64: ivB64,
    ciphertext_b64: ciphertextB64,
  };
}

export async function upsertHistoryCopyRow(
  env: Env,
  userId: number,
  conversationId: number,
  messageId: number,
  copy: MessageHistoryCopy,
): Promise<void> {
  if (!userId || !conversationId || !messageId) return;
  await env.DB.prepare(
    `INSERT INTO message_history_copies (message_id, user_id, conversation_id, key_version, edit_version, iv_b64, ciphertext_b64, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT (message_id, user_id) DO UPDATE SET
       key_version = EXCLUDED.key_version,
       edit_version = EXCLUDED.edit_version,
       iv_b64 = EXCLUDED.iv_b64,
       ciphertext_b64 = EXCLUDED.ciphertext_b64,
       updated_at = datetime('now')
     WHERE EXCLUDED.edit_version >= message_history_copies.edit_version`,
  )
    .bind(
      messageId,
      userId,
      conversationId,
      copy.key_version,
      copy.edit_version,
      copy.iv_b64,
      copy.ciphertext_b64,
    )
    .run();
}

export async function getHistoryCopiesForMessages(
  env: Env,
  messageIds: number[],
  userId: number,
): Promise<Map<number, MessageHistoryCopy>> {
  const out = new Map<number, MessageHistoryCopy>();
  const cleanIds = Array.from(new Set(messageIds.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n > 0)));
  if (cleanIds.length === 0 || !userId) return out;
  const placeholders = cleanIds.map(() => '?').join(', ');
  try {
    const res = await env.DB.prepare(
      `SELECT message_id, key_version, edit_version, iv_b64, ciphertext_b64
       FROM message_history_copies
       WHERE user_id = ? AND message_id IN (${placeholders})`,
    )
      .bind(userId, ...cleanIds)
      .all<{
        message_id: number;
        key_version: number;
        edit_version: number;
        iv_b64: string;
        ciphertext_b64: string;
      }>();
    for (const r of res.results || []) {
      out.set(Number(r.message_id), {
        key_version: Number(r.key_version || 1),
        edit_version: Number(r.edit_version || 0),
        iv_b64: r.iv_b64,
        ciphertext_b64: r.ciphertext_b64,
      });
    }
  } catch {}
  return out;
}

interface HistoryKeyRow {
  user_id: number;
  wrapped_key_b64: string;
  iv_b64: string;
  kdf_salt_b64: string;
  kdf_iterations: number;
  key_version: number;
  updated_at: string;
}

export async function handleGetHistoryKey(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);

  const allowed = await consumeRateLimitAtomic(env, `e2ee:hkey:get:u:${user.id}`, 60, 60);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const row = await env.DB.prepare(
    `SELECT user_id, wrapped_key_b64, iv_b64, kdf_salt_b64, kdf_iterations, key_version, updated_at
     FROM e2ee_history_keys
     WHERE user_id = ?`,
  )
    .bind(user.id)
    .first<HistoryKeyRow>();

  if (!row) {
    return jsonResponse({ success: true, exists: false }, 200);
  }

  return jsonResponse(
    {
      success: true,
      exists: true,
      key_version: Number(row.key_version || 1),
      wrapped_key_b64: row.wrapped_key_b64,
      iv_b64: row.iv_b64,
      kdf_salt_b64: row.kdf_salt_b64,
      kdf_iterations: Number(row.kdf_iterations || 310000),
      updated_at: row.updated_at,
    },
    200,
  );
}

const HISTORY_KEY_REPLACE_WINDOW_SEC = 900;

export async function handleSaveHistoryKey(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);

  const allowed = await consumeRateLimitAtomic(env, `e2ee:hkey:save:u:${user.id}`, 20, 60);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<{
    wrapped_key_b64?: unknown;
    iv_b64?: unknown;
    kdf_salt_b64?: unknown;
    kdf_iterations?: unknown;
    expected_version?: unknown;
    mode?: unknown;
  }>(request, 4096);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);

  const body = parsed.data || {};
  const wrappedKeyB64 = typeof body.wrapped_key_b64 === 'string' ? body.wrapped_key_b64.trim() : '';
  const ivB64 = typeof body.iv_b64 === 'string' ? body.iv_b64.trim() : '';
  const kdfSaltB64 = typeof body.kdf_salt_b64 === 'string' ? body.kdf_salt_b64.trim() : '';
  const kdfIterations = Number(body.kdf_iterations ?? 310000);
  const expectedVersion = Number(body.expected_version ?? 0);
  const mode = typeof body.mode === 'string' ? body.mode.trim() : 'create';

  if (
    !isValidWrappedKeyB64(wrappedKeyB64) ||
    !isValidIvB64(ivB64) ||
    !isValidSaltB64(kdfSaltB64) ||
    !Number.isInteger(kdfIterations) ||
    kdfIterations < MIN_KDF_ITERATIONS ||
    kdfIterations > MAX_KDF_ITERATIONS ||
    !Number.isInteger(expectedVersion) ||
    expectedVersion < 0 ||
    expectedVersion > 100
  ) {
    return jsonError(t.common.networkError, 400);
  }

  const existing = await env.DB.prepare(
    `SELECT user_id, wrapped_key_b64, iv_b64, kdf_salt_b64, kdf_iterations, key_version, updated_at
     FROM e2ee_history_keys
     WHERE user_id = ?`,
  )
    .bind(user.id)
    .first<HistoryKeyRow>();

  if (!existing) {
    if (expectedVersion !== 0) {
      return jsonError(t.common.networkError, 409, 'HISTORY_KEY_VERSION_CONFLICT');
    }
    await env.DB.prepare(
      `INSERT INTO e2ee_history_keys (user_id, wrapped_key_b64, iv_b64, kdf_salt_b64, kdf_iterations, key_version, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, datetime('now'))`,
    )
      .bind(user.id, wrappedKeyB64, ivB64, kdfSaltB64, kdfIterations)
      .run();
    return jsonResponse({ success: true, key_version: 1 }, 200);
  }

  const currentVersion = Number(existing.key_version || 1);
  if (expectedVersion !== currentVersion) {
    return jsonError(t.common.networkError, 409, 'HISTORY_KEY_EXISTS', {
      key_version: currentVersion,
      wrapped_key_b64: existing.wrapped_key_b64,
      iv_b64: existing.iv_b64,
      kdf_salt_b64: existing.kdf_salt_b64,
      kdf_iterations: Number(existing.kdf_iterations || 310000),
    });
  }

  const sessionAge = await getSessionAgeSeconds(env, request, Number(user.id));
  if (sessionAge === null || sessionAge > HISTORY_KEY_REPLACE_WINDOW_SEC) {
    return jsonError(t.common.authRequired, 403, 'FRESH_SESSION_REQUIRED');
  }

  const nextVersion = mode === 'rotate' ? Math.min(100, currentVersion + 1) : currentVersion;
  await env.DB.prepare(
    `UPDATE e2ee_history_keys
     SET wrapped_key_b64 = ?,
         iv_b64 = ?,
         kdf_salt_b64 = ?,
         kdf_iterations = ?,
         key_version = ?,
         updated_at = datetime('now')
     WHERE user_id = ? AND key_version = ?`,
  )
    .bind(wrappedKeyB64, ivB64, kdfSaltB64, kdfIterations, nextVersion, user.id, currentVersion)
    .run();

  return jsonResponse({ success: true, key_version: nextVersion }, 200);
}

export async function handleUpsertHistoryCopies(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);

  const allowed = await consumeRateLimitAtomic(env, `dm:hcopy:u:${user.id}`, 60, 60);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<{ copies?: unknown }>(request, 512 * 1024);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);

  const rawCopies = parsed.data?.copies;
  if (!Array.isArray(rawCopies) || rawCopies.length === 0 || rawCopies.length > MAX_HISTORY_BATCH_SIZE) {
    return jsonError(t.common.networkError, 400);
  }

  const validItems: Array<{ message_id: number; copy: MessageHistoryCopy }> = [];
  for (const raw of rawCopies) {
    if (!raw || typeof raw !== 'object') return jsonError(t.common.networkError, 400);
    const rec = raw as Record<string, unknown>;
    const msgId = parsePositiveId(rec.message_id);
    const copy = validateInlineHistoryCopy(rec);
    if (!msgId || !copy) return jsonError(t.common.networkError, 400);
    validItems.push({ message_id: msgId, copy });
  }

  const uniqueMsgIds = Array.from(new Set(validItems.map((v) => v.message_id)));
  const placeholders = uniqueMsgIds.map(() => '?').join(', ');
  const ownedRes = await env.DB.prepare(
    `SELECT m.id, m.conversation_id, m.edit_version,
            c.user1_id, c.user2_id,
            m.deleted_for_user1, m.deleted_for_user2,
            c.user1_cleared_before_id, c.user2_cleared_before_id
     FROM messages m
     JOIN conversations c ON c.id = m.conversation_id
     WHERE m.id IN (${placeholders})
       AND m.deleted_at IS NULL
       AND (c.user1_id = ? OR c.user2_id = ?)`,
  )
    .bind(...uniqueMsgIds, user.id, user.id)
    .all<{
      id: number;
      conversation_id: number;
      edit_version: number;
      user1_id: number;
      user2_id: number;
      deleted_for_user1: number;
      deleted_for_user2: number;
      user1_cleared_before_id: number;
      user2_cleared_before_id: number;
    }>();

  const allowedByMsgId = new Map<number, { conversation_id: number; edit_version: number }>();
  for (const r of ownedRes.results || []) {
    const isU1 = Number(r.user1_id) === Number(user.id);
    const hidden = isU1
      ? (Number(r.deleted_for_user1) === 1 || Number(r.id) <= Number(r.user1_cleared_before_id || 0))
      : (Number(r.deleted_for_user2) === 1 || Number(r.id) <= Number(r.user2_cleared_before_id || 0));
    if (!hidden) {
      allowedByMsgId.set(Number(r.id), {
        conversation_id: Number(r.conversation_id),
        edit_version: Number(r.edit_version || 0),
      });
    }
  }

  if (allowedByMsgId.size === 0) {
    return jsonError(t.common.authRequired, 403, 'MESSAGES_GONE');
  }

  let saved = 0;
  let skipped = 0;
  const queries = [];
  for (const item of validItems) {
    const meta = allowedByMsgId.get(item.message_id);
    if (!meta) {
      skipped++;
      continue;
    }
    if (item.copy.edit_version !== meta.edit_version) {
      skipped++;
      continue;
    }
    queries.push(
      env.DB.prepare(
        `INSERT INTO message_history_copies (message_id, user_id, conversation_id, key_version, edit_version, iv_b64, ciphertext_b64, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT (message_id, user_id) DO UPDATE SET
           key_version = EXCLUDED.key_version,
           edit_version = EXCLUDED.edit_version,
           iv_b64 = EXCLUDED.iv_b64,
           ciphertext_b64 = EXCLUDED.ciphertext_b64,
           updated_at = datetime('now')
         WHERE EXCLUDED.edit_version >= message_history_copies.edit_version`,
      ).bind(
        item.message_id,
        user.id,
        meta.conversation_id,
        item.copy.key_version,
        item.copy.edit_version,
        item.copy.iv_b64,
        item.copy.ciphertext_b64,
      ),
    );
    saved++;
  }

  if (queries.length > 0) {
    await (env.DB as { batch(q: unknown[]): Promise<unknown> }).batch(queries);
  }

  return jsonResponse({ success: true, saved, skipped }, 200);
}
