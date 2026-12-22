import assert from 'node:assert/strict';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const pgSchema = fs.readFileSync(path.join(root, 'src/db/schema.postgres.sql'), 'utf8');
const sqliteSchema = fs.readFileSync(path.join(root, 'src/db/schema.sql'), 'utf8');
const migrationSql = fs.readFileSync(path.join(root, 'src/db/migrations/2026-11-29_cloud_history_sync.sql'), 'utf8');

for (const sqlText of [pgSchema, sqliteSchema, migrationSql]) {
  assert.ok(sqlText.includes('CREATE TABLE IF NOT EXISTS e2ee_history_keys'), 'Missing e2ee_history_keys table');
  assert.ok(sqlText.includes('CREATE TABLE IF NOT EXISTS message_history_copies'), 'Missing message_history_copies table');
  assert.ok(sqlText.includes('idx_msg_history_copies_user_conv'), 'Missing history copies index');
}
assert.ok(!/\bDROP\s+TABLE\b|\bTRUNCATE\b/i.test(migrationSql), 'Migration must be non-destructive');
console.log('1. Schema & non-destructive migration parity PASSED');

const workerMod = await import(new URL('../dist/_worker.js', import.meta.url).href);
const worker = workerMod.default;

if (typeof crypto.subtle.timingSafeEqual !== 'function') {
  crypto.subtle.timingSafeEqual = (a, b) => {
    const ua = a instanceof Uint8Array ? a : new Uint8Array(a);
    const ub = b instanceof Uint8Array ? b : new Uint8Array(b);
    return ua.byteLength === ub.byteLength && nodeCrypto.timingSafeEqual(ua, ub);
  };
}

const browserBundleCode = fs.readFileSync(path.join(root, 'dist/e2ee.js'), 'utf8');
const runBrowserBundle = new Function(
  'window',
  'self',
  'process',
  '__dirname',
  '__filename',
  'module',
  'exports',
  'require',
  browserBundleCode,
);
const fakeWindow = {
  crypto: globalThis.crypto,
  TextEncoder: globalThis.TextEncoder,
  TextDecoder: globalThis.TextDecoder,
  atob: globalThis.atob,
  btoa: globalThis.btoa,
  Blob: globalThis.Blob,
  URL: globalThis.URL,
  CompressionStream: globalThis.CompressionStream,
  DecompressionStream: globalThis.DecompressionStream,
  Response: globalThis.Response,
  ReadableStream: globalThis.ReadableStream,
  console: globalThis.console,
  setTimeout: globalThis.setTimeout,
  clearTimeout: globalThis.clearTimeout,
  fetch: globalThis.fetch,
};
fakeWindow.window = fakeWindow;
fakeWindow.self = fakeWindow;
runBrowserBundle(fakeWindow, fakeWindow, undefined, undefined, undefined, undefined, undefined, undefined);
const { E2eeClient } = fakeWindow.PhotogramE2EE || globalThis.PhotogramE2EE;

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON;');
sqlite.exec(sqliteSchema);

const r2Store = new Map();
function makeSqliteAdapter(db) {
  return {
    prepare(rawSql) {
      return {
        sql: rawSql,
        params: [],
        bind(...p) { this.params = p; return this; },
        async first() {
          const row = db.prepare(rawSql).get(...this.params);
          return row === undefined ? null : { ...row };
        },
        async all() {
          return { results: db.prepare(rawSql).all(...this.params).map((r) => ({ ...r })) };
        },
        async run() {
          const info = db.prepare(rawSql).run(...this.params);
          return { meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) } };
        },
      };
    },
    async batch(queries) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const out = [];
        for (const q of queries) {
          const stmt = db.prepare(q.sql);
          if (/\bRETURNING\b/i.test(q.sql)) out.push(stmt.all(...(q.params || [])).map((r) => ({ ...r })));
          else {
            const info = stmt.run(...(q.params || []));
            out.push({ meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) } });
          }
        }
        db.exec('COMMIT');
        return out;
      } catch (err) {
        try { db.exec('ROLLBACK'); } catch {}
        throw err;
      }
    },
  };
}

const env = {
  DB: makeSqliteAdapter(sqlite),
  PASSWORD_PEPPER: 'unit-test-pepper-value',
  STORAGE: {
    async put(key, val, opts) {
      const buf = val instanceof Uint8Array ? new Uint8Array(val) : new Uint8Array(await new Response(val).arrayBuffer());
      r2Store.set(key, { buf, contentType: opts?.httpMetadata?.contentType || 'application/octet-stream' });
    },
    async get(key) {
      const item = r2Store.get(key);
      if (!item) return null;
      return {
        body: item.buf,
        size: item.buf.byteLength,
        httpMetadata: { contentType: item.contentType },
        writeHttpMetadata(h) { h.set('Content-Type', item.contentType); },
        async arrayBuffer() { return item.buf.buffer.slice(item.buf.byteOffset, item.buf.byteOffset + item.buf.byteLength); },
      };
    },
    async delete(key) { r2Store.delete(key); },
  },
  REALTIME_HUB: {
    idFromName(n) { return n; },
    get() { return { async fetch() { return new Response(JSON.stringify({ ok: true, online: true }), { status: 200 }); } }; },
  },
};

const ORIGIN = 'https://photogram.test';

function makeMemBackend() {
  const stores = new Map();
  const ensure = (s) => {
    if (!stores.has(s)) stores.set(s, new Map());
    return stores.get(s);
  };
  return {
    async get(s, k) { return ensure(s).get(k); },
    async getMany(s, keys) {
      const m = new Map();
      const st = ensure(s);
      for (const k of keys) if (st.has(k)) m.set(k, st.get(k));
      return m;
    },
    async getAllEntries(s) { return Array.from(ensure(s).entries()); },
    async put(s, k, v) { ensure(s).set(k, v); },
    async del(s, k) { ensure(s).delete(k); },
    async close() {},
  };
}

async function apiCall(cookie, urlPath, init = {}) {
  const headers = new Headers(init.headers || {});
  if (cookie) headers.set('Cookie', cookie);
  const method = (init.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    if (!headers.has('Origin')) headers.set('Origin', ORIGIN);
    if (!headers.has('Sec-Fetch-Site')) headers.set('Sec-Fetch-Site', 'same-origin');
  }
  const req = new Request(`${ORIGIN}${urlPath}`, { ...init, method, headers });
  return worker.fetch(req, env);
}

function makeClient(userId, cookie, backend = makeMemBackend()) {
  const fetchImpl = (input, init = {}) => apiCall(cookie, input, init);
  return new E2eeClient(userId, backend, fetchImpl);
}

async function registerUser(username, password) {
  const fd = new FormData();
  fd.set('username', username);
  fd.set('display_name', username);
  fd.set('password', password);
  fd.set('terms', '1');
  const res = await apiCall('', '/api/auth/register', { method: 'POST', body: fd });
  assert.strictEqual(res.status, 201);
  const data = await res.json();
  assert.ok(Number(data.user_id) > 0, 'Register must return user_id');
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('session=')).split(';')[0];
  return { id: Number(data.user_id), cookie, username, password };
}

const alice = await registerUser('alice_h', 'AlicePass123!');
const bob = await registerUser('bob_h', 'BobPass123!');
const charlie = await registerUser('charlie_h', 'CharliePass123!');

const aliceDev1 = makeClient(alice.id, alice.cookie);
const bobDev1 = makeClient(bob.id, bob.cookie);
await aliceDev1.ensureInitialized();
await bobDev1.ensureInitialized();

const hkA = await aliceDev1.ensureHistoryKeyWithPassword(alice.password);
assert.strictEqual(hkA.ok, true);
assert.strictEqual(hkA.created, true);
const hkB = await bobDev1.ensureHistoryKeyWithPassword(bob.password);
assert.strictEqual(hkB.ok, true);
assert.strictEqual(hkB.created, true);

const startRes = await apiCall(alice.cookie, '/api/messages/start', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ user_id: bob.id }),
});
const convId = Number((await startRes.json()).conversation_id);
assert.ok(convId > 0);

async function sendE2ee(senderClient, senderUser, recipientId, opts) {
  const enc = await senderClient.encryptMessage({ partnerUserId: recipientId, ...opts });
  let res;
  if (enc.encryptedBytes) {
    const fd = new FormData();
    fd.set('conversation_id', String(convId));
    fd.set('sender_device_id', String(enc.senderDeviceId));
    fd.set('envelopes', JSON.stringify(enc.envelopes));
    fd.set('encrypted_media', new Blob([enc.encryptedBytes], { type: 'application/octet-stream' }), 'media.enc');
    res = await apiCall(senderUser.cookie, '/api/messages/send', { method: 'POST', body: fd });
  } else {
    res = await apiCall(senderUser.cookie, '/api/messages/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation_id: convId,
        sender_device_id: enc.senderDeviceId,
        envelopes: enc.envelopes,
      }),
    });
  }
  assert.strictEqual(res.status, 201);
  const data = await res.json();
  await senderClient.cacheSentMessage(Number(data.message.id), enc.payload, 0);
  await senderClient.flushHistoryCopyUploads();
  return Number(data.message.id);
}

const secretMsg1 = 'SECRET_ALPHA_TEXT_1';
const secretMsg2 = 'SECRET_BETA_FROM_BOB_2';
const secretMsg3Orig = 'SECRET_GAMMA_BEFORE_EDIT';
const secretMsg3Edited = 'SECRET_GAMMA_AFTER_EDIT_V1';
const secretPhotoBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
const secretVoiceBytes = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 11, 12, 13, 14, 15, 16, 17, 18]);

const msg1Id = await sendE2ee(aliceDev1, alice, bob.id, { text: secretMsg1 });
const msg2Id = await sendE2ee(bobDev1, bob, alice.id, { text: secretMsg2 });
const msg3Id = await sendE2ee(aliceDev1, alice, bob.id, { text: secretMsg3Orig });
const msg4PhotoId = await sendE2ee(aliceDev1, alice, bob.id, {
  text: 'PHOTO_CAPTION_SECRET',
  fileBytes: secretPhotoBytes.buffer,
  fileMime: 'image/png',
  mediaKind: 'image',
});
const msg5VoiceId = await sendE2ee(bobDev1, bob, alice.id, {
  text: '',
  fileBytes: secretVoiceBytes.buffer,
  fileMime: 'audio/webm',
  mediaKind: 'voice',
  voiceDurationMs: 4200,
  voiceWaveform: [10, 40, 80, 30],
});
const msg6DelId = await sendE2ee(aliceDev1, alice, bob.id, { text: 'TO_BE_DELETED_SECRET' });

const encEdit3 = await aliceDev1.encryptMessage({ partnerUserId: bob.id, text: secretMsg3Edited, editOf: msg3Id });
const editRes = await apiCall(alice.cookie, '/api/messages/edit', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message_id: msg3Id,
    sender_device_id: encEdit3.senderDeviceId,
    envelopes: encEdit3.envelopes,
  }),
});
assert.strictEqual(editRes.status, 200);
const editData = await editRes.json();
assert.strictEqual(Number(editData.edit_version), 1);
await aliceDev1.cacheSentMessage(msg3Id, encEdit3.payload, 1);
await aliceDev1.flushHistoryCopyUploads();

const aliceListDev1 = await (await apiCall(alice.cookie, `/api/messages/list?conversation_id=${convId}`)).json();
for (const m of aliceListDev1.messages) {
  const r = await aliceDev1.decryptMessage(m);
  assert.strictEqual(r.ok, true, `Alice dev1 must decrypt msg ${m.id}`);
}
await aliceDev1.flushHistoryCopyUploads();

const bobListDev1 = await (await apiCall(bob.cookie, `/api/messages/list?conversation_id=${convId}`)).json();
for (const m of bobListDev1.messages) {
  const r = await bobDev1.decryptMessage(m);
  assert.strictEqual(r.ok, true, `Bob dev1 must decrypt msg ${m.id}`);
}
await bobDev1.flushHistoryCopyUploads();

const delRes = await apiCall(alice.cookie, '/api/messages/delete', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message_id: msg6DelId, for_both: true }),
});
assert.strictEqual(delRes.status, 200);
const delCopyCount = sqlite.prepare('SELECT COUNT(*) AS cnt FROM message_history_copies WHERE message_id = ?').get(msg6DelId).cnt;
assert.strictEqual(Number(delCopyCount), 0, 'Deleted message must remove all history copies');

const aliceDev2 = makeClient(alice.id, alice.cookie);
const hkA2 = await aliceDev2.ensureHistoryKeyWithPassword(alice.password);
assert.strictEqual(hkA2.ok, true);
assert.strictEqual(hkA2.created, false);

const aliceListDev2 = await (await apiCall(alice.cookie, `/api/messages/list?conversation_id=${convId}`)).json();
assert.strictEqual(aliceListDev2.messages.length, 5);
const decAlice2 = new Map();
for (const m of aliceListDev2.messages) {
  const r = await aliceDev2.decryptMessage(m);
  assert.strictEqual(r.ok, true, `Fresh Alice Device 2 must decrypt old msg ${m.id} without NOT_FOR_THIS_DEVICE`);
  decAlice2.set(Number(m.id), r.payload);
}
assert.strictEqual(decAlice2.get(msg1Id).text, secretMsg1);
assert.strictEqual(decAlice2.get(msg2Id).text, secretMsg2);
assert.strictEqual(decAlice2.get(msg3Id).text, secretMsg3Edited);
assert.strictEqual(decAlice2.get(msg4PhotoId).text, 'PHOTO_CAPTION_SECRET');
assert.strictEqual(decAlice2.get(msg5VoiceId).media.kind, 'voice');
assert.strictEqual(decAlice2.get(msg5VoiceId).media.durationMs, 4200);

const photoMsgRow = aliceListDev2.messages.find((m) => Number(m.id) === msg4PhotoId);
const encPhotoBuf = await (await apiCall(alice.cookie, `/media/${encodeURIComponent(photoMsgRow.image_key)}`)).arrayBuffer();
const plainPhotoBytes = await aliceDev2.decryptMediaBytes(encPhotoBuf, decAlice2.get(msg4PhotoId).media);
assert.deepStrictEqual(Array.from(new Uint8Array(plainPhotoBytes)), Array.from(secretPhotoBytes));

const convListA2 = await (await apiCall(alice.cookie, '/api/messages/conversations')).json();
const convItemA2 = convListA2.conversations.find((c) => Number(c.id) === convId);
assert.ok(convItemA2.last_message_history_copy, 'Conversation list must return last_message_history_copy');
const decLastA2 = await aliceDev2.decryptMessage({
  id: convItemA2.last_message_id,
  sender_id: convItemA2.last_message_sender_id,
  sender_device_id: convItemA2.last_message_sender_device_id,
  is_encrypted: 1,
  ciphertext_envelope: convItemA2.last_message_ciphertext_envelope,
  history_copy: convItemA2.last_message_history_copy,
  edit_version: convItemA2.last_message_edit_version,
});
assert.strictEqual(decLastA2.ok, true);
assert.strictEqual(decLastA2.payload.media.kind, 'voice');

const bobDev2 = makeClient(bob.id, bob.cookie);
assert.strictEqual((await bobDev2.ensureHistoryKeyWithPassword(bob.password)).ok, true);
const bobListDev2 = await (await apiCall(bob.cookie, `/api/messages/list?conversation_id=${convId}`)).json();
for (const m of bobListDev2.messages) {
  const r = await bobDev2.decryptMessage(m);
  assert.strictEqual(r.ok, true, `Fresh Bob Device 2 must decrypt old msg ${m.id}`);
}
console.log('2. Full Telegram-style history on brand-new Device 2 (text, edits, photo, voice, sidebar, deletes) PASSED');

const legacyBackend = makeMemBackend();
const legacyClient = makeClient(alice.id, alice.cookie, legacyBackend);
await legacyClient.ensureInitialized();
sqlite.prepare('DELETE FROM message_history_copies WHERE user_id = ?').run(alice.id);
await legacyBackend.put('msgCache', String(msg1Id), { v: 1, text: secretMsg1, editVersion: 0 });
await legacyBackend.put('msgCache', String(msg2Id), { v: 1, text: secretMsg2, editVersion: 0 });
assert.strictEqual((await legacyClient.ensureHistoryKeyWithPassword(alice.password)).ok, true);
const backfill = await legacyClient.syncLocalHistoryToCloud();
assert.strictEqual(backfill.uploaded, 2, 'One-time backfill must upload existing local IndexedDB cache');
const restoredCount = sqlite.prepare('SELECT COUNT(*) AS cnt FROM message_history_copies WHERE user_id = ?').get(alice.id).cnt;
assert.strictEqual(Number(restoredCount), 2);
await aliceDev1.cacheSentMessage(msg3Id, encEdit3.payload, 1);
await aliceDev1.flushHistoryCopyUploads();
console.log('3. Legacy IndexedDB one-time cloud backfill PASSED');

const newAlicePass = 'AliceNewSuperPass456!';
const chPwBlocked = await apiCall(alice.cookie, '/api/auth/change-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    current_password: alice.password,
    new_password: newAlicePass,
    confirm_password: newAlicePass,
  }),
});
assert.strictEqual(chPwBlocked.status, 403, 'Fresh session (<1h) MUST be blocked from changing password');
const chPwBlockedBody = await chPwBlocked.json();
assert.strictEqual(chPwBlockedBody.code, 'NEW_DEVICE_COOLDOWN');
assert.ok(Number(chPwBlocked.headers.get('Retry-After')) > 0);

sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-61 minutes') WHERE user_id = ?").run(alice.id);

const chPwRes = await apiCall(alice.cookie, '/api/auth/change-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    current_password: alice.password,
    new_password: newAlicePass,
    confirm_password: newAlicePass,
  }),
});
assert.strictEqual(chPwRes.status, 200);
const newAliceCookie = chPwRes.headers.getSetCookie().find((c) => c.startsWith('session=')).split(';')[0];
const aliceRekeyClient = makeClient(alice.id, newAliceCookie, legacyBackend);
const rekeyRes = await aliceRekeyClient.rekeyHistoryKeyWithPassword(alice.password, newAlicePass);
assert.strictEqual(rekeyRes.ok, true);

const aliceDev3Wrong = makeClient(alice.id, newAliceCookie);
const badPw = await aliceDev3Wrong.ensureHistoryKeyWithPassword(alice.password);
assert.strictEqual(badPw.ok, false, 'Old password must FAIL to unwrap history key after password change');

const aliceDev3Ok = makeClient(alice.id, newAliceCookie);
const goodPw = await aliceDev3Ok.ensureHistoryKeyWithPassword(newAlicePass);
assert.strictEqual(goodPw.ok, true, 'New password must unwrap history key on clean Device 3');
const listA3 = await (await apiCall(newAliceCookie, `/api/messages/list?conversation_id=${convId}`)).json();
const m1A3 = listA3.messages.find((m) => Number(m.id) === msg1Id);
const decM1A3 = await aliceDev3Ok.decryptMessage(m1A3);
assert.strictEqual(decM1A3.ok, true);
assert.strictEqual(decM1A3.payload.text, secretMsg1);
console.log('4. Password change re-wrap (old password rejected, new password decrypts full history) PASSED');

const dbDump = [
  JSON.stringify(sqlite.prepare('SELECT * FROM messages').all()),
  JSON.stringify(sqlite.prepare('SELECT * FROM message_history_copies').all()),
  JSON.stringify(sqlite.prepare('SELECT * FROM e2ee_history_keys').all()),
].join('\n');
for (const secret of [secretMsg1, secretMsg2, secretMsg3Orig, secretMsg3Edited, 'PHOTO_CAPTION_SECRET', alice.password, newAlicePass]) {
  assert.strictEqual(dbDump.includes(secret), false, `ZERO-KNOWLEDGE BREACH: found plaintext "${secret}" in DB!`);
}

const idorRead = await apiCall(charlie.cookie, `/api/messages/list?conversation_id=${convId}`);
assert.strictEqual(idorRead.status, 403, 'IDOR: non-participant must get 403 on list');

const fakeIv = Buffer.alloc(12, 7).toString('base64');
const fakeCt = Buffer.alloc(48, 9).toString('base64');
const idorWrite = await apiCall(charlie.cookie, '/api/messages/history-copy', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    copies: [{ message_id: msg1Id, key_version: 1, edit_version: 0, iv_b64: fakeIv, ciphertext_b64: fakeCt }],
  }),
});
assert.strictEqual(idorWrite.status, 403, 'IDOR: Charlie must get 403 when poisoning Alice/Bob history copy');

const m1Row = sqlite.prepare('SELECT iv_b64, ciphertext_b64 FROM message_history_copies WHERE message_id = ? AND user_id = ?').get(msg1Id, alice.id);
const tamperedMsg2 = {
  ...listA3.messages.find((m) => Number(m.id) === msg2Id),
  ciphertext_envelope: '[]',
  history_copy: { key_version: 1, edit_version: 0, iv_b64: m1Row.iv_b64, ciphertext_b64: m1Row.ciphertext_b64 },
};
const freshTamperClient = makeClient(alice.id, newAliceCookie);
await freshTamperClient.ensureHistoryKeyWithPassword(newAlicePass);
const swapDec = await freshTamperClient.decryptMessage(tamperedMsg2);
assert.strictEqual(swapDec.ok, false, 'AAD TAMPER: swapped ciphertext between msg1 and msg2 must FAIL GCM verification');

const downgradeRes = await apiCall(newAliceCookie, '/api/messages/history-copy', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    copies: [{ message_id: msg3Id, key_version: 1, edit_version: 0, iv_b64: fakeIv, ciphertext_b64: fakeCt }],
  }),
});
assert.strictEqual(downgradeRes.status, 200);
const m3AfterDowngrade = sqlite.prepare('SELECT edit_version, ciphertext_b64 FROM message_history_copies WHERE message_id = ? AND user_id = ?').get(msg3Id, alice.id);
assert.strictEqual(Number(m3AfterDowngrade.edit_version), 1, 'Downgrade attempt must NOT overwrite newer edit_version=1');
assert.notStrictEqual(m3AfterDowngrade.ciphertext_b64, fakeCt);

const overwriteKeyRes = await apiCall(newAliceCookie, '/api/e2ee/history-key', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    wrapped_key_b64: Buffer.alloc(48, 1).toString('base64'),
    iv_b64: fakeIv,
    kdf_salt_b64: Buffer.alloc(32, 2).toString('base64'),
    kdf_iterations: 310000,
    expected_version: 0,
    mode: 'create',
  }),
});
assert.strictEqual(overwriteKeyRes.status, 409, 'Anti-overwrite: expected_version=0 on existing key must return 409');

const csrfBad = await apiCall(newAliceCookie, '/api/e2ee/history-key', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example', 'Sec-Fetch-Site': 'cross-site' },
  body: JSON.stringify({
    wrapped_key_b64: Buffer.alloc(48, 1).toString('base64'),
    iv_b64: fakeIv,
    kdf_salt_b64: Buffer.alloc(32, 2).toString('base64'),
    kdf_iterations: 310000,
    expected_version: 1,
  }),
});
assert.strictEqual(csrfBad.status, 403, 'CSRF cross-origin POST must be blocked');

const weakKdf = await apiCall(charlie.cookie, '/api/e2ee/history-key', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    wrapped_key_b64: Buffer.alloc(48, 1).toString('base64'),
    iv_b64: fakeIv,
    kdf_salt_b64: Buffer.alloc(32, 2).toString('base64'),
    kdf_iterations: 1000,
    expected_version: 0,
  }),
});
assert.strictEqual(weakKdf.status, 400, 'Weak PBKDF2 iterations < 100000 must be rejected');

const tooManyCopies = Array.from({ length: 51 }, () => ({
  message_id: msg1Id,
  key_version: 1,
  edit_version: 0,
  iv_b64: fakeIv,
  ciphertext_b64: fakeCt,
}));
const bigBatchRes = await apiCall(newAliceCookie, '/api/messages/history-copy', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ copies: tooManyCopies }),
});
assert.strictEqual(bigBatchRes.status, 400, 'Batch > 50 copies must be rejected');
console.log('5. Hacker tests (Zero-Knowledge DB, IDOR read/write, AAD swap, downgrade, 409 overwrite, CSRF, weak KDF, batch cap) PASSED');

const legacyUser = await registerUser('legacy_phone', 'LegacyPass123!');
sqlite.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)').run(bob.id, legacyUser.id);
sqlite.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)').run(legacyUser.id, bob.id);
const legacyOldPhone = makeClient(legacyUser.id, legacyUser.cookie);
await legacyOldPhone.ensureInitialized();
assert.strictEqual(await legacyOldPhone.hasHistoryKey(), false, 'Old phone starts WITHOUT accountHistoryKey');

const encOldOut1 = await legacyOldPhone.encryptMessage({ partnerUserId: bob.id, text: 'Old outgoing msg 1 from phone' });
const sendOld1 = await apiCall(legacyUser.cookie, '/api/messages/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ target_user_id: bob.id, sender_device_id: encOldOut1.senderDeviceId, envelopes: encOldOut1.envelopes }),
});
assert.strictEqual(sendOld1.status, 201);
const oldOut1Id = Number((await sendOld1.json()).message.id);
await legacyOldPhone.cacheSentMessage(oldOut1Id, encOldOut1.payload);

const encOldOut2 = await legacyOldPhone.encryptMessage({ partnerUserId: bob.id, text: 'Old outgoing msg 2 from phone' });
const sendOld2 = await apiCall(legacyUser.cookie, '/api/messages/send', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ target_user_id: bob.id, sender_device_id: encOldOut2.senderDeviceId, envelopes: encOldOut2.envelopes }),
});
assert.strictEqual(sendOld2.status, 201);
const oldOut2Body = await sendOld2.json();
const oldOut2Id = Number(oldOut2Body.message.id);
const legacyConvId = Number(oldOut2Body.conversation_id);
await legacyOldPhone.cacheSentMessage(oldOut2Id, encOldOut2.payload);

const legacyNewPc = makeClient(legacyUser.id, legacyUser.cookie);
const hkNewPc = await legacyNewPc.ensureHistoryKeyWithPassword('LegacyPass123!');
assert.strictEqual(hkNewPc.ok, true);
const newPcDevId = await legacyNewPc.ensureInitialized();
assert.strictEqual((await legacyNewPc.getDeviceStatus()).approvalStatus, 'pending');

const listBeforeAppr = await (await apiCall(legacyUser.cookie, `/api/messages/list?conversation_id=${legacyConvId}`)).json();
const m1Before = listBeforeAppr.messages.find((m) => Number(m.id) === oldOut1Id);
assert.ok(m1Before);
const decBefore = await legacyNewPc.decryptMessage(m1Before);
assert.strictEqual(decBefore.ok, false);
assert.strictEqual(decBefore.reason, 'SENT_FROM_OTHER_DEVICE');

let syncEventReceived = 0;
const unsubSync = legacyNewPc.onSyncEvent((ev) => {
  if (ev && ev.type === 'backup_restored') syncEventReceived += Number(ev.restoredMessages || 0);
});

await legacyOldPhone.approvePendingDevice(newPcDevId);
const stAfterAppr = await legacyNewPc.refreshDeviceStatus();
assert.strictEqual(stAfterAppr.approvalStatus, 'approved');

const autoReq = await legacyNewPc.requestAutoHistoryTransfer();
assert.ok(autoReq && autoReq.transferId, 'New PC must initiate auto history transfer on approval');

const fulfillRes = await legacyOldPhone.fulfillAutoTransferIfEligible({
  transfer_id: autoReq.transferId,
  requester_device_id: newPcDevId,
});
assert.strictEqual(fulfillRes.sent, 1, 'Approving old phone must auto-fulfill transfer for newly approved PC');

const completed = await legacyNewPc.tryCompleteAutoHistoryTransfer(autoReq.transferId);
assert.ok(completed && completed.restoredMessages >= 2, 'New PC must restore old outgoing messages immediately');
assert.ok(syncEventReceived >= 2, 'Same-tab onSyncEvent must fire backup_restored for live re-decryption');
unsubSync();

const decAfter1 = await legacyNewPc.decryptMessage(m1Before);
assert.strictEqual(decAfter1.ok, true);
assert.strictEqual(decAfter1.payload.text, 'Old outgoing msg 1 from phone');

const m2Before = listBeforeAppr.messages.find((m) => Number(m.id) === oldOut2Id);
const decAfter2 = await legacyNewPc.decryptMessage(m2Before);
assert.strictEqual(decAfter2.ok, true);
assert.strictEqual(decAfter2.payload.text, 'Old outgoing msg 2 from phone');

await legacyNewPc.syncLocalHistoryToCloud(true);
const legacyDevice3 = makeClient(legacyUser.id, legacyUser.cookie);
await legacyDevice3.ensureHistoryKeyWithPassword('LegacyPass123!');
await legacyDevice3.ensureInitialized();
const listForDev3 = await (await apiCall(legacyUser.cookie, `/api/messages/list?conversation_id=${legacyConvId}`)).json();
const decDev3 = await legacyDevice3.decryptMessage(listForDev3.messages.find((m) => Number(m.id) === oldOut1Id));
assert.strictEqual(decDev3.ok, true, 'Transferred old messages must also sync to cloud history_copy for future devices');
assert.strictEqual(decDev3.payload.text, 'Old outgoing msg 1 from phone');

const oldPhoneFreshRestart = makeClient(legacyUser.id, legacyUser.cookie);
await oldPhoneFreshRestart.ensureInitialized();
const spoofReq = await legacyNewPc.startDeviceTransferReceive();
const blockedFulfill = await oldPhoneFreshRestart.fulfillAutoTransferIfEligible({
  transfer_id: spoofReq.transferId,
  requester_device_id: newPcDevId,
});
assert.strictEqual(blockedFulfill.sent, 0, 'Device that did NOT recently approve target must NOT auto-send history');

const dmPageRes = await apiCall(legacyUser.cookie, `/messages/${bob.username}`);
assert.strictEqual(dmPageRes.status, 200);
const dmPageHtml = await dmPageRes.text();
assert.ok(dmPageHtml.includes('id="dmOlderLoader"'), 'Messages page must render automatic upward scroll loader');
assert.ok(!dmPageHtml.includes('id="dmLoadOlderBtn"'), 'Manual load-older button must be removed');
assert.ok(dmPageHtml.includes('maybeAutoLoadOlderMessages') && dmPageHtml.includes('retryFailedDecryptsInActiveChat'));
const dmScriptMatch = dmPageHtml.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
assert.ok(dmScriptMatch, 'Missing appPageScript on /messages');
new Function(dmScriptMatch[1]);

const cssRes = await apiCall(legacyUser.cookie, '/app.css');
assert.strictEqual(cssRes.status, 200);
const cssText = await cssRes.text();
assert.ok(cssText.includes('overflow-anchor: none') && cssText.includes('.dm-older-loader'));

await legacyOldPhone.close();
await legacyNewPc.close();
await legacyDevice3.close();
await oldPhoneFreshRestart.close();
console.log('6. Zero-click approval E2EE history handoff (including old outgoing without historyKey), cloud backfill, non-approver block & upward infinite scroll PASSED');
console.log('ALL_HISTORY_SYNC_TESTS_PASSED');
process.exit(0);
