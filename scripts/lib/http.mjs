import { setTimeout as sleep } from 'node:timers/promises';
export class FetchError extends Error { constructor(msg, kind, status) { super(msg); this.kind = kind; this.status = status; } }
// Anti-bot interstitials (slnec.com currently answers with "Verifying that you are not a robot...")
const CHALLENGE = /verifying that you are not a robot|just a moment|cf-chl|attention required|enable javascript and cookies|bot verification/i;
export const looksLikeChallenge = (html) => CHALLENGE.test(html.slice(0, 6000));
/** fetch + timeout + exponential backoff. Throws FetchError(kind: timeout|http|network|challenge). */
export async function fetchText(url, { timeoutMs = 15000, retries = 3, backoffMs = 1200, headers = {} } = {}) {
  let last;
  for (let i = 0; i <= retries; i++) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ac.signal, redirect: 'follow', headers: { accept: 'text/html,application/json;q=0.9,*/*;q=0.8', 'accept-language': 'en,so;q=0.8', ...headers } });
      if (r.status === 429 || r.status >= 500) throw new FetchError(`HTTP ${r.status}`, 'http', r.status);
      if (!r.ok) { const e = new FetchError(`HTTP ${r.status}`, 'http', r.status); e.fatal = true; throw e; }
      const body = await r.text();
      if (looksLikeChallenge(body)) { const e = new FetchError('Anti-bot challenge page', 'challenge', r.status); e.fatal = true; throw e; }
      return { body, url: r.url, status: r.status };
    } catch (e) {
      last = e.name === 'AbortError' ? new FetchError('timeout', 'timeout') : e instanceof FetchError ? e : new FetchError(e.message, 'network');
      last.fatal = last.fatal || e.fatal;
      if (last.fatal || i === retries) break;
      await sleep(backoffMs * 2 ** i + Math.random() * 250);
    } finally { clearTimeout(t); }
  }
  throw last;
}
