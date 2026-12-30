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
const TG_STATE = 'a1'.repeat(16);
const worker = {
  fetch(request, env, ctx) {
    if (!/^\/auth\/telegram(\/add)?$/.test(new URL(request.url).pathname)) return workerMod.default.fetch(request, env, ctx);
    const url = new URL(request.url);
    url.searchParams.set('state', TG_STATE);
    const headers = new Headers(request.headers);
    headers.set('Cookie', [headers.get('Cookie'), `pg_tg_state=${TG_STATE}`].filter(Boolean).join('; '));
    return workerMod.default.fetch(new Request(url, { headers }), env, ctx);
  },
};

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
    PASSWORD_PEPPER: 'unit-test-pepper-value',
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
          writeHttpMetadata(headers) {
            if (item.httpMetadata?.contentType) headers.set('content-type', item.httpMetadata.contentType);
          },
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
      if (/type=["']application\/ld\+json["']/i.test(attrs)) {
        JSON.parse(body);
      } else {
        new Function(body);
      }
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
  assert.ok(!loginNoTgHtml.includes('id="telegramLoginBtn"') && !loginNoTgHtml.includes('data-telegram-login='), 'Telegram must not be offered when unconfigured');
  assert.ok(!loginNoTgCsp.includes('telegram.org'), 'CSP must not include telegram.org when unconfigured');
  assertScriptsNonceAndSyntax(loginNoTgHtml, loginNoTgCsp, '/login (no tg)');
  console.log('2. Hidden widget & strict CSP when Telegram unconfigured PASSED');

  const envTg = makeEnv(true);
  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    const headers = { Cookie: `lang=${lang}` };
    for (const route of ['/', '/login', '/register']) {
      const res = await worker.fetch(new Request(`https://photogramapp.com${route}`, { headers }), envTg);
      assert.equal(res.status, 200);
      const html = await res.text();
      const csp = res.headers.get('content-security-policy') || '';
      assert.ok(html.includes('href="/auth/telegram/start"'), `${route} (${lang}) missing the Telegram button`);
      assert.ok(!html.includes('telegram-widget.js'), `${route} (${lang}) must not load the Telegram script next to a password`);
      assert.ok(!csp.includes('telegram.org'), `${route} CSP must not allow telegram.org`);
      assertScriptsNonceAndSyntax(html, csp, `${route} (${lang})`);
    }
    const res = await worker.fetch(new Request('https://photogramapp.com/auth/telegram/start', { headers }), envTg);
    assert.equal(res.status, 200);
    const html = await res.text();
    const csp = res.headers.get('content-security-policy') || '';
    assert.ok(html.includes('https://telegram.org/js/telegram-widget.js?22'), `(${lang}) missing widget`);
    assert.ok(!html.includes('id="password"'), `(${lang}) the Telegram page must have no password field`);
    assert.ok(html.includes(`data-telegram-login="${BOT_USERNAME}"`), `(${lang}) missing bot username`);
    assert.ok(/data-auth-url="https:\/\/photogramapp\.com\/auth\/telegram\?state=[a-f0-9]{32}"/.test(html), `(${lang}) missing auth url`);
    assert.ok(html.includes('data-request-access="write"'), `(${lang}) missing write access`);
    assert.ok(html.includes(`data-lang="${lang === 'kz' ? 'kk' : lang}"`), `(${lang}) wrong widget language`);
    assert.ok(csp.includes('https://telegram.org') && csp.includes('https://oauth.telegram.org'), `(${lang}) CSP missing Telegram`);
    assertScriptsNonceAndSyntax(html, csp, `/auth/telegram/start (${lang})`);
  }
  const noBot = await worker.fetch(new Request('https://photogramapp.com/auth/telegram/start'), envNoTg);
  assert.equal(noBot.status, 302);
  assert.ok((noBot.headers.get('location') || '').endsWith('/login'));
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
  assert.ok(/^v2:100000:[a-f0-9]+:[a-f0-9]+$/.test(aliceRow.password_hash), 'Expected v2 PBKDF2 peppered password hash');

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
      !addHtml.includes('id="telegramLoginBtn"') && !addHtml.includes('data-telegram-login='),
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
      addRegularHtml.includes('href="/auth/telegram/start?add=1&amp;returnTo=%2Faccountlist"'),
      `${addRoute} must still offer Telegram when device has no Telegram-linked account`,
    );
  }
  const openStart = async (cookie) => worker.fetch(
    new Request('https://photogramapp.com/auth/telegram/start?add=1&returnTo=%2Faccountlist', { headers: { Cookie: cookie } }),
    envTg,
  );
  assert.ok(
    /data-auth-url="https:\/\/photogramapp\.com\/auth\/telegram\/add\?state=[a-f0-9]{32}"/.test(await (await openStart(regularSessionCookie)).text()),
    'The Telegram page must add the account instead of replacing the current one',
  );
  assert.equal((await openStart(aliceSessionCookie)).status, 302, 'A device with a Telegram account must be sent back');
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
  assert.ok(profileHtml.includes('<a href="/feed" class="top-bar-title top-bar-brand">'), 'Profile logo must lead to the feed');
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

  const profDeepRes = await worker.fetch(
    new Request('https://photogramapp.com/u/alice_tg?post=1&comment=2&from=notifications', {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(profDeepRes.status, 200);
  const profDeepHtml = await profDeepRes.text();
  const bindIdx = profDeepHtml.indexOf('window.pgBindPlainEditable(viewCommentInput');
  const openDeepIdx = profDeepHtml.indexOf('openPost(targetPostBtn');
  assert.ok(bindIdx > 0 && openDeepIdx > 0 && bindIdx < openDeepIdx, 'pgBindPlainEditable must bind viewCommentInput before openPost on notification deep link');
  assert.ok(profDeepHtml.includes("typeof existingValDesc.get !== 'function'"), 'pgBindPlainEditable must replace plain own data value property');
  console.log('13. Notification deep-link comment reply input binding order & value-getter guard PASSED');

  const fetchCountBeforeLp = fetchedUrls.length;
  const expectedDescs = {
    ru: 'Делитесь фото, музыкой и личными сообщениями',
    en: 'Share photos, music, and private messages',
    uz: 'Suratlar, musiqa va shaxsiy xabarlarni ulashing',
    kz: 'Фотосуреттермен, музыкамен және жеке хабарламалармен бөлісіңіз',
  };
  for (const [lang, expectedDesc] of Object.entries(expectedDescs)) {
    const target = lang === 'en' ? 'https://www.photogramapp.com' : 'https://photogramapp.com';
    const lpRes = await worker.fetch(
      new Request(`https://photogramapp.com/api/messages/link-preview?url=${encodeURIComponent(target)}`, {
        headers: { Cookie: `${aliceSessionCookie}; lang=${lang}` },
      }),
      envTg,
    );
    assert.equal(lpRes.status, 200);
    const lpData = await lpRes.json();
    assert.equal(lpData.ok, true);
    assert.equal(lpData.preview.title, 'Photogram');
    assert.equal(lpData.preview.description, expectedDesc);
    assert.equal(lpData.preview.image, 'https://photogramapp.com/icon.jpg');
    assert.equal(lpData.preview.url, 'https://photogramapp.com/');
  }

  const lpAcceptLangRes = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/link-preview?url=https%3A%2F%2Fphotogramapp.com', {
      headers: { Cookie: aliceSessionCookie, 'Accept-Language': 'uz-UZ,uz;q=0.9' },
    }),
    envTg,
  );
  const lpAcceptData = await lpAcceptLangRes.json();
  assert.equal(lpAcceptData.preview.description, expectedDescs.uz);

  const lpImgRes = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/link-preview-img?url=https%3A%2F%2Fphotogramapp.com%2Ficon.jpg', {
      headers: { Cookie: aliceSessionCookie },
    }),
    envTg,
  );
  assert.equal(lpImgRes.status, 200);
  assert.equal(lpImgRes.headers.get('content-type'), 'image/jpeg');
  const lpImgBytes = new Uint8Array(await lpImgRes.arrayBuffer());
  assert.ok(lpImgBytes.length > 1000 && lpImgBytes[0] === 0xff && lpImgBytes[1] === 0xd8 && lpImgBytes[2] === 0xff, 'Expected valid JPEG icon bytes');
  assert.equal(fetchedUrls.length, fetchCountBeforeLp, 'Photogram self-preview & icon must not trigger external fetch');

  const botLoginRes = await worker.fetch(
    new Request('https://photogramapp.com/login', {
      headers: { 'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)' },
    }),
    envTg,
  );
  const botLoginHtml = await botLoginRes.text();
  assert.ok(botLoginHtml.includes('property="og:title" content="Photogram"'), 'Crawler OG title must be Photogram');
  assert.ok(botLoginHtml.includes(`property="og:description" content="${expectedDescs.en}"`), 'Crawler without Accept-Language must receive English OG description');
  assert.ok(botLoginHtml.includes('property="og:image" content="https://photogramapp.com/icon.jpg"'), 'Crawler must receive og:image');

  const ruBotLoginRes = await worker.fetch(
    new Request('https://photogramapp.com/login', {
      headers: { 'User-Agent': 'TelegramBot (like TwitterBot)', 'Accept-Language': 'ru-RU,ru;q=0.9' },
    }),
    envTg,
  );
  const ruBotLoginHtml = await ruBotLoginRes.text();
  assert.ok(ruBotLoginHtml.includes(`property="og:description" content="${expectedDescs.ru}"`), 'Crawler with Accept-Language: ru must receive Russian OG description');
  console.log('14. Localized Photogram link preview (4 langs + Accept-Language + in-process icon) & Open Graph tags PASSED');

  const reqUnauth = await worker.fetch(new Request('https://photogramapp.com/requests'), envTg);
  assert.equal(reqUnauth.status, 302);
  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    const reqRes = await worker.fetch(
      new Request('https://photogramapp.com/requests', { headers: { Cookie: `${aliceSessionCookie}; lang=${lang}` } }),
      envTg,
    );
    assert.equal(reqRes.status, 200);
    const reqHtml = await reqRes.text();
    const reqCsp = reqRes.headers.get('content-security-policy') || '';
    assert.ok(reqHtml.includes('id="dmRequestsList"'), '/requests missing list');
    assert.ok(reqHtml.includes('href="/messages" class="dm-requests-back-btn"'), '/requests missing back link to /messages');
    assert.ok(reqHtml.includes('id="dmRequestsManageBtn"') && reqHtml.includes('id="msgRequestsModal"'), '/requests missing inline manage modal trigger');
    assertScriptsNonceAndSyntax(reqHtml, reqCsp, `/requests (${lang})`);
  }
  const reqSubRes = await worker.fetch(
    new Request('https://photogramapp.com/requests/someuser', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(reqSubRes.status, 302);
  assert.equal(reqSubRes.headers.get('location'), 'https://photogramapp.com/requests');

  const msgEntryRes = await worker.fetch(
    new Request('https://photogramapp.com/messages', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(msgEntryRes.status, 200);
  const msgEntryHtml = await msgEntryRes.text();
  assert.ok(msgEntryHtml.includes('id="dmRequestsEntryLink"') && msgEntryHtml.includes('href="/requests"'), '/messages missing Requests entry link');

  const setReqRes = await worker.fetch(
    new Request('https://photogramapp.com/settings?open=requests&returnTo=%2Frequests', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(setReqRes.status, 200);
  const setReqHtml = await setReqRes.text();
  assert.ok(setReqHtml.includes('id="settingsMsgRequestsBtn"'), '/settings missing Message Requests row');
  assert.ok(setReqHtml.includes('id="msgRequestsModal"'), '/settings missing Message Requests modal');
  assert.ok(setReqHtml.includes('id="msgReqOptAlways" value="always" checked'), 'Default policy radio must be always');
  assert.ok(setReqHtml.includes('id="msgReqOptNever" value="never"'), '/settings missing never option');
  assert.ok(setReqHtml.includes('href="/requests" class="settings-back-btn"'), '/settings?returnTo=%2Frequests must return to /requests');

  const setEvilRes = await worker.fetch(
    new Request('https://photogramapp.com/settings?returnTo=https%3A%2F%2Fevil.com', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  const setEvilHtml = await setEvilRes.text();
  assert.ok(setEvilHtml.includes('href="/profile" class="settings-back-btn"'), '/settings unsafe returnTo must fall back to /profile');
  console.log('15. Message Requests Phase 1 frontend (/requests, /messages entry, /settings modal & returnTo) PASSED');

  const reqMigSql = fs.readFileSync(path.join(root, 'src/db/migrations/2026-12-18_message_requests.sql'), 'utf8');
  for (const col of ['message_requests_policy', 'request_status', 'request_sender_id']) {
    assert.ok(pgSchema.includes(col) && sqliteSchema.includes(col) && reqMigSql.includes(col), `Missing ${col} in schema/migration`);
  }
  assert.ok(!/\bDROP\b|\bTRUNCATE\b/i.test(reqMigSql), 'Message requests migration must be non-destructive');

  const bobSessionCookie = cookiePairFromSetCookies(extractSetCookies(bobDone), 'session');
  const charlieSessionCookie = cookiePairFromSetCookies(extractSetCookies(charlieRes), 'session');
  const bobId = (await bobDone.json()).user_id;
  const charlieId = charlieJson.user_id;
  const aliceId = completeJson.user_id;

  const badPolicyRes = await worker.fetch(
    new Request('https://photogramapp.com/api/settings/message-requests', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ policy: 'everyone' }),
    }),
    envTg,
  );
  assert.equal(badPolicyRes.status, 400);

  const setNeverRes = await worker.fetch(
    new Request('https://photogramapp.com/api/settings/message-requests', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ policy: 'never' }),
    }),
    envTg,
  );
  assert.equal(setNeverRes.status, 200);
  const bobSettingsAfter = await (await worker.fetch(new Request('https://photogramapp.com/settings', { headers: { Cookie: bobSessionCookie } }), envTg)).text();
  assert.ok(bobSettingsAfter.includes('id="msgReqOptNever" value="never" checked'), 'Bob settings must reflect persisted never policy');

  const aliceToBobPage = await (await worker.fetch(new Request('https://photogramapp.com/messages/bob_new_tg', { headers: { Cookie: aliceSessionCookie } }), envTg)).text();
  assert.ok(aliceToBobPage.includes('id="dmReqDisabledNotice">'), 'Expected visible disabled notice when recipient policy is never');

  const aliceStartBobBlocked = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/start', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ user_id: bobId }),
    }),
    envTg,
  );
  assert.equal(aliceStartBobBlocked.status, 403);
  assert.equal((await aliceStartBobBlocked.json()).code, 'REQUESTS_DISABLED');

  sqlite.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(bobId, aliceId);
  const aliceStartBobAllowed = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/start', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ user_id: bobId }),
    }),
    envTg,
  );
  assert.equal(aliceStartBobAllowed.status, 200);
  assert.equal((await aliceStartBobAllowed.json()).request_status, 'accepted');

  const aliceStartCharlie = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/start', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ user_id: charlieId }),
    }),
    envTg,
  );
  assert.equal(aliceStartCharlie.status, 200);
  const acData = await aliceStartCharlie.json();
  assert.equal(acData.request_status, 'pending');
  const pendingConvId = acData.conversation_id;

  const insMsg = sqlite.prepare(
    "INSERT INTO messages (conversation_id, sender_id, body, image_key, is_encrypted, sender_device_id, ciphertext_envelope) VALUES (?, ?, 'hi charlie', '', 0, 0, '')",
  ).run(pendingConvId, aliceId);
  sqlite.prepare("UPDATE conversations SET last_message_id = ?, last_message_at = datetime('now') WHERE id = ?").run(Number(insMsg.lastInsertRowid), pendingConvId);

  const charlieConvs = await (await worker.fetch(new Request('https://photogramapp.com/api/messages/conversations', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.ok(!charlieConvs.conversations.some((c) => c.id === pendingConvId), 'Pending incoming request must stay out of main /messages list');
  const charlieUnread = await (await worker.fetch(new Request('https://photogramapp.com/api/messages/unread', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.equal(Number(charlieUnread.count || charlieUnread.unread || 0), 0, 'Pending incoming request must not increment main unread badge');

  const charlieReqs = await (await worker.fetch(new Request('https://photogramapp.com/api/requests', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.equal(charlieReqs.count, 1);
  assert.equal(charlieReqs.requests[0].other_username, 'alice_tg');

  const charlieOpenViaMsg = await worker.fetch(new Request('https://photogramapp.com/messages/alice_tg', { headers: { Cookie: charlieSessionCookie } }), envTg);
  assert.equal(charlieOpenViaMsg.status, 302);
  assert.equal(charlieOpenViaMsg.headers.get('location'), 'https://photogramapp.com/requests/alice_tg');

  const charlieOpenReqPage = await worker.fetch(new Request('https://photogramapp.com/requests/alice_tg', { headers: { Cookie: charlieSessionCookie } }), envTg);
  assert.equal(charlieOpenReqPage.status, 200);
  const charlieReqHtml = await charlieOpenReqPage.text();
  assert.ok(charlieReqHtml.includes('id="dmReqAcceptBtn"') && charlieReqHtml.includes('id="dmReqDeleteBtn"'), 'Request page must render Accept & Delete buttons');

  await worker.fetch(
    new Request('https://photogramapp.com/api/messages/read', {
      method: 'POST',
      headers: { Cookie: charlieSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ conversation_id: pendingConvId }),
    }),
    envTg,
  );
  const msgReadRow = sqlite.prepare('SELECT read_at FROM messages WHERE id = ?').get(Number(insMsg.lastInsertRowid));
  assert.equal(msgReadRow.read_at, null, 'Pending request message must NOT be marked read before acceptance');

  for (const attackerCookie of [aliceSessionCookie, bobSessionCookie]) {
    const idorAccept = await worker.fetch(
      new Request('https://photogramapp.com/api/requests/accept', {
        method: 'POST',
        headers: { Cookie: attackerCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
        body: JSON.stringify({ conversation_id: pendingConvId }),
      }),
      envTg,
    );
    assert.equal(idorAccept.status, 403, 'Sender or third party must NOT accept a pending request');
  }

  const acceptRes = await worker.fetch(
    new Request('https://photogramapp.com/api/requests/accept', {
      method: 'POST',
      headers: { Cookie: charlieSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ conversation_id: pendingConvId }),
    }),
    envTg,
  );
  assert.equal(acceptRes.status, 200);
  assert.equal((await acceptRes.json()).redirect, '/messages/alice_tg');

  const charlieConvsAfter = await (await worker.fetch(new Request('https://photogramapp.com/api/messages/conversations', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.ok(charlieConvsAfter.conversations.some((c) => c.id === pendingConvId), 'Accepted request must move to main /messages list');
  const charlieReqsAfter = await (await worker.fetch(new Request('https://photogramapp.com/api/requests', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.equal(charlieReqsAfter.count, 0);

  const bobStartCharlie = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/start', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ user_id: charlieId }),
    }),
    envTg,
  );
  const bcConvId = (await bobStartCharlie.json()).conversation_id;
  const delRes = await worker.fetch(
    new Request('https://photogramapp.com/api/requests/delete', {
      method: 'POST',
      headers: { Cookie: charlieSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ conversation_id: bcConvId }),
    }),
    envTg,
  );
  assert.equal(delRes.status, 200);
  const charlieReqsAfterDel = await (await worker.fetch(new Request('https://photogramapp.com/api/requests', { headers: { Cookie: charlieSessionCookie } }), envTg)).json();
  assert.equal(charlieReqsAfterDel.count, 0);
  console.log('16. Message Requests Phase 2 backend (policy, follow bypass, pending gating, no read_at, IDOR, accept, delete) PASSED');

  const settingsLogoutCheck = await (await worker.fetch(new Request('https://photogramapp.com/settings', { headers: { Cookie: aliceSessionCookie } }), envTg)).text();
  const unsubStart = settingsLogoutCheck.indexOf('window.unsubscribePushNotifications = async function()');
  const unsubChunk = settingsLogoutCheck.slice(unsubStart, unsubStart + 1400);
  assert.ok(unsubChunk.includes('getRegistration()') && !unsubChunk.includes('serviceWorker.ready'), 'unsubscribePushNotifications must not hang on navigator.serviceWorker.ready');
  console.log('17. Logout/account-remove non-blocking Service Worker unsubscribe guard PASSED');

  sqlite.prepare('DELETE FROM conversations WHERE id = ?').run(bcConvId);
  const insDev = sqlite.prepare(
    `INSERT OR IGNORE INTO e2ee_devices (user_id, device_id, registration_id, identity_key_pub, signed_prekey_id, signed_prekey_pub, signed_prekey_sig, approval_status, is_primary)
     VALUES (?, ?, 1, 'PUBKEY', 1, 'SPK', 'SIG', 'approved', 1)`,
  );
  insDev.run(bobId, 101);
  insDev.run(charlieId, 201);

  const send1Res = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/send', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({
        target_user_id: charlieId,
        sender_device_id: 101,
        envelopes: [{ u: charlieId, d: 201, t: 3, b: 'AAAA' }],
      }),
    }),
    envTg,
  );
  assert.equal(send1Res.status, 201, 'First pending request message must succeed');
  const send1Json = await send1Res.json();
  assert.equal(send1Json.request_status, 'pending');
  const reqMsg1Id = Number(send1Json.message.id);
  const reqConvId = Number(send1Json.conversation_id);

  sqlite.prepare(
    `INSERT INTO message_history_copies (message_id, user_id, conversation_id, key_version, edit_version, iv_b64, ciphertext_b64)
     VALUES (?, ?, ?, 1, 0, 'IVTEST123456', 'CTTEST123456')`,
  ).run(reqMsg1Id, charlieId, reqConvId);

  const charlieEncReqHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/requests/bob_new_tg', { headers: { Cookie: charlieSessionCookie } }), envTg)
  ).text();
  assert.ok(charlieEncReqHtml.includes('CTTEST123456'), '/requests page must attach history_copy to encrypted request messages');
  assert.ok(charlieEncReqHtml.includes('"previews":['), '/requests page must pass encrypted sidebar preview metadata');
  assert.ok(charlieEncReqHtml.includes('id="dmReqE2eeBanner"'), '/requests page must render pending device E2EE banner slot');
  assert.ok(charlieEncReqHtml.includes('e2eeNotForThisDevice'), '/requests page must pass NOT_FOR_THIS_DEVICE fallback text');

  const bobPendingPage = await (
    await worker.fetch(new Request('https://photogramapp.com/messages/charlie_tg', { headers: { Cookie: bobSessionCookie } }), envTg)
  ).text();
  assert.ok(bobPendingPage.includes('id="dmComposeForm" style="display:none;"'), 'Sender composer must be hidden while pending request awaits acceptance');
  assert.ok(bobPendingPage.includes('id="dmReqDisabledNotice">'), 'Sender pending notice must be visible');
  assert.ok(bobPendingPage.includes('"requestPendingAwaiting":true'), 'Client state must flag requestPendingAwaiting=true');

  const bobListPending = await (
    await worker.fetch(new Request(`https://photogramapp.com/api/messages/list?conversation_id=${reqConvId}`, { headers: { Cookie: bobSessionCookie } }), envTg)
  ).json();
  assert.equal(bobListPending.request_status, 'pending');
  assert.equal(bobListPending.request_pending_awaiting, true);

  const send2Res = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/send', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({
        conversation_id: reqConvId,
        sender_device_id: 101,
        envelopes: [{ u: charlieId, d: 201, t: 3, b: 'BBBB' }],
      }),
    }),
    envTg,
  );
  assert.equal(send2Res.status, 403, 'Second message while request pending must be blocked');
  assert.equal((await send2Res.json()).code, 'REQUEST_PENDING');

  const editPendingRes = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/edit', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({
        message_id: reqMsg1Id,
        sender_device_id: 101,
        envelopes: [{ u: charlieId, d: 201, t: 3, b: 'CCCC' }],
      }),
    }),
    envTg,
  );
  assert.equal(editPendingRes.status, 403, 'Edit while request pending must be blocked');
  assert.equal((await editPendingRes.json()).code, 'REQUEST_PENDING');

  for (const forBoth of [true, false]) {
    const delPendingRes = await worker.fetch(
      new Request('https://photogramapp.com/api/messages/delete', {
        method: 'POST',
        headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
        body: JSON.stringify({ message_id: reqMsg1Id, for_both: forBoth }),
      }),
      envTg,
    );
    assert.equal(delPendingRes.status, 403, `Delete (for_both=${forBoth}) while request pending must be blocked`);
    assert.equal((await delPendingRes.json()).code, 'REQUEST_PENDING');
  }

  const acceptBcRes = await worker.fetch(
    new Request('https://photogramapp.com/api/requests/accept', {
      method: 'POST',
      headers: { Cookie: charlieSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ conversation_id: reqConvId }),
    }),
    envTg,
  );
  assert.equal(acceptBcRes.status, 200);

  const bobListAccepted = await (
    await worker.fetch(new Request(`https://photogramapp.com/api/messages/list?conversation_id=${reqConvId}`, { headers: { Cookie: bobSessionCookie } }), envTg)
  ).json();
  assert.equal(bobListAccepted.request_status, 'accepted');
  assert.equal(bobListAccepted.request_pending_awaiting, false);

  const sendAfterAccept = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/send', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({
        conversation_id: reqConvId,
        sender_device_id: 101,
        envelopes: [{ u: charlieId, d: 201, t: 3, b: 'DDDD' }],
      }),
    }),
    envTg,
  );
  assert.equal(sendAfterAccept.status, 201);
  const sendAfterJson = await sendAfterAccept.json();
  assert.equal(sendAfterJson.request_status, 'accepted');
  const reqMsg2Id = Number(sendAfterJson.message.id);

  const editAfterAccept = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/edit', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({
        message_id: reqMsg1Id,
        sender_device_id: 101,
        envelopes: [{ u: charlieId, d: 201, t: 3, b: 'EEEE' }],
      }),
    }),
    envTg,
  );
  assert.equal(editAfterAccept.status, 200);

  const delAfterAccept = await worker.fetch(
    new Request('https://photogramapp.com/api/messages/delete', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' },
      body: JSON.stringify({ message_id: reqMsg2Id, for_both: true }),
    }),
    envTg,
  );
  assert.equal(delAfterAccept.status, 200);
  console.log('18. Pending request 1-message sender lock (send/edit/delete 403 -> unlock on accept) & /requests E2EE history_copy/preview/banner PASSED');

  assert.ok(
    bobPendingPage.includes("var sidebarTabsBar = document.getElementById('dmSidebarTabsBar');")
      && bobPendingPage.includes("sidebarTabsBar.style.display = 'none';"),
    'DM sidebar tabs bar must hide when search results are visible',
  );
  console.log('19. DM sidebar tabs bar hides during user search PASSED');

  const appCssText = fs.readFileSync(path.join(root, 'src/styles.ts'), 'utf8');
  assert.ok(
    appCssText.includes('.dm-msg-bubble.img-only {')
      && !/img-only[^{}]*\{[^}]*background: transparent/.test(appCssText),
    'Photo and GIF messages must keep the bubble background',
  );
  console.log('20. Photo & GIF messages keep the bubble background PASSED');

  const badPostRes = await worker.fetch(new Request('https://photogramapp.com/api/posts/get?id=abc'), envTg);
  assert.equal(badPostRes.status, 400);
  const missPostRes = await worker.fetch(new Request('https://photogramapp.com/api/posts/get?id=999999'), envTg);
  assert.equal(missPostRes.status, 404);
  const insPost = sqlite.prepare(
    "INSERT INTO posts (user_id, image_key, caption, image_width, image_height) VALUES (?, 'posts/test_modal.webp', 'Modal caption', 1080, 1350)",
  ).run(aliceId);
  const testPostId = Number(insPost.lastInsertRowid);
  const getPostBob = await (
    await worker.fetch(new Request(`https://photogramapp.com/api/posts/get?id=${testPostId}`, { headers: { Cookie: bobSessionCookie } }), envTg)
  ).json();
  assert.equal(getPostBob.ok, true);
  assert.equal(getPostBob.post.id, testPostId);
  assert.equal(getPostBob.post.author_username, 'alice_tg');
  assert.equal(getPostBob.post.img, `/media/${encodeURIComponent('posts/test_modal.webp')}?v=full`);
  assert.equal(getPostBob.post.can_edit, false);
  assert.equal(getPostBob.post.can_delete, false);
  const getPostAlice = await (
    await worker.fetch(new Request(`https://photogramapp.com/api/posts/get?id=${testPostId}`, { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json();
  assert.equal(getPostAlice.post.can_edit, true);
  assert.equal(getPostAlice.post.can_delete, true);

  for (const pagePath of ['/messages', '/notifications', '/activity', '/exploremusic?trackId=123', '/exploretag?tag=test', '/u/alice_tg']) {
    const pHtml = await (
      await worker.fetch(new Request(`https://photogramapp.com${pagePath}`, { headers: { Cookie: bobSessionCookie } }), envTg)
    ).text();
    assert.ok(pHtml.includes('id="viewPostModal"'), `${pagePath} must render #viewPostModal`);
    assert.ok(pHtml.includes('else closedResetTimer = setTimeout(resetClosedView, 320);') && pHtml.includes('!fromPop && !window.__pgClosingByBack && chatReturnTarget'), `${pagePath}: a closing post must keep its scroll position until it is hidden`);
    assert.ok(pHtml.includes('window.openPostModalById'), `${pagePath} must expose openPostModalById`);
    assert.ok((pHtml.match(/id="appShareSheet"/g) || []).length === 1, `${pagePath} must render #appShareSheet exactly once`);
  }
  console.log('21. Shared in-place post modal (GET /api/posts/get, permissions, 6 pages, no duplicate share sheet) PASSED');

  const unauthStoryPub = await worker.fetch(new Request('https://photogramapp.com/publishstories'), envTg);
  assert.equal(unauthStoryPub.status, 302);
  const unauthStoryCam = await worker.fetch(new Request('https://photogramapp.com/publishmenu?mode=story'), envTg);
  assert.equal(unauthStoryCam.status, 302);

  for (const langCode of ['ru', 'en', 'uz', 'kz']) {
    const langCookie = `${aliceSessionCookie}; lang=${langCode}`;
    const feedHtml = await (
      await worker.fetch(new Request('https://photogramapp.com/feed', { headers: { Cookie: langCookie } }), envTg)
    ).text();
    assert.ok(feedHtml.includes('id="storiesTray"'), `/feed (${langCode}) must render #storiesTray`);
    assert.ok(feedHtml.includes('id="followedStoriesTray"'), `/feed (${langCode}) must render #followedStoriesTray`);
    assert.ok(feedHtml.includes('id="ownStoryRingWrap"'), `/feed (${langCode}) must render #ownStoryRingWrap`);
    assert.ok(feedHtml.includes('href="/publishmenu?mode=story"'), `/feed (${langCode}) must link + button to story camera`);
    assert.ok(feedHtml.includes('id="storyViewerModal"'), `/feed (${langCode}) must render #storyViewerModal in place`);
    assert.ok(feedHtml.includes('window.openStoryViewer'), `/feed (${langCode}) must expose window.openStoryViewer`);

    const camHtml = await (
      await worker.fetch(new Request('https://photogramapp.com/publishmenu?mode=story', { headers: { Cookie: langCookie } }), envTg)
    ).text();
    assert.ok(camHtml.includes('data-story-mode="1"'), `/publishmenu?mode=story (${langCode}) must enable story mode`);
    assert.ok(camHtml.includes('id="pmStoryGalleryBtn"'), `/publishmenu?mode=story (${langCode}) must render gallery preview button`);
    assert.ok(!camHtml.includes('id="pmModeMenu"'), `/publishmenu?mode=story (${langCode}) must hide bottom PHOTOGRAM MENU bar`);

    const pubStoryHtml = await (
      await worker.fetch(new Request('https://photogramapp.com/publishstories', { headers: { Cookie: langCookie } }), envTg)
    ).text();
    assert.ok(pubStoryHtml.includes('id="psStage"'), `/publishstories (${langCode}) must render #psStage`);
    assert.ok(pubStoryHtml.includes('id="psAmbient"') && pubStoryHtml.includes('ctx.drawImage(ambientCanvas'), `/publishstories (${langCode}) must fill empty space with a blurred photo in preview and export`);
    assert.ok(pubStoryHtml.includes('closeModal(true)'), `/publishstories (${langCode}) must close the swiped music sheet from where it is`);
    assert.ok(pubStoryHtml.includes('id="psPublishBtn"'), `/publishstories (${langCode}) must render #psPublishBtn`);
    assert.ok(pubStoryHtml.includes('id="psMusicBtn"'), `/publishstories (${langCode}) must render #psMusicBtn`);
    assert.ok(pubStoryHtml.includes('id="psTextBtn"'), `/publishstories (${langCode}) must render #psTextBtn`);
    assert.ok(pubStoryHtml.includes('id="chooseMusicModal"'), `/publishstories (${langCode}) must render #chooseMusicModal`);
    assert.ok(pubStoryHtml.includes('id="psTextOverlay"'), `/publishstories (${langCode}) must render #psTextOverlay`);
    assert.ok(pubStoryHtml.includes('id="psTrashZone"'), `/publishstories (${langCode}) must render #psTrashZone`);
    assert.ok(feedHtml.includes('id="storyViewerMusicLink"'), `/feed (${langCode}) must render #storyViewerMusicLink`);
    assert.ok(feedHtml.includes('id="storyViewerMuteBtn"'), `/feed (${langCode}) must render #storyViewerMuteBtn`);

    for (const [label, pageHtml] of [['feed', feedHtml], ['storyCam', camHtml], ['publishstories', pubStoryHtml]]) {
      const m = pageHtml.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(m && m[1], `${label} (${langCode}) must contain appPageScript`);
      new Function(m[1]);
    }
  }
  assert.ok(appCssText.includes('grid-column: 3;'), 'Flash button slot must stay pinned to column 3');
  assert.ok(appCssText.includes('linear-gradient(135deg, #4FB8FF 0%, #FF7A9C 55%, #FFC25C 100%)'), 'Story ring must match Photogram logo gradient');
  assert.ok(appCssText.includes('.pg-story-avatar-ring.is-seen {') && appCssText.includes('.story-ring-wrap.has-story.is-seen {'), 'Seen story ring must turn pure gray');
  assert.ok(appCssText.includes('.pg-story-avatar-ring {'), 'Global story avatar ring CSS must exist');
  const feedStoryCheck = await (
    await worker.fetch(new Request('https://photogramapp.com/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(feedStoryCheck.includes('var STORY_DURATION = 15000;'), 'Story viewer duration must be 15 seconds');
  assert.ok(feedStoryCheck.includes("if (likeBtn) likeBtn.style.display = isOwn ? 'none' : 'flex';"), 'Story viewer must hide Like button on own stories');
  assert.ok(feedStoryCheck.includes('function markStorySeen(') && feedStoryCheck.includes('function areAllStoriesSeen('), 'Story viewer must track seen state per story');
  assert.ok(feedStoryCheck.includes('suppressNextTap = true;') && feedStoryCheck.includes('replyBlurredAt'), 'Story viewer must suppress tap nav when closing menu or blurring reply input');
  for (const globalPage of ['/u/alice_tg', '/messages', '/explore', '/notifications']) {
    const gHtml = await (
      await worker.fetch(new Request(`https://photogramapp.com${globalPage}`, { headers: { Cookie: aliceSessionCookie } }), envTg)
    ).text();
    assert.ok(gHtml.includes('id="storyViewerModal"'), `${globalPage} must include global #storyViewerModal`);
    assert.ok(gHtml.includes('window.pgStories = {'), `${globalPage} must include global window.pgStories manager`);
    if (globalPage === '/u/alice_tg') {
      assert.ok(gHtml.includes('id="avatarBox" data-story-user-id='), 'Profile #avatarBox must carry data-story-user-id');
    }
    assert.ok((gHtml.match(/id="appShareSheet"/g) || []).length === 1, `${globalPage} must render #appShareSheet exactly once`);
    assert.ok(gHtml.includes('window.openStoryShareSheet = function'), `${globalPage} must expose window.openStoryShareSheet`);
    if (globalPage === '/messages') {
      assert.ok(gHtml.includes('function buildSharedStoryCardEl(') && gHtml.includes('shared-story-bubble'), '/messages must render Instagram-style shared story preview cards');
    }
    assert.ok(gHtml.includes('id="storyViewerListSheet"') && gHtml.includes('window.openStoryViewerList = function'), `${globalPage} must include global storyViewerList sheet`);
    assert.ok(gHtml.includes('id="storyViewerViewsBtn"'), `${globalPage} must include author eye button in storyViewer`);
  }
  const notifBackendSrc = fs.readFileSync(path.join(root, 'src/notifications.ts'), 'utf8');
  assert.ok(notifBackendSrc.includes("opts.type !== 'story_like'"), 'Story likes must NOT trigger Web Push notifications');
  const notifPageHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/notifications', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(notifPageHtml.includes('class="notif-list"'), '/notifications must render notifications container');
  console.log('22. Stories Phase 1 frontend (/feed tray+viewer+fly-anim, global rings/viewer, menu/reply resume, /publishmenu?mode=story, /publishstories, 4 langs & JS syntax) PASSED');

  const actHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/activity', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(
    actHtml.includes('function formatActivityCommentText(raw)')
      && actHtml.includes('formatActivityCommentText(item.parent_content)')
      && actHtml.includes('formatActivityCommentText(item.content)'),
    '/activity must format [gif:...] tags as GIF for comment likes, comments, and reply quotes',
  );
  const messagesSrc = fs.readFileSync(path.join(root, 'src/messages.ts'), 'utf8');
  assert.ok(
    messagesSrc.includes('if (!isPendingForRecipient) {\n        const dmPushAllowed =')
      || messagesSrc.includes('if (!isPendingForRecipient) {\r\n        const dmPushAllowed ='),
    'Pending message request must NOT trigger Web Push notifications',
  );
  assert.ok(
    messagesSrc.includes("if (action === 'set' && partnerId > 0 && msg.request_status !== 'pending')"),
    'Pending message request reaction must NOT trigger Web Push notifications',
  );
  console.log('23. Activity GIF comment formatting & zero Web Push for pending requests PASSED');

  const wwwHomeRedir = await worker.fetch(new Request('https://www.photogramapp.com/'), envTg);
  assert.equal(wwwHomeRedir.status, 301);
  assert.equal(wwwHomeRedir.headers.get('location'), 'https://photogramapp.com/');

  const homeGuestRes = await worker.fetch(new Request('https://photogramapp.com/'), envTg);
  assert.equal(homeGuestRes.status, 200);
  const homeGuestHtml = await homeGuestRes.text();
  const homeGuestCsp = homeGuestRes.headers.get('content-security-policy') || '';
  assertScriptsNonceAndSyntax(homeGuestHtml, homeGuestCsp, '/ (guest SEO)');
  assert.ok(homeGuestHtml.includes('<title>Photogram (Фотограм)'), 'Homepage <title> must unite Photogram & Фотограм');
  assert.ok(homeGuestHtml.includes('<link rel="canonical" href="https://photogramapp.com/">'), 'Homepage must carry canonical link');
  assert.ok(homeGuestHtml.includes('hreflang="x-default" href="https://photogramapp.com/"'), 'Homepage must carry x-default hreflang');
  assert.ok(homeGuestHtml.includes('hreflang="kk" href="https://photogramapp.com/?hl=kz"'), 'Homepage must carry kk hreflang');
  assert.ok(homeGuestHtml.includes('<meta name="robots" content="index, follow'), 'Homepage must allow indexing');
  const jsonLdMatch = homeGuestHtml.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(jsonLdMatch && jsonLdMatch[1], 'Homepage must include JSON-LD structured data');
  const homeJsonLd = JSON.parse(jsonLdMatch[1]);
  const wsEntity = homeJsonLd['@graph'].find((x) => x['@type'] === 'WebSite');
  assert.ok(
    wsEntity
      && wsEntity.name === 'Photogram'
      && wsEntity.alternateName.includes('Фотограм')
      && wsEntity.alternateName.includes('Fotogram')
      && !wsEntity.alternateName.includes('photogramapp.com'),
    'WebSite JSON-LD must declare Photogram cleanly without domain in alternateName',
  );
  const regGuestHtml = await (await worker.fetch(new Request('https://photogramapp.com/register'), envTg)).text();
  assert.ok(!regGuestHtml.includes('"@type":"WebSite"'), 'WebSite JSON-LD must only appear on homepage');

  const iconSvgRes = await worker.fetch(new Request('https://photogramapp.com/icon.svg'), envTg);
  assert.equal(iconSvgRes.status, 200);
  const iconSvgText = await iconSvgRes.text();
  assert.ok(iconSvgText.includes('<circle cx="256" cy="256" r="256"'), 'icon.svg must fill full circle without rounded-rect gap');

  const faviconSvgRes = await worker.fetch(new Request('https://photogramapp.com/favicon.svg'), envTg);
  assert.equal(faviconSvgRes.headers.get('content-type'), 'image/svg+xml; charset=utf-8');
  assert.ok(!(await faviconSvgRes.text()).includes('r="256"'), 'The tab icon must be the camera itself, without the round background');
  assert.ok(homeGuestHtml.includes('type="image/svg+xml" href="/favicon.svg"'), 'HTML head must use the camera tab icon');

  assert.ok(!/[\u2012-\u2015]/.test(homeGuestHtml), 'Pages must use the short dash only');
  assert.ok(homeGuestHtml.includes('window.pgPrepareImage'), 'Pages must convert images other browsers cannot open');
  for (const kind of ['heic', 'tiff', 'jxl']) {
    const decoderRes = await worker.fetch(new Request(`https://photogramapp.com/imgdec-${kind}.js`), {
      ...envTg,
      ASSETS: { fetch: async () => new Response(fs.readFileSync(new URL(`../dist/imgdec-${kind}.js`, import.meta.url))) },
    });
    assert.equal(decoderRes.status, 200);
    assert.equal(decoderRes.headers.get('content-security-policy'), "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'");
  }
  assert.ok(!(homeGuestCsp || '').includes('wasm-unsafe-eval'), 'Pages themselves must not allow WebAssembly');

  for (const pngRoute of ['/icon.png', '/favicon.png', '/favicon.ico']) {
    const pngRes = await worker.fetch(new Request(`https://photogramapp.com${pngRoute}`), envTg);
    assert.equal(pngRes.status, 200);
    assert.equal(pngRes.headers.get('content-type'), 'image/png');
    const pngBytes = new Uint8Array(await pngRes.arrayBuffer());
    assert.equal(pngBytes[0], 0x89);
    assert.equal(pngBytes[1], 0x50);
  }
  assert.ok(homeGuestHtml.includes('rel="icon" type="image/png" sizes="192x192" href="/favicon.png"'), 'HTML head must advertise the 192x192 camera PNG icon');

  for (const [hlCode, expectedToken] of [['en', 'Photogram (Fotogram) - Share Photos'], ['uz', 'Suratlar, hikoyalar'], ['kz', 'Фото, оқиғалар']]) {
    const hlRes = await worker.fetch(new Request(`https://photogramapp.com/?hl=${hlCode}`), envTg);
    assert.equal(hlRes.status, 200);
    const hlHtml = await hlRes.text();
    assert.ok(hlHtml.includes(expectedToken), `/?hl=${hlCode} must render localized SEO title statelessly for crawlers`);
  }

  const homeAuthRes = await worker.fetch(
    new Request('https://photogramapp.com/', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(homeAuthRes.status, 302);
  assert.equal(homeAuthRes.headers.get('location'), 'https://photogramapp.com/feed');

  const feedPrivateHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(feedPrivateHtml.includes('<meta name="robots" content="noindex, nofollow">'), '/feed must emit noindex, nofollow');

  const publicProfileRes = await worker.fetch(new Request('https://photogramapp.com/u/alice_tg'), envTg);
  assert.equal(publicProfileRes.status, 200);
  const publicProfileHtml = await publicProfileRes.text();
  assert.ok(publicProfileHtml.includes('<link rel="canonical" href="https://photogramapp.com/u/alice_tg">'), 'Public profile must carry canonical URL');
  assert.ok(publicProfileHtml.includes('"@type":"ProfilePage"'), 'Public profile must include ProfilePage JSON-LD');
  assert.ok(publicProfileHtml.includes('<meta name="robots" content="index, follow'), 'Public profile must allow indexing');

  const robotsRes = await worker.fetch(new Request('https://photogramapp.com/robots.txt'), envTg);
  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  assert.ok(robotsTxt.includes('Sitemap: https://photogramapp.com/sitemap.xml') && robotsTxt.includes('Disallow: /api/'), 'robots.txt must declare Sitemap and Disallow /api/');

  const sitemapRes = await worker.fetch(new Request('https://photogramapp.com/sitemap.xml'), envTg);
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(
    sitemapXml.includes('<loc>https://photogramapp.com/</loc>')
      && sitemapXml.includes('<loc>https://photogramapp.com/u/alice_tg</loc>')
      && sitemapXml.includes('hreflang="kk"'),
    'sitemap.xml must include root, public profiles, and hreflang alternates',
  );

  const apiRobotsRes = await worker.fetch(new Request('https://photogramapp.com/api/posts/get?id=999999'), envTg);
  assert.equal(apiRobotsRes.headers.get('x-robots-tag'), 'noindex, nofollow');
  console.log('24. Full SEO optimization (200 homepage, JSON-LD Photogram/Фотограм/Fotogram, hreflang, ?hl=, ProfilePage, robots.txt, sitemap.xml, X-Robots-Tag) PASSED');

  const gscRes = await worker.fetch(new Request('https://photogramapp.com/google8204d54255a0546e.html'), envTg);
  assert.equal(gscRes.status, 200);
  assert.equal(await gscRes.text(), 'google-site-verification: google8204d54255a0546e.html');

  const storySchemaMigration = fs.readFileSync(path.join(root, 'src/db/migrations/2026-12-20_stories.sql'), 'utf8');
  assert.ok(!/\bDROP\s+TABLE\b|\bTRUNCATE\b/i.test(storySchemaMigration), 'Stories migration must be non-destructive');
  assert.ok(pgSchema.includes('CREATE TABLE IF NOT EXISTS stories') && sqliteSchema.includes('CREATE TABLE IF NOT EXISTS stories'));

  function makeTestPng(width, height) {
    const buf = new Uint8Array(28);
    buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    const dv = new DataView(buf.buffer);
    dv.setUint32(8, 13, false);
    buf.set([0x49, 0x48, 0x44, 0x52], 12);
    dv.setUint32(16, width, false);
    dv.setUint32(20, height, false);
    buf[24] = 8;
    buf[25] = 2;
    return buf;
  }

  const unauthStoryFeed = await worker.fetch(new Request('https://photogramapp.com/api/stories/feed'), envTg);
  assert.equal(unauthStoryFeed.status, 401);

  const bobUserId = bobId;

  sqlite.prepare("DELETE FROM follows WHERE follower_id = ? AND following_id = ?").run(aliceId, bobUserId);

  const createAliceCsrfForm = new FormData();
  createAliceCsrfForm.append('image', new Blob([makeTestPng(1080, 1920)], { type: 'image/png' }), 'story.png');
  const createAliceCsrf = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://evil.com' },
      body: createAliceCsrfForm,
    }),
    envTg,
  );
  assert.equal(createAliceCsrf.status, 403, 'Cross-origin POST to /api/stories/create must fail CSRF check');

  mockAiResponse = { response: 'YES' };
  const nsfwStoryForm = new FormData();
  nsfwStoryForm.append('image', new Blob([makeTestPng(1080, 1922)], { type: 'image/png' }), 'nsfw.png');
  const nsfwStoryRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com' },
      body: nsfwStoryForm,
    }),
    envTg,
  );
  assert.equal(nsfwStoryRes.status, 403, '18+ moderated story must be blocked (403)');

  mockAiResponse = null;
  const createAliceForm = new FormData();
  createAliceForm.append('image', new Blob([makeTestPng(1080, 1920)], { type: 'image/png' }), 'story.png');
  createAliceForm.append('music_id', '123456789');
  createAliceForm.append('music_title', 'Test Track');
  createAliceForm.append('music_artist', 'Test Artist');
  createAliceForm.append('music_start', '5');
  createAliceForm.append('music_end', '20');

  const createAliceRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com' },
      body: createAliceForm,
    }),
    envTg,
  );
  assert.equal(createAliceRes.status, 201);
  const createAliceJson = await createAliceRes.json();
  assert.equal(createAliceJson.success, true);
  assert.ok(createAliceJson.story.imageKey.startsWith('stories/'));
  assert.ok(r2Store.has(createAliceJson.story.imageKey), 'Story image must be stored in R2');

  const r2MediaRes = await worker.fetch(
    new Request(`https://photogramapp.com${createAliceJson.story.imageUrl}`),
    envTg,
  );
  assert.equal(r2MediaRes.status, 200);

  const createBobForm = new FormData();
  createBobForm.append('image', new Blob([makeTestPng(1080, 1920)], { type: 'image/png' }), 'bob.png');
  const createBobRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, Origin: 'https://photogramapp.com' },
      body: createBobForm,
    }),
    envTg,
  );
  assert.equal(createBobRes.status, 201);
  const createBobJson = await createBobRes.json();

  const aliceFeedBeforeFollow = await (
    await worker.fetch(new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json();
  assert.equal(aliceFeedBeforeFollow.ownStories.length, 1);
  assert.equal(aliceFeedBeforeFollow.followedGroups.length, 0, 'Unfollowed user stories must NOT appear in /api/stories/feed');

  sqlite.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)').run(aliceId, bobUserId);

  const aliceFeedAfterFollow = await (
    await worker.fetch(new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json();
  assert.equal(aliceFeedAfterFollow.followedGroups.length, 1, 'Followed user stories must sync across devices via server feed');
  assert.equal(aliceFeedAfterFollow.followedGroups[0].user.id, bobUserId);

  const aliceTray = async () => (await (
    await worker.fetch(new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json()).followedGroups;
  sqlite.prepare("INSERT INTO users (username, email, password_hash, display_name) VALUES ('rank_carol', 'rank_carol@example.com', 'x', 'Carol')").run();
  const carolId = Number(sqlite.prepare("SELECT id FROM users WHERE username = 'rank_carol'").get().id);
  sqlite.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(aliceId, carolId);
  const addCarolStory = (createdMs) => sqlite.prepare('INSERT INTO stories (user_id, image_key, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(carolId, `stories/${carolId}_rank.png`, new Date(createdMs).toISOString(), new Date(createdMs + 86400000).toISOString());
  sqlite.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(bobUserId, aliceId);
  sqlite.prepare('DELETE FROM user_affinity WHERE user_id = ?').run(aliceId);
  sqlite.prepare('UPDATE stories SET created_at = ? WHERE id = ?').run(new Date(Date.now() - 3 * 3600000).toISOString(), Number(createBobJson.story.id));
  addCarolStory(Date.now());
  const conv = [Math.min(aliceId, bobUserId), Math.max(aliceId, bobUserId)];
  const convBefore = sqlite.prepare('SELECT last_message_at, last_message_id, request_status FROM conversations WHERE user1_id = ? AND user2_id = ?').get(...conv);
  if (convBefore) sqlite.prepare('UPDATE conversations SET last_message_id = NULL WHERE user1_id = ? AND user2_id = ?').run(...conv);
  const trayIds = async () => (await aliceTray()).map((g) => g.user.id);
  assert.deepEqual(await trayIds(), [carolId, bobUserId], 'Without closeness signals the fresher story goes first');

  sqlite.prepare('INSERT INTO user_affinity (user_id, author_id, affinity_score, updated_at) VALUES (?, ?, 40, ?)').run(aliceId, bobUserId, new Date().toISOString());
  assert.deepEqual(await trayIds(), [bobUserId, carolId], 'A close author must outrank a fresher story from a distant one');
  sqlite.prepare("UPDATE user_affinity SET updated_at = ? WHERE user_id = ? AND author_id = ?").run(new Date(Date.now() - 3000 * 86400000).toISOString(), aliceId, bobUserId);
  assert.deepEqual(await trayIds(), [carolId, bobUserId], 'Old closeness must fade with time');

  sqlite.prepare("INSERT INTO conversations (user1_id, user2_id, last_message_id, last_message_at) VALUES (?, ?, 1, ?) ON CONFLICT (user1_id, user2_id) DO UPDATE SET last_message_id = 1, last_message_at = excluded.last_message_at, request_status = 'accepted'")
    .run(...conv, new Date().toISOString());
  assert.deepEqual(await trayIds(), [bobUserId, carolId], 'A recent chat partner must outrank a fresher story from a distant account');
  if (convBefore) {
    sqlite.prepare('UPDATE conversations SET last_message_id = ?, last_message_at = ?, request_status = ? WHERE user1_id = ? AND user2_id = ?')
      .run(convBefore.last_message_id, convBefore.last_message_at, convBefore.request_status, ...conv);
  } else {
    sqlite.prepare('DELETE FROM conversations WHERE user1_id = ? AND user2_id = ?').run(...conv);
  }

  sqlite.prepare('UPDATE user_affinity SET affinity_score = 100, updated_at = ? WHERE user_id = ? AND author_id = ?').run(new Date().toISOString(), aliceId, bobUserId);
  sqlite.prepare('INSERT INTO story_views (story_id, viewer_id) VALUES (?, ?)').run(Number(createBobJson.story.id), aliceId);
  assert.deepEqual(await trayIds(), [carolId, bobUserId], 'Unseen stories must always stay ahead of seen ones');
  sqlite.prepare('DELETE FROM story_views WHERE story_id = ? AND viewer_id = ?').run(Number(createBobJson.story.id), aliceId);
  sqlite.prepare('DELETE FROM user_affinity WHERE user_id = ? AND author_id = ?').run(aliceId, bobUserId);

  for (let i = 0; i < 405; i++) addCarolStory(Date.now() - 10 * 3600000 - i * 1000);
  const bigTray = await aliceTray();
  assert.ok(bigTray.some((g) => g.user.id === bobUserId), 'Newest stories must survive the 400-row cap');
  const carolStories = bigTray.find((g) => g.user.id === carolId).stories;
  assert.ok(carolStories.every((st, i) => i === 0 || carolStories[i - 1].createdAt <= st.createdAt), 'Stories of one author must play oldest first');
  sqlite.prepare('DELETE FROM stories WHERE user_id = ?').run(carolId);
  sqlite.prepare('DELETE FROM follows WHERE following_id = ?').run(carolId);
  sqlite.prepare('DELETE FROM users WHERE id = ?').run(carolId);

  const ringsRes = await (
    await worker.fetch(
      new Request(`https://photogramapp.com/api/stories/rings?user_ids=${aliceId},${bobUserId}`, {
        headers: { Cookie: aliceSessionCookie },
      }),
      envTg,
    )
  ).json();
  assert.equal(ringsRes.success, true);
  assert.equal(ringsRes.rings.length, 2);

  const ownViewRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/view', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id) }),
    }),
    envTg,
  );
  assert.equal(ownViewRes.status, 200);

  const aliceFeedAfterOwnView = await (
    await worker.fetch(new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json();
  assert.equal(aliceFeedAfterOwnView.ownStories[0].viewedByMe, true, 'Own story viewedByMe must persist server-side across devices');
  assert.equal(aliceFeedAfterOwnView.ownStories[0].viewersCount, 0, 'Own view must NOT count in own viewersCount');

  const selfLikeRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/like', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id) }),
    }),
    envTg,
  );
  assert.equal(selfLikeRes.status, 400, 'Author cannot like own story');

  const bobLikeRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/like', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id) }),
    }),
    envTg,
  );
  assert.equal(bobLikeRes.status, 200);
  assert.equal((await bobLikeRes.json()).liked, true);

  const bobSetLike = async (liked) => (await worker.fetch(
    new Request('https://photogramapp.com/api/stories/like', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id), liked }),
    }),
    envTg,
  )).json();
  const likeRows = () => sqlite.prepare('SELECT COUNT(*) AS n FROM story_likes WHERE story_id = ? AND user_id = ?').get(Number(createAliceJson.story.id), bobUserId).n;
  assert.equal((await bobSetLike(true)).liked, true, 'Liking an already liked story MUST NOT remove the like');
  assert.equal(likeRows(), 1);
  assert.equal((await bobSetLike(false)).liked, false);
  assert.equal((await bobSetLike(false)).liked, false, 'Removing a missing like MUST NOT add one');
  assert.equal(likeRows(), 0);
  assert.equal((await bobSetLike(true)).liked, true);
  assert.equal(likeRows(), 1);

  const bobViewersForbidden = await worker.fetch(
    new Request(`https://photogramapp.com/api/stories/viewers?story_id=${createAliceJson.story.id}`, {
      headers: { Cookie: bobSessionCookie },
    }),
    envTg,
  );
  assert.equal(bobViewersForbidden.status, 403, 'Non-author must get 403 on story viewers');

  const aliceViewersRes = await (
    await worker.fetch(
      new Request(`https://photogramapp.com/api/stories/viewers?story_id=${createAliceJson.story.id}`, {
        headers: { Cookie: aliceSessionCookie },
      }),
      envTg,
    )
  ).json();
  assert.equal(aliceViewersRes.viewers.length, 1);
  assert.equal(aliceViewersRes.viewers[0].userId, bobUserId);
  assert.equal(aliceViewersRes.viewers[0].liked, true);

  const aliceNotifsHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/notifications', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(aliceNotifsHtml.includes(`data-open-story-key="${createAliceJson.story.id}"`), '/notifications must render DB-backed story_like notification with story key');

  const bobDeleteForbidden = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/delete', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id) }),
    }),
    envTg,
  );
  assert.equal(bobDeleteForbidden.status, 403, 'Non-author must get 403 on story delete');

  const storiesOfAlice = async (cookie, env) => (await (
    await worker.fetch(new Request(`https://photogramapp.com/api/stories/user?user_id=${aliceId}`, { headers: cookie ? { Cookie: cookie } : {} }), env)
  ).json()).stories;
  const envStoryAdmin = { ...envTg, ADMIN_PERMISSIONS: `${bobUserId}:posts.delete` };
  const envOtherAdmin = { ...envTg, ADMIN_PERMISSIONS: `${bobUserId}:comments.delete` };
  const canDeleteFlags = async (cookie, env) => {
    const flags = new Set((await storiesOfAlice(cookie, env)).map((st) => st.canDelete));
    assert.equal(flags.size, 1);
    return flags.has(true);
  };
  assert.equal(await canDeleteFlags(bobSessionCookie, envTg), false, 'A regular viewer MUST NOT see the delete action');
  assert.equal(await canDeleteFlags('', envStoryAdmin), false, 'A guest MUST NOT see the delete action');
  assert.equal(await canDeleteFlags(bobSessionCookie, envOtherAdmin), false, 'Other admin rights MUST NOT allow deleting stories');
  assert.equal(await canDeleteFlags(bobSessionCookie, envStoryAdmin), true, 'An admin MUST see the delete action on stories of others');
  assert.equal(await canDeleteFlags(aliceSessionCookie, envTg), true, 'The author MUST see the delete action');
  const moderatedId = Number(sqlite.prepare('INSERT INTO stories (user_id, image_key, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(aliceId, 'stories/moderated.webp', new Date().toISOString(), new Date(Date.now() + 3600000).toISOString()).lastInsertRowid);
  const deleteModerated = (env) => worker.fetch(
    new Request('https://photogramapp.com/api/stories/delete', {
      method: 'POST',
      headers: { Cookie: bobSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: moderatedId }),
    }),
    env,
  );
  assert.equal((await deleteModerated(envOtherAdmin)).status, 403);
  assert.equal((await deleteModerated(envStoryAdmin)).status, 200, 'An admin MUST be able to delete a story of another user');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM stories WHERE id = ?').get(moderatedId).n, 0);

  const aliceDeleteOk = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/delete', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: Number(createAliceJson.story.id) }),
    }),
    envTg,
  );
  assert.equal(aliceDeleteOk.status, 200);
  assert.ok(!r2Store.has(createAliceJson.story.imageKey), 'Deleted story image must be removed from R2');

  const pastIso = new Date(Date.now() - 60000).toISOString();
  sqlite.prepare('UPDATE stories SET expires_at = ? WHERE id = ?').run(pastIso, Number(createBobJson.story.id));
  sqlite.prepare("DELETE FROM auth_rate_limits WHERE key = 'stories:gc'").run();
  const afterExpireFeed = await (
    await worker.fetch(new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).json();
  assert.equal(afterExpireFeed.followedGroups.length, 0, 'Expired stories must be pruned and excluded from feed');
  assert.ok(!r2Store.has(createBobJson.story.imageKey), 'Pruned expired story R2 image must be deleted');
  console.log('25. Google Search Console file + Stories Phase 2 server API (create/R2/moderation/feed/rings/view/like/viewers IDOR/delete IDOR/TTL prune) PASSED');

  const exploreCrossfadeRes = await worker.fetch(
    new Request('https://photogramapp.com/explore', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(exploreCrossfadeRes.status, 200);
  const exploreCrossfadeHtml = await exploreCrossfadeRes.text();
  assertScriptsNonceAndSyntax(
    exploreCrossfadeHtml,
    exploreCrossfadeRes.headers.get('content-security-policy') || '',
    '/explore (Pics dual-deck audio crossfade)',
  );
  assert.ok(
    exploreCrossfadeHtml.includes('function fadeOutDeck(')
      && exploreCrossfadeHtml.includes('var CROSSFADE_OUT_SEC = 0.42;')
      && exploreCrossfadeHtml.includes('exponentialRampToValueAtTime')
      && exploreCrossfadeHtml.includes('function prepareGesture(')
      && exploreCrossfadeHtml.includes('function unlockIdleDecksSync(')
      && exploreCrossfadeHtml.includes('isLoadingTrack')
      && exploreCrossfadeHtml.includes('function warmNearbyPicsMusic(')
      && exploreCrossfadeHtml.includes('curPid !== lastSyncedPicsPostId')
      && exploreCrossfadeHtml.includes('fadeOutSec: 0.45'),
    '/explore must wire dual-deck audio crossfade, silent-WAV gesture pre-unlock, loading race guard, and nearby iTunes pre-resolution',
  );
  const feedMusicHtml = await (
    await worker.fetch(new Request('https://photogramapp.com/feed', { headers: { Cookie: aliceSessionCookie } }), envTg)
  ).text();
  assert.ok(
    feedMusicHtml.includes('function syncVisibleFeedMusic(')
      && feedMusicHtml.includes('function warmStoryMusic(')
      && feedMusicHtml.includes('window.pgPostMusic.prepareGesture'),
    '/feed must render viewport-center feed music sync and story music pre-warming + gesture unlock',
  );
  console.log('26. Pics/Feed/Stories dual-deck music crossfade, silent-WAV mobile unlock & nearby pre-resolution PASSED');

  const stylesCssRes = await worker.fetch(
    new Request('https://photogramapp.com/app.css?v=20261230-v121', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(stylesCssRes.status, 200);
  assert.match(stylesCssRes.headers.get('Cache-Control') || '', /immutable/);
  const otherCssRes = await worker.fetch(new Request('https://photogramapp.com/app.css?v=another-version'), envTg);
  assert.equal(otherCssRes.headers.get('Cache-Control'), 'no-store', 'CSS of another version must never be cached');
  const stylesCssText = await stylesCssRes.text();
  assert.ok(
    stylesCssText.includes('html[data-nav-kind="tab"]')
      && !/pgNav(?:Push|Pop)In|data-nav-kind="(?:push|pop)"|dmThreadSlide|pg-view-/.test(stylesCssText)
      && stylesCssText.includes('.pg-ambient canvas')
      && !stylesCssText.includes('.explore-grid-item:hover img')
      && !/explore-item-likes-badge|profile-grid-overlay|explore-mosaic-grid/.test(stylesCssText)
      && stylesCssText.includes('grid-row: span var(--pg-h, 20)')
      && stylesCssText.includes('.feed-main .pg-story-avatar-ring {')
      && !stylesCssText.includes('.story-views-count {\n  position: absolute;')
      && stylesCssText.includes('.pics-author-avatar:has(> img)')
      && stylesCssText.includes('.story-viewer-time')
      && stylesCssText.includes('.story-viewer-music-source')
      && stylesCssText.includes('.explore-load-skeleton')
      && !stylesCssText.includes('pgExploreSpin')
      && !/:active[^{}]*\{[^}]*(?:opacity|transform):/.test(stylesCssText)
      && stylesCssText.includes('max-height: 18px')
      && stylesCssText.includes('.pics-like-count-btn')
      && stylesCssText.includes('.story-share-btn')
      && stylesCssText.includes('z-index: 22200;')
      && stylesCssText.includes('drop-shadow(0 1px 4px rgba(0, 0, 0, 0.78))'),
    '/app.css must include v104 instant navigation without slides, blurred photo background, photo grids without like previews and with real proportions, story age/iTunes source styles, Explore skeleton tiles, Telegram voice bars, expanded Pics likes count button, and shadowed story eye/share buttons',
  );
  const messagesNavRes = await worker.fetch(
    new Request('https://photogramapp.com/messages', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(messagesNavRes.status, 200);
  const messagesNavHtml = await messagesNavRes.text();
  assertScriptsNonceAndSyntax(
    messagesNavHtml,
    messagesNavRes.headers.get('content-security-policy') || '',
    '/messages (voice waveforms & instant chat switch)',
  );
  assert.ok(
    feedMusicHtml.includes('data-app-v="20261230-v121"')
      && feedMusicHtml.includes("var wantMuted = opts.startMuted === undefined ? soundOff : Boolean(opts.startMuted);")
      && feedMusicHtml.includes('function isPageFrozen(')
      && feedMusicHtml.includes("p === '/messages'")
      && !/resolveNavKind|isMainTabPath|__pgSlideView/.test(feedMusicHtml)
      && feedMusicHtml.includes('function revalidateCacheEntryInBg(')
      && feedMusicHtml.includes('function stepWarmMainTabs(')
      && feedMusicHtml.includes('nextNav.parentNode.replaceChild(liveNav, nextNav)')
      && feedMusicHtml.includes('window.pgMenuLock'),
    'Layout shell must include v88 styles tag, /messages SPA cache, 0ms root-tab classification, persistent bottom nav, global pgMenuLock, stale-while-revalidate, and idle main-tab warming',
  );
  assert.ok(
    messagesNavHtml.includes('2 + (val / 100) * 16')
      && messagesNavHtml.includes('getByteFrequencyData')
      && messagesNavHtml.includes('OverconstrainedError')
      && messagesNavHtml.includes('function prefetchConversationListApi(')
      && messagesNavHtml.includes('function decryptMessagesConcurrent(')
      && messagesNavHtml.includes('function markMessageListenedLocal(')
      && messagesNavHtml.includes('function persistMessageListened(')
      && messagesNavHtml.includes('ensureHistorySyncOnApprovedDevice')
      && !/dm-thread-(?:entering|leaving)/.test(messagesNavHtml)
      && !messagesNavHtml.includes('id="dmSafetyModal"')
      && !messagesNavHtml.includes('id="dmSafetyCheckBtn"'),
    '/messages must calibrate Telegram voice waveforms, sync voice listened state, trigger approved-device history sync, lock open menus, and omit the removed safety modal',
  );
  assert.ok(
    exploreCrossfadeHtml.includes('id="exploreLoadSentinel"')
      && exploreCrossfadeHtml.includes('id="exploreLoadSkeleton"')
      && exploreCrossfadeHtml.includes('function hydrateNearbyPicsMedia(')
      && exploreCrossfadeHtml.includes('function upgradePicsImg(')
      && exploreCrossfadeHtml.includes('btn.onpointerdown = function()')
      && exploreCrossfadeHtml.includes('pics-like-count-btn')
      && exploreCrossfadeHtml.includes('data-pics-src=')
      && exploreCrossfadeHtml.includes('&limit=18')
      && feedMusicHtml.includes('id="storyViewerViewsBtn"')
      && feedMusicHtml.includes('id="storyViewerViewsCount"')
      && feedMusicHtml.includes('<div class="top-bar-title top-bar-brand">')
      && feedMusicHtml.includes('window.pgSheetLeave = function')
      && feedMusicHtml.split('window.pgSheetLeave(').length > 4
      && !feedMusicHtml.includes('window.pgSheetOut(panelHeight')
      && feedMusicHtml.includes('window.pgStories.syncRings(bodyEl)')
      && feedMusicHtml.includes("if (viewersSheet && viewersSheet.classList.contains('visible')) window.closeStoryViewerList();")
      && feedMusicHtml.includes('if (window.pgOnStoryViewed) window.pgOnStoryViewed(ev);')
      && feedMusicHtml.includes('pointerDownStartedOnTapZones')
      && feedMusicHtml.includes('forceRestart: true')
      && feedMusicHtml.includes('stopStoryMusic(true)')
      && messagesNavHtml.includes('setCoverSrcSafe'),
    'Explore must use eager grid batch loading + infinite-scroll skeleton tiles + instant thumb-to-full Pics upgrade + separated Pics like-count tap button; Story viewer must show the live viewers count under the eye icon; Post modal must reset music cover before load',
  );
  assert.ok(
    exploreCrossfadeHtml.includes('window.pgGlide = (function()')
      && exploreCrossfadeHtml.includes('function glideToPicsSlide(')
      && !exploreCrossfadeHtml.includes("scrollTo({ left: idx * w, behavior: 'smooth' })")
      && feedMusicHtml.includes('function setFeedSkeleton(')
      && /\.pg-carousel-track \{[^}]*touch-action: pan-y;/.test(stylesCssText)
      && stylesCssText.includes('.pg-bone::after'),
    'Carousels, suggested accounts and Pics must glide without native smooth scrolling, and loading states must use skeletons',
  );
  const lockSrc = feedMusicHtml.match(/window\.pgMenuLock = (\(function\(\) \{[\s\S]*?isOpen: function[\s\S]*?\}\)\(\));/);
  assert.ok(lockSrc, 'pgMenuLock source must be found');
  const lockHandlers = {};
  let lockNow = 1000;
  const menuLock = new Function('window', 'Date', `return ${lockSrc[1]};`)(
    { addEventListener: (type, fn) => { lockHandlers[type] = fn; } },
    { now: () => lockNow },
  );
  const fire = (type, target) => {
    const ev = { type, target, cancelable: true, stopped: false, prevented: false };
    ev.preventDefault = () => { ev.prevented = true; };
    ev.stopPropagation = () => { ev.stopped = true; };
    ev.stopImmediatePropagation = ev.stopPropagation;
    lockHandlers[type](ev);
    return ev;
  };
  const heldItem = {};
  const lockMenuEl = { contains: () => false };
  let lockClosed = 0;
  menuLock.open(lockMenuEl, () => { lockClosed += 1; }, { guardMs: 220 });
  lockNow += 900;
  for (const type of ['contextmenu', 'pointerup', 'touchend', 'mouseup', 'click']) {
    assert.ok(fire(type, heldItem).prevented, `${type} of the opening hold must not act on the page`);
  }
  assert.equal(lockClosed, 0, 'Lifting the finger after a long press must keep the menu open');
  assert.equal(fire('click', lockMenuEl).prevented, false, 'Menu items must stay clickable');
  fire('pointerdown', heldItem);
  assert.equal(lockClosed, 1, 'A new tap outside must close the menu');
  assert.ok(fire('click', heldItem).stopped, 'The closing tap must not press anything behind the menu');

  console.log('27. Instant navigation, For You recs, lazy Explore/Pics, pgMenuLock, voice sync, story eye UI & safety modal removal PASSED');

  const prevGlobalCaches = globalThis.caches;
  const mockEdgeMap = new Map();
  globalThis.caches = {
    default: {
      async match(reqOrUrl) {
        const k = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
        const stored = mockEdgeMap.get(k);
        return stored ? stored.clone() : undefined;
      },
      async put(reqOrUrl, res) {
        const k = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
        mockEdgeMap.set(k, res.clone());
      },
      async delete(reqOrUrl) {
        const k = typeof reqOrUrl === 'string' ? reqOrUrl : reqOrUrl.url;
        return mockEdgeMap.delete(k);
      },
    },
  };
  try {
    const sampleBytes = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);
    const cachePostBaseKey = 'posts/cache_test_post.webp';
    const cachePostThumbKey = 'posts/cache_test_post_thumb.webp';
    const cachePostFullKey = 'posts/cache_test_post_full.webp';
    await envTg.STORAGE.put(cachePostBaseKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    await envTg.STORAGE.put(cachePostThumbKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    await envTg.STORAGE.put(cachePostFullKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    const insPost = sqlite
      .prepare("INSERT INTO posts (user_id, image_key, caption) VALUES (?, ?, 'cache purge test')")
      .run(aliceId, cachePostBaseKey);
    const cachePostId = Number(insPost.lastInsertRowid);

    const getPostBase = await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}`), envTg);
    const getPostThumb = await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}?v=thumb`), envTg);
    const getPostDl = await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}?download=1`), envTg);
    assert.equal(getPostBase.status, 200);
    assert.equal(getPostThumb.status, 200);
    assert.equal(getPostDl.status, 200);
    assert.equal(getPostBase.headers.get('Cache-Control'), 'public, max-age=86400');
    assert.equal(getPostBase.headers.get('CDN-Cache-Control'), 'public, max-age=86400');
    assert.ok(!String(getPostBase.headers.get('Cache-Control')).includes('immutable'), 'Public media must not be immutable');
    assert.ok(mockEdgeMap.size >= 3, 'GET /media/posts/* must populate unified edge cache');

    const delPostRes = await worker.fetch(
      new Request('https://photogramapp.com/api/posts/delete', {
        method: 'POST',
        headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: cachePostId }),
      }),
      envTg,
    );
    assert.equal(delPostRes.status, 200);
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}`), envTg)).status, 404, 'Deleted post base media must return 404 (not cached 200)');
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}?v=thumb`), envTg)).status, 404, 'Deleted post thumb must return 404 (not cached 200)');
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cachePostBaseKey}?download=1`), envTg)).status, 404, 'Deleted post download must return 404 (not cached 200)');

    const cacheAvatarKey = 'avatars/cache_test_avatar.webp';
    await envTg.STORAGE.put(cacheAvatarKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    sqlite.prepare('UPDATE users SET avatar_key = ? WHERE id = ?').run(cacheAvatarKey, aliceId);
    const getAvRes = await worker.fetch(new Request(`https://photogramapp.com/media/${cacheAvatarKey}`), envTg);
    assert.equal(getAvRes.status, 200);
    assert.equal(getAvRes.headers.get('Cache-Control'), 'public, max-age=86400');
    const delAvRes = await worker.fetch(
      new Request('https://photogramapp.com/api/profile/avatar/delete', {
        method: 'POST',
        headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com' },
      }),
      envTg,
    );
    assert.equal(delAvRes.status, 200);
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cacheAvatarKey}`), envTg)).status, 404, 'Deleted avatar must be purged from edge cache and return 404');

    const cacheStoryDelKey = 'stories/cache_test_story_del.webp';
    const cacheStoryExpKey = 'stories/cache_test_story_exp.webp';
    await envTg.STORAGE.put(cacheStoryDelKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    await envTg.STORAGE.put(cacheStoryExpKey, sampleBytes, { httpMetadata: { contentType: 'image/webp' } });
    const futureStoryIso = new Date(Date.now() + 3600 * 1000).toISOString();
    const pastStoryIso = new Date(Date.now() - 60 * 1000).toISOString();
    const insStoryDel = sqlite
      .prepare('INSERT INTO stories (user_id, image_key, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(aliceId, cacheStoryDelKey, new Date().toISOString(), futureStoryIso);
    sqlite
      .prepare('INSERT INTO stories (user_id, image_key, created_at, expires_at) VALUES (?, ?, ?, ?)')
      .run(aliceId, cacheStoryExpKey, pastStoryIso, pastStoryIso);

    const getStoryDelRes = await worker.fetch(new Request(`https://photogramapp.com/media/${cacheStoryDelKey}`), envTg);
    const getStoryExpRes = await worker.fetch(new Request(`https://photogramapp.com/media/${cacheStoryExpKey}`), envTg);
    assert.equal(getStoryDelRes.status, 200);
    assert.equal(getStoryExpRes.status, 200);
    assert.equal(getStoryDelRes.headers.get('Cache-Control'), 'public, max-age=3600');
    assert.equal(getStoryDelRes.headers.get('CDN-Cache-Control'), 'public, max-age=3600');
    assert.ok(!String(getStoryDelRes.headers.get('Cache-Control')).includes('immutable'));

    const delStoryCacheRes = await worker.fetch(
      new Request('https://photogramapp.com/api/stories/delete', {
        method: 'POST',
        headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com', 'Content-Type': 'application/json' },
        body: JSON.stringify({ story_id: Number(insStoryDel.lastInsertRowid) }),
      }),
      envTg,
    );
    assert.equal(delStoryCacheRes.status, 200);
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cacheStoryDelKey}`), envTg)).status, 404, 'Deleted story must be purged from edge cache and return 404');

    sqlite.prepare("DELETE FROM auth_rate_limits WHERE key = 'stories:gc'").run();
    const gcFeedRes = await worker.fetch(
      new Request('https://photogramapp.com/api/stories/feed', { headers: { Cookie: aliceSessionCookie } }),
      envTg,
    );
    assert.equal(gcFeedRes.status, 200);
    assert.equal((await worker.fetch(new Request(`https://photogramapp.com/media/${cacheStoryExpKey}`), envTg)).status, 404, 'Pruned expired story must be purged from edge cache and return 404');
  } finally {
    globalThis.caches = prevGlobalCaches;
  }
  console.log('28. Unified public media Edge Cache URL, <=24h non-immutable headers & purge for posts/avatars/stories/expired stories PASSED');

  assert.ok(
    feedMusicHtml.includes('id="storyViewerTime"')
      && feedMusicHtml.includes('<span class="story-viewer-music-source">iTunes</span>')
      && feedMusicHtml.includes('function formatStoryAge(')
      && feedMusicHtml.includes('timeEl.textContent = nextLabel')
      && exploreCrossfadeHtml.includes("sheet.style.opacity = '0';")
      && exploreCrossfadeHtml.includes('if (fromSwipe !== true) {'),
    'Story viewer must include always-visible iTunes badge + safe textContent relative age; comments sheet must animate drag-close without opacity flicker',
  );

  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    const langFeedRes = await worker.fetch(
      new Request('https://photogramapp.com/feed', { headers: { Cookie: `${aliceSessionCookie}; lang=${lang}` } }),
      envTg,
    );
    assert.equal(langFeedRes.status, 200);
    const langFeedHtml = await langFeedRes.text();
    assertScriptsNonceAndSyntax(langFeedHtml, langFeedRes.headers.get('content-security-policy') || '', `/feed story iTunes+age (${lang})`);
    assert.ok(langFeedHtml.includes('<span class="story-viewer-music-source">iTunes</span>'));
    assert.ok(langFeedHtml.includes('id="storyViewerTime"'));
  }

  mockAiResponse = null;
  const xssStoryFd = new FormData();
  xssStoryFd.append('image', new Blob([makeTestPng(1080, 1920)], { type: 'image/png' }), 'story.png');
  xssStoryFd.append('music_id', 'javascript:alert(1)');
  xssStoryFd.append('music_title', '<img src=x onerror=alert(1)>');
  xssStoryFd.append('music_artist', '</script><script>alert(2)</script>');
  const badMusicStoryRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com' },
      body: xssStoryFd,
    }),
    envTg,
  );
  assert.equal(badMusicStoryRes.status, 400, 'Malicious non-numeric music_id must be rejected with 400');

  sqlite.prepare("DELETE FROM auth_rate_limits WHERE key LIKE 'story:%'").run();
  const xssTitleStoryFd = new FormData();
  xssTitleStoryFd.append('image', new Blob([makeTestPng(1080, 1920)], { type: 'image/png' }), 'story2.png');
  xssTitleStoryFd.append('music_id', '1440857781');
  xssTitleStoryFd.append('music_title', '<img src=x onerror=alert(1)>');
  xssTitleStoryFd.append('music_artist', '</script><script>alert(2)</script>');
  const xssTitleStoryRes = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/create', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://photogramapp.com' },
      body: xssTitleStoryFd,
    }),
    envTg,
  );
  assert.equal(xssTitleStoryRes.status, 201);
  const xssTitleFeedRes = await worker.fetch(
    new Request('https://photogramapp.com/feed', { headers: { Cookie: aliceSessionCookie } }),
    envTg,
  );
  assert.equal(xssTitleFeedRes.status, 200);
  const xssTitleFeedHtml = await xssTitleFeedRes.text();
  assert.ok(!xssTitleFeedHtml.includes('</script><script>alert(2)</script>'), 'Unescaped </script> from story music_artist must NEVER appear in SSR HTML');
  assertScriptsNonceAndSyntax(xssTitleFeedHtml, xssTitleFeedRes.headers.get('content-security-policy') || '', '/feed with XSS story music payload');

  const traversalRes = await worker.fetch(new Request('https://photogramapp.com/media/stories/..%2fposts%2fx.webp'), envTg);
  assert.ok(traversalRes.status === 400 || traversalRes.status === 404, 'Path traversal in /media/stories/ must be blocked');
  const csrfStoryLike = await worker.fetch(
    new Request('https://photogramapp.com/api/stories/like', {
      method: 'POST',
      headers: { Cookie: aliceSessionCookie, Origin: 'https://evil.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ story_id: 1 }),
    }),
    envTg,
  );
  assert.equal(csrfStoryLike.status, 403, 'Cross-origin POST to /api/stories/like must fail CSRF check');
  console.log('29. Explore hover-only badge/no-scale, flicker-free comments swipe, Story iTunes+age (4 langs) & hacker XSS/traversal/CSRF tests PASSED');

  console.log('\nALL TELEGRAM AUTH TESTS PASSED.');
} finally {
  globalThis.fetch = originalFetch;
}
