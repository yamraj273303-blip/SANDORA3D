# SANDORA 3D  -  Create • Fill • Reveal

Original coloured-sand puzzle for Android. Three.js game inside a Kotlin WebView shell. Package `com.sandora.threed`.

## How it plays
Each level shows a product (apple, robot, castle, dragon ...) as dark ghost cells, with its body already filled in.
Tap a jar: real grains are emitted, fall under gravity, are steered by the flow, bounce off the walls and deflector pins and
fill their target cell only when they arrive (`js/sim.js`). Pouring several jars at once is faster but spills more sand.
Run out of sand and you can refill with coins or a rewarded ad. Stars: 1 = finished, 2 = little spill, 3 = little spill and fast.

## Build (simple)
**GitHub (recommended):** push to GitHub, open *Actions > Android APK*, download artifact `SANDORA-3D-APKs`
(`SANDORA-3D-Debug.apk`, and `SANDORA-3D-Release.apk` once signing secrets exist).

**Release signing secrets** (Settings > Secrets > Actions): `KEYSTORE_BASE64` (base64 of your .jks), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.

**Local:** install JDK 17, Android SDK 34, Node 18+, Gradle 8.7 (or open in Android Studio).
```
npm install && npm run vendor    # copies Three.js into app assets (required once)
npm test                          # headless playthrough of all 100 levels
gradle :app:assembleDebug         # -> app/build/outputs/apk/debug/app-debug.apk
```
Release: `SANDORA_KEYSTORE_PATH=... SANDORA_KEYSTORE_PASSWORD=... SANDORA_KEY_ALIAS=... SANDORA_KEY_PASSWORD=... gradle :app:assembleRelease`

## Ads (AdMob)
`app/build.gradle.kts` holds separate ids per build type: **debug = Google test ids only, release = your production ids only**.
`AdsManager` also refuses to load ads if the ids do not match the build type. Banner: menu/level screens only. Interstitial: only after
"Next level" (every 3rd completion, 90s+ cap). Rewarded: reward only after the SDK reward callback. App Open: on return to foreground
(not cold start, 4h freshness, 4 min cap). Consent via Google UMP. Never click your own live ads - test with the debug APK.

## Layout
`app/src/main/assets/www/` game (js/art.js 100 artworks, levels.js, sim.js engine, render.js Three.js, main.js UI) |
`app/src/main/kotlin/` Android shell + ads | `tools/` icon + contact-sheet generators | `test/run.js` level verification.
