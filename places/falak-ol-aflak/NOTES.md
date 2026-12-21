# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented). No inscription
text has been recorded for this place; the plaque above the gate stays a plain panel.

"Build log 15 Dec" = `briefs/2026-12-15-progress-before-refine.md` (pass 2). "Code" = a value chosen in
`src/scenes/falak-ol-aflak*` after the photos, its basis not recorded beyond the comment.

## The place

| Fact | Value | Source |
|---|---|---|
| Coordinates | 33.4837 N, 48.3535 E | `src/places.js` (checked against a map search and Wikipedia in the site research log) |
| Period | Sasanian (224–651), approximate; much of the present walls and towers from Safavid and Qajar rebuilding and 20th-century restoration | `src/places.js` (the Sasanian date also in https://en.wikipedia.org/wiki/Falak-ol-Aflak) |
| Other name | Shapurkhast Castle («دژ شاپورخواست») | https://en.wikipedia.org/wiki/Falak-ol-Aflak ; https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Foundations | about 300 × 400 m | https://en.wikipedia.org/wiki/Falak-ol-Aflak |
| Height with the hill | up to 40 m above the surrounding area | https://en.wikipedia.org/wiki/Falak-ol-Aflak |
| Built area | about 5,300 m² | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Towers (today) | 8 | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Courtyards | 2: first 22.5 × 31 m, second 21 × 29 m, four towers round each | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Merlons | about 300 | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Tallest wall | 23 m above the hill's surface | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Well | nearly 40 m deep, cut through rock, reaching the Golestan spring | https://fa.wikipedia.org/wiki/فلک‌الافلاک |
| Outer rampart | two-layered, twelve towers; two survive, NW and SW of the fortress | https://en.wikipedia.org/wiki/Falak-ol-Aflak |
| National Heritage list | no. 883, 10 Mehr 1348 | https://fa.wikipedia.org/wiki/فلک‌الافلاک |

## Measured from the photos

| Fact | Value | Source |
|---|---|---|
| Big corner tower, lower tier | height / width 0.51 | build log 15 Dec: measured from photo itto-ghaleye-falakolaflak-khoramabad.jpg |
| Big corner tower, upper tier | base 0.77 × the lower tier's; top / base 0.83 | build log 15 Dec: same photo |
| Big corner tower, whole | height / width about 1.06 | build log 15 Dec: same photo |
| Day colours | castle lit #886948, in shade #7a5b3b; stone base #715d41; ivy #464826; rock #9f8f5a | build log 15 Dec: sampled from itto-ghaleye-falakolaflak-khoramabad.jpg |
| Night colours | walls #823e0a to #974808; hot spots #f2d543; crowns #4b1b06 | build log 15 Dec: sampled from itto-night-view-falakol-aflaak-castle-khoramabad.jpg |
| Plan of the hill top and castle | taken from the aerial photos | build log 15 Dec: refs3/a35-1.jpg and itto-falakolaflak-shapurkhast-citadel.jpg |

## Sizes used in the scene (code, after the photos)

| Fact | Value | Source |
|---|---|---|
| Hill top above the park | 32 m | code (`G0`) |
| Plateau | rounded rectangle, centre (-6, -26), half-sizes 64 × 24 m, corner radius 14 m | code |
| Big corner tower | lower tier r 10.8 → 10.15 m over 10.2 m, a recessed course 0.3 m deep at 3.6–4.15 m; upper tier r 8.1 → 6.4 m (top/foot 0.79), kept at 8.1 m on its right flank (the straight return); total height 25 m | itto-ghaleye-falakolaflak-khoramabad (upper tier 250 / 310 px = 0.80, right edge vertical); itto-night-view (dark course on the skirt) |
| Slim tall tower (left) | r 5.7 → 4.25 m (top/foot 0.75), h 25 m | itto-ghaleye: 145 / 195 px = 0.74 |
| Far left tower | r 4.7 → 3.6 m, h 18 m | taper as the slim tower |
| Big round tower right of the gate | r 8.5 → 6.7 m, h 17.5 m; crown about 8 m below the big tower's | itto-ghaleye: crown at y 260 vs 115 px; itto-falak-ol-aflak-citadel-2019 (taper ~0.79) |
| NE corner tower | r 6.2 → 4.9 m, h 16 m | code |
| Gate block | 6.9 m wide, 16.6 m high, 0.8 m proud of the curtain, butting into the right tower; window panel 4.7 m wide at 8.4–14.4 m with two latticed windows 1.3 × 3.1 m and two pointed hoods; portal 3.5 m wide, 5.95 m high, arched door 2.5 × 5.1 m, carved pediment | itto-ghaleye (90 px vs the tower's 240 px for ~17 m = ~6.4 m); itto-falak-ol-aflak-citadel-2019 (layout) |
| Curtain walls | 16–22 m high on a stone footing 3.2–7 m | code |
| Merlons | 0.78 m wide, 0.6 m gap, 1.08–1.30 m high, round-headed | itto-falak-ol-aflak-citadel-2019 |
| Brick | course 7.5 cm (brick and joint), face 24 cm; deep levelling joint every 14 courses; courses wander ±8 cm; a few irregular broad dark bands (no fixed period); square-edged restoration patches | `textures.js`; pb-111040043, itto-night-view |
| Rubble stone | angular stones in rough rows; a broken, wavy brick levelling course every 2 m | `textures.js`; itto-night-view |
| Ramp retaining wall | about 153 m long, 2.8–3.4 m above the slope; buff limestone blocks 0.25–0.35 m high, 0.4–0.9 m long | code; `textures.js` |
| Lanterns | every 15 m on the ramp, every 17 m along the park path | code |
| Castle colour, lit drum by day | ours (115, 87, 60) sRGB vs photo (127, 95, 63); was (93, 67, 31) | itto-ghaleye-falakolaflak-khoramabad, region 600–780 × 150–320 px |
| Landing before the gate | x 9–38 m, z −3 to 7.5 m, at the hill top level; block retaining wall with a 0.85 m parapet | itto-falakolaflak-shapurkhast-citadel (aerial) |
| Night uplights | a ring round each drum's foot (about one per 2.3 m) and along the big tower's step; cool-white bollards along the road | a35-2 (aerial night) |

## Site map
The map is `src/scenes/falak-ol-aflak/sitemap.js` (format: `src/lib/sitemap/README.md`). Fit of the scene to the earth:

| Item | Value | Source |
|---|---|---|
| True outline | about 92 m (NW–SE) × 87 m, two courts 19.2 × 31 m and 22.5 × 30 m on the NW–SE axis | OpenStreetMap relation 9202596 (measured from its ways) |
| Scene frame | `north` 174° (the set camera looks a little east of south), origin 33.483938 N, 48.353191 E, alt 1190 m, scale 1 | least-squares fit (rotation and shift, true scale) of the scene's five towers to the OSM outline's towers: great tower ↔ the north tower, slim ↔ the NE tower, far left ↔ the E tower, right ↔ the W tower, back ↔ the WSW tower |
| Fit residuals | 8 m (the round tower by the gate), 19 m (great tower), 25 m (slim), 29 m (far left), 39 m (back) | the same fit |
| Set camera on the earth | about 33.48512 N, 48.35252 E: north-west of the castle by the main street and the foot of the footpath up the hill | scene (22, 5, 108) through the fit |
| Park level | ~1190 m; hill top ~1209 m (SRTM 30 m; the scene puts the courts 32 m above the park) | SRTM via opentopodata |

The scene's castle is broader than the real one (its front, far left tower to back tower, spans ~140 m against ~87 m),
so the map shows both: the scene's towers and walls (built, outside only) and the true plan with its courts (not built
yet). A later pass that builds the inside should move the towers to the true plan.
