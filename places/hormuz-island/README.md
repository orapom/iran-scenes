# «جزیره هرمز» — Hormuz Island

- **Persian / English:** «جزیره هرمز» / Hormuz Island (town «هرمز» / Hormuz; as in `src/places.js`)
- **Province / country:** «هرمزگان» / Hormozgan, Iran; county Bandar-Abbas (Qeshm in the 2019 division)
- **Scene:** `src/scenes/hormuz-island.js`, parts in `src/scenes/hormuz-island/`
- **Live:** https://orapom.github.io/iran-scenes/hormuz-island/
- **State:** built (kinds `sea`, `nature`)

## What it is
Hormuz is a small island (about 42 km²) in the Strait of Hormuz, a salt dome that pushed up through the sea bed and
brought with it the coloured rocks of the Hormuz Series: red iron-oxide soil, ochre, white salt and gypsum, dark
volcanic stone. The scene is the whole island at its true plan and heights. It opens on the red beach of the south coast:
a slope of maroon soil and broken rock over a strand of pink-tan sand, dark cobbles at the waterline, surf stained red by
the soil it washes off, a crag with white salt, an ochre hill, and a headland with a lone rock pinnacle. By night the
breaking waves glow with plankton (sea sparkle). In explore mode you can walk or fly over all of it.

جزیره هرمز جزیره‌ای کوچک (حدود ۴۲ کیلومتر مربع) در تنگه هرمز است؛ گنبدی نمکی که از کف دریا بالا آمده و سنگ‌های
رنگین سری هرمز را با خود آورده است: خاک سرخ اکسید آهن (گلک)، اخرای زرد، نمک و گچ سفید و سنگ‌های تیرهٔ آتشفشانی. این
صحنه همهٔ جزیره را با نقشه و بلندی‌های واقعی نشان می‌دهد و از ساحل سرخ در کرانهٔ جنوبی آغاز می‌شود: شیبی از خاک سرخ بر
فراز ماسهٔ صورتی، قلوه‌سنگ‌های تیره در لب آب، موج‌هایی که از خاک سرخ رنگ گرفته‌اند، صخره‌ای با رگه‌های نمک، تپه‌ای
اخرایی و دماغه‌ای با ستونی سنگی. در شب موج‌ها از پلانکتون‌های درخشان می‌درخشند. می‌توان در همه‌جای جزیره راه رفت و پرواز کرد.

## The viewpoint and why
Day: on the red mound at the beach's western end, 23 m above the sea, looking east (bearing 95°) along the strand with the
sea on the right, as the travel photo `refs2/x62.jpg` and n07 were taken; it holds the red soil, the red surf and the
coloured hills in one frame (`DAY` in `hormuz-island.js`). Night: the camera glides down onto the strand by the water
(`NIGHT`) so the glowing surf is near; the phone stands at the water's edge.

## How it is built
All procedural: no image files. True metres; x = south, z = west (NOTES.md).

| Part | File(s) | How |
|---|---|---|
| scene, light, cameras, night lamps | `src/scenes/hormuz-island.js` | the light comes from where the sun really stands; shadow map redrawn only when something changes; ground tiles follow the eye |
| island data | `island-data.js`, made by `gen/make-island.py` | Copernicus elevations; OpenStreetMap coast, roads, outlines |
| heights | `terrain.js` | elevations + coast distance, beach profiles, levelled roads, rock shelves, erosion and broken rock below 30 m |
| colours and soils | `geology.js` | zones read off the satellite view and photos; rings round the dome |
| ground | `land.js` | quadtree of tiles, 0.25 m near to 128 m far; per-pixel soil, salt crust, beds, beach, swash, sparkle |
| sea | `sea.js` | one plane; distance offshore baked from the coast; red plume, breakers, foam, moon path, sparkle |
| rocks | `rocks.js` | instanced fractured blocks, chips, cobbles, shelf and reef rocks |
| pinnacle | `pinnacle.js` | the headland's tooth |
| ships | `ships.js` | hulls at anchor on the horizon |
| visitors | `people.js` | from `src/lib/people.js` |
| the castle | `castle/site.js` (plan), `castle/masonry.js`, `castle/castle.js`, `castle/church.js`, `castle/cistern.js` | ruined rubble walls raised from the plan; the church and the cistern can be entered |
| the town | `town/houses.js`, `town/harbour.js`, `town/majara.js`, `town/yard.js`, `town/windows.js` | houses along the real streets, breakwaters, piers and boats, the Majara domes, the red yard's stalls and three-wheelers, lit windows |
| plants and stones | `plants.js`, `roam.js` | acacia, salt bush, mangrove, palm; scattered round the eye by what the ground carries |
| what is built, when | `settlements.js` | makes each place when a visitor comes near; what explore mode stands on and bumps into |
| site map | `sitemap.js`, made by `gen/make-sitemap.mjs` | the whole island, north up |

Debug: `?debug=1&cv=east,north,height,yaw,pitch` (yaw 0 = east, + right) moves the opening view; `window.__hormuz`.

## Day and night
Day: the real sun over the south sea lights the south-facing slopes. Night: the moon, ships' lamps, and sea sparkle that
lights breaking crests, the swash edge and the waterline stones in torn, brief patches. Visitors go home at dusk.

## Eras
`today` only.

## Known gaps
See the top entry of CHANGELOG.md ("Left").

## Frame time
Opening view at 2560×1600 headless, best of three interleaved runs beside the version before this pass, on a machine under
heavy load (load average ~20–30): day 8.0 ms (before: 8.0–10.1), night 7.7 ms (before: 7.1). That is above the ~6 ms budget;
not re-measured on a quiet machine. Start-up 0.8–1.4 s.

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
