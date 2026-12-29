import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const integrity = `sha384-${createHash('sha384').update(fs.readFileSync(path.join(root, 'dist/e2ee.js'))).digest('base64')}`;

await build({
  absWorkingDir: root,
  entryPoints: ['src/index.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  outfile: 'dist/_worker.js',
  define: { __E2EE_INTEGRITY__: JSON.stringify(integrity) },
});
console.log('e2ee.js', integrity);
