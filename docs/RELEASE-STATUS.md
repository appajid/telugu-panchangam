# Public preview 0.2.0 · 7 December 2026

Public source and release packages: https://github.com/appajid/telugu-panchangam

The current preview includes Telugu Amanta Drik/Lahiri calculations for 2010–2110, Gregorian/Telugu/Vedic views, daily/weekly/monthly Panchangam, eleven UI languages, festivals, location-based eclipses, multi-month calendar printing and personalized Muhurtams with D1/D9 charts, documented Ashtakuta scoring, cancellation notes, regional/age options and PDF export.

Credits: Appaji Ambarisha Darbha · Rajesh Yukta. AGPL-3.0-or-later application source; owner redistribution permission for supplied fonts and logos is recorded separately.

## Verification

102 automated tests pass, including report layouts and calculation boundaries. All nine additional regional catalogs pass coverage checks for 167 explanatory entries, 47 festival descriptions and 140 matching controls/explanations. Production TypeScript/Vite build passes. Earlier native Swiss comparisons and the full 36,889-day Hyderabad numerical sweep are documented in VALIDATION.md and the comparison reports; these are not complete independent observance certification.

A nine-page Telugu personalized report was generated and visually inspected in A4 portrait using two explicitly fictional birth records. Browser printing and physical devices still require broader testing.

## Distribution

See GITHUB-RELEASE.md for reproducible build and cPanel deployment instructions. Root and /panchangam/ web ZIPs are separate targets. Native packages are freshly rebuilt for each release; Android debug APKs are test builds, AABs are unsigned, and macOS Apple Silicon bundles are unsigned/not notarized. No production signing credentials are included. Windows/Linux CI build definitions are provided. iOS requires a normal Xcode build environment and developer signing; the local nested-sandbox restriction previously blocked compilation.

## Pending external review

Telugu Panchangam specialist review of rare observances and personalized rules; native-speaker review of translations; physical printing and Safari/Firefox PDF verification; native device testing; platform signing/notarization and store approval. The supplied regional UI translations do not change the fixed Telugu calendar calculation profile. Full Gaudiya Mahadwadashi and exceptional Holika rules are not claimed.
