# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
"Estimate" means read off the photos with no measurement recorded; the code line gives the value used.

| Fact | Value | Source |
|---|---|---|
| Location | lat 35.6803, lon 51.4194 | `src/places.js` |
| Date | Takht-e Marmar begun c. 1759 under Karim Khan Zand; marble throne set by Fath-Ali Shah in 1806 (1221 AH) | `src/places.js` (`age.note`); the English Wikipedia gives 1747–1751 for the terrace, so the start date is uncertain |
| Orientation | the Takht-e Marmar iwan faces south; from the pool the camera looks north; the real morning sun is ESE, right and behind | build log 2026-12-15 (pass 1, 17:49) |
| Viewpoint | south end of the long pool, eye 1.75 m: `pos (0, 1.75, 1.2)`, `look (0, 5.2, -74)`, fov 46° | `src/scenes/golestan-palace.js:15`; spot from Commons m05/m08/m09 and about 15 photo-site shots (pass-1 log); height an estimate |
| Iwan opening proportion | width : height to the lintel = 1.66 (model 1.69) | build log 2026-12-15 (pass 2, 20:12): measured from photo `refs/x/x14` |
| Twisted columns, position | at ±0.53 of the opening's half-width (model 0.51, x = ±3.55 m) | build log 2026-12-15 (pass 2, 20:12): measured from photo `x14` |
| Twisted columns, diameter | about 0.95 m (model 0.8 m, shaft 7.5 m, six strands) | build log 2026-12-15 (pass 2, 20:12): measured from photo `x14`; `palace.js:178, 231-232` |
| Iwan opening | 14 m wide, platform 1.3 m to lintel 9.6 m | `palace.js:20`; estimate |
| Facade front | 60 m wide, painted 15 m high, front at z = −74 (about 75 m from the camera) | `palace.js:18-19`; estimate |
| Facade heights | eave 11.2, wall top 12.1, cornice 12.55, coping 12.78 m | `palace.js:20`; estimate |
| Wing bays | a door bay at \|x\| 9.8 m, then 5 bays at 3.6 m spacing from \|x\| 13.1 m | `palace.js:24-31`; estimate |
| Mirror hall | 7.1 m deep, 10.6 m high | `palace.js:238`; estimate |
| Throne | platform 5.2 × 2.6 m, 0.9 m high; back 2.4 m wide; 7 figure supports | `palace.js:250-252`; estimate (the review says the silhouette is wrong) |
| Pool terminus | a paved crossing, a separate shallow oval basin, a carved veranda base with stairs at the sides (no central flight) | outside review 2026-12-16 from Commons m15, m09, confirmed by the orchestrator; [UNESCO nomination dossier, pp. 16–17](https://whc.unesco.org/uploads/nominations/1422.pdf#page=61) as cited by the review |
| Pool | inner width 5.6 m, water 60 m long, coping 0.5 m wide and 0.32 m high | `garden.js:20`; estimate |
| Fountain heads | every 5 m on the axis; round rough stone knobs | `garden.js:20, 108`; shape from the pass-2 build log; spacing an estimate |
| Pots | every 4.6–6.2 m on the paving 0.5–0.75 m from the coping; weathered tan bowls; about 30 % agave, 35 % flowers, 35 % shrubs | `garden.js:28-31`; build log 2026-12-15 (pass 2) from photos |
| Lantern standards | dark green cast iron along the walks' outer edges; top lantern 3.55 m; cross-arm 0.62 m each side at 2.85 m | `garden.js:172-195`; placement from the pass-2 build log; sizes estimates |
| Walks | cool mid-grey slabs (RGB about 128–156) in rows 0.6 m deep; low green railing on the west walk, hedge on the east | `garden.js:44-50`; build log 2026-12-15 (pass 2, 20:12) |
| Office block behind | 1970s slab, about 112 m wide and 32.6 m high, blue-grey spandrel bands and window ribbons | `garden.js:257-300`, from Commons m08 and photos f79, f88; estimate |
| Opening hours | the palace closes at 16:30, so night photos from the pool are rare | build log 2026-12-15 (pass 2, 20:11) |
| Tile palette used | yellow #dcb04a, cream #eee3c6, cobalt #22479a, turquoise #2f9fb0, rose #d47f8c, blue ground #2c58a8, pink ground #e6bcae | `paint.js:19-23`, by eye; the review and the orchestrator say the real front reads as buff brick with mixed tiles, less cobalt |
| Inscriptions | none modelled; no text confirmed | — |

## Site map
The scene is fitted to the earth on two things: the axis of the long pool (OpenStreetMap way 479537170, bearing 7.7°)
and the middle of the iwan on the building's south front (way 312398799). Scene (0, 0, 0) is at 35.679598 N,
51.419337 E; the scene's -z axis bears 7.7°. In the fit the real pool is about 69 m long and its north end lies 17.5 m
from the front; the scene's is 60 m long and ends 11 m from it (the opening view was composed before the plan was
found): a known gap, kept so that the opening view stays the classic one. OpenStreetMap draws the main palace about
17 m deep; the nomination file's plan (Map 2-5) gives 36 m at the west end and 21 m at the east: the plan is followed.

## Measured from the nomination file (maps at their printed scale bars)
| Fact | Value | Source |
|---|---|---|
| Main palace, south front | 130 m; the portico 14 m wide, 4.4 m out, its west side 46.4 m from the west corner | Map 2-5 |
| Salam Hall | 43 x 20.5 m, 877 m2, vault 10.88 m high, spans of 10.44 m, piers 0.8 x 1.4 m; white and pale blue stucco with small mirrors, mirror-work west wall, many-coloured tile floor | Map 2-5 and text pp. 28-31 |
| Entrance stair | 22 marble steps between mirror-work walls | text |
| Ivory Hall 325 m2; hall of vessels 32 x 9.5 m; Hall of Brilliance block 650 m2 | | text, Map 2-5 |
| Shams-ol-Emareh | front about 40 m, 17.8 m deep; two towers 12.4 m square in front view with 14.6 m between; iwan 12.3 to 15 m wide and 7 m deep with two stone columns; great hall 89 m2, 7.66 m high; ground floor at +2.30 m; five storeys, 25 m, about 30 m with the pavilions | Map 2-8 and text |
| Karim Khani nook | east front 15.5 m and a corner pier, 7 m deep, three arches each filled by three small ones on columns | Map 2-4; refs3/flickr_f12, f37, refs3/web/w1_055 |
| Arcade wall | 90.6 m between the north lodging and Shams-ol-Emareh | Map 2-29, OpenStreetMap |
| Wind-catchers building 786 m2; Diamond Hall 200 m2; tent house 179 m2 | | Maps 2-9, 2-10 and text |

## Inside the main palace
What is built and how sure it is (`src/scenes/golestan-palace/site/`):
- Upper floor level 5.9 m, Salam Hall 43 x 20.7 m with a nave 10.44 m wide: the values used in `plan.js` and `rooms.js`.
- The turn of the upper stair flights and the wall between gallery and Mirror Hall are read from a small plan, not measured.
- The vases, chairs, tables, pictures and the raised seat are stand-ins for the exhibits, not copies of real pieces.
- Stucco, mirror and carpet patterns follow the kind seen in the photos, not the real panels one by one. No text is shown.
