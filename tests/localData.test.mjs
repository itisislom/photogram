import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';

const bundle = fs.readFileSync(new URL('../dist/e2ee.js', import.meta.url), 'utf8');
const soon = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

class FakeIndexedDb {
  constructor() { this.dbs = new Map(); this.rejectCryptoKeys = false; }
  record(name) {
    if (!this.dbs.has(name)) this.dbs.set(name, { exists: false, stores: new Map(), open: new Set(), queue: Promise.resolve() });
    return this.dbs.get(name);
  }
  databases() { return Promise.resolve([...this.dbs].filter(([, r]) => r.exists).map(([name]) => ({ name, version: 1 }))); }
  open(name) {
    const req = {};
    const rec = this.record(name);
    rec.queue = rec.queue.then(async () => {
      await soon();
      const db = this.connect(rec);
      req.result = db;
      if (!rec.exists) { rec.exists = true; req.onupgradeneeded?.(); }
      rec.open.add(db);
      req.onsuccess?.();
    });
    return req;
  }
  deleteDatabase(name) {
    const req = {};
    const rec = this.record(name);
    rec.queue = rec.queue.then(async () => {
      await soon();
      for (const db of [...rec.open]) db.onversionchange?.();
      if (rec.open.size) req.onblocked?.();
      while (rec.open.size) await soon(5);
      rec.exists = false;
      rec.stores = new Map();
      req.onsuccess?.();
    });
    return req;
  }
  connect(rec) {
    const idb = this;
    return {
      objectStoreNames: { contains: (n) => rec.stores.has(n) },
      createObjectStore: (n) => rec.stores.set(n, new Map()),
      close() { rec.open.delete(this); },
      transaction() {
        if (!rec.open.has(this)) throw new Error('InvalidStateError');
        const tx = {};
        let active = 0;
        let last = soon();
        const run = (work) => {
          const req = {};
          active++;
          last = last.then(() => { req.result = work(); req.onsuccess?.(); active--; if (!active) queueMicrotask(() => { if (!active) tx.oncomplete?.(); }); });
          return req;
        };
        tx.objectStore = (n) => {
          const map = rec.stores.get(n);
          return {
            get: (k) => run(() => map.get(k)),
            put: (v, k) => {
              if (idb.rejectCryptoKeys && JSON.stringify(v, (_, x) => (x instanceof CryptoKey ? 'KEY!' : x)).includes('KEY!')) throw new Error('DataCloneError');
              return run(() => { map.set(k, v); });
            },
            delete: (k) => run(() => { map.delete(k); }),
            clear: () => run(() => map.clear()),
            openCursor: () => {
              const entries = [...map];
              const req = {};
              const step = (i) => {
                const inner = run(() => (i < entries.length ? { key: entries[i][0], value: entries[i][1], continue: () => step(i + 1) } : null));
                inner.onsuccess = () => { req.result = inner.result; req.onsuccess?.(); };
              };
              step(0);
              return req;
            },
          };
        };
        return tx;
      },
    };
  }
}

function makeStorage() {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k), map };
}

function openTab(browser, fetchImpl) {
  const names = ['crypto', 'TextEncoder', 'TextDecoder', 'atob', 'btoa', 'Blob', 'URL', 'CompressionStream', 'DecompressionStream', 'Response', 'FormData', 'setTimeout', 'clearTimeout', 'console', 'queueMicrotask', 'Uint8Array', 'ArrayBuffer', 'CryptoKey', 'Uint16Array', 'Uint32Array', 'Int32Array', 'Float64Array'];
  const ctx = Object.fromEntries(names.map((n) => [n, globalThis[n]]));
  Object.assign(ctx, { indexedDB: browser.idb, localStorage: browser.ls, document: {}, fetch: fetchImpl });
  ctx.window = ctx;
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(bundle, ctx);
  return ctx.PhotogramE2EE;
}

const newBrowser = () => ({ idb: new FakeIndexedDb(), ls: makeStorage() });
const never = () => new Promise(() => {});
const dbName = (uid) => `pg_signal_e2ee_u_${uid}`;
const exists = async (browser, uid) => (await browser.idb.databases()).some((d) => d.name === dbName(uid));
const contents = (browser, uid, store) => browser.idb.record(dbName(uid)).stores.get(store);

async function fill(api, uid, { key = true, synced = { 1: 0, 2: 1 }, messages = { 1: 0, 2: 1 }, gone = [] } = {}) {
  const client = api.getClient(uid);
  const put = (store, k, v) => client.store.backend.put(store, k, v);
  await put('meta', 'deviceId', 555);
  if (key) await put('meta', 'accountHistoryKey', { keyB64: btoa('k'.repeat(32)), version: 1 });
  await put('meta', 'accountKeyPair', { signPub: 'a' });
  await put('meta', 'historySyncedMap', synced);
  await put('meta', 'deleted_msg_ids', gone);
  for (const [id, editVersion] of Object.entries(messages)) await put('msgCache', id, { v: 1, text: `secret ${id}`, editVersion });
  return client;
}

const checks = [
  ['logout erases the browser copy before any answer from the network', async () => {
    const browser = newBrowser();
    const calls = [];
    const tab = openTab(browser, (url) => { calls.push(url); return never(); });
    const client = await fill(tab, 7);
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    await client.store.setDeviceSigningKey({ pubSpki: 'p', bindingSig: 'b' }, await crypto.subtle.exportKey('jwk', pair.privateKey));
    await client.store.setIdentityKeyPair({ pubKey: new ArrayBuffer(33), privKey: new ArrayBuffer(32) });
    const started = performance.now();
    const work = tab.wipeLocalData(7);
    while (await exists(browser, 7)) {
      assert.ok(performance.now() - started < 1000, 'the copy is still there after a second');
      await soon(5);
    }
    await work;
    assert.ok(performance.now() - started < 4000);
    assert.ok(calls.includes('/api/e2ee/devices'), 'the server must still be told about the device');
    assert.equal(browser.ls.getItem('pg_e2ee_wipe'), null);
    await assert.rejects(client.store.getDeviceId(), /closed/);
    await assert.rejects(tab.getClient(7).store.getDeviceId(), /closed/);
    assert.equal(await exists(browser, 7), false, 'a late request must not bring the database back');
  }],
  ['a second open tab does not keep the data', async () => {
    const browser = newBrowser();
    const first = openTab(browser, never);
    const second = openTab(browser, never);
    await fill(first, 8);
    const other = second.getClient(8);
    assert.equal(await other.store.getDeviceId(), 555);
    await first.wipeLocalData(8);
    assert.equal(await exists(browser, 8), false);
    await assert.rejects(other.store.getDeviceId(), /closed/);
    assert.equal(await exists(browser, 8), false);
  }],
  ['an erase that was blocked stays noted until it is finished', async () => {
    const browser = newBrowser();
    const tab = openTab(browser, never);
    await fill(tab, 9);
    const stuck = await new Promise((resolve) => { const req = browser.idb.open(dbName(9)); req.onsuccess = () => resolve(req.result); });
    await tab.wipeLocalData(9);
    assert.equal(browser.ls.getItem('pg_e2ee_wipe'), '[9]');
    stuck.close();
    await soon(40);
    assert.equal(await exists(browser, 9), false);
    assert.equal(browser.ls.getItem('pg_e2ee_wipe'), null);
  }],
  ['remote sign-out erases chats saved in the cloud and nothing else', async () => {
    const browser = newBrowser();
    const before = openTab(browser, never);
    await fill(before, 1);
    await fill(before, 2, { synced: { 1: 0 } });
    await fill(before, 3, { synced: { 1: 0, 2: 0 } });
    await fill(before, 4, { key: false });
    await fill(before, 5);
    await fill(before, 6, { synced: { 1: 0 }, gone: [2] });
    const cleared = await openTab(browser, never).clearSignedOutData([5]);
    assert.deepEqual([...cleared].sort(), [1, 6]);
    for (const uid of [1, 6]) {
      assert.equal(contents(browser, uid, 'msgCache').size, 0);
      assert.equal(contents(browser, uid, 'meta').has('accountHistoryKey'), false);
      assert.equal(contents(browser, uid, 'meta').has('accountKeyPair'), false);
      assert.equal(contents(browser, uid, 'meta').get('deviceId'), 555, 'the device stays the same after signing in again');
    }
    for (const uid of [2, 3, 4, 5]) assert.equal(contents(browser, uid, 'msgCache').size, 2, `account ${uid} would lose messages`);
    for (const uid of [2, 3, 5]) assert.equal(contents(browser, uid, 'meta').has('accountHistoryKey'), true);
  }],
  ['the account in use on the page is never cleared', async () => {
    const browser = newBrowser();
    const tab = openTab(browser, never);
    await fill(tab, 1);
    assert.equal((await tab.clearSignedOutData([])).length, 0);
    assert.equal(contents(browser, 1, 'msgCache').size, 2);
  }],
  ['the device signing key cannot be taken out, old records are upgraded', async () => {
    const browser = newBrowser();
    const client = openTab(browser, never).getClient(11);
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const jwk = await crypto.subtle.exportKey('jwk', pair.privateKey);
    await client.store.backend.put('meta', 'deviceSigningKey', { pubSpki: 'p', bindingSig: 'b', privJwk: jwk });
    const verify = async (sig) => crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pair.publicKey, Buffer.from(sig, 'base64'), Buffer.from('hello'));
    assert.ok(await verify(await client.signEcdsaP256('hello')), 'an old record must keep working');
    const { freshlyCreated } = await client.ensureSigningKeyPair(1, null);
    assert.equal(freshlyCreated, false);
    const saved = contents(browser, 11, 'meta').get('deviceSigningKey');
    assert.equal(saved.privJwk, undefined);
    assert.equal(saved.privKey.extractable, false);
    await assert.rejects(crypto.subtle.exportKey('jwk', saved.privKey));
    assert.ok(await verify(await client.signEcdsaP256('hello')));
    browser.idb.rejectCryptoKeys = true;
    await client.store.setDeviceSigningKey({ pubSpki: 'p', bindingSig: 'b' }, jwk);
    assert.ok(await verify(await client.signEcdsaP256('hello')), 'a browser that cannot keep key objects must still work');
  }],
  ['key and message buffers are filled with zeros after use', async () => {
    const browser = newBrowser();
    const client = openTab(browser, never).getClient(12);
    const raw = crypto.getRandomValues(new Uint8Array(32));
    await client.store.setAccountHistoryKey({ keyB64: Buffer.from(raw).toString('base64'), version: 1 });
    const seen = [];
    const { importKey, encrypt, decrypt } = crypto.subtle;
    const asBytes = (b) => (ArrayBuffer.isView(b) ? new Uint8Array(b.buffer, b.byteOffset, b.byteLength) : new Uint8Array(b));
    crypto.subtle.importKey = function (format, data, ...rest) { if (format === 'raw') seen.push(asBytes(data)); return importKey.call(this, format, data, ...rest); };
    crypto.subtle.encrypt = function (alg, key, data) { seen.push(asBytes(data)); return encrypt.call(this, alg, key, data); };
    crypto.subtle.decrypt = async function (...args) { const out = await decrypt.apply(this, args); seen.push(asBytes(out)); return out; };
    try {
      const copy = await client.encryptHistoryCopyForMessage(5, { v: 1, text: 'a private text', editVersion: 0 }, 0);
      const back = await client.tryDecryptFromHistoryCopy({ id: 5, edit_version: 0, history_copy: copy });
      assert.equal(back.payload.text, 'a private text');
    } finally {
      Object.assign(crypto.subtle, { importKey, encrypt, decrypt });
    }
    assert.equal(seen.length, 4);
    for (const buf of seen) assert.ok(buf.length > 0 && buf.every((b) => b === 0), 'a buffer still holds data');
  }],
  ['the page names the exact hash of the encryption file', async () => {
    const worker = (await import('../dist/_worker.js')).default;
    const html = await (await worker.fetch(new Request('https://photogramapp.com/login'), {})).text();
    const hash = `sha384-${createHash('sha384').update(bundle).digest('base64')}`;
    assert.ok(html.includes(`s.integrity = '${hash}'`));
  }],
  ['the server log has no private values', async () => {
    const worker = (await import('../dist/_worker.js')).default;
    const lines = [];
    const original = console.error;
    console.error = (...args) => lines.push(JSON.stringify(args));
    const DB = { prepare() { throw Object.assign(new Error('duplicate key "anna@example.com" 0123456789abcdef0123456789abcdef'), { code: '23505' }); } };
    let res;
    try {
      res = await worker.fetch(new Request('https://photogramapp.com/feed', { headers: { Cookie: `session=${'a'.repeat(64)}` } }), { DB });
    } finally {
      console.error = original;
    }
    assert.equal(res.status, 500);
    const text = lines.join('\n');
    assert.ok(text.includes('23505'), 'the error code must stay useful');
    assert.ok(!/anna|example\.com|0123456789abcdef/.test(text), text);
  }],
];

const results = await Promise.all(checks.map(async ([name, run], i) => {
  if (name.startsWith('key and message buffers')) return null;
  try { await run(); return `ok   ${name}`; } catch (err) { process.exitCode = 1; return `FAIL ${name}\n     ${err.stack}`; }
}));
for (const [name, run] of checks.filter(([n]) => n.startsWith('key and message buffers'))) {
  try { await run(); results.push(`ok   ${name}`); } catch (err) { process.exitCode = 1; results.push(`FAIL ${name}\n     ${err.stack}`); }
}
console.log(results.filter(Boolean).join('\n'));
process.exit(process.exitCode || 0);
