# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"The report" is the excavation report on the royal tombs, *Persepolis III: The Royal Tombs and Other Monuments*
(OIP 70): https://isac.uchicago.edu/publications/persepolis-iii-royal-tombs-and-other-monuments. Photo files are in
`refs/` (see SOURCES.md).

| Fact | Value | Source |
|---|---|---|
| Location | lat 29.9888, lon 52.8746; Marvdasht county, Fars | `src/places.js` |
| Distance from Persepolis | about 6 km north-west (Wikipedia gives about 13 km, probably by road) | [Persian Wikipedia](https://fa.wikipedia.org/wiki/%D9%86%D9%82%D8%B4_%D8%B1%D8%B3%D8%AA%D9%85); [Encyclopaedia Iranica](https://www.iranicaonline.org/?p=1625); [Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam) |
| Tomb order, west to east | Darius II, Artaxerxes I, Darius I, Xerxes I (round the east corner, on the return) | The report, air map fig. 4 |
| Which tomb is named | Only Darius I's, by its inscriptions DNa and DNb; the others are attributed | [Livius](https://www.livius.org/articles/place/naqs-e-rustam/); [Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam) |
| Facade: top and bottom register width | 10.90 m | The report, fig. 32 (Darius I's tomb) |
| Facade: register heights (bottom / middle / top) | 6.80 / 7.7 / 8.50 m, about 23 m in all (7.72 m middle in the code) | The report, fig. 32 |
| Portico (middle register) length | 18.72 m | The report, fig. 32 |
| Column height with capital | 6.22 m; shaft diameter 0.47 → 0.375 m | The report, fig. 32 |
| Column spacing; antae | 3.16 m; antae 1.40–1.46 m | The report, fig. 32, scaled (build log 2026-12-20 r1) |
| Entablature height | 1.60 m | The report, fig. 32 |
| Door opening; door frame | 1.40 × 3.65 m; frame 2.45 × 4.90 m | The report, fig. 32 |
| Capital (bull foreparts) | about 2.4 × 1.05 m | The report, fig. 32, scaled |
| Facade orientation | faces 54° east of south | The report (build log 2026-12-20 r1) |
| Tomb spacing | Darius II–Artaxerxes I about 44 m; Artaxerxes I–Darius I about 46 m (±1–2 m) | The report, air map fig. 4, measured at 4.25 px/m (build log 2026-12-20 r1) |
| Foot of the lower register above the plaza | about 9 m (8.6–9.6 m per tomb) | Build log 2026-12-20 r1: measured from photo `web_48098749143` at 17 px/m |
| Recess cut depth per tomb | Darius II 2.3, Artaxerxes I 3.5, Darius I 2.6, Xerxes 2.8 m (estimate) | Build log 2026-12-20 r2: read from the photos' side walls |
| East corner | about 45 m right of Darius I; the cliff turns back about 30° to Xerxes | Build log 2026-12-20 r1: measured from photos and the air map |
| Cliff height | about 64 m at most; crest 52–58 m over the three frontal tombs, about 37.7 m at the west end, about 38 m over Xerxes' return (estimates) | Task brief 2026-12-20; photos `cm_pan5`, `web_48098749143` (build logs r1, r3) |
| Ka'ba-ye Zartosht: plan and height | 7.30 m square; about 12 m high, 14.12 m with the stepped base | [Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht); the report |
| Ka'ba: door | 1.75 m high, 0.87 m wide; sill about 6 m up | [Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht); build log 2026-12-20 (pass 5) |
| Ka'ba: stair | 30 steps on the north face (built as 0.20 m rise, 0.27 m tread) | The report (build log r1); step size chosen in pass 5 |
| Ka'ba: interior and walls | chamber 3.74 × 3.72 m, 5.5 m high; walls 1.54–1.62 m thick | [Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht) |
| Ka'ba: position | 46 m out from the face, opposite Darius II's tomb | The report; photo `web_48098801982` |
| Ka'ba: pit | floor about 3 m below today's ground; extent about 26 × 23 m (estimate) | The report; photos `web_48098801982`, `ion_Naqsh-e-Rostam-24` |
| Ka'ba in frame, pass 5 | before: 160 × 153 px above the pit coping (0.96:1); after: 140 × 155 px (1.11:1, main face 1.5:1); Darius II's lower arm 112 × 70 px (2560×1600) | Build log 2026-12-20 (pass 5), measured in the scene's frame |
| Ka'ba inscriptions | Shapur I's trilingual inscription: Greek (70 lines), Parthian (30), Middle Persian (35) on three sides; Kartir's Middle Persian inscription (19 lines) below it, reign of Bahram II (about 280 AD); found 1 June 1936. Not carved as text in the scene. | [Wikipedia](https://en.wikipedia.org/wiki/Ka%27ba-ye_Zartosht) |
| Darius I's tomb inscription DNa (English translation, opening) | "A great god is Ahuramazda, who created this earth, who created yonder sky, who created man, who created happiness for man," … "I am Darius the great king, king of kings, king of countries containing all kinds of men," (excerpts). Not carved as text in the scene. | [Wikipedia, DNa inscription](https://en.wikipedia.org/wiki/DNa_inscription) (translation from the sources cited there) |
| Shapur I's relief inscription | an inscription panel beside the priest's bust; shown only as plain lines, no text | Build logs 2026-12-20 r2; `src/scenes/naqsh-e-rostam/reliefs.js` |
| Sasanian panels (centre x, width × height, bottom y, in scene metres; estimates) | Ardashir −84, 9.0×4.6, 0.4 · Bahram II −64, 6.8×3.2, 2.4 · jousts under Artaxerxes I −2, 7.0×5.6, 1.6 · Shapur I 27.5, 10.4×5.3, 0.7 · jousts under Darius I 46, 7.4×6.6, 0.9 · Narseh 70, 9.0×4.4, 1.0 · blank panel 88, 8.6×5.0, 0.6 | Placed from the photos; Shapur after the report's fig. 80 (`docs/scenes/naqsh-e-rostam.md` §4) |
| Under Artaxerxes I's tomb | the surviving upper traces are of an unfinished scene, tentatively an enthroned king (not a second joust) | The report, pp. 135–136, as cited in `reviews/2026-12-20-codex-4.md` |
| Cliff colour, lit / shade | sRGB means 168,139,112 / 149,117,91 | Build log 2026-12-20 r3: measured on photo `web_48098749143` |
| Night face colour | photo mean 123,78,26 (scene was 145,95,47 and tuned toward it) | Build log 2026-12-20 r2: measured on photo `web_3001119` |
| Earlier precinct wall (Wall III) | evidence of an Achaemenid wall; the scene's line: south side about 192 m, about 80 m out and parallel to the cliff, ends turning back to the cliff, gates near the cliff at both ends; height, tower form and spacing invented | The report, p. 58 and figs. 2, 4 (build log 2026-12-20 r2) |
| Later enclosure | Sasanian, with seven semicircular towers along its southern stretch | The report, pp. 56–58, as cited in `reviews/2026-12-20-codex-4.md` |
| Elamite relief | pre-Achaemenid, almost erased, under Bahram II's relief | [Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam); early field drawing https://n2t.net/ark:/65665/dc37696cdcb-c529-46a6-b02a-fb5a6e4a419c |
| Complete era year | 400 BC (−399), Achaemenid; chosen because Darius II died in 404 BC, so all four tombs exist | Build log 2026-12-20 r1 |
