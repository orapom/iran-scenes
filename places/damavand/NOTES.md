# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none (a natural place). "Code" means a value set in the scene files, not a
real-world measurement. Build logs are in `briefs/`.

| Fact | Value | Source |
|---|---|---|
| Summit position | lat 35.9553, lon 52.1092 | `src/places.js` |
| Height | 5,610 m (disputed; other figures 5,598 m and 5,671 m) | https://en.wikipedia.org/wiki/Mount_Damavand ; https://fa.wikipedia.org/wiki/قله_دماوند ; brief 2026-12-15 (pass 1) uses 5,610 m |
| Prominence | 4,667 m (en) / 4,744 m (fa) | https://en.wikipedia.org/wiki/Mount_Damavand ; https://fa.wikipedia.org/wiki/قله_دماوند |
| Age | activity from ~1.8 Ma; present cone over the last ~600,000 years; last eruption ~7,300 years ago | `src/places.js` |
| Last eruption | 5350 BC ± 200 years | https://en.wikipedia.org/wiki/Mount_Damavand |
| Lar National Park | ~30,000 ha; national park since 1976, protected area since 1982 | https://en.wikipedia.org/wiki/Lar_National_Park |
| Cone flank angle | 28–32° near the top, easing to 19–25° lower | build log 2026-12-15 (pass 3): measured from photo `refs3/fl_fl1_16.jpg` |
| Visible cone height : width | ~1 : 4.3 | build log 2026-12-15 (pass 3): measured from `refs3/fl_fl1_16.jpg` |
| Summit width | a small blunt point ~1/12 of the visible width | build log 2026-12-15 (pass 3): measured from `refs3/fl_fl1_16.jpg` |
| Summit elevation angle | ~10° above the plain | build log 2026-12-15 (pass 3): measured from `refs3/fl_fl1_16.jpg` (the code gives ~12°: atan(155/720)) |
| Photo colours, by eye (sRGB) | upper rock #5b5560–#6e6468; lower apron #a08878–#b79a84; snow #f4f6fa sun / #c9d3e4 shade; plain turf #5f8a2e–#7a9a35; buttercup wash #c9c62e; hill grass #6e8a45; limestone cliffs #8d8a86; sky zenith #3f6fb5, horizon #bcd0e6 | build log 2026-12-15 (pass 3, 19:41): sampled from the match photos |
| Night photo colours, by eye | sky #1b2740; snow #8f9db8; land nearly black-green | build log 2026-12-15 (pass 3, 19:41): `refs3/ph_twan7_884221.jpg` |
| Photo colours, patch means (sRGB) | turf #656B46 (hazy day); buttercup field #6F7221; clear sky #357CC6–#698DC1; cut earth bank #847669; boulders in evening light #513925; cone rock in shade #4D5460 | build log 2026-12-15 (pass 3, 19:58): measured from the match photos |
| Viewpoint | 35.901317 N, 51.990576 E, 2,506 m, bearing 50° | skyline of `refs/r1.jpg` fitted to the elevation data, 2026-12-22 (error ~7 px, 0.4°) |
| Summit from the viewpoint | 12.3 km, 10.9° right of the axis, ~14° up; the data's highest cell 5,597 m | elevation data |
| Lar reservoir's surface | 2,479 m (the median height of its mapped shore) | elevation data, OpenStreetMap way 205608156 |
| Delichai | passes ~190 m in front of the viewpoint, 20 m below; 2,547 → 2,478 m over the mapped reach | OpenStreetMap way 316529257, elevation data |
| Third camp hut (بارگاه سوم) | 4,240 m, on the south route | OpenStreetMap way 307642862, elevation data |
| Snow (June photos) | whole above ~4,800 m, tongues in the gullies to ~3,900–4,200 m | `refs/r1.jpg`, `refs/refs3/fl_fl1_13.jpg` |
| Haze (code) | 0.000027 per metre by day, 0.00002 at night | `src/scenes/damavand.js` |
| Counts (code) | grass up to 36,000 tufts; flowers 3,200; buttercup clumps 20,000; cushions up to 690; sheep 34; boulders 5 shapes × up to 150 | `src/scenes/damavand/` |

## The third camp and its hut (2026-12-22)
- Footprint 15.7 × 22.3 m, three levels in the map's tags, stone, 4,240 m: OpenStreetMap way 307642862. The outline
  is a plain rectangle there; the lower, narrower front wing comes from photos (`hut-new-1.jpg`, `hut-new-2.jpg`).
- Walls of dark volcanic rubble in grey mortar, orange barge boards and lintels, white window frames, dark metal roofs,
  terrace on a stone plinth: `hut-new-1.jpg`, `hut-new-2.jpg`, `hut-new-3.jpg`.
- Heights estimated from the same photos by door and window sizes: main ridge 9 m and eaves 5.7 m over the ground floor,
  front ridge 5.1 m, eaves 2.95 m.
- Inside: dining hall with bare stone walls, boarded ceiling, blue plastic tables and chairs; rooms with green steel
  bunks and plaid mattresses, white walls: `hut-new-4.jpg`, `hut-new-5.jpg`. Which room lies where is not documented in
  any source found: the corridor, kitchen, rooms, stair and dormitories here are a likely plan, not a survey. Only the
  ground and one upper floor are drawn.
- Old shelter: 10.5 × 5.6 m, one level, metal, 1966, 4,200 m: OpenStreetMap way 355536739. Its curved roof is assumed.
- Tents stand on the mapped camping ground, way 705352104; their number (38) and places are not a record.

## The summit crater (2026-12-22)
- The rim path «دور کاسه» (OpenStreetMap way 705355969) gives the bowl's middle and a radius of about 88 m. The 30 m
  elevation data shows no hollow at all, so the bowl's depth (about 27 m) is estimated from `crater-1.jpg` and `summit-1.jpg`.
- Snow fills the slope under the broken red-brown crag; ash-grey ground with pale sulphur in front: `crater-1.jpg`,
  `crater-2.jpg`, `summit-1.jpg`. The crag is put on the eastern side, where the mapped summit point (node 25944923) is.
- White steam from crusted vents: `fumarole.jpg`. The vents' exact places are not mapped; here they are on the southern rim.

## Site map (2026-12-22)
- Scene metres to the earth: origin 35.901317° N, 51.990576° E, 2,500 m; −z is bearing 50°; scale 1 (the `FRAME` of
  `data/dem.js`). Outlines from OpenStreetMap; relief from the same elevation grid as the scene; paths thinned to 8–10 m.
