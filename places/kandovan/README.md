# «کندوان» — Kandovan

- **Persian / English:** «کندوان» / Kandovan (as in `src/places.js`); county and city «اسکو» / Osku
- **Province / country:** «آذربایجان شرقی» / East Azerbaijan, Iran
- **Scene:** `src/scenes/kandovan.js`, parts in `src/scenes/kandovan/`
- **Live:** https://orapom.github.io/iran-scenes/kandovan/
- **State:** built; rebuilt on the true plan and walkable since 22 Dec 2026 (pass 4)

## What it is
Kandovan is a lived-in cliff village on the slopes of Mount Sahand, south of Tabriz near Osku. Its oldest homes are
dug into tall cones of soft volcanic tuff (locally «کران», karan) left when wind and rain cut into the ash of the
volcano; ordinary flat-roofed houses of rubble, mud and brick climb the slope between and below the cones. Tradition
says people fled here from the Mongol raids. It is one of the few rock villages in the world still lived in.

کندوان روستایی صخره‌ای و هنوز مسکونی در دامنهٔ کوه سهند، نزدیک اسکو و جنوب تبریز است. خانه‌های کهن آن در دل
مخروط‌های بلند توف آتشفشانی (کَران) کنده شده‌اند که باد و باران از خاکستر آتشفشان سهند تراشیده است؛ خانه‌های بام‌صاف
سنگی، گلی و آجری در میان و پایین این مخروط‌ها بر شیب بالا می‌روند. روایت‌ها می‌گویند مردم در زمان یورش مغول به این
صخره‌ها پناه آوردند.

## The viewpoint and why
Across the stream from the village, on the rise by the road's bend on the south bank, looking north-east: the spot of `c66.jpg` and near that of
`a-Kandavan-village-22.jpg`. The trees of the stream fill the foot of the picture, the street and houses climb behind
them, then the belt of cones, the pale ash and the dry hill of Sahand. Solved from the photograph (NOTES.md). On a phone the
view turns 6° to the right and a little up, onto the middle of the rock.

## How it is built
Everything stands in one frame at true size (`plan.js`), on one ground (`heights.js`).

| Part | File | How |
|---|---|---|
| the plan: streets, lanes, stream, rock belt, roofs, trees | `plan.js` | OpenStreetMap, satellite view |
| heights | `dem.js`, `heights.js` | elevation data, with streets, lanes, yards and the stream's bed cut in at 1 m |
| ground | `land.js` | one mesh, coloured by cover, sheep tracks and tufts in the shader |
| the cones | `karan.js`, `karan-data.js`, made by `gen/karan.mjs` | a distance field of 454 cones, meshed by surface nets, occlusion baked |
| fronts of the rock homes | `niches.js` | walls, doors and windows set in the niches the generator cut |
| the home one can enter | `home.js` | front, hewn room, carpets, korsi, kitchen, shelves |
| houses and shops | `houses.js`, `walls.js`, `openings.js`, `geo.js` | walls with real openings, uneven roofs, balconies, yard walls |
| lanes, poles, wires, terrace walls | `lanes.js` | a stone tread for each riser climbed |
| stream and bridges | `river.js` | |
| trees, stones, cars, people | `trees.js` + `trees3d.js`, `stones.js`, `cars.js`, `folk.js` | instanced |
| night lamps | `lights.js`, `mats.js` | lamp light baked per vertex |
| site map | `sitemap.js` | from the same plan |

`node src/scenes/kandovan/gen/karan.mjs` makes the rock again; run it after any change to `plan.js` or `heights.js`.

## Day and night
The light follows the real sun, with shadows drawn again when it has moved. By night sodium and white lamps make pools along the street, lanes
and foot of the rock, one group of cones is lit magenta, and about a third of the windows glow; the crowns of the rock and the hill stay dark.

## Eras
`today` only.

## Known gaps
- Only one home can be entered; the houses, shops and other rock homes are closed and empty.
- Single cones do not match single real ones: only their belt, size and density do. 95 houses are estimated.
- The rock hotel, the tuff outcrop west of the village, and the mosque and bath are not built (the first two are on the map as unbuilt).
- No animals (donkeys, goats, hens), no market goods beyond crates; only those on the main street walk.
- Meadow and thickets before the viewpoint are plain, and the cars are simple. Rough steps sit unevenly in the ground in places.
- Frame time: 9-14 ms at 2560×1600 on a machine busy with other work, about the same as the old scene measured beside it; not yet measured on an idle one, so the 6 ms budget is unconfirmed.

## Frame time
22 Dec 2026, 2560×1600 headless, on a machine with a load average near 28, so only the comparison counts: the old scene 13.7-24.7 ms
(least 10.3), this one 13.0-22.0 ms (least 9.3). Phone 375×812: 5.8-8.7 ms. Start-up 1.4-2.1 s against the old scene's 1.7-2.4 s.

## History of the place
Kandovan lies in the foothills of Mount Sahand in Osku County, East Azerbaijan; its homes are cut into non-welded
ignimbrites (ash-flow tuffs) from Sahand's eruptions, the same kind of rock as the cave homes of Cappadocia
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). The rock cones are called karan locally. When the village
was first dug is not known for certain: it is usually dated to the late 13th or early 14th century, with claims of
older use ([History Hit](https://www.historyhit.com/locations/kandovan-village/)). A local account says its people
came from a nearby ruined village to escape a Mongol attack ([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)).
The village is still lived in: the census counted 601 people in 2006, 586 in 2011 and 450 in 151 households in 2016
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). In recent times it has also become a tourist destination
([Wikipedia](https://en.wikipedia.org/wiki/Kandovan,_Osku)). Photos:
[Commons category Kandovan](https://commons.wikimedia.org/wiki/Category:Kandovan).

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs kandovan`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
