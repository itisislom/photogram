import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGunzip, createGzip } from 'node:zlib';

const MAGIC = Buffer.from('PGBACKUP1\n');
const IV_BYTES = 12;
const TAG_BYTES = 16;
const FETCH_ROWS = 100;
const INSERT_BYTES = 1024 * 1024;
const HASH_MODULUS = 1n << 256n;

const quote = (name) => `"${String(name).replaceAll('"', '""')}"`;

export function parseKey(raw) {
  const key = Buffer.from(raw || '', 'base64url');
  if (key.length !== 32) throw new Error('BACKUP_KEY is missing or damaged. Create one with: npm run backup:key');
  return key;
}

export class TableDigest {
  rows = 0;
  sum = 0n;
  add(row) {
    this.rows++;
    this.sum = (this.sum + BigInt(`0x${createHash('sha256').update(row).digest('hex')}`)) % HASH_MODULUS;
  }
  result() {
    return { rows: this.rows, hash: this.sum.toString(16).padStart(64, '0') };
  }
}

async function rowsOf(client, sql, params) {
  return (await client.query(sql, params)).rows;
}

export async function readSchema(client) {
  const unsupported = await rowsOf(client, `
    SELECT 'type ' || t.typname AS item FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public' AND t.typtype IN ('e', 'd', 'r', 'm')
    UNION ALL SELECT 'relation ' || c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND (c.relkind NOT IN ('r', 'i', 'S', 't') OR c.relrowsecurity OR c.relispartition)
    UNION ALL SELECT 'trigger ' || g.tgname FROM pg_trigger g JOIN pg_class c ON c.oid = g.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND NOT g.tgisinternal
    UNION ALL SELECT 'column ' || c.relname || '.' || a.attname FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped AND (a.attidentity <> '' OR a.attgenerated <> '')
    UNION ALL SELECT 'schema ' || nspname FROM pg_namespace n
      WHERE nspname NOT IN ('public', 'information_schema') AND nspname NOT LIKE 'pg\\_%'
        AND EXISTS (SELECT 1 FROM pg_class c WHERE c.relnamespace = n.oid AND c.relkind = 'r')
    UNION ALL SELECT 'routine ' || p.proname FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
      WHERE n.nspname = 'public' AND p.prokind <> 'f' AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')
    ORDER BY 1`);
  if (unsupported.length) {
    throw new Error(`The database has objects this tool cannot copy: ${unsupported.map((r) => r.item).join(', ')}`);
  }
  const functions = await rowsOf(client, `
    SELECT p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' AS name, pg_get_functiondef(p.oid) AS definition
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prokind = 'f' AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')
    ORDER BY 1`);
  const columns = await rowsOf(client, `
    SELECT c.relname AS "table", a.attname AS name, format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull AS required, pg_get_expr(d.adbin, d.adrelid) AS default_value
    FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND a.attnum > 0 AND NOT a.attisdropped
    ORDER BY c.relname, a.attnum`);
  const constraints = await rowsOf(client, `
    SELECT c.relname AS "table", k.conname AS name, k.contype::text AS kind, pg_get_constraintdef(k.oid) AS definition
    FROM pg_constraint k JOIN pg_class c ON c.oid = k.conrelid JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND k.contype IN ('p', 'u', 'c', 'x', 'f')
    ORDER BY (k.contype = 'f'), c.relname, k.conname`);
  const indexes = await rowsOf(client, `
    SELECT i.relname AS name, pg_get_indexdef(i.oid) AS definition
    FROM pg_index x JOIN pg_class i ON i.oid = x.indexrelid JOIN pg_namespace n ON n.oid = i.relnamespace
    WHERE n.nspname = 'public' AND NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conindid = x.indexrelid AND k.contype IN ('p', 'u', 'x'))
    ORDER BY i.relname`);
  const sequences = await rowsOf(client, `
    SELECT s.relname AS name, format_type(q.seqtypid, NULL) AS type, q.seqstart::text AS start, q.seqincrement::text AS step,
      q.seqmin::text AS min, q.seqmax::text AS max, q.seqcache::text AS cache, q.seqcycle AS cycle, t.relname AS owner_table, a.attname AS owner_column
    FROM pg_sequence q JOIN pg_class s ON s.oid = q.seqrelid JOIN pg_namespace n ON n.oid = s.relnamespace
    LEFT JOIN pg_depend d ON d.objid = s.oid AND d.classid = 'pg_class'::regclass AND d.deptype = 'a' AND d.refobjsubid > 0
    LEFT JOIN pg_class t ON t.oid = d.refobjid LEFT JOIN pg_attribute a ON a.attrelid = d.refobjid AND a.attnum = d.refobjsubid
    WHERE n.nspname = 'public' ORDER BY s.relname`);
  const tables = await rowsOf(client, `
    SELECT c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r' ORDER BY c.relname`);
  return JSON.parse(JSON.stringify({ tables: tables.map((t) => t.name), columns, sequences, functions, constraints, indexes }));
}

async function readSequenceValues(client, schema) {
  const values = {};
  for (const { name } of schema.sequences) {
    const [row] = await rowsOf(client, `SELECT last_value::text AS value, is_called AS used FROM ${quote(name)}`);
    values[name] = { value: row.value, used: row.used };
  }
  return values;
}

async function* readRows(client, table) {
  await client.query(`DECLARE backup_rows NO SCROLL CURSOR FOR SELECT to_jsonb(t)::text AS row FROM ${quote(table)} t`);
  while (true) {
    const rows = await rowsOf(client, `FETCH ${FETCH_ROWS} FROM backup_rows`);
    for (const { row } of rows) yield row;
    if (rows.length < FETCH_ROWS) break;
  }
  await client.query('CLOSE backup_rows');
}

async function prepareSession(client) {
  await client.query(`SET LOCAL TimeZone = 'UTC'`);
  await client.query('SET LOCAL search_path = public');
}

export async function* dumpLines(client) {
  await client.query('BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
  try {
    await prepareSession(client);
    const schema = await readSchema(client);
    if (!schema.tables.length) throw new Error('The database has no tables, nothing to copy');
    yield `M${JSON.stringify({ kind: 'schema', createdAt: new Date().toISOString(), schema })}\n`;
    const tables = {};
    for (const table of schema.tables) {
      yield `M${JSON.stringify({ kind: 'table', name: table })}\n`;
      const digest = new TableDigest();
      for await (const row of readRows(client, table)) {
        digest.add(row);
        yield `R${row}\n`;
      }
      tables[table] = digest.result();
    }
    yield `M${JSON.stringify({ kind: 'end', tables, sequences: await readSequenceValues(client, schema) })}\n`;
  } finally {
    await client.query('ROLLBACK').catch(() => {});
  }
}

export async function writeBackup(file, key, lines) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', key, iv).setAAD(MAGIC);
  const partial = `${file}.partial`;
  fs.writeFileSync(partial, Buffer.concat([MAGIC, iv]), { flag: 'wx', mode: 0o600 });
  try {
    await pipeline(Readable.from(lines), createGzip(), cipher, fs.createWriteStream(partial, { flags: 'a' }));
    fs.appendFileSync(partial, cipher.getAuthTag());
    fs.renameSync(partial, file);
  } catch (err) {
    fs.rmSync(partial, { force: true });
    throw err;
  }
}

function openEncrypted(file, key) {
  const size = fs.statSync(file).size;
  const head = Buffer.alloc(MAGIC.length + IV_BYTES);
  const tag = Buffer.alloc(TAG_BYTES);
  if (size <= head.length + TAG_BYTES) throw new Error('This file is not a Photogram backup');
  const fd = fs.openSync(file, 'r');
  fs.readSync(fd, head, 0, head.length, 0);
  fs.readSync(fd, tag, 0, TAG_BYTES, size - TAG_BYTES);
  fs.closeSync(fd);
  if (!head.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('This file is not a Photogram backup');
  const decipher = createDecipheriv('aes-256-gcm', key, head.subarray(MAGIC.length)).setAAD(MAGIC).setAuthTag(tag);
  return [fs.createReadStream(file, { start: head.length, end: size - TAG_BYTES - 1 }), decipher];
}

async function* splitLines(stream) {
  let parts = [];
  for await (const chunk of stream) {
    let start = 0;
    for (let at = chunk.indexOf(10); at !== -1; at = chunk.indexOf(10, start)) {
      parts.push(chunk.subarray(start, at));
      yield Buffer.concat(parts).toString('utf8');
      parts = [];
      start = at + 1;
    }
    if (start < chunk.length) parts.push(chunk.subarray(start));
  }
  if (parts.length) throw new Error('The backup is incomplete: the last line is cut');
}

async function* parseLines(file, key) {
  const [source, decipher] = openEncrypted(file, key);
  const gunzip = createGunzip();
  let failure = null;
  const done = pipeline(source, decipher, gunzip).catch((err) => { failure = err; });
  for await (const line of splitLines(gunzip)) {
    yield line[0] === 'R' ? { row: line.slice(1) } : { meta: JSON.parse(line.slice(1)) };
  }
  await done;
  if (failure) throw failure;
}

export async function* readBackup(file, key) {
  const [source, decipher] = openEncrypted(file, key);
  try {
    await pipeline(source, decipher, new Writable({ write(chunk, encoding, next) { next(); } }));
  } catch {
    throw new Error('The backup cannot be opened: wrong key or damaged file');
  }
  let digest = null;
  let table = '';
  let ended = false;
  const seen = {};
  for await (const item of parseLines(file, key)) {
    if (item.meta && digest) {
      seen[table] = digest.result();
      digest = null;
    }
    if (item.meta?.kind === 'table') {
      table = item.meta.name;
      digest = new TableDigest();
    }
    if (item.row) digest.add(item.row);
    if (item.meta?.kind === 'end') {
      ended = true;
      if (!isDeepStrictEqual(item.meta.tables, seen)) throw new Error('The backup is incomplete: row checks do not match');
    }
    yield item;
  }
  if (!ended) throw new Error('The backup is incomplete: the end is missing');
}

export async function checkBackup(file, key) {
  const result = {};
  for await (const { meta } of readBackup(file, key)) {
    if (meta?.kind === 'schema') result.createdAt = meta.createdAt;
    if (meta?.kind === 'end') result.tables = meta.tables;
  }
  return result;
}

async function createTables(client, schema) {
  await client.query('SET LOCAL check_function_bodies = off');
  for (const f of schema.functions) await client.query(f.definition);
  for (const s of schema.sequences) {
    await client.query(`CREATE SEQUENCE ${quote(s.name)} AS ${s.type} INCREMENT BY ${s.step} MINVALUE ${s.min} MAXVALUE ${s.max} START WITH ${s.start} CACHE ${s.cache} ${s.cycle ? 'CYCLE' : 'NO CYCLE'}`);
  }
  for (const table of schema.tables) {
    const columns = schema.columns.filter((c) => c.table === table).map((c) =>
      `${quote(c.name)} ${c.type}${c.default_value === null ? '' : ` DEFAULT ${c.default_value}`}${c.required ? ' NOT NULL' : ''}`);
    await client.query(`CREATE TABLE ${quote(table)} (${columns.join(', ')})`);
  }
}

async function finishTables(client, schema, sequences) {
  for (const s of schema.sequences) {
    if (s.owner_table) await client.query(`ALTER SEQUENCE ${quote(s.name)} OWNED BY ${quote(s.owner_table)}.${quote(s.owner_column)}`);
    await client.query('SELECT setval($1::text::regclass, $2::text::bigint, $3::text::boolean)', [quote(s.name), sequences[s.name].value, String(sequences[s.name].used)]);
  }
  const addConstraint = (c) => client.query(`ALTER TABLE ${quote(c.table)} ADD CONSTRAINT ${quote(c.name)} ${c.definition}`);
  for (const c of schema.constraints.filter((k) => k.kind !== 'f')) await addConstraint(c);
  for (const i of schema.indexes) await client.query(i.definition);
  for (const c of schema.constraints.filter((k) => k.kind === 'f')) await addConstraint(c);
}

export async function restoreBackup(client, file, key) {
  await client.query('BEGIN');
  try {
    await prepareSession(client);
    const [{ count }] = await rowsOf(client, `
      SELECT ((SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public')
        + (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace WHERE n.nspname = 'public'))::int AS count`);
    if (Number(count)) throw new Error('The target database is not empty. Restore works only into a new empty database');
    let schema = null;
    let end = null;
    let table = '';
    let batch = [];
    let bytes = 0;
    const flush = async () => {
      if (!batch.length) return;
      await client.query(`INSERT INTO ${quote(table)} SELECT * FROM jsonb_populate_recordset(NULL::${quote(table)}, $1::text::jsonb)`, [`[${batch.join(',')}]`]);
      batch = [];
      bytes = 0;
    };
    for await (const { meta, row } of readBackup(file, key)) {
      if (row) {
        batch.push(row);
        bytes += row.length;
        if (bytes >= INSERT_BYTES) await flush();
        continue;
      }
      await flush();
      if (meta.kind === 'schema') {
        schema = meta.schema;
        await createTables(client, schema);
      }
      if (meta.kind === 'table') table = meta.name;
      if (meta.kind === 'end') end = meta;
    }
    await finishTables(client, schema, end.sequences);
    const restored = {};
    for (const name of schema.tables) {
      const digest = new TableDigest();
      for await (const row of readRows(client, name)) digest.add(row);
      restored[name] = digest.result();
      if (!isDeepStrictEqual(restored[name], end.tables[name])) throw new Error(`Table ${name} differs from the backup after restore`);
    }
    if (!isDeepStrictEqual(await readSchema(client), schema)) throw new Error('The structure differs from the backup after restore');
    await client.query('COMMIT');
    return restored;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}
