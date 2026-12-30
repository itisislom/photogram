import assert from 'node:assert/strict';
import nodeCrypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://photogram.test';

async function loadModule(file) {
  const out = await build({ entryPoints: [path.join(root, file)], bundle: true, format: 'esm', platform: 'neutral', write: false, logLevel: 'error' });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
}

if (typeof crypto.subtle.timingSafeEqual !== 'function') {
  crypto.subtle.timingSafeEqual = (a, b) => {
    const ua = new Uint8Array(a);
    const ub = new Uint8Array(b);
    return ua.byteLength === ub.byteLength && nodeCrypto.timingSafeEqual(ua, ub);
  };
}

const worker = (await import(new URL('../dist/_worker.js', import.meta.url).href)).default;
const viewerMod = await loadModule('src/pages/storyViewer.ts');
const shareMod = await loadModule('src/pages/share.ts');
const { getTranslations } = await loadModule('src/languages/index.ts');
const t = getTranslations('en');

const e2eeWindow = { crypto, TextEncoder, TextDecoder, atob, btoa, Blob, URL, CompressionStream, DecompressionStream, Response, ReadableStream, console, setTimeout, clearTimeout, fetch };
e2eeWindow.window = e2eeWindow;
e2eeWindow.self = e2eeWindow;
new Function('window', 'self', 'process', '__dirname', '__filename', 'module', 'exports', 'require', fs.readFileSync(path.join(root, 'dist/e2ee.js'), 'utf8'))(e2eeWindow, e2eeWindow);
const { E2eeClient } = e2eeWindow.PhotogramE2EE || globalThis.PhotogramE2EE;

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys = ON;');
sqlite.exec(fs.readFileSync(path.join(root, 'src/db/schema.sql'), 'utf8'));
const D1_MAX_PARAMS = 100;
const checkParams = (sql, params) => assert.ok(params.length <= D1_MAX_PARAMS, `D1 allows ${D1_MAX_PARAMS} SQL variables, got ${params.length}: ${sql.slice(0, 80)}`);

const DB = {
  prepare(sql) {
    return {
      sql,
      params: [],
      bind(...p) { checkParams(sql, p); this.params = p; return this; },
      async first() { const row = sqlite.prepare(sql).get(...this.params); return row === undefined ? null : { ...row }; },
      async all() { return { results: sqlite.prepare(sql).all(...this.params).map((r) => ({ ...r })) }; },
      async run() {
        const info = sqlite.prepare(sql).run(...this.params);
        return { meta: { changes: Number(info.changes || 0), last_row_id: Number(info.lastInsertRowid || 0) } };
      },
    };
  },
  async batch(queries) {
    const out = [];
    for (const q of queries) out.push(/^\s*SELECT|\bRETURNING\b/i.test(q.sql) ? await q.all() : await q.run());
    return out;
  },
};
const hubEvents = [];
const env = {
  DB,
  PASSWORD_PEPPER: 'unit-test-pepper-value',
  STORAGE: { async put() {}, async get() { return null; }, async delete() {} },
  REALTIME_HUB: { idFromName: (n) => n, get: (name) => ({ fetch: async (input, init) => {
    const req = input instanceof Request ? input : new Request(input, init);
    if (new URL(req.url).pathname === '/emit') hubEvents.push({ to: name, event: (await req.json()).event });
    return new Response(JSON.stringify({ ok: true, online: true }));
  } }) },
};

async function api(cookie, urlPath, init = {}) {
  const headers = new Headers(init.headers || {});
  if (cookie) headers.set('Cookie', cookie);
  headers.set('Accept-Language', 'en');
  headers.set('Origin', ORIGIN);
  headers.set('Sec-Fetch-Site', 'same-origin');
  return worker.fetch(new Request(ORIGIN + urlPath, { ...init, headers }), env);
}

function memBackend() {
  const stores = new Map();
  const st = (s) => stores.get(s) || stores.set(s, new Map()).get(s);
  return {
    async get(s, k) { return st(s).get(k); },
    async getMany(s, keys) { return new Map(keys.filter((k) => st(s).has(k)).map((k) => [k, st(s).get(k)])); },
    async getAllEntries(s) { return [...st(s).entries()]; },
    async put(s, k, v) { st(s).set(k, v); },
    async del(s, k) { st(s).delete(k); },
    async close() {},
  };
}

async function makeUser(username, withKeys = true) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ username, display_name: username, password: 'StrongPass123!', terms: '1' })) fd.set(k, v);
  const res = await api('', '/api/auth/register', { method: 'POST', body: fd });
  assert.equal(res.status, 201);
  sqlite.exec('DELETE FROM auth_rate_limits');
  const id = Number((await res.json()).user_id);
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('session=')).split(';')[0];
  const client = new E2eeClient(id, memBackend(), (input, init) => api(cookie, input, init));
  if (withKeys) await client.ensureInitialized();
  return { id, username, cookie, client };
}

const follow = (a, b) => sqlite.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(a.id, b.id);
function addStory(user) {
  const now = Date.now();
  return Number(sqlite.prepare('INSERT INTO stories (user_id, image_key, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(user.id, `stories/${user.id}/${now}_abc.webp`, new Date(now - 60000).toISOString(), new Date(now + 3600000).toISOString()).lastInsertRowid);
}
const storiesOf = async (viewer, user) => (await (await api(viewer.cookie, `/api/stories/user?username=${user.username}`)).json()).stories;
const messagesFrom = (user) => sqlite.prepare('SELECT * FROM messages WHERE sender_id = ? ORDER BY id').all(user.id);
async function until(check, label) {
  for (let i = 0; i < 400; i++) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  assert.fail(`Timed out: ${label}`);
}

function makeBrowser(user) {
  const elements = new Map();
  const doc = { activeElement: null };
  class El {
    constructor() {
      this.listeners = {}; this.classes = new Set(); this.style = {}; this.dataset = {}; this.attrs = {}; this.value = ''; this.textContent = ''; this.innerHTML = ''; this.children = [];
      this.classList = {
        add: (...c) => c.forEach((x) => this.classes.add(x)),
        remove: (...c) => c.forEach((x) => this.classes.delete(x)),
        contains: (c) => this.classes.has(c),
        toggle: (c, on) => { if (on ?? !this.classes.has(c)) this.classes.add(c); else this.classes.delete(c); },
      };
    }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    fire(type, props = {}) {
      const e = { type, target: this, prevented: false, preventDefault() { this.prevented = true; }, stopPropagation() {}, ...props };
      (this.listeners[type] || []).forEach((fn) => fn(e));
      return e;
    }
    setAttribute(k, v) { this.attrs[k] = v; }
    getAttribute(k) { return this.attrs[k] ?? null; }
    get firstElementChild() { return this.children[0] || null; }
    get className() { return [...this.classes].join(' '); }
    set className(v) { this.classes = new Set(String(v).split(' ').filter(Boolean)); }
    appendChild(c) { this.children.push(c); return c; }
    insertBefore(c, ref) { this.children.splice(ref ? this.children.indexOf(ref) : this.children.length, 0, c); return c; }
    removeChild(c) { this.children.splice(this.children.indexOf(c), 1); return c; }
    replaceChild(c, old) { this.children[this.children.indexOf(old)] = c; return old; }
    querySelector() { return null; }
    querySelectorAll() { return []; }
    getBoundingClientRect() { return { left: 0, width: 100 }; }
    focus() { doc.activeElement = this; this.fire('focus'); }
    blur() { if (doc.activeElement === this) { doc.activeElement = null; this.fire('blur'); } }
  }
  const el = (id) => elements.get(id) || elements.set(id, new El()).get(id);
  Object.assign(doc, {
    getElementById: (id) => (id === 'appPageRoot' ? null : el(id)),
    createElement: () => new El(), querySelector: () => null, querySelectorAll: () => [],
    addEventListener() {}, body: new El(),
  });
  const b = { el, toasts: [], events: [], music: [], requests: [], onSend: null, input: el('storyReplyInput'), sendBtn: el('storyReplySendBtn') };
  const win = {
    document: doc, console, URL, Blob, FormData, CustomEvent, atob, btoa, performance,
    setTimeout, clearTimeout, requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    Image: class {}, addEventListener() {}, removeEventListener() {},
    dispatchEvent: (e) => { b.events.push(e); return true; },
    fetch: async (url, init = {}) => {
      b.requests.push({ url, init });
      if (url === '/api/messages/send' && b.onSend) {
        const forced = await b.onSend();
        if (forced) return forced;
      }
      return api(user.cookie, url, init);
    },
    __pgStoriesCurrentUserId: user.id,
    loadPhotogramE2ee: async () => ({ getClient: () => user.client }),
    showAppToast: (m) => b.toasts.push(m),
    pgPostMusic: { play: () => b.music.push('play'), stop: () => b.music.push('stop'), hold: () => b.music.push('hold'), release: () => b.music.push('release'), isSoundOff: () => false },
    pgFlingAway() {},
    pgSpringBack() {},
  };
  win.window = win;
  vm.createContext(win);
  vm.runInContext(viewerMod.renderStoryViewerScript(t), win);
  vm.runInContext(shareMod.renderShareSheetScript(0, t), win);
  b.win = win;
  b.sends = () => b.requests.filter((r) => r.url === '/api/messages/send');
  b.enter = (props = {}) => b.input.fire('keydown', { key: 'Enter', ...props });
  b.write = (txt) => { b.input.focus(); b.input.value = txt; };
  b.toast = (n) => until(() => b.toasts.length >= n, `toast ${n}`);
  return b;
}

const withMusic = (list) => list.map((s) => ({ ...s, music: { id: '123', title: 'Song', artist: 'Band', start: 0, end: 15 } }));
const viewerUser = await makeUser('viewer_r');
const author = await makeUser('author_r');
const eve = await makeUser('eve_r');
follow(author, viewerUser);
const storyId = addStory(author);
const eveStoryId = addStory(eve);
const prekeys = sqlite.prepare('SELECT COUNT(*) AS n FROM e2ee_prekeys WHERE user_id = ?').get(author.id).n;
assert.ok(prekeys > 25, 'Prekeys must be stored across several D1-sized inserts');
console.log('1. Key registration stays within the D1 variable limit PASSED');

for (const code of ['en', 'ru', 'uz', 'kz']) {
  const tr = getTranslations(code);
  const html = viewerMod.renderStoryViewerHtml(tr);
  assert.match(html, /id="storyReplyInput"[^>]*enterkeyhint="send"[^>]*>\s*<button type="button" class="story-reply-send-btn" id="storyReplySendBtn" aria-label="[^"]+"/);
  for (const key of ['replySent', 'replyRequestSent', 'replyKeyChanged']) assert.ok(tr.stories[key], `${code}.stories.${key}`);
  new Function(viewerMod.renderStoryViewerScript(tr));
  new Function(shareMod.renderShareSheetScript(0, tr));
}
const css = await (await api(viewerUser.cookie, '/app.css')).text();
assert.ok(css.includes('.story-reply-input:not(:placeholder-shown) + .story-reply-send-btn'), 'Send button must appear once text is typed');
console.log('2. Visible send button and strings in four languages PASSED');

{
  const b = makeBrowser(viewerUser);
  b.win.openStoryViewer(withMusic(await storiesOf(viewerUser, author)), 0);
  b.write('  Great photo!  ');
  assert.equal(b.music.at(-1), 'hold', 'Typing must pause the story music');
  assert.equal(b.enter({ isComposing: true }).prevented, false);
  assert.equal(b.sends().length, 0, 'IME confirmation must not send');

  let releaseSend;
  b.onSend = () => new Promise((r) => { releaseSend = () => r(null); });
  b.enter();
  b.enter();
  b.sendBtn.fire('click');
  assert.equal(b.sendBtn.fire('mousedown').prevented, true, 'The send button must not steal focus from the field');
  await until(() => releaseSend, 'request in flight');
  assert.equal(b.input.value, '  Great photo!  ', 'Text must stay until the server confirms');
  b.input.blur();
  assert.equal(b.music.at(-1), 'hold', 'Music must stay paused while the reply is being sent');
  releaseSend();
  await b.toast(1);

  assert.deepEqual(b.toasts, [t.stories.replySent]);
  assert.equal(b.input.value, '');
  assert.equal(b.music.at(-1), 'release', 'The story must resume after sending');
  assert.equal(b.sends().length, 1, 'Enter twice plus a click must send once');
  const rows = messagesFrom(viewerUser);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].is_encrypted, 1);
  assert.equal(rows[0].body, '');
  assert.ok(!JSON.stringify(rows[0]).includes('Great photo') && !String(b.sends()[0].init.body).includes('Great photo'), 'Plaintext must never leave the browser');

  const dec = await author.client.decryptMessage({ ...rows[0], ciphertext_envelope: rows[0].ciphertext_envelope });
  assert.equal(dec.ok, true);
  assert.equal(dec.payload.text, 'Great photo!');
  assert.equal(dec.payload.sharedStory.storyId, String(storyId));
  assert.equal(dec.payload.sharedStory.authorUsername, author.username);
  assert.ok(dec.payload.sharedStory.imageKey.startsWith('stories/'));
  const ev = b.events.find((e) => e.type === 'pg:dm-message-sent');
  assert.equal(ev.detail.partnerId, author.id);
  assert.equal(ev.detail.payload.sharedStory.storyId, String(storyId));
  console.log('3. Reply reaches the author encrypted, once, with the story attached PASSED');

  const before = messagesFrom(viewerUser).length;
  b.onSend = async () => new Response('{}', { status: 500 });
  b.write('Keep me');
  b.sendBtn.fire('click');
  await b.toast(2);
  assert.equal(b.toasts[1], t.common.networkError);
  assert.equal(b.input.value, 'Keep me');
  assert.equal(b.music.at(-1), 'hold', 'The story must stay paused while the field is focused');

  const sendsBefore = b.sends().length;
  const load = b.win.loadPhotogramE2ee;
  b.win.loadPhotogramE2ee = async () => { throw new Error('blocked'); };
  b.enter();
  await b.toast(3);
  b.win.loadPhotogramE2ee = async () => ({ getClient: () => ({ ensureInitialized: async () => 1, encryptMessage: async () => { throw Object.assign(new Error('x'), { code: 'KEY_CHANGED' }); } }) });
  b.enter();
  await b.toast(4);
  assert.equal(b.toasts[3], t.stories.replyKeyChanged);
  assert.equal(b.sends().length, sendsBefore, 'No request may be sent when encryption fails');
  assert.equal(b.input.value, 'Keep me');
  b.win.loadPhotogramE2ee = load;

  let failSend;
  b.onSend = () => new Promise((r) => { failSend = () => r(new Response('{}', { status: 500 })); });
  b.enter();
  await until(() => failSend, 'failing request in flight');
  b.win.closeStoryViewer();
  assert.equal(b.input.value, '');
  failSend();
  await b.toast(5);
  b.win.openStoryViewer(await storiesOf(viewerUser, eve), 0);
  assert.equal(b.input.value, '', 'A draft must not leak to another author');
  b.win.openStoryViewer(await storiesOf(viewerUser, author), 0);
  assert.equal(b.input.value, 'Keep me', 'A failed reply must survive closing the viewer');
  assert.equal(messagesFrom(viewerUser).length, before);
  console.log('4. Failures keep the text and never fall back to plaintext PASSED');

  const [real] = await storiesOf(viewerUser, author);
  b.onSend = null;
  b.win.openStoryViewer([{ id: real.id, dataUrl: '/media/x', createdAt: Date.now(), authorId: eve.id, authorUsername: author.username }], 0);
  b.write('For the author');
  b.enter();
  await b.toast(6);
  const last = messagesFrom(viewerUser).at(-1);
  assert.ok(JSON.parse(last.ciphertext_envelope).every((x) => x.u !== eve.id), 'A forged author id in a shared card must not redirect the reply');
  assert.equal((await author.client.decryptMessage(last)).payload.text, 'For the author');
  const count = messagesFrom(viewerUser).length;
  b.win.openStoryViewer([{ id: String(eveStoryId), dataUrl: '/media/x', createdAt: Date.now(), authorId: eve.id, authorUsername: author.username }], 0);
  b.write('Nope');
  b.enter();
  await b.toast(7);
  assert.equal(b.toasts[6], t.share.storyUnavailable);
  assert.equal(b.input.value, 'Nope');
  assert.equal(messagesFrom(viewerUser).length, count);
  console.log('5. The recipient is always the story author known to the server PASSED');
}

{
  const b = makeBrowser(viewerUser);
  b.win.openStoryViewer(await storiesOf(viewerUser, eve), 0);
  b.write('Hello');
  b.enter();
  await b.toast(1);
  assert.equal(b.toasts[0], t.stories.replyRequestSent);
  const conv = sqlite.prepare("SELECT * FROM conversations WHERE request_status = 'pending'").all();
  assert.equal(conv.length, 1);
  assert.equal(conv[0].request_sender_id, viewerUser.id);
  b.write('Second');
  b.enter();
  await b.toast(2);
  assert.equal(b.toasts[1], t.security.msgRequestsAwaitingAccept);
  assert.equal(b.input.value, 'Second');

  const closed = await makeUser('closed_r');
  addStory(closed);
  sqlite.prepare("UPDATE users SET message_requests_policy = 'never' WHERE id = ?").run(closed.id);
  b.win.openStoryViewer(await storiesOf(viewerUser, closed), 0);
  b.write('Hi');
  b.enter();
  await b.toast(3);
  assert.equal(b.toasts[2], t.security.msgRequestsDisabledNotice);
  assert.equal(b.input.value, 'Hi');
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM conversations WHERE user1_id = ? OR user2_id = ?').get(closed.id, closed.id).n, 0);

  const keyless = await makeUser('keyless_r', false);
  addStory(keyless);
  b.win.openStoryViewer(await storiesOf(viewerUser, keyless), 0);
  b.write('Hey');
  b.enter();
  await b.toast(4);
  assert.equal(b.toasts[3], t.share.partnerNotReady);
  assert.equal(b.input.value, 'Hey');

  const own = makeBrowser(eve);
  own.win.openStoryViewer(await storiesOf(eve, eve), 0);
  own.write('Me');
  own.enter();
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(own.sends().length, 0, 'Replying to your own story must be impossible');
  console.log('6. Message requests, recipient policy, missing keys and own stories PASSED');
}

{
  const owner = await makeUser('owner_v');
  const seenId = addStory(owner);
  const viewed = () => hubEvents.filter((e) => e.event?.type === 'story.viewed');
  const post = (path, who) => api(who.cookie, path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://photogramapp.com' }, body: JSON.stringify({ story_id: seenId, liked: true }) });
  hubEvents.length = 0;
  assert.equal((await post('/api/stories/view', owner)).status, 200);
  assert.equal(viewed().length, 0, 'Own view must not be reported');
  assert.equal((await post('/api/stories/view', viewerUser)).status, 200);
  assert.equal((await post('/api/stories/view', viewerUser)).status, 200);
  assert.deepEqual(viewed().map((e) => [e.to, e.event.story_id, e.event.viewer_id]), [[`u:${owner.id}`, seenId, viewerUser.id]], 'A new viewer is reported once and only to the author');
  assert.equal((await post('/api/stories/like', viewerUser)).status, 200);
  assert.equal(viewed().length, 1);

  const b = makeBrowser(owner);
  const count = b.el('storyViewerViewsCount');
  const shown = () => count.children.map((c) => (c.className === 'pg-roll-digit' ? c.children[0].style.transform.match(/-(\d+)0?%/)[1].replace(/0$/, '') || '0' : c.textContent)).join('');
  const list = await storiesOf(owner, owner);
  assert.equal(list[0].viewersCount, 1);
  b.win.openStoryViewer(list, 0);
  assert.ok(count.classes.has('is-shown'));
  assert.equal(shown(), '1');
  b.win.openStoryViewer([{ ...list[0], id: 'local_1', viewersCount: 0 }], 0);
  assert.ok(!count.classes.has('is-shown'), 'Zero viewers must show nothing');
  b.win.openStoryViewer([{ ...list[0], id: 'local_1', viewersCount: 42 }], 0);
  assert.equal(shown(), '42');
  b.win.openStoryViewer(list, 0);
  const live = { type: 'story.viewed', story_id: seenId, viewer_id: eve.id };
  b.win.pgOnStoryViewed(live);
  b.win.pgOnStoryViewed(live);
  assert.equal(shown(), '2', 'The same viewer must be counted once');
  console.log('7. Story viewers count and the live event for the author PASSED');
}

console.log('All story reply tests PASSED');
process.exit(0);
