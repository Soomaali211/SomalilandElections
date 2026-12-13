import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const out = resolve(root, 'www');
const entries = [
  'index.html',
  'data',
  'config',
  'scripts/lib/html.mjs',
  'scripts/lib/regions.mjs',
  'scripts/lib/normalize.mjs',
  'scripts/sources/wikipedia-parse.mjs'
];

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

for (const entry of entries) {
  await cp(resolve(root, entry), resolve(out, entry), { recursive: true });
}

console.log('Prepared Capacitor web assets in ./www');
console.log('Original root-level web app files were not modified.');
