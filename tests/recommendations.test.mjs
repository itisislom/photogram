import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadModule(file) {
  const out = await build({ entryPoints: [path.join(root, file)], bundle: true, format: 'esm', platform: 'neutral', write: false, logLevel: 'error' });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
}

const rec = await loadModule('src/recommendations.ts');

const basePost = {
  id: 1, user_id: 1, image_key: '', caption: '', created_at: '', username: '', display_name: '', author_avatar_key: '',
  is_verified: 0, likes_count: 3, comments_count: 1, is_liked: 0, total_impressions: 20, held_views: 10,
  recent_impressions: 0, recent_opened: 0, recent_skips: 0, author_affinity: 0, tag_score: 0, collab_score: 0, age_hours: 24,
};
const score = (patch) => rec.scoreCandidates([{ ...basePost, ...patch }], 7)[0];

assert.ok(score({ held_views: 18 }).trendingScore > score({ held_views: 2 }).trendingScore, 'Posts people stop on must outrank skipped ones');
assert.equal(rec.engagementMultiplier(0, 0), 1, 'A post without views must stay neutral');
assert.ok(rec.engagementMultiplier(50, 10) <= 1.3 && rec.engagementMultiplier(0, 1e6) >= 0.7, 'Engagement multiplier must stay bounded');
assert.ok(score({ recent_impressions: 1 }).personalScore > score({ recent_impressions: 6 }).personalScore, 'Repeated posts must sink');
assert.ok(score({ recent_impressions: 1, recent_skips: 1 }).personalScore > score({ recent_impressions: 4, recent_skips: 4 }).personalScore, 'Repeatedly skipped posts must sink further');
assert.ok(score({ author_affinity: 100 }).personalScore > score({ author_affinity: 20 }).personalScore, 'More affinity must still score higher');
assert.ok(rec.compressSignal(100) < 30 && rec.compressSignal(-5) === -5 && rec.compressSignal(0) === 0, 'One author must not drown every other signal');
console.log('1. Scoring: engagement, repeat fatigue and bounded affinity PASSED');

const mixed = rec.interleaveNoConsecutiveAuthors([1, 1, 1, 2, 3].map((user_id, id) => ({ id, user_id })));
assert.equal(mixed.length, 5);
assert.ok(mixed.filter((p, i) => i > 0 && mixed[i - 1].user_id === p.user_id).length === 0, 'Same author must not repeat back to back when avoidable');
console.log('2. Author interleaving PASSED');

const emoji = await loadModule('src/functions/emoji/index.ts');
const realFetch = globalThis.fetch;
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2]);
const requested = [];
let upstream = () => new Response(png);
globalThis.fetch = async (url) => { requested.push(String(url)); return upstream(); };
try {
  const get = (file, env = { IOS_EMOJI: 'on' }) => emoji.handleIosEmoji(env, file, 'https://photogram.local');
  const ok = await get('1f600.png');
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('content-type'), 'image/png');
  assert.match(ok.headers.get('cache-control'), /immutable/);
  const before = requested.length;
  for (const bad of ['../1f600.png', '1f600.svg', '1F600.png', 'https://evil.example/1f600.png', '%2e%2e.png', '']) {
    assert.equal((await get(bad)).status, 404, `Must reject ${bad}`);
  }
  assert.equal((await get('1f600.png', {})).status, 404, 'iOS emoji must stay off unless IOS_EMOJI=on');
  assert.equal(requested.length, before, 'Rejected names must never reach the upstream');
  upstream = () => new Response('<html>');
  assert.equal((await get('1f601.png')).status, 404, 'Non-PNG upstream content must be rejected');
  upstream = () => { throw new Error('down'); };
  assert.equal((await get('1f602.png')).status, 404, 'Upstream failure must fall back to native emoji');
} finally {
  globalThis.fetch = realFetch;
}
console.log('3. iOS emoji proxy PASSED');
