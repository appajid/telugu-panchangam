# Personalized Muhurtams Print / PDF

After a search finishes, choose **Personalized Muhurtams report · Print / PDF** above the result cards. Select paper/orientation in the preview, then Print / PDF. In the browser/system print dialog choose Save as PDF or a printer, using the same paper and orientation. A4 portrait is the default each time the report is opened. A3, A5, B5, Letter, Legal and Tabloid, and landscape, are also available.

The isolated report document contains:

- Original birth date, local birth time, birthplace, coordinates and IANA time zone for every entered person, including both marriage participants.
- Fixed-sign South Indian D1/Lagna and D9/Navamsa diagrams for each person. Planet numbers1–9 refer to the accompanying full planet/sign/house/longitude table; highlighted cells mark the correct division’s ascendant.
- The selected groom/bride role order and its exact eight Ashtakuta component scores, raw total, table edition and all applicable cancellation notes. Changing the role order on screen before opening the report changes the report accordingly. Hiding cancellation notes on screen does not omit them from the report.
- Southern matching checks, Nadi/Rajju/Vedha review, per-anchor Kuja placements and cancellation notes, with named source references.
- Search range, event location/timezone, duration, solar convention and selected family/age rules. The full returned result is printed, including all candidates beyond the screen’s first30 entries, every initiation interval, event Lagna/D9 signs and personal Tara/Chandra counts. Review-only candidates remain visibly marked, and a zero-result report explicitly states no matching windows.

The supplied wide banner is centered at full printable width with its original2170:725 aspect ratio on each main report section. Equal8mm side margins apply. Sections and candidate tables flow onto additional pages rather than shrinking the entire report into an unreadable single page. Table headings repeat after page breaks; the candidate heading stays with its opening content. Both Appaji Ambarisha Darbha and Rajesh Yukta are credited.

Printing uses a separate same-origin in-memory iframe and dedicated CSS, so monthly calendar printing and the app’s dark mode do not leak into the report. The print action waits for the supplied fonts and banner images. Changes to search inputs invalidate the result and its report snapshot. Nothing is stored or sent to a report server; a PDF is saved only through the user’s print dialog. Closing the report removes its preview document; clearing birth details or leaving the page clears the in-memory report data.

The report uses the selected interface language, keeps Western digits, and has translated report-specific labels in all supported Indian languages. Fonts for scripts outside Telugu use the existing system fallback stack.

Validation: report rendering tests cover two complete birth records/four charts, selected-role score/cancellation consistency, fixed-sign cells,40 windows beyond the UI limit, review-only/empty results, escaped input, full birth years and paper defaults. Browser review covers English and Telugu previews, proportional banner, readable D1/D9 cells, all11 returned review windows, selected role reversal,14 paper/orientation combinations, the native print invocation and a clean browser console. Native printer output and every operating system’s PDF dialog remain device-dependent.
