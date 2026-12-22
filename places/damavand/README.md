# «قله دماوند» — Mount Damavand

- **Persian / English:** «قله دماوند» / Mount Damavand  (as in `src/places.js`; county «آمل» / Amol)
- **Province / country:** «مازندران» / Mazandaran, Iran
- **Scene:** `src/scenes/damavand.js`, parts in `src/scenes/damavand/`
- **Live:** https://orapom.github.io/iran-scenes/damavand/
- **State:** built; walkable and flyable at true scale (pass of 2026-12-22).

## What it is
Mount Damavand is the lone, nearly symmetrical stratovolcano of the central Alborz, the highest peak in Iran and the
highest volcano in Asia. The scene shows it from the Lar plain in early summer: the snow-streaked cone behind grassed
foothills with grey limestone cliff bands, a meadow of buttercups, poppies and purple and white flowers, the Lar river
winding across the middle distance, brown volcanic boulders, pink-flowering thorn cushions and a flock of sheep.

کوه دماوند آتشفشانی تنها و تقریباً متقارن در البرز مرکزی و بلندترین قلهٔ ایران و بلندترین آتشفشان آسیاست. این صحنه
دماوند را از دشت لار در آغاز تابستان نشان می‌دهد: مخروط برف‌پوش پشت تپه‌های پوشیده از علف با نوارهای صخره‌ای آهکی،
چمنزاری از آلاله‌های زرد، شقایق و گل‌های بنفش و سفید، رود لار که در میانهٔ دشت پیچ می‌خورد، تخته‌سنگ‌های آتشفشانی
قهوه‌ای، بوته‌های خاردار گل‌صورتی و گلهٔ گوسفند.

## The viewpoint and why
The camera stands 1.65 m above the Lar plain at 35.90132° N, 51.99058° E, 2,506 m above the sea, on the terrace over
the Delichai river a little way from the Lar dam, looking north-east (bearing 50°) with a 40° field of view. The summit is 12.3 km
away, 11° right of the axis and 14° up. The spot was found on 2026-12-22 by fitting the skyline of `refs/r1.jpg` to
the elevation data (it matches within about 0.4°); `refs/refs3/fl_fl1_13.jpg` is taken from nearly the same place. On
portrait screens the camera turns up to 10° to the right, towards the cone.

## How it is built
Everything is at true scale and in its true place: metres, the viewpoint at the origin, −z along bearing 50°, y = height
above the sea − 2,500 m. The land is real elevation data; what the data is too coarse to hold is added by rule.

| Part | File(s) | How |
|---|---|---|
| entry, lights, camera, explore | `src/scenes/damavand.js` | light from the shared sky's real sun or moon; own glare sprite; walk, climb and fly over 18 × 25 km |
| elevation data | `damavand/data/dem.js`, `decode.js` | 19 × 27 km at 36 m and 90 × 90 km at 250 m, packed (591 KB); made by `damavand/dem/make.py` |
| rivers, roads, paths, lakes | `damavand/data/lines.js`, `waters.js` | real lines (OpenStreetMap, © OpenStreetMap contributors, ODbL) |
| heights | `damavand/heights.js` | made on the graphics card in three nested squares (44 m, 10 m and 1.5 m a texel, the finest following the visitor): the data's smooth curve, gullies down the real slopes, the volcano's ribs, river beds, road treads; read back for walking |
| mesh | `damavand/land.js` | a quadtree of one instanced grid, squares doubling with distance, gliding into each other |
| what it is made of | `damavand/material.js` | per pixel by height, slope, hollows and place: meadow, pasture, rock bands, the Delichai bluffs, western limestone, volcanic scree, snow in the gullies, sulphur, roads, water |
| shadows | `damavand/shadow.js` | marched over the heights toward the sun or moon, again when it has turned 1.5° |
| grass, flowers | `damavand/grass.js`, `flowers.js` | instanced tufts, poppies and others in drifts, buttercups |
| what grows and lies underfoot elsewhere | `damavand/turf.js` | a tile of plants and stones that repeats round the eye, placed on the graphics card by the ground's height, slope, water, roads and snow |
| cushion plants | `damavand/cushions.js` | gavan and thyme: domes of separate leaf sprays |
| third camp: the new hut | `damavand/camp/hut.js`, `materials.js`, `shapes.js` | outside and inside on two floors: dining hall, rooms, kitchen, dormitories, stair; rooms are lit by their windows by day and lamps at night |
| third camp: old shelter, tents | `damavand/camp/old-shelter.js`, `tents.js`; put together by `camp/index.js` | on their mapped ground; built when the visitor first comes within 700 m |
| summit crater | `damavand/heights.js`, `material.js`, `crag.js`, `fumaroles.js` | the bowl and its rim path, snow under the eastern crag, ash, sulphur, steam |
| site map | `damavand/sitemap.js` | the whole walkable ground with relief, waters, roads, paths, camps; the hut room by room |
| boulders, sheep | `damavand/props.js` | fractured blocks; 34 grazing sheep |
| textures, noise, haze, wind | `damavand/textures.js`, `noise.js`, `shade.js` | made at start-up (no photos) |

## Day and night
The shared sky (`src/lib/sky.js`) with its real sun and moon; the land's shadows follow them. At night colours fade
toward blue-grey, the meadow most, the snow least. No artificial lights in the
opening view; at the third camp the hut's windows and some of the tents are lit at night.

## Eras
`today` only (a natural place).

## Known gaps
- Not built yet (hatched on the site map): the Simorgh, Takht-e Fereidun, 5000 and 4000 shelters, the mosque, the
  shrine, the villages, ranger stations and sheepfold, the northern glaciers. The Lar dam is neither built nor mapped yet.
- The hut's room plan behind the dining hall is a likely one, not a surveyed one; its heights are estimated from photos.
- The old shelter is outside only and plain, for want of a close photo. No people in the camp yet.
- The elevation data smooths cliffs and narrow gorges; the crags of the western ranges are rounder than in the photos.
- The snow is a rule (height, hollows, aspect) for June, not a copy of one year's snow.
- Sheep are simple and not from a shared library.
- None of the 198 older reference images has a recorded URL (see `SOURCES.md`).

## Frame time
2026-12-22, headless at 2560 × 1600 on a busy machine (load 20–30, not the budget's conditions), alternating with the
version it replaced: new 18–28 ms, old 20–22 ms; phone 6–7 ms; start-up 1.0–2.0 s against 3.5–4.1 s. The earlier version measured 8.4 / 9.0 ms day /
night on a quiet machine. Later the same day the land's mesh was made
lighter (3.8 instead of 4.3 million triangles in the opening view, no visible difference); the graphics card was shared
with other work then, so no fair figure exists: 12 ms was the best run before the change. Over the 6 ms budget as far as
is known; still to be measured on a quiet machine.

## History of the place
Damavand is a stratovolcano in the central Alborz, about 5,610 m high by the figure the English Wikipedia uses (the
Persian Wikipedia gives 5,671 m; published heights differ). It is the highest peak in Iran and Western Asia and the
highest volcano in Asia, crowned by a small crater with sulphur deposits and a fumarole near the summit
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand)). Volcanic activity began about 1.8 million years ago, the
present cone grew over the last ~600,000 years, and the last eruption was around 5300 BCE in the Holocene
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand); `src/places.js`). In the Shahnameh the mountain holds
magical powers, and the tyrant Zahhak is chained in a cave in it by Fereydun; in another legend Arash the archer shot
his arrow from its top to fix the border between Iran and Turan
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand),
[ویکی‌پدیا](https://fa.wikipedia.org/wiki/قله_دماوند)). The first recorded ascent is given as 905, by Abu Dolaf
([Wikipedia](https://en.wikipedia.org/wiki/Mount_Damavand)). It was named a national natural monument in 1381 SH
(2002) and was the first natural site registered on Iran's national heritage list; the Persian Wikipedia gives two
different dates for that listing (1386 and 1387 SH)
([ویکی‌پدیا](https://fa.wikipedia.org/wiki/قله_دماوند)). The Lar plain in front of it lies in Lar National Park, "at
the foot of Mount Damavand", a national park since 1976 and protected area since 1982, with the Lar dam and reservoir
inside it ([Wikipedia](https://en.wikipedia.org/wiki/Lar_National_Park)). The mountain is shown on the reverse of the
Iranian 10,000 rial banknote. Photos: [Commons category](https://commons.wikimedia.org/wiki/Category:Mount_Damavand).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs damavand`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
