import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';

const worker = (await import('../dist/_worker.js')).default;
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(fs.readFileSync(new URL('../src/db/schema.sql', import.meta.url), 'utf8'));
const migration = fs.readFileSync(new URL('../src/db/migrations/2026-12-30_error_events.sql', import.meta.url), 'utf8');
assert.ok(!/\bDROP\b|\bTRUNCATE\b|\bDELETE\b|\bALTER\b/i.test(migration), 'The migration must only add');
sqlite.exec(migration);

let failure = null;
const DB = {
  prepare(sql) {
    const statement = {
      params: [],
      bind(...p) { this.params = p; return this; },
      call(method) {
        if (failure && failure.when(sql)) throw failure.error;
        return sqlite.prepare(sql)[method](...this.params);
      },
      async first() { return this.call('get') || null; },
      async all() { return { results: this.call('all') }; },
      async run() { return { meta: { changes: Number(this.call('run').changes) } }; },
    };
    return statement;
  },
};
const env = { DB, STORAGE: {}, PASSWORD_PEPPER: 'test', TELEGRAM_BOT_TOKEN: '1:test', ALERT_TELEGRAM_CHAT_ID: '42' };
const alerts = [];
globalThis.fetch = async (url, init) => {
  assert.equal(String(url), 'https://api.telegram.org/bot1:test/sendMessage');
  alerts.push(JSON.parse(init.body));
  return new Response('{}');
};
const silence = console.error;
console.error = () => {};

async function call(path, init = {}, useEnv = env) {
  const tasks = [];
  const res = await worker.fetch(new Request(`https://photogramapp.com${path}`, init), useEnv, { waitUntil: (p) => tasks.push(p), passThroughOnException() {} });
  await Promise.all(tasks);
  return res;
}
const post = (body, ip = '1.1.1.1', extra = {}) => call('/api/client-error', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://photogramapp.com', 'cf-connecting-ip': ip, 'User-Agent': 'Mozilla/5.0 (iPhone) Safari/600', ...extra }, body: JSON.stringify(body),
});
const all = () => sqlite.prepare('SELECT * FROM error_events ORDER BY rowid').all();

failure = {
  when: (sql) => !sql.includes('error_events') && !sql.includes('auth_rate_limits'),
  error: Object.assign(new Error('duplicate key value "anna@example.test" for secretword@example.test +998901234567'), { code: '23505', constraint: 'idx_users_email_lower' }),
};
const cookie = { headers: { Cookie: `session=${'a'.repeat(64)}` } };
let broken = null;
for (const path of ['/u/secret_person?q=hidden', '/sitemap.xml']) {
  const res = await call(path, cookie);
  if (res.status === 500) broken = path;
}
assert.ok(broken, 'A database failure must reach the error report');
const server = all().filter((r) => r.source === 'server');
assert.ok(server.length >= 1);
assert.ok(server.some((r) => r.message.includes('23505') && r.message.includes('idx_users_email_lower')));
assert.ok(alerts.length >= 1 && alerts[0].chat_id === '42' && alerts[0].text.includes('ошибка на сервере'));
const firstCount = alerts.length;
await call(broken, cookie);
assert.equal(alerts.length, firstCount, 'The same error must not alert twice a day');
assert.ok(all().some((r) => r.hits >= 2));
console.log('1. Server errors are stored once, counted & alerted once PASSED');

failure = null;
const sent = { name: 'TypeError', message: `Cannot read properties of null (reading 'videoWidth') "привет, секрет" https://photogramapp.com/u/anna?x=1 12345678`, stack: 'TypeError: hidden words\n    at openStory (https://photogramapp.com/messages/anna?x=1:120:15)\n    at https://photogramapp.com/e2ee.js?v=1:3:9', path: '/messages/anna', version: '20261230-v112' };
assert.equal((await post(sent)).status, 204);
const client = all().find((r) => r.source === 'client');
assert.equal(client.route, '/messages/:x');
assert.equal(client.stack, 'openStory /messages/:x:120:15\n? e2ee.js:3:9');
assert.ok(client.message.includes('videoWidth'));
assert.equal(client.browser, 'Safari iOS');
const beforeClient = alerts.length;
await post(sent, '1.1.1.2');
assert.equal(alerts.length, beforeClient, 'One-off browser errors must stay quiet');
await post(sent, '1.1.1.3');
assert.equal(alerts.length, beforeClient + 1);
const everything = JSON.stringify(all()) + JSON.stringify(alerts);
for (const word of ['anna', 'secret', 'hidden', 'привет', 'секрет', '998901234567', '1.1.1.', '12345678']) assert.ok(!everything.includes(word), `Private text leaked: ${word}`);
console.log('2. Browser errors keep the place, never private text PASSED');

assert.equal((await post({ message: 'x' }, '1.1.1.1', { Origin: 'https://evil.example' })).status, 403);
assert.equal((await post({ message: 'x'.repeat(9000) })).status, 413);
let limited = 0;
for (let i = 0; i < 25; i++) if ((await post({ message: 'spam' }, '2.2.2.2')).status === 429) limited++;
assert.equal(limited, 5);
const words = (n) => String(n).replace(/\d/g, (d) => 'abcdefghij'[d]);
for (let i = 0; i < 130; i++) await post({ message: `flood ${words(i)}` }, `3.3.3.${i}`);
assert.ok(all().filter((r) => r.source === 'client').length <= 100, 'A flood must not fill the database');
console.log('3. Foreign sites, large bodies & floods are limited PASSED');

const quiet = alerts.length;
failure = { when: () => true, error: new Error('connection refused') };
assert.equal((await call('/sitemap.xml', cookie)).status >= 500 || (await call('/u/x', cookie)).status >= 500, true);
await call('/u/x', cookie);
assert.equal(alerts.length, quiet + 1);
assert.ok(alerts.at(-1).text.includes('база может не отвечать'));
failure = null;
console.log('4. A dead database still alerts, once PASSED');

const html = await (await call('/login')).text();
const script = html.match(/<script[^>]*>(\s*\(function\(\) \{\s*if \(window\.__pgErrorReports\)[\s\S]*?)<\/script>/)[1];
const listeners = {};
const requests = [];
const window = { addEventListener: (name, fn) => { listeners[name] = fn; } };
vm.runInNewContext(script, { window, location: { pathname: '/messages/anna' }, fetch: async (url, init) => { requests.push({ url, ...init, data: JSON.parse(init.body) }); } });
listeners.error({ error: Object.assign(new TypeError(`Cannot read properties of null (reading 'x') "мой секрет"`), { stack: 'TypeError: мой секрет\n    at f (https://photogramapp.com/messages/anna:1:2)' }) });
listeners.error({ error: Object.assign(new TypeError(`Cannot read properties of null (reading 'x') "мой секрет"`), { stack: '' }) });
listeners.error({ error: new TypeError('Failed to fetch') });
listeners.error({ message: 'ResizeObserver loop completed' });
listeners.error({ error: Object.assign(new Error('a'), { stack: 'at x (chrome-extension://abc/x.js:1:1)' }) });
listeners.unhandledrejection({ reason: 'текст человека' });
listeners.unhandledrejection({ reason: { message: 'Unexpected token, "личное письмо' } });
assert.equal(requests.length, 2);
assert.equal(requests[0].data.path, '/messages/x');
assert.equal(requests[0].credentials, 'omit');
assert.ok(requests[0].data.message.includes("(reading 'x')"));
assert.ok(!/anna|секрет|личное|человека/.test(JSON.stringify(requests)), 'Private text must not leave the browser');
for (let i = 0; i < 20; i++) listeners.error({ error: new Error(`many ${words(i)}`) });
assert.equal(requests.length, 5);
console.log('5. The browser cleans, filters & limits reports itself PASSED');
console.error = silence;
