# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded (no inscription text has been confirmed for this scene).

Photo ratios were measured in pixels on the photos named (files in `refs/`, listed in `SOURCES.md`); the build logs are
in `briefs/`. Plan sizes come from the World Heritage nomination file for "The Persian Garden" (figs. 2-281, 2-284,
2-285, 2-288/289, p. 447) and the field-survey plan `stewardship-plan.jpg` ("2025 field survey Fig. 1"). "Scene" values
are what the code builds.

| Fact | Value | Source |
|---|---|---|
| Garden plot | 217 × 90 m | nomination file; build log 2026-12-15 (pass 1) |
| Garden area | about 33,000 m² | https://en.wikipedia.org/wiki/Akbarieh_Garden |
| Location | lat 32.853, lon 59.2281 | `src/places.js` |
| Date built | about 1780–1880 (approximate), late Zand to Qajar; sources disagree | `src/places.js`; https://en.wikipedia.org/wiki/Akbarieh_Garden (1880) |
| Roof | one low octagonal lantern, no stack of domes | build log 2026-12-15 (pass 1): `tripyar-11.jpg`, plans |
| Centre block | corrected 22 Dec 2026: 12.9 m wide, 8.3 m high (first read as 16.6 x 10.65 m). The metres of the rows below are in those older *house units*; one unit = 0.777 m | "The mansion's true size and plan" |
| Width : height of straight front | photo 575:370 = 1.554; scene 1.559 | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Upper arcade height / roof height | photo 193/370 = 0.522; scene 0.527 | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Centre upper arch span / front width | photo 137/575 = 0.238 (scene 3.95 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Outer upper arch span / front width | photo 75/575 = 0.130 (scene 2.16 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Inner upper arch span / front width | photo 58/575 = 0.101 (scene 1.68 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Centre lower opening / front width | photo 135/575 = 0.235 (scene 3.9 m) | `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Upper bays | 5 straight + 2 angled returns | `tripyar-11.jpg`, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Lower portals | 3 straight + 2 returns | `tripyar-11.jpg`, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Roof lantern width / front width | photo 53/310 = 0.171; scene 0.170 (octagonal drum r 1.41 m, 1.18 m tall, depth by eye) | `tripyar-11.jpg`; build log 2026-12-15 (pass 1) |
| Upper gallery | one continuous recessed gallery behind round brick columns, radial brick arches, plaster frieze, pointed inner surrounds (scene depth 2.65 m, not measured) | `img-09.jpg`; first outside review (`reviews/2026-12-16-codex.md`) |
| Wing niches | 2 pointed upper niches + 2 lower recesses per wing, then a projecting end bay | `gardesh-00.jpg`, `itto-13.jpg`; build log pass 3 |
| Right wing, measured in px | inner part with pediment door and 2 windows 80, niche part 105, niche spacing 55, niche width 32, pier to end bay 9 | `itto-13.jpg`; build log pass 3 (`briefs/2026-12-15-progress-before-refine.md`) |
| Wing (scene) | 11.14 m wide; niches at local x 0.7 and 3.95 m, 1.9 m wide; end bay 3.5 m wide, projecting 0.85 m | derived from the `itto-13.jpg` measurements; build log pass 3 |
| Rounded corners of the centre block | shaped brick, scene r 0.5 m | `itto-13.jpg`; build log pass 3 |
| Central upper window | upright mullions and cross bars running into the curved head | `tripyar-04.jpg`; first outside review (`reviews/2026-12-16-codex.md`) |
| Central landing | a framed panel between the two windows | second outside review (`reviews/2026-12-16-codex-codex.md`), `img-09.jpg` |
| Basin centre to mansion front | 77/753 of plan width, ~9.2 m | plan; build log 2026-12-15 (pass 1) |
| Basin size | plan ~11.22 × 6.26 m (fig. 2-285, ~86/690 of garden width); scene 11.96 × 6.79 m to keep the cups seen in the photo | nomination fig. 2-285; `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Basin shape | 2 axial lobes + 2 side cups; pale coping; a large circle set into the basin floor | `gardesh-03.jpg`; build logs pass 1 and pass 3 |
| Approach walk width | plan 34/753, ~4.06 m; scene 4.10 m | plan; build log 2026-12-15 (pass 1) |
| Approach risers | 3 shallow risers (count) | `lastsecond-15.jpg`; build log 2026-12-15 (pass 1) |
| Pots | a few small black pots with geraniums on the basin rim (scene 6 + 2) | `other-01.jpg`; build log pass 3 |
| Day colours, median RGB (`other-01.jpg`) | brick 204/164/131, base 122/94/74, shaded vault 133/121/110, blue rail 71/97/120, pool 3/62/201, pavers 216/208/200 (exposure samples) | build log 2026-12-15 (pass 1) |
| Night colours, median RGB (`ifilm-05.jpg`) | warm vault 234/210/183, cool reveal 150/156/164, brick 177/152/119, water highlights 164/127/64, cobbles 142/133/122 (exposure samples) | build log 2026-12-15 (pass 1) |
| Basin paint, reverse photo | 2/150/232 (exposure sample) | `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Brick and plaster | honey-fired bricks, pale mortar, patterned wing panels, white lime vaults, dark base | nomination file p. 298, `other-01.jpg`; build log 2026-12-15 (pass 1) |
| Paving | pink-beige river cobbles, cream coping | `gardesh-03.jpg`; build log 2026-12-15 (pass 1) |
| Pines | fissured grey-brown bark, clipped box and needle foliage | `tripyar-11.jpg`, `amordad-00.jpg`; build log 2026-12-15 (pass 1) |
| Near and back-court pines, distant ridge | positions and heights judged by eye only (not measured) | `tripyar-11.jpg`, `itto-13.jpg` |

## The mansion's true size and plan
Until 22 Dec 2026 the mansion stood about 1.29 times too large, with nearly flat wings. Four things agree on the smaller size:
the plan at 4.95 px per metre (front about 12.9 m); the camera solved from `other-01.jpg`; the people beside the front in
`img-09.jpg` and `lastsecond-07.jpg` (roof edge about 8.3 m); the stated 22 m2 of the Mirror Hall (21 m2 after the
correction). `plan.js` keeps the building's own units and sets it at true size: K = 0.777 m per unit, about the front.

| Fact | Value | Grade, source |
|---|---|---|
| Front | 12.9 x 8.3 m, rounded corners | B, plan; C, `other-01.jpg` |
| Turning bays | the wall turns back about 50 degrees on each side, one open bay a floor, 1.1-1.3 units deep | B/C, plan, `itto-04.jpg` |
| Wings | 8.7 m long, coming forward again at about 40 degrees; two tall niches and a panel with door, windows and a brick triangle | B/C, plan, `itto-04.jpg`, `other-01.jpg` |
| End blocks | square to the axis, x 14.5 to 17.8 m, front at z -16.8; the upper window stands in a tall pointed panel | B/C, plan, `itto-04.jpg` |
| Low east range | clay-plastered, blind arches, one door with steps, parapet of pierced brick lozenges; 15.2 m built (depth D) | C, `itto-04.jpg` |
| Brick | courses of about 6.7 cm; zigzag panels of bricks 25 x 6.3 cm | D, from the photos |
| Open | the plan puts the lantern 21.6 m south of the basin's centre; the scene now has it at about 17.9 m | B |

## The ceremonial building inside
Lengths in this table are in house units (x 0.777 = metres).

Read from the World Heritage nomination file (pp. 299-305, figs. 2-281, 2-285, 2-291 to 2-299) and photos; no measured
interior plan has been found. Grades: B from the plan, C from photos, D estimated.

| Fact | Value | Grade, source |
|---|---|---|
| Plan scale | figs. 2-281 / 2-285: about 4.95 px per metre at 400 %, from the 217 x 90 m plot; the printed scale bar reads half | B |
| Entrance | two symmetrical roofed stairs left and right of the landing, each ending at a door to the interior | nomination p. 303, `ifilm-11.jpg` |
| Stairs (scene) | 11 risers of 0.20, half landing at 2.95 behind the lattice, 10 of 0.21 to the floor at 5.04 (3.92 m) | D, fitted to the front's openings |
| Vestibules | two, with domed muqarnas ceilings, opening into the Mirror Hall's side walls | nomination p. 304, `persiantrips-05.jpg` |
| Gallery ends | raised by two steps, over the stairs; herringbone board ceiling | C, `lastsecond-17.jpg` |
| Mirror Hall | stated area 22 m2; ceiling lattice about 21 x 12 squares (1.75 : 1). Scene: ceiling 6.5 x 3.6 m, floor 7.5 x 4.6 m, height 4.86 m | C/D, nomination p. 299, `gardesh-04.jpg` |
| Domed room | square, on the axis behind the hall; octagonal opening, lantern with small amber windows. Scene 4.8 m | C/D, `gardesh-02.jpg`, `tripyar-05.jpg` |
| Lantern | about 21.5 m south of the basin's centre (scene about 17.9 m, open) | B, fig. 2-281 |
| Ground-floor middle room | about 20 m2: see "The basin room" | nomination p. 300 |

### The basin room
| Fact | Value | Grade, source |
|---|---|---|
| Area, place | about 20 m2, the middle of the ground floor. Scene 4.5 x 4.5 m | stated, nomination p. 300 |
| Floor | square bricks round a sunk square; in it a star-shaped basin (a square with an ogee point on each side) with a rounded plaster rim and a square well | C, `lastsecond-14.jpg`, `lastsecond-20.jpg` |
| Walls | grey plaster dado; hooded niches under carved gypsum cartouches either side of the window-door | C, `lastsecond-20.jpg` |
| Window-door | three panels of small panes over three leaves, bordered with blue and yellow lozenges; one leaf open | C, `lastsecond-20.jpg` |
| Room behind it | white, with two dark windows over two arched niches in its far wall | C, `lastsecond-14.jpg` |
| Not known | which way the window-door faces (taken as south), the way in (taken as a door from the rear court), the vault, the north wall; the photos are taken from higher up, so the room may be taller than the 3.4 m that fits under the Mirror Hall | D |

## Site map
The scene against the earth: +x west, -z south. The axis of OSM way 240605761 gives `north` = 186.05 degrees; the middle of
its north wall is the plan's gate (z = 198.4), which puts scene (0, 0, 0) at 32.852388 N, 59.228102 E (within ~0.6 m at the
gate). Altitude about 1497 m from open 30 m elevation tiles (SRTM). Plan pixels to metres: `layout.js` `px()`, 4.95 px per
metre, the court's basin centre at pixel (1147, 812). Plots and their crops: `stewardship-plan.jpg`.

## The garden beyond the court
| Fact | Value | Grade, source |
|---|---|---|
| Walls | mud brick on three sides; x -43.9 to +45.4, north wall at z 198.4; scene height 3.0 m | B plan; height D |
| Middle basin | centre z 87.4, about 5.2 x 5.6 m, in a small square 13 x 14 m; three risers up to the upper avenue | B plan; `img-02.jpg` |
| Cross walks | at z 87.4 (3.6 m wide) and z 44.5 (3 m wide) | B plan |
| Water channels | two, along the avenue behind the pines, x about +-5.7 | B, fig. 2-285 |
| Fall of the ground | court about 2.5 to 2.7 m above the middle basin: in `img-02.jpg` the front's base stands 28 px above the horizon at 11.2 px per metre; the 30 m elevation tiles fall about 8 m from z 40 to z 198 | C / B; scene 2.4 %, then 3.5 % |
| North gate | on the axis, white plaster, twice the height of the walls | nomination p. 295 (no photo found) |
| Avenue hedges | clipped, about chest high (scene 1.3 m) beside a 4.1 m walk | C, `itto-14.jpg`, `tripyar-09.jpg` |
| Pines | two close rows a side, bare boles to about half their height | C, `tripyar-09.jpg`, `itto-14.jpg`, `img-02.jpg` |

## The west side
| Fact | Value | Grade, source |
|---|---|---|
| Arcade and terrace | low vaulted niches in white plaster between brick piers, three wider ones west of the stair; terrace about 3.0 m up (scene) | C, `itto-09.jpg`, `lastsecond-16.jpg`; count of the far run D |
| Stair | four or five steps along the wall to a landing, then a flight straight in between brick cheeks | `itto-09.jpg`, `lastsecond-16.jpg` |
| Blocks on the terrace | set back about 3.2 m; tops about 7 m and 8 m above the court | C, `itto-09.jpg`; plan |
| Long range | two storeys, doors below, arched windows with white reveals above, a pilaster and pipe every second bay; x 42 to 86.5 | `lastsecond-06.jpg`; plan |
| Gateway | about 4.4 m between two square brick piers with stepped heads and cones; low risers down to the entrance court | `lastsecond-06.jpg`, `itto-09.jpg`; plan |
| West gate | plaster half vault in net work over a round-headed way, white steel lattice leaves, brick piers | `lastsecond-11.jpg` (its placing: plan) |
| Offset | the west side stands 1.7 m south of the plan, because the scene's mansion front is wider than the plan's | scene |

## The rear court
| Fact | Value | Grade, source |
|---|---|---|
| Court | about 60 x 43 m, z -38 to -81; two beds of pines on its east and west sides | B plan |
| Horseshoe pool | 26.9 x 22.6 m outside, water about 5.5 m wide, open to the south by a 2.1 m causeway; blue painted brick rim about 0.3 m wide, green still water about 0.35 m down | B plan; `persiantrips-02.jpg` |
| Trees | old mulberries on the island and in round earth pits by the pool, one pollarded bare trunk | `persiantrips-02.jpg`; count D |
| Walls | white with blind arches at the back; the south range and the two low blocks from the plan only | `persiantrips-02.jpg`; plan |
