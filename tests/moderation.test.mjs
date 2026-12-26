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
          if (opts.mockOtherUser && sql.includes('FROM users')) {
            if (sql.includes('AND id != ?')) {
              return null;
            }
            const arg0 = this._args && this._args[0];
            if (Number(arg0) === Number(opts.mockOtherUser.id) || String(arg0 || '').toLowerCase() === String(opts.mockOtherUser.username).toLowerCase()) {
              return opts.mockOtherUser;
            }
          }
          if (sql.includes('FROM sessions') || sql.includes('FROM users')) {
            return {
              id: 7,
              user_id: 7,
              username: 'alice',
              display_name: 'Alice',
              bio: '',
              avatar_key: opts.sessionAvatarKey ?? null,
              is_verified: 0,
              is_admin: 0,
              link_previews_enabled: 0,
              expires_at: '2099-01-01 00:00:00',
              created_at: opts.sessionCreatedAt || '2026-01-01 00:00:00',
            };
          }
          if (sql.includes('SELECT COUNT(*) AS cnt FROM posts WHERE music_id = ?') && opts.musicPosts) {
            return { cnt: opts.musicPosts.length };
          }
          if (sql.includes('FROM comments c') && sql.includes('post_author_id') && opts.mockComment) {
            return opts.mockComment;
          }
          if (sql.includes('SELECT COUNT(*) as count FROM comments') && opts.mockCommentsList) {
            return { count: opts.mockCommentsList.length };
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
          if (opts.recAllPosts) {
            if (sql.includes('WITH candidate_posts AS') && sql.includes('author_affinity')) {
              return { results: opts.recRankedCandidates || opts.recAllPosts };
            }
            if (sql.includes('FROM posts p') && sql.includes('LEFT JOIN user_interactions ui') && sql.includes('ORDER BY p.id DESC')) {
              const lim = Number(this._args[this._args.length - 1]) || 80;
              const beforeId = sql.includes('p.id <') ? Number(this._args[this._args.length - 2]) : Number.MAX_SAFE_INTEGER;
              const filtered = opts.recAllPosts
                .filter((p) => p.id < beforeId)
                .sort((a, b) => b.id - a.id)
                .slice(0, lim)
                .map((p) => ({ id: p.id }));
              return { results: filtered };
            }
            if (sql.includes('WITH target_posts AS')) {
              const reqIds = (this._args || []).slice(1).map((x) => Number(x));
              const idSet = new Set(reqIds);
              return { results: opts.recAllPosts.filter((p) => idSet.has(p.id)) };
            }
          }
          if (opts.hashtagPosts && sql.includes("ESCAPE '!'")) {
            return { results: opts.hashtagPosts };
          }
          if (sql.includes('WHERE p.music_id = ?') && opts.musicPosts) {
            return { results: opts.musicPosts };
          }
          if (sql.includes('WHERE p.id IN (') && sql.includes('u.display_name') && (opts.hashtagPosts || opts.musicPosts)) {
            const wanted = new Set(this._args.map(Number));
            const pool = [...(opts.hashtagPosts || []), ...(opts.musicPosts || [])];
            return { results: pool.filter((p) => wanted.has(p.id)) };
          }
          if (sql.includes('FROM notifications n') && opts.mockNotifications) {
            return { results: opts.mockNotifications };
          }
          if (sql.includes('FROM comments c') && opts.mockCommentsList) {
            return { results: opts.mockCommentsList };
          }
          if (sql.includes('SELECT image_key FROM posts') && opts.userPostKeys) {
            return { results: opts.userPostKeys.map((k) => ({ image_key: k })) };
          }
          return { results: [] };
        },
        async run() {
          if (sql.includes('DELETE FROM users WHERE id') || sql.includes('DELETE FROM comments WHERE id')) {
            dbDeletes.push(this._args);
            return { success: true, meta: { changes: 1 } };
          }
          if (sql.includes('INSERT INTO comments')) {
            dbInserts.push(this._args);
            return { success: true, meta: { last_row_id: 501, changes: 1 } };
          }
          if (sql.includes('INSERT INTO posts')) {
            dbInserts.push(this._args);
            return { success: true, meta: { last_row_id: 101, changes: 1 } };
          }
          if (sql.includes('UPDATE users SET avatar_key') || sql.includes('UPDATE users SET username =')) {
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
    KLIPY_API: opts.klipyApi || '',
    PASSWORD_PEPPER: 'unit-test-pepper-value',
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

{
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const s = String(url);
    if (s.startsWith('https://itunes.apple.com/lookup?id=1440903439')) {
      return new Response(
        JSON.stringify({
          resultCount: 1,
          results: [
            {
              trackId: 1440903439,
              trackName: 'Blinding Lights',
              artistName: 'The Weeknd',
              artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/aa/bb/cc/100x100bb.jpg',
              previewUrl: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview125/v4/test.m4a',
              trackViewUrl: 'https://music.apple.com/us/album/blinding-lights/1440903439?uo=4',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response('Not Found', { status: 404 });
  };

  try {
    const sampleMusicPosts = [
      {
        id: 201,
        user_id: 7,
        image_key: 'posts/7_m1.webp',
        image_width: 800,
        image_height: 800,
        caption: 'First track post',
        created_at: '2026-11-30 12:00:00',
        edited_at: null,
        music_id: '1440903439',
        music_title: 'Blinding Lights',
        music_artist: 'The Weeknd',
        music_cover: '1440903439',
        music_start: 0,
        music_end: 15,
        username: 'alice',
        display_name: 'Alice',
        avatar_key: '',
        is_verified: 0,
        likes_count: 12,
        comments_count: 3,
      },
      {
        id: 200,
        user_id: 8,
        image_key: 'posts/8_m2.webp',
        image_width: 800,
        image_height: 800,
        caption: 'Second track post',
        created_at: '2026-11-30 11:00:00',
        edited_at: null,
        music_id: '1440903439',
        music_title: 'Blinding Lights',
        music_artist: 'The Weeknd',
        music_cover: '1440903439',
        music_start: 5,
        music_end: 20,
        username: 'bob',
        display_name: 'Bob',
        avatar_key: '',
        is_verified: 1,
        likes_count: 4,
        comments_count: 1,
      },
    ];
    const { env } = makeEnv(null, { musicPosts: sampleMusicPosts });

    const rBadPage = await worker.fetch(
      new Request('https://photogram.local/exploremusic?trackId=bad!', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      env,
    );
    assert.equal(rBadPage.status, 400);

    for (const lang of ['ru', 'en', 'uz', 'kz']) {
      const rPage = await worker.fetch(
        new Request('https://photogram.local/exploremusic?trackId=1440903439', {
          headers: { Cookie: `session=${'b'.repeat(64)}; lang=${lang}` },
        }),
        env,
      );
      assert.equal(rPage.status, 200);
      const htmlText = await rPage.text();
      assert.ok(htmlText.includes('Blinding Lights'), `Missing track title for ${lang}`);
      assert.ok(htmlText.includes('The Weeknd'), `Missing artist for ${lang}`);
      assert.ok(htmlText.includes('Download on iTunes'), `Missing iTunes CTA for ${lang}`);
      assert.ok(htmlText.includes('Provided courtesy of iTunes'), `Missing iTunes attribution for ${lang}`);
      assert.ok(htmlText.includes('https://music.apple.com/us/album/blinding-lights/1440903439?uo=4'), `Missing direct trackViewUrl for ${lang}`);
      assert.ok(htmlText.includes('<audio id="exploreMusicAudio" preload="none"'), `Missing streaming audio tag for ${lang}`);
      assert.ok(htmlText.includes('/u/alice?post=201'), `Missing post tile link for ${lang}`);
      const pageScriptMatch = htmlText.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
      assert.ok(pageScriptMatch, `Missing page script for ${lang}`);
      assert.ok(!pageScriptMatch[1].includes('createObjectURL'), `Audio blob download forbidden for ${lang}`);
      new Function(pageScriptMatch[1]);
    }

    const rApiUnauth = await worker.fetch(
      new Request('https://photogram.local/api/exploremusic?trackId=1440903439'),
      env,
    );
    assert.equal(rApiUnauth.status, 401);

    const rApiBad = await worker.fetch(
      new Request('https://photogram.local/api/exploremusic?trackId=invalid!', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      env,
    );
    assert.equal(rApiBad.status, 400);

    const rApiOk = await worker.fetch(
      new Request('https://photogram.local/api/exploremusic?trackId=1440903439', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      env,
    );
    assert.equal(rApiOk.status, 200);
    const apiBody = await rApiOk.json();
    assert.equal(apiBody.total_count, 2);
    assert.equal(apiBody.posts.length, 2);
    assert.equal(apiBody.has_more, false);
    console.log('17. ExploreMusic SSR (4 langs + script syntax + streaming-only) & paginated API PASSED');
  } finally {
    globalThis.fetch = origFetch;
  }
}

{
  const recAllPosts = [];
  for (let i = 1; i <= 15; i++) {
    recAllPosts.push({
      id: i,
      user_id: i <= 10 ? 10 : 11,
      image_key: `posts/u_${i}.webp`,
      image_width: 800,
      image_height: 800,
      caption: `post ${i}`,
      created_at: `2026-10-${String(i).padStart(2, '0')} 12:00:00`,
      edited_at: null,
      username: i <= 10 ? 'prolific_author' : 'second_author',
      display_name: i <= 10 ? 'Prolific' : 'Second',
      avatar_key: '',
      author_avatar_key: '',
      is_verified: 0,
      likes_count: i >= 12 ? 50 : 0,
      comments_count: 0,
      shares_count: 0,
      is_liked: 0,
      is_followed_author: 0,
      total_impressions: 0,
      recent_impressions: 0,
      recent_opened: 0,
      recent_skips: 0,
      author_affinity: 0,
      tag_score: 0,
      collab_score: 0,
      age_hours: (20 - i) * 48,
    });
  }
  const recRankedCandidates = recAllPosts.filter((p) => p.id >= 6);
  const { env } = makeEnv(null, { recAllPosts, recRankedCandidates });

  const seen = [];
  let cursor = null;
  let pages = 0;
  do {
    pages++;
    const u = cursor
      ? `https://photogram.local/api/recommendations/explore?tag=all&limit=5&cursor=${encodeURIComponent(cursor)}`
      : 'https://photogram.local/api/recommendations/explore?tag=all&limit=5';
    const r = await worker.fetch(
      new Request(u, { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
      env,
    );
    assert.equal(r.status, 200);
    const body = await r.json();
    for (const p of body.posts || []) {
      seen.push(Number(p.id));
    }
    cursor = body.has_more ? body.next_cursor : null;
  } while (cursor && pages < 10);

  const uniqueSeen = new Set(seen);
  assert.equal(seen.length, uniqueSeen.size, 'No duplicate posts across ranked + archive pages');
  assert.equal(uniqueSeen.size, 15, 'All 15 posts including >2 per author and older archive posts must be returned');
  for (let i = 1; i <= 15; i++) {
    assert.ok(uniqueSeen.has(i), `Missing post id ${i}`);
  }
  console.log('18. Recommendations return all author posts (>2/author) + older archive posts with zero duplicates PASSED');
}

{
  const unauthEnv = makeEnv(null, { sessionAvatarKey: 'avatars/7_old.webp' });
  const rUnauth = await worker.fetch(
    new Request('https://photogram.local/api/profile/avatar/delete', {
      method: 'POST',
      headers: {
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
    }),
    unauthEnv.env,
  );
  assert.equal(rUnauth.status, 401);

  const ok = makeEnv(null, { sessionAvatarKey: 'avatars/7_old.webp' });
  const rDel = await worker.fetch(
    new Request('https://photogram.local/api/profile/avatar/delete', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
    }),
    ok.env,
  );
  assert.equal(rDel.status, 200);
  const delBody = await rDel.json();
  assert.equal(delBody.success, true);
  assert.equal(delBody.avatar_key, '');
  assert.equal(ok.dbInserts.length, 1);
  assert.ok(ok.r2Deletes.includes('avatars/7_old.webp'));

  const rEdit = await worker.fetch(
    new Request('https://photogram.local/u/alice/editprofile', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    ok.env,
  );
  assert.equal(rEdit.status, 200);
  const editHtml = await rEdit.text();
  assert.ok(editHtml.includes('id="deleteAvatarBtn"'));
  assert.ok(editHtml.includes('editprofile-avatar-delete-badge'));
  assert.ok(editHtml.includes('<label for="avatarFileInput" class="profile-avatar editprofile-avatar-trigger" id="editAvatarBox"'));
  assert.ok(!editHtml.includes('editprofile-change-photo-btn'));
  const editScript = editHtml.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(editScript);
  assert.ok(editScript[1].includes('showAppConfirm'));
  new Function(editScript[1]);
  console.log('19. Delete profile avatar (unauth 401, auth 200 + DB/R2 cleanup + editprofile trash button) PASSED');
}

{
  const hashtagPosts = [
    {
      id: 302,
      user_id: 7,
      image_key: 'posts/7_h1.webp',
      image_width: 800,
      image_height: 800,
      caption: 'Sunset drive #car vibes',
      created_at: '2026-12-03 12:00:00',
      edited_at: null,
      music_id: null,
      music_title: null,
      music_artist: null,
      music_cover: null,
      music_start: null,
      music_end: null,
      username: 'alice',
      display_name: 'Alice',
      avatar_key: '',
      is_verified: 0,
      likes_count: 9,
      comments_count: 2,
    },
    {
      id: 301,
      user_id: 8,
      image_key: 'posts/8_h2.webp',
      image_width: 800,
      image_height: 800,
      caption: 'Fast #cars only',
      created_at: '2026-12-03 11:00:00',
      edited_at: null,
      music_id: null,
      music_title: null,
      music_artist: null,
      music_cover: null,
      music_start: null,
      music_end: null,
      username: 'bob',
      display_name: 'Bob',
      avatar_key: '',
      is_verified: 0,
      likes_count: 3,
      comments_count: 0,
    },
    {
      id: 300,
      user_id: 8,
      image_key: 'posts/8_h3.webp',
      image_width: 800,
      image_height: 800,
      caption: 'Classic #Car!',
      created_at: '2026-12-03 10:00:00',
      edited_at: null,
      music_id: null,
      music_title: null,
      music_artist: null,
      music_cover: null,
      music_start: null,
      music_end: null,
      username: 'bob',
      display_name: 'Bob',
      avatar_key: '',
      is_verified: 1,
      likes_count: 5,
      comments_count: 1,
    },
  ];
  const { env } = makeEnv(null, { hashtagPosts });

  const rBad1 = await worker.fetch(
    new Request('https://photogram.local/exploretag?tag=bad!', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    env,
  );
  assert.equal(rBad1.status, 400);

  const rBad2 = await worker.fetch(
    new Request('https://photogram.local/exploretag?tag=1234', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    env,
  );
  assert.equal(rBad2.status, 400);

  for (const lang of ['ru', 'en', 'uz', 'kz']) {
    const rPage = await worker.fetch(
      new Request('https://photogram.local/exploretag?tag=Car', {
        headers: { Cookie: `session=${'b'.repeat(64)}; lang=${lang}` },
      }),
      env,
    );
    assert.equal(rPage.status, 200);
    const htmlText = await rPage.text();
    assert.ok(htmlText.includes('#car'), `Missing #car for ${lang}`);
    assert.ok(htmlText.includes('/u/alice?post=302'), `Missing post 302 for ${lang}`);
    assert.ok(htmlText.includes('/u/bob?post=300'), `Missing post 300 for ${lang}`);
    assert.ok(!htmlText.includes('/u/bob?post=301'), `Prefix hashtag #cars must not match #car for ${lang}`);
    const pageScript = htmlText.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
    assert.ok(pageScript, `Missing page script for ${lang}`);
    new Function(pageScript[1]);
  }

  const rApiUnauth = await worker.fetch(
    new Request('https://photogram.local/api/exploretag?tag=car'),
    env,
  );
  assert.equal(rApiUnauth.status, 401);

  const rApiBad = await worker.fetch(
    new Request('https://photogram.local/api/exploretag?tag=!!', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    env,
  );
  assert.equal(rApiBad.status, 400);

  const rApiOk = await worker.fetch(
    new Request('https://photogram.local/api/exploretag?tag=car', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    env,
  );
  assert.equal(rApiOk.status, 200);
  const apiBody = await rApiOk.json();
  assert.equal(apiBody.tag, 'car');
  assert.equal(apiBody.total_count, 2);
  assert.deepEqual(apiBody.posts.map((p) => p.id), [300, 302], 'the first post with a tag stays first');
  assert.deepEqual(apiBody.posts.map((p) => p.is_original), [true, false]);
  assert.equal(apiBody.has_more, false);

  const rankedPosts = [];
  for (let i = 1; i <= 30; i++) {
    rankedPosts.push({ ...hashtagPosts[0], id: 400 + i, caption: '#car', likes_count: i === 1 ? 0 : i % 7, comments_count: i === 9 ? 20 : 0 });
  }
  const expected = [401, ...rankedPosts.slice(1)
    .sort((x, y) => (y.likes_count + y.comments_count * 2) - (x.likes_count + x.comments_count * 2) || y.id - x.id)
    .map((p) => p.id)];
  assert.equal(expected[1], 409);
  for (const [kind, path, extra] of [
    ['tag', 'exploretag?tag=car', { hashtagPosts: rankedPosts }],
    ['music', 'exploremusic?trackId=1440903439', { musicPosts: rankedPosts }],
  ]) {
    const { env: rankEnv } = makeEnv(null, extra);
    const headers = { Cookie: 'session=' + 'b'.repeat(64) };
    const got = [];
    let cursor = '';
    for (let page = 0; page < 3; page++) {
      const body = await (await worker.fetch(new Request(`https://photogram.local/api/${path}${cursor}`, { headers }), rankEnv)).json();
      got.push(...body.posts);
      if (!body.has_more) break;
      cursor = `&cursor=${body.next_cursor}`;
    }
    assert.deepEqual(got.map((p) => p.id), expected, `${kind}: original first, then by popularity, over all pages`);
    assert.deepEqual(got.filter((p) => p.is_original).map((p) => p.id), [401], `${kind}: one original`);
    for (const [lang, label] of [['en', 'ORIGINAL'], ['ru', 'ОРИГИНАЛ'], ['uz', 'ASL NUSXA'], ['kz', 'ТҮПНҰСҚА']]) {
      const page = new Request(`https://photogram.local/${path}`, { headers: { Cookie: `${headers.Cookie}; lang=${lang}` } });
      const htmlText = await (await worker.fetch(page, rankEnv)).text();
      assert.equal(htmlText.split('class="grid-original-badge"').length - 1, 1);
      assert.ok(htmlText.includes(`<span class="grid-original-badge">${label}</span>`), `${kind}: badge in ${lang}`);
      assert.ok(htmlText.indexOf('class="grid-original-badge"') < htmlText.indexOf('data-post-id="409"'));
    }
  }
  console.log('20. ExploreTag SSR (4 langs + exact hashtag match + script syntax) & paginated API PASSED');
}

{
  const fakeKey = 'TEST_KLIPY_KEY_VALUE_DO_NOT_LEAK';
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const s = String(url);
    if (s.includes(`/api/v1/${fakeKey}/gifs/trending`) || s.includes(`/api/v1/${fakeKey}/gifs/search`)) {
      return new Response(
        JSON.stringify({
          result: true,
          data: {
            data: [
              {
                id: 'g_1',
                title: 'Happy Cat',
                file: {
                  sm: { webp: { url: 'https://static.klipy.com/ii/a/cat_sm.webp', width: 220, height: 180 } },
                  md: { webp: { url: 'https://static.klipy.com/ii/a/cat_md.webp', width: 440, height: 360 } },
                },
              },
              ...[['light_hd', 200000, 900000], ['heavy', 3000000, 2000000]].map(([id, hd, md]) => ({
                id,
                title: id,
                file: {
                  hd: { webp: { url: `https://static.klipy.com/ii/a/${id}_hd.webp`, width: 498, height: 280, size: hd } },
                  md: { webp: { url: `https://static.klipy.com/ii/a/${id}_md.webp`, width: 498, height: 280, size: md } },
                  sm: {
                    webp: { url: `https://static.klipy.com/ii/a/${id}_sm.webp`, width: 220, height: 124, size: 90000 },
                    jpg: { url: `https://static.klipy.com/ii/a/${id}_still.jpg`, width: 220, height: 124, size: 8000 },
                  },
                },
              })),
              {
                id: 'g_bad',
                title: 'Bad Host',
                file: {
                  sm: { webp: { url: 'https://evil.example/bad.webp', width: 200, height: 200 } },
                  md: { webp: { url: 'https://evil.example/bad.webp', width: 400, height: 400 } },
                },
              },
            ],
            has_next: true,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response('Not Found', { status: 404 });
  };

  try {
    const noKey = makeEnv(null, {});
    const rUnauth = await worker.fetch(new Request('https://photogram.local/api/klipy/trending'), noKey.env);
    assert.equal(rUnauth.status, 401);

    const rNoKey = await worker.fetch(
      new Request('https://photogram.local/api/klipy/trending', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      noKey.env,
    );
    assert.equal(rNoKey.status, 503);

    const ok = makeEnv(null, { klipyApi: fakeKey, mockOtherPost: { id: 55, user_id: 99 } });
    const rTrend = await worker.fetch(
      new Request('https://photogram.local/api/klipy/trending?page=1', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      ok.env,
    );
    assert.equal(rTrend.status, 200);
    const trendText = await rTrend.text();
    assert.ok(!trendText.includes(fakeKey), 'KLIPY_API secret must never leak to client');
    const trendBody = JSON.parse(trendText);
    assert.equal(trendBody.items.length, 3);
    assert.equal(trendBody.items[0].url, 'https://static.klipy.com/ii/a/cat_md.webp#440x360');
    assert.equal(trendBody.items[1].url, 'https://static.klipy.com/ii/a/light_hd_hd.webp#498x280/light_hd_still.jpg', 'the smaller of hd/md is sent, with size and still frame');
    assert.equal(trendBody.items[2].url, 'https://static.klipy.com/ii/a/heavy_sm.webp#220x124/heavy_still.jpg', 'heavy files are replaced by the small version');
    assert.equal(trendBody.items[1].poster_url, 'https://static.klipy.com/ii/a/light_hd_still.jpg');
    assert.equal(trendBody.has_next, true);

    const rSearch = await worker.fetch(
      new Request('https://photogram.local/api/klipy/search?q=cat&page=1', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      ok.env,
    );
    assert.equal(rSearch.status, 200);
    const searchBody = await rSearch.json();
    assert.equal(searchBody.items.length, 3);

    const makeCommentReq = (payload) =>
      new Request('https://photogram.local/api/posts/comment', {
        method: 'POST',
        headers: {
          Cookie: 'session=' + 'b'.repeat(64),
          Origin: 'https://photogram.local',
          'Sec-Fetch-Site': 'same-origin',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

    const rBadGif1 = await worker.fetch(
      makeCommentReq({ post_id: 55, gif_url: 'https://evil.example/track.gif' }),
      ok.env,
    );
    assert.equal(rBadGif1.status, 400);
    assert.equal(ok.dbInserts.length, 0);

    const rBadGif2 = await worker.fetch(
      makeCommentReq({ post_id: 55, content: '[gif:https://evil.example/track.gif]' }),
      ok.env,
    );
    assert.equal(rBadGif2.status, 400);
    assert.equal(ok.dbInserts.length, 0);

    const rGoodGif = await worker.fetch(
      makeCommentReq({ post_id: 55, gif_url: 'https://static.klipy.com/ii/a/cat_md.webp#440x360/cat_still.jpg' }),
      ok.env,
    );
    assert.equal(rGoodGif.status, 201);
    const goodBody = await rGoodGif.json();
    assert.equal(goodBody.comment.content, '[gif:https://static.klipy.com/ii/a/cat_md.webp#440x360/cat_still.jpg]');
    assert.equal(ok.dbInserts.length, 1);

    const rFeed = await worker.fetch(
      new Request('https://photogram.local/feed', {
        headers: { Cookie: 'session=' + 'b'.repeat(64) },
      }),
      ok.env,
    );
    assert.equal(rFeed.status, 200);
    const csp = rFeed.headers.get('Content-Security-Policy') || '';
    assert.ok(csp.includes('https://static.klipy.com'), 'CSP img-src must allow static.klipy.com');
    const feedHtml = await rFeed.text();
    assert.ok(feedHtml.includes('id="appGifPickerSheet"'));
    assert.ok(feedHtml.includes('id="appCommentsSheetGifBtn"'));
    console.log('21. KLIPY GIF proxy, secret isolation, comment gif_url validation & CSP PASSED');
  } finally {
    globalThis.fetch = origFetch;
  }
}

{
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync('CorrectPass123!', salt, 100000, 32, 'sha256');
  const storedHash = `100000:${salt.toString('hex')}:${derived.toString('hex')}`;
  const fresh = makeEnv(null, {
    passwordHash: storedHash,
    sessionCreatedAt: new Date().toISOString(),
  });
  const baseHeaders = {
    Cookie: 'session=' + 'b'.repeat(64),
    Origin: 'https://photogram.local',
    'Sec-Fetch-Site': 'same-origin',
    'Content-Type': 'application/json',
  };

  const rPw = await worker.fetch(
    new Request('https://photogram.local/api/auth/change-password', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({
        current_password: 'CorrectPass123!',
        new_password: 'NewStrongPass456!',
        confirm_password: 'NewStrongPass456!',
      }),
    }),
    fresh.env,
  );
  assert.equal(rPw.status, 403);
  const bPw = await rPw.json();
  assert.equal(bPw.code, 'NEW_DEVICE_COOLDOWN');
  assert.ok(Number(rPw.headers.get('Retry-After')) > 3500);
  assert.ok(bPw.remaining_minutes >= 59 && bPw.remaining_minutes <= 60);

  const rDel = await worker.fetch(
    new Request('https://photogram.local/api/auth/delete-account', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({ password: 'CorrectPass123!' }),
    }),
    fresh.env,
  );
  assert.equal(rDel.status, 403);
  assert.equal((await rDel.json()).code, 'NEW_DEVICE_COOLDOWN');
  assert.equal(fresh.dbDeletes.length, 0);

  const rRec = await worker.fetch(
    new Request('https://photogram.local/api/e2ee/devices/recover', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({ password: 'CorrectPass123!', device_id: 2 }),
    }),
    fresh.env,
  );
  assert.equal(rRec.status, 403);
  assert.equal((await rRec.json()).code, 'NEW_DEVICE_COOLDOWN');

  const rBak = await worker.fetch(
    new Request('https://photogram.local/api/e2ee/backup/delete', {
      method: 'POST',
      headers: baseHeaders,
      body: JSON.stringify({ password: 'CorrectPass123!' }),
    }),
    fresh.env,
  );
  assert.equal(rBak.status, 403);
  assert.equal((await rBak.json()).code, 'NEW_DEVICE_COOLDOWN');

  const rMusic = await worker.fetch(
    new Request('https://photogram.local/exploremusic?trackId=1440903439', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    fresh.env,
  );
  assert.ok(rMusic.status === 200 || rMusic.status === 404);
  const musicHtml = await rMusic.text();
  assert.ok(musicHtml.includes('exploremusic-bordered'));
  console.log('22. 1-hour server new-device cooldown (change-password, delete-account, recover, backup/delete) & exploremusic borders PASSED');
}

{
  const otherPost = { id: 55, user_id: 99, username: 'owner99', display_name: 'Owner 99', avatar_key: '' };
  const otherComment = {
    id: 777,
    post_id: 55,
    user_id: 88,
    parent_id: null,
    post_author_id: 99,
    content: 'Foreign comment',
    is_pinned: 0,
    created_at: '2026-12-04 00:00:00',
    username: 'commenter88',
    display_name: 'Commenter 88',
    avatar_key: '',
    is_verified: 0,
    likes_count: 0,
    is_liked: 0,
    liked_by_author: 0,
  };
  const delReq = () =>
    new Request('https://photogram.local/api/posts/comment/delete', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ comment_id: 777 }),
    });
  const getReq = () =>
    new Request('https://photogram.local/api/posts/comments?post_id=55', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    });

  const nonAdmin = makeEnv(null, { mockOtherPost: otherPost, mockComment: otherComment, mockCommentsList: [otherComment] });
  const rListNon = await worker.fetch(getReq(), nonAdmin.env);
  assert.equal(rListNon.status, 200);
  assert.equal((await rListNon.json()).comments[0].can_delete, false);
  const rDelNon = await worker.fetch(delReq(), nonAdmin.env);
  assert.equal(rDelNon.status, 403);
  assert.equal(nonAdmin.dbDeletes.length, 0);

  const wrongPerm = makeEnv(null, {
    adminPermissions: '7:posts.edit',
    mockOtherPost: otherPost,
    mockComment: otherComment,
    mockCommentsList: [otherComment],
  });
  const rListWrong = await worker.fetch(getReq(), wrongPerm.env);
  assert.equal((await rListWrong.json()).comments[0].can_delete, false);
  const rDelWrong = await worker.fetch(delReq(), wrongPerm.env);
  assert.equal(rDelWrong.status, 403);
  assert.equal(wrongPerm.dbDeletes.length, 0);

  const scopedAdmin = makeEnv(null, {
    adminPermissions: '7:comments.delete',
    mockOtherPost: otherPost,
    mockComment: otherComment,
    mockCommentsList: [otherComment],
  });
  const rListScoped = await worker.fetch(getReq(), scopedAdmin.env);
  assert.equal((await rListScoped.json()).comments[0].can_delete, true);
  const rDelScoped = await worker.fetch(delReq(), scopedAdmin.env);
  assert.equal(rDelScoped.status, 200);
  assert.equal((await rDelScoped.json()).deleted_id, 777);
  assert.equal(scopedAdmin.dbDeletes.length, 1);

  const fullAdmin = makeEnv(null, {
    adminPermissions: '7',
    mockOtherPost: otherPost,
    mockComment: otherComment,
    mockCommentsList: [otherComment],
  });
  const rListFull = await worker.fetch(getReq(), fullAdmin.env);
  assert.equal((await rListFull.json()).comments[0].can_delete, true);
  const rDelFull = await worker.fetch(delReq(), fullAdmin.env);
  assert.equal(rDelFull.status, 200);
  assert.equal(fullAdmin.dbDeletes.length, 1);
  console.log('23. ADMIN_PERMISSIONS delete any comment (non-admin 403, wrong perm 403, comments.delete & wildcard 200) PASSED');
}

{
  const emptyTagEnv = makeEnv(null, { hashtagPosts: [] });
  const rEmptyTag = await worker.fetch(
    new Request('https://photogram.local/exploretag?tag=chiyabori', {
      headers: { Cookie: `session=${'b'.repeat(64)}; lang=ru` },
    }),
    emptyTagEnv.env,
  );
  assert.equal(rEmptyTag.status, 200);
  const emptyHtml = await rEmptyTag.text();
  assert.ok(emptyHtml.includes('#chiyabori'));
  assert.ok(emptyHtml.includes('exploremusic-bordered'));
  assert.ok(emptyHtml.includes('id="exploreTagEmpty"'));
  assert.ok(emptyHtml.includes('Публикаций с этим хештегом пока нет'));

  const rFeed = await worker.fetch(
    new Request('https://photogram.local/feed', {
      headers: { Cookie: 'session=' + 'b'.repeat(64) },
    }),
    emptyTagEnv.env,
  );
  assert.equal(rFeed.status, 200);
  const feedHtml = await rFeed.text();
  assert.ok(feedHtml.includes('/exploretag?tag=') && feedHtml.includes('class="caption-hashtag"'));
  console.log('24. Comment hashtag linking & empty /exploretag state PASSED');
}

{
  const notifEnv = makeEnv(null, {
    mockNotifications: [
      {
        id: 1,
        type: 'comment_like',
        actor_id: 20,
        post_id: 55,
        comment_id: 777,
        comment_preview: '[gif:https://static.klipy.com/ii/c3a19a0b/WxziKypL.webp]',
        is_read: 0,
        created_at: '2026-12-04 00:50:00',
        actor_username: 'sayidbek',
        actor_display_name: 'Sayidbek',
        actor_avatar_key: '',
        actor_is_verified: 1,
        post_image_key: 'posts/7_a.webp',
        post_author_username: 'owner99',
        is_following_actor: 0,
      },
      {
        id: 2,
        type: 'like',
        actor_id: 21,
        post_id: 56,
        comment_id: null,
        comment_preview: '',
        is_read: 1,
        created_at: '2026-12-04 00:40:00',
        actor_username: 'xon_004',
        actor_display_name: 'Xon',
        actor_avatar_key: '',
        actor_is_verified: 0,
        post_image_key: 'posts/7_b.webp',
        post_author_username: 'owner99',
        is_following_actor: 1,
      },
      {
        id: 3,
        type: 'follow',
        actor_id: 22,
        post_id: null,
        comment_id: null,
        comment_preview: '',
        is_read: 1,
        created_at: '2026-12-04 00:30:00',
        actor_username: 'durak',
        actor_display_name: 'Durak',
        actor_avatar_key: '',
        actor_is_verified: 0,
        post_image_key: null,
        post_author_username: null,
        is_following_actor: 0,
      },
    ],
  });

  const rEn = await worker.fetch(
    new Request('https://photogram.local/notifications', {
      headers: { Cookie: `session=${'b'.repeat(64)}; lang=en` },
    }),
    notifEnv.env,
  );
  assert.equal(rEn.status, 200);
  const enHtml = await rEn.text();
  const listStart = enHtml.indexOf('<div class="notif-list">');
  const listEnd = enHtml.indexOf('</main>', listStart);
  const notifListHtml = enHtml.slice(listStart, listEnd);
  assert.ok(notifListHtml.includes('liked your GIF'), 'GIF comment like must display liked your GIF');
  assert.ok(!notifListHtml.includes('[gif:'), 'Raw [gif:...] syntax must never appear in notifications list');
  assert.ok(!notifListHtml.includes('WxziKypL.webp'), 'Raw KLIPY URL must never appear in notifications list');
  assert.ok(notifListHtml.includes('data-href="/u/owner99?post=55&amp;comment=777&amp;from=notifications"'), 'Comment notification must link to exact post & comment with return target');
  assert.ok(notifListHtml.includes('href="/u/owner99?post=55&amp;comment=777&amp;from=notifications" class="notif-thumb"'));
  assert.ok(notifListHtml.includes('data-href="/u/owner99?post=56&amp;from=notifications"'), 'Post like notification must link to exact post with return target');
  assert.ok(notifListHtml.includes('href="/u/owner99?post=56&amp;from=notifications" class="notif-thumb"'));
  assert.ok(notifListHtml.includes('data-href="/u/durak"'), 'Follow notification must link to actor profile');

  const rRu = await worker.fetch(
    new Request('https://photogram.local/notifications', {
      headers: { Cookie: `session=${'b'.repeat(64)}; lang=ru` },
    }),
    notifEnv.env,
  );
  assert.equal(rRu.status, 200);
  const ruHtml = await rRu.text();
  assert.ok(ruHtml.includes('понравилась ваша GIF'));
  console.log('25. Notifications GIF formatting (liked your GIF) & exact post/comment deep links PASSED');
}

{
  const otherUser = {
    id: 99,
    username: 'owner99',
    display_name: 'Owner 99',
    bio: 'Old bio',
    avatar_key: 'avatars/99_old.webp',
    is_verified: 0,
    created_at: '2026-01-01 00:00:00',
  };
  const makeProfileUpdateReq = (targetId, nextUsername) => {
    const fd = new FormData();
    fd.append('target_user_id', String(targetId));
    fd.append('username', nextUsername);
    fd.append('display_name', 'Updated Name');
    fd.append('bio', 'Admin edited bio');
    return new Request('https://photogram.local/api/profile/update', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
      body: fd,
    });
  };
  const makeTargetAvatarReq = (targetId) => {
    const fd = new FormData();
    fd.append('target_user_id', String(targetId));
    fd.append('avatar', new Blob([makeValidPng(99)], { type: 'image/png' }), 'a.png');
    return new Request('https://photogram.local/api/profile/avatar', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
      },
      body: fd,
    });
  };
  const makeTargetAvatarDelReq = (targetId) =>
    new Request('https://photogram.local/api/profile/avatar/delete', {
      method: 'POST',
      headers: {
        Cookie: 'session=' + 'b'.repeat(64),
        Origin: 'https://photogram.local',
        'Sec-Fetch-Site': 'same-origin',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ target_user_id: targetId }),
    });

  const nonAdmin = makeEnv(async () => ({ response: 'NO' }), {
    mockOtherUser: otherUser,
  });
  const rProfNon = await worker.fetch(
    new Request('https://photogram.local/u/owner99', { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
    nonAdmin.env,
  );
  assert.equal(rProfNon.status, 200);
  assert.ok(!(await rProfNon.text()).includes('id="editProfileBtn"'));
  const rEditPageNon = await worker.fetch(
    new Request('https://photogram.local/u/owner99/editprofile', { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
    nonAdmin.env,
  );
  assert.equal(rEditPageNon.status, 302);
  assert.equal((await worker.fetch(makeProfileUpdateReq(99, 'owner99_new'), nonAdmin.env)).status, 403);
  assert.equal((await worker.fetch(makeTargetAvatarReq(99), nonAdmin.env)).status, 403);
  assert.equal((await worker.fetch(makeTargetAvatarDelReq(99), nonAdmin.env)).status, 403);
  assert.equal(nonAdmin.dbInserts.length, 0);
  assert.equal(nonAdmin.r2Writes.length, 0);
  assert.equal(nonAdmin.r2Deletes.length, 0);

  const wrongPerm = makeEnv(async () => ({ response: 'NO' }), {
    adminPermissions: '7:posts.edit',
    mockOtherUser: otherUser,
  });
  assert.equal(
    (await worker.fetch(
      new Request('https://photogram.local/u/owner99/editprofile', { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
      wrongPerm.env,
    )).status,
    302,
  );
  assert.equal((await worker.fetch(makeProfileUpdateReq(99, 'owner99_new'), wrongPerm.env)).status, 403);
  assert.equal((await worker.fetch(makeTargetAvatarDelReq(99), wrongPerm.env)).status, 403);

  const scopedAdmin = makeEnv(async () => ({ response: 'NO' }), {
    adminPermissions: '7:users.edit',
    mockOtherUser: otherUser,
  });
  const rProfAdm = await worker.fetch(
    new Request('https://photogram.local/u/owner99', { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
    scopedAdmin.env,
  );
  assert.equal(rProfAdm.status, 200);
  const profAdmHtml = await rProfAdm.text();
  assert.ok(profAdmHtml.includes('href="/u/owner99/editprofile"') && profAdmHtml.includes('id="editProfileBtn"'));

  const rEditPageAdm = await worker.fetch(
    new Request('https://photogram.local/u/owner99/editprofile', { headers: { Cookie: 'session=' + 'b'.repeat(64) } }),
    scopedAdmin.env,
  );
  assert.equal(rEditPageAdm.status, 200);
  const editPageAdmHtml = await rEditPageAdm.text();
  assert.ok(editPageAdmHtml.includes('name="target_user_id" value="99"'));

  const rUpdAdm = await worker.fetch(makeProfileUpdateReq(99, 'owner99_new'), scopedAdmin.env);
  assert.equal(rUpdAdm.status, 200);
  const updBody = await rUpdAdm.json();
  assert.equal(updBody.user_id, 99);
  assert.equal(updBody.username, 'owner99_new');
  assert.equal(scopedAdmin.dbInserts[0][3], 99);

  const rAvUpAdm = await worker.fetch(makeTargetAvatarReq(99), scopedAdmin.env);
  assert.equal(rAvUpAdm.status, 200);
  const avUpBody = await rAvUpAdm.json();
  assert.equal(avUpBody.user_id, 99);
  assert.ok(avUpBody.avatar_key.startsWith('avatars/99_'));
  assert.ok(scopedAdmin.r2Deletes.includes('avatars/99_old.webp'));

  const fullAdmin = makeEnv(null, {
    adminPermissions: '7',
    mockOtherUser: otherUser,
  });
  const rAvDelAdm = await worker.fetch(makeTargetAvatarDelReq(99), fullAdmin.env);
  assert.equal(rAvDelAdm.status, 200);
  assert.equal((await rAvDelAdm.json()).user_id, 99);
  assert.equal(fullAdmin.dbInserts[0][0], 99);
  assert.ok(fullAdmin.r2Deletes.includes('avatars/99_old.webp'));
  console.log('26. ADMIN_PERMISSIONS edit any profile (non-admin/wrong-perm 302+403; users.edit & wildcard 200 for edit/avatar/delete) PASSED');
}

{
  const mEnv = makeEnv(null, {
    mockOtherUser: {
      id: 99,
      username: 'owner99',
      display_name: 'Owner',
      bio: '',
      avatar_key: null,
      is_verified: 0,
      created_at: '2026-12-04 00:00:00',
    },
    musicPosts: [
      {
        id: 701,
        user_id: 99,
        username: 'owner99',
        display_name: 'Owner',
        avatar_key: null,
        is_verified: 0,
        image_key: 'posts/701.webp',
        image_width: 800,
        image_height: 800,
        caption: 'Track post #cars',
        created_at: '2026-12-04 00:00:00',
        edited_at: null,
        likes_count: 4,
        comments_count: 1,
        music_id: '1440903439',
        music_title: 'Song A',
        music_artist: 'Artist A',
        music_cover: '1440903439',
        music_start: 0,
        music_end: 15,
      },
    ],
    hashtagPosts: [
      {
        id: 702,
        user_id: 99,
        username: 'owner99',
        display_name: 'Owner',
        avatar_key: null,
        is_verified: 0,
        image_key: 'posts/702.webp',
        image_width: 800,
        image_height: 800,
        caption: 'Tag post #cars',
        created_at: '2026-12-04 00:00:00',
        edited_at: null,
        music_id: null,
        music_title: null,
        music_artist: null,
        music_cover: null,
        music_start: null,
        music_end: null,
        likes_count: 5,
        comments_count: 2,
      },
    ],
  });

  const cookieHdr = { Cookie: 'session=' + 'b'.repeat(64) };

  const rMusic = await worker.fetch(new Request('https://photogram.local/exploremusic?trackId=1440903439', { headers: cookieHdr }), mEnv.env);
  assert.equal(rMusic.status, 200);
  const musicHtml = await rMusic.text();
  assert.ok(musicHtml.includes('/u/owner99?post=701&from=back'), 'exploremusic post links must include &from=back');
  assert.ok(musicHtml.includes('window.__pgAttachOverlay') && musicHtml.includes('captureCurrentNavSnapshot'), 'layout SPA engine must include snapshot and overlay attach hooks');
  assert.ok(musicHtml.includes("kind: 'exploremusic'"), 'exploremusic must capture/restore grid state');

  const rTag = await worker.fetch(new Request('https://photogram.local/exploretag?tag=cars', { headers: cookieHdr }), mEnv.env);
  assert.equal(rTag.status, 200);
  const tagHtml = await rTag.text();
  assert.ok(tagHtml.includes('/u/owner99?post=702&from=back'), 'exploretag post links must include &from=back');
  assert.ok(tagHtml.includes("kind: 'exploretag'"), 'exploretag must capture/restore grid state');

  const rExplore = await worker.fetch(new Request('https://photogram.local/explore', { headers: cookieHdr }), mEnv.env);
  assert.equal(rExplore.status, 200);
  const exploreHtml = await rExplore.text();
  assert.ok(exploreHtml.includes('window.__pgCapturePageState') && exploreHtml.includes('explore-pics') && exploreHtml.includes('attachOverlay: true'), 'explore must capture/restore Pics Mode state');

  const rFeed = await worker.fetch(new Request('https://photogram.local/feed', { headers: cookieHdr }), mEnv.env);
  assert.equal(rFeed.status, 200);
  const feedHtml = await rFeed.text();
  assert.ok(feedHtml.includes('window.__pgCapturePageState') && feedHtml.includes("kind: 'feed'") && feedHtml.includes('window.__pgGetCommentsSheetState'), 'feed must capture/restore feed and comments sheet state');

  const rProf = await worker.fetch(new Request('https://photogram.local/u/owner99', { headers: cookieHdr }), mEnv.env);
  assert.equal(rProf.status, 200);
  const profHtml = await rProf.text();
  assert.ok(profHtml.includes("fromParam === 'back'") && profHtml.includes("kind: 'profile-post'") && profHtml.includes('window.__pgAttachOverlay'), 'profile must support from=back and post modal state restoration');
  const rCss = await worker.fetch(new Request('https://photogram.local/app.css'), mEnv.env);
  assert.equal(rCss.status, 200);
  const cssText = await rCss.text();
  const profMediaIdx = cssText.indexOf('@media (min-width: 602px)');
  assert.ok(profMediaIdx !== -1, '/app.css must include @media (min-width: 602px)');
  const profMediaBlock = cssText.slice(profMediaIdx, profMediaIdx + 220);
  assert.ok(profMediaBlock.includes('.profile-container') && profMediaBlock.includes('border-left: 1px solid var(--border-color)') && profMediaBlock.includes('border-right: 1px solid var(--border-color)'), 'profile-container must render left/right hairline borders on desktop');
  for (const [label, docHtml] of [['exploremusic', musicHtml], ['exploretag', tagHtml], ['explore', exploreHtml], ['feed', feedHtml], ['profile', profHtml]]) {
    const m = docHtml.match(/<script[^>]*id="appPageScript"[^>]*>([\s\S]*?)<\/script>/);
    assert.ok(m, `Missing appPageScript for ${label}`);
    new Function(m[1]);
  }

  console.log('27. Universal return-state navigation (SPA snapshots, Pics/Profile/Feed/Music/Tag restore, from=back) + profile desktop side borders PASSED');
}

console.log('ALL_MODERATION_TESTS_PASSED');
