# Matching and ceremony rules — 7 December 2026

## Scope and provenance

`tp-ashtakuta-uou-saravali-v1` computes all eight factors (maximum 36) from the calculated birth Moons. It is a **named reference-table edition**, not an assertion that all Telugu or other traditions agree. No score threshold certifies a marriage, health, fertility, longevity or relationship outcome. Pair matching remains separate from date-window screening.

Sources inspected directly:

- Uttarakhand Open University, [BAJY-302, Melapaka and Vivaha Muhurta](https://uou.ac.in/sites/default/files/slm/BAJY-302.pdf), printed pp24–33, 42–43 (PDF pages28–37,46–47): Varna, four-class Vashya, bidirectional Tara, Yoni classifications, Gana and cancellation rules.
- UOU [BAJY(N)-220](https://uou.ac.in/sites/default/files/slm/BAJY%28N%29-220.pdf), printed p131 (PDF page135): the explicit 7×7 natural Graha Maitri score table. Use the table, whose Moon–Mercury value is 1, rather than the inconsistent prose value of 2.
- Saravali/Maitreya [Yoni Koota documentation](https://saravali.github.io/astrology/koota_yoni.html): the published14×14 Yoni score matrix. Source website CC BY-SA4.0; the app independently encodes mathematical scoring data, not explanatory prose.
- B. V. Raman, [Muhurta, chapter on marriage](https://www.panchanga.lv/wp-content/uploads/2020/06/Muhurta_Raman.pdf), printed pp33–41 and75: Mahendra, Stree Deergha, Kuja exceptions, eldest-child/Jyeshtha restrictions; pp22–25 for ceremony-age examples. This accessible copy is a re-edited transcription, so compare against a family’s accepted printed edition before a final decision.
- UOU [BAJY(N)-121](https://www.uou.ac.in/sites/default/files/slm/BAJY%28N%29-121.pdf), Annaprashana section: alternative even/odd month traditions. These are selectable traditions, never inferred from a name or collected gender.

## Scoring choices

The UI exposes the groom/bride role order, both available orientations, all eight component scores, input categories/counts and total. Names never determine roles. The pair contains the first two participants; all entered participants still receive personal date-strength screening.

- Varna: sign-element category, water/fire/earth/air ordered 3/2/1/0; groom category at least bride category scores 1. No caste is collected or inferred.
- Vashya: **UOU four-class whole-sign edition**, not the five-class scheme with half-sign divisions. The UI states this. Human: Mithuna/Kanya/Tula; quadruped: Mesha/Vrishabha/Simha/Dhanu; water: Karkataka/Makara/Kumbha/Meena; insect: Vrischika. Printed matrix is used literally.
- Tara: each direction contributes 1.5 unless the inclusive count modulo nine is 3,5,7. Janma contributes in this scoring edition, although the separate stricter personal-election Tara filter excludes Janma.
- Yoni: Saravali/Maitreya published14×14 matrix; bride row, groom column. All seven mutually hostile animal pairs score0 in both directions. The two published directional differences (Horse–Deer and Buffalo–Lion) are retained and flagged for affected pairs. BAJY-302 printed p30 was inspected but **not used as the score matrix** because its cells contradict its own hostile-pair prose in places. This is a documented composite profile, not an exact reproduction of a whole university or Maitreya matching engine.
- Graha Maitri: explicit UOU220 natural-lord matrix, including half points; no temporary friendship inference.
- Gana: bride rows/groom columns Deva,Manushya,Rakshasa: `[[6,4,2],[5,6,1],[0,0,6]]`, following BAJY-302 printed p32 prose.
- Bhakoot: 2/12,5/9,6/8 score 0; other distances score 7.
- Nadi: identical group scores 0, different groups 8.

## Cancellations

Applicable rule explanations sit beside **unchanged raw points**. They are not automatically restored points, an adjusted total or an approval. Hiding the explanations changes presentation only.

UOU302 annotations cover lord-category Varna, friendly-Yoni Vashya, sign/D9 lord Tara, clear Bhakoot/Vashya Yoni, clear Bhakoot Graha Maitri, same-sign/different-star or clear Bhakoot Gana, sign/D9 lord Bhakoot, and same-sign/different-star or same-star/different-sign Nadi exceptions. Lord friendship means score ≥4 in the natural-lord table, including same lord and friend–neutral. No circular chain of cancellations is used: all conditions inspect raw factors only.

Raman Kuja review retains the existing raw six-house Lagna/Moon/Venus placements and annotates the documented house/sign exceptions, Simha/Kumbha, same-sign Guru/Chandra conjunction and Guru/Shukra in natal Lagna. Both-chart balancing is identified separately for review, without erasing either chart’s raw pattern. A same-sign conjunction here has no additional degree orb. The underlying raw-house list includes Lagna house1 as in the app’s existing extended screen.

Mahendra and Raman’s >9 Stree Deergha threshold are additional southern checks; they do not add to 36. Rajju and Vedha remain visible independently. Broad same-pada, individual-star, Nadi-phani-chakra, Rajju or Vedha cancellations, and automatic “Kuja disappears at age28” claims are **not implemented**. They require a precisely selected and reviewed tradition; no such universal cancellation is assumed.

## Telugu regional overlay

Telugu Amanta, Adhika/Kshaya, Chaturmas, month/solar restrictions, Tara, Chandra and event-chart checks remain in the existing finder. An additional selectable conservative Raman eldest-child rule excludes Jyeshtha Masam or Jyeshtha nakshatra marriage windows if either of the first two people is explicitly marked eldest. Unknown remains “not specified” and produces a review marker when a Jyeshtha restriction could apply; it is never inferred. This is a selectable practice used in southern review, not a claim that every Telugu family follows it. Base mode omits only this additional overlay, not the existing Amanta activity rules. There are no invented Smarta/Vaishnava/Madhwa profiles.

### Simhastha and river-region practice

An additional **family-selected** Dharmasindhu/Muhurta Chintamani overlay is implemented for marriage, Upanayanam and Grihapravesh. [OnlineJyotish’s Telugu source study](https://www.onlinejyotish.com/articles/godavari-pushkaralu-muhurthalu.php) quotes the relevant primary passages and differentiates the twelve-day festival from Jupiter’s complete Simha transit. The implementation uses calculated sidereal Guru longitude for every year, including retrograde crossings; no2027/2028 dates are hardcoded.

Review-only is the default and flags Guru in Simha as needing family-region selection. Explicit choices are a confirmed south-of-Godavari/north-of-Ganga exemption, the region between those rivers, or a family’s full-Simhastha restriction. The first five Guru padas (120°≤longitude<136°40′) are restricted for these three activities under applied modes. Thereafter the confirmed outside-region mode permits consideration; marriage/Upanayanam remain restricted in between/full modes through150°. Grihapravesh is released after the five padas. Annaprashana and other activities are not blanket-blocked by this overlay.

A separately selected, default-off Mesha Ravi exception accepts this overlay while sidereal Sun is in[0°,30°); other activity/horoscope filters still apply. It cannot silently apply in review-only mode. Longitude/pada boundaries and Jupiter stations split the search windows before classification. Birth/family regional association is **not** inferred from GPS, current state names or venue changes. Kalinga/Gauda/Gurjara and stricter commentarial practices need family confirmation; selecting full restriction and leaving the exception off is available. This module does not pretend to trace historical river/cultural boundaries automatically.

## Ceremony age

Age applies only to person1 (the child/principal participant). Other people remain participating horoscope checks. UI selection of a child ceremony selects the traditional preset; engine requests without options retain review-only compatibility.

- Namakarana: running day10/12/16 (named Raman preset). Families using other days can choose a custom range.
- Annaprashana: running months6/8/9/12 (Raman),6/8/10/12 or5/7/9/11 (explicit family choice).
- Aksharabhyasam: running fifth year.
- Upanayanam: explicit running year8/11/12 **from birth**. No caste is requested; conception-based ages are not inferred.
- Custom: inclusive minimum/maximum in **completed civil days/months/years**, usable for any activity. No marriage-age or legal-eligibility default is inferred.

Running units count birth as1; completed units start0. Both use the supplied birth civil date and activity-location civil date. Month/year anniversaries constrain to the last day of shorter months (31January→28February;29February→28February in common years). They are not lunar-month or conception counts. Each candidate is clipped at local midnight, so a ceremony-age change cannot hide inside a window. Rejected age and regional dates are reported as the unique dates reached by the weekday/sunrise-window search; the count is not an all-calendar-days eligibility report.

Ritual timing does not assess feeding readiness, medical needs or legal eligibility. No additional personal details are persisted or transmitted.

## Validation and remaining review

Automated checks cover all eight scores, a hand-calculated fixture, all27×27 star pairs across12 groom signs, directional cells, raw-point preservation, per-anchor Kuja exceptions, leap/month-end ages, inclusive ranges, eldest unknown/true/false, malformed settings and search integration. Existing astronomical/native validation remains applicable because no Swiss Ephemeris position calculation changed.

All140 matching controls, categories, method labels and rule explanations are translated into Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia, alongside the English edition. Coverage checks reject missing entries, English fallback and changed numeric rules. Native-speaker and subject-matter editorial review remains pending. Existing translated screens retain their dictionaries. Specialist verification of the selected table edition and a family’s actual regional/sutra tradition remains necessary; full dasha, bhava strength, family lineage and every possible parihara are not claimed.

### Browser acceptance

Local cPanel-subfolder preview: two synthetic Rohini births produced an eight-row28/36 report with zero Nadi points, preserved Rajju flags and11 explicitly marked chart-review date windows. Both role orders and hiding cancellation notes were checked without changing raw scores. Telugu rendering, automatic Annaprashana preset selection, custom age inputs, result invalidation after changing activity, clearing birth data and absence of browser console errors were checked. Table overflow remains local to its scroll container.

Final automated suite:102 tests, including seven hostile Yoni pairs in both directions, exact Simhastha boundaries/optional exception and existing calendar regressions.
