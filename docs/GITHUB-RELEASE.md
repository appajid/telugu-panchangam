# Public preview release 0.2.0

Repository: https://github.com/appajid/telugu-panchangam

Credits: Appaji Ambarisha Darbha · Rajesh Yukta.
Application code: AGPL-3.0-or-later. Owner-supplied fonts and branding retain their own rights; redistribution permission is recorded in public/licenses/OWNER-ASSETS.txt.

## Build

Use Node 24 and `npm ci`. Run `npm test`, `npm run audit:locales`, then `npm run build` for the root-hosted web application. `npm run release:cpanel` builds for `/panchangam/`; extract the ZIP contents into public_html/panchangam. HTTPS is recommended for offline/service-worker support. Never open index.html as a file.

Run `npm run mobile:sync` before native mobile builds. Android: JDK 21, Android SDK as specified in android/variables.gradle, then `cd android && ./gradlew assembleDebug bundleRelease`. The debug APK is for testing. The unsigned AAB needs the publisher's upload signing key before store submission. iOS requires Xcode, developer signing and device verification.

Desktop: install Rust and the Tauri platform prerequisites, then `npm run desktop:build`. Build Windows/Linux on the respective OS. This release includes a locally built unsigned macOS Apple Silicon application; it is not notarized or store-ready. Keep normal operating-system security protections enabled.

Web/native artifacts contain their corresponding AGPL source archive. Git tags provide the source for each public release. Build output, developer caches, private configuration, signing keys and generated personalized reports are excluded from version control.

## Scope

This is a public preview for calculation and layout review. Numerical checks do not replace independent Telugu Panchangam or ritual-specialist review. Matching scores use the explicitly documented composite edition; cancellation notes do not alter raw scores. Native device testing, signing, iOS/Windows/Linux binaries and native-speaker editorial review remain pending. Personalized birth details stay in browser memory unless the user explicitly exports a report.
