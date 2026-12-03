// Browser-safe (no node imports): used by the Actions pipeline AND by index.html (direct MediaWiki fallback).
import { parseTables, grid } from '../lib/html.mjs';
import { canonRegion, canonParty, canonDistrict } from '../lib/regions.mjs';
const int = (s) => { const d = String(s ?? '').replace(/[^0-9]/g, ''); return d ? parseInt(d, 10) : null; };
const dec = (s) => { const m = /\d+(\.\d+)?/.exec(String(s ?? '').replace(/,/g, '')); return m ? Number(m[0]) : null; };
/** Pure parser (unit-tested): candidate table + region/district table → structured data. */
export function parseElection(html) {
  let cand = null, dist = null;
  for (const t of parseTables(html)) {
    const g = grid(t.rows), head = g.slice(0, 2).flat().join('|').toLowerCase();
    if (!cand && /candidate/.test(head) && /votes/.test(head) && /party/.test(head)) cand = g;
    if (!dist && /region/.test(head) && /district/.test(head) && /margin/.test(head)) dist = g;
  }
  if (!cand) throw new Error('candidate table not found (Wikipedia markup changed?)');
  const ci = (re) => cand[0].findIndex((c) => re.test(c));
  const iName = cand[0].map((c, i) => (/candidate/i.test(c) ? i : -1)).filter((i) => i >= 0).pop(), iParty = ci(/^party/i), iVotes = ci(/votes/i), iPct = ci(/%/);
  const candidates = [], totals = {};
  for (const r of cand.slice(1)) {
    const label = (r[iName] || r[0] || '').trim(), votes = int(r[iVotes]);
    if (/^total votes/i.test(label)) totals.cast = votes;
    else if (/^total$/i.test(label)) totals.valid = votes;
    else if (/^valid/i.test(label)) totals.valid2 = votes;
    else if (/^invalid/i.test(label)) totals.invalid = votes;
    else if (/^registered/i.test(label)) { totals.registered = votes; totals.turnoutPct = dec(r[iPct]); }
    else if (label && votes != null) candidates.push({ name: label, party: canonParty(r[iParty]), partyRaw: r[iParty], votes, pct: dec(r[iPct]) });
  }
  const regions = {}, districts = [];
  if (dist) {
    const parties = []; dist[0].forEach((c, i) => { if (c && !/^(#|region|district|total votes|margin|grand total)$/i.test(c) && /votes/i.test(dist[1]?.[i] || '')) parties.push({ name: canonParty(c), col: i }); });
    for (const r of dist.slice(2)) {
      const region = canonRegion(r[1]); if (!region) continue;
      const district = canonDistrict(r[2]) || r[2]; const row = { region, district, votes: {} };
      for (const p of parties) row.votes[p.name] = int(r[p.col]) ?? 0;
      districts.push(row); regions[region] = regions[region] || {};
      for (const [p, v] of Object.entries(row.votes)) regions[region][p] = (regions[region][p] || 0) + v;
    }
  }
  return { candidates, totals, regions, districts };
}
