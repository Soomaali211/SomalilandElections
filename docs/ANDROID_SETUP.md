# Android app foundation

This repository remains a web-first project. The existing root `index.html`, live-data
pipeline, map, dashboard, configuration, and data files remain the source of truth.
The Android app is a Capacitor wrapper around those same web assets; the dashboard is
not being rewritten.

## Stable Android identity

- App name: `Somaliland Elections`
- Application ID: `so.somalilandelections.app`
- Web asset directory: `www/` (generated; do not edit by hand)

The application ID must remain unchanged for future APK updates. Changing it creates
a different Android app rather than an update.

## Prepare the web assets

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm run prepare:web
```

The preparation script copies only browser-runtime files into `www/`:
- the existing root `index.html`
- `data/` and `config/`
- browser-safe parser modules and their helper modules

It deliberately does not copy the Node-only election scraping/update pipeline into
the mobile bundle. The existing root files and GitHub Pages publishing layout remain
untouched. The live dashboard can continue using the same relative URLs and modules.

## Add / synchronize Android

```bash
npm run android:add
# Later, after the native Android project exists:
npm run cap:sync
npm run android:open
```

The Android native project is introduced in Phase 2. Do not create a second app ID
or replace the existing dashboard when generating it.

## Release and signing policy

Phase 1 does not create or publish an APK. Phase 2 will add the native Android project
and verify a debug build. A later release phase will configure signed release builds
through GitHub Actions.

Signing keystores and passwords must be stored only in GitHub Actions Secrets (or
another secure secret store). Never commit a keystore, passwords, tokens, or
`keystore.properties`. Keep the same signing key for every update distributed
under this application ID.

## Web and Android delivery

The existing web deployment remains independent. Android packaging must not change
the GitHub Pages root or the current live-results workflow.
