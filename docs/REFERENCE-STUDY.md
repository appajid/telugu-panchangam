# Public reference study and implementation map

Reference: https://panchang.io/ and its public navigation, inspected through the browser on 6 December 2026. This is a public UI observation study, not a source-code analysis. No brand assets, source bundles, or account data were copied.

The installed Craft Anything skill was read and its investigation brief/plan were initialized. The live clean-room connection did not expose browser observation tools even after enabling that toolset. This tool-availability unknown was recorded, settings were preserved, and actual page observations were made with the available CUA browser surface. These observations are not falsely labeled as Craft ledger evidence records.

## Observed public routes

| Route | Observed structure and behavior | Application adaptation |
|---|---|---|
| `/` | Top brand/navigation, language and account controls, appearance switch, date/location hero, moon phase/calendar card, four principal anga cards, sun/moon and auspicious/inauspicious sections, footer links. | Telugu today overview, independent moon graphic, all five angas, Telugu year/Saka/Amanta month, grouped timing cards, own fonts and charcoal/orange themes. |
| `/panchang` and dated detail links | Breadcrumbs, large date heading, Samvat/season metadata, regional calendar profile, previous/next day, five anga cards and transitions, nakshatra pada, sun/moon, auspicious times, day/night Choghadiya. | Deep-linkable daily view, true anga transitions, pada, local timings, Brahma/Abhijit/Amrita/Varjyam, Choghadiya, plus a separate Vedic hierarchy/Sankalpa/time-unit section. |
| `/calendar?lang=te` | Previous/next month, selected location, legends, weekday rows with week columns, compact tithi/nakshatra end times and Varjyam ranges, `a/p/+1` notation, festival labels, important-days/festivals sidebar. Mobile retains internal horizontal calendar scrolling. | Weekday rows and conventional-grid switch, every-day timing details, month/year navigation, computed important-day sidebar and festival labels; internal scrolling without whole-page overflow. Gregorian view additionally lists exact overlapping Telugu month boundaries. |
| `/festivals` | Year navigation, location, observance-tradition and Holika-convention selectors, counts, upcoming events, month groups, descriptions, named Ekadashis, expandable list and Parana times, regional-convention note. | Yearly search/filter view, Telugu/relevant regional festival catalogue, named Ekadashis, basic Smarta/Vaishnava rules, general Parana intervals, upcoming events, daily links, ICS export. Special Holika/Bhadra and full Gaudiya Mahadwadashi rule systems remain explicitly limited. |
| Location modal | Search, current-device-location button, popular cities. | Searchable Telugu/English preset cities, explicit user-triggered device geolocation, custom coordinates and IANA time zones; no server geocoding requirement. |
| `/login` | Redirected to `app.panchang.io/auth/login`, which returned an identity-lifecycle synchronization error. No account features were accessible. | No unverified cloud-account workflow was invented. Preferences remain local to the device. |
| Responsive header/footer | Mobile icon/menu navigation, dark neutral panels, thin outlines, rounded buttons/cards, orange/gold emphasis, grouped footer links. | Own top navigation, mobile icon navigation, keyboard labels, skip link, matching neutral/orange hierarchy and grouped local footer navigation. |

## User requirements that override the reference

- Separate Gregorian, Telugu, and Vedic presentation options, all backed by the same agreed Telugu Amanta/Drik/Lahiri astronomy.
- Regular Western digits **only**; the earlier dual-digit request is superseded.
- Full Telugu month names ending in `మాసం`, e.g. `కార్తీక మాసం / Kartika Masam`.
- Supplied Ramabhadra Plus regular/bold and Inter, locally bundled.
- Telugu year cycle, Telugu lunisolar Saka year, and 2010–2110 inclusive.
- Light and dark modes with dark grey, black, and orange; offline local calculation; AGPL source availability; native-project shells.
- Vedic hierarchy and traditional units: Samvatsara, Ayana, Ritu, Masam, Paksha, five angas, Kalpa/Manvantara/Yuga context, Kali year, ghati/vighati/muhurta, and a Sankalpa calendar summary.

## Cultural and calculation distinctions

The reference defaults to North Indian month naming at its New Delhi location. Our engine remains Telugu Amanta even outside India. We adapt navigation and presentation, not its regional month-selection logic. Times are always recalculated for the selected location.

The Vedic panel distinguishes nirayana Ayana, lunar-month Ritu, and tropical Drik Ritu. Kalpa/Manvantara/Yuga labels are traditional cosmological context, not outputs derived from Swiss Ephemeris. The Sankalpa summary deliberately does not assign an Indian sacred geography to an overseas location or invent the user's gotra or ritual purpose.

Festival dates use documented tithi-coverage anchors. The general-rule catalogue is not represented as a complete regional observance authority. Specific Holika/Bhadra, Mahadwadashi, and other exceptional tradition rules require further specialist validation; unavailable choices are not exposed as if fully supported.

## Supporting method sources

- [Nakshatra Thyajyam table](https://www.drikpanchang.com/tutorials/panchang-utilities/nakshatra-thyajyam.html): elapsed-ghati offsets; ordinal ghati labels interpreted as elapsed starting offsets.
- [Amrita Kalam method](https://panchangam.astrochaganti.com/docs/computations/panchangam.amrita-kalam): four-sixtieths of full nakshatra duration at the configured offset.
- [TTD Sankalpa reference](https://ebooks.tirumala.org/downloads/sakaladevatha_poojavidhanam.pdf).
- [Bhagavad Gita 8.17, IIT Kanpur](https://heritage.iitk.ac.in/SBG/8.17?script=ro): traditional Brahma-day/Yuga hierarchy.

## Verification

The expanded calculation/export suite currently passes 25 tests. It includes all earlier native-WASM integration checks and monthly range samples, plus the user's December 6 timing example, full-nakshatra Varjyam scaling, six selected 2026 festival dates, named adhika-month Ekadashis, complete day/night Choghadiya coverage, nakshatra pada/illumination, muhurta bounds, Makara ingress, and UTF-8 ICS serialization. Browser verification is performed through CUA because direct Playwright Chromium launch is restricted by this execution environment.
