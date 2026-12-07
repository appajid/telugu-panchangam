# తెలుగు పంచాంగం

A Telugu-first, local-calculation Panchangam application: React + TypeScript + Vite, Swiss Ephemeris WebAssembly, Capacitor mobile projects, and a Tauri desktop shell. Application code is AGPL-3.0-or-later.

Public preview **0.2.0** · [Releases](https://github.com/appajid/telugu-panchangam/releases) · [Build and deployment](docs/GITHUB-RELEASE.md)

Credits: **Appaji Ambarisha Darbha · Rajesh Yukta**.

## Run

Node.js 24 is required. Installation prepares checksum-verified Swiss Ephemeris data locally.

```sh
npm ci
npm run dev
```

Production/offline preview:

```sh
npm run build
npm run preview
```

Open the printed localhost URL. A service worker precaches the production app, fonts, ephemeris, and source archive. Wait for the Telugu “ready for offline use” status before disconnecting. Development mode has no service worker. Hosting requires HTTPS (localhost is allowed), at the site root (or use `npm run release:cpanel` for `/panchangam/`); do not open index.html with file://.

## Views and calendar options

- Today overview, full daily Panchangam, monthly calendar, weekly comparison, and yearly festival browsing.
- **Gregorian:** civil month/day grid with exact overlapping Telugu month start/end dates and times.
- **Telugu:** Amanta lunar month, paksha/tithi dates, Telugu Samvatsara and lunisolar Saka year, with corresponding civil dates.
- **Vedic:** lunar calendar plus Kalpa/Manvantara/Yuga/Kali-year context, Ayana/Ritu/Masam/Paksha/five-anga hierarchy, Sankalpa date summary, and ghati/vighati/muhurta units.
- Printable monthly calendar in all three systems, using an A4 portrait paper layout. Click **ప్రింట్ / PDF** and choose a printer or Save as PDF in the browser. Navigation, dark backgrounds, and selection highlighting are excluded; the selected location, year, month ranges, daily timing details, and available festival labels are retained. Longer calendars can flow across pages with repeated weekday headers.
- Regular Western digits **only** in all views. Telugu numerals are not rendered.
- Full month labels ending in `మాసం`, e.g. `కార్తీక మాసం / Kartika Masam`, for all twelve Telugu months.
- Supplied Ramabhadra Plus regular/bold and Inter, bundled locally; charcoal/black/orange light and dark themes.
- Weekday-row calendar modeled on the public reference, an optional conventional grid, compact tithi/nakshatra end times and Varjyam on every date, and important-day/festival lists.
- Sunrise-based five angas with all transitions until the next sunrise, nakshatra pada, moon phase, lunar/solar season labels, and local sun/moon events.
- Rahu Kalam, Yamaganda, Gulika, Varjyam, Amrita Kalam, Brahma Muhurta, Abhijit (Wednesday excluded), and day/night Choghadiya.
- Searchable locations, user-triggered device geolocation, custom coordinates/IANA time zones, JSON export, festival ICS export, and date-preserving hash links.
- 1 January 2010 through 31 December 2110 inclusive. Calculations run in a Web Worker with local assets, without an account/server.

The public structure and appearance of panchang.io were studied through its home, daily, monthly, yearly-festival, location, and public account entry pages. Our fonts, additional calendar data, fixed Telugu calculation profile, and color preferences are preserved. See [reference study](docs/REFERENCE-STUDY.md).

## Calculation conventions

Swiss Ephemeris 2.10.03 with Lahiri/Chitrapaksha ayanamsa; apparent geocentric longitudes; Amanta month boundaries. Tithi/karana use lunar elongation, where the common ayanamsa cancels. Missing Swiss files are an error, not a silent Moshier fallback.

Sunrise: upper-limb apparent sunrise, standard refraction, 1013.25 hPa, 15°C, sea-level observer, no terrain horizon. Polar dates without the necessary sun events report unavailable results. The solver uses a 0.05-second bracket; this is a numerical tolerance, not a claim of physical/published-Panchangam accuracy. Future Delta-T and time-zone rules can be revised.

Daily labels use the anga at sunrise. On Ugadi 2026 at Tirupati, March 19 sunrise is still Amavasya; Chaitra Masam begins later that morning and Pratipada ends before the following sunrise. The within-day month/year transition is shown separately.

Varjyam and Amrita use the **full** nakshatra duration, scaled on a 60-ghati basis. Varjyam uses four-ghati windows, including the additional Telugu Mula window at elapsed ghati 20 and the standard window at 56. Full windows overlapping the sunrise day are retained, including a window already running at sunrise. `a/p/+1` notation is used for compact 12-hour times; the 24-hour preference is also supported.

The main sun/moon section uses sunrise-to-next-sunrise events. Civil-date moonrise/moonset remain available in an expandable section. Abhijit uses the middle fifteenth of daylight; Brahma uses the last-but-one fifteenth of the preceding night. Fixed ghati/vighati conversion is distinguished from these day/night-scaled muhurta intervals.

Vedic context distinguishes nirayana Ayana, lunar-month Ritu, and tropical Drik Ritu. Kali-year display follows the app's Ugadi-based year convention (`Telugu lunar year's Gregorian start year + 3101`). Traditional cosmological labels are not astronomical observations. The Sankalpa summary does not invent a user's gotra, ritual purpose, or Indian sacred geography for an overseas location.

## Festival scope

The rule catalogue includes Telugu and selected regional festivals, solar Sankranti-related dates, named Ekadashis including adhika-month names, basic Smarta/Vaishnava choices, and general Parana windows after Hari Vasara. Rules specify sunrise/midday/afternoon/pradosha/nishitha/arunodaya/moonrise coverage instead of using only a sunrise tithi label.

This is not a complete regional observance authority. Full Gaudiya Mahadwadashi, special Holika/Bhadra conventions, and other exceptional rules are not claimed to be fully implemented. Specialist review remains necessary before an authoritative public release. Durmuhurta (including the Tuesday night interval) and local solar/lunar eclipse circumstances are included. Holika entries show Bhadra-free Pradosha windows when available; exceptional Bhadra-puccha/Nishitha/eclipse cases are explicitly marked for review. Reference sign-in returned a service error; cloud accounts/authentication were not copied or invented. Local preferences persist on the device.

## Native projects

Generated Android/iOS projects share the web frontend and WASM engine:

```sh
npm run mobile:sync
npm run android
npm run ios
```

Android requires Android Studio/JDK/SDK. iOS requires macOS/Xcode and signing for devices. Choose the final application identifier before store release; the initial value is `org.telugupanchangam.app`.

Desktop:

```sh
npm run desktop:dev
npm run desktop:build
```

Tauri requires Rust and platform prerequisites. Build each target on its appropriate OS. macOS `cargo check` passed. Native device testing, signed installers, store submission, notifications/widgets, and OS-specific export integration are not complete.

## Verification

```sh
npm test
npm run verify:native
npx playwright install chromium
npm run build
npm run test:e2e
```

The engine and interface suites include expanded regression tests, including a sample from every month in 2010–2110, transition roots, date endpoints, DST, leap month, missing-data rejection, native C integration fixtures, the user's December 6 example, selected 2026 festivals, and new daily sections. `verify:native` independently compiles archived upstream C with clang; it needs clang and unzip. Browser tests cover the three modes, regular digits, details, festival/year search, themes/locations, and offline calculation; direct Chromium launch is blocked by this environment, so actual UI verification uses CUA. See [validation record](VALIDATION.md).

## Source and licensing

The About dialog links to downloadable source. Every build regenerates it, including this application, docs, native project source, dependency lockfile, and corresponding wrapper/C source archive under third_party. The pinned published WASM is used; a local emcc rebuild has not been performed. Preserve LICENSE, author notices, and complete corresponding source for any deployed version and modifications.

Supplied fonts retain their separate terms; the app's AGPL does not relicense them. The project owner confirmed redistribution permission for the supplied fonts and logos on 7 December 2026; see public/licenses/OWNER-ASSETS.txt.

Swiss Ephemeris © Astrodienst AG, Dieter Koch and Alois Treindl. Wrapper/data: @kuntay/swisseph and @kuntay/swisseph-data 0.2.2. Sun/Moon files cover 1800–2399. See public/licenses and third_party/README.txt.

Printing: the monthly Print / PDF button opens paper settings. A4 portrait is the default, with A3, A5, B5, Letter, Legal and Tabloid available in portrait or landscape. Automatic fitting measures the rendered calendar after fonts load and scales it to one page with 8 mm margins. Disable fitting to retain natural text size and allow pagination. Match the paper size in the browser print dialog; choose Save as PDF for a PDF copy.

Language support: choose a language in the header. Telugu is the default; Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and English are available. The choice is saved locally. Navigation, essential controls, weekdays, Gregorian month names and the five Angas are localized. Traditional Amanta month names (including the full Masam qualifier), Nakshatras and Samvatsaras are transliterated into the selected script. The astronomical model remains Telugu Amanta/Drik/Lahiri in every language. Regular digits 0–9 are retained. All nine regional explanatory catalogs now include 167 translated entries and all 47 festival-rule descriptions. Regional prose and Sanskrit transliterations still require native-speaker editorial review. International identifiers, supplied logo lettering and proper names are preserved. This does not implement each language region’s different calendar rules. Print/PDF content, Sankalpa copy and festival ICS titles follow the selected language. Festival search accepts the displayed language or the original Telugu. Additional scripts use installed Noto/system fonts; Ramabhadra Plus remains the Telugu font and Inter the Latin font.

Brand artwork: the project-owner supplied Calendar Logo.png is preserved in public/branding/calendar-logo.png and used for header branding, the browser/PWA icon, and Android, iOS and desktop icon assets. Website logo.png is preserved in public/branding/website-logo.png and displayed uncropped on the home page. Original artwork colors are retained in both themes. The maskable PWA icon has safe padding; the iOS store icon and maskable asset have opaque cream backgrounds.

Multi-month printing: choose Print / PDF, select Month range, and set From and To using month/year selectors (2010–2110). Up to 24 Gregorian months can be exported per PDF; split longer ranges. Gregorian pages use civil months. Telugu/Vedic pages group the dates within the selected range by Amanta month, so boundary lunar pages can be partial. Every page repeats the original full-width, proportionally scaled banner, the overall month/year range, its individual calendar title/date span and page numbering. The banner uses the selected paper’s full printable width; only the calendar content beneath it scales to the remaining height. A4 portrait is the default.

Calculation review: see `docs/COMPARISON-REVIEW.md` and run `npm run compare:published`. Settings now includes optional seconds and a sunrise convention; minute displays round consistently. Daily calculation details include reference links and skipped/repeated tithi notices.

Muhurtams: after Festivals, enter participant birth details and an activity location to search the next 90 days (editable). Grihapravesh and Marriage use separate declared screening profiles; Other activity uses general rules. Full scope, sources, privacy and remaining priest-review checks are documented in `docs/MUHURTAMS.md`.

Expanded Muhurtams now has 10 distinct activity profiles, local birth D1/D9 charts, raw two-person compatibility review and time-qualified Lagna/Navamsa start windows. Qualified starts and optional chart-review candidates are labeled separately. The matching extension adds all eight Ashtakuta scores /36, named cancellation annotations, southern matching checks, family-selected Simhastha/eldest-child overlays and ceremony-age filters. See `docs/ASHTAKUTA.md` for table versions, sources and remaining limitations. Run `npm run verify:horoscope` for independent native-C astronomical verification.

Muhurtams localization: all140 matching labels, categories and rule explanations now cover every supported Indian language. Numeric rule values retain Western digits. `npm run audit:locales` checks this scope as well as the existing explanatory/festival catalogs; native-speaker wording review remains pending.

Personalized Muhurtams Print/PDF: use the report button after searching. Defaults to A4 portrait, with the supplied banner, original birth records, South Indian D1/D9 charts, selected-role Ashtakuta scores, cancellation notes and every returned date/start interval. Other paper sizes are supported. See `docs/MUHURTAMS-PRINT.md`.
