// OPTIONAL Cloudflare Worker: (1) CORS-safe, edge-cached proxy of the JSON, (2) "Sync Now" → triggers the GitHub Actions workflow.
// Secrets: GH_TOKEN (fine-grained PAT, Actions: read/write on this repo only). Vars: REPO="Soomaali211/SomalilandElections", BRANCH="main", ALLOW_ORIGIN="https://<your-pages-domain>".
const cors = (env) => ({ 'access-control-allow-origin': env.ALLOW_ORIGIN || '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type' });
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), h = cors(env);
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (u.pathname === '/live-results' && req.method === 'GET') {
      const src = `https://raw.githubusercontent.com/${env.REPO}/${env.BRANCH || 'main'}/data/live-results.json`;
      const r = await fetch(src, { cf: { cacheTtl: 60, cacheEverything: true } });
      return new Response(r.body, { status: r.status, headers: { ...h, 'content-type': 'application/json', 'cache-control': 'public, max-age=30' } });
    }
    if (u.pathname === '/sync' && req.method === 'POST') {
      const ip = req.headers.get('cf-connecting-ip') || 'x', key = new Request('https://rl/' + ip), cache = caches.default;   // 1 sync / 60 s / IP
      if (await cache.match(key)) return new Response(JSON.stringify({ ok: false, error: 'rate_limited' }), { status: 429, headers: { ...h, 'content-type': 'application/json' } });
      ctx.waitUntil(cache.put(key, new Response('1', { headers: { 'cache-control': 'max-age=60' } })));
      const r = await fetch(`https://api.github.com/repos/${env.REPO}/actions/workflows/update-live-results.yml/dispatches`, {
        method: 'POST', headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'slx-sync-worker', 'content-type': 'application/json' }, body: JSON.stringify({ ref: env.BRANCH || 'main' }) });
      return new Response(JSON.stringify({ ok: r.status === 204, status: r.status }), { status: r.status === 204 ? 202 : 502, headers: { ...h, 'content-type': 'application/json' } });
    }
    return new Response('not found', { status: 404, headers: h });
  },
};
