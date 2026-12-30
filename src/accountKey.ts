import { Env } from './types';
import { getUserFromRequest, PasswordConfigError, verifyPassword } from './auth';
import {
  batchRowCount,
  buildDeviceListCanonicalMsg,
  deviceListsEqual,
  execDbBatch,
  getSessionOlderThanDeviceRemoval,
  isUniqueConstraintError,
  isValidSignature,
  isValidSpkiEcdsaPub,
  jsonError,
  jsonResponse,
  MAX_DEVICES_PER_USER,
  normalizeDeviceListEntries,
  SignedDeviceListEntry,
  verifyEcdsaP256,
} from './e2ee';
import { detectLanguage, getTranslations } from './languages';
import { emitUserEvent } from './realtime';
import { consumeRateLimitAtomic, parsePositiveId, readJsonWithLimit } from './security';

const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const BOX_PUB_LEN = 88;

interface AccountKeyRow {
  sign_pub: string;
  box_pub: string;
  wrapped_priv_b64: string;
  iv_b64: string;
  key_version: number;
  signer_device_id: number;
  signer_identity_key_pub: string;
  ecdsa_signature: string;
  signal_signature: string;
  list_version: number;
  list_signature: string;
}

export function buildAccountKeyCertMsg(
  userId: number,
  signPub: string,
  boxPub: string,
  signerDeviceId: number,
): string {
  return `pg-acct-cert-v1|${userId}|${signPub}|${boxPub}|${signerDeviceId}`;
}

async function loadAccountKeyRow(env: Env, userId: number): Promise<AccountKeyRow | null> {
  return env.DB.prepare(
    `SELECT sign_pub, box_pub, wrapped_priv_b64, iv_b64, key_version, signer_device_id, signer_identity_key_pub,
            ecdsa_signature, signal_signature, list_version, list_signature
     FROM e2ee_account_keys
     WHERE user_id = ?`,
  )
    .bind(userId)
    .first<AccountKeyRow>();
}

export async function getPublicAccountKey(env: Env, userId: number): Promise<Record<string, unknown> | null> {
  try {
    const row = await loadAccountKeyRow(env, userId);
    if (!row) return null;
    return {
      sign_pub: row.sign_pub,
      box_pub: row.box_pub,
      signer_device_id: Number(row.signer_device_id),
      signer_identity_key_pub: row.signer_identity_key_pub,
      signal_signature: row.signal_signature,
      list_version: Number(row.list_version || 0),
      list_signature: row.list_signature || '',
    };
  } catch (err) {
    console.error('[e2ee:account-key] lookup failed', err instanceof Error ? err.name : 'error');
    return null;
  }
}

async function getApprovedEntries(env: Env, userId: number): Promise<SignedDeviceListEntry[]> {
  const rows = await env.DB.prepare(
    `SELECT device_id, identity_key_pub, signing_key_pub
     FROM e2ee_devices WHERE user_id = ? AND approval_status = 'approved'
     ORDER BY device_id ASC`,
  )
    .bind(userId)
    .all<{ device_id: number; identity_key_pub: string; signing_key_pub: string }>();
  return (rows.results || []).map((r) => ({
    device_id: Number(r.device_id),
    identity_key_pub: r.identity_key_pub,
    signing_key_pub: r.signing_key_pub || '',
  }));
}

export async function handleGetAccountKey(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  const allowed = await consumeRateLimitAtomic(env, `e2ee:akey:get:u:${user.id}`, 60, 60);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const [row, approved] = await Promise.all([loadAccountKeyRow(env, user.id), getApprovedEntries(env, user.id)]);
  if (!row) return jsonResponse({ success: true, account_key: null }, 200);
  const signerId = Number(row.signer_device_id);
  return jsonResponse(
    {
      success: true,
      account_key: {
        sign_pub: row.sign_pub,
        box_pub: row.box_pub,
        wrapped_priv_b64: row.wrapped_priv_b64,
        iv_b64: row.iv_b64,
        key_version: Number(row.key_version || 1),
        signer_device_id: signerId,
        signer_active: approved.some(
          (d) => d.device_id === signerId && d.identity_key_pub === row.signer_identity_key_pub,
        ),
        list_version: Number(row.list_version || 0),
        list_signature: row.list_signature || '',
      },
    },
    200,
  );
}

export async function handleSaveAccountKey(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  const allowed = await consumeRateLimitAtomic(env, `e2ee:akey:save:u:${user.id}`, 20, 600);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<Record<string, unknown>>(request, 8192);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const body = parsed.data || {};
  const str = (key: string): string => (typeof body[key] === 'string' ? (body[key] as string).trim() : '');
  const signerDeviceId = parsePositiveId(body.signer_device_id);
  const signPub = str('sign_pub');
  const boxPub = str('box_pub');
  const wrapped = str('wrapped_priv_b64');
  const iv = str('iv_b64');
  const keyVersion = Number(body.key_version ?? 1);
  const ecdsaSig = str('ecdsa_signature');
  const signalSig = str('signal_signature');
  if (
    !signerDeviceId ||
    !isValidSpkiEcdsaPub(signPub) ||
    boxPub.length !== BOX_PUB_LEN ||
    !BASE64_RE.test(boxPub) ||
    wrapped.length < 64 ||
    wrapped.length > 4096 ||
    !BASE64_RE.test(wrapped) ||
    iv.length !== 16 ||
    !BASE64_RE.test(iv) ||
    !Number.isInteger(keyVersion) ||
    keyVersion < 1 ||
    keyVersion > 100 ||
    !isValidSignature(ecdsaSig) ||
    !isValidSignature(signalSig)
  ) {
    return jsonError(t.common.networkError, 400, 'INVALID_PAYLOAD');
  }

  const signer = (
    await env.DB.prepare(
      `SELECT identity_key_pub, signing_key_pub
       FROM e2ee_devices WHERE user_id = ? AND device_id = ? AND approval_status = 'approved'`,
    )
      .bind(user.id, signerDeviceId)
      .first<{ identity_key_pub: string; signing_key_pub: string }>()
  );
  if (!signer || !signer.signing_key_pub) return jsonError(t.common.networkError, 403, 'SIGNER_NOT_TRUSTED');
  const certMsg = buildAccountKeyCertMsg(user.id, signPub, boxPub, signerDeviceId);
  if (!(await verifyEcdsaP256(signer.signing_key_pub, certMsg, ecdsaSig))) {
    return jsonError(t.common.networkError, 403, 'INVALID_SIGNATURE');
  }

  const saved = await env.DB.prepare(
    `INSERT INTO e2ee_account_keys (
       user_id, sign_pub, box_pub, wrapped_priv_b64, iv_b64, key_version,
       signer_device_id, signer_identity_key_pub, ecdsa_signature, signal_signature, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT (user_id) DO UPDATE SET
       signer_device_id = EXCLUDED.signer_device_id,
       signer_identity_key_pub = EXCLUDED.signer_identity_key_pub,
       ecdsa_signature = EXCLUDED.ecdsa_signature,
       signal_signature = EXCLUDED.signal_signature,
       updated_at = datetime('now')
     WHERE e2ee_account_keys.sign_pub = EXCLUDED.sign_pub AND e2ee_account_keys.box_pub = EXCLUDED.box_pub`,
  )
    .bind(
      user.id,
      signPub,
      boxPub,
      wrapped,
      iv,
      keyVersion,
      signerDeviceId,
      signer.identity_key_pub,
      ecdsaSig,
      signalSig,
    )
    .run();
  if (Number(saved?.meta?.changes || 0) !== 1) {
    return jsonError(t.common.networkError, 409, 'ACCOUNT_KEY_EXISTS');
  }
  return jsonResponse({ success: true }, 200);
}

export async function handleSignAccountDeviceList(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  const allowed = await consumeRateLimitAtomic(env, `e2ee:akey:list:u:${user.id}`, 30, 600);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<{ list_version?: unknown; list_signature?: unknown }>(request, 2048);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const listVersion = Number(parsed.data?.list_version);
  const signature = typeof parsed.data?.list_signature === 'string' ? parsed.data.list_signature.trim() : '';
  if (!Number.isInteger(listVersion) || listVersion <= 0 || !isValidSignature(signature)) {
    return jsonError(t.common.networkError, 400, 'INVALID_PAYLOAD');
  }

  const [row, list] = await Promise.all([
    loadAccountKeyRow(env, user.id),
    env.DB.prepare('SELECT list_version, device_list_json, is_recovery_reset FROM e2ee_device_lists WHERE user_id = ?')
      .bind(user.id)
      .first<{ list_version: number; device_list_json: string; is_recovery_reset: number }>(),
  ]);
  if (!row || !list) return jsonError(t.common.networkError, 404, 'ACCOUNT_KEY_MISSING');
  if (Number(list.list_version) !== listVersion) {
    return jsonError(t.common.networkError, 409, 'LIST_VERSION_CONFLICT');
  }
  let devices: SignedDeviceListEntry[] | null = null;
  try {
    devices = normalizeDeviceListEntries(JSON.parse(list.device_list_json));
  } catch {}
  if (!devices) return jsonError(t.common.networkError, 409, 'LIST_INVALID');
  const msg = buildDeviceListCanonicalMsg(user.id, listVersion, Number(list.is_recovery_reset) === 1, devices);
  if (!(await verifyEcdsaP256(row.sign_pub, msg, signature))) {
    return jsonError(t.common.networkError, 403, 'INVALID_SIGNATURE');
  }
  await env.DB.prepare(
    `UPDATE e2ee_account_keys
     SET list_version = ?, list_signature = ?, updated_at = datetime('now')
     WHERE user_id = ? AND sign_pub = ? AND list_version <= ?`,
  )
    .bind(listVersion, signature, user.id, row.sign_pub, listVersion)
    .run();
  return jsonResponse({ success: true, list_version: listVersion }, 200);
}

export async function handleJoinWithAccountKey(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  const allowed = await consumeRateLimitAtomic(env, `e2ee:akey:join:u:${user.id}`, 20, 600);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<{
    device_id?: unknown;
    account_signature?: unknown;
    device_list?: {
      list_version?: unknown;
      devices?: unknown;
      ecdsa_signature?: unknown;
      signal_signature?: unknown;
    };
  }>(request, 16384);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const body = parsed.data;
  const deviceId = parsePositiveId(body?.device_id);
  const accountSig = typeof body?.account_signature === 'string' ? body.account_signature.trim() : '';
  const listVersion = Number(body?.device_list?.list_version);
  const ecdsaSig = typeof body?.device_list?.ecdsa_signature === 'string' ? body.device_list.ecdsa_signature.trim() : '';
  const signalSig =
    typeof body?.device_list?.signal_signature === 'string' ? body.device_list.signal_signature.trim() : '';
  const incoming = normalizeDeviceListEntries(body?.device_list?.devices);
  if (
    !deviceId ||
    !isValidSignature(accountSig) ||
    !Number.isInteger(listVersion) ||
    listVersion <= 1 ||
    !isValidSignature(ecdsaSig) ||
    !isValidSignature(signalSig) ||
    !incoming
  ) {
    return jsonError(t.common.networkError, 400, 'INVALID_PAYLOAD');
  }

  const [target, approved, listRow, accountKey] = await Promise.all([
    env.DB.prepare(
      `SELECT identity_key_pub, signing_key_pub, approval_status
       FROM e2ee_devices WHERE user_id = ? AND device_id = ?`,
    )
      .bind(user.id, deviceId)
      .first<{ identity_key_pub: string; signing_key_pub: string; approval_status: string }>(),
    getApprovedEntries(env, user.id),
    env.DB.prepare('SELECT list_version FROM e2ee_device_lists WHERE user_id = ?')
      .bind(user.id)
      .first<{ list_version: number }>(),
    loadAccountKeyRow(env, user.id),
  ]);
  if (!accountKey) return jsonError(t.common.networkError, 404, 'ACCOUNT_KEY_MISSING');
  if (!target || target.approval_status !== 'pending' || !isValidSpkiEcdsaPub(target.signing_key_pub || '')) {
    return jsonError(t.common.networkError, 409, 'TARGET_CHANGED');
  }
  if (approved.length >= MAX_DEVICES_PER_USER) {
    return jsonError(t.security.deviceErrLimit(MAX_DEVICES_PER_USER), 409, 'MAX_DEVICES_REACHED');
  }
  if ((await getSessionOlderThanDeviceRemoval(env, request, user.id)) !== null) {
    return jsonError(t.common.networkError, 403, 'PASSWORD_REQUIRED');
  }
  const currentVersion = Number(listRow?.list_version || 0);
  if (currentVersion < 1 || listVersion !== currentVersion + 1) {
    return jsonError(t.common.networkError, 409, 'LIST_VERSION_CONFLICT');
  }
  const expected: SignedDeviceListEntry[] = [
    ...approved,
    { device_id: deviceId, identity_key_pub: target.identity_key_pub, signing_key_pub: target.signing_key_pub },
  ];
  if (!deviceListsEqual(incoming, expected)) {
    return jsonError(t.common.networkError, 400, 'DEVICE_LIST_MISMATCH');
  }
  const msg = buildDeviceListCanonicalMsg(user.id, listVersion, false, expected);
  const [accountOk, deviceOk] = await Promise.all([
    verifyEcdsaP256(accountKey.sign_pub, msg, accountSig),
    verifyEcdsaP256(target.signing_key_pub, msg, ecdsaSig),
  ]);
  if (!accountOk || !deviceOk) return jsonError(t.common.networkError, 403, 'INVALID_SIGNATURE');

  const sortedJson = JSON.stringify([...expected].sort((a, b) => a.device_id - b.device_id));
  let results: unknown[];
  try {
    results = await execDbBatch(env, [
      env.DB.prepare(
        `UPDATE e2ee_device_lists
         SET list_version = ?, signer_device_id = ?, device_list_json = ?, ecdsa_signature = ?,
             signal_signature = ?, is_recovery_reset = 0, updated_at = datetime('now')
         WHERE user_id = ? AND list_version = ?
           AND EXISTS (
             SELECT 1 FROM e2ee_devices
             WHERE user_id = ? AND device_id = ? AND approval_status = 'pending' AND identity_key_pub = ?
           )
           AND EXISTS (SELECT 1 FROM e2ee_account_keys WHERE user_id = ? AND sign_pub = ?)
         RETURNING list_version`,
      ).bind(
        listVersion,
        deviceId,
        sortedJson,
        ecdsaSig,
        signalSig,
        user.id,
        currentVersion,
        user.id,
        deviceId,
        target.identity_key_pub,
        user.id,
        accountKey.sign_pub,
      ),
      env.DB.prepare(
        `UPDATE e2ee_devices
         SET approval_status = 'approved', trust_origin = 'account_key', approved_by_device_id = NULL,
             approved_at = datetime('now'), updated_at = datetime('now')
         WHERE user_id = ? AND device_id = ? AND approval_status = 'pending' AND identity_key_pub = ?
           AND EXISTS (
             SELECT 1 FROM e2ee_device_lists WHERE user_id = ? AND list_version = ? AND ecdsa_signature = ?
           )
         RETURNING device_id`,
      ).bind(user.id, deviceId, target.identity_key_pub, user.id, listVersion, ecdsaSig),
      env.DB.prepare(
        `UPDATE e2ee_account_keys
         SET list_version = ?, list_signature = ?, updated_at = datetime('now')
         WHERE user_id = ? AND sign_pub = ?
           AND EXISTS (
             SELECT 1 FROM e2ee_device_lists WHERE user_id = ? AND list_version = ? AND ecdsa_signature = ?
           )
         RETURNING list_version`,
      ).bind(listVersion, accountSig, user.id, accountKey.sign_pub, user.id, listVersion, ecdsaSig),
    ]);
  } catch (err) {
    if (isUniqueConstraintError(err)) return jsonError(t.common.networkError, 409, 'LIST_VERSION_CONFLICT');
    throw err;
  }
  if (results.some((r) => batchRowCount(r) !== 1)) {
    return jsonError(t.common.networkError, 409, 'APPROVAL_CONFLICT');
  }

  try {
    await emitUserEvent(env, user.id, {
      type: 'e2ee.device_approved',
      device_id: deviceId,
      approved_by_device_id: 0,
      by_account: true,
      list_version: listVersion,
    });
  } catch {}
  return jsonResponse({ success: true, device_id: deviceId, list_version: listVersion }, 200);
}

export async function handleVerifyAccountPassword(request: Request, env: Env): Promise<Response> {
  const t = getTranslations(detectLanguage(request));
  const user = await getUserFromRequest(env, request);
  if (!user) return jsonError(t.common.authRequired, 401);
  const allowed = await consumeRateLimitAtomic(env, `e2ee:akey:pw:u:${user.id}`, 5, 900);
  if (!allowed) return jsonError(t.messages.errRateLimit, 429);

  const parsed = await readJsonWithLimit<{ password?: unknown }>(request, 2048);
  if (!parsed.ok) return jsonError(t.common.networkError, parsed.status);
  const password = typeof parsed.data?.password === 'string' ? parsed.data.password : '';
  const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ?')
    .bind(user.id)
    .first<{ password_hash: string }>();
  let valid = false;
  if (row && password && password.length <= 256) {
    try {
      valid = await verifyPassword(password, row.password_hash, env);
    } catch (err) {
      if (err instanceof PasswordConfigError) {
        console.error('[e2ee:account-key] PASSWORD_PEPPER is not configured');
        return jsonError(t.auth.errServerConfig, 500, 'SERVER_CONFIG_ERROR');
      }
      throw err;
    }
  }
  if (!valid) return jsonError(t.auth.errCurrentPasswordWrong, 403, 'INVALID_PASSWORD');
  const staleSession = await getSessionOlderThanDeviceRemoval(env, request, user.id);
  if (staleSession) {
    await env.DB.prepare('UPDATE sessions SET created_at = ? WHERE token_hash = ? AND user_id = ?')
      .bind(new Date().toISOString(), staleSession, user.id)
      .run();
  }
  return jsonResponse({ success: true }, 200);
}
