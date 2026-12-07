# Validation record

Current implementation: reference-inspired Telugu Panchangam with separate Gregorian, Telugu, and Vedic calendar options; regular Western digits only.

## Automated checks

- **25 automated tests passed** across three suites after the final calculation changes.
- Samples on the 15th of every calendar month from 2010 through 2110: 1,212 days. Checks all angular anga ranges, transition roots one second before/after the boundary, lunar-month duration/containment, and daylight subdivision. Sampling is not exhaustive comparison of all dates.
- Inclusive date endpoints, invalid-date rejection, New York DST, polar no-sunrise conditions, and rejection of Swiss-to-Moshier fallback.
- Ugadi year transitions in 2024/2025, plus the within-day Chaitra Masam/year transition and skipped sunrise Pratipada on March 19, 2026.
- Adhika and nija Shravana Masam 2023; consecutive new moons across the 360-degree wrap.
- User's December 6, 2026 Hyderabad example: tithi `2:22a+1`, Swati `1:38p`, Varjyam `7:44p–9:29p`.
- Full-nakshatra Varjyam scaling and both Telugu Mula windows.
- Native C reference longitudes/sunrise at 2010-01-01, 2026-01-01, and 2110-01-01. Independent clang compilation of the archived Swiss Ephemeris C source matched the recorded fixtures. This checks the port/integration, not an independent astronomical model.
- Six selected 2026 festival dates: Ugadi, Sri Rama Navami, Vinayaka Chavithi, Deepavali, Maha Shivaratri, and Makara Sankranti.
- Civil 2026 has 24 unique Ekadashi entries in the implemented profile, including the adhika-month Padmini and Parama names. A civil year's count is distinct from the count in a 13-lunation lunar year.
- Complete eight-slot daytime/nighttime Choghadiya coverage; nakshatra pada and illumination bounds; Brahma/Abhijit bounds; Makara ingress root; Amrita/Varjyam and Panchangam-day Moon-event containment.
- TypeScript and Vite production build passed. npm audit reported zero vulnerabilities at the prior final dependency audit; no new dependencies were introduced for this adaptation.

## Actual browser observations

The environment refuses direct Playwright Chromium launch at the macOS Mach-port permission boundary, before opening a page. The delivered Playwright suite is updated for the new experience but is **not claimed to have passed here**. Actual UI checks use CUA:

- Reference-inspired overview, navigation, monthly cells, daily five angas, grouped timings, festival view, and Vedic sections render without browser console errors.
- Gregorian monthly view shows exact overlapping Telugu month start/end dates/times. Telugu view shows Amanta month and lunar-date presentation. Vedic view shows the hierarchy, Sankalpa context, and traditional units.
- Regular digits only: no Telugu numeral characters were found in the rendered body.
- Festival view reported 51 festival entries and 24 Ekadashis for Hyderabad in 2026; search for Ugadi returned March 19.
- Phone viewport showed equal document/client widths of 375px. The weekday-row calendar scrolls internally, without whole-page horizontal overflow.
- Daily Vedic units and eight Choghadiya slots were verified in the browser; December 6 daylight was 27 ghatis 50 vighatis and the following night 32 ghatis 11 vighatis, reflecting the sunrise-to-next-sunrise duration.
- Earlier production builds were verified through an offline reload and calculation of a previously unrequested 2050 date. The final adaptation's offline/year-festival verification is recorded in the final check note below.

## Reference and cultural boundaries

Public reference structure and interactions are documented in [the study](docs/REFERENCE-STUDY.md). The site defaults to North Indian month naming at New Delhi; our calendar remains Telugu Amanta at every location. Date differences are not silently overridden to imitate the reference.

General festival tithi-coverage rules have selected fixture checks. Full Gaudiya Mahadwadashi, Holika/Bhadra, and other exceptional regional rules are not claimed as complete. Kalpa/Manvantara/Yuga labels are traditional context, not Swiss Ephemeris output. Specialist review and broader independent Panchangam comparisons remain necessary for an authoritative release.

## Native checks

Android/iOS projects and Tauri config/icons exist. Tauri `cargo check` passed on macOS. Android Gradle sync could not write to the sandboxed home Gradle directory, and Capacitor global preferences were denied; no signed mobile build or device-validation pass is claimed. The web assets are copied into both native projects at delivery.

## Sources

- [Swiss Ephemeris programmer documentation](https://www.astro.com/swisseph-download/doc/swephprg.pdf)
- [Pinned wrapper/C source](https://github.com/kuntayerkus/swisseph-wasm/tree/4c4b0f48b15d1795b44ed068e8532fd20d1e145c)
- [TTD Ugadi, 19 March 2026](https://news.tirumala.org/ugadi-asthanam-held-in-tirumala-temple/)
- [Public calendar example](https://panchang.io/calendar?lang=te)
- [TTD Sankalpa reference](https://ebooks.tirumala.org/downloads/sakaladevatha_poojavidhanam.pdf)
- [Bhagavad Gita 8.17, IIT Kanpur](https://heritage.iitk.ac.in/SBG/8.17?script=ro)

## Final adaptation check

The final production app was reloaded with the tab network disabled, then navigated to a previously unrequested date in 2050. The yearly festival page calculated **51 festival entries and 25 Ekadashis for civil 2050**, with no error card or console errors. Network emulation was restored. Searchable location selection was tested with New York and restored to Hyderabad. The December 6 month cell displayed `2:22a+1`, `1:38p`, and `7:44p–9:29p`. Both light and dark mode switches worked; the light background was rgb(245,244,241), and rendered-body inspection found no Telugu numerals. Temporary viewport overrides were cleared and the preview was left on the Gregorian December 2026 calendar.

Calendar mode is included in monthly hash links so a shared Gregorian/Telugu/Vedic link retains its chosen system. ICS serialization has a dedicated test for all-day boundaries, escaping, and 75-octet UTF-8 line folding. The final suite total is 25 passing tests.

## Printable calendar

A dedicated paper-only semantic table was added for all three calendar modes. Browser print-media emulation verified a white paper background, hidden application navigation, all 31 December dates, seven weekday headers, and no horizontally clipped date cells. Telugu mode printed the 29 sunrise-based dates of Kartika Masam; Vedic mode retained the Kalpa/Manvantara/Kali-year/Ayana/Ritu header. The print layout includes local month boundaries, daily timing details, festival labels and a notation legend. Print-media emulation was cleared after inspection. No physical print job was submitted.

Paper-size settings: 27 automated tests pass, including fit bounds for all seven paper sizes in both orientations. Browser print-media verification on December 2026 confirmed named A4 landscape and A5 portrait pages, all 31 dates, and zero horizontally clipped cells. Physical printer output and OS PDF dialogs were not submitted.

Localization: essential catalog coverage, all 60 Samvatsaras, 27 Nakshatras, 30 Tithi names, full Masam names, English fallback coverage of interface literals and festival descriptions, regular-digit retention, language-store updates, Punjabi/Odia month fallback and translated print sizing are covered by automated tests. Browser checks confirmed all 11 language choices, persisted English after reload, Hindi labels and bold calendar dates (weight 700). Dedicated Punjabi/Odia names avoid reduced-ICU browser fallbacks. Regional explanatory prose falls back to English and transliterations await native-speaker editorial review.

## Release preparation update · 7 December 2026

The current total is **41 passing tests**, superseding earlier totals above. Native C verification passes. An exhaustive numerical sweep now covers **all 36,889 dates from 2010-01-01 to 2110-12-31 at Hyderabad**, including angular roots around every transition. It found a final Nakshatra interval being skipped when a boundary fell less than 0.2 seconds before next sunrise on 2049-12-24. The solver now samples beyond boundaries without moving interval starts; the full sweep passed after the fix. Machine-readable results: [century-validation.json](docs/century-validation.json).

Added tests cover Durmuhurta, Tuesday night/Saturday merging, daily UI wiring, the independent NASA 2024 eclipse maximum, local visibility/contact flags, eclipse range endpoints and Bhadra subtraction. Actual Chromium PDF generation produced one page with correct dimensions for all seven paper sizes in portrait and landscape. No physical printer job was submitted. Updated native build evidence and remaining limitations are in [release status](docs/RELEASE-STATUS.md).

Print range update: 45 tests pass after adding range validation/grouping and banner space reservation. A real two-month December 2026–January 2027 export produced two A4 portrait PDF pages with the correct 594.96 × 841.92 pt MediaBoxes. Both pages repeated the overall month/year range and individual date span. Banner width equaled the printable page width (733.21875 px) and preserved the original 2170:725 aspect ratio. Portrait is now the default. The generated macOS bundle was launched through native UI automation and showed local calculations, supplied artwork, 100 Years branding and owner credits.

Final centered print verification: portrait is the default. On A4 portrait, the banner has 0 px inset on each side within the printable area, while the scaled calendar has matching 29.328125 px left/right insets. The fit routine now verifies actual post-zoom heights to account for browser rounding. All 14 paper/orientation combinations produced one-page monthly PDFs after this adjustment. A two-civil-month Telugu export grouped 62 dates into three Amanta pages (Kartika Masam, Margashira Masam, Pushya Masam), and produced exactly three PDF pages.

Localization completion update: 48 automated tests pass. The nine regional catalogs each contain 167 explanatory entries and all 47 festival-rule descriptions, plus localized print errors and secondary controls. Coverage tests distinguish native translations from English fallback, check scripts and regular digits, preserve Swiss Ephemeris version, pressure/temperature and print-limit constants, and leave engine identities unchanged. Festival prose is keyed to explicit source rules rather than JSON insertion order. Native-speaker editorial review remains pending. The standalone static privacy policy is English; scientific identifiers, proper names and the owner-supplied raster banner remain as supplied. Machine-readable results: docs/localization-coverage.json.

## Published-tool comparison refinements (7 December 2026)
57 automated tests pass, including 36 published boundary comparisons and 404 seasonal dates for the alternate sunrise profile across 2010–2110. See `docs/COMPARISON-REVIEW.md` for sources, tolerances, implementation decisions and browser checks. The prior exhaustive sweep applies to the default profile only.

## Muhurtams (7 December 2026)
67 tests pass, including 10 personalized-search tests for birth dates before 2010, DST rejection, strength counting, multiple-person screening, continuous interval exclusions, activity profiles, Adhika months, eclipse dates, overnight sunrise-date identity, date clipping, and translations. Browser checks include synthetic one-person and two-person searches, Telugu/English, offline reload/search and Clear birth details.

## Horoscope/activity v2
79 tests pass. Added all-108-division Navamsa boundaries, birthplace-dependent ascendants, mean-node opposition, raw matching categories, accepted start interval endpoints, Jupiter-alone exception, strict/review output labeling and seven distinct additional activity profiles. Independent native-C checks compare ascendants, Moon/Mars and independently derived Navamsa ascendants at four date/location pairs. Browser checks are recorded in `docs/MUHURTAMS.md`.
