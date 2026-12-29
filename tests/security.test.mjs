import assert from 'node:assert/strict';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://photogramapp.com';
const PASSWORD = 'Correct-Horse-91!';
const BOT_TOKEN = '123456789:TEST_TELEGRAM_BOT_TOKEN_SECRET_VALUE';

if (typeof crypto.subtle.timingSafeEqual !== 'function') {
  crypto.subtle.timingSafeEqual = (a, b) => {
    const ua = new Uint8Array(a);
    const ub = new Uint8Array(b);
    return ua.byteLength === ub.byteLength && nodeCrypto.timingSafeEqual(ua, ub);
  };
}

const worker = (await import(new URL('../dist/_worker.js', import.meta.url).href)).default;
const e2eeWindow = { crypto, TextEncoder, TextDecoder, atob, btoa, Blob, URL, CompressionStream, DecompressionStream, Response, ReadableStream, console, setTimeout, clearTimeout, fetch };
e2eeWindow.window = e2eeWindow;
e2eeWindow.self = e2eeWindow;
new Function('window', 'self', 'process', '__dirname', '__filename', 'module', 'exports', 'require', fs.readFileSync(path.join(root, 'dist/e2ee.js'), 'utf8'))(e2eeWindow, e2eeWindow);
const { E2eeClient } = e2eeWindow.PhotogramE2EE || globalThis.PhotogramE2EE;

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON;');
sqlite.exec(fs.readFileSync(path.join(root, 'src/db/schema.sql'), 'utf8'));
const one = (sql, ...p) => sqlite.prepare(sql).get(...p);
const run = (sql, ...p) => sqlite.prepare(sql).run(...p);

const DB = {
  prepare(sql) {
    return {
      sql,
      params: [],
      bind(...p) { this.params = p; return this; },
      async first() { await new Promise(setImmediate); const row = sqlite.prepare(sql).get(...this.params); return row === undefined ? null : { ...row }; },
      async all() { return { results: sqlite.prepare(sql).all(...this.params).map((r) => ({ ...r })) }; },
      async run() {
        const info = sqlite.prepare(sql).run(...this.params);
        return { meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) } };
      },
    };
  },
  async batch(queries) {
    const out = [];
    for (const q of queries) out.push(/\bRETURNING\b|^\s*SELECT/i.test(q.sql) ? await q.all() : await q.run());
    return out;
  },
};

const events = [];
const env = {
  DB,
  PASSWORD_PEPPER: 'unit-test-pepper-value',
  TELEGRAM_BOT_TOKEN: BOT_TOKEN,
  TELEGRAM_BOT_USERNAME: 'photogram_test_bot',
  STORAGE: { async put() {}, async get() { return null; }, async delete() {} },
  REALTIME_HUB: {
    idFromName: (name) => name,
    get: (id) => ({
      async fetch(url, init) {
        if (String(url).includes('/presence')) return new Response(JSON.stringify({ online: true }));
        if (String(url).includes('/emit')) events.push({ hub: String(id), body: String(init?.body || '') });
        return new Response(JSON.stringify({ ok: true, delivered_sockets: 1 }));
      },
    }),
  },
};

let ipSeq = 0;
const nextIp = () => `203.0.${Math.floor(++ipSeq / 250)}.${(ipSeq % 250) + 1}`;

function call(token, url, body, extra = {}) {
  const headers = { Origin: ORIGIN, 'CF-Connecting-IP': extra.ip || nextIp(), ...(extra.headers || {}) };
  if (token) headers.Cookie = `session=${token}; lang=en`;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  return worker.fetch(
    new Request(url.startsWith('http') ? url : ORIGIN + url, {
      method: extra.method || (body ? 'POST' : 'GET'),
      headers,
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
      redirect: 'manual',
    }),
    env,
  );
}

function form(fields) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  return fd;
}

const register = (username, extra = {}) =>
  call('', '/api/auth/register', form({ username, display_name: username, password: PASSWORD, terms: '1', ...extra }));
const login = (name, password, ip) => call('', '/api/auth/login', form({ login: name, password }), { ip });
const sessionOf = (res) => /session=([^;]+)/.exec(res.headers.get('Set-Cookie') || '')?.[1] || '';

function memoryBackend() {
  const stores = new Map();
  const gm = (n) => stores.get(n) || stores.set(n, new Map()).get(n);
  return {
    get: async (s, k) => gm(s).get(k),
    put: async (s, k, v) => void gm(s).set(k, v),
    del: async (s, k) => void gm(s).delete(k),
  };
}

function device(userId, token) {
  return new E2eeClient(userId, memoryBackend(), (input, init = {}) =>
    worker.fetch(
      new Request(ORIGIN + input, {
        method: init.method || 'GET',
        headers: { ...(init.headers || {}), Cookie: `session=${token}; lang=en` },
        body: init.body,
      }),
      env,
    ),
  );
}

async function person(username) {
  const res = await register(username);
  assert.equal(res.status, 201, `register ${username}: ${res.status}`);
  const token = sessionOf(res);
  const id = Number(one('SELECT id FROM users WHERE username = ?', username).id);
  return { id, token, username };
}

async function send(from, client, target, text) {
  const enc = await client.encryptMessage({ partnerUserId: target.id, text });
  return () =>
    call(from.token, '/api/messages/send', form({
      target_user_id: String(target.id),
      sender_device_id: String(enc.senderDeviceId),
      envelopes: JSON.stringify(enc.envelopes),
    }));
}

const failures = [];
async function check(name, fn) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failures.push(name);
    console.log(`FAIL ${name}\n     ${String(err?.message || err).split('\n').slice(0, 4).join('\n     ')}`);
  }
}

const incoming = (row) => ({
  id: Number(row.id),
  sender_id: Number(row.sender_id),
  sender_device_id: Number(row.sender_device_id),
  is_encrypted: 1,
  ciphertext_envelope: row.ciphertext_envelope,
});
const lastMessage = (senderId) => one('SELECT * FROM messages WHERE sender_id = ? ORDER BY id DESC LIMIT 1', senderId);
const resetLimits = () => run('DELETE FROM auth_rate_limits');

await check('a parallel burst cannot test more passwords than the lock allows', async () => {
  await person('burst_user');
  const guesses = Array.from({ length: 30 }, (_, i) => login('burst_user', `Wrong-Guess-${i}!`));
  const statuses = (await Promise.all([...guesses, login('burst_user', PASSWORD)])).map((r) => r.status);
  assert.equal(statuses.at(-1), 429, `right password at the end of the burst answered ${statuses.at(-1)}`);
  assert.ok(statuses.filter((s) => s === 401).length <= 5, `${statuses.filter((s) => s === 401).length} guesses were checked`);
});

await check('username and email share one lock', async () => {
  await person('twokeys_user');
  for (let i = 0; i < 5; i++) await login('twokeys_user', `Wrong-${i}-Guess!`);
  assert.equal((await login('twokeys_user@photogram.local', 'Wrong-Again-1!')).status, 429);
});

await check('a correct login clears the counter', async () => {
  await person('tidy_user');
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 4; i++) assert.equal((await login('tidy_user', `Wrong-${i}-Guess!`)).status, 401);
    assert.equal((await login('tidy_user', PASSWORD)).status, 200);
  }
});

await check('one address cannot try many accounts in parallel', async () => {
  resetLimits();
  const ip = '198.51.100.7';
  await person('spray_target');
  const statuses = (await Promise.all([...Array.from({ length: 30 }, (_, i) => login(`spray_${i}`, 'Wrong-Spray-1!', ip)), login('spray_target', PASSWORD, ip)])).map((r) => r.status);
  assert.equal(statuses.at(-1), 429, `right password at the end of the burst answered ${statuses.at(-1)}`);
  assert.ok(statuses.filter((s) => s === 401).length <= 5, `${statuses.filter((s) => s === 401).length} guesses were checked`);
});

await check('a parallel burst cannot guess the current password in settings', async () => {
  const p = await person('pwchange_user');
  run("UPDATE sessions SET created_at = datetime('now', '-3 hours') WHERE user_id = ?", p.id);
  const attempt = (cur) => call(p.token, '/api/auth/change-password', { current_password: cur, new_password: 'Another-Horse-55!', confirm_password: 'Another-Horse-55!' });
  const statuses = (await Promise.all([...Array.from({ length: 30 }, (_, i) => attempt(`Wrong-${i}-Pass!`)), attempt(PASSWORD)])).map((r) => r.status);
  assert.equal(statuses.at(-1), 429, `right password at the end of the burst answered ${statuses.at(-1)}`);
});

await check('nobody can take the service address of another name', async () => {
  resetLimits();
  assert.equal((await register('squatter_a', { email: 'victim_name@photogram.local' })).status, 201);
  assert.equal((await register('victim_name')).status, 201);
  assert.equal((await register('squatter_b', { email: 'squatter_b@photogram.local' })).status, 201);
});

const tgLink = (id, extra = {}) => {
  const fields = { id: String(id), first_name: 'Mallory', auth_date: String(Math.floor(Date.now() / 1000)) };
  const data = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
  const hash = nodeCrypto.createHmac('sha256', nodeCrypto.createHash('sha256').update(BOT_TOKEN).digest()).update(data).digest('hex');
  return `/auth/telegram?${new URLSearchParams({ ...extra, ...fields, hash })}`;
};

await check('a foreign Telegram link does not sign a visitor in', async () => {
  const mallory = await person('mallory_tg');
  run("UPDATE users SET telegram_id = '777001' WHERE id = ?", mallory.id);
  const victim = await call('', tgLink(777001));
  assert.equal(sessionOf(victim), '', 'the visitor got a session of the attacker');
  const page = await call('', '/auth/telegram/start');
  const state = /auth\/telegram\?state=([A-Za-z0-9_-]+)/.exec(await page.text())?.[1] || '';
  const cookie = (page.headers.getSetCookie().find((c) => c.startsWith('pg_tg_state=')) || '').split(';')[0];
  assert.ok(state && cookie, 'the Telegram page gives no state');
  const link = tgLink(777001, { state });
  assert.equal(sessionOf(await call('', link)), '', 'state without the cookie is accepted');
  const own = await call('', link, null, { headers: { Cookie: cookie } });
  assert.ok(sessionOf(own), 'the own login does not work');
  const foreign = await call('', link, null, { headers: { Cookie: `pg_tg_state=${'0'.repeat(32)}` } });
  assert.equal(sessionOf(foreign), '', 'the link works in another browser');
});

resetLimits();
const alice = await person('alice_sec');
const bob = await person('bob_sec');
const stranger = await person('stranger_sec');
const aliceClient = device(alice.id, alice.token);
const bobClient = device(bob.id, bob.token);
const strangerClient = device(stranger.id, stranger.token);
await aliceClient.ensureInitialized();
await bobClient.ensureInitialized();
await strangerClient.ensureInitialized();

await check('a request that is not accepted shows neither presence nor reading', async () => {
  assert.equal((await (await send(stranger, strangerClient, alice, 'hi'))()).status, 201);
  const conv = Number(lastMessage(stranger.id).conversation_id);
  assert.equal(one('SELECT request_status FROM conversations WHERE id = ?', conv).request_status, 'pending');
  const poll = await (await call(stranger.token, `/api/messages/poll?conversation_id=${conv}&after_id=0`)).json();
  assert.equal(poll.partner_online, false, 'the stranger sees that the person is online');
  events.length = 0;
  await call(alice.token, `/api/messages/poll?conversation_id=${conv}&after_id=0`);
  assert.equal(lastMessage(stranger.id).read_at, null, 'the request is marked as read by a background check');
  assert.ok(!events.some((e) => e.body.includes('message.read')), 'the stranger is told that the request was read');
});

await check('one message until accepted cannot be bypassed', async () => {
  const conv = Number(lastMessage(stranger.id).conversation_id);
  for (const action of ['clear', 'delete']) {
    const res = await call(stranger.token, `/api/messages/conversation/${action}`, { conversation_id: conv, for_both: true });
    assert.equal(res.status, 403, `${action} for both answered ${res.status}`);
  }
  assert.equal((await (await send(stranger, strangerClient, alice, 'again'))()).status, 403);
  assert.equal(Number(one('SELECT COUNT(*) c FROM messages WHERE sender_id = ?', stranger.id).c), 1);
  const own = await call(stranger.token, '/api/messages/conversation/delete', { conversation_id: conv });
  assert.equal(own.status, 200);
});

await check('a parallel burst puts one message into a request', async () => {
  const sends = [];
  for (let i = 0; i < 6; i++) sends.push(await send(stranger, strangerClient, bob, `burst ${i}`));
  await Promise.all(sends.map((s) => s()));
  assert.equal(Number(one('SELECT COUNT(*) c FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE m.sender_id = ? AND (c.user1_id = ? OR c.user2_id = ?)', stranger.id, bob.id, bob.id).c), 1);
});

run('INSERT INTO follows (follower_id, following_id) VALUES (?, ?), (?, ?)', alice.id, bob.id, bob.id, alice.id);
assert.equal((await (await send(bob, bobClient, alice, 'real one'))()).status, 201);
assert.equal((await aliceClient.decryptMessage(incoming(lastMessage(bob.id)))).payload?.text, 'real one');
assert.equal((await (await send(alice, aliceClient, bob, 'answer'))()).status, 201);

async function plantDevice(target) {
  const ghost = device(target.id, target.token);
  const ghostId = await ghost.ensureInitialized();
  run("UPDATE e2ee_devices SET approval_status = 'approved', trust_origin = 'device_approved' WHERE user_id = ? AND device_id = ?", target.id, ghostId);
  return { ghost, ghostId };
}

await check('a device planted by the server cannot speak for a contact', async () => {
  const { ghost, ghostId } = await plantDevice(bob);
  const enc = await ghost.encryptMessage({ partnerUserId: alice.id, text: 'forged by the server' });
  const got = await aliceClient.decryptMessage({ id: 900001, sender_id: bob.id, sender_device_id: enc.senderDeviceId, is_encrypted: 1, ciphertext_envelope: JSON.stringify(enc.envelopes) });
  assert.equal(got.ok, false, `shown as a message of the contact: ${got.payload?.text}`);
  assert.equal(got.reason, 'KEY_CHANGED');
  let blocked = '';
  try {
    const out = await aliceClient.encryptMessage({ partnerUserId: bob.id, text: 'secret' });
    blocked = out.envelopes.some((e) => e.u === bob.id && e.d === ghostId) ? 'copied to the planted device' : 'sent without a warning';
  } catch (err) {
    blocked = err.code;
  }
  assert.equal(blocked, 'KEY_CHANGED');
  run('DELETE FROM e2ee_devices WHERE user_id = ? AND device_id = ?', bob.id, ghostId);
  assert.equal((await (await send(bob, bobClient, alice, 'still fine'))()).status, 201);
  assert.equal((await aliceClient.decryptMessage(incoming(lastMessage(bob.id)))).payload?.text, 'still fine');
});

await check('a device planted into the own account gets no copies', async () => {
  const { ghost, ghostId } = await plantDevice(alice);
  run('DELETE FROM e2ee_device_lists WHERE user_id = ?', alice.id);
  const saved = await ghost.refreshDeviceStatus();
  assert.equal(saved.approvalStatus, 'approved');
  await ghost.publishSignedDeviceListInternal(ghostId, await ghost.store.getIdentityKeyPair());
  await ghost.publishSignedDeviceListInternal(ghostId, await ghost.store.getIdentityKeyPair());
  assert.equal(Number(one('SELECT signer_device_id FROM e2ee_device_lists WHERE user_id = ?', alice.id).signer_device_id), ghostId, 'the planted list is in place');
  const out = await aliceClient.encryptMessage({ partnerUserId: bob.id, text: 'secret for one' });
  assert.ok(!out.envelopes.some((e) => e.u === alice.id && e.d === ghostId), 'a readable copy went to the planted device');
});

await check('a stolen old session cannot replace the wrapped history key', async () => {
  const p = await person('hkey_user');
  const key = (b, v) => ({ wrapped_key_b64: Buffer.alloc(48, b).toString('base64'), iv_b64: Buffer.alloc(12, b).toString('base64'), kdf_salt_b64: Buffer.alloc(32, b).toString('base64'), kdf_iterations: 310000, expected_version: v, mode: v ? 'rewrap' : 'create' });
  assert.equal((await call(p.token, '/api/e2ee/history-key', key(1, 0))).status, 200);
  assert.equal((await call(p.token, '/api/e2ee/history-key', key(2, 1))).status, 200);
  run("UPDATE sessions SET created_at = datetime('now', '-1 hour') WHERE user_id = ?", p.id);
  assert.equal((await call(p.token, '/api/e2ee/history-key', key(3, 1))).status, 403);
  assert.equal(one('SELECT wrapped_key_b64 k FROM e2ee_history_keys WHERE user_id = ?', p.id).k, key(2, 1).wrapped_key_b64);
});

console.log(failures.length ? `\n${failures.length} FAILED` : '\nALL SECURITY CHECKS PASSED');
process.exit(failures.length ? 1 : 0);
