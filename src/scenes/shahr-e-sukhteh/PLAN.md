# Shahr-e Sukhteh: plan of the scene

Grades: A published measurement, B measured on a scaled plan or the satellite image, C from photos, D our estimate (to be checked).
Papers S, G and C are named in places/shahr-e-sukhteh/SOURCES.md, "Other sources".

## Frame
Metres; x true east, z true south, y up. Origin 30.5953 N, 61.3264 E. y = 0 is the plain, 478 m above sea level (elevation data).
The satellite image (zoom 18, 0.514 m a pixel; the scene's origin is pixel 2181.55, 1806.2 of our mosaic, worked out in gen/trace.py: x = (px - 2181.55) * 0.514, z = (py - 1806.2) * 0.514) is the master for position: every plan is laid on it. Its own error is not known to us (a few metres at most).

## Sizes
| Item | Value | Grade, source |
|---|---|---|
| mound, north to south | 2,220 m; widest 1,090 m | A paper S p. 35 (page image) |
| highest ground over the plain | 17.40 m published; 16.4 m in the scene | A paper S; the elevation data are too coarse to show the peak |
| Building 1, whole complex | 48 x 52 m, workshop block on the north-west 14 x 24 m more | B plan on satellite |
| great stair | 2.7 m wide, 9 steps, head 1.5 m over the court, foot 19.5 m from the camera | B plan (width, steps), C photo c2016-11 solved from 15 points (height) |
| walls of Building 1 | 0.9-1.6 m thick | B plan |
| Building 20 | 20 x 17 m, 12 spaces | B plan with scale bar read as 3 m; confirmed by Space 1, 2.50 x 4.42 m, in report vol. 3 p. 113 (the scale bar of that report's fig. 31 gives 32 m and cannot be right). The pale patch on the satellite is some 23 m wide |
| House of the Courts (Building 33) | 11 x 12.4 m published, 11.2 x 12.9 m in the scene | A report vol. 3, chapter on Area 33; B satellite |
| Workshop 28 | trench 20 x 10 m | B plan and satellite |
| House of the Foundations | 18 x 12 m | B plan with scale bar; 170 m2 published |
| House of the Stairs | about 14 x 13 m | B; 188.8 m2 published |
| Building XH-XC | 20 x 11 m | B; about 210 m2 published |
| Burnt Building | 25 x 28 m | B; 560 m2 published |
| lane of Area 26 | 2.2 m between the half-columns, half-columns 2.6 m apart | B aerial on satellite |
| cemetery, main square | 58 x 46 m | B satellite |
| bricks | 40 x 20 x 10 cm (II-III), 50 x 20 x 12 cm (IV) | A paper S p. 42 |
| eye height | 1.62 m | - |

## Land
relief.js, made by gen/make-land.py from SRTM 1 arc-second (30 m cells, noise of some 3 m): smoothed, then given the outline, the steep edge and the high ground
of the published contour map (paper S fig. 1), redrawn on the satellite view where the same edges show; the washes are the pale lines of the satellite image;
this relief (relief.js) is what the city of 2500 BC stands on, its valleys closed again (whole/land.js).
**Today** has its own, relief-today.js and plan/gullies.js, made by gen/today-land.py: the foot of the mound in the west follows the edge of the dark ground in the image; the pale lines of the image are found by their shape (ridges of brightness, 0.8 to 3 cells of 2.5 m wide) and
steer the water that runs off the relief, so the net of gullies is the one seen from the air (B in place where a pale line shows, D between them); wide pale beds are the lines themselves, as wide as they are strong (B). Their depth is ours: gullies 0.35-0.85 m, beds 0.12-0.38 m, after photos c2016-20, c2019-23 (C).
land/gullies.js cuts them into the mesh with a broken edge and adds rills of 0.13-0.33 m, 0.14-0.38 m deep, by rule (D). land/map.js paints lines, tones (four classes a 10 m cell, from the image) and sherds as one picture for the view from the air. Hummocks some 12 m wide and up to 0.9 m high: land/ground.js, kind after c2016-19, places D. Under Building 1 the ground climbs 6.6 % to the north (solved from photo c2016-11); a knoll of 0.55 m is added under its north half and the ground let down 1.1-1.3 m on its west and east, as the photo's skyline asks (C).
The low dark rise in the far west (x -325, z -600) is too low for the elevation data: its outline is the satellite's dark ground, its height, up to 2.6 m, ours (D).
plan/spoil.js: heaps of pale spoil, the bare pink flat, asphalt and gravel yards: places B from the satellite image, heights D.
land/height.js adds clods and, on the plain, ridges cut by the north-north-west wind (D in place, right in kind). land/ground.js lays digs, tracks (OpenStreetMap, the path by the Burnt Building after the image) and road on it, and levels the yard of the visitor building into the slope (plan/spoil.js PADS; before, the ground fell 4 m under the house: D).

## Plans
plan/<building>.js hold **outlines of standing wall** ([outer ring, holes...], so thickness and doors are exact), the dug area, stairs, hearths, plinths, soundings
and blocks that stand higher. Made by gen/trace.py + gen/traces.py (walls as lines with a thickness in the pixels of the source picture, or a filled plan read
directly), then nudged on the satellite image by correlation. Both eras are built from the same outlines.
| Plan | Traced from | Place |
|---|---|---|
| Building 1 | filled plan in paper G (p. 14 of the PDF) laid on the aerial of paper C fig. 4: 0.1-0.4 m of error; the rows on the south, the east strip and the workshop on the aerial alone | A/B |
| Building 20 | filled plan, paper C fig. 7 | B/C: the remains on the satellite are partly gone |
| Area 26 | aerial, paper C fig. 6; the western half, dug later, on the satellite alone | B |
| Burnt Building | measured drawing, paper S fig. 7 (a true plan, heights drawn down the sheet). Its north arrow is about 25 degrees off the satellite image, which is followed | B |
| House of the Foundations | plan, paper S p. 28 of the PDF, the sheet without doors. The printed captions name it otherwise; the text (20 small rooms, no doors) decides | B |
| House of the Pit, House of the Stairs, XH-XC | drawings on the same page | C: which ruin on the satellite is which house was judged from size, turn and shape |
| North rooms | no plan found: 40 cells of about 3.4 m, read on the satellite and a small aerial view | **D, inferred** |
| Building 33 / House of the Courts | schematic plan of Layer 3, report vol. 3 fig. 23 (PDF page 176) | B: its walls fall on the satellite's within about 0.5 m (W/check/building-33.jpg): two columns of rooms, the inner room with its hearth, the walls running out on the north and west. So the "house on the north-west" of the first pass is this house. What stands today is the older House of the Courts (2850-2620 BC); of Building 33 itself (Layer 1, 2600-2450 BC, plan rp/hi-171) no wall was over 30 cm |
| Workshop 28 | plan, report vol. 2 fig. 22 (PDF page 359), north to the right on the sheet | B: its 10 x 20 m frame is the pale rectangle at x 430, z -337 |
| Building south-east of Building 20; four rooms on the west ridge; two digs by the path | satellite only | C |
| Trench 5 | north-east corner from the report; two squares and the spoil on the satellite | A corner, C size |
| Southern trench, old cut on the west rise, three small cemetery trenches | satellite only | B place, D depth |
| Central Quarters | not built: the squares map (report vol. 2, PDF page 22; paper C fig. 2) puts squares SC at x 296-350, z -224 to -182 and NX some 30 m west of them. Checked against four known digs (Building 1, Building 20, Trench 5, cemetery) the map is 18-33 m out (C). Nothing of it shows on the satellite image; the report says erosion had taken the walls below the floors. On the site map only |
| Cemetery | squares, baulks and trench edges on the satellite | B; the lids' places are D |

## Building 1
Set view and great stair. Heights are a table over the building (plan/building-1-near.js, made by gen/near.py), in metres from the eye of the set view, solved from c2016-11:
court floor -0.4, south rows' wall tops -0.45 / -0.8 / -1.1 to -1.5 (each row steps down toward the visitor), their floors 0.3-0.5 m lower, walls round the court +0.35 to +1.4, stair head +1.1,
platform behind it +2.0 with seven timber stubs in its crest. North of the platform no photo was solved: heights there are C. The rows nearest the camera (sunk room with its bench, the long wall
on the right, the block and the lump before it) are drawn from the photo's outlines set back on the ground; they fall on the aerial's walls within about 0.3 m.

## Burnt Building
Floors about 1 m down. The timber walkway round its north and east is on the satellite image. The plan was fitted to the image again (gen/fit-plan.py): best at no shift; what stood wrong was the walkway, read with a wrong origin.

## Hearths
Square rims 0.7-0.9 m wide with a round bowl (all drawings; photo c2016-16). The two great hearths of Building 20 are on its plan.

## Cemetery
Paper C fig. 8: gabled mud lids 0.5-0.6 m wide with a triangular eye, tall earth walls left between squares, wire fence with five wires. Photos c2016-24 and -28: round and long pits with plastered lips, white number plates on the lids' roofs (left blank here). The places of the 48 pits and some 200 lids are D.

## Colours
Set against colours sampled from the 2016 photos: plaster tops #dfc699, faces #ccaa71, in shade #957345, floors #dcc299 to #dcbd93, trodden soil #c1a276, torn earth #a78a64, mound #ac8b69. In the material (lit, so not the same figures):
plaster #cfbe98 to #b09265, soil #b8a280, pinkish silt #c2a686, dried mud #d0be9f, torn earth #7f6a52, crust of the mound #ab906f and #977a5b, silt of the plain #cdb795, salt #e9e2d6, raw earth #a98a68 (the city's shader, land/material.js, has its own set).
`today` (land/skin-today.js): plaster #cdbd9a to #b8a27a, grey coats #b7aa92 (c2019-19), bare brick wall #b09472 (c2016-18), floors of trodden clay #bba888, crust #cfb893 to #b79f7f (c2016-20), dark ground #93866f, silt of the beds #d3c3a6, broken banks #8f7050, slopes thick with sherds #a47a57 (c2019-13).
The coat has fallen in patches where a noise says so (D), hardly at Building 1, which c2016-11 shows whole; brick courses 11.5 cm high.

## Plants
Saltbush tufts and tamarisk (charcoal studies; photos c2016-01, -04; the dark dots north-west of the mound on the satellite image).

## Sherds
Photos c2016-08, -09: buff, red and grey pieces of 3-10 cm among grit; bands painted dark on some. How thick they lie (`litter` in land/map.js): thickest within 45 m of a dig and on slopes (c2019-13, -18, c2016-26), thin on the level crust, none on silt. Beyond the pieces in the round near the feet, a tile of flat sherds; from 27 m on only their colour.

## Today
Outlines of the modern buildings (visitor building with court, sunshades and car park; building in the walled plot; museum complex): satellite image (B). OpenStreetMap's museum lies some 10 m north of it; the satellite is the master.
Visitor building: rebuilt from photos c-089, c2019-26, c2019-04 (NOTES.md, "The visitor building"); the round sunshades of the satellite image are gone, as the photos of 2019 show none. Museum room: NOTES.md, "The museum". Heights, windows and doors of the walled plot and of the museum's
outsides are ours (D). Tracks, road and pylons: OpenStreetMap. The ochre boards stand without text: we do not know it. The three brown direction signs carry the words of photos c2019-03, -08, -14; at which fork each stands is ours, chosen so that its arrow points right (D).
Lamps with two floodlights along the digs: c2019-05, -12 (kind C, places D). Low roof of poles, brush and mud over one room: c2019-16, -22 (C); over which room, D.
Shelter: four small vaults on steel posts, photos c2016-37 and c2019-02; its size from the photos (C), its place, over the deep dig among the north rooms, judged from the shaded square on the satellite image (C).

## Viewpoint
Photo c2016-11, the great stair from the south. Solved on 23 Dec 2026 by least squares from 15 points seen both in the photo and on the aerial of paper C (gen/near.py keeps the result): x 261.93, z -449.86, looking 7.4 degrees
west of north and 9.3 degrees down, focal length 777 px for the 1000 px picture (65.5 degrees across, 46.5 upright). The unknown height of each point was solved with it; the floor of the court was held level (0.15 m) and the horizon at y 207.
Error left, px of 1000: stair head and foot 0-3, sunk room 0-4, court corner on the left 2-8, right wall of the court 1 (near end) and 15 (far end), room wall left of the stair 20, long wall on the right 19 (middle) and 41 (its
tip, 2.7 m from the camera's axis: some 0.3 m on the ground). The last two are errors of the tracing; the near rows are therefore set from the photo itself. Aerial against plan: 0.1-1.1 m, 0.5 m on average.
Eye 1.72 m over the ground. Chosen over c2016-04 (fish-eye) and c2016-02 because it is frontal, at eye level, and in `complete` looks up the great stair of the city's largest building.

## Light
The camera looks north, so the sun never stands in the frame: `exact` places. The page opens on 10 June, 09:00: a high sun in the east lights the tops, leaves south faces a little darker and west faces dark, as the photo has them.

## Site map
sitemap.js: buildings and rooms from the traced plans, tracks, road and museum from OpenStreetMap, the quarters after paper S fig. 1 (their borders are approximate).

## The city of 2500 BC
Era `complete`, files in `whole/`, plans in `plan/whole.js`, `plan/city.js`, `plan/city-ways.js`. Buildings are meshes with straight faces, not the height field of `today`.

**The excavated buildings** (gen/whole.py) come from the same traced walls. What the ground does not give is added by rule and marked: walls that close a building where the trench ended;
a doorway through the thinnest wall for each room that has none left (`made`, D); doorways slumped narrower than 0.76 m opened to that width; a doorway between two floor heights closed with bricks; where a roofed room stood open to a court or the outside, a wall with a doorway in it (`made`).
Every spot has one label (wall of a floor height, low wall, room, doorway, court, outside); the borders between labels are traced once and straightened once (gen/net.py, 0.18 m, Building 1 0.25 m; the sides of a doorway quite straight), and wall faces, tops, roofs and floors are all made from these lines. A wall between two floor heights is built to the higher one through its whole thickness. A space more than 5.1 m wide both ways has no roof: a court.
| Building | Plan | Place |
|---|---|---|
| Building 1 | as above; the rows on the south are left out (not on the published plan). Floors: court 0.4 m under the eye of the set view, platform rooms 1.5 m higher, joined by the great stair (nine steps); the rooms west and east of the court at the court's level (D). South wall of the court: line from the plan, height 1.05 m and a gateway of 4.1 m before the stair are ours (D), so wide that the whole stair is seen from the set view; right cheek of the stair 2.05 m, then 1.3 m (D) | A/B |
| Building 33, Layer 1 | report vol. 3 fig. 19 (PDF page 171), 27.8 px a metre by the 10 m trench of 2017 | C: the trench corner laid on that of the Layer 3 plan, some 2 m of error |
| Central Quarters compound | report of 1997 fig. 2: excavated, seen on the surface, read from air photos. 66 x 92 m | C: squares map, 18-33 m of error; turned 4-5 degrees west of north as the map has it |
| Building 20, Area 26, Workshop 28, Burnt Building, houses of the eastern area | the plans above | as above |

**Heights and roofs**: whole/heights.js, each with its reason.

**The other houses** (gen/city.mjs, whole/house.js), all D: 2,265 houses, 30 ha of roof and court on some 62 ha of built ground, in 150 quarters of about 90 m, each turned like the dig beside it (1-24 degrees west of north); blocks of one or two houses
back to back, lanes of 1.5-2.3 m, streets of 2.6-4.2 m; plots 9-17 m a side (the dug houses: 110-210 m2). Nobody builds steeper than 12 %, within 9 m of the lake, or in the hollows.

**Land** (whole/land.js): the relief of today with cuts narrower than 40 m closed.
| Water | What it rests on | Ours |
|---|---|---|
| lake, about 150 x 260 m, level 4.35 m | the hollow west of Building 33 on the contour map and the satellite image; reports 2 and 3 believe in a lake there, left dry about 2400 BC | outline (the contour, softened), level, depth |
| pond in the second hollow, level 1.9 m | a second flat hollow between city and cemetery; report 3 p. 434 speaks of a small dry lake there | that it held water in 2500 BC |
| river arm, 42 m wide, 250-450 m north-east of the mound | the city stood by a branch of the Helmand delta; pale old channels on the satellite image north-east and north of the mound | which channel, its width |
| marsh on the west | pale flood silt on the satellite image; reed and tamarisk in the charcoal and reed studies | where the pools lie |
| great lake 14-36 km west | Hamun, west of the city (reports 2 and 3) | its shore then |

**Life, crafts, graves** (all places ours, grade D; what is known: NOTES.md): the cast of the open is a list in whole/life/cast.js; those at home are worked out from each plan (whole/life/home.js), 0.85 m from walls, clear of doorways, stairs, hearths and the spot of the map's jump.
Yards: kiln (197.6, -461.4), some 45 m west of Building 1's middle; weavers (281.6, -467.5); alabaster (-128.5, -785.2), beads (-88, -776.9), reed (-66, -783.4), wood (-104.5, -776.6), along the north-western street. Ten graves: two rows, x -22 to 4, z -29 and -18.5 (whole/cemetery/places.js).

**Light:** whole/light-in.js bakes daylight (from each doorway's opening, as an area light) and firelight into the corners of rooms; whole/fire-light.js adds four fires or lit doorways in the open; two point lights serve people and animals only.

Fields on both banks (emmer and bread wheat are known; pulses, vine, melon: strips ours), reeds, tamarisk, poplars, a few date palms: species known, places ours.
