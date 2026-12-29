import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { checkBackup, dumpLines, parseKey, readSchema, restoreBackup, writeBackup } from '../tools/backup-core.mjs';

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'photogram-backup-test-'));
const file = path.join(folder, 'test.pgbackup');
const key = randomBytes(32);
const [source, target, other] = await Promise.all([PGlite.create(), PGlite.create(), PGlite.create()]);

try {
  await source.exec(fs.readFileSync(new URL('../src/db/schema.postgres.sql', import.meta.url), 'utf8'));
  const secret = 'Привет "мир" \\ \n\t 🎉 \u2028 {"a":1}';
  await source.query(`INSERT INTO users (username, email, password_hash, bio, created_at) VALUES ('anna', 'anna@example.test', 'c1:hash', $1, '2026-12-30 01:02:03.123456+05'), ('timur', 'timur@example.test', 'c1:hash', '', NOW()), ('gone', 'gone@example.test', 'x', '', NOW())`, [secret]);
  await source.exec(`DELETE FROM users WHERE username = 'gone'`);
  await source.exec(`INSERT INTO posts (user_id, image_key, caption) SELECT 1 + g % 2, 'k' || g, repeat('text ', 60) || g FROM generate_series(1, 2500) g`);
  await source.exec(`INSERT INTO comments (post_id, user_id, content) SELECT 1, 1, 'c' || g FROM generate_series(1, 5) g`);
  await source.exec(`INSERT INTO conversations (user1_id, user2_id) VALUES (1, 2)`);
  await source.exec(`INSERT INTO auth_rate_limits (key, attempts, locked_until, updated_at) VALUES ('big', 1, 9007199254740993, 1)`);

  await writeBackup(file, key, dumpLines(source));
  const raw = fs.readFileSync(file);
  assert.ok(!raw.includes('anna') && !raw.includes('users'), 'The file must not contain readable data');
  const checked = await checkBackup(file, key);
  assert.equal(checked.tables.posts.rows, 2500);
  assert.equal(checked.tables.users.rows, 2);
  assert.ok(checked.tables.error_events, 'Every table must be in the backup');
  console.log('1. Encrypted snapshot of every table PASSED');

  const restored = await restoreBackup(target, file, key);
  assert.deepEqual(restored, checked.tables);
  assert.deepEqual(await readSchema(target), await readSchema(source));
  const anna = (await target.query(`SELECT bio, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS.US') AS at FROM users WHERE id = 1`)).rows[0];
  assert.deepEqual(anna, { bio: secret, at: '2026-12-29 20:02:03.123456' });
  assert.equal((await target.query(`SELECT locked_until::text AS v FROM auth_rate_limits`)).rows[0].v, '9007199254740993');
  const next = (await target.query(`INSERT INTO users (username, email, password_hash) VALUES ('new', 'new@example.test', 'x') RETURNING id`)).rows[0].id;
  assert.equal(next, 4, 'Deleted ids must not be reused after restore');
  await assert.rejects(target.query(`INSERT INTO posts (user_id, image_key) VALUES (999, 'x')`), /foreign key/);
  await assert.rejects(target.query(`INSERT INTO users (username, email, password_hash) VALUES ('ANNA', 'b@example.test', 'x')`), /unique/);
  console.log('2. Restore into an empty database, rows, ids, links & uniqueness PASSED');

  await assert.rejects(restoreBackup(target, file, key), /not empty/);
  assert.equal((await target.query('SELECT count(*)::int AS n FROM posts')).rows[0].n, 2500);
  await assert.rejects(restoreBackup(other, file, randomBytes(32)), /wrong key or damaged/);
  const damaged = path.join(folder, 'damaged.pgbackup');
  const bytes = Buffer.from(raw);
  bytes[Math.floor(bytes.length / 2)] ^= 1;
  fs.writeFileSync(damaged, bytes);
  await assert.rejects(restoreBackup(other, damaged, key), /wrong key or damaged/);
  fs.writeFileSync(damaged, raw.subarray(0, raw.length - 500));
  await assert.rejects(checkBackup(damaged, key), /wrong key or damaged/);
  assert.equal((await other.query(`SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public'`)).rows[0].n, 0);
  assert.throws(() => parseKey(''), /BACKUP_KEY/);
  console.log('3. Non-empty target, wrong key & damaged file are refused without changes PASSED');

  await source.exec(`CREATE TYPE mood AS ENUM ('a')`);
  await assert.rejects(writeBackup(path.join(folder, 'b.pgbackup'), key, dumpLines(source)), /cannot copy: type mood/);
  assert.ok(!fs.existsSync(path.join(folder, 'b.pgbackup')) && !fs.existsSync(path.join(folder, 'b.pgbackup.partial')));
  console.log('4. Unknown database objects stop the backup PASSED');
} finally {
  await Promise.all([source.close(), target.close(), other.close()]);
  fs.rmSync(folder, { recursive: true, force: true });
}
