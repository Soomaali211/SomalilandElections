import { fetchText, FetchError } from '../lib/http.mjs';
import { parseTables, grid, links, inlineScripts } from '../lib/html.mjs';
import { canonRegion, canonParty, canonDistrict, DISTRICT_REGION } from '../lib/regions.mjs';
const int = (s) => { const d = String(s ?? '').replace(/[^0-9]/g, ''); return d ? parseInt(d, 10) : null; };

/** Try each configured host (slnec.net is the live official site; slnec.com may sit behind a bot check). */
export async function fetchResultsPage(cfg, http) {
  const errors = [];
  for (const host of cfg.hosts) {
    try { const r = await fetchText(host + cfg.resultsPath, { ...http, headers: { 'user-agent': cfg.userAgent } }); return { ...r, host }; }
    catch (e) { errors.push(`${host}: ${e.kind || 'error'} ${e.message}`); }
  }
  const e = new FetchError('all SLNEC hosts failed → ' + errors.join(' | '), 'unreachable'); e.details = errors; throw e;
}
function fromTables(html) {
  for (const t of parseTables(html)) {
    const g = grid(t.rows); if (g.length < 3) continue;
    const ri = g[0].findIndex((c) => /region|gobol/i.test(c)), di = g[0].findIndex((c) => /district|degmo/i.test(c));
    if (ri < 0 && di < 0) continue;
    const keyCol = di >= 0 ? di : ri;
    const parties = g[0].map((c, i) => ({ c, i })).filter((x) => x.i !== ri && x.i !== di && canonParty(x.c) && !/total|margin|%|district|degmo|region|gobol/i.test(x.c));
    const regions = {}, districts = [];
    for (const r of g.slice(1)) {
      const d = di >= 0 ? canonDistrict(r[di]) : null, reg = (ri >= 0 ? canonRegion(r[ri]) : null) || (d && DISTRICT_REGION[d]);
      if (!reg || (di >= 0 && !d)) continue;
      const votes = Object.fromEntries(parties.map((p) => [canonParty(p.c), int(r[p.i]) ?? 0]));
      if (di >= 0) { districts.push({ region: reg, district: d, votes }); regions[reg] = regions[reg] || {}; for (const [p, v] of Object.entries(votes)) regions[reg][p] = (regions[reg][p] || 0) + v; }
      else regions[reg] = votes;
    }
    if (Object.keys(regions).length >= 3) return { regions, districts, via: di >= 0 ? 'html-table(districts)' : 'html-table' };
  }
  return null;
}
function fromChartScripts(html) {
  for (const s of inlineScripts(html)) {
    const lab = /labels\s*:\s*(\[[^\]]*\])/.exec(s); if (!lab || !/datasets?\s*:/.test(s)) continue;
    let L; try { L = JSON.parse(lab[1].replace(/'/g, '"')); } catch { continue; }
    if (!L.some((x) => canonRegion(x))) continue;
    const regions = {};
    for (const d of s.matchAll(/label\s*:\s*['"]([^'"]+)['"][\s\S]*?data\s*:\s*(\[[^\]]*\])/g)) {
      let arr; try { arr = JSON.parse(d[2]); } catch { continue; }
      const p = canonParty(d[1]);
      L.forEach((l, i) => { const r = canonRegion(l); if (r) (regions[r] = regions[r] || {})[p] = Number(arr[i]) || 0; });
    }
    if (Object.keys(regions).length >= 3) return { regions, via: 'inline-chart' };
  }
  return null;
}
export function parseResultsPage(html, baseUrl, cfg) {
  const documents = links(html, baseUrl).filter((l) => (/\.pdf(\?|$)|drive\.google\.com/i.test(l.href)) && /result|tirada|natiij|codad/i.test(l.href + ' ' + l.label)).map((l) => ({ label: l.label || 'PDF', url: l.href }));
  const p = fromTables(html) || fromChartScripts(html);
  return { regions: p?.regions || null, districts: p?.districts || [], via: p?.via || null, documents, sectionFound: new RegExp(cfg.sectionAnchor || '$^', 'i').test(html) };
}
export async function slnecSource(cfg, http) {
  const page = await fetchResultsPage(cfg, http), p = parseResultsPage(page.body, page.url, cfg);
  if (!p.regions) { const e = new FetchError(`SLNEC page reachable but no results table/chart recognised (markup changed or charts load via JS); ${p.documents.length} official PDF link(s) found`, 'structure'); e.documents = p.documents; throw e; }
  return { regions: p.regions, districts: p.districts, candidates: [], totals: {}, source: { kind: 'slnec', url: page.url, parsedVia: p.via, documents: p.documents, fetchedAt: new Date().toISOString() } };
}
