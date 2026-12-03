# Live data pipeline (SLNEC + Wikipedia) — Somaliland Elections

## Architecture (no CORS, no server to run)

```
 ┌──────────────── GitHub Actions (cron */15 + manual "Sync Now") ────────────────┐
 │  scripts/update-data.mjs                                                       │
 │    1. slnec.mjs      → slnec.net/election-results  (hosts tried in order)      │
 │         ├ bot-challenge / timeout / 5xx / markup changed → recorded, not fatal │
 │    2. wikipedia.mjs  → MediaWiki Action API (action=parse, User-Agent set)     │
 │    3. validate()     → ≥6 regions, candidate total ≈ regional total (≤0.5 %),  │
 │                        % sum ≈ 100  (rejects half-loaded pages / vandalism)    │
 │    4. normalize()    → ElectionResultsPayload (schemaVersion 1)                │
 │         SLNEC ok → live_slnec │ else Wikipedia ok → live_wikipedia             │
 │         else → cached_fallback (previous file kept, lastUpdated unchanged)     │
 │    5. atomic write data/live-results.json → commit only if content changed     │
 └───────────────────────────────┬────────────────────────────────────────────────┘
                                 ▼  (GitHub Pages serves it same-origin)
   index.html ── fetch('./data/live-results.json') every 90 s (tab visible)
        │          ├ localStorage 'slx-live' → instant paint, works offline
        │          ├ pill: source · "N daqiiqo ka hor" · ↻ Sync   (header + drawer + FAB)
        │          ├ dialog: source status, regional completeness, SLNEC↔Wikipedia diff
        │          └ adds election id "LIVE" to S.els (existing map/KPIs/analysis just work)
   optional: worker/sync-worker.js  (Cloudflare) → POST /sync triggers the workflow; GET /live-results = CORS-safe cached proxy
```

Why not scrape from the browser? slnec.* has no CORS headers and a bot check; Wikipedia's API is CORS-friendly but a browser-side parser would
duplicate work on every visitor. A scheduled job gives one validated, versioned, cached file for everyone.

## Known facts about the sources (checked 2 Dec 2026)
* `https://slnec.com` answers with a **bot-verification page** (“Verifying that you are not a robot…”) → the fetcher detects it and falls back.
* The live official site is **`https://www.slnec.net`** (Webflow). Its `/election-results` page shows charts and PDF links; the parser handles
  real `<table>`s and inline Chart.js `labels/datasets`; if the numbers are only inside PDFs/JS-rendered charts it reports
  `structure` and records the PDF links under `sources.slnec.documentLinks`. **This SLNEC parser could not be tested against a live results table** (none published as machine-readable HTML when written) — adjust `scripts/sources/slnec.mjs` once results go live.
* Wikipedia parser is tested against the real 2024 table layout (candidate table + region/district table).

## Configuration — where to plug things in (`config/sources.json`)
| Goal | Edit |
|---|---|
| New election on Wikipedia | `wikipedia.pageTitle` + `wikipedia.pageUrl` (e.g. `2029 Somaliland presidential election`) |
| Election label in the UI | `election.name / year / type / date` (`type`: `Madaxweyne`, `Baarlamaan`, …) |
| SLNEC results page | `slnec.resultsPath` (e.g. `/election-results`, `/counting-and-results`) and `slnec.hosts` |
| Section marker on SLNEC page | `slnec.sectionAnchor` (e.g. `Elections2029`) |
| Polling frequency | `.github/workflows/update-live-results.yml` → `cron` |
| Strictness | `validation.maxSumMismatchPct`, `validation.minRegionsRequired` |
| Sync Now button → trigger Actions | deploy `worker/sync-worker.js`, set `CFG.syncEndpoint` at the top of `<script id="livejs">` |

## Setup (5 steps)
1. Copy this folder's files into the repo (keep `index.html` at the root; GitHub Pages serving from the root).
2. Repo → Settings → Actions → General → Workflow permissions: **Read and write**.
3. Actions tab → “Update live election results” → **Run workflow** (first run replaces the seed).
4. (Optional) Deploy the Worker; vars `REPO`, `BRANCH`, `ALLOW_ORIGIN`; secret `GH_TOKEN` (fine-grained PAT, Actions read/write, this repo only).
5. `npm test` locally (Node ≥ 20, zero dependencies) before changing parsers.

## Payload (`ElectionResultsPayload`)
`schemaVersion, election{id,name,year,type,date}, lastUpdated, syncStatus ("live_slnec"|"live_wikipedia"|"cached_fallback"),
sourceAttribution{primary,urls,documents,verification("official"|"cross_checked"|"unverified"),note},
nationalSummary{totalVotesCounted,validVotes,invalidVotes,totalVotesCast,registeredVoters,turnoutPct,reportingPct,districtsReporting,districtsTotal,regionsReporting,regionsTotal},
candidates[{name,party,color,votes,percentage,trend}], regions[{id,label,total,reporting,districtsTotal,districtsReporting,results{party:{votes,percentage}},leading{party,candidate,votes,percentage,marginPct}}],
sources{slnec,wikipedia}, comparison{agree,diffs[]}, notes[], history[]`
`lastUpdated` = when the *content* last changed (commits only happen on change).

## Self-sufficiency (v6.2)
Order of preference in the browser (`<script id="livejs">`):
1. `./data/live-results.json` written by the Actions workflow (SLNEC → Wikipedia → cached).
2. **Direct MediaWiki fallback in the browser**: if that file is missing, `cached_fallback`, or older than 2 h, the page calls the MediaWiki API itself
   (CORS-enabled, `origin=*`) and parses it with the *same* module the pipeline uses (`scripts/sources/wikipedia-parse.mjs` + `scripts/lib/normalize.mjs`).
   Limited to once per 10 min (manual **Sync Now**: once per 60 s). Page title/URL come from `config/sources.json` (served from the same site).
3. `localStorage` cache (`slx-live`) when everything else fails.
So with **no workflow at all** the dashboard still pulls Wikipedia results live. SLNEC can only be read by the server job (browsers are blocked by CORS / the bot check).

District level: the payload now has `districts[22]` (names identical to the dashboard's `DR`), and the `LIVE` election gets `drows`, so Madaxweyne /
Ururada show **both** Gobollada and Degmooyinka. Districts with zero votes (Las Anod, Taleh, Badhan, Dhahar in 2024) are marked `reporting:false` and left empty.

## Honest limits
* SLNEC parsing is untested against a real results table (none published as HTML when this was written). It supports region tables, district tables and inline Chart.js data.
* Wikipedia is a secondary source: shown as `Wikipedia · secondary / Lama xaqiijin` until SLNEC data cross-checks it.
* Pages must be served over http(s) (GitHub Pages is fine); opening `index.html` from `file://` blocks the module import used by the browser fallback.

## District geometry (22 polygons)
`index.html` now carries polygons for **all 22 districts**. The four that were missing (Baligubadle, Salahlay, Garadag, Dhahar) were taken from the
Wikimedia SVG `data/districts-2024-wikimedia.svg` ("2024 Somaliland presidential election – Results by district"), mapped to the dashboard's coordinate system
(affine fit on the 18 districts both maps share, IoU-refined) and **carved out of the neighbouring polygons** (Hargeisa, El Afweyn, Erigavo, Badhan, Taleh, Hudun, Aynabo)
so nothing overlaps. Status `svg-wikimedia` = "derived from Wikipedia SVG; borders approximate", not official GIS. `data/districts-22.json` holds the resulting `{d, c}` per district.
