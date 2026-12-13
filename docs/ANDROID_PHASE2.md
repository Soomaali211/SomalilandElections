# Android Phase 2 — Debug APK

This phase adds a cloud build for a test-only Android APK. The existing web dashboard remains the source application.

## Build sequence

1. Install dependencies with Node.js 22.
2. Run the existing `npm test` suite.
3. Stage the browser runtime into generated `www/` assets.
4. Generate the Capacitor Android project in the GitHub Actions runner.
5. Sync the staged web assets into Android.
6. Build `app-debug.apk` and upload it as a 14-day GitHub Actions artifact.

## Important

- The native Android project is generated in CI and is not committed to the repository in this phase.
- The debug APK is for installation/testing only; it is not a signed production release.
- The existing root `index.html`, election data, map geometry, live-results updater, and web deployment layout are not rewritten.
- The browser runtime imports `scripts/lib/normalize.mjs`; the preparation script must copy it into `www/`.
- The workflow does not need a signing keystore or signing secrets.
