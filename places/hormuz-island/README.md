# «جزیره هرمز» — Hormuz Island

- **Persian / English:** «جزیره هرمز» / Hormuz Island (town «هرمز» / Hormuz; as in `src/places.js`)
- **Province / country:** «هرمزگان» / Hormozgan, Iran; county Bandar-Abbas (Qeshm in the 2019 division)
- **Scene:** `src/scenes/hormuz-island.js`, parts in `src/scenes/hormuz-island/`
- **Live:** https://orapom.github.io/iran-scenes/hormuz-island/
- **State:** built (kinds `sea`, `nature`)

## What it is
Hormuz is a small island (about 42 km²) in the Strait of Hormuz, a salt dome that pushed up through the sea bed and
brought with it the coloured rocks of the Hormuz Series: red iron-oxide soil, ochre, white salt and gypsum, dark
volcanic stone. The scene shows the red beach on the island's west coast: a crimson slope of soil, salt crust and
broken rock running down to pale pink-tan sand, a dark cobble band at the waterline, surf stained red by the soil it
washes off, and ahead a big ochre headland with a lone rock pinnacle. By night the breaking waves glow with
plankton (sea sparkle). It is a real place, not an imaginary one.

جزیره هرمز جزیره‌ای کوچک (حدود ۴۲ کیلومتر مربع) در تنگه هرمز است؛ گنبدی نمکی که از کف دریا بالا آمده و سنگ‌های
رنگین سری هرمز را با خود آورده است: خاک سرخ اکسید آهن (گلک)، اخرای زرد، نمک و گچ سفید و سنگ‌های تیرهٔ آتشفشانی. این
صحنه ساحل سرخ در کرانهٔ غربی جزیره را نشان می‌دهد: شیبی از خاک سرخ، پوستهٔ نمک و سنگ‌های شکسته که به ماسهٔ صورتی
می‌رسد، نواری از قلوه‌سنگ تیره در لب آب، موج‌هایی که از خاک سرخ رنگ گرفته‌اند و در دوردست دماغه‌ای اخرایی با ستونی
سنگی. در شب موج‌ها از پلانکتون‌های درخشان می‌درخشند.

## The viewpoint and why
Day: on the red slope about 8 m above the beach, looking north along the shore with the sea on the left
(`V = { x: 26, z: 30, h: 2.5, yaw: -16, pitch: -12 }`, fov 46). It is the travel photo `refs2/x62.jpg` mirrored: that
photo looks south along the same strand with the sea on the right; `x42` and `x45` show the same stretch. The view
along the red beach was chosen in pass 1 and kept by every review because it holds the three things the island is
known for in one frame: the red soil, the red surf and the coloured headland. The camera was raised onto the slope
(pass 3, round 1) because from the strand the beach filled half the frame as a plain sheet.

Phone (aspect < 0.8): the same spot turned 3° right and 2° further down so the headland, pinnacle and surf stay in
frame. Night: the camera glides down onto the strand a few metres from the water (desktop `x 1, z 22, h 2.0,
yaw -36, pitch -13`; phone `x -2.5, z 20, h 1.8, yaw -14, pitch -15`) so the glow is near and large.

## How it is built
All procedural: no image files; every texture is generated at start-up. Terrain is analytic (functions), not from
an elevation dataset.

| Part | File(s) | How |
|---|---|---|
| scene, light, night lamps | `src/scenes/hormuz-island.js` | Day and night viewpoints with the glide; sun/moon light aimed from the engine's disc; own tight glare; sky and haze colours; mainland coast, road, port, tower and boat lamps as one additive `Points` draw. |
| lay of the land | `src/scenes/hormuz-island/coast.js` | Shoreline as a Catmull-Rom curve through hand-placed points read off the photos and the map; beach width, slope height, gullies, scree fans, beds, headland rise, knoll for the pinnacle. |
| ground | `src/scenes/hormuz-island/land.js` | Polar grid centred on the camera; patched `MeshStandardMaterial`: sand, wet sand and swash film, footprints, cobble band, soil with pits and grit, salt crusts, beds, biplanar detail at 3 scales, plankton glow on the swash by night. |
| sea | `src/scenes/hormuz-island/sea.js` | One plane, `ShaderMaterial`; distance offshore from a 512² texture baked from the coastline; red turbid plume, broken foam lines, whitewater, backwash, sun glints, moon path, plankton flashes. |
| rocks | `src/scenes/hormuz-island/rocks.js` | Instanced displaced meshes seated in the ground: big blocks, bedrock ribs, mid stones, chips, basalt cobble spills, waterline cobbles, swash stones that glow by night, rock shelves at the headland, the pinnacle. |
| people | `src/scenes/hormuz-island/people.js` | 15 day visitors, simple capsule figures with swinging limbs; hidden by night. Not yet from `src/lib/people.js`. |
| textures | `src/scenes/hormuz-island/textures.js` | Tiling 512² RGBA noise sheet and its normal map. |
| noise | `src/scenes/hormuz-island/noise.js` | Seeded 2D simplex noise and fractal sums. |

Shadows: a static 4096² PCF map redrawn only when the light moves. Debug: `?debug=1` logs start-up times and exposes
`window.__hormuz`; `?debug=1&cv=x,z,h,yaw,pitch` overrides the viewpoint.

## Day and night
Day: a high sun (42°) behind and to the left of the camera lights the scene, so the sea reads deep blue with only
scattered glints as in x62; the engine's sun disc stays up-left over the sea (the brief wants it in frame), so disc and
light are deliberately apart. Night: the light swings to the moon, which lays a narrow broken path on the far water;
plankton (sea sparkle) light the breaking crests, the swash edge, sparks stranded in wet sand and the waterline
stones, in brief patchy flashes rather than a band; five boats show lamps; the mainland lights lie 11–20 km off along
the horizon; visitors are hidden. No true night photo of the red beach was found; the night was judged from sunset
photos, plankton photos from other Hormozgan shores, and the brief.

## Eras
`today` only (the scene file has no `eras`).

## Known gaps
- The near slope is still smoother and less blocky than x62's broken rubble; lying slabs read as flat plates up close.
- The ochre headland has white bands that x62's olive-ochre hill lacks.
- The sun disc stands over the sea while the light comes from behind, so there are few glints under the disc.
- The night phone view shows the glow as a thinner band so the headland fits.
- Beach cusps along the swash not done; not checked at device pixel ratio 1.
- The last outside review (`reviews/2026-12-20-codex-codex.md`, after round 2) is not addressed yet: craggy headland
  shoulders and a short rock tooth instead of a smooth post, dark rock clusters and a bedrock shelf in the shallows,
  night glow at individual breaks, gritty mottled rock, finer mixed gravel, a diffusing plume, more room on the phone.
- Terrain is analytic, not from an elevation dataset; plant and plankton species are not sourced with URLs (the
  plankton research URLs were not recorded).
- Header comments in `hormuz-island.js` and `coast.js` describe earlier passes; the pinnacle height is recorded as both
  ~26 m and 34 m.
- People are scene-local, not from `src/lib/people.js`.

## Frame time
Heavy round 2 (20 Dec 2026, build log `briefs/2026-12-20-progress.md`): 2560×1600 headless, min/median of 9×20 frames,
on a machine shared with other workers: day 7.4 / 7.5 ms, night 6.8 / 6.9 ms; phone 3.8–5.5 ms; start-up 0.9–1.1 s.
Above the ~6 ms budget; not re-measured on the reference machine (M3 Pro). About 1.05 M triangles after round 1.

## History of the place
The island was known to the ancient Greeks as Organa and in the early Islamic period as Jarun; it took the name
Hormuz from the harbour town of Ormus on the mainland ([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island)).
Around 1300 the ruler of that town moved his residence to the island to escape raids, and the island town became the
seat of a minor principality on both sides of the strait ([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island)).
The Portuguese took the island in 1507 and built the Fort of Our Lady of the Conception on its northern tip
([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island), [Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هرمز)).
An Ottoman fleet besieged it in 1552. In 1622 Persian forces with English ships besieged the fort for ten weeks and
the Portuguese surrendered after more than a century on the island
([Persian Wikipedia](https://fa.wikipedia.org/wiki/جزیره_هرمز)). Shah Abbas I then built up the mainland port of
Bandar Abbas instead; Hormuz declined and was left mostly to fishermen, exporting small amounts of rock salt and iron
oxide used as ships' ballast ([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island)). Geologically the island is a
salt diapir of very old sea-salt deposits that rose over a long time; its red ochre, called «گلک» (golak) locally, is
used in art and cooking and draws visitors, and its overuse led the Department of Environment to protect it
([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island)). The island is about 42 km² with roughly 6,000 people
([Wikipedia](https://en.wikipedia.org/wiki/Hormuz_Island)). Photos: the
[Commons category](https://commons.wikimedia.org/wiki/Category:Hormuz_Island).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs hormuz-island`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
