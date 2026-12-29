import { neon } from '@neondatabase/serverless';
import { readSetting } from './env.mjs';

const url = readSetting('DATABASE_URL');
if (!url) {
  console.error('Error: DATABASE_URL is not set');
  process.exitCode = 1;
} else {
  const rows = await neon(url).query('SELECT * FROM error_events ORDER BY last_seen_at DESC LIMIT 50');
  if (!rows.length) console.log('No errors recorded');
  for (const r of rows) {
    console.log(`${new Date(Number(r.last_seen_at) * 1000).toLocaleString()}  x${r.hits}  ${r.source}  ${r.route}  ${r.browser}  ${r.app_version}`);
    console.log(`  ${r.name}: ${r.message}`);
    if (r.stack) console.log(`  ${r.stack.replaceAll('\n', '\n  ')}`);
  }
}
