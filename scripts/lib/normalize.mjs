import { REGIONS, REGION_LABEL, PARTY_COLOR, DISTRICT_REGION } from './regions.mjs';
const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
const r2 = (x) => Math.round(x * 100) / 100;

/** Validate a source result. Returns {ok, problems[]}. Guards against vandalism / half-loaded pages. */
export function validate(res, vcfg) {
  const problems = [];
  const have = REGIONS.filter((r) => res.regions && res.regions[r]);
  if (have.length < vcfg.minRegionsRequired) problems.push(`only ${have.length}/${vcfg.minRegionsRequired} regions present`);
  const regTotal = sum(Object.fromEntries(Object.entries(res.regions || {}).map(([k, v]) => [k, sum(v)])));
  if (regTotal <= 0) problems.push('regional vote total is zero');
  if (res.candidates?.length) {
    const cTotal = res.candidates.reduce((a, c) => a + c.votes, 0);
    const pct = Math.abs(cTotal - regTotal) / Math.max(cTotal, regTotal, 1) * 100;
    if (pct > vcfg.maxSumMismatchPct) problems.push(`candidate total ${cTotal} ≠ regional total ${regTotal} (${r2(pct)}% off)`);
    const pctSum = res.candidates.reduce((a, c) => a + (c.pct || 0), 0);
    if (res.candidates.every((c) => c.pct != null) && Math.abs(pctSum - 100) > 1.5) problems.push(`candidate percentages sum to ${r2(pctSum)}`);
  }
  return { ok: problems.length === 0, problems };
}
export function compare(a, b) {
  const diffs = [];
  for (const r of REGIONS) {
    const pa = a.regions?.[r], pb = b.regions?.[r]; if (!pa || !pb) { diffs.push({ region: r, note: 'missing in one source' }); continue; }
    for (const p of new Set([...Object.keys(pa), ...Object.keys(pb)])) if ((pa[p] || 0) !== (pb[p] || 0)) diffs.push({ region: r, party: p, slnec: pa[p] || 0, wikipedia: pb[p] || 0, delta: (pa[p] || 0) - (pb[p] || 0) });
  }
  return { agree: diffs.length === 0, diffs };
}
const trendOf = (now, prev) => (prev == null ? 'new' : now - prev > 0.05 ? 'up' : prev - now > 0.05 ? 'down' : 'flat');

/** Build the strict Unified Election Schema (ElectionResultsPayload). */
export function buildPayload({ cfg, primary, secondary, syncStatus, previous, status, now = new Date().toISOString(), notes = [] }) {
  const regionsData = primary.regions;
  const cmp = primary.source.kind === 'slnec' && secondary ? compare(primary, secondary) : null;
  const distRows = primary.districts?.length ? primary.districts : (secondary?.districts?.length && (!cmp || cmp.agree) ? secondary.districts : []);
  const partyTotals = {}; Object.values(regionsData).forEach((v) => Object.entries(v).forEach(([p, n]) => { partyTotals[p] = (partyTotals[p] || 0) + n; }));
  const counted = sum(partyTotals);
  const cands = (primary.candidates?.length ? primary : secondary?.candidates?.length ? secondary : { candidates: [] }).candidates;
  const prevByParty = Object.fromEntries((previous?.candidates || []).map((c) => [c.party, c.pct]));
  const candidates = (cands.length ? cands : Object.entries(partyTotals).sort((a, b) => b[1] - a[1]).map(([party, votes]) => ({ name: party, party, votes, pct: counted ? r2(votes / counted * 100) : 0 })))
    .map((c) => ({ name: c.name, party: c.party, color: PARTY_COLOR[c.party] || '#64748b', votes: c.votes, percentage: c.pct ?? (counted ? r2(c.votes / counted * 100) : 0), trend: trendOf(c.pct, prevByParty[c.party]) }))
    .sort((a, b) => b.votes - a.votes);
  const regions = REGIONS.map((id) => {
    const res = regionsData[id] || {}, total = sum(res);
    const rank = Object.entries(res).sort((a, b) => b[1] - a[1]), lead = rank[0], second = rank[1];
    const ds = distRows.filter((d) => d.region === id), dTot = ds.length, dRep = ds.filter((d) => sum(d.votes) > 0).length;
    const cand = lead && candidates.find((c) => c.party === lead[0]);
    return { id, label: REGION_LABEL[id] || id, total, reporting: total > 0, districtsTotal: dTot || null, districtsReporting: dTot ? dRep : null,
      results: Object.fromEntries(rank.map(([p, v]) => [p, { votes: v, percentage: total ? r2(v / total * 100) : 0 }])),
      leading: lead ? { party: lead[0], candidate: cand?.name || null, votes: lead[1], percentage: r2(lead[1] / total * 100), marginPct: r2(((lead[1] - (second?.[1] || 0)) / total) * 100) } : null };
  });
  const t = primary.totals?.cast != null ? primary.totals : secondary?.totals || {};
  const dAll = regions.reduce((a, r) => a + (r.districtsTotal || 0), 0), dRepAll = regions.reduce((a, r) => a + (r.districtsReporting || 0), 0);
  const srcs = [primary.source, secondary?.source].filter(Boolean);
  const districts = Object.keys(DISTRICT_REGION).map((id) => {
    const d = distRows.find((x) => x.district === id), v = d?.votes || {}, total = sum(v);
    return { id, region: DISTRICT_REGION[id], total, reporting: total > 0, available: !!d, results: Object.fromEntries(Object.entries(v).sort((a, b) => b[1] - a[1]).map(([p, n]) => [p, { votes: n, percentage: total ? r2(n / total * 100) : 0 }])) };
  });
  return {
    schemaVersion: 1, election: cfg.election, lastUpdated: now, syncStatus,
    sourceAttribution: {
      primary: { kind: primary.source.kind, url: primary.source.url },
      urls: [...new Set(srcs.map((s) => s.url))], documents: primary.source.documents || [],
      verification: cmp?.agree ? 'cross_checked' : syncStatus === 'live_slnec' ? 'official' : 'unverified',
      note: syncStatus === 'live_slnec' ? 'Source: Somaliland National Electoral Commission' : syncStatus === 'live_wikipedia' ? 'Secondary source (Wikipedia, citing SLNEC) — not an official release' : 'Last verified snapshot',
    },
    nationalSummary: { totalVotesCounted: counted, validVotes: t.valid ?? counted, invalidVotes: t.invalid ?? null, totalVotesCast: t.cast ?? null, registeredVoters: t.registered ?? null, turnoutPct: t.turnoutPct ?? null,
      reportingPct: dAll ? r2(dRepAll / dAll * 100) : r2(regions.filter((r) => r.reporting).length / regions.length * 100), districtsReporting: dAll ? dRepAll : null, districtsTotal: dAll || null,
      regionsReporting: regions.filter((r) => r.reporting).length, regionsTotal: regions.length },
    candidates, regions, districts,
    sources: status, comparison: cmp, notes,
    history: [{ at: now, syncStatus, counted }, ...(previous?.history || [])].slice(0, cfg.output.history),
  };
}
/** Deterministic string used to decide whether anything changed (ignores timestamps/history). */
export const fingerprint = (p) => JSON.stringify({ c: p.candidates, r: p.regions, d: p.districts, n: p.nationalSummary, s: p.syncStatus, v: p.sourceAttribution.verification });
