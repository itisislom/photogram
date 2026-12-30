import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const assets = [
  'icon.svg',
  'icon.jpg',
  'public/icon.png',
  'public/push-badge.svg',
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/_headers',
  'public/google8204d54255a0546e.html',
];

for (const file of assets) fs.copyFileSync(path.join(root, file), path.join(dist, path.basename(file)));
fs.writeFileSync(path.join(dist, 'package.json'), '{"type":"module"}\n');
