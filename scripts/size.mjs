// Size budget: each entry point plus the shared chunks it imports, gzipped, must stay under its limit.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = { 'index.js': 5_000, 'picker.js': 15_000 };

function files(name, seen = new Set()) {
  if (seen.has(name)) return seen;
  seen.add(name);
  const code = readFileSync(new URL(`../dist/${name}`, import.meta.url), 'utf8');
  for (const [, dep] of code.matchAll(/(?:from|import)\s*["']\.\/([\w.-]+\.js)["']/g)) files(dep, seen);
  return seen;
}

let failed = false;
for (const [entry, limit] of Object.entries(BUDGET)) {
  const bytes = [...files(entry)].reduce((sum, f) => sum + gzipSync(readFileSync(new URL(`../dist/${f}`, import.meta.url))).length, 0);
  const ok = bytes <= limit;
  failed ||= !ok;
  console.log(`${ok ? 'ok  ' : 'OVER'} ${entry.padEnd(10)} ${(bytes / 1000).toFixed(2)} kB gzip (budget ${limit / 1000} kB)`);
}
process.exit(failed ? 1 : 0);
