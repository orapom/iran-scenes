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
| Rock beds | SE dip 32° towards azimuth 185°; NE dip 30° towards 345°; big bed period 34 m | estimated from b023, b031, f178, b085 (`site.js`) |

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
| N rampart | its line and thickness from the map outline; towers side by side ~11 m apart | OpenStreetMap ways 1346191142, 1346191143; b061, B |
| Towers elsewhere | every ~36 m | D |
| Moat | on the sides away from the river; SW and SE of the wall, some 40 m wide, 4 m deep in the scene | Wikipedia, UNESCO file (search summary), A; P1 fig. 9 and satellite, B; depth D |
| Gates | four are named; NW at the head of the ancient bridge on the columns' axis (P1, B), SW at the track (B), SE assumed (P1: nothing is known there), the opening in the N rampart is a postern (Livius), not one of the four; every gate's form D | Wikipedia, A; P1; OpenStreetMap |
| Ground round the columns | beside the crossing of the two main streets (encyclopaedia, cgie.org.ir 229280, A). No source read gives its size or says what stood there in 270 (looked again 23 Dec 2026 in P1, P2 and by web search in Persian and English): a bay S of the cross street and W of the main one, 48 x 18.5 m, as deep as the monument and a way round it need; well, animals, ruts and foot ways made up | size and everything on it D |
| Houses | scattered in the middle of gardens (medieval account) | Iran Gazetteer (Istakhri), A |
| Date palms | among the gardens' trees; no source read here names them for Bishapur itself | D |
| House type | rooms round a court, flat roof, some with an iwan; 1 storey ~3.4-4.3 m, some with an upper room | D; the published city view b003 was looked at only |

- **No statue base on the capitals.** One encyclopaedia summary puts the statue on a column; the gazetteer's reading of the inscription (columns flanking the statue) and the third pedestal agree with each other, so they are followed.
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
| I, Shapur I, investiture | 944, -282 (B) | NE (C) | 9.20 (A) x 5.5 (D) | 1.0 (D) |
| II, Shapur I, triumph | 1054, -183 (B) | N (C) | 12.46 x 4.52 (A) | 0.7 (C, b095) |
| III, Shapur I, five rows | 950, -454 (B) | SW (C) | 9.20 x 6.80 (A); 7.3 high in the scene with the lowest row down to its feet (C) | 2.4 (C, b101; fits the channel's scar) |
| IV, Bahram II, envoys | 991, -427 (B) | SSW (C) | 7.45 x 3.40 (A) | 1.8 (C, f158, against people) |
| V, Bahram I, investiture | 1041, -413.5 (B) | S (C) | 9.40 x 5.04 / 4.90 (A), 5.0 in the scene | 3.2 (C, f153) |
| VI, commonly Shapur II | 1063.5, -407.5 (B) | S (C) | 11 x 4.40-4.60 (A), 4.5 in the scene | 6.5 (C, f151) |

- **Sizes (A):** the list in https://en.wikipedia.org/wiki/Sasanian_rock_reliefs. It gives no height for I.
- **Nodes and scene:** III, IV, V, VI are set up to 5 m from their OpenStreetMap nodes, so that each lies in the cliff's face and V and VI stand either side of the chimney (f153).
- **Dates:** I between 244 and 260, V 273-276 (Livius, relief pages I and V); IV under Bahram II (274-293 there); VI commonly Shapur II (309-379).
- **The old water channel:** ran along the N cliff and damaged III, IV and V, not VI, which is higher; removed in the 1970s (Livius, relief pages IV-VI). Its scar is one level line: ~1.6 m over IV's lower edge
  (b108), at the horses' feet on V (b118), ~1.1 m up on III (f164) (C). In the scene 3.45 m over the path.
- **Ledges and posts** on II (b095), III (b130, b120), VI (b110, f162): read off the photos, C; to be measured again when each is carved. II and III are done: "Relief II" and "Relief III" below.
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

<a id="relief-ii"></a>
## Relief II (relief-2 pass 1)
All places are metres on the panel: u from its left edge as one looks at it, v up from its lower edge; 12.46 x 4.52 (A). Read off nineteen photos (b038, b083, b091, b095, f159, f163, r01-r13) that were
laid on one another by matched points and flattened onto the panel; they agree within a few cm, b095 less well at its right end (C).

- **Who is who (A, Livius, relief page II):** Shapur I on horseback; under the horse the dead Gordian III; kneeling before it Philip; held by the wrist behind it Valerian; two courtiers at the right, one perhaps a high priest, the other with a large sword;
  cavalry in two groups on the left, infantry in five groups on the right; they salute with a pointed index finger. No badges on the caps, so the courtiers are not certain.
- **Frames (C):** ledge between the riders v 2.20-2.50, u 0-3.28; block under the king v 0-0.92, u 3.28-7.21; blank slab over him v 3.57-4.52, u 3.31-6.89, notched round his crown at u 4.585; ledge under the upper foot soldiers v 2.18-2.47, from u 7.1; posts at u 8.82-9.12 and 10.72-10.96.
- **Middle (C):** ball of the king's crown u 4.58; the horse's standing leg on the fallen man; the fallen man's head u 5.04, v 1.15; the winged child with a ring at about u 5.4, v 3.4.
- **Left (C):** upper row five riders 0.56 m apart and the forepart of a sixth horse. The lower row is almost washed away: five riders and a sixth horse are assumed after the upper one (D).
- **Right (C):** upper row 3 + 3 men, then uncarved ground; lower row three men in hoods, three ring bearers, three with staves (Livius: barsoms) and a shield. The upper right lies in shade or is worn on every photo: dress and arms there are D.
- **Damage (C, f159, f163, r01, r08):** a crack from (0, 2.50) down to (4.56, 0.20), a second at the lower left; holes at (3.88, 3.32), (5.8-6.5, 3.1-3.3) in a rotted hollow, (10.2, 1.70), (9.18, 2.55) and smaller; white and dark runs down the left end; feet at the right worn off.
- **Depths (D):** no published section was found. Figures stand out up to ~0.35 m, ledges 0.13-0.30 m, judged by their shadows.
- **The year 270:** the same carving without the damage. No source for paint was found, so none is shown. An inscription is not known on it: none is shown. The fine scratched writing by the horse's head in b083 looks modern and is left out.

<a id="relief-iii"></a>
## Relief III (relief-3 pass 1)
Places are metres on the panel unrolled from its hollow: u along the curve from the left edge as one looks at it (0-10.26), v up from the feet of the lowest row (0-7.30).

- **Its form (C):** 21 photos (among w01-w14, t01-t09, b025, b120, b130, f150, f164) joined into one 3D model by matched points, 0.85 pixels off on average. The ledges gave the upright. Chord to height came out as 1.35, as the published 9.20 x 6.80 (A), so 9.20 m is the chord, and that sets the scale.
  The face is a hollow ~2.1 m deep, more pointed than a circle (the scene had 1.25 m before), ~10.3 m along the curve. The photos were only measured from; nothing of them is shipped.
- **Who is who (A, Livius, relief page III):** Shapur I on horseback, under the horse Gordian III, to the left the captive Valerian, and Philip the Arab. The page calls this group very damaged. In the scene Philip kneels before the horse, as on relief II and as t07 and w04 show a kneeling man there (C).
- **Rows (A, same page):** horsemen on the left; on the right men on foot with tribute. It takes the middle row's horsemen for courtiers and officers ("probably"), the elephant for a sign of the victory over the Kushans, and the men of rows 4 and 5 for Romans, with doubt because of their trousers. Lions, diadem and chariot are named in its picture captions.
- **Left (C):** 14, 15, 14, 15 and 15 riders from the top row to the lowest, and in each row the hindmost horse, seen whole at the panel's edge. Places read off w02, w03, w07, w08.
- **Right (C):** row 1 eight men with vessels, cloth, bow and sack; row 2 nine men with trays, sacks and a goblet, two lions led; row 3 men in cloaks behind a led horse, the elephant with its driver; row 4 two men in cloaks, a groom, a pair of horses with a chariot, two more men; row 5 a file of men in long robes, their upper halves lost (their number and dress above the waist are D).
- **Middle (C):** the king's group in row 3; the fields over it (u 5.5-6.95) and under it (5.6-7.05) are uncarved. A winged child with a ring over the group is assumed after relief II (D): the rock is broken away there.
- **Depths (C):** measured in the 3D points: ledges 0.12 m over the sunk ground, figures up to ~0.13 m.
- **Damage (C, w01-w09, t02-t09):** the bed of the water channel, v ~0.8-1.4, took the horses' feet of row 4, the ledge under it and the heads of row 5; two breaks across the middle; a long crack at the right; pockets, lost faces; grey seepage over left and middle, orange where it stays dry, cream and black runs.
- **The year 270:** the same carving whole, with the fourth ledge and the heads of row 5 put back (their form is D, after the rows above). No source for paint or an inscription was found: none is shown.

## Standards on the reliefs
Only what a photo shows. Forms: carved clearly / worn / only read so by an author.
- **Relief III, row 4, right, over the groom before the chariot (u ~8.0, v 2.27-2.52):** a small upright rectangular block under the ledge. **Not sure:** it may be a tablet or standard held up, or only a piece of the frame. Photo w04 (Wikimedia Commons, page in SOURCES.md). Built as a plain block. No cloth or flag was made out on this relief.

## Round the palace
Palace-neighbours pass 1, 23 Dec 2026 (`neighbours/plan.js`). A measured on a plan or picture, C read off a photo with its camera solved, D judged by eye.
- **Madrasa, outline (A, sat-madrasa, b061):** corners W (391.9, -220.7), N (414.6, -237.0), E (429.0, -215.5), S (406.2, -199.3): 28.0 by 25.8 m, not square (91.9 degrees at W). A small round buttress of ~1.2 m radius at each corner (b061).
- **Madrasa, photo (C):** f099's camera solved on that plan: (423.4, -218.8), 3.2 m over the floor, bearing 274.8. Outer walls 0.5-1.4 m over the floor on the SW and NW, up to 1.7 m on the SE (D); inner walls lime-coated stumps 0.15-0.3 m high; a well hole at the middle, a small shaft with a stone lid, flagstones before the NE rooms.
- **Column bases (C, f099, f113):** eight are seen in f099, the guides count six. Plinth 0.88 m a side and ~0.30 m high with a row of small blind arches; globe ~0.67 m across, 0.44 m high, ribbed, ringed at the top. The band once written on cannot be read on any photo: it is a plain band here.
- **Its age:** the board on the site calls it a mosque or school of the Islamic period, its plan compared with Buyid buildings. So it is not shown in 270. The board's words (f033) are repeated as they stand, without the agency's mark.
- **Block building (A, b061 laid on sat-blocks):** eight piers in two rows of four, frame turned to bearing 53.5, ~24 by 21 m. Heights 0.9-3 m (C, b087; its camera is known to 1-2 m only). Squared courses on the N piers, big fitted field stones on the S ones. Its use, roof and first height are not known: 3.6 m in 270 is an assumption (D).
- **Postern (C, f006; A, sat-postern):** in the first round tower E of the rampart's bend, middle (594.5, -290.1), tower ~9.4 m wide and ~3.8 m high today; door ~1.6 m wide (first read as 1.86, too wide beside the photo), springing at 2.33 m, crown ~2.95 m. The arch stands in the front ~1.7 m only; behind it the passage is open (satellite). In 270: tower as high as the rampart (8.7 m), vaulted all through (D); no door leaf, as none is known.
- **Laid-out blocks:** the group N of the temple shows on the satellite picture at x 480-489, z -223 to -216, on a shelf ~1 m under the path (f278); a row NE of the mosaic iwan (f249) and a double row on the gravel W of the block building (b087), good to 1-2 m. Clamp holes: straight slots (f027), on four blocks; which blocks had them is a guess.
- **Not built:** the long double wall NE of the temple (f266) is on one plan only and nothing of it is seen today, its height unknown; no photo of the museum's outside was used.

## One world with Shapur Cave
- **Place (B):** the cave's origin, 29.80784 N 51.61180 E, 1320 m, lies 3965 m E, 3280 m N and 513 m above the point between the columns: 5.1 km in a straight line (96 685 m to a degree of longitude, 110 855 m to one of latitude there). An earlier note had 3960 m. The cave's frame is turned by 20 degrees.
- **Two height grids (B):** both SRTM 1 arc-second. Slid over each other they agree best with the cave's grid some 10 m W and 15 m N of its true place, because the city's was sampled with 111 320 m to a degree of latitude. The valley follows the cave's grid, so OpenStreetMap's river and road lie right on it; the two meet at x 1980 to 2285.
- **Way (B, OpenStreetMap):** valley road 318203824, 485867206, 485867205, 318205399, 737395889; dirt track 1549096803; footpath 408009928; stair 408009929. From relief II to the cisterns about 7.9 km on foot. The bridge stands where road and river cross, at (4840, -1755); its form is ours (D), no photo of it was found.
- **270 (D):** that a trodden way followed the valley then, its line, the ford at the bridge's place and the earthen bank up to the cave's mouth are assumed. No source for the fields of that time: a few by the water are drawn.
- **Between cliff and land (D):** the ground beside and over the cave's measured cliff is a smooth fill; boulders, shrubs and orchard trees along the way are set by rule after mountain-from-below, stairs-up and view-out-plain.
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
| NE votive column, upper: Apasay the scribe, AD 266 | Middle Persian (inscriptional), 16 lines | c54, line by line in Persian (below) | c51, some 35 px | lines 1-13, 15, 16 as far as the photo shows them; of line 14 a few strokes |
| The same, lower | Parthian, 12 lines counted by the literature | the same text; no separate reading found | c51, some 35 px | lines 1-8 as far as visible; 9 and below are broken or under modern mortar |
| SW votive column | none seen | - | b070, c60, c62 | - |
| Reliefs I, II, III, IV, VI | none known to the sources read; none seen on the photos | - | - | - |
| Relief V, behind the king: Narseh in place of Bahram I (after 293) | Middle Persian, 11 lines | name, titles and descent of Narseh; no letter-by-letter reading found | c55, some 25 px | lines 2-11 in part; line 1 lies in shadow on c55 |
| Palace, temple | none found | - | - | - |
| The colossal statue | none found | - | - | - |
| Cave, west wall, panel 1 (1958) | Persian, nastaliq | read on c56: the raising of the statue; names officers | c56, 50 px and more | no: names of people of the last century are left out; frame, rules, date box and crown only |
| Cave, panel 2 (1958) | Persian, nastaliq | title: «ترجمه کتیبه پهلوی شاپور اول در نقش رجب»; then 12 ruled lines on Shapur I, ending «بهمن ماه ۱۳۳۶» | c57, title 200 px, lines 60 px | the title; the 12 lines not yet |
| Cave, writing right of panel 2 | Persian | a corner on c57 only | - | no: the third slab is plain |
| Board at the madrasa | print | - | f033 | type in reality, left |

**Reading of the 16 lines (c54, our English after its Persian):** 1 month Farvardin, year 58 of the fire of / 2 Ardashir, year 40 of the fire of Shapur, / 3 year 24 of the king of fires: this image / 4 of the Mazda-worshipping lord Shapur, king / 5 of kings of Iran and non-Iran, whose seed is from / 6 the gods, son of the Mazda-worshipping lord Ardashir, / 7 king of kings of Iran, whose seed is from / 8 the gods, grandson of the lord Papak the king; and it was made / 9 by Apasay the scribe, from Harran / 10 the city, from his own means; and he / 11 to the Mazda-worshipping lord Shapur, / 12 king of kings of Iran and non-Iran, / 13 whose seed is from the gods, gave this image. / 14 And when the king of kings saw this image, he / 15 gave Apasay the scribe gold / 16 and silver, slaves and maids, garden and goods.

**How it was drawn.** The shaft on c51 was unrolled: camera solved from the shaft's two outlines (focal length from the file, taper of 0.35 to 0.30 m), the rows then levelled on the left by the worn row of line 14. 768 strokes were noted by eye on enlarged pictures and each moved by at most 12 px onto the middle of its cut; ends that nearly touch were joined, and a cross-stroke was added in 38 places only where the photo shows a cut there. 87-95 % of our strokes lie within 2 mm of a dark cut of the photo; we have 82-97 % of its clear dark lines (cracks and pits count against us).
**Checks.** The numerals agree with the published date: 20 + 20 + 10 + 8 in line 1, 20 + 4 in line 3. Three blind readers (not told the text, though they saw the place's name): the first, given a rougher version, read nothing of the column; of the second version one took line 1 for "month ... year 20 20 10 + units" and line 3 for "year + 4 strokes", all else unread; the third, given the photo itself, read no word at all. So such a reader cannot prove these letters: **a letter-by-letter comparison with the edition of 1936 or 1978 is still owed.** Of the cave's title the first reader read «تر... کتیبه ... شاپور اول در ...».
**Place and size.** On c62 (nearly level) the shaft's foot, the text and the capital give: line 1 at 0.68 of the shaft's height (4.25 m over its foot in the scene), the mortar's upper edge at 0.47, the square socket at 0.87, a lower hole at 0.36; the text's middle looks to the SE, some 4 degrees right of the socket (c51, c53). The text is 0.73 m broad along the round and about 1.4 m high, a line every 5.5-6 cm, letters 2-2.5 cm (C). The unrolled photo alone gives 18 % less height; the level photo is followed.
**The stone round it.** Socket, crack, mortar and the worn row at line 14 are now where c51 and c53 show them; the shaft's drum joints were moved to fit (3.46 and 2.76 m).
**In 270** the same strokes stand sharp and whole, without crack and mortar. Lost letters are not filled in: the reading gives their sense, not their spelling. Narseh's text is later than 270 and not there.
**Narseh's text** stands at the panel's right edge, some 0.96 m broad and 1.2 m high (c63, c55; C). The relief's figures are not carved yet, so it stands on the bare panel.
**Cave.** Panel 2 measures 0.78 as broad as high (four corners and the lens of c57), 1.30 x 1.67 m if the breadth of 1.3 m holds (D). The title's strokes are ours, drawn by hand over the photo laid flat, as its writer was at work in the last century; what black water stains hide (head of «شاپور», end of «پهلوی») is not drawn. The panel calls its source the Pahlavi inscription of Naqsh-e Rajab.
