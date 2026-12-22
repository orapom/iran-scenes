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
| Facade bearings | Darius II 25° east of south, Artaxerxes I 18° E of S, Darius I 54° E of S, Xerxes I 49° west of S; Ka'ba door side 18° west of north | The report |
| Darius I's facade as built | turned 0.25 rad (14°) from Artaxerxes I's, about 32° E of S. The report's 54° does not fit the photos: in `cm_pan5` and `web_48098749143` the width to height of his top register (0.43–0.48) beside Artaxerxes' (0.40–0.45) allows 0.1–0.35 rad | Measured on the photos, 2026-12-22 |
| Tomb spacing | Darius II–Artaxerxes I about 44 m; Artaxerxes I–Darius I about 46 m (±1–2 m) | The report, air map fig. 4, measured at 4.25 px/m (build log 2026-12-20 r1) |
| Foot of the lower register above the plaza | about 9 m (8.6–9.6 m per tomb) | Build log 2026-12-20 r1: measured from photo `web_48098749143` at 17 px/m |
| Recess cut depth per tomb | Darius II 2.3, Artaxerxes I 3.5, Darius I 2.6, Xerxes 2.8 m (estimate) | Build log 2026-12-20 r2: read from the photos' side walls |
| East corner | the face runs about 75 m past Darius I to an inner corner, where a spur projects some 55 m toward the plain; Xerxes' tomb is cut in the spur's west side | The report's plan and air views; OpenStreetMap; `cm_pan5` |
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
| Sasanian panels (width × height) | Ardashir I 6.30–6.65 × 4.20 m; Bahram II about 5 × 2.5 m; joust under Darius II 7.60 × 3 m; Hormizd II 8.40 × 4.10 m; jousts under Darius I about 7 × 3 m and 6.70 × 2.35 m; Narseh 5.75 × 3.20 m | The report (NRu I, III, IX, VII, IV, V, VI). Shapur I's 11 m and the blank panel's 10.4 m scaled from photos |
| Under Artaxerxes I's tomb | the surviving upper traces are of an unfinished scene, tentatively an enthroned king (not a second joust) | The report, pp. 135–136, as cited in `reviews/2026-12-20-codex-4.md` |
| Cliff colour, lit / shade | sRGB means 168,139,112 / 149,117,91 | Build log 2026-12-20 r3: measured on photo `web_48098749143` |
| Night face colour | photo mean 123,78,26 (scene was 145,95,47 and tuned toward it) | Build log 2026-12-20 r2: measured on photo `web_3001119` |
| Earlier precinct wall (Wall III) | evidence of an Achaemenid wall; the scene's line: south side about 192 m, about 80 m out and parallel to the cliff, ends turning back to the cliff, gates near the cliff at both ends; height, tower form and spacing invented | The report, p. 58 and figs. 2, 4 (build log 2026-12-20 r2) |
| Later enclosure | Sasanian, with seven semicircular towers along its southern stretch | The report, pp. 56–58, as cited in `reviews/2026-12-20-codex-4.md` |
| Elamite relief | pre-Achaemenid, almost erased, under Bahram II's relief | [Wikipedia](https://en.wikipedia.org/wiki/Naqsh-e_Rostam); early field drawing https://n2t.net/ark:/65665/dc37696cdcb-c529-46a6-b02a-fb5a6e4a419c |
| Complete era year | 400 BC (−399), Achaemenid; chosen because Darius II died in 404 BC, so all four tombs exist | Build log 2026-12-20 r1 |

## Plan
Scene metres: origin 29.98902 N, 52.87433 E; +z bears 162° (out from Artaxerxes I's tomb), +x 72°; y = 0 is the plaza,
about 1625 m above the sea. The foot of the cliff is the curve in `path.js`, s metres along it from Artaxerxes I.

| Fact | Value | Source |
|---|---|---|
| Mapped positions (x, z), ± 5 m | Ka'ba −46, 47 (fixed); Darius II −44, 9; Artaxerxes I 8, 3; Shapur relief 25, 3; Darius I 41, 6; Xerxes I 135, 14; Ardashir relief −186, 8; basin −117, 16; ticket building 51, 160 | OpenStreetMap |
| The same as built (foot line) | Darius II −44, 2; Artaxerxes I 0, 0; Darius I 46, 0; Xerxes I about 134, 14; Ardashir relief −186, 9 | `path.js` |
| West crag | a separate rock from about x −97 to −197, about 38 m high at its east end falling to about 17 m; a grassy cone of earth between it and the main cliff | The report's fig. 2; `cm_pan2`, `cm_pan5` |

## Cliff
| Fact | Value | Source |
|---|---|---|
| Crest height along the face (estimates) | 45 m at the west end, 57 m on the pillar by the cleft, 56–59 m over Artaxerxes I, 59–62 m over Darius I, 42 m on the shoulder beyond, 33 m at the inner corner, 40–45 m on Xerxes' spur | Scaled from the 23 m tombs in `cm_pan2`, `cm_pan5` |
| Rock | buff limestone in tall rounded-top pillars, angular breaks, thin dark runs of varnish; a dark cleft right of the pillar beside Darius II; a fracture climbing right from under Artaxerxes I | `web_48098749143` |

## Ground
| Fact | Value | Source |
|---|---|---|
| Hill and ranges | heights sampled at 40 m near the site and 750 m round it | SRTM 1 arc-second (SOURCES.md) |
| Surfaces | pale packed gravel plaza, a strip of grass at the rock's foot (green in spring), tan banks under dry grass, a paved terrace with two shade roofs | `cm_pan2`, `cm_pan5`, `web_48098749143` |

## Tomb interiors
All from the excavation report (Persepolis III, text and plates 37-39, 47, 54, 62; see SOURCES.md), metres.
- **Darius I:** vestibule 18.72 x 2.13 x 3.70, flat ceiling, more than twice as long left of the door as right of it.
  Three vaults 4.57 deep, floors 1.05 above the vestibule, entrances 2.80 to 3.22 wide, one opposite the door, two to its
  left; gabled ceilings rising 0.53 and 0.35. Three cists each, 2.10 x 1.05 x 1.05 deep, low gabled lids, some broken.
- **Xerxes I:** vestibule about 6.7 x 3, rounded; one vault 6.10 x 3.65, half-cylinder, apex 2.00 above its floor, floor 1.25
  up; cists 2.80 x 1.23 x 1.49 (two) and 2.60 x 1.23 x 1.39, rounded lids.
- **Artaxerxes I:** vestibule 10.65 x 1.90 to 2.20 x 2.40; three vaults 3.10 long, 2.57 to 2.65 wide, floors 1.24 up, apex 1.25 to
  1.5; one cist each, 2.25 x 1.24 x 1.30.
- **Darius II:** as Artaxerxes I, vestibule about 10.7 long, one cist with a rounded lid in each vault.
- **Ka'ba chamber:** 3.72 x 3.74 x 5.54 high, door 0.87 x 1.75, walls 1.54 to 1.62 thick, smoke-blackened.
- **Estimates of ours:** the door wall's thickness (1.1), the vault spacing (4.9 and 3.5), the block courses in the chamber.

## Fire altars
From the excavation report (Persepolis III, chapter on the site and its monuments, fig. 3 A): at the foot of the west slope
of the hill, in a north-south line about 0.80 m apart on a levelled ledge with three steps at its south end. South altar 1.70 x
1.50, about 1.75 high; north altar 1.35 x 1.30, about 1.55 high. Corner three-quarter columns on square blocks, arches between
them, a cornice of two bands, five merlons a side, a basin about 0.40 square and 0.15 deep. Age in doubt, so they
stand in both eras. The outcrop's outline and the exact spot are our estimate.

## Site map
Origin 29.989018 N, 52.874333 E, the scene's -z at 342 degrees. The foot of the cliff, tombs, reliefs and the Ka'ba use the
scene's own fitted plan (see Plan). From OpenStreetMap: fence, road, parking, ticket building, cistern. The fire
altars' spot is approximate. The Sasanian wall's line is read off the report's air map (fig. 4): 4.26 pixels a metre on our
copy, turned 2.6 degrees, set on the Ka'ba.
