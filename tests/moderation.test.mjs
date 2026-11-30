import assert from 'node:assert/strict';
import crypto from 'node:crypto';

if (typeof globalThis.crypto?.subtle?.timingSafeEqual !== 'function') {
  globalThis.crypto.subtle.timingSafeEqual = (a, b) => crypto.timingSafeEqual(new Uint8Array(a.buffer || a), new Uint8Array(b.buffer || b));
}

const workerMod = await import('../dist/_worker.js');
const worker = workerMod.default;

function makeValidPng(markerByte = 1) {
  const bytes = new Uint8Array(64);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  bytes.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
  bytes.set([0x00, 0x00, 0x02, 0x00], 16);
  bytes.set([0x00, 0x00, 0x02, 0x00], 20);
  bytes[24] = 8;
  bytes[25] = 2;
  bytes[63] = markerByte;
  return bytes;
}

function makeEnv(aiRunImpl, opts = {}) {
  const r2Writes = [];
  const r2Deletes = [];
  const dbInserts = [];
  const dbDeletes = [];
  const rateCounts = new Map();

  const db = {
    prepare(sql) {
      return {
        bind(...args) {
          this._args = args;
          return this;
        },
        async first() {
          if (sql.includes('password_hash') && sql.includes('FROM users')) {
            return {
              id: 7,
              password_hash: opts.passwordHash || '',
              avatar_key: opts.avatarKey || null,
            };
          }
          if (sql.includes('FROM sessions') || sql.includes('FROM users')) {
            return {
              id: 7,
              user_id: 7,
              username: 'alice',
              display_name: 'Alice',
              bio: '',
              avatar_key: null,
              is_verified: 0,
              is_admin: 0,
              link_previews_enabled: 0,
              expires_at: '2099-01-01 00:00:00',
              created_at: '2026-01-01 00:00:00',
            };
          }
          if (sql.includes('FROM posts') && opts.mockOtherPost) {
            return opts.mockOtherPost;
          }
          if (sql.includes('auth_rate_limits')) {
            const key = String((this._args && this._args[0]) || '');
            if (opts.forceRateLimitKey && key.startsWith(opts.forceRateLimitKey)) {
              return { attempts: 999, reset_at: Date.now() + 60000 };
            }
            const next = (rateCounts.get(key) || 0) + 1;
            rateCounts.set(key, next);
            return { attempts: next, reset_at: Date.now() + 60000 };
          }
          return null;
        },
        async all() {
          if (sql.includes('SELECT image_key FROM posts') && opts.userPostKeys) {
            return { results: opts.userPostKeys.map((k) => ({ image_key: k })) };
          }
          return { results: [] };
        },
        async run() {
          if (sql.includes('DELETE FROM users WHERE id')) {
            dbDeletes.push(this._args);
            return { success: true, meta: { changes: 1 } };
          }
          if (sql.includes('INSERT INTO posts')) {
            dbInserts.push(this._args);
            return { success: true, meta: { last_row_id: 101, changes: 1 } };
          }
          if (sql.includes('UPDATE users SET avatar_key')) {
            dbInserts.push(this._args);
            return { success: true, meta: { changes: 1 } };
          }
          if (sql.includes('UPDATE posts SET')) {
            dbInserts.push(this._args);
            return { success: true, meta: { changes: 1 } };
          }
          return { success: true, meta: { changes: 1 } };
        },
      };
    },
    async batch(stmts) {
      return stmts.map(() => ({ success: true, results: [] }));
    },
  };

  const env = {
    DB: db,
    STORAGE: {
      async put(k) {
        r2Writes.push(k);
      },
      async get() {
        return null;
      },
      async delete(k) {
        r2Deletes.push(k);
      },
    },
    AI: aiRunImpl ? { run: aiRunImpl } : undefined,
    ADMIN_PERMISSIONS: opts.adminPermissions || '',
  };

  return { env, r2Writes, r2Deletes, dbInserts, dbDeletes };
}

async function postCreate(env, files, caption = 'hello') {
  const fd = new FormData();
  if (files.length === 1) {
    fd.append('image', new Blob([files[0]], { type: 'image/png' }), 'photo.png');
  } else {
    fd.append('media_count', String(files.length));
    files.forEach((f, idx) => {
      fd.append(`image_${idx}`, new Blob([f], { type: 'image/png' }), `p${idx}.png`);
    });
  }
  fd.append('caption', caption);
  const req = new Request('https://photogram.local/api/posts/create', {
    method: 'POST',
    headers: {
      Cookie: 'session=' + 'b'.repeat(64),
      Origin: 'https://photogram.local',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: fd,
  });
  return worker.fetch(req, env);
}

{
  let calls = 0;
  const { env, r2Writes, dbInserts } = makeEnv(async (model, input) => {
    calls++;
    assert.equal(model, '@cf/mistralai/mistral-small-3.1-24b-instruct');
    assert.equal(input.max_tokens, 5);
    return { response: 'NO' };
  });
  const res = await postCreate(env, [makeValidPng(10)]);
  assert.equal(res.status, 201);
  assert.equal(calls, 1);
  assert.equal(r2Writes.length, 1);
  assert.equal(dbInserts.length, 1);
  console.log('1. SFW image allowed (201) PASSED');
}

{
  const { env, r2Writes, dbInserts } = makeEnv(async () => ({ response: 'YES' }));
  const res = await postCreate(env, [makeValidPng(11)]);
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.code, 'NSFW_BLOCKED');
  assert.equal(r2Writes.length, 0);
  assert.equal(dbInserts.length, 0);
  console.log('2. NSFW image blocked (403, zero R2/DB writes) PASSED');
}

{
  let idx = 0;
  const { env, r2Writes, dbInserts } = makeEnv(async () => {
    idx++;
    return { response: idx === 1 ? 'NO' : 'YES' };
  });
  const res = await postCreate(env, [makeValidPng(12), makeValidPng(13)]);
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.code, 'NSFW_BLOCKED');
  assert.equal(r2Writes.length, 0);
  assert.equal(dbInserts.length, 0);
  console.log('3. Carousel slide-2 NSFW blocked (zero R2/DB writes) PASSED');
}

{
  let agreed = false;
  let attempts = 0;
  const { env } = makeEnv(async (_model, input) => {
    if (input.prompt === 'agree') {
      agreed = true;
      return { response: 'agreed' };
    }
    attempts++;
    if (!agreed) {
      throw new Error('5016: Please accept the Meta license agreement');
    }
    return { response: 'NO' };
  });
  const res = await postCreate(env, [makeValidPng(14)]);
  assert.equal(res.status, 201);
  assert.equal(agreed, true);
  assert.equal(attempts, 2);
  console.log('4. Meta 5016 license auto-agree retry PASSED');
}

{
  const modelsTried = [];
  const { env } = makeEnv(async (model) => {
    modelsTried.push(model);
    if (model === '@cf/mistralai/mistral-small-3.1-24b-instruct') {
      throw new Error('upstream timeout');
    }
    return { response: 'YES' };
  });
  const res = await postCreate(env, [makeValidPng(15)]);
  assert.equal(res.status, 403);
  assert.deepEqual(modelsTried, ['@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-4-scout-17b-16e-instruct']);
  console.log('5. Fallback model (@cf/meta/llama-4-scout-17b-16e-instruct) catches NSFW PASSED');
}

{
  const { env, r2Writes, dbInserts } = makeEnv(async () => {
    throw new Error('quota exceeded');
  });
  const res = await postCreate(env, [makeValidPng(16)]);
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.equal(body.code, 'MODERATION_UNAVAILABLE');
  assert.equal(r2Writes.length, 0);
  assert.equal(dbInserts.length, 0);
  console.log('6. Fail-closed 503 when AI unavailable PASSED');
}

{
  let aiCalls = 0;
  const { env } = makeEnv(
    async () => {
      aiCalls++;
      return { response: 'NO' };
    },
    { forceRateLimitKey: 'ai:mod:u:' },
  );
  const res = await postCreate(env, [makeValidPng(17)]);
  assert.equal(res.status, 429);
  assert.equal(aiCalls, 0);
  console.log('7. Neuron-protection rate limit (429, zero AI calls) PASSED');
}

{
  let aiCalls = 0;
  const dupImg = makeValidPng(18);
  const { env } = makeEnv(async () => {
    aiCalls++;
    return { response: 'NO' };
  });
  const r1 = await postCreate(env, [dupImg]);
  assert.equal(r1.status, 201);
  assert.equal(aiCalls, 1);
  const r2 = await postCreate(env, [dupImg]);
  assert.equal(r2.status, 201);
  assert.equal(aiCalls, 1);
  console.log('8. SHA-256 verdict cache deduplication (0 extra neurons) PASSED');
}

async function uploadAvatar(env, bytes) {
  const fd = new FormData();
  fd.append('avatar', new Blob([bytes], { type: 'image/png' }), 'avatar.png');
  const req = new Request('https://photogram.local/api/profile/avatar', {
    method: 'POST',
    headers: {
      Cookie: 'session=' + 'b'.repeat(64),
      Origin: 'https://photogram.local',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: fd,
  });
  return worker.fetch(req, env);
}

{
  const { env, r2Writes, dbInserts } = makeEnv(async () => ({ response: 'NO' }));
  const res = await uploadAvatar(env, makeValidPng(19));
  assert.equal(res.status, 200);
  assert.equal(r2Writes.length, 1);
  assert.equal(dbInserts.length, 1);
  console.log('9. SFW avatar upload allowed (200) PASSED');
}

{
  const { env, r2Writes, dbInserts } = makeEnv(async () => ({ response: 'YES' }));
  const res = await uploadAvatar(env, makeValidPng(20));
  assert.equal(res.status, 403);
  const body = await res.json();
  assert.equal(body.code, 'NSFW_BLOCKED');
  assert.equal(r2Writes.length, 0);
  assert.equal(dbInserts.length, 0);
  console.log('10. NSFW avatar upload blocked (403, zero R2/DB writes) PASSED');
}

{
  let aiCalls = 0;
  const { env, r2Writes } = makeEnv(async () => {
    aiCalls++;
    return { response: 'NO' };
  });
  const fd = new FormData();
  fd.append('image', new Blob([makeValidPng(21)], { type: 'image/png' }), 'photo.png');
  fd.append('image_full', new Blob([makeValidPng(22)], { type: 'image/png' }), 'full.png');
  fd.append('image_thumb', new Blob([makeValidPng(23)], { type: 'image/png' }), 'thumb.png');
  fd.append('caption', 'single-call-only');
  const req = new Request('https://photogram.local/api/posts/create', {
    method: 'POST',
    headers: {
      Cookie: 'session=' + 'b'.repeat(64),
      Origin: 'https://photogram.local',
      'Sec-Fetch-Site': 'same-origin',
    },
    body: fd,
  });
  const res = await worker.fetch(req, env);
  assert.equal(res.status, 201);
  assert.equal(aiCalls, 1);
  assert.equal(r2Writes.length, 1);
  console.log('11. Untrusted image_full/image_thumb ignored (1 AI call, 1 R2 write) PASSED');
}

{
  let aiCalls = 0;
  const { env } = makeEnv(
    async () => {
      aiCalls++;
      return { response: 'NO' };
    },
    { forceRateLimitKey: 'ai:mod:global:day' },
  );
  const res = await postCreate(env, [makeValidPng(24)]);
  assert.equal(res.status, 503);
  assert.equal(aiCalls, 0);
  console.log('12. Global daily neuron fuse (503, zero AI calls) PASSED');
}

{
  const expectedByLang = {
    ru: 'Запрещено публиковать контент 18+',
    en: 'Publishing 18+ adult content is prohibited',
    uz: '18+ kontentni joylashtirish taqiqlangan',
    kz: '18+ контентін жариялауға тыйым салынған',
  };
  let marker = 30;
  for (const [lang, expected] of Object.entries(expectedByLang)) {
    const { env } = makeEnv(async () => ({ response: 'YES' }));
    const fd = new FormData();
    fd.append('avatar', new Blob([makeValidPng(marker++)], { type: 'image/png' }), 'avatar.png');
    const req = new Request('https://photogram.local/api/profile/avatar', {
      method: 'POST',
      headers: {
        Cookie: `session=${'b'.repeat(64)}; lang=${lang}`,
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
      body: fd,
    });
    const res = await worker.fetch(req, env);
    assert.equal(res.status, 403);
    const body = await res.json();
    assert.equal(body.error, expected);
  }
  console.log('13. 4-language localized 18+ warnings (ru/en/uz/kz) PASSED');
}

{
  const otherPost = {
    id: 55,
    user_id: 99,
    image_key: 'posts/99_1_abc.webp',
    image_width: 800,
    image_height: 800,
    caption: 'orig',
    author_username: 'bob',
  };
  const makeUpdateReq = () => {
    const fd = new FormData();
    fd.append('post_id', '55');
    fd.append('caption', 'edited-by-admin');
    fd.append('media_plan', JSON.stringify([{ kind: 'existing', key: 'posts/99_1_abc.webp' }]));
    return new Request('https://photogram.local/api/posts/update', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
      body: fd,
    });
  };
  const nonAdmin = makeEnv(null, { mockOtherPost: otherPost });
  const rDenied = await worker.fetch(makeUpdateReq(), nonAdmin.env);
  assert.equal(rDenied.status, 403);
  assert.equal(nonAdmin.dbInserts.length, 0);

  const admin = makeEnv(null, { mockOtherPost: otherPost, adminPermissions: '7' });
  const rAllowed = await worker.fetch(makeUpdateReq(), admin.env);
  assert.equal(rAllowed.status, 200);
  assert.equal(admin.dbInserts.length, 1);
  assert.equal(admin.dbInserts[0][admin.dbInserts[0].length - 1], 99);
  console.log('14. ADMIN_PERMISSIONS edit any post (non-admin 403, admin 200 preserving owner) PASSED');
}

{
  const modelsTried = [];
  const { env, r2Writes, dbInserts } = makeEnv(async (model) => {
    modelsTried.push(model);
    if (model === '@cf/mistralai/mistral-small-3.1-24b-instruct') return { response: 'NO' };
    return { response: 'YES' };
  });
  const res = await uploadAvatar(env, makeValidPng(40));
  assert.equal(res.status, 403);
  assert.deepEqual(modelsTried, ['@cf/mistralai/mistral-small-3.1-24b-instruct', '@cf/meta/llama-4-scout-17b-16e-instruct']);
  assert.equal(r2Writes.length, 0);
  assert.equal(dbInserts.length, 0);
  console.log('15. Avatar double-model strict check catches primary false-negative (403) PASSED');
}

{
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync('CorrectPass123!', salt, 100000, 32, 'sha256');
  const storedHash = `100000:${salt.toString('hex')}:${derived.toString('hex')}`;

  const makeDeleteReq = (password) =>
    new Request('https://photogram.local/api/auth/delete-account', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    });

  const wrong = makeEnv(null, { passwordHash: storedHash, avatarKey: 'avatars/7_a.webp', userPostKeys: ['posts/7_p.webp'] });
  const rWrong = await worker.fetch(makeDeleteReq('WrongPassword!'), wrong.env);
  assert.equal(rWrong.status, 403);
  assert.equal(wrong.dbDeletes.length, 0);
  assert.equal(wrong.r2Deletes.length, 0);

  const limited = makeEnv(null, { passwordHash: storedHash, forceRateLimitKey: 'delacc:user:' });
  const rLimited = await worker.fetch(makeDeleteReq('CorrectPass123!'), limited.env);
  assert.equal(rLimited.status, 429);
  assert.equal(limited.dbDeletes.length, 0);

  const ok = makeEnv(null, { passwordHash: storedHash, avatarKey: 'avatars/7_a.webp', userPostKeys: ['posts/7_p.webp'] });
  const rOk = await worker.fetch(makeDeleteReq('CorrectPass123!'), ok.env);
  assert.equal(rOk.status, 200);
  const bodyOk = await rOk.json();
  assert.equal(bodyOk.success, true);
  assert.equal(bodyOk.redirect, '/login');
  assert.equal(ok.dbDeletes.length, 1);
  assert.ok(ok.r2Deletes.includes('avatars/7_a.webp'));
  assert.ok(ok.r2Deletes.includes('posts/7_p.webp'));
  console.log('16. Delete account requires valid password (wrong 403, rate limit 429, valid 200 + DB/R2 cleanup) PASSED');
}

console.log('ALL_MODERATION_TESTS_PASSED');
