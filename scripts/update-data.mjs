#!/usr/bin/env node
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wikipediaSource } from './sources/wikipedia.mjs';
import { slnecSource } from './sources/slnec.mjs';
import { validate, buildPayload, fingerprint } from './lib/normalize.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (p) => { try { return JSON.parse(await readFile(p, 'utf8')); } catch { return null; } };

/** Orchestrator. Order: SLNEC (official) → Wikipedia → last verified snapshot. Never throws for source failures. */
export async function update({ cfg, previous, fetchers = {}, only, now } = {}) {
  const f = { slnec: fetchers.slnec || slnecSource, wikipedia: fetchers.wikipedia || wikipediaSource };
  const status = {}, results = {};
  for (const k of ['slnec', 'wikipedia']) {
    if (only && only !== k) { status[k] = { state: 'skipped' }; continue; }
    if (!cfg[k].enabled) { status[k] = { state: 'disabled' }; continue; }
    const t0 = Date.now();
    try {
      const res = await f[k](cfg[k], cfg.http), v = validate(res, cfg.validation);
      status[k] = { state: v.ok ? 'ok' : 'invalid', problems: v.problems, ms: Date.now() - t0, fetchedAt: res.source.fetchedAt, revision: res.source.revision ?? null, parsedVia: res.source.parsedVia ?? null, documents: res.source.documents?.length ?? 0 };
      if (v.ok) results[k] = res;
    } catch (e) {
      status[k] = { state: e.kind || 'error', error: String(e.message).slice(0, 300), ms: Date.now() - t0, documents: e.documents?.length ?? 0 };
      if (e.documents?.length) status[k].documentLinks = e.documents.slice(0, 6);
    }
  }
  const notes = Object.entries(status).filter(([, s]) => !['ok', 'skipped', 'disabled'].includes(s.state)).map(([k, s]) => `${k}: ${s.state}${s.error ? ' — ' + s.error : s.problems ? ' — ' + s.problems.join('; ') : ''}`);
  if (results.slnec) return buildPayload({ cfg, primary: results.slnec, secondary: results.wikipedia, syncStatus: 'live_slnec', previous, status, notes, now });
  if (results.wikipedia) return buildPayload({ cfg, primary: results.wikipedia, secondary: null, syncStatus: 'live_wikipedia', previous, status, notes, now });
  if (!previous) throw new Error('No source available and no cached snapshot exists');
  return { ...previous, syncStatus: 'cached_fallback', sourceAttribution: { ...previous.sourceAttribution, note: 'Last verified snapshot — live sources unreachable' }, sources: status, notes };
}
async function main() {
  const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
  const cfg = await readJson(resolve(ROOT, 'config/sources.json')), out = resolve(ROOT, cfg.output.file), previous = await readJson(out);
  const payload = await update({ cfg, previous, only: arg('only') });
  const same = previous && fingerprint(previous) === fingerprint(payload) && previous.syncStatus === payload.syncStatus;
  console.log(`[${payload.syncStatus}] counted=${payload.nationalSummary.totalVotesCounted} changed=${!same}`);
  payload.notes.forEach((n) => console.warn('  ⚠', n));
  if (same || process.argv.includes('--dry')) return;
  await mkdir(dirname(out), { recursive: true });
  const tmp = out + '.tmp'; await writeFile(tmp, JSON.stringify(payload, null, 2) + '\n'); await rename(tmp, out);   // atomic replace → clients never see a half-written file
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error('FATAL', e.message); process.exit(1); });
