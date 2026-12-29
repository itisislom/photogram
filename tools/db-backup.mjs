import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Client } from '@neondatabase/serverless';
import { checkBackup, dumpLines, parseKey, restoreBackup, writeBackup } from './backup-core.mjs';
import { devVarsFile, readSetting } from './env.mjs';

const [command, ...args] = process.argv.slice(2);

function databaseOf(url) {
  const parsed = new URL(url);
  return `${parsed.hostname.replace('-pooler.', '.')}${parsed.pathname}`;
}

async function withDatabase(url, work) {
  const client = new Client(url);
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

function printTables(tables) {
  const names = Object.keys(tables);
  for (const name of names) if (tables[name].rows) console.log(`  ${name}: ${tables[name].rows}`);
  console.log(`Tables: ${names.length}, rows: ${names.reduce((sum, name) => sum + tables[name].rows, 0)}`);
}

async function createKey() {
  if (readSetting('BACKUP_KEY')) throw new Error('BACKUP_KEY already exists. A new key would not open old backups, so nothing was changed');
  const current = fs.existsSync(devVarsFile) ? fs.readFileSync(devVarsFile, 'utf8') : '';
  fs.appendFileSync(devVarsFile, `${current && !current.endsWith('\n') ? '\n' : ''}BACKUP_KEY=${randomBytes(32).toString('base64url')}\n`);
  console.log(`BACKUP_KEY was added to ${devVarsFile}`);
  console.log('Copy it to a password manager together with PASSWORD_PEPPER. Without them a backup is useless.');
}

async function backup() {
  const key = parseKey(readSetting('BACKUP_KEY'));
  const url = readSetting('DATABASE_URL');
  if (!url) throw new Error('DATABASE_URL is not set');
  const folder = args[0] || readSetting('BACKUP_DIR') || path.join(os.homedir(), 'Photogram-backups');
  fs.mkdirSync(folder, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 19).replace('T', '-').replaceAll(':', '');
  const file = path.join(folder, `photogram-${stamp}.pgbackup`);
  await withDatabase(url, (client) => writeBackup(file, key, dumpLines(client)));
  const { tables } = await checkBackup(file, key);
  printTables(tables);
  console.log(`Saved and checked: ${file} (${Math.ceil(fs.statSync(file).size / 1024)} KB)`);
}

async function check() {
  if (!args[0]) throw new Error('Usage: npm run backup:check -- <file>');
  const { createdAt, tables } = await checkBackup(args[0], parseKey(readSetting('BACKUP_KEY')));
  printTables(tables);
  console.log(`The backup is complete, created ${createdAt}`);
}

async function restore() {
  const target = (process.env.RESTORE_DATABASE_URL || '').trim();
  if (!args[0] || !target) throw new Error('Set RESTORE_DATABASE_URL to a new empty database and run: npm run backup:restore -- <file>');
  const live = readSetting('DATABASE_URL');
  if (live && databaseOf(live) === databaseOf(target)) throw new Error('RESTORE_DATABASE_URL is the live database. Restore works only into a separate one');
  const key = parseKey(readSetting('BACKUP_KEY'));
  printTables(await withDatabase(target, (client) => restoreBackup(client, args[0], key)));
  console.log('Restored. Every row and the structure match the backup.');
}

const commands = { key: createKey, backup, check, restore };
try {
  if (!commands[command]) throw new Error('Commands: key, backup, check, restore');
  await commands[command]();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
}
