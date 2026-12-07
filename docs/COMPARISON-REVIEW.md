# Published Panchangam comparison — 7 December 2026

Compared Hyderabad (IST) on 19 March 2026 (Ugadi and skipped Pratipada), 21 June 2026 (solstice), 20 July 2023 (Adhika Sravana and repeated Tritiya), and 7 December 2026.

Sources: Drik Panchang and Prokerala direct date-specific HTML. MyPanchang direct requests returned 403; its search-indexed December daily page and Hyderabad Ugadi page provided additional seconds-resolution readings. This is a sample comparison, not an exhaustive review of every function on these sites. Reference URLs, retrieval method, raw numeric readings, differences and tolerances are in `published-comparison.json`; reproducible input facts are in `tests/published-comparison.json`.

36 boundary comparisons passed the stated tolerances: 90 seconds for Drik, 75 for Prokerala and 60 for MyPanchang. Maximum observed absolute difference was 89 seconds. These tolerances are regression bounds against published observations, not claims of astronomical accuracy. The sites may share ephemeris sources, and their precise coordinates, rounding and subminute settings are not all disclosed.

## Decisions

- Preserve Swiss apparent geocentric lunar longitudes and Lahiri sidereal coordinates. No arbitrary time offsets or provider-specific corrections were introduced.
- Fix display truncation: minute displays now round to the nearest minute. The day suffix is computed from that same rounded instant, including midnight and DST transitions. Stored roots and festival decisions continue using unrounded times.
- Add optional seconds in Settings, with the preference retained after reload. The calculation-details panel always shows seconds for the first tithi, nakshatra, yoga and karana endings.
- Keep the existing observational upper-limb/refraction sunrise default. Add the explicit Swiss `HinduRising` alternative (Sun centre, no refraction, geocentric/no ecliptic latitude). Apply it to all solar rise/set calls, daytime/nighttime periods and festival anchors; moon-event conventions remain observational. Cache keys include the selected convention. The setting is visible in About, daily calculation details and printed calendars.
- Add skipped/repeated tithi notices based on actual consecutive local sunrises. A tithi wholly between sunrises is marked absent at sunrise; an initial tithi extending beyond the next sunrise is marked as spanning two sunrises. These are descriptive, not new festival-rule overrides.
- Add comparison links to the three providers. Hyderabad links prefill the checked city identifier and selected date. Other locations open the provider's selector rather than silently assuming Hyderabad. Users must confirm the reference site's location and settings.
- Translate all new control labels in all 11 supported languages, preserving Western digits and the supplied font scheme.

## Findings requiring care

Prokerala's December page gives Chaturdashi ending at 04:12 while Shakuni ends at 04:13, despite representing the same angular boundary. Its headings can also conflate Vikrama/Jovian year names with Telugu year names. Our Ugadi-based 60-year Telugu cycle and lunar Saka year remain unchanged. Provider festival labels are not automatically copied.

Sunrise-derived periods differ with the solar convention. For Hyderabad on 7 December, our observational profile is about 06:33:26–17:41:16, versus HinduRising about 06:37:13–17:37:29. This setting can also change a tithi's sunrise membership near a transition. Do not label a change of convention as increased precision.

Special Mahadvadashi/sampradaya rules, full muhurta suitability and birth-star matching are not newly certified or implemented by this review.

## Validation

Automated coverage includes 36 published boundary checks; rounding across midnight and the New York DST jump; alternate-profile cache isolation and unchanged moon events; Ugadi kshaya and Adhika Sravana vriddhi; four seasonal dates in every year 2010–2110 for the alternate profile; source-specific comparison links; and all new translations. Existing native-C Swiss fixtures and the full default-profile monthly invariant suite remain in place. The previous 36,889-date default-profile sweep does not certify the new alternate profile.

Browser checks: selected HinduRising + seconds persisted after reload; the December sunrise changed to 06:37:14 while moon events remained observational. English and Telugu calculation details rendered; Ugadi skipped-Pratipada and July repeated-Tritiya notices were verified. The default December A4 portrait PDF reported one page. No browser console errors were recorded. Browser testing used Chromium; Firefox needs separate verification.
