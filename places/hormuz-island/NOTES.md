# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none in this scene. "Build log" files are in `briefs/`; photo names (x62,
n18 …) are the files in `refs/` listed in SOURCES.md. Most landform values are estimates read off photos, not surveys.

| Fact | Value | Source |
|---|---|---|
| Map pin | 27.068 N, 56.4642 E | `src/places.js` |
| Rock age | Hormuz Series salt and coloured rocks, Ediacaran to Early Cambrian, about 560 million years; the salt dome rose much later | `src/places.js` (age note) |
| Island area | about 42 km² | https://en.wikipedia.org/wiki/Hormuz_Island |
| Population | about 6,000 | https://en.wikipedia.org/wiki/Hormuz_Island (infobox) |
| Elevation given in infobox | 186 m | https://en.wikipedia.org/wiki/Hormuz_Island (infobox) |
| Day viewpoint | x 26, z 30, eye 2.5 m, yaw −16°, pitch −12°, fov 46; about 8 m above the beach | `src/scenes/hormuz-island.js` (`V`, camera); height: build log 2026-12-20 (`2026-12-20-progress-r1.md`) |
| Night viewpoints | desktop (1, 22, 2.0, −36°, −13°); phone (−2.5, 20, 1.8, −14°, −15°) | `src/scenes/hormuz-island.js` (`NV`); chosen for the glow, not from a photo |
| Phone offset | 3° right, 2° further down from the day view | `docs/scenes/hormuz-island.md` |
| Sun | disc at NDC [−0.62, 0.72]; day light elevation 42°, azimuth offset −1.85 rad from the disc | `src/scenes/hormuz-island.js` (`SUN_NDC`, `aimSun`); an artistic choice to match x62's sun-behind light |
| Beach width | about 20 m below the camera, narrowing to a strip under the headland | build log 2026-12-20 (r1), estimated from photos; `coast.js` `beachW` |
| Slope height | about 11 m base near the camera; headland rising about 80 m between s 350 and 600 m | `coast.js` `cliffH`; build log 2026-12-20 (round 2: cliff base 16 → 11 m) |
| Gullies | main every 25–40 m, minor about 10 m | `coast.js`; build log 2026-12-20 (r1), estimated from photos |
| Bed steps on the upper face | 3.0–4.2 m apart (pass 2: 2.6–3.8 m) | `coast.js`; build log 2026-12-15 (pass 2) |
| Pinnacle height | about 26 m (rocks.js comment) or 34 m (round 1 log); the two disagree | `rocks.js`; build log 2026-12-20 (r1) |
| Frame proportions in x45 | horizon 43 % from the top; slope crest about 20 % of frame above the horizon; headland 5–8 % | build log 2026-12-15 (pass 2): measured from photo x45 |
| Photo colours (x45) | dry beach #c0603f; surf #b04a4a fading to teal #4aa3a0 within about 30 m; deep water #3d8a9a; shingle band 3–6 % of beach width | build log 2026-12-15 (pass 2): measured from photo x45 |
| Sea colours in the scene | deep #174a80, shelf #256a90, surf #b0503c (salmon-red, from x42) | `sea.js`; build log 2026-12-20 (round 2), tuned by eye |
| Land palette | sand #dc9e86, pale #e8bea6, crimson #9c2228, maroon #561c20, violet #5a434b, salt #ddd8ce, ochre #c27238 | `land.js` `C`; "measured off the photos (x62, n18, x16)" per the comment in `rocks.js` |
| Sky and haze | sky #3d7bc6 / #7aaad8 / #c4d6e2, haze #cfdbe4; fog density 0.00072 by day, 0.0014 by night | `src/scenes/hormuz-island.js` |
| Swash | waves about every 7 s; run-up up to about 3.5 m | `land.js` `swash()`; period judged by eye |
| Red plume and surf zone | plume edge 10–40 m offshore; breaking zone out to about 30 m with 2–3 foam lines | build log 2026-12-20 (r1), estimated from x42 and x62 |
| Cobble band at the waterline | 7–10 m wide | build log 2026-12-20 (round 2), estimated from x62 |
| Rock counts | 138 big blocks 0.6–3.4 m; bedrock ribs 14 → 40; 180 + 440 mid stones; 700 basalt cobbles in 9 spills; 3600 waterline cobbles; 260 swash stones; about 3200 + 2600 chips and clods | build logs 2026-12-15 (pass 4) and 2026-12-20 (r1, round 2); code may differ slightly |
| People | 15 figures, 1.6–1.8 m tall | `people.js`; build log 2026-12-20 (r1) |
| Night lamps | mainland lamps 11–20 km off; 5 boats 0.26–2.1 km off; camera far plane 25 km | `src/scenes/hormuz-island.js` `lamps()`; distances are rough geography |
| Plankton glow | flash about 0.1 s per cell; a broken wave glows about 1 s then sparks; decay τ 0.6 s and 1.4 s; sparks linger 0.8–3.3 s on stones; electric blue, about 470–480 nm | build logs 2026-12-15 (pass 3, pass 4), from news, astronomy and science sites whose URLs were not recorded; not checked against a photo from Hormuz |
| Shadow map | 4096², shadow camera ±380 m | `src/scenes/hormuz-island.js` |
