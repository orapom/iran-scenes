# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).
Photo names (`b010`, `f272` …) are rows in SOURCES.md (`raw/<name>.jpg`). "Build log" means the logs in `briefs/` and
the later passes' logs (dates given). Positions in the scene are metres from the columns: x east, y up, z south.

## Place and site plan
| Fact | Value | Source |
|---|---|---|
| Pin in `src/places.js` | 29.7773 N, 51.5705 E; founded 266 (approximate), Sasanian | `src/places.js` |
| Origin (ground between the two columns) | 29.778252 N, 51.570787 E | OpenStreetMap node "Double Commemorative Columns" (build log 2026-12-20) |
| Ground height at the columns | 807 m above sea level | SRTM 1 arc-second elevation, public terrain tiles z13 (build log 2026-12-20) |
| Temple of Anahita position | 29.78001 N, 51.575713 E; in the scene x 476, z -196 | OpenStreetMap; Persian Wikipedia map 29.7800352, 51.5756922 |
| Cruciform (audience) hall position | 29.779829 N, 51.57616 E; scene x 519, z -176 | OpenStreetMap; Persian Wikipedia 29.7797989, 51.5761536 |
| Mosaic iwan position | 29.780015 N, 51.57647 E; scene x 549, z -196 | OpenStreetMap; Persian Wikipedia 29.7800506, 51.5764530 |
| Valerian palace position | 29.779989 N, 51.577201 E; scene x 620, z -193 | OpenStreetMap; Persian Wikipedia 29.7801225, 51.5771611 |
| Tang-e Chogan reliefs | 29.7799-29.7823 N, 51.5806-51.5818 E (6 relief points); each one's place in the scene: "Tang-e Chogan" below | OpenStreetMap |
| Columns to the Temple of Anahita | 525 m stated; 514 m from the map positions | https://en.wikipedia.org/wiki/Bishapur ; OpenStreetMap |
| City area and shape | ~200 ha; a rhombus ~1.6 × 1.1 km | https://en.wikipedia.org/wiki/Bishapur ; satellite image |
| City setting | at Tang-e Chogan and the Shapur river, 15 km W of Kazerun | https://fa.wikipedia.org/wiki/%D8%A8%DB%8C%D8%B4%D8%A7%D9%BE%D9%88%D8%B1 |
| Street grid turn | ~35° (streets at bearings ~55° and ~145°) | measured on satellite image z18 (build log 2026-12-20) |
| Shapur river from the temple | 250 m | English and Persian Wikipedia |
| River in the scene | along the city its own bed, gravel and banks: see "The river and the city's edge" | satellite image, P1 fig. 6; `bank/course.js` |
| Elevation grid in the scene | 60 m spacing, 171 × 171 points, decimetres | `src/scenes/bishapur/dem.js` (from SRTM) |

## Camera and skyline
| Fact | Value | Source |
|---|---|---|
| Camera | x -19.85, z -2.44, eye 5.4 m; heading 81°, pitch +0.9°, horizontal fov 63° (eye 4.0 m, pitch +2.5° until 23 Dec 2026) | elevation skyline laid over photo b010 (build log 2026-12-20); its height: b010's camera solved on the columns and plan 9, 5-6 m over the paving (columns-surroundings pass 1) |
| Camera distance | 20 m (15 m until columns pass 1): in b010 shaft + capital fill 0.45 of the frame height | b010 (columns pass 1, 2026-12-20) |
| Phone heading | 92° | `src/scenes/bishapur.js` |
| Sun / moon | bearing ~102°, ~17.5° up (spring morning ~7:40); b010 itself is in evening light | build log 2026-12-20 (plan) |
| Gorge bearing from the columns | 68-80° | elevation skyline |
| NE mountain skyline | max ~10.8° at bearing 50°; gorge end ~9.1-9.3° at 60-66°, dropping to ~3.5° at 70° | elevation data; b010 traced |
| NE gorge-end lift in the scene | +46 m (the 30 m data fills the steep cliff, ~1-2° too low) | landscape pass 3 (2026-12-20), fitted to b010 within ~0.5° |
| SE mountain skyline | max ~12.4° at bearing 100° | elevation data |
| Rock beds | SE dip 32° towards azimuth 185°; NE dip 30° towards 345°; big bed period 34 m; since 24 Dec 2026 only outside the two mountains by the gorge, which follow "Mountains" below | estimated from b023, b031, f178, b085 (`site.js`) |

## Mountains
Letters as elsewhere: B measured on data or satellite picture, C read off photos, D ours.
| Fact | Value | Source |
|---|---|---|
| Heights | every 24 m over x 404..2348, z -2380..1508; single points more than 9 m off their neighbours are radar faults and mended | SRTM 1 arc-second (`mountains/make-dem.py`); B |
| Fold | an arch of beds, its hinge by the gorge near (1120, -590); S of it they dip some 33° towards azimuth 186°, N of it some 37° towards 340° | lines of the beds on the satellite picture z17, b023, b031, f178; C |
| Ravines | the larger ones of both mountains, their courses traced | satellite picture z17; B |
| Depth added to the ravines | 14 to 30 m, as the 30 m data fills them | D |
| Beds | four sizes, about 31, 11.5, 4.3 and 1.7 m thick, uneven, some buried in rubble | look of b015, b031, b053, f258; the numbers D |
| Shrubs on the slopes | hundreds of dark dots a face, thicker on N sides | b023, b053; each one's place D |

## Votive columns
| Fact | Value | Source |
|---|---|---|
| Shaft diameter | 0.70 m at the foot, 0.60 m at the top | https://en.wikipedia.org/wiki/Bishapur ; Persian Wikipedia |
| Shaft length | 6.2 m = 8.9 foot diameters (b106); 8.6 (b023); ~10 (b041, wide-angle) | measured on the photos against the 0.70 m foot (2026-12-20) |
| Drums | six per shaft: N 1.32/1.18/1.05/1.0/0.95/0.7 m, S 1.25/1.1/1.2/0.9/1.05/0.7 m | columns pass 1 (2026-12-20), b106, b023 |
| Capital | 0.74 m high; N capital 0.94 m across, abacus 0.86 m, 0.135 m thick; S capital a broken block 0.76 × 0.74 × 0.64 m | b106, b023, b041, b132, f020 (columns passes 1-5) |
| Attic base | plinth slab 1.3 × 0.29 m plus mouldings, 0.51 m in all | b041 (columns pass 5) |
| Upper step | 1.95 m square, 0.47 m high | b106, b041 (read 1.8 m in pass 2, 2.0 m in pass 5) |
| Lower step | 2.6 m square, 0.5 m high (pass 5 read 2.75 × 0.55 m; not yet changed) | b106, b041 |
| Platform | one under both, 0.27 m high, ~7.0 × 3.3 m | b106, b041, b070 |
| Bearing of the pair | 51.6° (45° in the scene until 23 Dec 2026) | plan 9 laid on the satellite picture; b010's spacing gives 52.3° |
| Column centres | 3.2 m apart on a SW-NE line; lower steps 0.6 m apart, upper 1.25 m | b106, b041 |
| Total height | ~8.6 m (sum of the above); one article gives ~9 m; Wikipedia's "37 m" is a typo | https://www.kavehfarrokh.com/arthurian-legends-and-iran-europe-links/the-ancient-sassanian-city-of-bishapur |
| Date | AD 266, from the inscription (year 24 of Shapur I) | https://irangazetteer.humspace.ucla.edu/catalogue/bishapur-%D8%A8%DB%8C%D8%B4%D8%A7%D9%BE%D9%88%D8%B1/ |
| Inscription | Middle Persian over Parthian, on the NE shaft: see "Inscriptions" below | https://en.wikipedia.org/wiki/Bishapur |
| Mean colours in b010 (sRGB) | shafts lit 177,142,102, shade 107,89,68; column base 109,94,74 | measured on b010 (columns pass 3) |

## City ruins
| Fact | Value | Source |
|---|---|---|
| Date of the rooms round the columns | Islamic period, some 2 m over the Sasanian level: they stand in today's state only | plan 9 of the conservation article (P2) |
| Their plan, heights and depth | see "Round the columns" below; the earlier reading (seven regular rows, field 1.4 m over the floors) was wrong | P2 |
| Rubble walls | pale limestone rubble 0.10-0.6 m in rough courses in gypsum-and-earth mortar | b049, b057, f279, b041 |
| North rampart | half-round towers ~7-8 m across every ~11-12 m | satellite z18; b021, f182 |

## Round the columns
Plan 9 of P2 (measured 1998) is the base: `rooms/plan.js` keeps its own picture points, 27.5 to the metre. Grades: A measured there, B read off photos or the satellite picture, D assumed.
| Fact | Value | Source |
|---|---|---|
| Plan on the ground | long side at bearing 51.6°, scale within 2 %, columns 1.6 m from the map node | plan 9 correlated with the satellite picture z18 (its own walls against bright and dark), B |
| Check | cameras of b010, b023 and f339 solved on ten column and platform points (4-12 px of 1500); the plan's corners then fall on the photos' corners within ~10-25 px | B |
| Platform | 6.5 x 3.2 m on the plan (652 x 327 cm, P1 fig. 11); the scene's is 7.0 x 3.3 (part column-base) | A |
| Rooms | some 35 in five groups; the W house's walls run 6° off the pair's line, the S building's square to it, the NE walls 4° off; walls 0.45-1.1 m | plan 9, A |
| Field over the paving | ~2.9 m | wall tops flush with the field in b010, b023, B |
| Wall tops over the paving | E block 2.4-3.6 m, low NE walls 1.6-2.4, W house 1.5-2.4, bank of the S lane ~3, room by that lane ~1-1.5 | b010, b023, f339 at the plan's points, B; walls no photo shows: D |
| Floors | level round the columns, 0.9 m at the NE rooms, the S lane up to 1.45 at the vault, S building 1.55 | b010, b023, B; the rest D |
| Vaulted room | plan (740-827, 1023-1092), 3.2 x 2.5 m; the round-headed hole in its front 0.76 m wide, sill 2.1, crown of the mound 3.6 m over the paving | plan 9, A; b023, b041, B; its floor D |
| Bath | rooms 2.5 x 2.7 and 2.8 x 2.7 m; niches 1.1-1.6 m wide, 0.6-0.95 deep; two smoke pipes in the wall between; floor of square tiles on 4 x 4 brick piers and slanting tiles | plan 9, sketch 1, A; heights, tile size and how much of the floor lies open today D |
| Ovens or jars | ten circles 0.6-0.7 m; which they are the plan does not say | A; form D |
| Rows N of the plan | ten rooms along the lane, pitch 2.4-3.6 m, 5.2 and 8.6 m long | satellite picture, to ~1 m, B; heights D |
| Two digs farther N | pale ground 27 x 25 m at (65,-170) and ~13 m at (128,-154), only a few wall lines readable | satellite picture, B; no more is built |
| Spoil heap NW | crest ~5 m over the paving, its face to the court rough stone | b070, f339, b079, B |
| 270 | none of these rooms: on average the Islamic remains in the middle of the town lie 2 m above the level of the columns (P1 p. 120), plan 9 and fig. 20 call them Islamic, and on fig. 20 (1930s) their walls stand against the shafts. What stood there in 270 is not known; the open bay beside the crossing is assumed ("The complete city") | P1, P2, A; the bay D |
| Masonry | two looks side by side on one wall: split stones 10-45 cm long in rough courses with deep joints, and where the face has gone a core of small stones in brown gypsum and earth | b023, b041, b049, b070, f280, C; which stretch is bare D where no photo shows it |

## Palace quarter and Temple of Anahita
| Fact | Value | Source |
|---|---|---|
| Temple court | ~14 m square, floor ~6 m below the ground | https://en.wikipedia.org/wiki/Temple_of_Anahita,_Bishapur ; Persian Wikipedia |
| Temple pit | 27 × 23 × 7 m dug | https://en.wikipedia.org/wiki/Bishapur ; Persian Wikipedia |
| Temple masonry | dry ashlar, no mortar, double walls | English and Persian Wikipedia |
| Temple outer square | ~18-20 m | satellite z18 |
| Temple court walls | shoulder ~7.0 m over the court floor (15 courses of ~0.47 m); courses 0.45-0.55 m of blocks 0.6-1.6 m | f272 (visitor 1.7 m ≈ 3.5 courses), f104 (anahita-temple pass 1, 2026-12-21) |
| Temple gable | one, in the SW wall: 8 courses over the shoulder, ~9 m wide at its foot, ~2 m at the top | f272, f340, b078 (inside), b009, f203 (outside) |
| Temple outer walls | ~3.6-4 m (8 courses) over the walk beside them | f244 (visitor at the foot), b009 |
| Temple doors | opening ~1.1 × 2.5 m, jamb surround ~0.35 m, moulded cornice ~2.4 m long | f104, f272, b088 |
| Temple stair trench | 14 steps of 0.243 m down to a door into the corridors | f038, f111 (anahita-temple pass 1) |
| Temple double walls (pass 4) | inner skin 1.0 m, corridor 1.1 m wide, outer skin 1.1 m; corridor floor 0.3 m over the court, barrel vault r 0.55 m, crown ~3.4 m | f266 (scale bar), b088, f104 |
| Temple SW gable from inside (pass 4) | five stepped courses of ~0.55 m over the shoulder, top ~5-5.7 m wide; two capital stumps ~0.6 m wide, ~1.4 m apart, ~0.9-1 m tall | b081, b078 |
| Temple stair (pass 4) | 13 risers of ~0.24 m, 0.3 m treads, 1.15 m wide, ~2.6 m NE of the SE side's centre, at right angles to it, under its own vault | f266, f038, f111 |
| Temple complete state (~270) | walls whole to the shoulder (~7 m) with a coping; both gables whole, each with an intact double-bull capital; the court held water (channels and drains found; Livius); open to the sky, as Livius and Wikipedia read it (Iranica gives the excavators' roof on beams, not followed) | Livius, Wikipedia, Iranica (SOURCES.md) |
| Cruciform hall | 781 m², ~23 m high originally; north iwan 9 × 7 m | https://en.wikipedia.org/wiki/Bishapur ; Persian Wikipedia |
| Hall dome | ~20 m across proposed by the excavators, doubted | https://www.livius.org/articles/place/bishapur/bishapur-palace/ |
| Mosaic court | 23 × 20 m; shed roof ~25 × 8 m | English and Persian Wikipedia; satellite |
| Valerian palace | ~150 m from the hall | https://en.wikipedia.org/wiki/Valerian_Palace |

## Palace
Grades: A published, B from the plan or satellite picture, C from photos, D estimate. Scene values are in
`src/scenes/bishapur/palace/plan.js` (origin the hall's centre, x to the NE, z to the SE, y over the floor).

| Fact | Measured | In the scene | Source, grade |
|---|---|---|---|
| Plan scale and turn | 8.05 px/m, turned 35°, fits the satellite picture within ~1 m | same | f266 over satellite z18, B |
| Hall, whole mass | ~42 × 43 m | 41.8 × 43.2 m | f266, B |
| Hall's square | ~22.9 × 23.2 m (over 22 m published) | 22.9 × 23.2 m | f266, B; dome study, A |
| Arms | 9 × 7 m published | 9.1 × 7.0 m (NE, SW), 8.6 × 7.7 m (NW, SE) | Wikipedia, A; f266, B |
| Hall's floor area | 781 m² | 788 m² | Wikipedia, A |
| Niches | 64: 4 in each arm's end, 3 in each arm's side, 3 in each flank of the square | 64 | f266, f110, B |
| Niche | ~0.8 m wide, sill 1.05 m, crown 3.5 m, 2.07 and 3.64 m from the door's axis | 0.82 m, 1.05 m, 3.47 m, same | f110, C |
| Wall make-up today | rough stones 0.1-0.45 m, ~60-70% of the face, in grey gypsum; squared blocks ~0.2-0.4 × 0.2 m at corners, ~1 m round the great door and in the top ~0.8 m of the low walls | same | f003, f029, f237, f219, C |
| Niches' coat today | gypsum on the lower ~1.5 m of the back, fallen off above ~2.6 m from the floor, rubble bare there | same | f003, f029, C |
| Wall seen through the great door | fills the arch to its crown from ~10 m off, so ≥ 6 m high | ~6.4 m | f029, f110, C |
| Mosaic iwan, complete | nothing over the piers is known; arches of half the gap's width, a vaulted passage | crowns 4.0-5.0 m | assumed, D |
| Arms' doors | 1.65-1.8 m wide, crown 5.3 m | 1.75 m, 5.33 m | f110, C |
| Passage round the hall | ~2 m wide | 1.8-2.4 m | f266, f183, B |
| NE arm's end wall today | ~7 m, falling to ~4 m at the E corner | 7.1 m, 4.0 m | f110, f029, C |
| Wall behind the NE door today | nearly to the arch | up to ~5.2 m | f110, f029, C |
| Hall walls today, NE and E flanks | niches cut at mid height, ~2.4-2.7 m | 2.4-2.5 m | b014, b043, b022, f232, C |
| Hall walls today, N flank and NW arm's NE side | three niches whole on each, ~4 m | 4.2 m | b014, b043, f238, C |
| SE arm's end wall today | two whole niches NE of the door under a peak of ~5 m; SW of it one whole, one broken | 5.2 m; 4.4 m; 3.2 m | f230, f219, f237, C |
| Other hall walls today | 2.9-3.9 m | same | b052, f219, C |
| Mosaic iwan's SW wall today | ~4.5 m, two doors with square heads ~2.5 m high, three pale strips up the wall | 4.75 m, 2.45-2.5 m | b105, C |
| Bank on the great wall's NW side | grass up to the wall's top, ~7 m wide | 2.45 m high, 7.5 m wide | b105, C-D |
| Mosaic court's shed | 20.5 × 7.5 m | 21.0 × 7.7 m | satellite z18, B; f190 |
| Complete hall height | ~23 m | dome crown 23 m (inside) | Wikipedia, A |
| Valerian's wall | blocks 0.7 × 0.45 m, ~32 m long, in a trench | same | b046, C; satellite, B |

- **b105's camera** (fitted to nine points of the plan, mostly within ~6 px, two off by up to 20 px of 800): 120 m NE, 3 m SE of the hall's centre, 35 m up. Read
  off with it, D: the two paths that meet SE of the hall at x 15, z 24-29, 1.7-2.1 m wide; the heaps along the N rooms ~1 m high; stubs at x 55.7, z 1 and -2;
  a low line of stones at x 59-61; the great wall's fallen end at x 54-59; spoil heaps round x -20 to -48, z 36 to 62.
- **Brightness** (sRGB, pass 4): shaded door wall f110 102,85,68, spread 42; hall floor b014 207,199,187, f110 213,210,203.
  Pass 5, the wall right of the door only: f110 94,78,63, spread 41.9; the scene 104,89,67, spread 28.4.
- **Over the great door** (f003, b017, by eye, D): a lump of old masonry ~0.8 m higher than the wall beside it, ~2 m wide; N of it boards ~3 m long and iron bars.
- **Losses on the votive shafts** (b023, b041, f047, f050, by eye, D): S shaft: broken pockets at ~4.15 and ~3.35 m, a hole near the top, pale repair bands at ~3.0 and ~4.7 m; N shaft: a loss at ~3.7 m, a hole at ~5.35 m, a band at ~2.5 m.
- **The dome:** the excavators assumed one ~20 m across; Livius doubts the walls could carry it, Iranica calls the roofing debated
  and gives a span of 22.75 m; a study of 2020 finds the piers' ~6 m thickness in keeping with domed four-arch buildings of
  the time. The complete state shows it, plain, on four squinches (the squinches are an assumption, D).
- **Stucco colours** (red, yellow, black on white) and motifs (leaf scrolls, meanders) are published; their places on the wall are not.
- **Positions:** OpenStreetMap's temple and hall nodes disagree with the plan by ~6 m; the palace is placed from the plan,
  relative to the temple. The plan has the temple's stair on the SE side's axis, the scene 2.6 m NE of it.
- **Colours today** (sRGB means): hall floor 177,170,167 (b052), 203,195,183 (b014); wall in even shade 113,109,101 (f029).

## The river and the city's edge
City-outline pass 1, 23 Dec 2026. P1 = the article on the city's design (SOURCES.md). Traced on the satellite picture z18 (0.52 m a pixel), good to ~3 m; `src/scenes/bishapur/bank/course.js`.

| Fact | Value | Source, grade |
|---|---|---|
| River's course | (430,-368), (180,-394), (172,-518), (0,-636), (-205,-548), (-310,-448), (-438,-225), (-600,-55), (-730,66) and on to (-1590,400) | satellite, B |
| Gravel bed | 15-60 m wide, 130 m at (-540,-110), 80 m at the N bend; the water in it ~8-15 m | satellite, B |
| City's bank | "like an upright wall", cut by the river; the far bank is flat, levelled by floods | P1, A |
| Its height | some 3-4 m over the water beside the museum (P1 fig. 6, no scale in the picture: by eye); in the scene 3.3-5 m | C-D |
| Its make-up | dark earth with rounded pebbles of a few cm to ~0.3 m in beds, turf over the lip, bites where pieces fell, brown and yellow brush at the edge | P1 fig. 6, C |
| Fall of the river | 18 m over the 2 km along the city | elevation data (noisy there), D |
| Old bank at the N bend | a slope at z -575 to -550, a green terrace 20-40 m wide before it, no cut face | satellite, B |
| Columns to the city's edges | 529 m to the river NW and to the ditch SE; 742 m to the ditch SW and to the river NE | P1 fig. 7, A; the scene: 531 m to the bank, 743 m to the wall SW |
| Direction of the SE side | 38 degrees off E; of the SW side 35 degrees off N: the S corner is not square | satellite, B (P1 gives 38 degrees for all the city's lines); the scene's streets keep 35, measured on the palace and street lines |
| Low ridge along the N and NW bank | (-279,-446), (-213,-511), (-98,-552), (-33,-557), (49,-520) | P1 fig. 9, B: taken as the line of the wall |
| Shrubs on the field | 1173 dark spots, crown radius 0.9-2.3 m (10-90 %), read off by program; `bank/shrub-places.js` | satellite, B; the species (konar) C |
| River in 270 | unknown: P1 thinks it has moved S since the city was built and washed part of the ground away. The scene shows today's course in both states | P1; D |
| Columns, measured drawing | platform 652 x 327 cm, steps 110 cm in all, shaft with base 660 cm, capital 80 cm | P1 fig. 11, A: for the part column-base, not used yet |

## The complete city
State of ~270 AD. Grades as for the palace: A published, B plan or satellite picture, C photos, D assumed. Positions u (NE), v (SE) in the street grid, metres from the columns; `src/scenes/bishapur/outline.js`.

| Fact | Value | Source, grade |
|---|---|---|
| Plan | a grid of streets; the rectangular divisions still show on the surface | Iran Gazetteer, A |
| Street lines | straight pale lines ~90 m apart, at u -345, -252, -160, 205, 322 and v -290, 182, 345; the others filled in at the same pitch | satellite z18 on the grid, B; the rest D |
| Main street to the bridge | one straight line on the satellite picture from the bridge's stump (u 1, v -530) by (14, -290), (17, -135), (21, -35) past the columns to (25, 150): 2° off the grid's 35°, 22 m NE of the pair's middle; plan 9 draws today's track on the same line. It is P1's street "that passes beside the columns and reaches the bridge", one of the main axes of the Sasanian town and the chief one of the Islamic town. In the scene u = 21.8 + 0.034 v, its fronts straight within each block, 11 m wide | satellite, plan 9, B; P1 p. 120-121, A; width D |
| Street from the SW gate | today's track crosses the ditch at u -765, v 0 (x -605, z 415); in the scene v -12 past the columns; the later excavator found no line of buildings along it, so it is marked as doubted | satellite, OpenStreetMap, B; P1, A |
| Columns | on an ashlar platform 6.50 x 3.20 m, 6.5 m high, 75 cm apart, flanking a statue of the king | Iran Gazetteer, A |
| Pedestal | a slab ~2 x 1.6 m in the middle of the platform's SE side, on it a block ~1.1 x 1.0 x 0.55 m, split today | b070, b041, C |
| City wall | half-round towers 10 m wide on all sides; perimeter ~5 km (the scene's 4.55 km, without the fortress hill), 230 ha | Iran Gazetteer, A |
| Wall height | ten metres | Livius, A |
| N rampart | its line and thickness from the map outline; towers side by side ~11 m apart. **Wrong, 28 Dec 2026: every 7.8 m, see "Claims"** | OpenStreetMap ways 1346191142, 1346191143; b061, B |
| Towers elsewhere | every ~36 m | D |
| Moat | on the sides away from the river; SW and SE of the wall, some 40 m wide, 4 m deep in the scene (**should be about 7.5 m deep, with water, see "Claims"**) | Wikipedia, UNESCO file (search summary), A; P1 fig. 9 and satellite, B; depth D |
| Gates | four are named; NW at the head of the ancient bridge on the columns' axis (P1, B), SW at the track (B), SE assumed (P1: nothing is known there), the opening in the N rampart is a postern (Livius), not one of the four; every gate's form D | Wikipedia, A; P1; OpenStreetMap |
| Ground round the columns | beside the crossing of the two main streets (encyclopaedia, cgie.org.ir 229280, A). No source read gives its size or says what stood there in 270 (looked again 23 Dec 2026 in P1, P2 and by web search in Persian and English): a bay S of the cross street and W of the main one, 48 x 18.5 m, as deep as the monument and a way round it need; well, animals, ruts and foot ways made up | size and everything on it D |
| Houses | scattered in the middle of gardens (medieval account) | Iran Gazetteer (Istakhri), A |
| Date palms | among the gardens' trees; no source read here names them for Bishapur itself | D |
| House type | rooms round a court, flat roof, some with an iwan; 1 storey ~3.4-4.3 m, some with an upper room | D; the published city view b003 was looked at only |

- **No statue base on the capitals.** One encyclopaedia summary puts the statue on a column; the gazetteer's reading of the inscription (columns flanking the statue) and the third pedestal agree with each other, so they are followed. (24 Dec 2026: the report of 1936 leaves three possibilities open; see "What the official drawings say".)
- **Wall line on the river side** (city-outline pass 1, 23 Dec 2026): 15 m behind the edge of the real bank; before, both were up to ~335 m off.

## People and animals
Complete state only (pass 3). What stands where is made up (D).

| Fact | Value | Source, grade |
|---|---|---|
| Men's dress | loose trousers, boots, a knee-length tunic bound with a belt | https://en.wikipedia.org/wiki/Sasanian_dress (search summary), A |
| Belt | ribbons tied in a bow in front | https://www.iranicaonline.org/articles/belts/belts-ii-in-the-parthian-and-sasanian-periods/ (search summary), A |
| Women's dress | tunic and veil, a mantle; few pictures of women survive, mostly noblewomen and court musicians | Encyclopaedia Iranica, Clothing (search summary), A |
| Women's tunic | long; sleeveless and girdled below the bust, or long-sleeved and unbelted; the tunic with a veil only for noblewomen, court musicians and dancers; seen in Bishapur's own mosaics | https://www.iranicaonline.org/?p=9800 (search summary), A; the scene also girdles sleeved ones, D |
| Camel | one-humped camels appear in Persia from the Sasanian period | https://www.iranicaonline.org/articles/camel-sotor (search summary), A |
| Sizes in the scene | donkey 1.05 m at the withers; camel 1.85 m at the shoulder, 2.1 m at the hump | ordinary sizes of the animals, D |

- **How far the scene follows this** (pass 4): tunics, trousers and long gowns come from the shared people library; hair, caps, belts and bows are laid over them (`city/sasanian-dress.js`). The
  hair takes its form from the king's statue (b065, b092), shorter and plainer (D); caps, colours and who wears what are D. Boots are shown as plain shoes. No woman in the scene wears the veil.
- **Well and trough, cloth over the parapets, dyed awnings, mats on the roofs, pack animals, straw and dung, oil lamps on brackets:** D; nothing of the kind has been published from the square.
- **House fronts** (rounded corners, benches or plinths, shallow piers, a frame round the door): D.
- **Arched niches along the street walls** (pass 5): the form, side by side with round heads and a sill above the foot, from the wall in b057 (C); on ordinary houses D; depth 0.2 m, width 0.7-0.9 m D.
- **Shops on the main streets, awnings, roof goods, household things, loads carried, led donkeys, worn tracks in the street** (pass 5): D; no source read here describes them for Bishapur.

## Tang-e Chogan
Grades: A published, B satellite picture or map, C measured on photos, D estimate.

| Relief | Middle at the cliff's foot (x, z) | Faces | Width x height, m | Lower edge over the ground, m |
|---|---|---|---|---|
| I, Shapur I, investiture | 944, -282 (B) | NE (C) | 9.20 (A) x 5.7 (C, 24 Dec 2026) | 1.0 (D) |
| II, Shapur I, triumph | 1054, -183 (B) | N (C) | 12.46 x 4.52 (A) | 0.7 (C, b095) |
| III, Shapur I, five rows | 950, -454 (B) | SW (C) | 9.20 x 6.80 (A); 7.3 high in the scene with the lowest row down to its feet (C) | 2.4 (C, b101; fits the channel's scar) |
| IV, Bahram II, envoys | 991, -427 (B) | SSW (C) | 7.45 x 3.40 (A); 3.55-3.65 high by our measure (C), see "Relief IV" | 1.8 (C, f158, against people) |
| V, Bahram I, investiture | 1041, -413.5 (B) | S (C) | 9.40 x 5.04 / 4.90 (A); 4.8-4.9 high by our measure (C), see "Relief V" | 3.2 (C, f153) |
| VI, commonly Shapur II | 1063.5, -407.5 (B) | S (C) | 11 x 4.40-4.60 (A), so in the scene: 4.40 at the left end, 4.60 at the right; see "Relief VI" | 6.5 (C, f151) |

- **Sizes (A):** the list in https://en.wikipedia.org/wiki/Sasanian_rock_reliefs. It gives no height for I; ours is 5.25-5.5 m, measured on photos ("Relief I" below).
- **Nodes and scene:** III, IV, V, VI are set up to 5 m from their OpenStreetMap nodes, so that each lies in the cliff's face and V and VI stand either side of the chimney (f153).
- **Dates:** I between 244 and 260, V 273-276 (Livius, relief pages I and V); IV under Bahram II (274-293 there); VI commonly Shapur II (309-379).
- **The old water channel:** ran along the N cliff and damaged III, IV and V, not VI, which is higher; removed in the 1970s (Livius, relief pages IV-VI). Its scar is one level line: ~1.6 m over IV's lower edge
  (b108), at the horses' feet on V (b118), ~1.1 m up on III (f164) (C). In the scene 3.45 m over the path.
- **Ledges and posts** on II (b095), III (b130, b120), VI (b110, f162): read off the photos, C; to be measured again when each is carved. I, II and III are done: "Relief I", "Relief II" and "Relief III" below.
- **Heights of the ground:** the radar puts the river ~3 m below the columns at the bridge; the scene's city field lies ~5 m higher there, so the gorge's floor follows the scene (6.9 m at the bridge,
  rising 0.66 %) (D). The hill S of the mouth is the elevation data's (59 m).
- **River, stream, road, path, weir, orchard, pipe, steps:** OpenStreetMap and the satellite picture (B). The bridge's form, the weir's and the pipe's: D.
- **Complete state:** only I-III, of Shapur I, can stand in the year 270; IV-VI are bare rock. Nothing is published about paths or a crossing here; boulders where the weir is now, trodden earth for the road (D).
- **S mountain's wall:** its upper edge runs from (1000, -155) over (1200, -92), (1340, -20) and (1520, -15) to (1700, 50) (B, satellite z17). Edge heights 78 m at the W end, 194 m at x 1340, 285 m at x 1600
  (elevation data, about 20 m added for its smoothing: D). The wall is about two thirds of the whole height at its left end in f138 (C); the foot's heights are D.
- **Scree under the S wall:** an even slope from the wall's foot to the valley's floor (C, f138, f156), 0.44 or steeper in the scene, at most 270 m long; the foot of the wall raised by up to 40 m towards the E, so that
  the wall's share of the height is nearer f138's (D). Blocks and bushes: how many and where, D.
- **N mountain over the reliefs:** ~105 m to the brow over VI, against a panel's width in f148 (C); the elevation data gives 60-100 m there. Beds rise to the east at ~18 degrees in the scene (C, between f308 and b097); beds ~6 m thick (D);
  eight clefts between x + z = 583 and 806, their places after b097 (D).
- **N mountain, clefts and hollows (pass 4):** measured along the face from relief VI's middle on b097, taking the panel's 11 m as the scale (C; foreshortening to the E only guessed: D): clefts at about +15, +57, +77, +103 and +138 m, 50-68 m high in the scene;
  hollows under ledges W of VI at about -24, -29, -51 and -81 m, 17-33 m over the foot. Beds in the scene rise at 19 degrees. The face climbs straight on from the wall's top, its brow 68 m behind the foot (D; f148 and b097 show no bench).
- **Plants (pass 4):** a belt of grey-green shrubs between the gravel and the path, higher than a visitor (C, b097, f308, f148); knee-high growth over the gravel (C, f138, f156). How many and where: D. The species are read off the photos only.
- **Gravel (pass 4):** river stones of 2-35 cm, the path's gravel finer (C, f156, b101).
- **Farther east:** orchard, river and road to x 1420 from the satellite picture (B).
- **From the shapur-cave session, not checked here:** cave mouth 29.80784 N, 51.61180 E, scene x 3960, z -3280, ~1320 m above sea level.

## The fortress
Qal'eh Dokhtar, fortress pass 1, 23 Dec 2026. Grades as above: A published, B plan or satellite picture, C photos, D assumed. `src/scenes/bishapur/fortress/plan.js`.

| Fact | Value | Source, grade |
|---|---|---|
| Plan | P1 fig. 13 at 1.068 px a metre, fixed on the palace's middle, not turned: its walls fall within 1-3 m on those the satellite picture shows (the dug wall at (837,-240), the W tower (905,-169), the keep on the pale ridge) | P1, satellite, B |
| Two long walls down the NW slope | (812,-330) to (896,-300) and (807,-299) to (890,-271); not on the plan W of x 895, plain on the satellite picture and as pale lines in b087 and f269 | satellite, B |
| Thickness | SE curtain ~6 m, towers there ~7-11 m across, W wall 3.4-4.4 m, N walls 5-7.5 m, house walls ~0.8 m | P1 fig. 13, B (its lines are thick: +-0.5 m) |
| Role, SE side | the highest towers and walls stand to the S, where the rock hangs on to the mountain; the gap there was "deepened by digging away the mountain" | P1, A |
| Strength | much weaker than Ardashir's fortress at Gor | P1, note 8, A |
| Crest of the hill | ~64 m; the keep's stump 75-76 m, 20 to 21 m under the stump's top the ground outside | f232's skyline against the S mountain, C |
| Eye of f004 | on the keep, about (932,-182), 80-87 m up | its camera solved on nine points of palace, rampart, museum, gate house and road, errors up to 28 px: only as a check, D |
| Stump, terrace | stump at (948,-152), ~14 m over the level terrace; terrace wall on the NE ~7 m; SE towers ~15 m high outside | P1 fig. 8 at 16 px a metre, C |
| Rock below | beds some metres thick, dipping to the NW, rubble and walls on the steps | q03, P1 fig. 8, C; 6.8 m in the scene D |
| Masonry | field stones and split stone some 0.2-0.4 m long in rough courses, arrow slits ~0.15 x 0.55 m, set singly | q02, C (no scale in the picture) |
| Vault mouths | about a dozen on the W slope, half choked | q01, f248, C; which rooms: D (set in rooms of the plan) |
| Shrubs | 31 dark spots | satellite, B; kind unknown |
| Heights in 270 | walls 7-10 m, SE curtain to 72 m, towers 74-77 m, rooms ~3 m with flat roofs, stepped merlons as on the city wall | D, all assumed |

- **Not built because unknown:** the entrance (one, on the city's side, say tourist pages), the rock-cut reservoirs (Livius; no place given), the squinches a tourist page names, a gate at the river and one at the hill's foot (P1 draws both only as proposals).
- **House walls:** of which time they are is not published; they stand in both states.
- **f018, f109, f210** (a stucco meander over a curved wall) were found while looking for the fortress; where they were taken is unknown.

## The king's statue
Complete state only. **Conjectural:** that a statue of the king stood between the columns is known from the inscription (Iran Gazetteer, A); nothing of it was found, and no source read here
describes it. It is modelled after the colossal statue of Shapur I in his cave ~6 km off, dated to the 260s.

| Fact of the cave statue | Value | Source |
|---|---|---|
| Height, shoulders | 6.7 m; over 2 m | https://en.wikipedia.org/wiki/Colossal_statue_of_Shapur_I |
| Crown | battlemented, wide diadem below, two ribbons down the back to the waist, widening, with ~20 cross furrows; on top a metal globe ~1.5 m high, 1 m wide (from a borehole) | the same; b065, b092 |
| Hair | four rows of waved strands a side, the top one rolled up like a snail | the same; b065 |
| Dress | thin tight upper garment with flame-like folds, a belt, a loose sword belt, fluted trousers to the ground, round-toed shoes with broad laces, the left foot a little ahead | the same; b099, b131 |
| Jewels | necklace, earrings of large pearls, an armlet on the right wrist | the same |
| Hands | the right at the waist; the left, lost, probably on the sword | the same; b063 |
| Beard | short and full, moustache; no ring seen | b065, b092 |

- **In the scene:** the same proportions at 2.5 m to the crown's rim, 3.0 m with the globe, chosen to fit the pedestal's ~1.1 x 1.0 m block (D). Limestone throughout, the globe too (D).
- **Facing** NW, out between the columns: the direction is assumed (D).

## Colours
| Fact | Value | Source |
|---|---|---|
| Mean colours in b010 (sRGB) | NE rock 99,88,81; SE rock 103,93,83; mid field 78,69,54; mountain foot 106,90,76 | measured on b010 (landscape pass 5) |
| Stone base colours in the scene | columns `#ecdcbf`, bases `#ddd3bf`, far rubble `#b3a78f`, ashlar `#f2f0eb`, gypsum plaster `#e4ddcd` | tuned to b023, b049, b042, b014 (`bishapur.js`) |
| Haze | day `#b6c2ce`, night `#141b2a` | `bishapur.js` |

<a id="relief-i"></a>
## Relief I (relief-1 passes 1 and 2)
**Measured, pass 2 (25 Dec 2026; B, our own measurement):** today's face as heights, 4 mm a point, and the rock round it, from seventeen photos of 1976 to 2024 solved together (SOURCES.md, rows `rel1-...`, with rel1-wide, -gordian, -god-horse, b073, b100, f160; steps in `src/scenes/bishapur/reliefs/measured/survey1/README.md`). It replaces the sizes and places of pass 1 below. u from the left cut side, v up from the foot, metres.
- **Size:** breadth 9.20 (A) sets the scale; height 5.25 at the right, 5.5 at the left, where the brow is broken away. The panel leans back 3.0 degrees.
- **Depth:** the lying men stand out .55-.62; the report has 62 cm (A): a check nobody fitted. God's horse's rump .25, shin .29, tassel ball .21, king's boot .23, Philip's shoulder .27, his arm .16, his knee .32, Gordian's head .49, ground between the figures -.05 to 0.
- **Frame:** cut sides .15-.3 deep; brow .9-1.1 out over the right half, with a sharp inner corner; shelf nearly level, 2.55 deep at the left, 1.5 at the right, some 1.1 over the road (the ground lay about 1.5 m lower in 1976, rel1-dd1); a small hole high in the left edge at v 4.7 (its size ours, D).
- **Places:** god's shoe scarf u 2.2-2.65, the king's 6.3-6.75, v .63-1.15; balls (1.18, 1.22) and (7.80, 1.25), curled locks beside the king's only; king's standing foreleg u 5.97; Philip's head (4.50, 2.05), his near hand (5.45, 1.0), his far one on the horse's leg; Gordian's head u 5.65, a hand hanging over the shelf's edge beside it.
- **Philip:** low on both knees, the thigh sloping down to the right, the coat swept back over a shin drawn out behind him; bare cropped head (rel1-aj11, rel1-dd1, b100). A dagger hilt at his belt.
- **Before it:** a pale railing about 2022 (b073), gone in October 2024; a white sign stands there (rel1-hd4). Old rubble masonry on the cliff over the relief (b073): not built.
- **270 (`reliefs/sculpt/relief1.py`):** places of what survives B; the riders from the knees up, cloaks, bands, ring and horses' heads after relief V (rel5-ar1), whose frame falls on ours with one scaling, C; the raised forelegs after the drawing of 1841; faces, folds and the right edge of the globe D. The brow is today's: nobody knows how it was.
- **Standards on the reliefs:** none is carved on I.

**Pass 1, by eye:**
Places are millimetres on the panel laid flat: x from its left edge as one looks at it, y down from its top edge (9200 x 5700).

- **How it was measured (C):** nine photos (rel1-wide, rel1-gordian, rel1-god-horse, b073, f160, g1-pl11, g1-pl12, rel1-livius, rel1-livius-philip) matched onto one another by 38 to 2363 points each; the panel's plane and eight of the lenses solved together, with the sides of the frame taken as upright and the four hooves as level (the right angles then agree to about 4 %). b100 could not be matched (7 points) and served the eye only.
- **Size:** the published breadth 9.20 m (A) sets the scale. From the ledge to the top corners 5.76 m at the left and 5.57 m at the right: 5.7 m in the scene; the first figure, 5.5 m, was an estimate. The top edge hides behind the brow on every photo, so ±0.2 m.
- **Depth (A, first excavator, report I pp. 50-54):** the two lying men 62 cm, Philip 33 cm, the riders 28 cm. Three planes on purpose, he writes: low relief, high relief, almost in the round.
- **Who is who (A, the same pages; Livius, relief page I):** left Ahura Mazda on horseback, handing over the ribboned ring; right Shapur I on horseback; under the god's horse Ahriman, naked, face down, with snakes for hair, a very large sunken eye and a three-lobed earring; under the king's horse Gordian III, face down, a diadem on his head, right arm folded under it, left arm stretched out, bare legs, boots, his mantle under him; between the horses Philip the Arab on one knee, short tunic, mantle, sword on a baldric, his left hand on the leg of the king's horse.
- **Date (A):** after 244; Livius: between 244 and 260, as Valerian is not shown. So it is whole in 270.
- **Places (C):** god's horse: rump x 400, back y 2710, hooves y 5370; Philip's head x 4480-4960, y 3470-3940; king's standing foreleg x 6030-6390; ribbons of the god's shoe x 2370-2840, of the king's 6440-6910, y 4700-5160; tassels x 1020-1440 and 7710-8095; Gordian x 5460-9130, y 5180-5740.
- **The lower half was long buried:** the drawing of 1841 (u-map-77) shows the upper parts then above the earth and the raised forelegs of both horses, which are gone today. The report says the mission of F. C. Andreas and F. Stolze (their book: 1881) dug it free.
- **What is lost, and what 270 puts there:** all above y ~2700 at the left and ~3900 at the right. The guide is relief V (rel5-front), the same scene one generation later: scaled 4.6 mm across and 4.35 mm down for each unit of the photo at 2000 wide, its horse meets ours at rump, belly, straps, trousers and muzzle within some 10 cm (C). Crenellated crowns for both: "devaient porter" (should have worn) in the report. The globe over the king's crown: after relief II. The forelegs: after the drawing of 1841. D: faces, beards, curls, the billows of the mantles, the ring's place above the god's hand, how long the diadem's ribbons are, the god's belt, the king's sword.
- **Colour:** no source for paint on this relief found; none shown (a coat of plaster is reported on some of the Bishapur reliefs, see "Claims", 28 Dec 2026). Today's stone colours were measured one for each drawn patch on rel1-wide, hues kept, spread reduced; red to green and blue to green of the frame 1.10 / 0.89 against 1.07 / 0.90 on the photo.
- **Rock where the carving fell (D in its detail):** beds dipping to the right and a few long cracks are drawn where the photos have them; the broken faces between them come from a rule. The same stone goes round the panel: brow, pier at the left, ledge.
- **Standard, banner, inscription:** none seen.

<a id="relief-ii"></a>
## Relief II (relief-2 passes 1 and 2)
**Measured, pass 2 (25 Dec 2026; B, our own measurement):** today's face as heights, 4 mm a point, from eighteen photos of 2005-2025 solved together (SOURCES.md, rows `rel2-...`, with b083, b091, f159, f163; steps in `src/scenes/bishapur/reliefs/measured/survey/README.md`).
- **Size:** the carved field came out 12.70 x 4.61 m in the first frame, both 1.9 % over the published 12.46 x 4.52 (A): one factor mends both, so the published proportion is confirmed; the absolute size is the published one.
- **Depth:** 13 to 18 cm between the ground and the front of the figures; the report has "up to 13 cm" (A). The ~0.35 m of pass 1 was too deep.
- **Check:** b083 and b091 had no part in the first solution; on the finished face they fit within 3.5 mm (median), light and shade agree 0.65 and 0.64.
- **Not seen by any photo:** the stone under the blank slab over the king; what the shade in the upper right and the water streaks in the lower left hide is weak.
- **Rock:** brow, cheek, corner and shelf measured for about 1.3 m outwards from ten photos; farther out the scene's own cliff.
- **270:** made out of the measured face, its losses filled, it scored 4/4.5 and 4/5.5: worn stone smoothed does not look freshly cut. So it is the carving of pass 1, set flatter (0.62 of its depth); faces, dress of the upper right men and the lower riders are ours (D).

The places below were read in pass 1:
All places are metres on the panel: u from its left edge as one looks at it, v up from its lower edge; 12.46 x 4.52 (A). Read off nineteen photos (b038, b083, b091, b095, f159, f163, r01-r13) that were
laid on one another by matched points and flattened onto the panel; they agree within a few cm, b095 less well at its right end (C).

- **Who is who (A, Livius, relief page II):** Shapur I on horseback; under the horse the dead Gordian III; kneeling before it Philip; held by the wrist behind it Valerian; two courtiers at the right, one perhaps a high priest, the other with a large sword;
  cavalry in two groups on the left, infantry in five groups on the right; they salute with a pointed index finger. No badges on the caps, so the courtiers are not certain.
- **Frames (C):** ledge between the riders v 2.20-2.50, u 0-3.28; block under the king v 0-0.92, u 3.28-7.21; blank slab over him v 3.57-4.52, u 3.31-6.89, notched round his crown at u 4.585; ledge under the upper foot soldiers v 2.18-2.47, from u 7.1; posts at u 8.82-9.12 and 10.72-10.96.
- **Middle (C):** ball of the king's crown u 4.58; the horse's standing leg on the fallen man; the fallen man's head u 5.04, v 1.15; the winged child with a ring at about u 5.4, v 3.4.
- **Left (C):** upper row five riders 0.56 m apart and the forepart of a sixth horse. The lower row is almost washed away: five riders and a sixth horse are assumed after the upper one (D).
- **Right (C):** upper row 3 + 3 men, then uncarved ground; lower row three men in hoods, three ring bearers, three with staves (Livius: barsoms) and a shield. The upper right lies in shade or is worn on every photo: dress and arms there are D.
- **Damage (C, f159, f163, r01, r08):** a crack from (0, 2.50) down to (4.56, 0.20), a second at the lower left; holes at (3.88, 3.32), (5.8-6.5, 3.1-3.3) in a rotted hollow, (10.2, 1.70), (9.18, 2.55) and smaller; white and dark runs down the left end; feet at the right worn off.
- **Depths:** the first excavator gives "up to 13 cm" (report I p. 55, A). Pass 1 judged up to ~0.35 m by the shadows (D), too deep; replaced by the measurement above.
- **The year 270:** the same carving without the damage. No source for paint was found then, so none is shown (28 Dec 2026: a coat of plaster is reported, probably on this relief too; no colour is known, see "Claims"). The fine writing between the horse's head and the kneeling man in b083 is **not modern**, as we first wrote: it is a late Sasanian visitor's text (BŠm), read by MacKenzie in 1983 ([transliteration](https://sites.uci.edu/sasanika/sapur-ii-inscription-bisapur-bsm/)); place and script on b083 agree (24 Dec 2026). It belongs in today's state, not in 270. Not drawn yet.

<a id="relief-iii"></a>
## Relief III (relief-3, passes 1 and 2)
**Measured again on 25 December 2026** (57 photos solved together, 0.38 pixels at 3000 across; `reliefs/measured/survey3/README.md`). Where the two passes differ, this list holds:
- **Size (C, scale from the published chord 9.20 m, A):** 10.0-10.15 m along the hollow, 7.0-7.1 m from the foot of the lowest row to the brow (7.30 before); first to third ledge 3.158 m. The published height 6.80 (A) is some 4 % less; cause not found.
- **Form (C):** deepest point 2.23 m behind the chord, a little right of the middle; the face leans back 1.9 degrees; at its left end 0.24 m behind the chord, at its right end 0.14 m before it: the hollow is not symmetrical.
- **Height over the road (C):** the lens of 24 photos taken from the road (9.8 to 20 m off) lies 1.5 to 2.0 m under the lowest row; with an eye at 1.5-1.6 m the foot hangs **about 3.5 m** over the road. The scene had 2.4 m, and its shelf hid the lowest row, which every such photo shows.
- **Ledges (C, v on the left / right):** 5.50-5.72 / 5.55-5.80; 4.10-4.33 / 4.24-4.45; 2.25-2.48; the fourth is lost to the channel, whose bed lies at v 0.55-1.15.
- **Edges (C):** left u 0 at the foot, 0.10 from v 2.2 up; right u 10.0 at the foot, 10.2 at v 3.4, 9.96 at the top.
- **Rock round it (C, metres before the chord):** left wall 1.7-2.8 at v 0-1, 1.0-1.3 at v 3, 0.1-0.8 at v 5-7; right wall 3.0-3.8, 1.6-2.2, 0.1-1.6 at the same heights; the brow comes forward from 1.8 m behind the chord at v 7.2 to the chord at v 8.5-9; the shelf reaches out 3-3.8 m at v -0.5 to -1.5. Below that, and more than about two metres off the panel, the form is ours (D).
- **Colours (C):** read as red to green and blue to green in photos in even light (d2, d3, d4, d32), three to five spots each; laid on by hand as outlines (`reliefs/measured/build3.py`, tables STAINS, DARK, RUNS).
- **What is not as measured (D):** comparing photos flattens what swells. Beside w03 the bodies (2 to 12 cm across) are raised by 1.4 to 1.95 and the thinnest creases lowered to 0.75, at the badly seen left end to 0.4 (`build3.py`, SWELL, CREASE). Places and outlines stay as measured; how far a body stands out is a choice of ours.
- **Rock (C, D):** cracks and beds read out of light and shade in the same photos (`survey3/rfine.py`), then broken into flat facets of 19 and 7.5 cm, each the plane that fits the measured heights there; joined to the cliff by the cliff's own depth. Colours: 23 patches laid on by hand. The small hollow beside row 4 at the left edge (b120, b130; some 0.6 m wide, half a metre deep) is made by eye (D): too few photos look into it.
- **Ledges sag (C):** under edges on the left / middle / right: 5.58 / 5.42 / 5.60, 4.11 / 4.03 / 4.26, 2.25 / 2.19 / 2.38. Crest of the horses in row 4 at v 1.80, their ground at 1.12-1.15; in row 5 crest 0.50-0.56, breast strap 0.27, belly 0.07, so the feet stood near -0.17 (D, from the legs' proportions in rel3-d15).
- **The year 270** stands on the measured hollow, its rows on these sagging ledges (`reliefs/sculpt/seat3.py`; the two lowest had stood 0.15-0.2 m too high). Horses carved anew after rel3-d15: broad flat neck and chest, breast strap with an eight-petalled rosette, the rider's shoe between them.

From pass 1:

Places are metres on the panel unrolled from its hollow: u along the curve from the left edge as one looks at it (0-10.26), v up from the feet of the lowest row (0-7.30).

- **Its form (C):** 21 photos (among w01-w14, t01-t09, b025, b120, b130, f150, f164) joined into one 3D model by matched points, 0.85 pixels off on average. The ledges gave the upright. Chord to height came out as 1.35, as the published 9.20 x 6.80 (A), so 9.20 m is the chord, and that sets the scale.
  The face is a hollow ~2.1 m deep, more pointed than a circle (the scene had 1.25 m before), ~10.3 m along the curve. The photos were only measured from; nothing of them is shipped.
- **Who is who (A, Livius, relief page III):** Shapur I on horseback, under the horse Gordian III, to the left the captive Valerian, and Philip the Arab. The page calls this group very damaged. In the scene Philip kneels before the horse, as on relief II and as t07 and w04 show a kneeling man there (C).
- **Rows (A, same page):** horsemen on the left; on the right men on foot with tribute. It takes the middle row's horsemen for courtiers and officers ("probably"), the elephant for a sign of the victory over the Kushans, and the men of rows 4 and 5 for Romans, with doubt because of their trousers. Lions, diadem and chariot are named in its picture captions.
- **Left (C):** 14, 15, 14, 15 and 15 riders from the top row to the lowest, and in each row the hindmost horse, seen whole at the panel's edge. Places read off w02, w03, w07, w08.
- **Right (C):** row 1 eight men with vessels, cloth, bow and sack; row 2 nine men with trays, sacks and a goblet, two lions led; row 3 men in cloaks behind a led horse, the elephant with its driver; row 4 two men in cloaks, a groom, a pair of horses with a chariot, two more men; row 5 a file of men in long robes, their upper halves lost (their number and dress above the waist are D).
- **Middle (C):** the king's group in row 3; the fields over it (u 5.5-6.95) and under it (5.6-7.05) are uncarved. A winged child with a ring over the group is assumed after relief II (D): the rock is broken away there.
- **Depths (C):** measured in the 3D points: ledges 0.12 m over the sunk ground, figures up to ~0.13 m. The first excavator gives 7 to 8 cm for the relief (report I p. 65, A; found 24 Dec 2026).
- **Damage (C, w01-w09, t02-t09):** the bed of the water channel, v ~0.8-1.4, took the horses' feet of row 4, the ledge under it and the heads of row 5; two breaks across the middle; a long crack at the right; pockets, lost faces; grey seepage over left and middle, orange where it stays dry, cream and black runs.
- **The year 270:** the same carving whole, with the fourth ledge and the heads of row 5 put back (their form is D, after the rows above). No source for paint or an inscription was found: none is shown.

<a id="relief-iv"></a>
## Relief IV (relief-4 pass 1)
Places are millimetres on the drawn sheet: x from its left edge as one looks at it, y down (8450 x 4800); the carved field in it goes from x ~640-840 to ~7930 (above ~8030), its ledge lies at y ~4420.

- **How it was measured (C):** 21 photos matched onto one another (rel4-*, b068, b108, f149, f155, f165, g1-pl16, 1877), the wall's plane solved with the lens lengths written in ten of them, the ledge taken as level and the sides of the frame as upright. As the carving is up to 20 cm deep and the photos come from many sides, twelve of them were then bent onto a thirteenth, rel4-pan7: 5-44 mm apart in the middle, mostly 12-20. g1-pl16 could not be bent (print dots) and served the eye.
- **Size:** the published breadth 7.45 m (A) sets the scale. From the ledge to the frame's upper edge we get 3.55-3.65 m, the published height is 3.40 (A): 4-7 % apart. **Settled 28 Dec 2026:** M. Vandaei measured 7.5 x 3.52 m on the rock (his article, SOURCES.md, `h28-rel4-vandaei`), which agrees with ours; the 3.40 m is to be dropped. The scene keeps the published 3.40 m: the drawing is laid 5.6 % lower than the photos gave. By the photos, to the top of the ball over the crown 4.0 m; the channel's lower lip 1.55 m over the ledge.
- **Outline (C, rel4-wide, rel4-f2):** not a rectangle. Over the king the slab's edge slants down to the left from about 4.5 to 3.4 m; over the envoys a rough brow; at the left below a pier stands out more than a metre, its side cut with picks; the lower field's left side leans, its right side is roughly dressed.
- **Depth (A, first excavator, report I p. 73):** up to 20 cm; Vandaei measured 6 to 31 cm (28 Dec 2026). Ours: figures 10-22 cm, the king's head 14-18, tassel 28, quiver, sword and arms 23-26 (D, by their shadows: deeper than reported, as they looked too flat otherwise).
- **Who is who (A, report I pp. 73-75; Livius, relief page IV; Sarfaraz, guide pp. 18-19):** left Bahram II on horseback, bow and three arrows in his left hand, winged crown with the ball of hair over it, diadem ribbons, mantle, beard drawn through a ring, pearls; before him an officer in a cap, hair bunched behind, both hands on a long sword that touches the ground; then three men in front with moustaches, a cloth on the head held by a flat band, long robes; behind them two horses with tufts on their heads, three more men and two dromedaries. The count agrees with the photos (C). Whether they are Arabs is not certain: the excavator writes "perhaps", Livius and Sarfaraz say so because of the dromedaries and headcloths. Embassy (Livius) or submission after a victory (report I, Sarfaraz) is disputed.
- **On foot, bare?** Sarfaraz (p. 19) sees the envoys barefoot, as a sign of humiliation. On rel4-f4 no toes or shoe edges can be made out; ours are smooth.
- **Date (A):** Bahram II, 274/276-293. So **in the year 270 nothing is carved here.** The scene shows the uncut rock; its shape is ours (D), after the pier and the slab left standing beside the field. The relief as it was cut can be seen alone in the part viewer (`/parts/?part=bishapur/relief-4-cut`): what the channel took (the king's lap and thigh, the horses' backs, the officer's chest, the envoys' chests: a band of some 0.5 m) is guessed after reliefs I and V (D), noses and faces likewise.
- **The water channel (A, report I p. 73; C):** it ran in a bed cut 0.4-0.5 m high through the middle of the figures. In 1877 F. C. Andreas and F. Stolze had it taken down to photograph the relief and built again a little farther off; rel4-1877 is one of those pictures, with the bed as rotted then as today. The channel was removed in the 1970s (Livius).
- **The tassel:** it was broken off in 2011 and put together again; it fell once more and was restored a second time, finished by February 2025 ([Tehran Times, 2 Feb 2025](https://www.tehrantimes.com/news/509331/Emergency-restoration-of-Sasanian-rock-relief-depicting-King), A for the restoration; search results of Persian news name December 2011 and a sledgehammer, not opened by us). rel4-f3 shows it whole in September 2011. Ours is whole with fine cracks: **wrong for today**, its face is broken and pasted (`h28-rel4-d15`).
- **Other damage (C):** the king's right hand and sword hilt, the horse's muzzle, all the noses, the faces of the back row; holes in the first envoy's robe and the horse's leg; long cracks from (6300, 3620) to (6590, 3900) and (6960, 3720) to (7560, 3710); at the far right a last figure or block only roughed out.
- **Colours (C):** middle of seven photos in different light, one colour measured for each drawn patch, mixed half and half with one read by eye. White, grey-violet and orange runs from the brow; grey dromedaries with lichen; brown-black bed of the channel; pale lower field.
- **Standard, banner, inscription:** none seen.

<a id="relief-v"></a>
## Relief V (relief-5 pass 1)
Places are millimetres on the drawn sheet: x from its left edge as one looks at it, y down (10200 x 6400); the carved field goes from x ~390 to ~9640, the brow lies at y ~620, the ledge at 5500, the dead man between 5560 and 6100.

- **How it was measured (C):** the wall's plane solved on c63 (a phone's lens length assumed, 0.74 of the long side): the water's edge, the two horses' rumps and the ledge taken as level, the frame's sides as leaning evenly inwards. The breadth 9.40 m (A) then gives 4.8-4.9 m from ledge to frame; published are 4.90 and 5.04 (A). Nine more photos were bent onto it; median left between them 5-26 mm. g1-pl18 no. 2 sits on 24 points only.
- **How well the drawing sits:** outlines were read off a 10 cm grid. The library's edge check says little here: 27 % of our lines lie within 64 mm of an edge in the photos, 24 % when the same lines are laid 23 cm aside, as stains and shadows give edges everywhere. No single largest deviation was measured; by eye the outer edges of mantles and arms are off by up to some 5 cm.
- **Depth (A, first excavator, report I p. 76):** 30 cm. Ours: horses 29-32 cm, heads 30, thighs 35, arms 33-35, far cloth 6-12 (D, by their shadows and the side views rel5-side-king, rel5-depth-horse).
- **Who is who (A, report I pp. 76-79; Livius, relief page V; Callieri 2020):** left Ahura Mazda on horseback, crenellated crown with curls inside it, flat diadem, long beard, mantle; he holds out the ribboned ring. Right Bahram I, crown of rays under the great ball of hair, diadem, beard drawn through a ring, pearls, one hand to the ring's ribbon (not to the ring itself: seen on two near photos, 28 Dec 2026), the other on his sword. (The report's text says the god is on the right and the king on the left: it speaks from the figures' side.) Both horses raise one foreleg; three locks of the mane stand for a grip; round discs, bells, a plaited tail.
- **The dead man** on the ledge under the king's horse was added later (A, Livius). He lies on his cheek, a banded cap at the left, one arm bent under him (C, rel5-fallen-head, rel5-fallen-whole).
- **The king's face** looks like a stump from the front and is whole from the side: closed eye, large nose, mouth (C, rel5-side-king, rel5-king-crown). The god's face is broken off, only temple and beard stand.
- **Frame (C):** a soffit more than a metre deep, stepping up in an arch round the ball; a deep pier at the left, almost none at the right; a block left uncarved at the right; a great crack farther right, 11.6 m from the sheet's left edge at the height of the brow's top.
- **Damage (C):** the bed of the later channel ate the wall below y ~4750 and took the hooves; g1-pl17 shows the channel in place (stones over the feet), rel5-1967-front its plants. Below it the wall is worn to a slope.
- **Date (A):** Bahram I, 273-276 (Livius; report I), so **in the year 270 nothing is carved here.** The scene shows uncut rock, its form ours (D). The relief as it was cut stands alone in the part viewer (`/parts/?part=bishapur/relief-5-cut`): hooves, the god's face, the ball's folds, reins, discs on the king's horse and its chain are guessed (D), after the drawing of 1841 (u-map-78) and the other horse. No source for paint was found: none is shown.
- **Colours (C):** middle of six photos in different light, one colour for each drawn patch, half measured and half read by eye. Rock: our lit frame before the last changes gave red/green/blue 161/144/117 over the brow, rel5-context-front 162/141/113.
- **Standard or banner:** none seen. The pleated cloths behind both heads are the ends of the diadems.

<a id="relief-vi"></a>
## Relief VI (relief-6 pass 1)
Places are millimetres on the drawn sheet, which is the carved field itself (11000 x 4600): x from its left end as one looks at it, y down; the band between the rows lies at y 2290-2560, the lower ledge at 4390.

- **How it was measured (C):** b110, the squarest photo at hand, laid flat by the four corners of the field, the published 11.00 m broad and 4.40-4.60 m high (an encyclopaedia's table; **corrected 28 Dec 2026:** report I gives no breadth or height, and the plate of 1841 prints 11 x 4.20 m; the site's board has 10.5 x 5; by the photos 4.4 to 4.7 fits best). Plate XIX of report I shows what b110 hides at the right end, and b110 what the plate hides at the left; the plate was bent on by 43 pairs read by eye, some 30 mm apart (middle), the rest by machine: 1.6-19 mm. **The right end beyond x ~9700 rests on the plate alone** (near photos are known since 28 Dec 2026: `h28-rel6-d31`, `-d32`) and may be stretched: the later photos put the men there up to some 10 cm farther left.
- **How well the drawing sits (C):** our render compared piece by piece with four photos: only 5-19 pieces of 114 agree well enough to say anything; there the middle distance is 31-65 mm, the largest 17 cm (rel6-front-square, x 1360, y 1520, where the stone is most worn; that match is weak).
- **Depth (A, report I p. 79):** 5-6 cm at most. Ours (D): bodies 5-6 cm; heads and arms 6-9, **more than published**, as they cast clear shadows on the photos and vanished at 6 cm.
- **How it is cut (A, report I pp. 79, 85-86; Callieri 2020, pp. 90-91):** never finished. The ground is sunk round flat silhouettes; crown, ball of hair and hair of the king only roughed out; two men at the far left hardly begun, beside them a block with a round boss where a third was meant; Callieri thinks a stucco finish was planned, as traces of plaster are reported.
- **Who is who (A, report I pp. 79-85).** Upper row: the king from the front, square beard, cloak with a clasp of two discs, left hand on a long sword between his knees, right hand to a long lance. Its upper end meets an axe-shaped block, drawn as an axe in 1841 (u-map-79). At the left nobles with a bent forefinger raised in respect; at the right the commander with a hand on his sword, the standard bearer, an officer with folded arms, a bound captive and his guard, a head behind them, a second captive looking back and his guard, a man in a pointed cap; three heads of the second rank, one with a raised sword with a cross guard. Lower row: at the left five guards with folded arms and long swords, the king's horse (one foreleg raised, tassel, chest strap with discs), its groom; at the right a man holding out a severed head and its ribboned cap, a child clinging to him, the head of a beardless young man in a cap that ends in an animal's head, a captive in the same cap with his guard, a man of the second rank standing on a slab in the air, a man with a severed head, one with what may be a book, one with an unknown thing, the elephant with its rider, a dagger held up behind it, a man with a tall jar, a man with a bundle of rods (barsom).
- **Counted in our drawing:** 49 people, three severed heads, a horse, an elephant. Two heads are in the photos and not in the report's list: a third behind the guards (x ~540, rel6-lower-left) and one over the captive (x ~7220, rel6-front-square).
- **Which king (A):** commonly Shapur II (309-379): Ghirshman, and Vanden Berghe after the two heads in princes' caps, which he ties to the martyr Pir Gushnasp (in Callieri 2020, p. 91). Others thought of Khosrow II or Shapur I (Herzfeld) or of Bahram II and his brother's revolt (Lukonin), all named in report I p. 86. The board on the spot calls it Bahram II (rel4-board).
- **Date:** in every one of the common readings after 270 (Herzfeld's later one, Shapur I, would allow it; not followed today), so **in the year 270 nothing is carved here**: the scene shows uncut rock, its form ours (D). As it was left it stands alone in the part viewer (`/parts/?part=bishapur/relief-6-cut`): the same drawing without cracks, pits and stains. Nothing was filled in there but the lower legs at the right, which the photos hide behind boulders (from plate XIX and rel6-front-square), and the lower half of the elephant's trunk, from the report's words "in zigzags" (D).
- **Frame (C):** the niche is about 1 m deep at the left, 2 m at the right, with a rough soffit (rel6-right-brow, f162); three long cracks slant over it, one of them the crack that runs down beside the king and through both rows; a hole of about 30 x 60 cm over the nobles; below a sloping shelf and great boulders, at the right so high that they hide feet from below. The level line in the boulders at 3 m under the field is where the old channel ran past, too low to touch the relief.
- **Colours (C):** middle of four photos in sun and shade, one colour for each drawn patch, half measured and half set by eye. Orange at both ends, white where water ran at x 1300-2300 and down the middle (4850-5300), grey-brown over the nobles and the horse (2300-4000), at the right a white spike with black under it. The band at the right was r/g 1.28, b/g 0.72 in rel6-front-24mp.
- **Not shown:** the green shrubs rooted in the great crack and in the hole at the right; the plaster.

## Standards on the reliefs
Only what a photo shows. Forms: carved clearly / worn / only read so by an author.
- **Relief III, row 4, right, over the groom before the chariot (u ~8.0, v 2.27-2.52):** a small upright rectangular block under the ledge. **Not sure:** it may be a tablet or standard held up, or only a piece of the frame. Photo w04 (Wikimedia Commons, page in SOURCES.md). Built as a plain block. No cloth or flag was made out on this relief. **28 Dec 2026:** the excavator describes there a Roman who holds the chariot horses' bridles and "un insigne de légion (?)" on a long pole (report I, p. 70, his own question mark); the plate of 1841 (`h28-coste-53`) draws the pole with a rectangular board. So a standard is likely, not sure.
- **Relief VI, upper row, right, second man:** a standard bearer. Long pole, from its top two narrow bands winding over the heads of the three men behind him. Carved flat (the whole relief is 5-6 cm deep). Described by the first excavator (report I p. 81) and drawn in 1841 (u-map-79); photos g1-pl19, g1-pl21. Sure that it is one; its colours are not known. Seen again on rel6-front-square (relief-6 pass 1): the upper band waves from the pole's top (x ~6.65 m) to about 8.1 m along the brow, the lower one dips to the officer's head and rises again. Carved in the scene as part of the stone.

## Round the palace
Palace-neighbours pass 1, 23 Dec 2026 (`neighbours/plan.js`). A measured on a plan or picture, C read off a photo with its camera solved, D judged by eye.
- **Madrasa:** measured anew on 24 Dec 2026, see "The madrasa" below. What stood here before (walls 0.9 m, bases 0.88 m, ground heaped over the SE wall's foot) was read off one photo and is superseded.
- **The madrasa's age:** the board on the site calls it a mosque or school of the Islamic period, its plan compared with Buyid buildings. So it is not shown in 270. The board's words (f033) are repeated as they stand, without the agency's mark.
- **Block building:** built anew on 24 Dec 2026 as the triumphal arch, see "The triumphal arch".
- **Postern. Too large by 1.3 to 1.45 times: UNESCO sheet 61 gives a tower 7.0 m wide and a door of 1.11 x 2.15 m, see "Claims" (28 Dec 2026).** As built (C, f006; A, sat-postern): in the first round tower E of the rampart's bend, middle (594.5, -290.1), tower ~9.4 m wide and ~3.8 m high today; door ~1.6 m wide (first read as 1.86, too wide beside the photo), springing at 2.33 m, crown ~2.95 m. The arch stands in the front ~1.7 m only; behind it the passage is open (satellite). In 270: tower as high as the rampart (8.7 m), vaulted all through (D); no door leaf, as none is known.
- **Laid-out blocks:** the group N of the temple shows on the satellite picture at x 480-489, z -223 to -216, on a shelf ~1 m under the path (f278); a row NE of the mosaic iwan (f249) and a double row on the gravel W of the block building (b087), good to 1-2 m. Clamp holes: straight slots (f027), on four blocks; which blocks had them is a guess.
- **Not built, and nothing to build above ground (28 Dec 2026):** the long double line NE of the temple (f266) is the underground water passage: pl. X of 1938 writes "souterrain" on it, the plan `h28-temple-plan` "Circuit d'eau". Before, we took it for a wall; no photo of the museum's outside was used.

## One world with Shapur Cave
- **Place (B):** the cave's origin, 29.80784 N 51.61180 E, 1320 m, lies 3965 m E, 3280 m N and 513 m above the point between the columns: 5.1 km in a straight line (96 685 m to a degree of longitude, 110 855 m to one of latitude there). An earlier note had 3960 m. The cave's frame is turned by 20 degrees.
- **Two height grids (B):** both SRTM 1 arc-second. Slid over each other they agree best with the cave's grid some 10 m W and 15 m N of its true place, because the city's was sampled with 111 320 m to a degree of latitude. The valley follows the cave's grid, so OpenStreetMap's river and road lie right on it; the two meet at x 1980 to 2285.
- **Way (B, OpenStreetMap):** valley road 318203824, 485867206, 485867205, 318205399, 737395889; dirt track 1549096803; footpath 408009928; stair 408009929. From relief II to the cisterns about 7.9 km on foot. The bridge stands where road and river cross, at (4840, -1755); its form is ours (D), no photo of it was found.
- **270 (D):** that a trodden way followed the valley then, its line, the ford at the bridge's place and the earthen bank up to the cave's mouth are assumed. No source for the fields of that time: a few by the water are drawn.
- **Between cliff and land (D):** the ground beside and over the cave's measured cliff is a smooth fill; boulders, shrubs and orchard trees along the way are set by rule after mountain-from-below, stairs-up and view-out-plain.
- **Land between the walkable parts:** nobody walks out onto it, but who flies may come down there (`world/open-land.js`). Its height is that of the drawn land, 0.3 m higher over the two mountains' drawn beds; no source of its own. Beyond the outlines of all parts together there is still no floor.
- **Flag:** the only flag of today known from the photos is the one on the mast at the cave's mouth (pano-360).

## The valley floor
(valley pass 1, 23 Dec 2026; metres in the world's frame. B measured on the satellite picture, C from photos, D assumed.)
- **Land use (B):** satellite picture z17, 1 m a pixel, x 1420 to 5780, z -2560 to -140, read by script inside outlines drawn by hand: orchards about 2.1 km², green fields 0.2, open fields 0.25, young or thin orchards 0.2. Kept as a class every 6 m (`valley/plan-data.js`), no pixel of the picture. A tree row or field edge may be off by some 6 m; which field is an orchard was judged by colour and grain.
- **Lanes (B):** 179 straight pale lines of 75 m and more; shorter and winding ones are left out.
- **Rows (C/D):** all rows run with the valley (about 68 degrees), 6.2 m apart, trees 5.4 m apart; on the picture the direction changes a little from field to field.
- **Trees (D):** drawn as oranges. A travel guide names citrus orchards at the shrine of Seyed Hossein, W of the valley; for the valley itself no source was found, only that the fields are dark green on every picture.
- **Villages (B/D):** 484 plots in five villages (Sofla, Sofla Darreh-Shuri, Vosta, Olya, Olya Kashkuli); 250 stand where a roof was made out, the others are filled in by rule inside each village's outline. A plot with no room beside the road is left out. Houses are general ones, none is a likeness. Forms, colours, yards, lamps (45 m apart) are D: no photo from inside a village and none by night was found.
- **Lone trees (B):** 13 619 dark spots of 3 m and more on the slopes N of the road, each a shrub or tree of that size (shade under a boulder may be among them). On the range S of the fields they are set by rule. The ground S of the road W of x 3150 is left plain on purpose. Kinds unknown; the leafless green brooms of view-out-plain and stairs-up look like mountain almond, Amygdalus scoparia, which grows in the neighbouring province (not confirmed here).
- **Escarpment (B/C):** foot and edge traced from x 2960 to 5120; some 120 m high over the cave by the mouth's width (38 m) in mountain-from-below, 100 to 150 m elsewhere. The 30 m elevation data has only an even slope of 90 to 160 m there. Leaning, clefts and beds are D.
- **River bed (B):** washed gravel about 34 m wide below x 3560, 70 to 120 m above it; how much water runs in summer, and where in the bed, is D.
- **270 (D):** escarpment, stones and shrubs as today (so assumed); no villages, orchards, lanes or road; a few fields within 200 m of the water, a trodden way.

## The madrasa
Islamic-madrasa pass 1, 24 Dec 2026 (`neighbours/madrasa-plan.js`). A measured on a drawing, B read off a photo with its camera solved, C read off a photo by eye, D assumed. u runs from the W corner to the N one, v from the W to the S one; heights over the floor.

**Two plans and four elevations.** The excavator's guide (Sarfaraz, LIBRARY.md) prints a plan after its p. 8 (`srf-plan`); UNESCO's sheet 62 of 2017 (`u-map-62`) has four elevations, and beside each a small plan that is a measured one, in vector lines. They agree wall for wall.
- **Scale (A):** the sheet's scale bar is wrong by some 2.5 times. Its written levels give 43.5 drawing points a metre in the elevations, the towers in the elevations then give 0.2944 m a point in the plan. Check: between the court's walls that is 11.73 by 11.93 m, the guide says 11.70; the NW iwan 3.53 by 6.4 m, the guide 3.5 by 6; the short sides 28.1 and 28.3 m in the elevations, 28.2 on the plan.
- **Which way:** the plans' top is NE. The great door in elevation 1 lies at 42 % of the SE wall from the E corner, on both plans too; six bases round the court and one in the small court fall on the places read off f099.
- **Photos solved on it:** u-nom-75-madrasa-air (11 points, most within 3 px of 720) and f099 (9 points, 1 to 7 px of 1024). f099's camera stood on the filled E room, u 25.5, v 20.9, 3.1 m up.

| What | Number | Source, grade |
|---|---|---|
| Outer faces | 28.75 x 26.7 m, the SE side bowed out by 0.4 m at the door; corner towers stand out 0.7 to 0.8 m more | u-map-62, A |
| Outer walls | 1.2 m thick; three shallow recesses inside the NW wall, old openings, walled up outside; four are open on the guide's plan | both plans, A |
| Floor against the drawing's zero | 0.35 m over it | f099's wall tops against elevations 2 and 3, B (+-0.1) |
| Wall tops | NW 0.5 to 1.4 m, SW 0.6 to 1.3, NE 0.7 to 1.6, SE 0.6 at the S end, 3.2 over the door, 0.95 at the E corner | elevations, A; profiles every 0.5 m |
| Ground outside | lower than the floor on every side: SE 0.4 to 0.8 m, NE 0.5 to 1.0, SW 0.8 to 1.15, NW 0.8 to 1.2 | elevations, A |
| Masonry | field stones below, small squared courses laid over them by the repairers, loose stones as capping; round the great door old rubble up to the top | elevations' three colours, u-nom-75-madrasa-se, A |
| Corner towers | round, radius 0.95 m, 0.55 to 0.95 m over the floor | plan, elevations, A |
| Great door, SE wall | opening 0.94 m wide, 1.39 m high over its sill, sill 0.35 m over the floor; jamb stones 0.5 m, lintel 2.0 x 0.46 m, a step before it | elevation 1, A |
| Buttress before the SE wall | u 18.6 to 20.4, 1.3 m deep, 0.5 m high | both, A |
| Foot of the minaret | half-round, radius 1.24 m, in the NE wall by the E corner, 2.07 m high, a slot 0.6 m wide from outside | plan, elevation 4, A; that it is the minaret: the guide, p. 8, names a place on the E side that leads to it, C |
| E room | earth 0.92 m over the floor, held by a wall 2.0 m high (SW) and one of 1.1 m (NW); three steps up | height of the walls elevation 4, A; the rest u-map-62-air, C |
| Stub on the SE wall | u 18.8 to 19.6, 3.7 m long, falling from ~2.35 to 0.7 m | place A, height C |
| Low walls | about 20 rooms, 0.6 to 0.7 m thick, stand 0.2 to 0.35 m | place A, height B (f099) |
| Stone bases | eight today: six round the court as the guide counts, one on the court's E corner, one of the small court's two; plinths 0.52 to 0.63 m square, the bowl as wide as its plinth | both plans, f099's camera, A-B |
| Small court | paved, 5.3 by 3.7 m, off the N corner; for women, says the guide | srf-plan, u-map-62-air |
| Lime coat | on the SE wall's inner face, u 10.4 to 18.7 | u-nom-75-madrasa-air, u-nom-275-madrasa, C |
| Outside | a grown-over heap of stones and the line of an older wall SW of it; a row of dressed blocks from (440.6, -200.5) to (443.6, -185.3); loose blocks before the door | u-nom-75-madrasa-air, B; satellite picture, B; loose ones C (+-2 m) |

- **Not shown:** the large jar by the N corner (u-nom-275-madrasa, when the dig was new; not on the pictures of about 2017), the second base of the small court (the same), paintings of the NE iwan, letters on the bases: no photo shows one that can be read. The guide's plan marks a circle in a square in the room behind the great door: a dome, or a pattern of the floor; it does not say.
- **The board** stands inside before the SE wall on the pictures from the air; f033 shows it before a wall of squared stones beside rubble, which fits the SE wall's outside, years earlier.
- **The land** round the building in site.js is brought down to the measured feet (`madrasaLand`), in today's state only.

### What the excavator's guide says (Sarfaraz, no year; dig from Bahman 1347 / 1969)
Read whole, 24 Dec 2026. Page numbers are the book's own.
- **P. 5:** seventy trenches of 10 x 10 m; three of them (K 28, K 24, I 30) went below the Sasanian floor and gave things of the first millennium BC, "probably Elamite".
- **Madrasa, pp. 6-8:** found under a mound of more than 10 m on the N side of the town. Bishapur declined in the 2nd-3rd c. AH and flourished again from the early 4th; the foundation belongs to that time (he cites the taking of the town by the Buyid Hasan in 321 AH and Ibn Hawqal), its plan agrees with Buyid buildings; the plan's caption says 4th and 5th c. First it was a cross; **after an earthquake it was rebuilt with four iwans.** Court 11.70 m square, open, with six bulbous stone bases on cubes carved in different patterns: one before the N iwan, one before the S, two before the E, two before the W. **A fire** burnt the limestone bases through. W iwan 6 x 3.5 m opposite the E one, a room on either side; benches in the N and S iwans; the S iwan some 50 cm higher than two others, before it a step of 30 x 65 cm, 25 cm high. Mihrab beside the W iwan, in a space of 2.5 x 2 m; nothing of its form is left. Koran texts with plant ornament on the bases; colours in the paintings of the N iwan. Beside the S iwan, by the prayer room, an entrance leads straight to the court; on the E side a place leads to the minaret. Passages round the court served as classrooms. Two courts, the larger for men, the smaller for women.
- **Its compass:** his W iwan is our NW one (its measures fit only that), so his N is NE, his E is SE, his S is SW.
- **Temple, pp. 9-11:** side some 14 m; four doors 3.57 m high and 1.60 wide; walls 2.35 m; pit 27 x 27 x 6 m; no roof, "it had no dome"; a stone at the end of the E corridor divides the water into three channels, a narrow one 6 cm deep runs along it.
- **Hall, pp. 12-13:** 781 m2; N iwan 9 x 7 m, its door 1.8 m; 64 niches in all; middle 23 x 23 m; used in the time of Shapur and his sons, then an open court after the vault fell.
- **Mosaic iwans, p. 14:** **two** of them, on the E and W, facing away from each other; pilasters in stucco with red, black edges and blue bands; court some 33 x 20 m.
- **"Valerian's palace", pp. 15-16:** 150 m E of the hall; blocks 45 x 70 cm with iron clamps, two shells; the inner one dressed, the outer coated with gypsum but for edges and door frames; N door 5.30 m high, 1.70 wide; broken friezes in relief; pulled down for its iron in late Sasanian times.
- **Statue, p. 21:** some 7 m high, foot 1 m; two small Sasanian basins in the cave; no dig there yet. **P. 22:** a relief of Shapur at Tang-e Qandil, 20 km off.

## The Islamic period (studied 23 Dec 2026)
The whole study with sources and grades is [ISLAMIC-ERA.md](ISLAMIC-ERA.md). Result: not enough evidence for a state of its own. What today's ruin can use from it:
| Fact | Value | Source, grade |
|---|---|---|
| Great building in the south (residence, later mosque) | corners W (-405, 536), N (-326, 480), E (-296, 530), S (-375, 588); ~94 x 60 m, long side at bearing 234.2 / 54.2 | satellite z18, B |
| Its pier hall, at the SW end | ten rows along the building, five on each side of a middle space 13.4 m wide (axis to axis); piers 4.25 m apart in a row, rows 4.45 m apart, at least six piers deep; first pier ~4 m from the SW wall, outer rows ~3 m from the long walls | satellite, turned to the walls, B |
| Its piers | round, of small squared stones in courses, on square bases of rougher stone; stand 1-1.5 m; one wall end ~5 m | photos i02, i05, C |
| Plan of the town of 1936 on the scene | x = 1.2171 p + 1.0197 q - 1406.1, z = -0.9837 p + 1.3378 q + 113.8, for p, q in points of the picture i01 scaled to 1700 wide; good to 5-25 m, but ~35 m too far SE near the columns (there take off 17 in x and 34 in z) | eight points, B |
| Walls against the columns' shafts | houses of river stones built right up to them, cleared away 1935-41; dated there to the 13th-14th c. | first excavator's vol. I p. 35, pl. XL (i09), A |

## Inscriptions
(23 Dec 2026, inscriptions pass 1.) No letter in the scene comes from a font and none is guessed. What no photo shows stays plain stone, in both states.

| Text | Script | Reading and its source | Sharpest photo, height of a letter | Drawn? |
|---|---|---|---|---|
| NE votive column, upper: Apasay the scribe, AD 266 | Middle Persian (inscriptional), 16 lines | first edition of 1936, p. 124-125 (s36-letters), every sign drawn there; c54, line by line in Persian (below) | c51, some 35 px | all 16 lines in the edition's order; end of line 13 hammered out already in 1936: only its last sign, in 270 |
| The same, lower | Parthian, 12 lines | first edition of 1936 (the same page) | c51, some 35 px | lines 1-8 (today as far as they stand); 9, 11 and 12 in 270 only, with the words the edition gives; 10 is lost and left out |
| SW votive column | none seen | - | b070, c60, c62 | - |
| Relief II, between horse and kneeling man: BŠm, late Sasanian | Middle Persian, some five short rows | "May the lords be immortal; Mah-Adur-... wrote it" (MacKenzie 1983, as given on the Sasanika site) | b083, letters some 8 px; raw/rel2-hk43.jpg, some 25 to 35 px (found 28 Dec 2026: four to five rows slanting down to the left) | not yet; today's state only |
| Reliefs I, III, IV, VI | none known to the sources read; none seen on the photos (VI looked over again on the 24 MP photos, relief-6 pass 1) | - | - | - |
| Relief V, behind the king: Narseh in place of Bahram I (after 293) | Middle Persian, 11 lines | name, titles and descent of Narseh; no letter-by-letter reading found | c55, some 25 px | lines 2-11 in part; line 1 lies in shadow on c55 |
| Palace, temple | none found | - | - | - |
| The colossal statue | none found | - | - | - |
| Cave, west wall, panel 1 (1958) | Persian, nastaliq, 14 rows and a date box | read on c56 (below) | c56, 24 mm lens, 50 px and more | yes, whole, with the officers' names, but for the places chiselled away or stained |
| Cave, panel 2 (1958) | Persian, nastaliq | title and 12 rows, read on c57 (below) | c57, title 200 px, lines 60 px | yes, whole |
| Cave, writing right of panel 2 | Persian | a corner on c57 only | - | no: the third slab is plain |
| Board at the madrasa | print | - | f033 | type in reality, left |

**Reading of the 16 lines (c54, our English after its Persian):** 1 month Farvardin, year 58 of the fire of / 2 Ardashir, year 40 of the fire of Shapur, / 3 year 24 of the king of fires: this image / 4 of the Mazda-worshipping lord Shapur, king / 5 of kings of Iran and non-Iran, whose seed is from / 6 the gods, son of the Mazda-worshipping lord Ardashir, / 7 king of kings of Iran, whose seed is from / 8 the gods, grandson of the lord Papak the king; and it was made / 9 by Apasay the scribe, from Harran / 10 the city, from his own means; and he / 11 to the Mazda-worshipping lord Shapur, / 12 king of kings of Iran and non-Iran, / 13 whose seed is from the gods, gave this image. / 14 And when the king of kings saw this image, he / 15 gave Apasay the scribe gold / 16 and silver, slaves and maids, garden and goods.

**How the column is drawn (pass 2, 24 Dec 2026).** The shaft on c51 is unrolled as before (camera solved from its two outlines). Laid beside the edition's drawing of 1936 the photo agrees with it word by word, in lines 1 to 13, 15 and 16 and in the Parthian lines 1 to 8. So the text is now composed: the signs and their order are the edition's, each word stands between the two ends it has on the photo, and a script moves first the word, then each letter onto its cuts (9 px at most) and notes how clearly the photo shows it. The letters' forms are ours, 24 Middle Persian and 17 Parthian ones drawn after the shaft, each time a little different; the edition's drawing was read, not traced. 1105 strokes; 107 of them are gone today (mortar, broken edge). The 768 strokes of pass 1, noted by eye, had left out or misread many letters, above all in Parthian.
**What is not certain there.** The corpus of 1978 was found on 28 Dec 2026 (LIBRARY.md, `back-1978-staatsinschriften.pdf`, pp. 378-383 and 490-491) and is not yet compared with our letters; where it reads otherwise it wins. Narseh's line 1 begins there "ptkly znH mzdysn". In the edition's brackets (parts of the Parthian lines 4, 5, 8, 11, 12) the letters are restored after the upper text, by the editor, not by us. A reviewer finds our Parthian too upright and too loosely set beside c51.
**How the cave's panels are drawn.** c56 and c57 were laid flat at 3000 px a panel; true proportions from the lens (24 and 22 mm): 1.32 x 2.18 m and 1.30 x 1.65 m if the breadth of about 1.3 m holds (D). A script proposed strokes from the dark side of the cuts, each was looked over by eye on enlarged pictures, false ones taken out, missing ones drawn by hand; then the words a blind reader could not read were drawn anew. 1538 and 1186 strokes, dots and rings (`src/scenes/shapur-cave/letters/*.txt`), packed by `gen/panels.py`, shown by the shared `inscription()`.
**Blind readings (24 Dec 2026), of the drawings alone.** First reader: panel 1 some 15-20 %, panel 2 some 60-65 %. After mending, a second one: some 40 % and 70 %. So many small words, above all in rows 5, 6 and 11-14 of panel 1 and 10, 11, 13 of panel 2, are still not cleanly drawn.

**Panel 1, our reading of c56** (the lines are stacked on two levels; [ ] damaged, … gone, (?) not sure):
1 در زمان سلطنت اعلیحضرت شاهنشاه ا[یر]ان … / 2 بزرگ ارتشتاران … شاهنشاه دوم سلسلهٔ … بفر[ما]ن (?) / 3 همایونی مجسمه شاپور اول شاهنشاه دوم سلسله ساسانی که بیش از هزار سال بخاک افتاده بود / 4 مجدداً بر پا گردید / 5 فرمان همایونی دائر بر … مجسمه بوسیله … رئیس ستاد ارتش … به سر لشکر محمد تقی مجیدی / 6 فرمانده سپاه ۵ … با تلاش شبانه روزی در ساعت هفده روز بیست و ششم بهمن ماه یکهزار و سیصد و سی(?) و شش خورشیدی / 7 مجسمه بجای خویش(?) استوار گشت ◆ این تلاش تحت رهبری و نظارت مستقیم / 8 سرلشکر محمد تقی مجیدی فرمانده سپاه ۵ و توسط هفت(?) نفر از افسران و یکنفر غیر نظامی … ۱ سرگرد فنی(?) احمد بیضائی / 9 ۲ سروان پیاده … ۳ ستوان یکم مهندس حسن بختیاری ۴ ستوان یکم پیاده … آیرملو / 10 ۵ ستوان دوم مهندس … جواد عماد(?) حقی(?) ۶ ستوان دوم پیاده اصغر شکور(?) … ستوان سوم پیاده مصطفی افراسیابی / 11 ۸ غیر نظامی استاد … مختاری و بالغ بر دویست نفر درجه دار و سرباز و هنرمند از پادگانهای شیراز و کازرون [که] نام آنان در دستور … / 12 سپاه ۵ درج گردیده انجام پذیرفته علاوه بر پا کردن مجسمه تکمیل جاده اتومبیل رو از رودخانه شاپور تا ایستگاه اتومبیل و احداث راه سواره رو کوهستانی / 13 از ایستگاه اتومبیل تا پای دهانه غار و ساختن دویست و سی پله با سنگ تراشیده … و نرده آهنی و ساختمان / 14 … با دیواره سنگی و پله های مربوطه در داخل غار نیز توسط همین افسران و افراد نامبرده بالا ساخته و پرداخته / date box: ش[ده] است سپاه ۵ بهمن ماه ۱۳[۳۶] (the last two figures are broken; the year stands whole on panel 2).
Several titles and the whole left half of line 1 were chiselled away later; the scene shows broken stone there and no letters. It is the best source for the works of 1958: 230 steps, the road and the path.
**Panel 2, our reading of c57:** title ترجمه کتیبه پهلوی شاپور اوّل در نقش رجب / 1 (اورمزدپرست خداوندگار شاهنشاه ایران [و] انیران فرستاده از طرف خدا پسر اورمزدپرست / 2 خداوندگار اردشیر شاهنشاه ایران فرستاده از جانب خدا پسر خداوندگار پاپک شاه) / 3 خلاصه شرح دوره زمان شاهنشاهی شاپور اول / 4 شاپور اول پسر اردشیر در سال ۲۴۱ میلادی بر تخت سلطنت نشست / 5 در همان سال شورش ارمنستان و هاترا را نشانید(?) و سپس با رومیها مصاف داد و نصیبین را / 6 گرفت و تا انطاکیه و دریای مدیترانه پیش رفت (۲۴۱ تا ۲۴۴ میلادی) / 7 از ۲۵۸ تا ۲۶۰ میلادی مجدداً با رومیها جنگید سرانجام منجر بشکست رومیها / 8 و اسارت والرین امپراطور روم گردید شاپور اول شاهنشاه ایران کوردیاس(?) / 9 از اهالی انطاکیه را بسمت امپراطوری منصوب نمود و تمام آسیای صغیر مسخر(?) وی گردید / 10 مانی فرزند پاپک در زمان این پادشاه دین خود را عرضه داشت از کارهای برجسته عمرانی شاپور / 11 ساختمان سد شادروان بر روی رود کارون است، ساختمان شهر شاپور که اینک خرابه های آن / 12 شش کیلومتری جنوب باختری این … موجود است شهر نیشابور خراسان و جندیشاپور در خوزستان … – سپاه ۵ بهمن ماه ۱۳۳۶.
**The rock round the panels** (c56, c57): a field dressed with a toothed chisel, broken edges above it, the face sunk some 5 cm behind slanting sides (depth D); over panel 1 a niche with the crown (c59). The plain third slab of pass 1 is gone: no photo shows it.
**Place and size.** On c62 (nearly level) the shaft's foot, the text and the capital give: line 1 at 0.68 of the shaft's height (4.25 m over its foot in the scene), the mortar's upper edge at 0.47, the square socket at 0.87, a lower hole at 0.36; the text's middle looks to the SE, some 4 degrees right of the socket (c51, c53). The text is 0.73 m broad along the round and about 1.4 m high, a line every 5.5-6 cm, letters 2-2.5 cm (C). The unrolled photo alone gives 18 % less height; the level photo is followed.
**The stone round it.** Socket, crack, mortar and the worn row at line 14 are now where c51 and c53 show them; the shaft's drum joints were moved to fit (3.46 and 2.76 m).
**In 270** the text stands sharp and whole on a shaft of one stone, without crack and mortar, with the lower lines from the edition; line 10 of the Parthian and the hammered word of line 13 stay out. Narseh's text is later than 270 and not there.
**Narseh's text** stands at the panel's right edge, some 0.96 m broad and 1.2 m high (c63, c55; C). Since relief-5 pass 1 it stands on the drawn stone beside the king's mantle, at the same place. rel5-front-sidelight and rel5-inscription show it better than c55 did, and are not used for the strokes yet: for the part "inscriptions".

<a id="official-drawings"></a>
## What the official drawings say
Sources pass 1, 24 Dec 2026. Files in brackets are rows of SOURCES.md. `u-map-NN` are the heritage base's own measured drawings (levels to the centimetre), `g1`, `g2` the first excavator's volumes, `s36`, `r35` the reports of 1936 and 1935. All A unless a letter says otherwise. **The column "In the scene" gives what stood there before; temple and iwan were mended after these numbers on 24 Dec 2026 (corrections pass 1).**

### Temple (u-map-54 to 59; s36; second report 1938)
Levels from the drawing's zero, about the ground outside.
| Fact | Value | In the scene |
|---|---|---|
| **Which wall has the gable and the bulls** | the **north-west** wall, opposite the stair. Said by the report of 1936 (p. 119), shown by its plate XL, by the base's sections A-A and C-C and by the peaked shadow on the satellite picture. The other pair of bulls, found in the rubble, belonged to the south-east wall | on the SW wall, in 270 also NE: **wrong by a quarter turn** |
| Court | 13.70 x 13.73 m | 14.0 |
| Walls | solid, 2.36-2.45 m: two faces of squared blocks joined by dovetail clamps, rubble in mortar between; outside 18.5 m a side | 3.2 m with the corridor inside: **wrong** |
| Corridors | outside the wall and under the ground, 1.73-1.79 m wide on NW, NE and SW, vault about 4 m high; SE only 0.83 m | 1.1 m wide, inside the wall |
| Levels | sunk floor -6.50, ledge along the walls -6.20 (1.36-1.41 m wide), corridors -6.36 to -6.55; ground -0.25 | ledge 0.45 m wide |
| Tops today | side wall over the stair's left +3.30/3.38, the other +1.33/1.55, gable +5.88, stump of a bull +6.90; stair side +0.55 to 2.40 | - |
| Doors | 3.30 high, 1.60 wide (1936); 3.75 with the lintel's band (later excavator) | 2.5 x 1.14 |
| Stair | on the middle of the SE side, 25 steps of 0.23 m, 1.54-1.65 m wide | 13 steps, 1.15 m, 2.6 m off the middle |
| Blocks | on average 1.20 long, 0.65 high, 0.50 deep | 0.47 high |
| A bull | 2.00 long, 1.20 high in two courses (0.55 + 0.65), standing out 1.20 m; horns and ears were set in separately (s36-fig1-bull) | - |
| Water | tunnel from the river at the N corner, a small dark room, a basin and a great jar at the W corner; gutters along the corridors; a soakaway under the floor | not built |
| Window | an arched one under the third and fourth bull of the NW wall, seen in 1809 and 1841; four bulls stood in 1809, three in 1841, two in 1931 | not built |
| Roof | open question: beams on the bulls (Iranica; the base; study of 2016); open with only a canopy over the ledge (excavator in 1938) | open |

What stands today is partly new: the temple was taken down in part and rebuilt in 1975-76, repaired again 1980-91 (Athar article).

- **Basin and jar** (second report, 1938, in pp. 12-19, A): near the W corner, on the level of the town, of well-fitted squared stone, filled by a pipe of baked clay ending in a channel cut in slabs; at its N corner the remains of a very large jar of red clay. The text gives no size or exact place. **Seen on 28 Dec 2026: plate X, 1 draws it to scale (about 2.6 m square, 14.7 m SW and 8.7 m NW of the court's middle), and it still lies there, sunk in the ground (`h28-temple-basin`).** The scene still has 3.6 x 3.0 m, a box 0.62 m high, at another place, in 270 only: wrong, see "Claims". The jar, 1.5 m high, stays D.
- **Heights in the scene:** the court's floor is 7.03 m under the palace's ground (stair's head +0.53, floor -6.50); the temple stands 20.0 m SW and 46.4 m NW of the hall's centre (u-map-50).
- **The window of 1809 and 1841:** the drawing of 1841 (u-map-72) has its flat arch exactly over the door's axis, where section C-C draws the wedges over the door's slab; we took it for the door's head above the rubble (C) and built no window. **To be dropped (28 Dec 2026):** stones of a window's arch were found by the building and its lower jamb in the wall (Heydari 2016, pp. 71-72, after Mansourifard 2007), see "Claims".
- **Bulls:** in 1841 three stood about 2 m apart; with the two stumps of today that gives places at -3.1, -1.1, 0.95 and 3.0 m from the middle (C).
- **Wall height in 270:** gable top +5.96 and the bulls' two courses, 1.20 m: 13.7 m over the floor ("14 m", 1936).

### Votive columns (s36-fig3, s36-pl42; u-map-63 to 65)
| Fact | Value | In the scene |
|---|---|---|
| Shaft | **one piece** of 6.06 m, broken by an earthquake; set up again about 1975. The joints seen today are breaks with mortar | six pieces today; one stone in 270 since 24 Dec 2026 |
| Axis to axis | 3.30 m (1936); 3.17 m scaled on the base's drawing | 3.2 |
| Shaft with base | 6.60 m in 1936; about 7.3 m as it stands now, the losses filled with mortar (B, scaled) | 6.71 |
| Steps | 0.47 (lowest), 0.33, 0.31 m; the lowest is the common platform, 6.60 x 3.30 m | 0.27, 0.50, 0.47 |
| Base | round mouldings straight on the top step, no square slab under them on the drawing | a square slab 1.3 m wide |
| Capital | Corinthian, three rows of acanthus and double volutes, 0.70 high, 1.10 m across, a small flower in the middle of each side; the second one, found broken in 1937, was the same | 0.74 x 0.94; S one a lump, as it is today |
| Sockets | on **both** shafts, SE side, 0.15 x 0.08 m, 0.75 m under the capital; a rosette of six petals at the top of the inscribed shaft | on the NE shaft only |
| Pedestals before the SE side | three: middle 1.67 x 1.70 m, right 0.60 x 0.52, left 0.58 x 0.42 m, the small ones in line with the columns (altars, says the excavator) | only the middle one |
| Masons' marks | Greek letters on the steps | not shown |
| Whole height today | about 9.1 m over the paving (level +2.67 against -6.4) | 8.7 |
| Found by it | a knee and a draped torso, of marble | - |
| Walls round it, tops over the paving | 2.2 to 3.7 m (levels -2.80 to -4.24); the vaulted rooms -2.80 | agrees |
| Statue's place | not known: on the middle pedestal, over a beam on both capitals, or on brackets in the sockets (1936, p. 122) | middle pedestal |

### Cruciform hall, mosaic court, iwan (u-map-50 to 53; g2-plan3 to 5; report II pp. 11-35)
- **Hall:** 22.7-22.8 m between the arms' corners, 36.8 m from door to door, arms 6.9 m deep. Floor to cornice 3.80 m; niches 1.10 m over the floor, 0.73-0.75 wide, 1.15-1.19 apart; painted black, meanders and scrolls red (1938). Highest masonry today +9.48. Corridor walls 5.70 m to the vault, about 7 m in all, a band of stucco triangles where the vault began.
- **Iwan in 270 was another building.** The mosaics lay on the floor of a first hall, 14.80 m wide and about 18.10 m deep, with niches and stepped pilasters along both sides, open to the SE, its back wall without openings. The present side walls, **the four piers and the passage behind them** are later: Shapur II at the earliest, partly end of the Sasanian time (report II pp. 22-32; Iranica). In the scene's 270 these piers stand: **wrong**. Whether the two side halls existed is not known. A study of 2020 dates even the mosaics to Narseh (293-302).
- **Underground room** beside the iwan: 22 steps, 1 m wide, down 5 m; 2 x 2 m, four niches 0.65 m deep, small dome on squinches (g2-plan3, g2-pl04). Date not known.
- **Mosaic court:** half-columns along the walls 3.53-3.70 m apart, mosaic border 0.60 m wide.

- **Its decoration, what is known** (report II, pp. 22-24, 145, 149, 178, A): plaster stood some 10 cm high round some panels; of the wall's ornament no piece was found, and the excavator takes carved stucco for likelier than painting, because niches and pilasters leave no room for pictures. The middle of the floor had no mosaic bed; slabs of polished black stone lay there, "perhaps even of different colours", probably in a geometric pattern. The use: banquets. The carved stuccoes found in the iwan (pl. XXI, XXII) are late Sasanian or early Islamic, so they are not used.
- **Its decoration in the scene** (corrections pass 2, D; the floor's squares and lozenges gave way to black slabs in ghirshman pass 1): Greek key, scrolls and the cavetto are those reported from the cruciform hall under the same king (p. 178), in the reported red, blue, yellow and black (chapter on the mosaics); where they sit, the five niches of the back wall, the floor's squares and lozenges and the lamps are ours.
- **Why the back wall is closed:** p. 23: the wall with five openings "must not have existed in the first building"; the mosaic runs on under it and is cut by it. Plan III and today's ruin show the later state.
- **Iwan of 270 as built** (g2-plan4, B): pilasters 14.2 m apart, niches 0.4 m deep in two steps, six on each side as drawn and a seventh assumed; back wall on the line of the later passage's outer wall; front opening 10.55 m. Vault 12.1 m high: D.

### The main dig reports against the scene
Ghirshman pass 1, 24 Dec 2026. **G1** = *Bichapour* I (1971), **G2** = *Bichapour* II (1956); page numbers are the printed ones. G1 leaves the palaces out on purpose (p. 7: only the reports of 1936 and 1938 describe them); its use here is the town. "Newer" is the heritage base's measured plan and sections of 2017 (u-map-50 to 53): where they differ, they win.

| What | The dig reports | Newer | In the scene |
|---|---|---|---|
| Mosaics of the iwan | 18 panels found, 24 heads kept of some 40; each described (G2 pp. 38-60) | - | was a border with invented figures; since this pass panel by panel, see below |
| Middle of the iwan's floor | slabs of polished **black** stone, torn out later (G2 pp. 14, 24; G1 p. 16 "covered with very fine slabs of polished black marble"); "perhaps of different colours" (G2 p. 145) | - | was black, cream and red in lozenges; now black, in squares; the pattern stays unknown (D) |
| Court's length | 34.40 x 19.75 m (G2 p. 78, plan V) | 48.49 x 19.64 m: his end was a later cross wall | 47.5 x 19.4 m |
| Its half-columns | seven a side, rough stone under thick plaster, on square bases with a moulding of plaster; 3.40 to 3.70 m apart (G2 pp. 78-79) | eight a side, bays between them on the NE | eight a side in both states, stumps today; upper part assumed (D) |
| Its mosaic | one running border, no panels; a winged genius with a garland, a bird over a flower, a plant beside a figure, a man's head (G2 pp. 80-83) | gone | was a plain strip in the portico; now along both sides in 270; reach into the court and order of motifs ours (D) |
| Its two ends | "two shallow iwans", a guess (G2 p. 80) | a portico of eight piers in the SE | portico, after the newer plan |
| Side piers of the portico today | - | +1.65 over a floor at about +0.7: some 1 m (section B-B; f190) | were 2.2 m of plaster; now 1 m of squared stone |
| Court's floor | 0.50 m lower than the hall's (G2 p. 78) | about 0.35 m lower (section A-A) | level with it: **still wrong** |
| Wing SW of the court | only its doors, "private apartments" (G2 p. 78) | a hall with half-round niches and ten rooms | was a few invented walls; now after the plan, see below |
| Niches of the great hall | 64, half-round in plan (G2 plans II, III) | the same | round in 270 since this pass; today still flat-backed |
| Iwan's side halls | SW one 5 x 11 m with vault, NE one 5 x 13 m, a square domed room behind (G2 pp. 15-16), of the later building | outlines agree | today: walls without the vault's spring; 270: not shown |
| Underground room | 22 steps, 2 x 2 m, dome on squinches; early Islamic, second half of the 7th c. (G2 pp. 16-17, 35) | on the plan | **not built** |
| Order of building | temple and iwan first (about 266), cruciform hall soon after, perhaps finished by a successor; triple iwan under Shapur II; back wall and passage late Sasanian; stucco early Islamic (G2 pp. 25-35) | a study of 2020 dates the mosaics to Narseh | 270 shows hall, temple and first iwan together |
| Dome of the hall | "more than 20 m" (G2 p. 12), "about 25 m, walls over 6 m thick" (G1 p. 5) | doubted | 23 m |
| Size of the town | about 155 ha (G1 p. 33) | 200 to 230 ha (gazetteer, Wikipedia) | about 200 ha |
| Walls | two only, SE and SW, without towers; the river banks, some 15 m over the water, open: "a town left open" (G1 p. 29) | towers on all sides (gazetteer after the later digs); N rampart dug with its towers | wall and towers all round: the later digs |
| Streets | two avenues crossing at the columns, smaller streets in a loose grid; no blocks of houses back to back: **each house in a garden of its own** (G1 pp. 30, 33) | grid seen; houses not dug | streets fronted by rows of houses: **to be thinned out**, part royal-quarter |
| Middle of the town | "a square at the crossing is probable"; the statue about 2.50 m, between two **fire altars**; a knee of white marble found (G1 pp. 17-18, 29) | two small pedestals measured (u-map-65) | altars **not built** |
| S part of the town | free of buildings under the Sasanians, "a park?" (G1 p. 35) | - | houses there: **to be looked at** |
| Palace B ("Valerian's") | the only palace all of dressed stone; carved blocks of battle and submission from its front (G1 pp. 16-17, pl. XXXV, XXXVI, figs. 16, 17); perhaps the marble mosque of 985 | trench with one wall | one wall; carved blocks **not shown** |
| Plants | olive groves famous under the Sasanians, gone now; date palms at their upper limit; konar, wild fig, mulberry (G1 pp. 22-23) | - | palms common in 270, no olives: **to be changed** |

### The mosaics, panel by panel
G2 pp. 38-60, plan IV, plates A, B, V-XV. The places are his, from the SE end on the SW side (I-XI) and from the NW on the NE side (XII-XVIII). Sizes: figures 0.70-0.86 x 0.47-0.70 m, dancers 1.47 x 0.70, heads 0.82-1.26 m long and 0.31-0.47 high, ornament 0.55-0.68 x 0.22-0.25. Stones some 8 mm here (about 40 rows to a head on plate A, B).
| No. | Subject | In the scene |
|---|---|---|
| I | birds on branches along the front, yellow ground (one end found); cubes at the corner | repeated over the whole front (D) |
| II | young woman, veil, flowers and half-made wreath, a smooth column | yes; dressed |
| III | four heads: young woman; beardless man with laurel and a **polo stick**; woman with rich flowers; bearded man with ram's horns and arrows | yes |
| IV | lady in a red-violet gown with pale blue shawl, flowers, wreath; small building | yes |
| V | four women dancing into a building; heads cut away | yes, heads and raised arms ours |
| VI | three heads: bald man with red beard, woman with laurel, pale young man | yes |
| VII | woman weaving a wreath hung on a gnarled tree | yes; dressed |
| VIII | harpist on a cushion, six strings, red curtain | yes; dressed |
| IX | bearded man in profile, youth, stout woman, old man with white beard | yes |
| X | lady on cushions with a square straw fan | yes |
| XI | man in profile, a woman (cut by the later wall) | two found, two ours |
| XII | woman, old man, dark man with small horns, a fourth lost | yes, the lost parts ours |
| XIII | standing woman in garnet, upper half gone | upper half ours |
| XIV | youth in profile, broad-faced man, woman, youth | yes |
| XV | dancers with veils held wide; only legs and veils left | rest ours; dressed |
| XVI | woman with red veil, flowers, wreath; upper half gone | upper half ours; dressed |
| XVII | young man, old man, woman, man with laurel | yes |
| XVIII | woman in pale green beside a plant with three stems; upper half gone | upper half ours |

- **Lost altogether**, filled in by us after their neighbours (D): two rows of heads on the SW side (4 and 3), four panels at the N end and one row of heads on the NE side, everything N of XI and beside the seventh niche.
- **Dressed:** the women of II, VII, VIII, XV and XVI wear only veil and jewels in the originals; here the veil is drawn as a dress. A choice of ours, not a finding.
- **Drawn, not copied:** `palace/mosaic/`: lines and shapes of our own after description and plate, turned into stones by program. The two colour plates (A, B) were looked at for tone. No picture is shipped.
- **What they were for** (G2 pp. 178-180): a banqueting hall; dancers, musicians and wreath makers stand for the feast, the heads for court and family. He takes the heads for likenesses of real people.

### The wing SW of the mosaic court
u-map-50 (plan), u-map-51 and 52 (sections), 2017, A; `palace/west-plan.js` keeps the plan's own points, 28.27 to the metre. Laid over the scene seen from above the walls agree within about 0.3 m.
| Fact | Value | Grade |
|---|---|---|
| Hall | 9.22 x 17.48 m with a shallow arm at the SE end; 20 half-round niches 0.78 m wide, two more in the arm | A |
| Long room; pillared room; room at the S corner | 7.20 x 14.89; 6.13 x 15.28; 6.05 x 2.99 m | A |
| Walls today | 1.1 to 2.4 m over a floor taken as level (tops +1.80 to +2.50 over floors at +0.25 to +0.75) | A at the sections, else D |
| Leanings | walls that lean are drawn straight or in steps, up to 0.4 m off (long room, wedge W of the hall) | known fault |
| That it is Shapur's | taken from its niches, the same as the cruciform hall's; no text found that dates it | C |
| Vaults, heights, the yard without a roof, plain plaster, lamps in 270 | assumed | D |

### The triumphal arch
The gateway of eight piers N of the rampart, "Sasanian entrance" to the heritage base. Two surveys: the base's drawing of 2017 (u-map-60: plan, two elevations) and A. Shahmohammadpour, "A Sasanian Triumphal Arch in Bishapur", *Near Eastern Archaeology* 84.4 (2021), pp. 306-315 (**S**; read whole on 24 Dec 2026). He takes it for a triumphal arch after Roman and Syrian models, on the axis bridge - columns of the city's grid; neither city gate nor summer house (the guess of Sarfaraz, who found it, S p. 307).

| Fact | Value | Source, grade |
|---|---|---|
| Size | 22.6 x 21.1 m | S p. 307, A. **The drawing's written lengths (25.88 x 24.17; passages 4.08, 5.33, 2.34, 2.53) are 1.146 times its own scale bar**; by the bar it gives 22.5 x 21.4 m, and so do S, the air photo (S fig. 4) and the satellite picture. The bar is right, the numbers are not used |
| Outline in the scene | traced corner by corner off the drawing, 44.2 px a metre, its skews (up to 3 degrees) kept; laid on the satellite picture by eye within ~0.3 m; 14 corners of the air photo fit it to 0.13-0.20 m | A/B |
| Axes | the three passages run SW-NE (bearing 53.5), the long cross passage NW-SE. An older line here said NW-SE: wrong | S figs. 3, 5, A |
| "Elevation 2" of the drawing | is the NE front seen from outside, though its arrow stands at the SW one: the steps, the new and old work and the tall pier D agree only with S fig. 9 | our reading, sure |
| Pier A | 3.50 x 9.50 m; no old stone; set up again to ~1 m in 1975; river end fallen | S p. 309 |
| Pier B | 2.80 x 9.35 m; old on the S side to ~1.20 m; half-column rebuilt; blind channel; bank of debris 2.5 x 0.5 m | S p. 309 |
| Pier C | 2.80 x 9.52 m; old to ~2 m; half-column 46 cm wide, 27 cm proud, two thick coats of gypsum; blind channel 16 x 53 cm, 1.24 m up; row of long blocks 24 cm high, 35 wide to B | S pp. 309-310, fig. 9 |
| Pier D | 4.96 m deep, mostly old; closed room 1.30 x 4.60 m with old plaster, perhaps a stair; channel 1.00 m tall, 18-22 cm wide, 1.19 m up, right through, met by one 46 cm wide from the W | S p. 310, fig. 10 |
| Pier E | 3.70 x 7.05 m; only the W end old | S p. 310 |
| Pier F | 2.93 x 7.00 m; W front old, ~1.50 m; half-column 58 cm wide, 33 proud, bare stone, on a gypsum plinth 57 x 104 cm | S p. 310 |
| Pier G | 2.94 x 7.08 m; the best kept, to 2.20 m; half-column ~65 cm wide, 35 proud, on a round base on a square plinth; gypsum step 10 cm high, 40 wide on its inner end | S p. 310, fig. 11 |
| Pier H | 5.11 x 7.10 m, to 2.50 m, SW corner new | S p. 310 |
| Openings | side passages ~2.20 m, the middle one 3.68 m; the middle room 4.58 x 9.30, NW room 3.50 x 11.32, SE room 4.06-4.15 x 9.23 m | S p. 309 |
| Heights over the drawing's zero | A +0.55 to +0.98, B +0.95 to +1.58, C +2.1 to +2.67, D +3.25 in front and +2.28 behind, E +0.94; F, G, H from S's text and fig. 17 (C) | u-map-60, A |
| Ground | -0.40 in the middle, -0.45 before C, +0.25 behind D; zero at 7.05 m in the scene (ours) | u-map-60, A; B |
| Pavement inside the rampart | on the line of the cross passage, 385 cm wide between standing stones | S p. 308, figs. 5, 6; slabs after his drawing |
| What lies about | four lids of concrete, a pierced boulder, the edging of the visitors' path | air photo, S fig. 4, B |

**AD 270.** His proposal (S figs. 13b-d, 14, 17; pp. 311-313): the later pieces that narrow the cross passage taken away; three barrel vaults crossed by one great vault that opens at both ends; two storeys, half-columns, flat pilasters, stepped merlons. Heights read off his sections by their scale bar: arches spring at 4.1 m, crowns 5.2 (side), 6.3 (middle), 6.7 (inside); capitals to 7.1; great vault springs at 7.1, crown 10.6; wall top 12.2, merlons 0.8 (his front, fig. 17, comes out some 6 % taller). **Known:** plan, half-columns and bases, gypsum coat. **Proposed by him:** everything above some 3 m. **Ours:** plain bell capitals as he draws them, no ornament and no colour as none was found; the floor of gypsum everywhere (remains lie between F and G: fig. 4); the river end as deep as measured, 1.6 m less than he draws it; the skews straightened as he does.
**Open question:** he thinks the bend of the rampart beside it later than the arch, late Sasanian (pp. 307-311). The scene's 270 shows the rampart all the same: its first date is not settled.
**Inscriptions:** none known on it.

### Rampart, wall, moat
- N rampart: plan and five stretches in elevation with every stone, old and new masonry told apart (u-map-61); towers 0.4 to 1 m apart, over 270 m dug, wall 7 to more than 9 m thick.
- Height of the city wall: about 7 m (nomination), at least 10 m (the base's site, Livius). The first excavator saw no towers on the SE and SW wall. Partly of mud brick in the W (survey of 1931).
- Moat: 34 m wide on average, U-shaped, 7.50 m deep on the SE side (4 m in the scene); SW side 950 m, SE side 1466 m; outlet 36 m wide.
- Royal quarter: about 400 x 500 m; its open N part had stone-paved streets and beds (second excavator).

### Fortress (g1-plan1, g1-plan2; survey of March 1962)
Built after it on 24 Dec 2026 (`fortress/plan.js`, `fortress/survey.js`). It replaces the small P1 figure wherever the two differ; the rows of "The fortress" above about plan, thickness, crest and stump are superseded by these.

| Fact | Value | Source, grade |
|---|---|---|
| Placing | 28 control points (terrace corners, the square building, ribs, towers) on the satellite picture, thin-plate fit, left-over errors under 1.7 m | A for the survey, B for the placing |
| Zero of the heights | the temple's entrance = 5.3 m in the scene; the contours of 10-35 m on the W slope then agree with the 30 m elevation data within 0.4 m (medians) | A |
| Crest | contour 70 m, so 75 m in the scene: 5-10 m higher than the 30 m data, which smooth the narrow top away | A |
| First terrace | edge at 35-40 m, wall 3-4 m high, standing in three stretches, with a jutting corner on the W | A |
| Second terrace | edge at 50-55 m, wall 4-5 m | A |
| Third terrace | edge at 60-65 m, wall 4 m | A |
| Citadel | profile: base 65 m, front's top 76 m, highest wall 82 m over the zero (81 and 87 m in the scene); two three-quarter round towers at the ends (r 6.5 and 4.7 m), two half round between (r 4.3 and 5 m) | plan A; heights scaled off the profile, B |
| Walls down the slopes | three to the river (the third a trace), one along the cliff's foot between them, one down the S slope to the old road, one on the W slope; 2.6-3.4 m thick | A |
| Two long lines on the NW slope | natural rock ("affleurements rocheux"); the second runs on along the crest with a step of 3-4 m | A |
| Slits | blind, square-headed | A |

- **Kept from P1 though the survey does not draw it:** the tower on the second terrace's edge, two blocks on the first wall to the river, low walls on the cliff's rim (the survey has only the cliff), five house outlines. Thirteen of P1's house outlines were left out: they fall on the survey's terrace walls or on the citadel's wings.
- **Vault mouths:** set into the terrace walls and the citadel's NW wing, in rows as in q01 and f248; which stretch each belongs to is ours (D).
- **In 270** the terrace walls run unbroken with a parapet, and no gate or stair is shown: where one went in is not known. All heights then are assumed (D).
- **The river face** (corrections pass 2, `gorge/crag.js`): beds some 11 degrees down to the W, 1.4-9 m thick, hollow at the foot, broken by joints (q03, p1-fig8, C); the hill's height behind the rock is the survey's, smoothed over some 8 m; which bed is where, D.
- **At the S foot** (z over -120) the survey's ground is some 10 m higher than the 30 m data; the scene goes over from one to the other there, so the lower end of the S wall lies too low.

The long lines down the NW slope are marked "affleurements rocheux", natural rock. The survey laid on the satellite picture by nine landmarks fits only to 3-9 m (24 Dec 2026), so its walls need placing one by one.

### Places found on the base's town map (u-map-49)
Its grid is shifted some 200 m; laid on the six reliefs it fits to about 10 m (B).
| Place | x, z |
|---|---|
| Qal'eh Pesar | 1240, -640 (photo in the nomination text, p. 77) |
| Spring at the fortress's foot, with its channel | 898, -6, running to 882, 37 |
| Name "Sarab Dokhtaran" on the map | about 1070, 485 (the name's place, not the basin's) |

- **The round spring basin** (g1-fig2, g1-fig3, u-map-73): 8 m across, channel 6 m, a rim of fluted stones. The survey of 1931 puts it some 500 m S of the corner of wall and fortress on the road to Kazerun; a photo of its digging in 1998 calls it Sarab-e Dokhtaran (Athar article, fig. 19). The first excavator writes that it lay between fortress and palace B. The first two agree, so they are followed (C).
- **Ancient bridge:** see "The bridges".
- **Rock-cut troughs** for exposing the dead, 1.50 x 0.50-0.60 m: along the crest S of the fortress and on the opposite bank (g1-pl07, g1-pl34, s36-pl43).

### The bridges
The scene's numbers: `src/scenes/bishapur/bridges/plan.js`. Grades: A measured or published, B read off the satellite picture, C from photos, D assumed.

**Ancient bridge, "pol-e Gabri"** (the name: Shargh, 2026)
| What | Value | Source |
|---|---|---|
| Place | S abutment (-308, -432), N abutment some 26 m on, bearing 322.7 degrees, in line with the main street past the columns | satellite picture, ±3 m (B); P1 p. 118 |
| What stands | the abutments on both banks, "tried, but still upright" (report I p. 30, before 1971). The survey of 1931 counted "three piers"; the first excavator only infers the middle one ("must have existed"); in 2026 no trace of it. Today's state shows none | report I p. 30; survey of 1931 p. 177; Shargh 2026 (A) |
| Far abutment | about 10.5 m wide, 7 m over the water; downstream half stands out rough, the other half a flat coursed face | g1-pl09, 3 and 4, against the man on top; ±15 % (C) |
| Room in it | arched opening 1.06 x 1.3 m, its sill some 2 m under the crest; how deep it goes is not seen, 3.2 m assumed. What it was for is not known | g1-pl09, 3 and 4 (C); "signs of a room in the foot of the bridge", Shargh 2026 (A) |
| Masonry | unsquared stones laid flat in rough courses, in mortar of lime and wood ash | report I p. 30; survey of 1931 p. 177 (A) |
| Arches | two, "probably" | report I p. 30; survey of 1931 (A for the opinion) |
| Their curve | "impossible to tell whether pointed or elliptical, the more usual Sasanian shape": elliptical here, 9 m wide, 4.2 and 4.8 m high | survey of 1931 (D for the sizes) |
| Clear width between the abutments | 22 m; the pictures allow 17 to 28 | satellite picture and g1-pl09 (C) |
| Middle pier 4 m, cutwaters, parapets, paving, ramps, all levels | assumed, plain | D |
| Which way the gate faces | the bridge gate stands in line with the bridge; the wall meets it 20 degrees askew | D |

Its ground is lower in the scene than on the photos: the radar heights put the bank only some 3.5 m over the bed there, the photos show some 6 to 7. The ramps' heaps at both abutments make up for it only near by.
Tries for a photo of today, none found: image search in Persian, English and French (the engine gave the program unrelated pictures, so it was left), three web searches in Persian and English under both names, the pages of three travel sites, the nomination text and maps.

**Great bridge at the gorge's mouth.** Large dressed blocks, joined by dovetail clamps, "resembling the piers of a huge bridge", came out of the river bed during bridge works in 1381 (2002-03) (P1 p. 118, note 12) (A). Place: 742 m from the columns, as far as the SW ditch on the other side, which gives (608, -426); P1 fig. 13 draws it about (577, -436); taken at (598, -440), ±10 m (C). Its form is unknown: in 270 the ancient bridge's sister on piers of dressed blocks, four arches, all D.

**Today's road bridge.** Steel plate girders with upright stiffeners between sloping wings (P1 fig. 12, inset) (C). Deck 65 x 12.2 m, from (590.5, -478) to (613.5, -417) (B). Girder 2 m deep, two piers, rails: D (a photo of 2012 shows one pier, near the N bank: `h28-road-bridge`). It had stood here as a plain concrete bridge, 2.5 m too far E; the Kazerun road was up to 3 m off as well.

**River at the gorge's mouth.** Between x 480 and 640 the bed was drowned in a slope of earth, because neither the city's nor the gorge's shape counted in full; it runs through now.

**Lone tower** across the road: P1 (text and fig. 13) gives about (686, -203), which lies under today's road; a pale round heap some 5 m across on the satellite picture at (704.5, -209) is taken for it (C). Height today 2 m: D. The wall of 270 passes there.

**E gate** on the old road: P1 fig. 13 proposes it at about (862, -69), under the fortress; a mound, "needs digging to prove". Today a mound with loose stones, its height and wall stumps D. In 270 a gate like the others in a wall from the fortress's S wall to the town's E wall: all D.

### Octagonal bath, great mosque, madrasa
- **Bath:** four eight-sided rooms in one square, niches in the walls, one corner lost (r35-fig05-08, "Building A"). Drawn at the same scale as the temple the square would be about 18.5 m; taken as 11.2 m since mosque-and-fires pass 1 (next section). The base's site: three eight-sided rooms, 100 m² in all.
- **Great mosque** (u-map-66 to 69): the whole plan. Mihrab in the middle of the SW wall inside a round tower; ten rows of round piers there, two rows of square ones along both long walls, rooms at the NE end; walls up to 7.7 m over the floor inside (levels -2.21 against about -9.9).
- **Madrasa** (u-map-62): four outer elevations and a measured plan; worked out in "The madrasa" above.

### The mosque, the bath and the four arches
Measured for mosque-and-fires pass 1, 24 Dec 2026; numbers in `src/scenes/bishapur/west/plan.js`. A measured, B read off a picture, C by proportion, D assumed.

| What | Number | Source, grade |
|---|---|---|
| Mosque's place and turn | W corner (-405.6, 535.3), long side at bearing 55.5; the sheet's own scale (11.8 px of the 2000 px picture a metre) fits the satellite picture to under 1 m; its north arrow points the wrong way | u-map-66 on the satellite picture, A |
| Its outline | 94.6 x 60.1 m, walls some 2 m thick, not quite parallel | u-map-66, A |
| Heights of the NW and NE wall | profiles read every 1 to 4 m; highest 7.65 m over the hall's floor (level -2.21 against -9.9) | u-map-67, 68, A |
| Height of the SE wall | profile from the inside, 7 m at u = 68 | u-map-69, A |
| Height of the SW wall | 5.1 m beside the mihrab (section); the rest 0.5 to 2.2 m | section A; rest C |
| Round piers | 32, diameter 1.1 to 1.25 m on plinths of 1.25 m, 4.3 m apart; 1.3 to 1.6 m left of them, plinth 0.6 | u-map-66, 69, A; each one's height D |
| Long piers along the nave | 1.27 x 2.6 m, the nave between the two rows some 10.5 m clear | u-map-66, A |
| Pier with big dressed blocks | 4.4 m high, blocks in three courses | u-map-69, i05, A |
| Mihrab | niche in three steps, 3.5 to 2 m wide, 3 m deep with its slot, in a round tower of 1.95 m radius | u-map-66, A; height 2.35 m C |
| Towers on the NW wall | on the plan as thin lines, none on the drawn face: left out. **WRONG (28 Dec 2026):** the face shows their scars, which we built as walled-up doors; see "Claims" | u-map-66 against 67 |
| Court's SE half | undug earth 1.2 to 2.7 m over the hall's floor | u-map-69, A along the section, else C |
| Fallen drums | a row of about ten, some 0.85 m across | i05, r35-fig12-13, B; their exact place D |
| Mosque's floor in the scene | y = -5.0 | ours, +-1 m: the sheets' zero is not tied to our land |
| Bath's side | 11.2 m, not the 18.5 m of the plate's common scale: the satellite picture shows three dug rooms some 6.5 m apart; the base gives 100 m2 in all; a niche on fig. 9 is 1.1 to 1.3 m wide against its stones | three hints, C |
| Bath's turn and rooms | plan's up at bearing 47; N, W and S rooms dug, E one not | satellite picture, B |
| Bath's depth, niches' depth | 1.5 m under the field, 0.62 m | D |
| Four arches: place | N corner (-440.8, 280.3), walls to the SW and SE of it | satellite picture, B |
| Their size | 9.6 m a side, walls 1.5 m, arches 5.2 m wide, crown 4.7 m, tops 4 to 6.6 m | proportions of r35-fig12-13, C |
| In 270 | walls 6.5 m, squinches, dome to 10.8 m, paving, altar after the first kings' coins | D |

- **What the four arches are.** The survey of 1931 (p. 187): "a dome on an open square, the sides of the square being bridged by large elliptical arches"; no squinches seen; "the end rather than the beginning" of the Sasanian period. It places them with a small domed shrine "between the main road and the river" at the W end. Persian Wikipedia's map and the site's signs (f036) call the spot the fire temple. That they stood in 270 is therefore open; they are shown in both states and the map says "perhaps".
- **Names.** Istakhri knows two fire temples here, one at the Shapur gate and one at the Sasan gate (Iran Gazetteer); Persian Wikipedia names them Sasan and Gonbad-e Goloshan. An article of 2016 takes the two for the cruciform hall and the temple (https://iaej.sku.ac.ir/article_10160.html). Which of all these the four arches are, nobody says.
- **The domed shrine of 1931** is gone or built over: a modern building of about 18 x 14 m stands at (-413, 334) on the satellite picture.
- **Found on 28 Dec 2026: `h28-bath`, `h28-arches` and two films.** Earlier tries for photos of today's bath and arches, none found: two searches in Persian (mosque and governor's house; fire temple and eight-sided bath), the picture list of the Iran Gazetteer (only fig. 17, the mosque), a page of Kazerun's own site (did not answer).

### Plants (report I pp. 22-23)
Plain: konar (Ziziphus spina-christi), wild fig, mulberry, Euphrates poplar, willow, tamarisk; orange and lemon orchards, barley, wheat. Mountain: oak, wild pistachio in the gorge, carob, wild almond; oleander on the river, tulips, narcissus and anemones in spring. This names the orchards' trees for the 1930s, which our valley notes had as assumed.

### Reliefs (report I)
Depth: I 62 cm for the two lying men, 33 for Philip, 28 for the riders; II 13 cm; III 7-8 cm; IV 20 cm; V 30 cm; VI 5-6 cm (pp. 50, 55, 65, 73, 76, 79). Every figure of IV, V and VI is described there one by one, and all six were drawn in 1841 (u-map-75 to 80). VI may have been only the ground for painted stucco (Iranica). Under the king's horse on V lies a man, found when the water channel was cleared away (published 1976).

## Claims
One line for each thing the scene claims, part by part, for the page about the place. Begun 28 Dec 2026 from the search of that day, from this file, README.md and about.js; reliefs I to III, the gorge, the temple, the four arches, the baths, the mosque and the madrasa were added the same evening. The two columns, the triumphal arch and the town were added with the About text (about-city, 28 Dec 2026). Not listed yet: mountains, plants, people.
Grades: **documented**; **measured** (by us, from photos or plans); **inferred** (by comparison); **guess**. **WRONG** marks what the scene shows against its sources today. Works by their row in LIBRARY.md, pictures by their row in SOURCES.md; UNESCO sheets by number; "report I" is Ghirshman 1971, "report II" Ghirshman 1956.

### The great hall, AD 270
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Cross-shaped, middle square 22 to 22.8 m, about 37 m from door to door, passage all round | documented | second report 1938, p. 16 and pl. X; study of the dome 2020, p. 44 | the site's board: 781 m2 |
| It stood finished in 270 | guess | none | report II, p. 28: perhaps finished only "sous l'un de ses premiers successeurs" |
| The arms were vaulted, the vaults painted with acanthus | documented | 1938, p. 16, pl. XIII | the pattern was put together by the excavator |
| A dome covered the middle | inferred | study of 2020; Huff ("Cahartaq"); model of 1962, fig. 177 | Keall (Iranica) finds the vault improbable and thinks of an open court; so does Livius |
| The dome's crown at 23 m, on four squinches | guess | none | given are over 20, 24, 25 and 28 to 30 m; the excavators' model has no squinches |
| The arms' vaults spring at 5.4 m | **WRONG** | 1938, p. 16: the cornice just over 3.80 m "soutenait la naissance de la voute" | should be about 4.1 to 4.2 m |
| 64 half-round niches, sill 1.10 m over the floor | documented | 1938, p. 16; study of 2020, p. 44 | - |
| Plain meander band over the niches, white, yellow and red frames | **WRONG** | 1938, p. 16, pl. XII; Louvre cast; 1962, fig. 179 | black niches, red ornament; beside each niche pilasters, an upright meander, a sunk frame with one half-column; scroll frieze at 3.80 m, dentils, all ending at about 4.2 m |
| Order and heights of one bay (niche 0.80 m wide, crown about 3.05 m) | measured, +-5 % | 1962, fig. 179, scaled by the published width | - |
| Statues or lamps in the niches | guess | none found in a niche: 1962, p. 193; study of 2020, p. 44 | - |
| Plain floor of gypsum | documented | 1938, p. 16: "sol cimente" | - |
| Audience hall of a palace | disputed | report II, p. 12 | Huff and the site's board: a fire temple |

### The great hall, today
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Niches with flat backs | **WRONG** | study of 2020, fig. 4; `h28-hall-2015-106` | curved, 44 to 45 cm deep, plaster on the back |
| Bare floor all over | **WRONG** since autumn 2024 | `h28-path-boards`, `h28-hall-2025-1` | a cross-shaped path of dark grey ribbed boards, dark soil with white chips beside it |
| Small shelter in the NW arm | documented | `h28-hall-2025-3` | closed at the side with green tarpaulin in 2025 |
| Pipe scaffold in the NE door | documented, 2011 to 2025 | photos of 2011, 2024, 2025 seen by the searcher | - |

### SW wing, court and iwan
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| The rooms of the SW wing were bare and clean in 270 | **WRONG** as far as a date can be given | Amiri 2020, pp. 175-178 | niches 0.5 m over the floor (ours 1.0), a red and black chessboard of 20 cm squares, reeded bands, shell corners. That they are of the first building is not proved |
| The "yard" at the wing's SE end was open | **WRONG** | the same: room D-4a, 5.90 x 4.30 m, probably domed | - |
| Court 19.75 x 34.40 m, half-columns in pairs | documented | Hoffmann, pp. 60-65; report II, pp. 78-79 | 1936: about 33 x 20 m |
| The court's floor is level with the hall's | **WRONG** | section A-A (0.35 m lower); report II, p. 78 (0.50 m) | - |
| The court had an iwan of its own, 11.25 x 10.60 m, with corridors, painted niches and a mosaic border of 22 cm | documented | Hoffmann, pp. 60-65, after the second excavator's article of 1974 (not seen) | whether the scene's court shows it is to be checked by the part that builds there |
| The iwan of the 18 panels was vaulted in 270 | documented as the excavators' view | Salles 1941; letter of 1940 | Bier 1993, Keall: those walls are later; the room was perhaps an open court (Hoffmann) |
| Its wall stucco with vines, the pierced discs, the wall with five openings, pointed merlons | documented as later than 270 | Salles 1941; report II, p. 149 | report II, p. 149: no piece of the iwan's first wall decoration was found |
| Mosaic colours and drawing | documented where a panel is kept | `h28-mosaic-dancer`, `-harpist`, `-satyr`, `-tehran-4`, `-tehran-10`; Bahreman 2014 | cubes about 5 mm; the date of the mosaics is disputed (Narseh, after the study of 2020) |

### Valerian's palace and the laid-out blocks
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| It lies about 150 m E of the hall | documented | site guide by the second excavator, p. 15; Salles, p. 521 | **ours stands about 100 m NE: WRONG or measured from another point**; to be settled on the satellite picture. The nomination, p. 61: 150 m SE of the temple |
| The hollows in the stones are worn bosses | **WRONG** | the same guide, p. 16; `h28-valerian-2011`, `h28-valerian-seeiran` | they are bites at the joints, made when the iron clamps were robbed; when is disputed (late Sasanian; the site's board: Islamic) |
| Front coated white, edges and door frames of bare stone, joints bevelled | documented, for 270 | the guide, p. 15 | not in the scene |
| N door over 5.30 m high, 1.70 m wide | documented | the guide, p. 15 | the scene's wall is 5 m high and has no door: **WRONG** |
| Square stone niches inside, friezes of riders and standing men | documented; their place is unknown | Salles, pp. 521-522; report I, figs 16-17 | not in the scene |
| Valerian lived here; Roman prisoners built it | guess | a text of the 10th century about a prison | the guide: "cannot be said for certain"; the site's board: use not clear |
| Built by Shapur I | inferred | report II, p. 27: "on peut presumer" | Bier (after Overlaet's review): between Shapur I and Hormizd II, so as late as 309 |
| Plan, height and roof | guess | none | - |
| The blocks laid out by the path come from this palace | guess | photos show the rows, no text names the building | the carved ones known are at the museum |

### Rampart, postern and moat
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| N of the palace 22 round towers and a stump stand, fronts 7.3 m wide, every 7.8 m | documented, counted by us | sheet 61; Karimian; Iranica "Bisapur" | the scene has one every 11.2 m: **WRONG** |
| Lost towers are laid out in stones on the ground | documented | sheet 61; Athar article P2, pp. 99-101 | not in the scene |
| The wall stands up to 5.6 m high today | **WRONG** | sheet 61: 1.1 to 3.7 m | - |
| It is 6.8 m thick | **WRONG** | sheet 61: 8 to 9.3 m; Sarfaraz and Teymouri 2007, p. 97: over 9 m | - |
| Height in 270: 8.7 m | guess, between two official figures | nomination, p. 58: 7 m; the base's page: at least 10 m | the two contradict each other |
| Arrow slits | documented: eight found | the base's page | no picture of them known: the two openings on `h28-slits`, which we had taken for them, are the channels of pier D of the triumphal arch (its article, p. 310 and fig. 10; seen 28 Dec 2026) |
| Stepped merlons | guess | none for this wall | - |
| Round towers also on SE, SW and NW | guess | proved on the N only | report I, p. 29: "n'avait pas de tours" |
| SW and SE today: wall with towers | **WRONG** | nomination, photo 2-50; contours of sheet 48 | a bare ridge of earth; perhaps of mud brick (survey of 1931, p. 178) |
| The postern's tower is 9.4 m wide, 3.8 m high, its door 1.6 m wide | **WRONG**, 1.3 to 1.45 times too large | sheet 61, plan and elevation | tower 7.0 m, about 2.9 m high today; door 1.11 x 2.15 m; middle at (598.5, -295) |
| Behind the postern's door a chamber with stairs up both ways, rebates for a door, 12.8 m through | documented as drawn in 2017 | sheet 61, plan and section A-A | not in the scene |
| Moat 34 m wide on average, some 7.5 m deep, fed by the river | documented | nomination, p. 58; the base's page | ours is 4 m deep and dry: **WRONG**. Water stands in its SE part today |
| River's scarp 6 to 13 m high | measured, contours of 0.5 m | sheet 48; `h28-bank-1991` | report I, p. 29: 15 m |

### Gates
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Four gates, called Hormuz, Mihr, Bahram and Shahr | documented, text of the 10th century at second hand | report I, p. 16; nomination | another early writer names a Sasan gate |
| Their places | inferred | P1, fig. 13 and note 17; survey of 1931 | none dug; report I, p. 29: still to be found |
| E gate at the mound under the fortress | inferred, +-25 m | the same; `h28-aerial-1936` | two mounds, 26 m apart, on the plan of 1931 |
| Vaulted passage between two round towers | guess | none at Bishapur | Kleiss ("Darvaza"): square towers were the rule; Whitcomb 1985: two of 7 x 7 m near Shiraz |

### Bridges and weir
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| The city's ancient bridge and the "pol-e Gabri" are one; two rubble abutments stand, nothing between them | documented | newspaper article of July 2026; report I, pl. IX | no photo after 1971 found |
| Two arches on one pier in 270 | documented as an opinion only | Huff; survey of 1931 | - |
| Arches' curve, height, parapets, paving | guess | none | - |
| Great bridge at the gorge's mouth: dressed, clamped blocks came out of the bed in 1381 | documented by one author | P1, p. 118, note 12 | they may be of a weir or quay; no photo; in 1927, 1931 and 1936 there was a ford |
| Its form, date and four arches | guess | none | - |
| Today's road bridge has two piers | **WRONG** as far as seen | `h28-road-bridge` | one, near the N bank; a second behind the S bank's bushes cannot be ruled out |
| Today's weir is a low sill to walk on | **WRONG** as far as seen | `h28-weir` | a row of upright concrete posts with slots, a sluice frame at one end |

### Relief IV
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| 7.45 to 7.5 m broad, about 3.5 m high | documented and measured | Vandaei: 7.5 x 3.52 m; ours 3.55 to 3.65 | the 3.40 m the scene is set to: to be dropped |
| Depth 6 to 31 cm | documented | Vandaei | report I, p. 73: up to 20 cm |
| The king is Bahram II | documented | Sarre 1910, p. 217; report I, p. 73; site's board | reign from 274, 275 or 276 |
| The men are Arabs | inferred from dress and dromedaries | Sarre; board; Overlaet's abstract | report I: "peut-etre" |
| They come from Himyar | one scholar's proposal | abstract of Overlaet 2009 | the article itself not read |
| The envoys are barefoot | not settled | `h28-rel4-d10`: neither toes nor straps | Sarre: leather boots |
| The horse's tassel is whole | **WRONG** since Dec 2011 | `h28-rel4-d15`, `h28-rel4-tassel-2011` | broken, pasted together, mended again in Feb 2025 |
| The channel wore the relief away; taken down here in 1877, gone in the 1970s | documented | `h28-coste-51`; Sarre, p. 217; report I, p. 73 | its age ("300 years") is a press word |

### Relief V
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Bahram I receives the ring from Ahura Mazda | documented | site's board; Iranica "Bisapur"; Livius | Sarre took him for Narseh, after the text |
| Date | disputed | board and Iranica: 271 to 274 | Livius: 273 to 276 |
| The king grasps the ring | **WRONG** as we worded it | `h28-rel5-hk26`, `h28-rel5-d3`; plate of 1841 | his hand goes to its ribbon |
| 9.40 x 4.90 m | documented at second hand | encyclopaedia page | 9.50 x 4.80 m on the plate of 1841 (`h28-coste-52`) |
| The dead man was added by Narseh | inferred | article after the second excavator; Livius | who he is stays open: Bahram III or Wahnam |
| He was under the mud until the channel was cleared about 1975 | documented | the same; plates of 1841 and 1910 do not show him | - |
| Narseh's text | documented | Back 1978, pp. 490-491 | our letters not yet compared with this edition |

### Relief VI
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| The king is Shapur II | the common opinion, not certain | Livius; Iranica; Callieri 2020, p. 91; report I, pp. 79-86 | both boards on the site: Bahram II; Sarre: Khosrow II; Herzfeld: Shapur I. No inscription |
| In 270 nothing is carved here | inferred, true for all of these but Shapur I | the same | the bare rock's form is a guess |
| A victory over rebels | interpretation | Livius, both boards | Sarre: a beaten people of the East |
| 11 m broad, 4.40 to 4.60 m high | documented at second hand, height checked by us | encyclopaedia's table; `h28-rel6-drawing` | 11 x 4.20 (`h28-coste-50`); 10.5 x 5 (board) |
| Never finished | documented | report I, p. 85; Callieri 2020, p. 90 | Herrmann (in Iranica): perhaps meant as the ground for painted plaster |
| The king's right hand holds a lance | documented; the hand itself cannot be seen | report I, p. 79; drawing in Hasani 2014 | board: a flag; Sarre: lance or axe |
| The last men carry a book and a bundle of twigs | guess of the excavator | report I, pp. 83-84 | `h28-rel6-d31`: a funnel shape and a thick post |
| Even thighs, narrow face, thin banner pole, trunk in zigzags | **WRONG** | `h28-rel6-d27`, `-d31` | thighs unlike, face long and broad, pole a thick round post, the trunk's end lies level to the left |

### Fortress and altars
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Entrance, stairs, reservoirs | not known; a way up on the town's side is named | the site's manager, 29 Sept 2025 | no dig or field survey has been made: that is why no plan of them exists |
| Two fire altars stood in the town | documented, 1816 | Buckingham, pp. 331-342 | nobody saw them since; not in the scene |

### Relief I
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Investiture and triumph: god left, king right, Ahriman and Gordian under the horses, a Roman kneeling between | documented | report I, pp. 50-54; `h28-rel1-board` | the riders' upper halves are gone: who they are is inferred from Naqsh-e Rostam and Naqsh-e Rajab |
| The kneeling man is Philip, the lying one Gordian III | the common opinion | Shavarebi 2015, pp. 47-53; report I | Hinz 1969 (after Shavarebi): the kneeling one is Valerian. No name is written on the stone |
| Cut between 244 and 260 | inferred, because Valerian is missing | board; Maksymiuk 2012, p. 19 | the same author, p. 22: strictly only 244 to 272 |
| 9.20 x 5.20 m | documented | Maksymiuk 2012, p. 19 | ours 5.25 to 5.5 m high: agrees |
| Philip's face was worn away before 1910 | documented | `h28-sarre-1910`, PDF p. 384 | drawn whole in 1841 (`h28-coste-48`): how much was seen, how much added is unknown |
| A hand of Philip touches the horse's leg | documented in words | report I, p. 52 | on Sarre's plate the near hand ends short of the leg; it could only be the far one |
| Gordian lies on his belly, head on the folded arm, a hand hanging over the shelf | documented | report I, p. 52; Sarre; Shavarebi, fig. 11 | the drawing of 1841 turns his face up |
| Both horses had a raised foreleg | documented by a drawing | `h28-coste-48` | the king's horse's was gone by 1910 |
| Faces, crowns, dress of god and king in 270 | guess, after relief V and Naqsh-e Rostam | - | nothing of them is left |

### Relief II
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Shapur, Gordian under the horse, Philip kneeling, Valerian held by the wrist | the common opinion | report I, pp. 55-59; Shavarebi 2015 | Hinz; Overlaet 2009 (both after Shavarebi): other emperors |
| Cut between 260 and 272 | inferred, because Valerian is there | Maksymiuk 2012, pp. 20-23 | 253 to 260 if it is another man |
| 12.46 x 4.52 m | **to be corrected**: 12.50 m broad, 4.55 m high at the left, 4.27 m at the right | Maksymiuk 2012, p. 19 and note 53 | the board: 12.20 x 4.60 m. Which edge slopes is not said |
| King: long level moustache, beard through a ring, a quiver at the saddle, no bow and no sword | documented | report I, pp. 55-57 | - |
| Three different heads: Philip with a thick band and short full beard, Valerian with ribbon and short beard, Gordian beardless, cheek on the ground | documented | raw/rel2-hk43.jpg; report I, pp. 57-59 | in 270 the scene's are much alike (README): to be mended |
| Lower left row: five riders and a sixth horse's forepart | documented | report I, p. 61; `h28-coste-49` | our notes had it assumed |
| Upper right: three foreigners with poles that end in a small oblong panel, then three Persians with swords | documented | report I, pp. 63-64; `h28-coste-49` | our notes had dress and arms assumed |
| Lower right: three warriors; three beardless men with neck ring, small cylinder, scroll; three bearded men with book, bundle of twigs, round vessel | documented as his reading | report I, pp. 61-63 | the drawing of 1841 has a round shield; Livius: staves; the scene has a shield |
| The first courtier's cap is worn, the second's ends in an animal's head | documented | report I, p. 60 | - |
| The small text is a later visitor's, not of 270 | documented | Sasanika page (SOURCES.md) | "late Sasanian" is our word: the page gives no date |

### Reliefs I to III: colour
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Bare stone in 270 | guess, and perhaps wrong | none | Miri 2022, p. 156: a plaster coat on some of the Bishapur reliefs, "more likely colored", after Herrmann and Howell 1981 and 1983 (not seen); a copy of Herrmann's survey names VI and II |
| Any one colour | guess | none | no pigment is reported on them |

### Relief III
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Shapur in the third row; under him Gordian III, held by the hand Valerian, kneeling Philip | the common opinion, disputed | report I, p. 65; Livius | Overlaet 2009, after Shavarebi 2015, pp. 48-51: Uranius Antoninus, 253/254; Barzin and Tavakolian 2021: another man under the horse |
| About 9.2 m broad (chord) | documented | Maksymiuk 2012: 9.20 x 6.70 m | 9.50 m printed in 1841; 10.0 to 10.15 m along the hollow (ours) |
| Riders from the top 14, 15, 14, 15, 15 | measured, from photos | - | 1841: 13, 15, 13, 15; report I: row 3 has 14; the fifth row was hidden from both |
| Two riders of three in every row hold a fist forward over the next horse, none a finger (so our `left3.py`) | **WRONG** | report I, pp. 67-68; `h28-coste-53` | a bent forefinger before the face: row 1 all, row 2 all but one, row 3 none, row 4 five (none in 1841) |
| The riders' heads change by a pattern (tall cap, bare, bun) | **WRONG** | the same | tall round caps nearly everywhere; behind the first three of row 3 two or three high caps bent forward, ending in animals' heads |
| Right, row 3: five cloth bearers | **WRONG** | report I, p. 70 (opened twice); `h28-coste-53` | six, Persians with long hair |
| Right, row 2: nine men | **WRONG** | report I, p. 71; `h28-coste-53` | eight; two carry a pole with a strapped bale |
| Right, row 4: Romans with vessels, a pole with a standard, a chariot and pair, sacks | documented as his reading | report I, pp. 70-71 | Livius: Romans with doubt. The chariot's box has a stepped front in 1841 |
| Lowest row, right: who the men are | not known | none | - |
| The winged child is copied from relief II | **to be corrected** | report I, p. 67: "un peu plus allonge"; `h28-coste-53` | it was drawn whole in 1841, level, flying left with a ribboned ring; face and wings stay a guess |
| The bale and the oval thing are the Black Stone of Emesa | guess of Overlaet | Shavarebi 2015, pp. 48-51: "not impossible" | report I: perhaps a vase |

### The gorge
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| N wall: hard beds with five or six deep upright clefts, sharp edges | documented | `h28-sarre-1910`, PDF p. 388; `h28-gorge-javaheri-13` | the scene's rock is soft and drawn out: **WRONG** |
| S wall evenly folded | **WRONG** | `h28-gorge-mouth`; film "the gorge from the air" | dark, upright, its thin beds dipping down to the W, an even scree up to about a third of its height |
| One even buff | **WRONG** | `h28-gorge-javaheri-13`, `h28-gorge-2` | grey to violet-grey skin, ochre-pink where sheltered, black and blue-grey drips |
| A smooth apron under the reliefs | **WRONG** | `h28-gorge-27`, `-29`, `-javaheri-13`; film of 27 Jan 2025 | under IV a ledge over an upright face of 1.5 to 2 m; under III a sloping bare rock foot, no step; under VI a ledge heaped with rounded blocks |
| The old channel's cut shows on the reliefs only | **WRONG** where the scene has it so | film "river and the old channel's line" | it runs on over the bare rock between them, with a white lower lip |
| The channel was there long before 1960 | documented | report I, p. 73: found so in 1877 | a blog of 2011 says 1960s |
| It did not exist in 270 | inferred | it cuts across relief IV, of 276 to 293 | an older one at another level cannot be ruled out |
| Water comes through relief III | documented | "Water through relief III"; `h28-gorge-2` | for 270 unknown |
| Path on the N side, some 4 to 5 m wide, wall and fence on the river side; orchard behind a closed hedge | documented; width measured, +-25 % | `h28-gorge-path` | the scene's edge of the orchard to be compared |
| The orchard fills the inside of the river's bend | documented | film "the gorge from the air" | its trees: citrus by the look, no text names them |
| In 270 a way passed relief I between rock and river, on the left bank | inferred | report I, p. 50, on the old track | width and surface: guess |
| In 270 an orchard in the gorge | guess | none | wild pistachio, carob, almond, oleander grew there in the 1930s (report I, p. 23) |
| Sasan spring feeds the stream | documented | three films of the spring | it fails in dry summers |
| A round battered rubble tower by the path W of III | documented; what it is: not known | `h28-gorge-29` | missing in the scene; so are the two short modern posts and the footbridge |

### Temple of Anahita
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Court 13.7 m a side, floor some 6.5 m down, four doors | documented | sheets 54, 55; second report 1938, p. 14 | "14 x 14", "6 m", "7 m" are rounded |
| Built under Shapur I, about 266 | inferred | report II, pp. 26-28: "on peut presumer" | Bier (after Heydari, p. 72): perhaps older |
| A temple of Anahita | disputed | Livius; `h28-temple-board`: "so-called", for cleaning before the fire temple | 1938: a fire temple; Frye (after Heydari, p. 73): a bath |
| What covered the court | not known | open: 1938, p. 14, and `h28-temple-board-old` ("no flat roof") | timber on the bulls: report II, p. 178; Heydari, pp. 72-73; `h28-temple-board` |
| Four bulls on the NW wall | documented for 1809 | Morier's plate | six by a reconstruction (Heydari, p. 71) |
| No window | **WRONG** | Heydari 2016, pp. 71-72 (opened twice): two arch stones found by the building, the lower jamb still in the wall | the two stones give different windows: 1.00 m wide and about 1.5 m high with carved circles, or 1.5 m wide and plain; its place, under the third and fourth bull, after the plate of 1809 |
| Basin 3.6 x 3.0 m, a box 0.62 m high, fed from the SW, in 270 only | **WRONG** | pl. X of 1938; `h28-temple-basin`, `h28-temple-air` | about 2.6 m square outside and 1.9 inside (measured by us on the plate, +-0.3 m), sunk, its rim level with the ground, middle 14.7 m SW and 8.7 m NW of the court's; fed from the NW, some 6 m of straight conduit; still there today |
| A great jar stood at the basin's N corner | documented; its form a guess | 1938, p. 15 | - |
| The rubble rooms W and S beside the temple are later than 270 | documented, weakly | pl. X of 1938 draws them grey, as later building (the key is hardly legible) | their age is not given |
| Water came underground, from the N corner | documented for 32 m | 1938, p. 15 and pl. X | that it reaches the river: "probably" (Heydari, p. 70) |
| A stone with three holes divided the water | documented | `h28-temple-divider`; Heydari, p. 70 | - |
| Soakaway under the floor: pit 1.80 x 1.80 x 4 m, four slabs of 0.90 m, round lining 2 m high | documented at second hand | Heydari, p. 70, after Sarfaraz 1987 | - |
| Floor of 0.90 m slabs, 11 each way | documented | 1938, p. 14; `h28-temple-floor` | Heydari, p. 70: slabs of 0.73 m in a pool of 8 x 8 m; the surveyed floor of 10.9 m fits 0.9 better |

### The four arches
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Two arches and three pier parts stand | documented | `h28-arches`; survey of 1931, p. 187 | - |
| 9.6 m a side, arches 5.2 m wide, crown 4.7 m | measured from photos by proportion, +-10 to 15 % | r35-fig12-13; satellite picture | the crown perhaps 4.2 to 4.7 m; no published measure |
| Squared blocks high up on the outside | **WRONG** where the scene has them | `h28-arches` | outside the skin is kept only in the lowest 5 to 7 courses, above it rubble in gypsum mortar |
| A fire temple | disputed | the board at the bath | no dig, no altar; the board at the great hall gives the same name to the hall |
| It stood in 270 | guess | none | survey of 1931, p. 187: rather the end of the Sasanian period |
| Dome | inferred | the same, by comparison | nothing of it is kept |
| Corner squinches | inferred, after a small domed building in the SE of the town with flat stones laid radially (the same, p. 184, fig. 10) | the same | "no trace of the squinches" on the spot; none on the films |
| Dome 10.8 m and walls 6.5 m high, altar, paving, plaster | guess | none | - |

### The baths
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Four eight-sided rooms | three are documented | the board, `h28-bath` | the fourth is dotted, "restored", on the plan of 1931 (p. 184) |
| Narrow doors between them, a small four-cornered room, clay pipes in the walls, rubble with gypsum and lime mortar | documented | the same board | not all in the scene |
| 11.2 m a side | measured on the satellite picture, +-1 m | - | no published measure |
| Of the Islamic period | inferred | survey of 1931, p. 184: "suggestive of the later period"; the board: used until the town's last period | no dig report open |
| Roofs | guess | none | - |
| The bath by the columns had a furnace and a tank | documented, weakly | "Two baths told apart" | - |
| A bath of 270 in the town | no evidence | none | - |

### Great mosque
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Three doorways in the NW wall, walled up long ago | **WRONG** | sheets 66 and 67 (opened twice): the plan has half-round towers 25.4, 48.4 and 74.8 m from the N corner, the elevation these shapes at 25.0, 47.9 and 74.5 m; `h28-mosque-tower` | they are the scars of three half-round towers: squared courses to 1.9, 1.9 and 1.6 m, torn rubble over them to 4.15, 3.05 and 3.2 m. Only the first is seen on a photo |
| The round piers' tops are capped flat with mortar and small stones, by the repairers | documented | `h28-mosque-round-piers` | ours to be compared |
| Two kinds of support: piers of small stones, and shafts of solid limestone drums | documented | `h28-mosque-piers`, `h28-mosque-drums` | - |
| The drums and dressed blocks come from Sasanian buildings | the keepers' opinion: "seemingly" | the board (film) | - |
| Early Islamic, no year | documented | the same | first a governor's residence, says the Iran Gazetteer after Mehryar |
| Roof and arches | guess | none | - |
| Houses at its place in 270 | guess, and unlikely | none | nomination text (u160649.pdf), PDF p. 74, after Ghirshman: the town's S and W were uninhabited before Islam |

### Madrasa
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| It did not exist in 270 | **too strong**: not known | guide by Sarfaraz, pp. 6-8: founded in the 4th century AH | `h28-madrasa-board` and nomination text, PDF p. 75: "most probably of a Sassanian origin"; neither gives a reason |
| First a cross, four iwans after an earthquake | documented as the excavator's opinion | guide, pp. 6-8; nomination text, PDF p. 75 | the board in Persian: four iwans first, one after |
| Carving of the stone bases | **WRONG**, a guess of ours | `h28-madrasa-base-26`, `-side`, `-letters` | a flattened ball with a band of tall letters, ring and flat seat, a square plinth with three blind arches a side, on another roundels and a stem; much of each smoothed over with mortar |
| The letters are Koran verses | the keepers' word | both boards | which verses is nowhere said; we can make out strokes, no word: not to be drawn as a text |
| The board shown in the scene | **out of date** | `h28-madrasa-board` | a metal board with a plan stands there since 2024 at the latest |

### The two columns and the statue
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| They stand where the two main streets cross | documented | report I, p. 18; Iranica "Bisapur" | the later excavator rejects a sure east-west street in Sasanian times (P1, p. 110) |
| Set up in the 24th year of Shapur, about AD 266, by Apasay, a scribe of Harran | documented | 1936, pp. 123-126; Back 1978, pp. 378-383; Iranica | the year of Shapur's accession is not certain |
| Each shaft was one stone of 6.06 m | documented | 1936, p. 121 | - |
| Steps 0.27, 0.50, 0.47 m, platform 7.0 m long | **WRONG** | 1936, p. 121: 0.47, 0.33, 0.31 m, platform 6.60 x 3.30 m | - |
| A square plinth lies under the round base today | measured, seen on a photo | `h28-col-reibai`; also on `h28-col-pedestals-1936` | the drawing of 1936 shows none; the older note above that there is no slab holds for that drawing only |
| Capital of 270 like today's, 0.94 m across | **WRONG** | `h28-col-capital-1936`; 1936, p. 121: 1.10 m | its corners and free volutes were still there in 1936 |
| Only the middle pedestal | **WRONG**, both states | 1936, p. 121 and pl. XLII; `h28-col-unesco-3-99` | the two small ones stand there today; fire altars, says report I, p. 17 |
| A statue of the king belonged to the monument | documented | the text itself; 1936, p. 122 | nothing that is surely part of it was found |
| It stood on the middle pedestal | inferred | report I, pp. 17-18 | 1936, p. 122: three other places possible |
| It was of pale stone | guess, probably wrong | none | al-Muqaddasi: "black stone" (report I, p. 17, and the row "Statue in the road"); the knee found is of white marble (report I, p. 18) |
| It faces NW | guess, unlikely | none | pedestals, holes and writing are on the SE side (1936, p. 121) |

### Triumphal arch
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Eight piers in two rows, 22.6 x 21.1 m | documented | Shahmohammadpour 2021, p. 307 | the lengths written on UNESCO sheet 60 are some 15 per cent larger |
| It is a triumphal arch | one scholar's reading | the same, pp. 313-314 | a summer house, thought Sarfaraz, who found it (the same, p. 307) |
| Three vaulted passages, a great vault, two storeys, merlons | his proposal | the same, figs 13, 14 and 17 | nothing above some 3 m is kept |

### The town in 270
| Claim | Grade | Source opened | What speaks against it |
|---|---|---|---|
| Two main streets, a loose grid, four gates | documented | report I, pp. 29-30; gates named by al-Muqaddasi, p. 433 (read in Arabic) | the gates have not been found (report I, p. 29) |
| Houses in rows along the streets | **unlikely** | none | report I, p. 33: each house in a garden of its own |
| Houses in the S of the town | **unlikely** | none | report I, p. 35: free of buildings, "a park?" |
| Olive groves near the town | documented | report I, p. 22; al-Muqaddasi, p. 433, for about AD 985 | the scene has palms and no olives |

### Searched on 28 Dec 2026 and not found
Reliefs: the drawings of Herrmann and Howell (1980, 1983), a drawing of the late text's letters, a near photo of relief III's top rows, any source for its lowest row at the right. Gorge: a measured height or section, a report of a rock fall, the name of the round tower, the end of the N road.
Temple: the jar, a trace of the roof, the inside of the tunnel. Four arches and baths: any plan with measures, date, altar or dig report; where the third bath lies. Mosque and madrasa: a reading of the letters, the paintings of the iwan, dig reports, the mosque's SE and SW walls from near.
Searched in: Commons by category, Livius, Persian and English web, Aparat, Mehr, the journals' own sites, archive.org, the UNESCO file. Not gone through: Flickr but for one author's pictures, Instagram.
