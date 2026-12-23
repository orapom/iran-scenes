# «تنگ تیکاب» — Tang-e Tikab

- **Persian / English:** «تنگ تیکاب» / Tang-e Tikab; the park in it is «پارک کوهستانی طالقانی» / Taleghani Park
- **Province / country:** Fars, Kazerun
- **Scene:** `src/scenes/tang-e-tikab.js`, parts in `src/scenes/tang-e-tikab/`
- **Live:** https://orapom.github.io/iran-scenes/tang-e-tikab/ (once published)
- **State:** fifth pass (23 December 2026): the park's north-west half and the promenade of Abshar Boulevard, the playground after the satellite picture, the rock face over the big cave

## What it is
A short limestone gorge in the mountain above Kazerun, with a park of 1997 at its mouth: a grove, a round pool, a pumped
waterfall, a stepped walk, and two great caves facing each other across a paved plaza. The big one (Tikab cave, national
list no. 9827, registered in 2003 with the shelters round it) was lived in, by local accounts, in the late Old Stone Age and
the Neolithic; the twin-mouthed one opposite has been used as a coffee house.

درهٔ کوتاه و سنگی تنگ تیکاب در کوه بالای شهر کازرون است و پارک طالقانی (گشایش ۱۳۷۶) در دهانهٔ آن جا دارد: باغ درختان، حوض گرد،
آبشار ساختگی، راه پلکانی و دو غار بزرگ روبه‌روی هم. غار تیکاب با پناهگاه‌های پیرامونش به شمارهٔ ۹۸۲۷ در فهرست آثار ملی ثبت شده
است و به گفتهٔ منابع محلی در پایان پارینه‌سنگی و در نوسنگی جای زندگی بوده؛ غار دودهانهٔ روبه‌رو قهوه‌خانه بوده است.

## The viewpoint and why
We stand at the lip of the big cave at eye height, as in `tange-tikab-of-kazerun-1.jpg` (22 March 2024): the worn slab with its
fallen blocks in front, the plaza, the two log cabins under the twin cave, the long south wall slanting down to the plain, the
turquoise mast, the town and the blue ridge 11 km off, the cave's west jamb on the right. The photo is 102° wide; ours is 56° high
(80° wide on a 16:10 screen), turned 10° further right to keep the jamb, and stands 1.4 m nearer the lip since pass 3, so that the metal stair stays out of it as in the photo. A phone looks 17° further left, so the twin cave and the
plaza stay in. The camera comes from six photos solved together (NOTES.md, "Photos solved").

## How it is built
All parts are in `src/scenes/tang-e-tikab/`, listed in `parts.js` in the order they are built.

| Part | File(s) | How |
|---|---|---|
| plan in numbers, heights | `site.js` | metres east and south of 29.6353 N, 51.6770 E; y = m above sea level − 900 |
| the solid gorge | `field.js`, `noise.js`, `holes.js`, `dem.js` | one density function: walls between break lines, beds, blocks, joints, pits, tufa, caves, single holes |
| rock | `rock.js`, `rock-data.js`, made by `bake/bake-rock.mjs` | the field meshed ahead of time (surface nets, simplified, light and shelter baked), about 352 000 triangles in 16 m chunks; loose pieces are removed over all chunks together |
| the rock within 6.4 m of the visitor | `rock-near.js` | made in the page, nothing downloaded: the baked triangles near the visitor are divided to about 14 cm, rounded, and broken up by a relief of flakes, scoops and pits that fades out with the distance; not used at the opening viewpoint itself |
| bed of the slot, broken blocks; gravel path | `slot-floor.js`, `fallen-block.js`, `bed-material.js`, `shrub-oleander.js`; `gravel-path.js` | made when the visitor comes near; a coarse sheet stands for it until then |
| rock and other materials | `rock-material.js`, `rock-texture.js`, `stone-material.js`, `water-material.js`, `foliage.js`, `light.js`, `kit.js` | textures drawn by the graphics card or on a canvas at the start; no picture files |
| fallen blocks, loose stones | `boulders.js`, `rocks.js` | the two landmark blocks each cut by their own planes |
| valley floor and mountain; plain and ridges; town | `land.js`; `far.js`, `far-dem.js`; `town.js`, `town-data.js` | elevation tiles; OpenStreetMap streets, invented houses |
| plaza, terraces, court; walls; forecourt | `plaza.js`; `walls.js`; `forecourt.js` | |
| walk, bridge, metal stair, wide steps | `walk.js`, `bridge.js`, `stair.js`, `steps.js` | |
| cabins, grill, discs, mast, lamps | `cabin.js`, `cabin-green.js`, `cabin-red.js`, `oven.js`, `discs.js`, `mast.js`, `lamps.js` | |
| pool, basin, channel; waterfall; geese pool | `pool.js`; `fall-water.js`; `cave-pool.js` | |
| statues | `statues.js` | wild goat, two wild sheep, deer, pelicans, flamingos, cranes, crocodile |
| gate, tunnel of lights, kiosk | `gate.js`, `light-tunnel.js`, `kiosk.js` | |
| **before and beside the gate**: plan in numbers | `west-plan.js` (heights in `field.js`) | outlines from the satellite picture, crooked as they are |
| car park, boulevard, islands, kerbs, low walls | `car-park.js`, `asphalt-material.js`, `drape.js` | areas cut along a grid and laid over the ground |
| lamps, poles, wires, high mast; parked cars | `street-lamps.js`; `cars.js` | three kinds of car, no badges |
| south lawn with its building; square; path and platforms | `south-garden.js`; `south-square.js`; `south-path.js` | |
| **north-west half and promenade**: plan in numbers, crowns, heights and what is laid on them | `north-plan.js`, `north-crowns.js`, `north-field.js` | outlines and every crown from the satellite picture; the ground's own finer sheet (2 m) is made in `land.js` when one comes near |
| ways, earth track; lawns; picnic platforms; storm ditch | `north-ways.js`; `north-lawns.js`; `picnic-pads.js`; `storm-ditch.js` | |
| promenade; its lamps and benches | `promenade.js`; `prom-lamps.js` | laid along its crooked edge, texture by its own measure |
| turning place, lane, small white building; works beyond the lane | `turning-place.js`; `works.js` | |
| pines and the other trees there; blocks at the mountain's foot | `tree-pine.js`, `north-trees.js`; `foot-rocks.js` | |
| playground; clearings in the grove | `playground.js`; `clearings.js` | |
| benches, bins, lanterns; trees there | `furniture.js`; `west-trees.js` | |
| coffee house in the twin cave: floor; tables, day-beds, pictures; planted kerb; channel and stone bowl in front | `twin-cave.js`; `cafe-furniture.js`; `cafe-planter.js`; `cafe-front.js` | made when the visitor comes within 66 m |
| trees and shrubs | `tree-*.js`, `shrub-almond.js`, `tree-kit.js`, `plant-parts.js`, `grove.js` | eight kinds, four levels of detail, each made when first needed |
| the closed wood | `canopy.js` | nine outlines read off the satellite picture, tall trees so close that their crowns meet |
| mown turf round the visitor; longer tufts | `lawn-near.js`; `grass.js` | the turf is laid in 3 m squares within 9 m as one walks, and sinks into the ground at its edge |
| grass and herbs of the ledges | `herbs.js` | places baked with the rock; the apron, the hollows by the lip and the waterfall's ledges set in the page |
| people and birds | `life.js` | shared libraries |
| lamps' light | `night.js` | sixteen lamps lit in the shaders, only those whose light can reach something in view; the blue beam over the court |
| site map | `sitemap.js` | |

`grove.js`, `west-trees.js`, `north-trees.js`, `canopy.js`, `life.js` and `night.js` carry no `meta`: they only place other parts (trees, people and birds, lamps); `west-plan.js`, `north-plan.js`, `north-crowns.js`, `north-field.js` and `drape.js` are numbers and tools.
Everything of the north-west half, path, clearings, playground, cars, street lamps and furniture are made when the visitor first comes near, and cost nothing in the opening view; at the opening viewpoint itself, and only there, the trees that the near wood and the west jamb hide are not drawn.

To rebuild the rock after changing `site.js`, `field.js` or `noise.js`: `node bake/holes.mjs`, then
`MESHOPT=<folder with node_modules/meshoptimizer> node bake/bake-rock.mjs` (one to two minutes). `bake/make-dem.py` and
`bake/make-town.mjs` make the elevation and town modules.

## Day and night
Season: late March after rain, 2024 or later (the animal statues date from 2022). By day a broken grey-white sky; daylight enters the caves through their mouths (worked out in the rock's shader), and
they look black from outside and open up to the eye inside. By night the lamps of
the night photos: a warm wash on the waterfall's cliff, white from the high mast, red and yellow lanterns by the cabins, blue,
violet, red and yellow light in the coffee house, blue at the geese pool, one colour in the tunnel that changes slowly. Before the gate the high mast's
white floodlights and the double-armed lamps, lanterns on lawns, square and paths; along the promenade 67 white lamps, one in five yellow. There are more lamps than the sixteen the shader lights at once: the nearest in view are taken.

## Eras
`today` only.

## Known gaps
Seen in photos, but simplified or missing: the railings beside the walk, the café terrace of 2025 before the big cave, flowers in the
round planters, the small caves high in the north wall, writing on walls. The leaves are cards, too even close by.

Inferred:
- the big cave past about 25 m (its published depth is 96 m; no plan exists), and where the small window opens;
- how far the rock over the big mouth stands out as a roof (NOTES.md, "The face over the big mouth");
- in the north-west half all that NOTES.md, "North-west half and promenade", lists as inference: surfaces, the ditch's section, platforms, kinds of trees, walls of the buildings;
- the coffee-house room as a whole: the photos show one side of it from one spot; how far the channel before it runs; the six steps down to the terrace behind the cabin;
- the hollow above the slot (seen from above only): how high its floor lies; the slot between x 135 and 165, where lit rock breaks the dark band on the satellite picture;
- which tree stands where in the closed wood;
- the place and height of the ridge across the big cave's floor, and the heights of the metal stair's two bends;
- the place of the geese pool;
- everything on the ground in the narrow slot (its bed, stones, plants and polished walls: it is known only from above), and its end: we close it with a bend at x 214, where the real gorge goes on
  ("Upstream valley" on the map);
- before and beside the gate: what NOTES.md, "West and south", lists as inference (kinds of play equipment, the small building's walls, the basin's section, paving kinds, exact places of lamps, benches and cars);
- the crocodile among the pool's statues: read from its shape in one photo;
- the heights of the south rim, 10-30 m over the 30 m elevation samples, taken from two photos.

Guessed: the kinds of the weeping tree (probably pepper tree), the grey-leaved and the yellow tree; the shape of the houses in the town.
Not built yet, grey on the map: the upstream valley, the ruined enclosure on the hill (probably Qal'eh Dokhtar), Salman Park.
Left out: the brown roof at (33, 3) that only the satellite picture shows.

## Frame time
Measured 23 Dec 2026 (pass 5) headless on an Apple laptop shared with other builds (load average about 25), 2560×1600, the graphics card's own time, the version before this pass and this one
in turn, least value: opening view by day **5.79 ms** (before: 5.93), by night **6.72 ms** (6.83): not slower. By night the 6 ms goal is not met. Before the gate 6.51 ms by day (6.23), inside the grove
west of the waterfall 8.72 (9.37). New places: promenade 4.24 ms by day, 6.94 by night; among the pines of the lawns 7.26 by day: over the goal, most of it leaves. First download 2.52 MB
compressed (2.47 before). Not measured again since pass 2: inside the big cave 6.6 ms, in the slot 5.6 ms, by day.

## History of the place
- Used in the late Old Stone Age and the Neolithic by local accounts; no excavation report was found (research.md, "Archaeology").
- Travellers of 1802-1890 describe Kazerun and its springs, but none of those read names this gorge (research.md, section 1).
- 1376 (1997): the park, by the plaque on its gate. 2003: the cave is registered. 2017: the metal stair. 2022: the statues.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs tang-e-tikab`).
- `NOTES.md`: measured facts with their sources. `research.md`: written sources in full.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
