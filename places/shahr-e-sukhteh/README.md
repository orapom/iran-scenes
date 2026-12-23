# «شهر سوخته» — Shahr-e Sukhteh, the Burnt City

- **Persian / English:** «شهر سوخته» / Shahr-e Sukhteh (as in `src/places.js`)
- **Province / country:** Sistan and Baluchestan, Iran
- **Scene:** `src/scenes/shahr-e-sukhteh.js`, parts in `src/scenes/shahr-e-sukhteh/`, plan in `PLAN.md` there
- **Live:** https://orapom.github.io/iran-scenes/shahr-e-sukhteh/ (once published)
- **State:** `today` stands, outside and in the open digs; `complete`, the city about 2500 BC, stands whole and lived in: people, animals, crafts, fires and lamps, a burial; the finds stand in the museum of `today`

## What it is
The mound of a Bronze Age city of about 3550-2300 BC (last traces to 2000), on the old delta of the Helmand in Sistan: 2.2 km long, some 151 ha of remains, of which about 80 were lived
in at its height; houses, a monumental quarter, workshops and a cemetery of tens of thousands of graves. World Heritage since 2014.

شهر سوخته بازماندهٔ شهری از عصر مفرغ در سیستان است، بر دلتای کهن هیرمند: تپه‌ای به درازای ۲٫۲ کیلومتر با خانه‌ها، بخش یادمانی، کارگاه‌ها و گورستانی با ده‌ها هزار گور.

## The viewpoint and why
Photo c2016-11: from the south edge of Building 1, at eye level, over its low plastered walls to the great stair. The camera was solved from 15 points on the traced plan (PLAN.md, "Viewpoint").
It is frontal, and the same spot looks up the stair of the city's largest building in `complete`.

## How it is built
| Part | File(s) in `src/scenes/shahr-e-sukhteh/` | How |
|---|---|---|
| Plans of eighteen digs | `plan/*.js`, made by `gen/trace.py`, `gen/traces.py` | outlines of standing wall in true place, traced from published plans and aerials, laid on the satellite image |
| Heights and south rows of Building 1 | `plan/building-1-near.js`, made by `gen/near.py` | photo c2016-11 with its camera solved |
| Spoil heaps, pink flat, yards | `plan/spoil.js` | satellite image |
| Roads, tracks, museum, pylons | `plan/ways.js`, made by `gen/ways.py` | OpenStreetMap |
| The mound and the plain | `relief.js` (`gen/make-dem.py`, `gen/make-land.py`), `land/height.js`, `land/ground.js` | elevation data corrected with the contour map |
| Gullies, stream beds, tones, hummocks of today | `relief-today.js`, `plan/gullies.js` (`gen/today-land.py`), `land/gullies.js`, `land/map.js` | pale lines of the satellite image cut into the ground; small rills by rule |
| The dug areas | `dig/field.js` | each area one height field: distance to the wall's edge, floor and top, so sides stay upright and tops level at any distance |
| Ground drawn | `land/terrain.js`, `land/material.js`, `land/textures.js`, `land/light.js` | tiles from 98 km to 3 m; soil, salt, plaster, cracked mud in one material; `land/skin-today.js`: the look of today, crust, sherds, silt, banks, the coat on the walls with its wear |
| Great stair and lesser flights | `dig/stairs.js` | worn steps |
| Hearths, opened graves | `dig/hearth.js`, `dig/graves.js` | from the plans; the graves' places are ours |
| Grave lids, fence, rope rods, timber stubs, walkway, shelter, low roof, boards, direction signs, lamps, power line | `today/*.js` | photos, satellite, OpenStreetMap |
| Visitor building | `today/visitor-building.js`, `visitor-court.js`, `mast.js`, `ramp-walk.js`, with `mud-kit.js` | after three photos; one walks through its arch to the court; rooms shut |
| Building in a walled plot, museum complex | `today/walled-house.js`, `today/museum.js`, with `today/kit.js` | outlines from the satellite image; heights, windows and doors ours |
| The museum's room | `today/museum-room.js`, `wall-case.js`, `grave-case.js` | after photos c2016-29 to -34, set in the octagonal hall (ours) |
| Plants, sherds | `land/plants.js`, `land/sherds.js` | sherds are strewn round the visitor's feet, always the same ones in the same place |
| Site maps | `sitemap.js` (today), `sitemap-complete.js` (about 2500 BC) | the same plans, room by room |

**The city about 2500 BC** (`whole/`; PLAN.md, "The city of 2500 BC"):
| Part | File(s) | How |
|---|---|---|
| Excavated buildings made whole | `plan/whole.js`, made by `gen/whole.py` | rooms, doorways, roofs and wall faces worked out from the traced walls; one net of shared lines (`gen/net.py`), so that walls, tops, roofs and doorways meet without a gap; two more tracings: Building 33 of 2600-2450 BC and the Central Quarters compound |
| The other 2,265 houses | `plan/city.js`, made by `gen/city.mjs`, then `gen/join.mjs` (closes narrow gaps, so that they stand in blocks; every door keeps a way); `whole/house.js`; streets and squares `plan/city-ways.js` | plots by rule, each house its own plan from its seed |
| Walls, vaulted doorways, wooden doors, roofs of poles, mats and mud, stairs | `whole/raise.js`, `whole/mesh.js`, heights in `whole/heights.js` | straight faces with slight wear, in the ground's own material |
| What stands in the rooms | `whole/furnish.js`, `whole/things/jars.js`, `whole/things/stores.js` | hearths where the plans have them; jars, bins, querns, ovens, mats, baskets, reeds, bricks |
| Things on the roofs | `whole/things/roof-things.js` | mats with drying crops, firewood, jars, ladders; places ours |
| Where a jump of the map sets one down | `whole/spot.js` | the place with the longest view in each room; the furniture keeps it free |
| Near and far | `whole/near.js`, `whole/shells.js`, `whole/town.js` | full buildings within some 38 m, made a few ms a frame; merged shells beyond |
| Fields, plants close by | `whole/fields.js` (plots, one table for shader and people), `whole/crops.js`, `whole/poplar.js`, `whole/blades.js` | corn, stubble, pulses, sedge within 26 m of the visitor; the nearest poplars leaf by leaf |
| Water pipes and basin | `whole/craft/pipes.js` | one stretch of 6.6 m open, the rest under its coat; the line beyond on the site map only |
| Land, water, plants | `whole/land.js`, `whole/ground.js`, `whole/water.js`, `whole/greens.js` | relief of today with its gullies closed; lake, pond, river arm, marsh; reed, tamarisk, poplar, date palm, corn |
| Walking | `whole/walk.js`; check `gen/check-rooms.mjs` | a small chart of each building, made when first needed; second floor `roof`. The check walks into every room without a browser |
| Square before Building 1 | `whole/square.js` | bricks and corn drying, jars, mould and mud pit, the evening's fire place |
| Light in the rooms | `whole/light-in.js` | daylight by the doorways, firelight by hearth, oven and lamp, worked out at the corners of walls, floors and things while a building is made: no light is computed while one walks |
| Fires | `whole/fire.js`, `whole/fire-light.js`, `whole/things/lamp.js` | flames, smoke, light before the doors; four fires or lit doorways near the visitor per pixel; doorways of far houses glow by night |
| People | `whole/life/index.js`, `cast.js` (square, streets, shore, fields), `home.js` (courts, rooms, roofs), `poses.js`, `dress.js`, `loads.js`, `refuse.js`, `path.js` | the shared people library, ancient dress by name; some 2,600 by day, 1,700 in the evening, 30 on the move |
| Animals | `whole/life/cattle.js`, `goat.js`, `sheep.js`, `dog.js`, with `beast.js`, `hide.js`, `herds.js` | some 790, three levels of detail; birds from the shared library |
| Crafts | `whole/craft/`: `kiln.js`, `weaving.js`, `stone-yard.js`, `bead-yard.js`, `reed-yard.js`, `wood-yard.js`, `fishers.js`, `pen.js` | yards with tools, work in its stages, workers |
| Reed boat | `whole/things/tutan.js` | bundles of reed |
| Cemetery | `whole/cemetery/`: `places.js`, `pits.js`, `goods.js`, `burial.js` | the ten kinds of grave after report 2 fig. 6 |

**The finds** (`finds/`, one file each, true size, own pictures by brush in code): goat goblet, artificial eye, game of twenty with pieces and dice, polychrome jar, painted bowls, beads, comb, seals, figurines, tokens, alabaster vessels, storage jars, buff plate, pear-shaped beaker, cloth.
In `today` they stand in the octagonal hall of the museum (`today/museum-room.js`), made only when a visitor comes within 60 m. The room is built after photos of the real one; which room of the complex they show is not known, and what stands in which case is ours. Several originals are kept elsewhere.

## Day and night
`today`: by night the moon, the stars, the lit windows of the museum, and small floodlights along two digs and the boarded path; the lamps are on photos, that they burn at night is ours.
`complete`: hearths, ovens and stone lamps burn in the houses, a fire in the square, door light in the lanes. A page opened in this era has the date of 23 June, whose moon stands in the south-west in the evening (that of 10 June is not up);
a visitor who comes over from `today` keeps the date, and a night without a moon is then lit softly from the south-west (ours).

The page opens on 10 June at 09:00, when the sun, high in the east and outside the frame, models the walls as in the photo; the time bar gives every other hour and date.

## Eras
`today`: the stumps under their mud-and-straw coat, as photographed in 2016 and 2019. `complete`: about 2500 BC, Period IIIA, the city's greatest extent. Same camera, same frame.

### Known / inferred, for the era `complete`
| Thing | Known (source in NOTES.md) | Inferred by us |
|---|---|---|
| Extent | about 80 ha lived in; quarters: east, centre, monumental, craftsmen in the north-west | the border of the built ground; 2,265 houses with their lanes, all but the dug ones |
| House plans | rooms round a court, one door to the lane, mostly on the south; 6-10 rooms; walls 20-40 cm, in big buildings 60-120 cm | every plan of an undug house, in five kinds; lower walls round the yards; which house leans on which; walls of 42 and 36 cm in them |
| Building 1 | plan, thickness of walls, great stair of nine steps, 1.5 m high (from a photo) | which rooms lie at the platform's height; the low south wall of the court and its gateway; doors where none is left |
| Building 33 | plan of Layer 1; kitchens in the north, stateroom, outer court; upper floor supposed by its excavators | its exact place (some 2 m); size of the upper floor |
| Central Quarters compound | published reconstruction: excavated, surface and air-photo parts | its place (18-33 m of error); gates; no rooms are added between the two blocks |
| Houses of the eastern area, Workshop 28 | plans | rooms closed where the trench ended; most joining doorways; North rooms altogether |
| **Later buildings, shown at their places though not yet built in 2500 BC** | Building 20 (about 2300 BC), Burnt Building (2400-2300), lane of Area 26 (Period IV) | that they are shown here at all: they are the plans we have of those spots. The site map says so |
| Heights | load walls 2.5-3 m | each building's own height, all roof edges |
| Roofs | beams of poplar, then mats and foliage, then mud; stairs to roofs | thickness, the low rim, beam ends seen outside |
| Doorways | outer 0.8-1.2 m with a wooden leaf on a stone socket; inner 0.6-0.8 m with vaulted heads, no leaf (nomination file p. 39) | heights; the wooden beams over the main entrance; how the leaf is made; the curve of the vault |
| Things in rooms | hearths at their places on the plans; that houses had bins, querns, ovens, mats, baskets, jars | which stands where; hearths of undug houses; the oven's shape |
| Lake in the city | believed by the excavators to have filled the hollow west of Building 33, dry about 2400 BC. One report calls it the water supply, another "presumably salt" | outline, level, reeds, landing |
| Second hollow | a small dry lake between city and cemetery is named | that it held a shallow pond |
| River | a branch of the Helmand delta by the city | which old channel, its width |
| Fields and trees | emmer and bread wheat, tamarisk, poplar, date palm, reed | all places and numbers; pulses, vine and melon as the green strips |
| Cemetery | south-west, no monuments known | low heaps, their places |
| Dress | a bronze woman in a plain long close dress to below the knee, hair in a chignon with a ribbon, a vessel on her head; cloth of wool and plant fibre | men's short wrap and long shirt; children's dress; colours; who wears the fringed cloth over the shoulder; bare feet |
| What people do | corn, wool, bread, brick making, herds, fishing, crafts | who does what where; how many are about |
| Animals | humped cattle, sheep, goats, dogs; ducks, geese, cormorants | their numbers, places and coats; herons and egrets. No donkeys: only wild ass is known. The few camel bones are not shown |
| Crafts | potters west of Building 1, weavers on its east, craftsmen in the north-west; alabaster in four steps; tools of the bead cutters | exact spots; form of kiln, ground loom, bow drill, awnings |
| Fires and lamps | hearths, ovens; alabaster lamps, known from graves | which burn; lamps on ledges in the rooms |
| Graves | ten kinds, their sections; bodies wrapped, on mats, with vessels | that ten lie open side by side; places; how many things lie in each and where; the people at the burial and what they do |
| **Finds shown in this era** | goblet and game of grave 731: 2600-2400 BC, so within the date or up to a century after it | they lie ready beside a shaft of the same kind of grave; its true place is not known. The artificial eye (about 2800 BC) is older and is shown in `today` only |
| City wall, gate | none reported in what we read: none built | - |
| Water pipes | clay pipes of 1 m, 17.6 and 13.9 cm wide at the ends, under a coat of mud, from the higher east to an oval basin at the centre of the hill (nomination file pp. 72-73) | the whole course, size of the basin, that they lie above the ground, that one stretch is open for mending; drains are not built |
| Refuse, fishing, slaughter | thick layers of ash, bones, dung; fish bones, nets, hooks; a pen with sunk bowls | each place and heap |

### Known / inferred, for the era `today`
| Thing | Known | Inferred |
|---|---|---|
| Gullies, beds, salt, dark ground | their lines and tones on the satellite image, their look on photos | depths, the small rills, single hummocks |
| Wear of the walls | its kinds, on photos | its places |
| Visitor building | outline, vaults, catchers, arch, yard | court side, rooms, heights |
| Museum room | cases, jars, grave, floor, ceiling | which room it is, what stands where |
| Signs, lamps, low roof | shape, words | places |

## Known gaps
In `complete`:
- People stand, sit or work without moving their hands; only those on the way move. They pass through each other and through a visitor.
- Everybody has the library's hair and faces.
- The written tablet is not shown: its signs cannot be read surely from the one free photo, and none are invented.
- Craft yards of flint, copper and shell, and the ovens' bread, are missing. The kiln's inside cannot be seen.
- Only the chamber of the third kind of grave is hollow; that of the catacomb is closed, as it was after a burial. Graves 731 and 6705 are not at a known place.
- Firelight does not pass from one room to the next, and people indoors are lit through a wall by the two nearest fires.
- By night no one walks about.
- Short flights of steps inside Building 1 and the House of the Stairs that lead to no known floor are left out; its other stairs reach the roof.
- Floors of the known buildings are level; the real ones lay at several heights.
- Doorways closed where they joined two floor heights in Building 1 stand for the sealed doors found there, not for particular ones.
- Where the excavation left a room open to a court or to the outside, a wall with a doorway of ours closes it (`made` in `plan/whole.js`); it is not told apart on the map.
- The breast wall of Building 1's court has an opening 4.1 m wide before the great stair, and the stair's right cheek steps down in two heights: ours.
- Roofs of the known buildings are bare; things lie only on those of the inferred houses.
- The South rows of Building 1 (on the aerial picture, not on the plan) are left out: their phase is not known to us.

In `today`:
- Not built, and marked so on the site map: Central Quarters (placed from the squares map, good to some 20-30 m; nothing of it shows on the ground), Workshop 29, the inside of the museum's long building, the rooms of the visitor building, the ground behind the museum. Place not known: Workshops 4, 5, 10, 18, 19, 35, rooms 27, 28, 88, 88a, test trenches 22-25, 27, 36, the other shelters. These last are drawn as a column off the west edge of the site, named as unplaced.
- Heights, windows and doors of the museum's outsides and of the walled plot are ours; the visitor building's court side, rooms and mast height too. Ours as well: at which fork a direction sign stands, where the lamps stand, over which room the low roof lies.
- North rooms of the residential area: no plan found, laid out by us on the satellite image (grade D). Which ruin is the House of the Pit, the Stairs, XH-XC is judged by shape; the shelter's place is judged too.
- Building 1 north of the platform and all other digs: wall heights by eye from photos, not solved.
- The Burnt Building is cleaner in ours than in c2016-01: its stumps there are torn, half buried and black in places. That c2016-01 shows it, and c2016-37 the residential area, is our judgement: the captions do not say.
- The gullies lie where the satellite image shows pale lines; between these, and in depth, they are inferred; undercut banks are upright, not hollow (the ground is a height field). The highest point is 16.4 m, not 17.4 m.
- Against c2016-11: our sky is bluer than its grey one; the photo's torn earth is more ragged; its foreground has more clods and footprints; crumbled holes in the court's walls are only colour in ours.
- Fallen coat, holes and cracks of the walls are colour, without depth; where they are is ours. Not modelled: rubble at the foot of bare walls (c2016-18), the test cut with stepped sides (c2019-23).
- The change of a wall's two sides shows as a line on strongly curved corners.
- Night has not been compared with a night photo: none found yet.

## Frame time
23 Dec 2026, 2560x1600, on a busy machine (load 9-27; least of 24-40 frames, then the median of the same run): set view by day GPU 4.9-6.3 ms least, 4.9-10.4 median; by night 5.6-6.2 least, 8.7-12.9 median. The least values lie about at
the budget of 6 ms; whether the median does too must be measured on a quiet machine. From the air 4.1-5.8 ms least (first pass: 6-11). On foot among the ruins 4.6-6.6 ms least. 0.7-1.25 million triangles.
Start-up in the scene 1.5-2.4 s with that load; 1.5 s in the best run, right at the limit. The fourteen dug areas take two thirds of it.

`complete`, the same day after the mending, load 13-27, least GPU of 24 frames over several runs: set view by day 5.2-6.3 ms, by night 5.3-6.4, before the great stair 4.2-6.3, in rooms 3.7-5.9, in a courtyard 4.5-5.6, lane of Area 26 4.2-8.0, by the lake 6.1-7.8,
45 m up 5.8-7.6, over the compound 6.9-8.5, over Building 33 6.0-11.1; medians 1-6 ms more. The set view lies at the budget of 6 ms; from the air it is over it on a loaded machine. Not proven until measured on a quiet one. 1.0-2.0 million triangles.
Start-up in the scene 0.87-1.2 s (page 1.1-2.9 s). Buildings that come near take under 6 ms of any frame (`near.js`), plants up to 28 ms once.

`complete` with its life, the same day, load 9-24 (three to ten other sessions drawing): least GPU of 24 frames, over several runs: set view by day 6.4-9.0 ms, by night 6.9 (9.1-10.9 before the shader of the fires was shortened); in rooms 5.5-6.4; streets and yards 5.2-9.9; by the lake 6.6-11.8; 45 m up 7.1-11.6; close to the eight people of
the burial 10.5-17. In the same hours `today`'s set view, which has not changed, took 4.8-5.5 ms, and measured in turns people cost 1-2 ms, the ground 3-4 ms, animals, birds, smoke and plants nothing that shows. **So `complete` is over the budget of 6 ms**, by some 1-3 ms in the set view and more close to people: the next pass must look at the ground's shader
and the near figures. Making the life takes 45 steps after the first picture, the longest 34-41 ms; the page's longest stop with `era=complete` was 133 ms, on opening. 1.1-2.1 million triangles.

Task 5 (today true to the photos), 23 Dec 2026, load 16-20, the build before it and the new one in turns in the same minutes, GPU at 2560x1600, least / quarter / median of 96 frames: set view of `today` 4.87 / 5.09 / 5.57 ms before, **4.48 / 4.70 / 5.12** now; `complete` before 6.36-6.63 least,
now **5.96-6.19** (quarter 8.1 to 6.1-6.8): at the budget, still over it on a busy machine. By night: `today` 5.09 before, 4.69 now; `complete` 6.48 before, 5.75 now (least). Of the city's 6 ms, 2.7 are vertices, sky and the engine's own passes, 1.7 the ground's colours, 0.6 shadows.

Task 6 (the city lived in), 23 Dec 2026, load 7-24, old and new build in turns in one browser, GPU at 2560x1600, least / median: set view of `complete` by day 6.23 / 7.63 ms before, **5.69 / 7.33** now; by night 5.97 / 6.45 before, **5.28 / 5.62** now; close to the people in the square 5.96 / 7.82, now 5.54 / 7.28; by the lake 6.56 / 6.86, now 6.38 / 6.69; in a lane 4.26, now 4.18.
`today`: set view 4.61 / 4.86 before, **4.97 / 5.35** now; beside a gully 5.20 / 5.45, now **6.32 / 6.57** (nearly upright banks, clods): over the budget there. What helped: the ground drawn after the walls, tools and refuse only near by, larger tiles of ground.

## History of the place
Founded about 3550 BC; largest about 2600-2450; shrunk to a few hectares after 2400; left by about 2000. Named for the layers of ash in it. Noted by travellers in the 19th century,
dug by an Italian mission in 1967-1978 and by Iranian teams since 1997 (NOTES.md, "Periods", with sources).

## Files here
- `SOURCES.md`, `NOTES.md`, `CHANGELOG.md`, `SCORES.csv`; `refs/` (git-ignored; `node tools/fetch-refs.mjs shahr-e-sukhteh`); `reviews/`, `briefs/`.
