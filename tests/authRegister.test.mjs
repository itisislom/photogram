import assert from 'node:assert/strict';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../dist/_worker.js';

new Function('process', 'require', 'module', fs.readFileSync(new URL('../dist/e2ee.js', import.meta.url), 'utf8'))();

if (typeof crypto.subtle.timingSafeEqual !== 'function') {
  crypto.subtle.timingSafeEqual = (a, b) => {
    const ua = a instanceof Uint8Array ? a : new Uint8Array(a.buffer || a);
    const ub = b instanceof Uint8Array ? b : new Uint8Array(b.buffer || b);
    return ua.byteLength === ub.byteLength && nodeCrypto.timingSafeEqual(ua, ub);
  };
}

const schemaSql = fs.readFileSync(new URL('../src/db/schema.sql', import.meta.url), 'utf8');
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(schemaSql);

const PEPPER = 'unit-test-pepper-value-32bytes!!';

function translateSqlForSqlite(sql) {
  return sql
    .replace(/NOW\(\)/gi, "datetime('now')")
    .replace(/::int\b/gi, '');
}

function makeSqliteAdapter(db, hooks = {}) {
  return {
    prepare(rawSql) {
      const sql = translateSqlForSqlite(rawSql);
      return {
        _params: [],
        bind(...args) {
          this._params = args;
          return this;
        },
        async first() {
          if (hooks.onQuery) hooks.onQuery(rawSql, this._params);
          const stmt = db.prepare(sql);
          const row = stmt.get(...this._params);
          return row ?? null;
        },
        async all() {
          if (hooks.onQuery) hooks.onQuery(rawSql, this._params);
          const stmt = db.prepare(sql);
          return { results: stmt.all(...this._params) };
        },
        async run() {
          if (hooks.onQuery) hooks.onQuery(rawSql, this._params);
          const stmt = db.prepare(sql);
          const info = stmt.run(...this._params);
          return { success: true, meta: { last_row_id: Number(info.lastInsertRowid || 0), changes: info.changes } };
        },
      };
    },
    async batch(stmts) {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
}

function makeEnv(opts = {}) {
  const env = {
    DB: makeSqliteAdapter(sqlite, opts.hooks),
    STORAGE: {
      async put() {},
      async get() { return null; },
      async delete() {},
    },
    REALTIME_HUB: {
      idFromName(n) { return n; },
      get() { return { async fetch() { return new Response('{}', { status: 200 }); } }; },
    },
  };
  if (opts.pepper !== undefined) {
    env.PASSWORD_PEPPER = opts.pepper;
  } else {
    env.PASSWORD_PEPPER = PEPPER;
  }
  return env;
}

function postRegister(env, { username, displayName = 'Test User', password, ip = '10.0.0.1', terms = '1', cookie = '', lang = 'ru' }) {
  const fd = new FormData();
  fd.append('username', username);
  fd.append('display_name', displayName);
  fd.append('password', password);
  if (terms) fd.append('terms', terms);
  const headers = {
    Origin: 'https://photogramapp.com',
    'cf-connecting-ip': ip,
    'Accept-Language': lang,
  };
  if (cookie) headers.Cookie = cookie;
  return worker.fetch(
    new Request('https://photogramapp.com/api/auth/register', { method: 'POST', headers, body: fd }),
    env,
  );
}

function postLogin(env, { login, password, ip = '10.0.0.1', lang = 'ru' }) {
  const fd = new FormData();
  fd.append('login', login);
  fd.append('password', password);
  return worker.fetch(
    new Request('https://photogramapp.com/api/auth/login', {
      method: 'POST',
      headers: { Origin: 'https://photogramapp.com', 'cf-connecting-ip': ip, 'Accept-Language': lang },
      body: fd,
    }),
    env,
  );
}

function extractSessionCookie(res) {
  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie') || ''];
  const sess = cookies.find((c) => c.startsWith('session='));
  assert.ok(sess, 'Expected session Set-Cookie header');
  return sess.split(';')[0];
}

async function makeLegacyV1Hash(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, km, 256);
  const toHex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
  return `100000:${toHex(salt)}:${toHex(new Uint8Array(bits))}`;
}

async function main() {
  const env = makeEnv();

  const parallelIp = '203.0.113.10';
  const parallelResults = await Promise.all(
    Array.from({ length: 8 }, (_, idx) =>
      postRegister(env, {
        username: `par_user_${idx}`,
        password: `ValidStrong!${idx}9xQ`,
        ip: parallelIp,
      }),
    ),
  );
  const parStatuses = parallelResults.map((r) => r.status).sort((a, b) => a - b);
  assert.equal(parStatuses.filter((s) => s === 201).length, 5, `Expected exactly 5 successful parallel registrations, got ${parStatuses.join(',')}`);
  assert.equal(parStatuses.filter((s) => s === 429).length, 3, `Expected 3 rate-limited parallel registrations, got ${parStatuses.join(',')}`);
  const createdParCount = sqlite.prepare("SELECT COUNT(*) AS cnt FROM users WHERE username LIKE 'par_user_%'").get().cnt;
  assert.equal(Number(createdParCount), 5);
  const successQuotaRow = sqlite.prepare('SELECT attempts FROM auth_rate_limits WHERE key = ?').get(`reg:${parallelIp}`);
  assert.equal(Number(successQuotaRow.attempts), 5);
  console.log('1. Parallel registrations from one IP enforce 5/hour quota without race PASSED');

  const attemptIp = '203.0.113.11';
  for (let i = 0; i < 15; i++) {
    const r = await postRegister(env, {
      username: `fail_u_${i}`,
      password: '123',
      ip: attemptIp,
    });
    assert.equal(r.status, 400);
  }
  let usersQueriesOn16th = 0;
  const countedEnv = makeEnv({
    hooks: {
      onQuery(sql) {
        if (/\bFROM\s+users\b|\bINTO\s+users\b/i.test(sql)) usersQueriesOn16th++;
      },
    },
  });
  const blocked16th = await postRegister(countedEnv, {
    username: 'should_not_query_users',
    password: 'StrongPassword!99z',
    ip: attemptIp,
  });
  assert.equal(blocked16th.status, 429, '16th attempt from same IP must return 429');
  assert.equal(usersQueriesOn16th, 0, 'Rate-limited registration must not query users table');
  console.log('2. Atomic per-IP attempt limit blocks failed bursts before users queries & hashing PASSED');

  const raceNameIp = '203.0.113.12';
  const sameNameResults = await Promise.all(
    Array.from({ length: 5 }, () =>
      postRegister(env, {
        username: 'duplicate_race_user',
        password: 'UniqueStrong!77k',
        ip: raceNameIp,
      }),
    ),
  );
  const sameStatuses = sameNameResults.map((r) => r.status).sort((a, b) => a - b);
  assert.equal(sameStatuses.filter((s) => s === 201).length, 1, `Expected 1 success on duplicate race, got ${sameStatuses.join(',')}`);
  assert.equal(sameStatuses.filter((s) => s === 409).length, 4, `Expected 4 conflicts on duplicate race, got ${sameStatuses.join(',')}`);
  const dupCount = sqlite.prepare("SELECT COUNT(*) AS cnt FROM users WHERE username = 'duplicate_race_user'").get().cnt;
  assert.equal(Number(dupCount), 1);
  const raceSuccessQuota = sqlite.prepare('SELECT attempts FROM auth_rate_limits WHERE key = ?').get(`reg:${raceNameIp}`);
  assert.equal(Number(raceSuccessQuota.attempts), 1, 'Failed duplicate race slots must be released from 5/hour success quota');
  const raceAttemptQuota = sqlite.prepare('SELECT attempts FROM auth_rate_limits WHERE key = ?').get(`reg:attempt:${raceNameIp}`);
  assert.equal(Number(raceAttemptQuota.attempts), 5, 'All 5 attempts must stay counted in attempt limiter');
  console.log('3. Concurrent duplicate username race creates 1 user, returns 409 for rest, releases quota PASSED');

  const v2User = sqlite.prepare("SELECT id, password_hash FROM users WHERE username = 'duplicate_race_user'").get();
  assert.ok(v2User.password_hash.startsWith('v2:100000:'), 'New registration must store v2:100000 peppered hash');
  assert.equal(v2User.password_hash.split(':').length, 4);

  const wrongPepperEnv = makeEnv({ pepper: 'different-wrong-pepper-secret!!!' });
  const wrongPepperLogin = await postLogin(wrongPepperEnv, {
    login: 'duplicate_race_user',
    password: 'UniqueStrong!77k',
    ip: '203.0.113.13',
  });
  assert.equal(wrongPepperLogin.status, 401, 'v2 hash must fail verification with wrong PASSWORD_PEPPER');

  const rightPepperLogin = await postLogin(env, {
    login: 'duplicate_race_user',
    password: 'UniqueStrong!77k',
    ip: '203.0.113.14',
  });
  assert.equal(rightPepperLogin.status, 200, 'v2 hash must verify with matching PASSWORD_PEPPER');

  const legacyPassword = 'LegacyStrong!88m';
  const legacyHash = await makeLegacyV1Hash(legacyPassword);
  assert.ok(!legacyHash.startsWith('v2:'));
  sqlite
    .prepare("INSERT INTO users (username, email, password_hash, display_name) VALUES ('legacy_v1_user', 'legacy_v1_user@photogram.local', ?, 'Legacy V1')")
    .run(legacyHash);

  const legacyLoginRes = await postLogin(env, {
    login: 'legacy_v1_user',
    password: legacyPassword,
    ip: '203.0.113.15',
  });
  assert.equal(legacyLoginRes.status, 200, 'Legacy v1 password hash must verify on login');
  const upgradedRow = sqlite.prepare("SELECT id, password_hash FROM users WHERE username = 'legacy_v1_user'").get();
  assert.ok(upgradedRow.password_hash.startsWith('v2:100000:'), 'Legacy v1 hash must automatically upgrade to v2 on login');
  const upgradedReloginRes = await postLogin(env, {
    login: 'legacy_v1_user',
    password: legacyPassword,
    ip: '203.0.113.16',
  });
  assert.equal(upgradedReloginRes.status, 200, 'Upgraded v2 hash must verify on subsequent login');
  const upgradedCookie = extractSessionCookie(upgradedReloginRes);

  sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-2 hours') WHERE user_id = ?").run(upgradedRow.id);
  const weakChangePwRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/change-password', {
      method: 'POST',
      headers: { Cookie: upgradedCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: legacyPassword,
        new_password: 'password123',
        confirm_password: 'password123',
      }),
    }),
    env,
  );
  assert.equal(weakChangePwRes.status, 400, 'handleChangePassword must reject weak passwords');

  const newPw = 'BrandNewStrong!42z';
  const goodChangePwRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/change-password', {
      method: 'POST',
      headers: { Cookie: upgradedCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: legacyPassword,
        new_password: newPw,
        confirm_password: newPw,
      }),
    }),
    env,
  );
  assert.equal(goodChangePwRes.status, 200);
  const changedRow = sqlite.prepare("SELECT password_hash FROM users WHERE username = 'legacy_v1_user'").get();
  assert.ok(changedRow.password_hash.startsWith('v2:100000:'), 'handleChangePassword must store v2 peppered hash');
  const changedCookie = extractSessionCookie(goodChangePwRes);
  sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-2 hours') WHERE user_id = ?").run(upgradedRow.id);
  console.log('4. v2 HMAC-SHA256 peppered hash, legacy v1 verification + login upgrade & change-password PASSED');

  const noPepperEnv = makeEnv({ pepper: '' });
  const missingPepperIp = '203.0.113.20';
  const regNoPepper = await postRegister(noPepperEnv, {
    username: 'no_pepper_user',
    password: 'StrongNoPepper!91x',
    ip: missingPepperIp,
  });
  assert.equal(regNoPepper.status, 500, 'Registration without PASSWORD_PEPPER must return 500 with no v1 fallback');
  assert.equal(
    sqlite.prepare("SELECT COUNT(*) AS cnt FROM users WHERE username = 'no_pepper_user'").get().cnt,
    0,
    'Registration without PASSWORD_PEPPER must not create user',
  );
  const loginNoPepper = await postLogin(noPepperEnv, {
    login: 'legacy_v1_user',
    password: newPw,
    ip: '203.0.113.21',
  });
  assert.equal(loginNoPepper.status, 500, 'Login without PASSWORD_PEPPER must return 500');
  const chPwNoPepper = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/change-password', {
      method: 'POST',
      headers: { Cookie: changedCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        current_password: newPw,
        new_password: 'AnotherStrong!99q',
        confirm_password: 'AnotherStrong!99q',
      }),
    }),
    noPepperEnv,
  );
  assert.equal(chPwNoPepper.status, 500, 'Change password without PASSWORD_PEPPER must return 500');
  const delAccNoPepper = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/delete-account', {
      method: 'POST',
      headers: { Cookie: changedCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPw }),
    }),
    noPepperEnv,
  );
  assert.equal(delAccNoPepper.status, 500, 'Delete account without PASSWORD_PEPPER must return 500');
  const delAccOk = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/delete-account', {
      method: 'POST',
      headers: { Cookie: changedCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: newPw }),
    }),
    env,
  );
  assert.equal(delAccOk.status, 200, 'Delete account must verify v2 password with PASSWORD_PEPPER');
  console.log('5. Missing PASSWORD_PEPPER fails closed with 500 across register/login/change-password/delete-account PASSED');

  const weakCases = [
    { username: 'weak_case_1', password: 'password' },
    { username: 'weak_case_2', password: '12345678' },
    { username: 'weak_case_3', password: 'qwerty123' },
    { username: 'weak_case_4', password: 'photogram123' },
    { username: 'weak_case_5', password: 'aaaaaaaa' },
    { username: 'alex_smith', password: 'alex_smith' },
    { username: 'alex_smith', password: 'ALEX_SMITH' },
    { username: 'alex_smith', password: 'alex-smith' },
    { username: 'alex_smith', password: 'htims_xela' },
    { username: 'weak_case_6', password: 'short9!xQ' },
    { username: 'weak_case_7', password: '5839201746' },
    { username: 'weak_case_8', password: 'йцукенгшщз' },
    { username: 'weak_case_9', password: 'Пароль2026!' },
    { username: 'weak_case_10', password: 'P@ssw0rd2026' },
    { username: 'weak_case_11', password: 'abcdefghij' },
    { username: 'alex_smith', password: 'alexsmith99!' },
  ];
  for (let i = 0; i < weakCases.length; i++) {
    const wc = weakCases[i];
    const r = await postRegister(env, {
      username: wc.username,
      password: wc.password,
      ip: `203.0.113.${30 + i}`,
    });
    assert.equal(r.status, 400, `Weak password "${wc.password}" for "${wc.username}" must be rejected with 400`);
    const body = await r.json();
    assert.ok(body.error && body.error.toLowerCase().includes('пароль'), 'Weak password error message must be returned');
  }
  console.log('6. Weak passwords (common list, repeated chars, matching username) rejected with 400 PASSED');

  const secretPlaintextPw = 'UltraSecretPlaintextPw!777';
  const capturedLogs = [];
  const origConsoleError = console.error;
  console.error = (...args) => {
    capturedLogs.push(args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
  };
  const dbFailIp = '203.0.113.50';
  try {
    const dbFailEnv = makeEnv({
      hooks: {
        onQuery(sql) {
          if (/INSERT\s+INTO\s+users/i.test(sql)) {
            const err = new Error('database is locked');
            err.code = 'SQLITE_BUSY';
            throw err;
          }
        },
      },
    });
    const dbFailRes = await postRegister(dbFailEnv, {
      username: 'db_fail_user',
      password: secretPlaintextPw,
      ip: dbFailIp,
    });
    assert.equal(dbFailRes.status, 500, 'Non-unique DB insert error must return 500 (not 409)');
    const dbFailBody = await dbFailRes.json();
    assert.ok(!String(dbFailBody.error || '').includes('занято'), 'Non-unique DB error must not say username taken');
    const joinedLogs = capturedLogs.join('\n');
    assert.ok(joinedLogs.includes('db insert failed'), 'Non-unique DB error must be logged');
    assert.ok(!joinedLogs.includes(secretPlaintextPw), 'DB error log must never contain plaintext password');
    assert.ok(!joinedLogs.includes(PEPPER), 'DB error log must never contain PASSWORD_PEPPER');
    const dbFailQuota = sqlite.prepare('SELECT attempts FROM auth_rate_limits WHERE key = ?').get(`reg:${dbFailIp}`);
    assert.equal(Number(dbFailQuota.attempts), 0, 'DB insert failure must release 5/hour quota slot');
  } finally {
    console.error = origConsoleError;
  }
  console.log('7. Non-unique DB insert failure returns 500, releases quota, and logs without password/pepper PASSED');

  const sessFailIp = '203.0.113.60';
  const sessFailPw = 'SessionRecovery!88v';
  const sessFailEnv = makeEnv({
    hooks: {
      onQuery(sql) {
        if (/INSERT\s+INTO\s+sessions/i.test(sql)) {
          const err = new Error('sessions table unavailable');
          err.code = 'SQLITE_BUSY';
          throw err;
        }
      },
    },
  });
  const origConsoleError2 = console.error;
  console.error = () => {};
  let sessFailRes;
  try {
    sessFailRes = await postRegister(sessFailEnv, {
      username: 'sess_fail_user',
      password: sessFailPw,
      ip: sessFailIp,
    });
  } finally {
    console.error = origConsoleError2;
  }
  assert.equal(sessFailRes.status, 503, 'Session creation failure after user insert must return 503');
  const sessFailBody = await sessFailRes.json();
  assert.equal(sessFailBody.code, 'SESSION_CREATE_FAILED');
  assert.equal(sessFailBody.account_created, true);
  assert.equal(sessFailBody.redirect, '/login');
  assert.ok(String(sessFailBody.error || '').toLowerCase().includes('войдите'), 'Error must invite user to log in');
  const createdUserAfterSessFail = sqlite.prepare("SELECT id FROM users WHERE username = 'sess_fail_user'").get();
  assert.ok(createdUserAfterSessFail, 'User must still exist in DB when session creation fails');
  const subsequentLogin = await postLogin(env, {
    login: 'sess_fail_user',
    password: sessFailPw,
    ip: '203.0.113.61',
  });
  assert.equal(subsequentLogin.status, 200, 'User created before session failure must be able to log in');
  console.log('8. Session creation failure returns 503 with login prompt while preserving created account PASSED');

  const pw = globalThis.PhotogramE2EE.password;
  for (const good of ['correct horse battery', 'зелёный трактор поёт', 'Tq7!vmZr2p', 'UltraSecretPlaintextPw!777']) {
    assert.equal(pw.problem(good, 'some_user'), '', `"${good}" must be accepted`);
  }
  const kdfRow = (name) => sqlite.prepare('SELECT password_hash FROM users WHERE username = ?').get(name).password_hash;
  const sent = [];
  const callAs = (cookie, ip) => async (path, init = {}) => {
    sent.push(String(init.body || ''));
    return worker.fetch(
      new Request(`https://photogramapp.com${path}`, {
        method: init.method || 'GET',
        headers: { Origin: 'https://photogramapp.com', 'cf-connecting-ip': ip, 'Accept-Language': 'ru', ...(init.headers || {}), ...(cookie ? { Cookie: cookie } : {}) },
        body: init.body,
      }),
      env,
    );
  };
  const post = (call, path, body) =>
    call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

  const oldPw = 'quiet river lantern';
  sqlite
    .prepare("INSERT INTO users (username, email, password_hash, display_name) VALUES ('old_user', 'old@example.test', ?, 'Old')")
    .run(await makeLegacyV1Hash(oldPw));
  const anon = callAs('', '203.0.113.70');
  const first = await pw.forLogin('old_user', oldPw, anon);
  assert.deepEqual(first, { password: oldPw, legacy: true });
  const firstLogin = await postLogin(env, { login: 'old_user', password: first.password, ip: '203.0.113.70' });
  assert.equal(firstLogin.status, 200);
  const oldCookie = extractSessionCookie(firstLogin);
  const session = callAs(oldCookie, '203.0.113.70');
  await assert.rejects(() => pw.upgrade('not my password', session), (e) => e.code === 'INVALID_PASSWORD');
  const other = await pw.create('some other password');
  const mismatch = await post(session, '/api/auth/upgrade-password', { password: oldPw, new_password: other.password, password_kdf: other.password_kdf });
  assert.equal(mismatch.status, 400, 'An upgrade must not be usable to change the password');
  await pw.upgrade(oldPw, session);
  assert.match(kdfRow('old_user'), /^c1:6\.[\w-]{22}:v2:100000:/);
  assert.equal((await post(session, '/api/auth/upgrade-password', { password: oldPw, new_password: other.password, password_kdf: other.password_kdf })).status, 409);

  sent.length = 0;
  for (const name of ['old_user', 'OLD@example.test']) {
    const cred = await pw.forLogin(name, oldPw, anon);
    assert.equal(cred.legacy, false);
    assert.match(cred.password, /^pgk1\./);
    assert.equal((await postLogin(env, { login: name, password: cred.password, ip: '203.0.113.71' })).status, 200);
  }
  const badCred = await pw.forLogin('old_user', 'wrong password here', anon);
  assert.equal((await postLogin(env, { login: 'old_user', password: badCred.password, ip: '203.0.113.72' })).status, 401);
  const stale = await postLogin(env, { login: 'old_user', password: oldPw, ip: '203.0.113.73' });
  assert.equal(stale.status, 409);
  assert.equal((await stale.json()).code, 'CLIENT_OUTDATED');

  const ghostA = await pw.forLogin('nobody_here', oldPw, anon);
  const ghostB = await pw.forLogin('nobody_here', oldPw, anon);
  assert.equal(ghostA.legacy, false, 'A mistyped login must not make the browser send the password');
  assert.equal(ghostA.password, ghostB.password, 'Unknown logins must look the same every time');
  assert.equal((await post(callAs('', '203.0.113.74'), '/api/auth/password-kdf', {})).status, 401);

  sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-3 hours')").run();
  const nextPw = 'amber window seven';
  const next = await pw.create(nextPw);
  const changed = await post(session, '/api/auth/change-password', {
    current_password: await pw.forSession(oldPw, session),
    new_password: next.password,
    confirm_password: next.password,
    password_kdf: next.password_kdf,
  });
  assert.equal(changed.status, 200);
  const newSession = callAs(extractSessionCookie(changed), '203.0.113.75');
  const oldAgain = await pw.forLogin('old_user', oldPw, anon);
  assert.equal((await postLogin(env, { login: 'old_user', password: oldAgain.password, ip: '203.0.113.76' })).status, 401);
  sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-3 hours')").run();
  assert.equal((await post(newSession, '/api/auth/change-password', { current_password: next.password, new_password: other.password, confirm_password: other.password })).status, 400);

  const fresh = await pw.create('seven green ladders');
  const regBody = new FormData();
  for (const [k, v] of Object.entries({ username: 'new_style', display_name: 'New', terms: '1', ...fresh })) regBody.append(k, v);
  const regRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/register', { method: 'POST', headers: { Origin: 'https://photogramapp.com', 'cf-connecting-ip': '203.0.113.77' }, body: regBody }),
    env,
  );
  assert.equal(regRes.status, 201);
  const regCred = await pw.forLogin('new_style', 'seven green ladders', anon);
  assert.equal(regCred.password, fresh.password);
  assert.equal((await postLogin(env, { login: 'new_style', password: regCred.password, ip: '203.0.113.78' })).status, 200);

  sqlite.prepare("UPDATE sessions SET created_at = datetime('now', '-3 hours')").run();
  const deleted = await post(newSession, '/api/auth/delete-account', { password: await pw.forSession(nextPw, newSession) });
  assert.equal(deleted.status, 200);
  for (const secret of [oldPw, nextPw, 'seven green ladders', 'wrong password here']) {
    assert.ok(!sent.some((b) => b.includes(secret)), 'After the upgrade no request may contain the password');
  }
  console.log('9. Password stays in the browser: one-time upgrade, login key, change, delete, unknown logins, outdated pages PASSED');

  console.log('\nALL AUTH REGISTER TESTS PASSED.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
