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
const migrationSql = fs.readFileSync(path.join(root, 'src/db/migrations/2026-12-06_telegram_auth.sql'), 'utf8');

for (const sqlText of [pgSchema, sqliteSchema, migrationSql]) {
  assert.ok(sqlText.includes('telegram_id'), 'Missing telegram_id column');
  assert.ok(sqlText.includes('idx_users_telegram_id'), 'Missing idx_users_telegram_id index');
}
assert.ok(!/\bDROP\s+TABLE\b|\bTRUNCATE\b/i.test(migrationSql), 'Telegram migration must be non-destructive');
console.log('1. Telegram schema & non-destructive migration parity PASSED');

if (typeof crypto.subtle.timingSafeEqual !== 'function') {
  crypto.subtle.timingSafeEqual = (a, b) => {
    const ua = a instanceof Uint8Array ? a : new Uint8Array(a);
    const ub = b instanceof Uint8Array ? b : new Uint8Array(b);
    return ua.byteLength === ub.byteLength && nodeCrypto.timingSafeEqual(ua, ub);
  };
}

const workerMod = await import(new URL('../dist/_worker.js', import.meta.url).href);
const worker = workerMod.default;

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

const BOT_TOKEN = '123456789:TEST_TELEGRAM_BOT_TOKEN_SECRET_VALUE';
const BOT_USERNAME = 'photogram_test_bot';

let mockAiResponse = null;

function makeEnv(withTelegram = true) {
  return {
    DB: makeSqliteAdapter(sqlite),
    STORAGE: {
      async put(key, val, opts) {
        const buf = val instanceof Uint8Array ? new Uint8Array(val) : new Uint8Array(await new Response(val).arrayBuffer());
        r2Store.set(key, { bytes: buf, httpMetadata: opts?.httpMetadata || {} });
      },
      async get(key) {
        const item = r2Store.get(key);
        if (!item) return null;
        return {
          body: item.bytes,
          size: item.bytes.byteLength,
          httpMetadata: item.httpMetadata,
          async arrayBuffer() { return item.bytes.buffer.slice(item.bytes.byteOffset, item.bytes.byteOffset + item.bytes.byteLength); },
        };
      },
      async delete(key) { r2Store.delete(key); },
    },
    AI: {
      async run() {
        if (mockAiResponse) return mockAiResponse;
        return { response: 'NO' };
      },
    },
    ...(withTelegram
      ? {
          TELEGRAM_BOT_TOKEN: BOT_TOKEN,
          TELEGRAM_BOT_USERNAME: BOT_USERNAME,
        }
      : {}),
  };
}

function signTelegramPayload(fields, token = BOT_TOKEN) {
  const dataCheckString = Object.keys(fields)
    .filter((k) => k !== 'hash' && fields[k] !== undefined && fields[k] !== '')
    .sort()
    .map((k) => `${k}=${fields[k]}`)
    .join('\n');
  const secretKey = nodeCrypto.createHash('sha256').update(token).digest();
  const hash = nodeCrypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');
  return { ...fields, hash };
}

function toQuery(params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) qs.set(k, String(v));
  }
  return qs.toString();
}

function extractSetCookies(res) {
  if (typeof res.headers.getSetCookie === 'function') return res.headers.getSetCookie();
  const single = res.headers.get('set-cookie');
  return single ? [single] : [];
}

function cookiePairFromSetCookies(setCookies, name) {
  for (const sc of setCookies) {
    const first = sc.split(';')[0];
    if (first.startsWith(`${name}=`)) return first;
  }
  return '';
}

function assertScriptsNonceAndSyntax(html, cspHeader, label) {
  const m = cspHeader.match(/'nonce-([A-Za-z0-9+/=_-]+)'/);
  assert.ok(m, `${label}: missing CSP script nonce`);
  const nonce = m[1];
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let count = 0;
  let match;
  while ((match = scriptRegex.exec(html)) !== null) {
    count++;
    const attrs = match[1];
    const body = match[2];
    assert.ok(attrs.includes(`nonce="${nonce}"`), `${label}: <script> #${count} missing matching nonce`);
    if (!/\bsrc=/.test(attrs) && body.trim()) {
      new Function(body);
    }
  }
  assert.ok(count >= 1, `${label}: expected at least 1 script tag`);
}

const VALID_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const VALID_PNG_NSFW = Buffer.concat([VALID_PNG, Buffer.from([0x00, 0x01, 0x02, 0x03])]);

const fetchedUrls = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  fetchedUrls.push(urlStr);
  if (urlStr.startsWith(`https://api.telegram.org/bot${BOT_TOKEN}/getChat`)) {
    const u = new URL(urlStr);
    const chatId = u.searchParams.get('chat_id');
    if (chatId === '100001') {
      return new Response(JSON.stringify({ ok: true, result: { id: 100001, bio: 'Photographer from Tashkent' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({ ok: false, error_code: 400 }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (urlStr === 'https://t.me/i/userpic/320/alice.png') {
    return new Response(VALID_PNG, { status: 200, headers: { 'Content-Type': 'image/png' } });
  }
  if (urlStr === 'https://t.me/i/userpic/320/redirect_ssrf.png') {
    return new Response(null, { status: 302, headers: { Location: 'https://169.254.169.254/latest/meta-data' } });
  }
  if (urlStr === 'https://t.me/i/userpic/320/nsfw.png') {
    return new Response(VALID_PNG_NSFW, { status: 200, headers: { 'Content-Type': 'image/png' } });
  }
  throw new Error(`Unexpected external fetch: ${urlStr}`);
};

try {
  const envNoTg = makeEnv(false);
  const loginNoTg = await worker.fetch(new Request('https://photogramapp.com/login'), envNoTg);
  assert.equal(loginNoTg.status, 200);
  const loginNoTgHtml = await loginNoTg.text();
  const loginNoTgCsp = loginNoTg.headers.get('content-security-policy') || '';
  assert.ok(!loginNoTgHtml.includes('id="telegramLoginWrap"') && !loginNoTgHtml.includes('data-telegram-login='), 'Widget must not render when unconfigured');
  assert.ok(!loginNoTgCsp.includes('telegram.org'), 'CSP must not include telegram.org when unconfigured');
  assertScriptsNonceAndSyntax(loginNoTgHtml, loginNoTgCsp, '/login (no tg)');
  console.log('2. Hidden widget & strict CSP when Telegram unconfigured PASSED');

  const envTg = makeEnv(true);
  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    for (const route of ['/login', '/register']) {
      const res = await worker.fetch(
        new Request(`https://photogramapp.com${route}`, { headers: { Cookie: `lang=${lang}` } }),
        envTg,
      );
      assert.equal(res.status, 200);
      const html = await res.text();
      const csp = res.headers.get('content-security-policy') || '';
      const expectedTgLang = lang === 'kz' ? 'kk' : lang;
      assert.ok(html.includes('https://telegram.org/js/telegram-widget.js?22'), `${route} (${lang}) missing widget`);
      assert.ok(html.includes(`data-telegram-login="${BOT_USERNAME}"`), `${route} (${lang}) missing bot username`);
      assert.ok(html.includes('data-auth-url="https://photogramapp.com/auth/telegram"'), `${route} (${lang}) missing auth url`);
      assert.ok(html.includes('data-request-access="write"'), `${route} (${lang}) missing write access`);
      assert.ok(html.includes(`data-lang="${expectedTgLang}"`), `${route} (${lang}) missing data-lang="${expectedTgLang}"`);
      assert.ok(html.includes('script[data-telegram-login]') && html.includes('var isTgWidget ='), `${route} (${lang}) missing soft-reload Telegram widget remount`);
      assert.ok(csp.includes('https://telegram.org'), `${route} CSP missing telegram.org`);
      assert.ok(csp.includes('https://oauth.telegram.org'), `${route} CSP missing oauth.telegram.org`);
      assertScriptsNonceAndSyntax(html, csp, `${route} (${lang})`);
    }
  }
  const termsRes = await worker.fetch(new Request('https://photogramapp.com/useraccept'), envTg);
  assert.ok(!(termsRes.headers.get('content-security-policy') || '').includes('telegram.org'), 'Non-auth pages must not relax CSP for Telegram');
  console.log('3. Widget rendering, CSP scoping, nonce & JS syntax across 4 languages PASSED');

  const nowSec = Math.floor(Date.now() / 1000);
  const forgedRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?id=100001&first_name=Alice&auth_date=${nowSec}&hash=${'a'.repeat(64)}`),
    envTg,
  );
  assert.equal(forgedRes.status, 302);
  assert.equal(forgedRes.headers.get('location'), 'https://photogramapp.com/login?tg_err=invalid');
  assert.equal(cookiePairFromSetCookies(extractSetCookies(forgedRes), 'pg_tg_pending'), '');

  const expiredPayload = signTelegramPayload({ id: '100001', first_name: 'Alice', auth_date: String(nowSec - 360) });
  const expiredRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(expiredPayload)}`),
    envTg,
  );
  assert.equal(expiredRes.status, 302);
  assert.equal(expiredRes.headers.get('location'), 'https://photogramapp.com/login?tg_err=expired');

  const futurePayload = signTelegramPayload({ id: '100001', first_name: 'Alice', auth_date: String(nowSec + 120) });
  const futureRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(futurePayload)}`),
    envTg,
  );
  assert.equal(futureRes.status, 302);
  assert.equal(futureRes.headers.get('location'), 'https://photogramapp.com/login?tg_err=expired');

  const badIdPayload = signTelegramPayload({ id: 'abc', first_name: 'Alice', auth_date: String(nowSec) });
  const badIdRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(badIdPayload)}`),
    envTg,
  );
  assert.equal(badIdRes.status, 302);
  assert.equal(badIdRes.headers.get('location'), 'https://photogramapp.com/login?tg_err=invalid');
  console.log('4. HMAC forgery, replay expiry & malformed ID rejection PASSED');

  const ssrfEvilPayload = signTelegramPayload({
    id: '999001',
    first_name: 'Evil',
    username: 'evil_user',
    photo_url: 'https://127.0.0.1/secret.png',
    auth_date: String(nowSec),
  });
  const ssrfEvilCb = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(ssrfEvilPayload)}`),
    envTg,
  );
  assert.equal(ssrfEvilCb.status, 302);
  assert.equal(ssrfEvilCb.headers.get('location'), 'https://photogramapp.com/auth/telegram/complete');
  const evilPendingCookie = cookiePairFromSetCookies(extractSetCookies(ssrfEvilCb), 'pg_tg_pending');
  assert.ok(evilPendingCookie, 'Expected pending cookie');
  const evilPreview = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/avatar-preview', { headers: { Cookie: evilPendingCookie } }),
    envTg,
  );
  assert.equal(evilPreview.status, 404);
  assert.ok(!fetchedUrls.some((u) => u.includes('127.0.0.1')), 'SSRF host must never be fetched');

  const ssrfRedirectPayload = signTelegramPayload({
    id: '999002',
    first_name: 'Redir',
    username: 'redir_user',
    photo_url: 'https://t.me/i/userpic/320/redirect_ssrf.png',
    auth_date: String(nowSec),
  });
  const ssrfRedirCb = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(ssrfRedirectPayload)}`),
    envTg,
  );
  const redirPendingCookie = cookiePairFromSetCookies(extractSetCookies(ssrfRedirCb), 'pg_tg_pending');
  const redirPreview = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/avatar-preview', { headers: { Cookie: redirPendingCookie } }),
    envTg,
  );
  assert.equal(redirPreview.status, 404);
  assert.ok(!fetchedUrls.some((u) => u.includes('169.254.169.254')), 'Redirect to metadata IP must never be followed');
  console.log('5. Avatar URL allow-list & redirect SSRF defense PASSED');

  const alicePayload = signTelegramPayload({
    id: '100001',
    first_name: 'Alice',
    last_name: 'Smith',
    username: 'Alice_TG',
    photo_url: 'https://t.me/i/userpic/320/alice.png',
    auth_date: String(nowSec),
  });
  const aliceCb = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(alicePayload)}`),
    envTg,
  );
  assert.equal(aliceCb.status, 302);
  assert.equal(aliceCb.headers.get('location'), 'https://photogramapp.com/auth/telegram/complete');
  const aliceSetCookies = extractSetCookies(aliceCb);
  const alicePendingCookie = cookiePairFromSetCookies(aliceSetCookies, 'pg_tg_pending');
  assert.ok(alicePendingCookie, 'Expected pg_tg_pending cookie');
  assert.ok(aliceSetCookies.some((c) => c.includes('HttpOnly') && c.includes('SameSite=Lax') && c.includes('Secure')));

  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    const welcomeRes = await worker.fetch(
      new Request('https://photogramapp.com/auth/telegram/complete', {
        headers: { Cookie: `${alicePendingCookie}; lang=${lang}` },
      }),
      envTg,
    );
    assert.equal(welcomeRes.status, 200);
    const welcomeHtml = await welcomeRes.text();
    const welcomeCsp = welcomeRes.headers.get('content-security-policy') || '';
    assert.ok(welcomeHtml.includes('value="alice_tg"'), 'Expected prefilled lowercase TG username');
    assert.ok(welcomeHtml.includes('value="Alice Smith"'), 'Expected prefilled display name');
    assert.ok(welcomeHtml.includes('Photographer from Tashkent'), 'Expected imported bio');
    assert.ok(welcomeHtml.includes('/api/auth/telegram/avatar-preview'), 'Expected proxied avatar preview');
    assert.ok(welcomeHtml.includes('id="terms"'), 'Expected mandatory User Agreement checkbox');
    assert.ok(welcomeHtml.includes('id="password"'), 'Expected password field');
    assertScriptsNonceAndSyntax(welcomeHtml, welcomeCsp, `/auth/telegram/complete (${lang})`);
  }

  const unauthPreview = await worker.fetch(new Request('https://photogramapp.com/api/auth/telegram/avatar-preview'), envTg);
  assert.equal(unauthPreview.status, 404);

  const authPreview = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/avatar-preview', { headers: { Cookie: alicePendingCookie } }),
    envTg,
  );
  assert.equal(authPreview.status, 200);
  assert.equal(authPreview.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await authPreview.arrayBuffer()), VALID_PNG);

  const fdNoTerms = new FormData();
  fdNoTerms.append('username', 'alice_tg');
  fdNoTerms.append('display_name', 'Alice Smith');
  fdNoTerms.append('bio', 'Photographer from Tashkent');
  fdNoTerms.append('password', 'StrongPass123!');
  const noTermsRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: alicePendingCookie },
      body: fdNoTerms,
    }),
    envTg,
  );
  assert.equal(noTermsRes.status, 400);

  const fdShortPw = new FormData();
  fdShortPw.append('username', 'alice_tg');
  fdShortPw.append('display_name', 'Alice Smith');
  fdShortPw.append('bio', 'Photographer from Tashkent');
  fdShortPw.append('password', '1234567');
  fdShortPw.append('terms', '1');
  const shortPwRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: alicePendingCookie },
      body: fdShortPw,
    }),
    envTg,
  );
  assert.equal(shortPwRes.status, 400);

  const fdTampered = new FormData();
  fdTampered.append('username', 'alice_tg');
  fdTampered.append('display_name', 'Alice Smith');
  fdTampered.append('password', 'StrongPass123!');
  fdTampered.append('terms', '1');
  const tamperedRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: `${alicePendingCookie}tamper` },
      body: fdTampered,
    }),
    envTg,
  );
  assert.equal(tamperedRes.status, 401);

  const fdValid = new FormData();
  fdValid.append('username', 'alice_tg');
  fdValid.append('display_name', 'Alice Smith');
  fdValid.append('bio', 'Photographer from Tashkent');
  fdValid.append('password', 'StrongPass123!');
  fdValid.append('terms', '1');
  const completeRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: alicePendingCookie },
      body: fdValid,
    }),
    envTg,
  );
  assert.equal(completeRes.status, 201);
  const completeJson = await completeRes.json();
  assert.equal(completeJson.success, true);
  assert.ok(completeJson.user_id > 0);
  const completeCookies = extractSetCookies(completeRes);
  const aliceSessionCookie = cookiePairFromSetCookies(completeCookies, 'session');
  assert.ok(aliceSessionCookie, 'Expected session cookie after completion');
  assert.ok(completeCookies.some((c) => c.startsWith('pg_tg_pending=;') && c.includes('Max-Age=0')), 'Pending cookie must be cleared');

  const aliceRow = sqlite.prepare('SELECT username, display_name, bio, avatar_key, telegram_id, password_hash, link_previews_enabled FROM users WHERE id = ?').get(completeJson.user_id);
  assert.equal(aliceRow.username, 'alice_tg');
  assert.equal(aliceRow.display_name, 'Alice Smith');
  assert.equal(aliceRow.bio, 'Photographer from Tashkent');
  assert.equal(aliceRow.telegram_id, '100001');
  assert.equal(Number(aliceRow.link_previews_enabled), 1, 'Expected link_previews_enabled=1 by default for Telegram signup');
  assert.ok(aliceRow.avatar_key && r2Store.has(aliceRow.avatar_key), 'Expected avatar uploaded to R2');
  assert.ok(/^[0-9]+:[a-f0-9]+:[a-f0-9]+$/.test(aliceRow.password_hash), 'Expected PBKDF2 password hash');

  const feedCheck = await worker.fetch(
    new Request('https://photogramapp.com/feed', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(feedCheck.status, 200);

  const pwLoginFd = new FormData();
  pwLoginFd.append('login', 'alice_tg');
  pwLoginFd.append('password', 'StrongPass123!');
  const pwLoginRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/login', {
      method: 'POST',
      headers: { Origin: 'https://photogramapp.com', 'Sec-Fetch-Site': 'same-origin' },
      body: pwLoginFd,
    }),
    envTg,
  );
  assert.equal(pwLoginRes.status, 200);
  console.log('6. New Telegram signup (username, name, bio, avatar R2, terms, password, session) PASSED');

  const reloginPayload = signTelegramPayload({
    id: '100001',
    first_name: 'Different Name',
    username: 'other_handle',
    auth_date: String(nowSec),
  });
  const reloginRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(reloginPayload)}`),
    envTg,
  );
  assert.equal(reloginRes.status, 302);
  assert.equal(reloginRes.headers.get('location'), 'https://photogramapp.com/feed');
  assert.ok(cookiePairFromSetCookies(extractSetCookies(reloginRes), 'session'), 'Expected direct session on relogin');
  const aliceAfterRelogin = sqlite.prepare('SELECT display_name, username FROM users WHERE telegram_id = ?').get('100001');
  assert.equal(aliceAfterRelogin.display_name, 'Alice Smith');
  assert.equal(aliceAfterRelogin.username, 'alice_tg');
  console.log('7. Existing Telegram account 1-click relogin without overwriting profile PASSED');

  const takenPayload = signTelegramPayload({
    id: '100002',
    first_name: 'Bob',
    username: 'alice_tg',
    auth_date: String(nowSec),
  });
  const takenCb = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(takenPayload)}`),
    envTg,
  );
  assert.equal(takenCb.status, 302);
  assert.equal(takenCb.headers.get('location'), 'https://photogramapp.com/auth/telegram/complete');
  const bobPendingCookie = cookiePairFromSetCookies(extractSetCookies(takenCb), 'pg_tg_pending');
  const bobWelcome = await worker.fetch(
    new Request('https://photogramapp.com/auth/telegram/complete', { headers: { Cookie: `${bobPendingCookie}; lang=ru` } }),
    envTg,
  );
  assert.equal(bobWelcome.status, 200);
  const bobHtml = await bobWelcome.text();
  assert.ok(bobHtml.includes('id="username" value=""'), 'Taken username must NOT be prefilled');
  assert.ok(bobHtml.includes('is-warn') && bobHtml.includes('@alice_tg'), 'Expected taken username warning');

  const fdConflict = new FormData();
  fdConflict.append('username', 'alice_tg');
  fdConflict.append('display_name', 'Bob');
  fdConflict.append('password', 'BobPass1234!');
  fdConflict.append('terms', '1');
  const conflictRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: bobPendingCookie },
      body: fdConflict,
    }),
    envTg,
  );
  assert.equal(conflictRes.status, 409);

  const fdBobOk = new FormData();
  fdBobOk.append('username', 'bob_new_tg');
  fdBobOk.append('display_name', 'Bob');
  fdBobOk.append('password', 'BobPass1234!');
  fdBobOk.append('terms', '1');
  const bobDone = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: bobPendingCookie },
      body: fdBobOk,
    }),
    envTg,
  );
  assert.equal(bobDone.status, 201);
  console.log('8. Taken Telegram username fallback & conflict handling PASSED');

  mockAiResponse = { response: 'YES' };
  const nsfwPayload = signTelegramPayload({
    id: '100003',
    first_name: 'Charlie',
    username: 'charlie_tg',
    photo_url: 'https://t.me/i/userpic/320/nsfw.png',
    auth_date: String(nowSec),
  });
  const nsfwCb = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram?${toQuery(nsfwPayload)}`),
    envTg,
  );
  const charliePending = cookiePairFromSetCookies(extractSetCookies(nsfwCb), 'pg_tg_pending');
  const fdCharlie = new FormData();
  fdCharlie.append('username', 'charlie_tg');
  fdCharlie.append('display_name', 'Charlie');
  fdCharlie.append('password', 'CharliePass99!');
  fdCharlie.append('terms', '1');
  const charlieRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/telegram/complete', {
      method: 'POST',
      headers: { Cookie: charliePending },
      body: fdCharlie,
    }),
    envTg,
  );
  assert.equal(charlieRes.status, 201);
  const charlieJson = await charlieRes.json();
  const charlieRow = sqlite.prepare('SELECT avatar_key FROM users WHERE id = ?').get(charlieJson.user_id);
  assert.ok(!charlieRow.avatar_key, '18+ rejected Telegram avatar must not be saved');
  console.log('9. 18+ moderation rejection of Telegram avatar (graceful skip) PASSED');

  for (const addRoute of ['/login?add=1', '/register?add=1']) {
    const addPageWhenTgLoggedIn = await worker.fetch(
      new Request(`https://photogramapp.com${addRoute}`, {
        headers: { Cookie: aliceSessionCookie },
      }),
      envTg,
    );
    assert.equal(addPageWhenTgLoggedIn.status, 200);
    const addHtml = await addPageWhenTgLoggedIn.text();
    assert.ok(
      !addHtml.includes('id="telegramLoginWrap"') && !addHtml.includes('data-telegram-login='),
      `${addRoute} must hide Telegram widget when device already has a Telegram-linked account`,
    );
  }

  const addSameTgPayload = signTelegramPayload({
    id: '100001',
    first_name: 'Alice',
    username: 'alice_tg',
    auth_date: String(nowSec),
  });
  const addSameTgRes = await worker.fetch(
    new Request(`https://photogramapp.com/auth/telegram/add?${toQuery(addSameTgPayload)}`, {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(addSameTgRes.status, 302);
  assert.equal(addSameTgRes.headers.get('location'), 'https://photogramapp.com/login?add=1&tg_err=already_added');

  const regFd = new FormData();
  regFd.append('username', 'regular_no_tg');
  regFd.append('display_name', 'Regular User');
  regFd.append('password', 'RegularPass123!');
  regFd.append('terms', '1');
  const regRes = await worker.fetch(
    new Request('https://photogramapp.com/api/auth/register', {
      method: 'POST',
      headers: { Origin: 'https://photogramapp.com', 'Sec-Fetch-Site': 'same-origin' },
      body: regFd,
    }),
    envTg,
  );
  assert.equal(regRes.status, 201);
  const regularSessionCookie = cookiePairFromSetCookies(extractSetCookies(regRes), 'session');
  assert.ok(regularSessionCookie, 'Expected regular account session cookie');

  for (const addRoute of ['/login?add=1', '/register?add=1']) {
    const addPageRegular = await worker.fetch(
      new Request(`https://photogramapp.com${addRoute}`, {
        headers: { Cookie: regularSessionCookie },
      }),
      envTg,
    );
    assert.equal(addPageRegular.status, 200);
    const addRegularHtml = await addPageRegular.text();
    assert.ok(
      addRegularHtml.includes('data-auth-url="https://photogramapp.com/auth/telegram/add"'),
      `${addRoute} must still show Telegram widget when device has no Telegram-linked account`,
    );
  }
  console.log('10. Hide Telegram widget in add-account mode when device already has Telegram account PASSED');

  const addFromProfileRes = await worker.fetch(
    new Request('https://photogramapp.com/login?add=1&returnTo=%2Fprofile', {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(addFromProfileRes.status, 200);
  const addFromProfileHtml = await addFromProfileRes.text();
  assert.ok(addFromProfileHtml.includes('href="/profile" class="auth-back-link"'), 'Back arrow must return to /profile');
  assert.ok(addFromProfileHtml.includes('href="/register?add=1&returnTo=%2Fprofile"'), 'Register link must preserve returnTo=/profile');

  const regFromProfileRes = await worker.fetch(
    new Request('https://photogramapp.com/register?add=1&returnTo=%2Fprofile', {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(regFromProfileRes.status, 200);
  const regFromProfileHtml = await regFromProfileRes.text();
  assert.ok(regFromProfileHtml.includes('href="/profile" class="auth-back-link"'), 'Register back arrow must return to /profile');
  assert.ok(regFromProfileHtml.includes('href="/login?add=1&returnTo=%2Fprofile"'), 'Login link must preserve returnTo=/profile');

  const addFromAccListRes = await worker.fetch(
    new Request('https://photogramapp.com/login?add=1&returnTo=%2Faccountlist', {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(addFromAccListRes.status, 200);
  const addFromAccListHtml = await addFromAccListRes.text();
  assert.ok(addFromAccListHtml.includes('href="/accountlist" class="auth-back-link"'), 'Back arrow from /accountlist must return to /accountlist');

  for (const evilReturn of ['https://evil.com', '//evil.com', '/\\evil.com', '/login?add=1']) {
    const evilRetRes = await worker.fetch(
      new Request(`https://photogramapp.com/login?add=1&returnTo=${encodeURIComponent(evilReturn)}`, {
        headers: { Cookie: aliceSessionCookie },
      }),
      envTg,
    );
    const evilRetHtml = await evilRetRes.text();
    assert.ok(evilRetHtml.includes('href="/accountlist" class="auth-back-link"'), `Unsafe returnTo "${evilReturn}" must fall back to /accountlist`);
  }

  const profileRes = await worker.fetch(
    new Request('https://photogramapp.com/u/alice_tg', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(profileRes.status, 200);
  const profileHtml = await profileRes.text();
  assert.ok(profileHtml.includes('href="/login?add=1&amp;returnTo=%2Fprofile"'), 'Profile switcher Add Account must pass returnTo=/profile');

  const accListRes = await worker.fetch(
    new Request('https://photogramapp.com/accountlist', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  const accListHtml = await accListRes.text();
  assert.ok(accListHtml.includes('href="/login?add=1&amp;returnTo=%2Faccountlist"'), 'Accountlist Add Account must pass returnTo=/accountlist');
  assert.ok(accListHtml.includes('href="/settings" class="settings-back-btn"'), 'Accountlist back arrow must return to /settings');
  console.log('11. Exact-origin Back navigation (Profile vs AccountList vs Settings) & Open-Redirect guard PASSED');

  const wwwRedir = await worker.fetch(new Request('https://www.photogramapp.com/u/alice_tg?tab=1'), envTg);
  assert.equal(wwwRedir.status, 301);
  assert.equal(wwwRedir.headers.get('location'), 'https://photogramapp.com/u/alice_tg?tab=1');

  const pagesRedir = await worker.fetch(new Request('https://photogramapp.pages.dev/login?lang=en'), envTg);
  assert.equal(pagesRedir.status, 301);
  assert.equal(pagesRedir.headers.get('location'), 'https://photogramapp.com/login?lang=en');

  const slashOpenRedir = await worker.fetch(new Request('https://photogramapp.pages.dev///evil.com/x'), envTg);
  assert.equal(slashOpenRedir.status, 301);
  assert.equal(slashOpenRedir.headers.get('location'), 'https://photogramapp.com/evil.com/x');

  const postRedir = await worker.fetch(
    new Request('https://photogramapp.pages.dev/api/auth/login', { method: 'POST' }),
    envTg,
  );
  assert.equal(postRedir.status, 308);
  assert.equal(postRedir.headers.get('location'), 'https://photogramapp.com/api/auth/login');

  const previewRes = await worker.fetch(new Request('https://abc12345.photogramapp.pages.dev/login'), envTg);
  assert.equal(previewRes.status, 200);
  console.log('12. Canonical domain 301/308 redirects (www + pages.dev -> photogramapp.com) & preview preservation PASSED');

  console.log('\nALL TELEGRAM AUTH TESTS PASSED.');
} finally {
  globalThis.fetch = originalFetch;
}
