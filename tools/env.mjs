import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const devVarsFile = path.join(root, '.dev.vars');

export function readSetting(name) {
  if (process.env[name]) return process.env[name].trim();
  if (!fs.existsSync(devVarsFile)) return '';
  const text = fs.readFileSync(devVarsFile, 'utf8').replace(/^\uFEFF/, '');
  const line = text.split(/\r?\n/).find((l) => new RegExp(`^\\s*${name}\\s*=`).test(l));
  return line ? line.slice(line.indexOf('=') + 1).trim().replace(/^(["'])(.*)\1$/, '$2') : '';
}
