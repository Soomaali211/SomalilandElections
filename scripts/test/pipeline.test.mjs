import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as F from './fixtures.mjs';
import { parseElection } from '../sources/wikipedia.mjs';
import { parseResultsPage } from '../sources/slnec.mjs';
import { looksLikeChallenge, FetchError } from '../lib/http.mjs';
import { update } from '../update-data.mjs';
import { validate } from '../lib/normalize.mjs';
const fx = async (n) => ({ 'wikipedia-2024.html': F.wikipediaHtml, 'slnec-table.html': F.slnecTable, 'slnec-chart.html': F.slnecChart, 'slnec-challenge.html': F.slnecChallenge })[n]();
const cfg = JSON.parse(await readFile(new URL('../../config/sources.json', import.meta.url), 'utf8'));
const wikiRes = async () => ({ ...parseElection(await fx('wikipedia-2024.html')), source: { kind: 'wikipedia', url: cfg.wikipedia.pageUrl, revision: 1, fetchedAt: 'x' } });
const slnecRes = async () => ({ ...parseResultsPage(await fx('slnec-table.html'), 'https://www.slnec.net/election-results', cfg.slnec), candidates: [], totals: {}, source: { kind: 'slnec', url: 'https://www.slnec.net/election-results', fetchedAt: 'x' } });

test('wikipedia: candidates + totals parsed from the results table (not the infobox)', async () => {
  const r = parseElection(await fx('wikipedia-2024.html'));
  assert.equal(r.candidates.length, 3); assert.equal(r.candidates[0].party, 'Waddani'); assert.equal(r.candidates[0].votes, 407908);
  assert.equal(r.candidates[1].party, 'Kulmiye'); assert.equal(r.totals.registered, 1227048); assert.equal(r.totals.turnoutPct, 52.82);
});
test('wikipedia: districts aggregate into the 6 regions (matches dashboard data)', async () => {
  const r = parseElection(await fx('wikipedia-2024.html'));
  assert.equal(r.districts.length, 22); assert.deepEqual(Object.keys(r.regions).sort(), ['Awdal', 'Maroodijeex', 'Sahil', 'Sanaag', 'Sool', 'Togdheer']);
  assert.equal(r.regions.Awdal.Waddani, 67335); assert.equal(r.regions.Maroodijeex.Kulmiye, 155802); assert.equal(validate(r, cfg.validation).ok, true);
});
test('validation rejects vandalised/mismatched totals', async () => {
  const r = parseElection(await fx('wikipedia-2024.html')); r.candidates[0].votes = 500000;
  assert.equal(validate(r, cfg.validation).ok, false);
});
test('slnec: html table, inline chart, challenge detection', async () => {
  assert.equal(parseResultsPage(await fx('slnec-table.html'), 'https://x', cfg.slnec).via, 'html-table');
  const c = parseResultsPage(await fx('slnec-chart.html'), 'https://x', cfg.slnec); assert.equal(c.via, 'inline-chart'); assert.equal(c.regions.Togdheer.Waddani, 110841);
  assert.equal(looksLikeChallenge(await fx('slnec-challenge.html')), true);
  assert.equal(parseResultsPage(await fx('slnec-table.html'), 'https://x', cfg.slnec).documents.length, 1);
});
test('chain: SLNEC ok → live_slnec, cross-checked with Wikipedia', async () => {
  const p = await update({ cfg, fetchers: { slnec: slnecRes, wikipedia: wikiRes } });
  assert.equal(p.syncStatus, 'live_slnec'); assert.equal(p.sourceAttribution.verification, 'cross_checked'); assert.equal(p.regions.length, 6);
  assert.equal(p.candidates[0].name, 'Abdirahman Mohamed Abdullahi'); assert.equal(p.nationalSummary.districtsReporting, 18);
});
test('chain: SLNEC blocked → live_wikipedia', async () => {
  const p = await update({ cfg, fetchers: { slnec: async () => { throw new FetchError('Anti-bot', 'challenge'); }, wikipedia: wikiRes } });
  assert.equal(p.syncStatus, 'live_wikipedia'); assert.equal(p.sources.slnec.state, 'challenge'); assert.equal(p.nationalSummary.totalVotesCounted, 638126);
});
test('chain: both down → cached_fallback keeps last snapshot, never throws', async () => {
  const prev = await update({ cfg, fetchers: { slnec: async () => { throw new Error('x'); }, wikipedia: wikiRes } });
  const down = async () => { throw new FetchError('timeout', 'timeout'); };
  const p = await update({ cfg, previous: prev, fetchers: { slnec: down, wikipedia: down } });
  assert.equal(p.syncStatus, 'cached_fallback'); assert.equal(p.lastUpdated, prev.lastUpdated); assert.equal(p.candidates.length, 3);
});

test('payload carries all 22 districts (names identical to the dashboard) with reporting flags', async () => {
  const p = await update({ cfg, fetchers: { slnec: async () => { throw new FetchError('x', 'timeout'); }, wikipedia: wikiRes } });
  assert.equal(p.districts.length, 22); assert.equal(p.districts.filter((d) => d.reporting).length, 18);
  const h = p.districts.find((d) => d.id === 'Hargeisa'); assert.equal(h.region, 'Maroodijeex'); assert.equal(h.results.Waddani.votes, 130111);
  assert.equal(p.districts.find((d) => d.id === 'Las Anod').reporting, false);
});
test('slnec district table is parsed and aggregated into regions', async () => {
  const html = '<table><tr><th>Region</th><th>District</th><th>Waddani</th><th>Kulmiye</th><th>UCID</th></tr>' + [['Awdal','Zeylac',5281,2446,15],['Awdal','Borama',44771,13154,155],['Sool','Laascaanood',0,0,0],['Sanaag','Ceerigaabo',28538,2181,86]].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('') + '</table>';
  const r = parseResultsPage(html, 'https://x', cfg.slnec);
  assert.equal(r.via, 'html-table(districts)'); assert.equal(r.districts[0].district, 'Zeila'); assert.equal(r.regions.Awdal.Waddani, 50052);
});
