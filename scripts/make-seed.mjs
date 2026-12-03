// One-off: build data/live-results.json from the bundled Wikipedia fixture (offline seed so the UI has data before the first sync).
import { readFile, writeFile } from 'node:fs/promises';
import { wikipediaHtml } from './test/fixtures.mjs';
import { parseElection } from './sources/wikipedia.mjs';
import { update } from './update-data.mjs';
const cfg = JSON.parse(await readFile(new URL('../config/sources.json', import.meta.url), 'utf8'));
const html = wikipediaHtml();
const wiki = async () => ({ ...parseElection(html), source: { kind: 'wikipedia', url: cfg.wikipedia.pageUrl, revision: null, fetchedAt: new Date().toISOString() } });
const down = async () => { throw Object.assign(new Error('seed build — not fetched'), { kind: 'skipped' }); };
const p = await update({ cfg, fetchers: { slnec: down, wikipedia: wiki } });
p.syncStatus = 'cached_fallback'; p.sourceAttribution.note = 'Seed snapshot from Wikipedia table (2024 Presidential) — replaced on first successful sync'; p.notes = ['seed snapshot'];
await writeFile(new URL('../data/live-results.json', import.meta.url), JSON.stringify(p, null, 2) + '\n'); console.log('seed written', p.nationalSummary);
