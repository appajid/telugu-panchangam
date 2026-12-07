# Personalized Muhurtams — profile v2

The menu follows Festivals. Searches default to the next 90 civil dates, with editable ranges of 1–366 days inside 2010–2110. Activity and birth locations/time zones are separate. Marriage requires both partners; other activities require a principal participant and allow additional people, up to six. Every participant contributes to personal time-selection checks. For child ceremonies, enter the child first and add parents as needed.

Birth dates 1900–2110 are supported. Birth time is converted with the stated IANA/fixed-offset zone; nonexistent/repeated DST times are rejected rather than guessed. Moon positions are geocentric Lahiri. Birthplace coordinates determine the birth ascendant. Unknown birth times are not substituted.

## Ten activities

Each has its own explicit `MUHURTA_RULES` profile, not an alias of the general activity:

| Activity | Additional declared screen |
| --- | --- |
| Grihapravesh | Eight specified stars, selected lunar months, Wednesday–Saturday; selected event Lagnas; fourth-house check |
| Marriage | Eleven stars with pada exclusions, preferred tithis/weekdays, solar-month/Chaturmas exclusions; seventh/eighth-house checks |
| Vehicle purchase | Moving/light/gentle star list; Sunday/Monday/Wednesday/Thursday/Friday; daytime |
| Property registration | Transaction-specific star list; Thursday/Friday; Nanda/Purna tithi list; fixed Lagnas; daytime |
| Business opening | Opening-specific star/tithi lists; Monday/Wednesday/Thursday/Friday; daytime |
| Namakarana | Gentle/fixed/swift/moving stars; non-Rikta/non-Parva subset; daytime |
| Annaprashana | Gentle/fixed/swift/moving stars; selected tithis; waxing fortnight; daytime; selected Lagnas and tenth-house/Moon checks |
| Aksharabhyasam | Study-initiation star list; selected tithis; waxing fortnight; daytime |
| Upanayanam | Specified stars/tithis/months; waxing fortnight; traditional sidereal Uttarayana; daytime |
| Other activity | Declared general weekday/tithi screen without a purpose-specific star/month list |

The exact zero-based star/month/sign indices and one-based tithis are inspectable in `src/engine/muhurta-activities.ts` and displayed by name in Checks and limits. These are conservative application profiles informed by the sources below. Regional traditions differ. Age, 11th/12th/21st-day naming customs, child sex-specific ritual month choices, Upanayanam's age/tradition rules and similar ceremony-specific eligibility are **not** automatically determined. The UI states that these require review. Annaprashana here means ceremony election; it is not infant feeding or medical guidance.

## Birth D1/Rashi and D9/Navamsa

For every person, Swiss Ephemeris computes the sidereal ascendant at the exact birth instant and coordinates. D1 uses whole-sign houses. D9 uses `floor(normalized sidereal longitude × 9 / 30) mod 12`, separately for the Lagna and every body; D9 houses are counted from D9 Lagna. The UI shows Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, mean Rahu and opposite Ketu, full sidereal longitudes, D1 signs/houses and D9 signs/houses.

Kuja raw placement is checked independently from birth Lagna, Moon and Venus using houses 1, 2, 4, 7, 8, 12. This intentionally reports the placement pattern before cancellation/exception interpretation. It is not a final Manglik compatibility verdict.

## Both-person review

For Marriage, the first two people receive a separate birth-chart review of:

- Nadi groups and same-Nadi pattern.
- Gana categories (shown, without inventing a compatibility score).
- Rajju groups and same-Rajju pattern.
- Bhakoot inclusive Moon-sign distances, flagging 2/12, 5/9 and 6/8 relationships.
- Vedha pairs, including the declared Shiro group convention.
- Bidirectional Tara counts.
- Both people's raw Kuja placement patterns.

No 36-point Ashtakuta total, genetic/health conclusion, relationship-success probability or final match approval is generated. Yoni/Varna/Vashya/Graha-Maitri scoring, cancellation rules and regional matching exceptions still require a complete specialist review. Birth-pair findings do not change by selecting another event date. They are shown independently from event time qualification; a flagged birth pattern is not silently 'fixed' by a different muhurta.

## Panchang window and start window are different

The requested minimum ceremony duration (15–240 minutes, default 30) must fit inside a continuous Panchang window. A shorter **start window** is then found within it. Every start time in that start window leaves the requested duration available before the Panchang window ends. The Lagna/Navamsa checks apply to the initiation time, not to keeping one Navamsa unchanged throughout an entire ceremony. Results label both ranges separately and always show seconds.

The base Panchang screen requires inclusive Tarabalam 2,4,6,8,9 and Chandrabalam 1,3,6,7,10,11 for everyone. Paksha/remedial exceptions are not automatically applied. It removes configured bad yogas/karanas, Rahukalam, Yamagandam, Gulika, Durmuhurta, Varjyam, Adhika/Kshaya months, local visible-eclipse dates and six-hour margins around solar ingress. The conservative angular combustion limits remain Jupiter >11° and Venus >10°, including Venus retrograde. This is not local heliacal visibility or Balya/Vriddha calculation.

## Chart checks at event start

Qualified starts use the following declared whole-sign screening profile:

- Event D1 Lagna is not eighth/twelfth from any participant's birth D1 Lagna.
- Event D9 Lagna is not eighth/twelfth from any participant's birth D9 Lagna.
- Activity-specific allowed Lagna list when configured. Marriage excludes Mesha, but does **not** turn Drik's Gemini/Virgo/Libra preference into a universal mandatory list.
- Event Navamsa Lagna avoids Sun/Mars/Saturn-ruled signs; Moon/Mercury/Jupiter/Venus-ruled signs are admitted in this profile.
- Eighth house clear; Marriage also checks the seventh. The documented **Jupiter-alone** exception is allowed in Marriage's seventh/eighth and is named beside the relevant check. Other traditions' exceptions are not added automatically.
- Moon outside event houses 6,8,12; Annaprashana also excludes Moon in the first and requires the tenth clear.
- Sun/Mars/Saturn/Rahu/Ketu absent from event Lagna.
- Marriage: Venus outside the sixth. Grihapravesh: fourth clear.
- Panchaka Rahita: the sum of full lunar tithi ordinal, star ordinal, sunrise weekday ordinal and Lagna ordinal modulo 9 must be 0,3,5,7.

Sun/Jupiter transit counts from each person's birth Moon sign are also displayed for Suryabalam/Gurubalam review. They are not blindly imposed on both people as identical bride/groom requirements: role-dependent traditional interpretation is explicitly a review item. We do not infer anyone's sex or marriage role from their name.

The start-window solver splits at every D1/D9 Lagna change and planetary D1/D9 sign change, including station reversals within a planet sampling bracket. It bisects boundaries below 0.05 seconds and trims reported intervals inward with whole-second safety guards. The displayed chart is explicitly timestamped at the interval midpoint; categorical checks are tested at both accepted endpoints. Astronomical precision does not certify the religious rule choices or the accuracy of the entered birth time. Start searches require activity latitude strictly below 66° in magnitude; unsupported locations produce an error rather than a substituted house system.

## Strict output and optional review output

By default, only Panchang windows containing a chart-qualified start interval are returned. With **Include windows needing chart review**, otherwise matching Panchang windows may also be shown. They carry **Needs chart review / No qualified start window**, a midpoint chart and the failed checks. They are never labeled as qualified starts. No result under the strict profile is a valid outcome; it must not be bypassed by inventing a success score.

An after-midnight result stores its civil date and originating sunrise/Panchang date separately. View Panchangam opens the latter. Current-day searches start no earlier than the current instant; historical searches remain possible. The selected civil end date is respected even when a sunrise day continues into the following civil date.

## Privacy

Names, dates, birth times/locations and charts remain in component/worker request memory. They are not sent to a calculation server or saved to localStorage. Returned chart data is held in memory with the search results. Clear birth details removes the form/results; leaving the section discards them. No birth-profile cache is maintained. Ordinary hosting receives only public asset requests. The static privacy page reflects this behavior.

## Sources and validation

Traditional screens were reviewed against:

- [MyPanchang wedding guide](https://www.mypanchang.com/newsite/wedding-muhurtha-guide.php): local Lagna pieces, strength checks, Panchaka and Jupiter exception.
- [MyPanchang interpretation guide](https://www.mypanchang.com/newsite/interpret.php): house cleanliness, personal strength and traditional muhurta rules.
- [Drik marriage method](https://www.drikpanchang.com/shubh-dates/info/choosing-auspicious-marriage-date.html?lang=en) and [marriage stars](https://www.drikpanchang.com/panchang/nakshatra/auspicious-marriage-nakshatra.html).
- [Drik Grihapravesh stars](https://www.drikpanchang.com/panchang/nakshatra/auspicious-grihapravesh-nakshatra.html), [vehicle purchase](https://www.drikpanchang.com/shubh-dates/vehicle-buying-auspicious-dates-with-muhurat.html), [property registration](https://www.drikpanchang.com/shubh-dates/property-registration-auspicious-dates.html).
- [Drik Kuja calculator methodology](https://www.drikpanchang.com/jyotisha/mangal-dosha/mangal-dosha-calculator.html?lang=en) and [Ashtakuta scope](https://www.drikpanchang.com/jyotisha/horoscope-match/horoscope-match.html).
- Uttarakhand Open University course materials: [BAJY-202](https://uou.ac.in/sites/default/files/slm/BAJY-202.pdf), [BAJY(N)-121](https://www.uou.ac.in/sites/default/files/slm/BAJY%28N%29-121.pdf), [DPJ-104](https://uou.ac.in/sites/default/files/slm/DPJ-104.pdf), and [DVK-101](https://www.uou.ac.in/sites/default/files/slm/DVK-101.pdf) for ritual/activity distinctions.
- [Chilakamarthi almanac](https://chilakamarthi.com/files/documents/2015-CHILAKAMARTHI-ENGLISH-PANCHANGAM.pdf) for Southern matching categories; [comparative Panchanga review](https://www.ghvisweswara.com/wp-content/uploads/2021/11/Comparison_of_Panchangas.pdf) for differences in matching conventions.

`npm run verify:horoscope` compiles a separate native-C Swiss Ephemeris program and compares Lahiri ascendants, Moon and Mars at four date/location combinations with the WebAssembly engine. The report is `horoscope-native-validation.json`. Automated tests cover all 108 Navamsa divisions, whole-sign counting, node opposition, birthplace effects, chart interval endpoints, raw matching patterns, Jupiter exception, the seven distinct new profiles, privacy-related input behavior and all supported-language labels. These are calculation/software checks, not an independent religious certification.

## v2 browser checks

The 10 activity choices and their daytime controls were verified. A synthetic two-person Marriage request displayed both D1/D9 birth charts and raw pair factors; the strict search returned zero qualified starts for that example. Enabling review output displayed the Panchang windows with No qualified start window and explicit review flags. A separate strict general-activity search returned three qualified Panchang windows over the default 90 days, including two short D1/D9-qualified start ranges inside its first window. The expanded interval showed its midpoint chart, all passing checks and both Sun/Jupiter counts. English and Telugu rendering, Clear birth details and no-console-error checks passed. No real personal data was used.


## Matching and ceremony-age extension

See [ASHTAKUTA.md](ASHTAKUTA.md) for the named eight-factor /36 reference-table profile, raw-score cancellation annotations, separate southern/Kuja checks and selectable regional/age filters. This extension supersedes earlier statements that Ashtakuta scores or age checks are unavailable. It does not claim consensus across traditional editions.
