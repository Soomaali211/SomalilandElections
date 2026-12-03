import { fetchText } from '../lib/http.mjs';
import { parseElection } from './wikipedia-parse.mjs';
export { parseElection };

/** MediaWiki Action API → rendered HTML (official API, descriptive User-Agent). */
export async function fetchPage(cfg, http) {
  const u = new URL(cfg.apiBase);
  Object.entries({ action: 'parse', page: cfg.pageTitle, prop: 'text|revid', format: 'json', formatversion: '2', redirects: '1', disabletoc: '1', origin: '*' }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetchText(u.href, { ...http, headers: { 'user-agent': cfg.userAgent, accept: 'application/json' } });
  const j = JSON.parse(r.body);
  if (j.error) throw new Error('MediaWiki: ' + (j.error.info || j.error.code));
  return { html: j.parse.text, revid: j.parse.revid, url: cfg.pageUrl, apiUrl: u.href };
}
export async function wikipediaSource(cfg, http) {
  const page = await fetchPage(cfg, http), parsed = parseElection(page.html);
  return { ...parsed, source: { kind: 'wikipedia', url: page.url, apiUrl: page.apiUrl, revision: page.revid, fetchedAt: new Date().toISOString() } };
}
