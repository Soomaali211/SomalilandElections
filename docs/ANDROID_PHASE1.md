# Phase 1 — Android preparation

## Included
- Capacitor 8 dependencies and project scripts.
- Stable app identity: `so.somalilandelections.app`.
- A generated `www/` staging directory that contains only browser-required assets.
- Documentation for preparing assets, preserving the web app, and protecting signing keys.
- Ignore rules for generated assets, Android build output, and signing material.

## Intentionally not included
- No changes to the existing `index.html` dashboard.
- No changes to live results, map geometry, source configuration, or data.
- No Android native project or APK yet; those belong to Phase 2.
- No GitHub Release or signing configuration yet.

## Verification required after checkout
```bash
npm install
npm test
npm run prepare:web
```

Then confirm that `www/index.html`, `www/data/live-results.json`,
`www/config/sources.json`, and the browser parser modules exist. Compare the root
`index.html` before and after preparation; it must remain unchanged.
