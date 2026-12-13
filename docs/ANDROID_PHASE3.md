# Android Phase 3 — Signed production APK and GitHub Releases

Phase 3 adds a production build workflow. It does not publish a release until a version tag is pushed (for example `v6.1.1`) or the workflow is manually started with a valid version.

## What the workflow does

1. Runs the existing project tests.
2. Stages the current web dashboard and generates/syncs the Capacitor Android project.
3. Loads the Android signing keystore from GitHub Actions secrets (never from the repository).
4. Builds `assembleRelease` with the production signing key.
5. Publishes `SomalilandElections-vVERSION.apk` and its SHA-256 checksum to GitHub Releases.

The Android application ID remains `so.somalilandelections.app`. Keep using the exact same signing keystore for every future update. A different signing key will prevent Android from installing an update over the existing app.

## Required GitHub Actions secrets

Open the repository:

**Settings → Secrets and variables → Actions → New repository secret**

Create these four secrets:

| Secret name | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Base64 text of the release `.jks` keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Alias used when creating the key |
| `ANDROID_KEY_PASSWORD` | Key password |

### Create the signing key

Create the keystore once in a trusted environment with Java `keytool`:

```bash
keytool -genkeypair -v \
  -keystore somaliland-elections-release.jks \
  -alias somaliland-elections \
  -keyalg RSA -keysize 2048 -validity 10000
```

Convert it to one-line Base64 text for the `ANDROID_KEYSTORE_BASE64` secret:

```bash
base64 -w 0 somaliland-elections-release.jks
```

On systems where `base64 -w 0` is unavailable, use the platform's Base64 encoder and remove line breaks before saving the secret.

**Security rules**
- Never commit the `.jks` file, passwords, or Base64 keystore text to GitHub source code, issues, or chat.
- Keep an encrypted backup of the original keystore and its passwords in a safe place outside GitHub.
- Do not regenerate or replace this key after publishing the first production APK.
- If the key is lost, future updates signed with a replacement key cannot update installations signed with the original key.

## Publish a release

After the four secrets have been added and Phase 2 is merged into `main`:

- Create and push a version tag such as `v6.1.1` to the intended commit, or
- Open **Actions → Android production release → Run workflow** and enter `6.1.1`.

The workflow publishes the APK and checksum as GitHub Release assets. The workflow intentionally fails with a clear missing-secret error until all four signing secrets exist.

## Current limitation

This workflow definition does not itself create or store the private signing key. The repository owner must create the keystore once and add the four secrets. No production APK or Release should be considered available until a tagged build completes successfully.
