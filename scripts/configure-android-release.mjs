import { appendFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const gradlePath = resolve('android/app/build.gradle');
const versionName = process.env.ANDROID_VERSION_NAME ?? '';
const versionCode = process.env.ANDROID_VERSION_CODE ?? '';
const required = [
  'ANDROID_KEYSTORE_PATH',
  'ANDROID_KEYSTORE_PASSWORD',
  'ANDROID_KEY_ALIAS',
  'ANDROID_KEY_PASSWORD'
];

for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing required environment variable: ${name}`);
}

if (!/^\\d+\\.\\d+\\.\\d+(?:[+-][0-9A-Za-z.-]+)?$/.test(versionName)) {
  throw new Error('ANDROID_VERSION_NAME must be a valid semantic version, such as 6.1.1');
}
if (!/^\\d+$/.test(versionCode) || Number(versionCode) < 1) {
  throw new Error('ANDROID_VERSION_CODE must be a positive integer');
}

const current = await readFile(gradlePath, 'utf8');
const marker = '// SOMALILAND_ELECTIONS_RELEASE_SIGNING';
if (current.includes(marker)) {
  throw new Error('Release signing configuration is already present; refusing to append it twice.');
}

const signingBlock = `

${marker}
android {
    defaultConfig {
        versionCode Integer.parseInt(System.getenv("ANDROID_VERSION_CODE"))
        versionName System.getenv("ANDROID_VERSION_NAME")
    }
    signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
`;

await appendFile(gradlePath, signingBlock, 'utf8');
console.log(`Configured signed Android release ${versionName} (versionCode ${versionCode}).`);
