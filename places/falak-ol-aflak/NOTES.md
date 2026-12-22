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

## The plan
Source: the measured ground plan in a Persian journal paper on the castle, fig. 5 (24 numbered rooms),
https://ensani.ir/fa/article/download/598989 . Read at 7.0 pixels to the metre.

| Fact | Value | Source |
|---|---|---|
| Scale check | courts 22.5 × 31 m and 21 × 29 m come out right; the mapped outline fits at a scale of 1.0006, 0.7–4 m off | the paper's plan; OpenStreetMap relation 9202596 |
| Towers | eight; tower n's centre and radii in `plan.js` (great tower 8: r 9.35 m at the foot, 5.15 m under the merlons) | the plan; itto-ghaleye; itto-falakolaflak-shapurkhast-citadel |
| Rooms | `rooms-plan.js`: 37 rooms and the openings between them | the plan |
| Set camera | eye 17 m below the first court, pitch 6.9°, 23° vertical field, 93 m from the great tower | solved from itto-ghaleye; towers within 3 px |

## Heights
Metres over the first court's paving (the scene: +19 m).

| Fact | Value | Source |
|---|---|---|
| Gate sill / arch top | −4.6 / −2.0 | itto-ghaleye, itto-falak-ol-aflak-citadel-2019 |
| Second court / its room floors | +1.9 / +2.6 | wm022, wm031 (steps counted) |
| Low roof / main roof | +4.6 / +6.5 | the aerial photo's camera solved against the plan |
| Great tower | foot −9.7, step −1.1, merlon tops +7.6 | itto-ghaleye |
| Merlons | about 0.75 m wide, 0.4 m gap, 1.15 m high, about 300 | itto-ghaleye, the count in Persian Wikipedia |
| Stone foot of the walls | about 5.5 m | itto-ghaleye |

## The gate
A bay 4.4 m wide; pointed hood over the arch, a tile medallion above it whose drawing is not legible in any photo (left
plain), two latticed windows at +0.7 to +3.3 m. Source: itto-ghaleye, itto-falak-ol-aflak-citadel-2019.

## The courts
Paving of cut stone with brick bands; a raised stone pool in each; a long covered drain before the first court's high
front, which has tall windows in shallow blind arches and rain pipes; corner gateways with stairs rising straight behind
the north-east one. Uplights at the foot of the fronts and white floods on the eaves by night. Source: wm022, wm031, wm065.

## The rooms
Bare brick barrel vaults on transverse arches, wide halls with a line of pillars and two vaults, timber lattices in the
windows, glass cases of the museum. Springing about 2.2 m, crown about 3.4 m. Source: wm027, wm066 and the plan.

## The passages
Lobby (hashti) with a low vault, ramp of about 1:7 into the first court, corridor and lane to the second court, stair 15
of the plan to the roof. Source: the plan; wm027. The well: 2.75 m square, 41 m deep (the paper).

## Site map
The map is `src/scenes/falak-ol-aflak/sitemap.js` (format: `src/lib/sitemap/README.md`). Fit of the scene to the earth:

| Item | Value | Source |
|---|---|---|
| Fit | `north` 165° (the set camera looks south-south-east), origin 33.484066 N, 48.353094 E, alt 1190 m, scale 1 | rigid fit of the plan's two courts (8 corners) to OpenStreetMap's ways 662019237 and 662025734 |
| Residuals | 1.1–3.1 m at the corners | the same fit |
| Park level | ~1190 m; hill top ~1209 m, as in the scene (19 m) | SRTM 30 m via opentopodata |

The map draws the castle from the scene's own plan, so both agree.
