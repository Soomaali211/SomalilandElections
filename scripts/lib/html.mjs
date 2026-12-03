// Zero-dependency HTML helpers (tables, links, inline scripts). cheerio could replace these; nothing else depends on them.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };
export const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
});
export const text = (h) => decode(h.replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** [{caption, rows:[[{t, head, colspan, rowspan}]]}] for each <table>. */
export function parseTables(html) {
  const out = [], re = /<table\b[\s\S]*?<\/table>/gi; let m;
  while ((m = re.exec(html))) {
    const tbl = m[0], cap = /<caption[^>]*>([\s\S]*?)<\/caption>/i.exec(tbl);
    const rows = [...tbl.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map((r) => [...r[0].matchAll(/<(t[hd])\b([^>]*)>([\s\S]*?)<\/\1>/gi)].map((c) => ({
      t: text(c[3]), head: c[1].toLowerCase() === 'th',
      colspan: +(/colspan="?(\d+)/i.exec(c[2]) || [0, 1])[1], rowspan: +(/rowspan="?(\d+)/i.exec(c[2]) || [0, 1])[1],
    })));
    out.push({ caption: cap ? text(cap[1]) : '', rows: rows.filter((r) => r.length) });
  }
  return out;
}
/** Expand colspan/rowspan into a rectangular string grid. */
export function grid(rows) {
  const g = [];
  rows.forEach((r, y) => { g[y] = g[y] || []; let x = 0;
    for (const c of r) { while (g[y][x] !== undefined) x++;
      for (let dy = 0; dy < c.rowspan; dy++) for (let dx = 0; dx < c.colspan; dx++) { g[y + dy] = g[y + dy] || []; g[y + dy][x + dx] = c.t; }
      x += c.colspan; } });
  return g;
}
export const links = (html, base) => [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map((a) => {
  let href = decode(a[1]); try { href = new URL(href, base).href; } catch {} return { href, label: text(a[2]) }; });
export const inlineScripts = (html) => [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((s) => s[1]);
