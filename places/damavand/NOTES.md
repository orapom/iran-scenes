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
| Camera (code) | eye 1.65 m on a 3.6 m knoll; looks at (0, knoll + 4.3, −100); fov 40°; portrait pan up to 6.5° | `src/scenes/damavand.js`, `terrain.js`; real spot not verified |
| Summit placement (code) | 11° right of the view axis, 720 units away, 160 units high; cone base radius 480 units | `src/scenes/damavand/terrain.js` `PEAK` |
| Cone profile (code) | `(1 − u)^1.75`, ~30° under the summit; crater ~2 units deep, radius ~6.5 (size not measured) | `src/scenes/damavand/terrain.js` |
| Sun on screen (code) | ndc [−0.8, 0.86] (pass 3); [−0.3, 0.88] (pass 2, live); [0.7, 0.8] (pass 1) | `src/scenes/damavand.js`; build logs 2026-12-15 |
| Haze (code) | 0.00068 per unit by day, 0.0006 at night | `src/scenes/damavand.js` |
| Counts (code) | grass 36,000 tufts; flowers 6,000; buttercup clumps 30,000; thorn cushions 520; sheep 34; boulders 5 shapes × up to 150 | `src/scenes/damavand/grass.js`, `flowers.js`, `props.js` |
