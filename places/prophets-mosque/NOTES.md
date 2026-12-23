# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none are rendered (no text was verified; the lattice screens and bands carry no
lettering). Scene axes: x east, z south, y up, metres, origin at the map pin just south of the qibla wall.

## Plan {#plan}
| Fact | Value | Source |
|---|---|---|
| Map pin | 24.4672 N, 39.6111 E | `src/places.js` |
| Ottoman south front | x -39.5 to 47.1 (86.6 m), z -14.8; OSM has -44.3 to 50.6 | "The old block" |
| Saudi south fronts either side | set back to z −61 … −73 | OSM way 461699097 |
| Whole mosque outline | x −201 … 216, z −15 … −306 | OSM way 461699097 |
| Mosque height (parapet) | 13 m | OSM `height=13` |
| Green Dome centre, outline | OSM (35.1, −40.5), 16.7 × 16.4 m; built at (32.2, -41.9) | OSM way 232440740; "The old block" |
| White Dome centre, outline | OSM (13.0, −29.5), 9.9 m; built at (10.1, -30.9) | OSM way 444217620; "The old block" |
| Minarets, old pair | (45.5, −25.0) main minaret; (−34.5, −23.5) Bab as-Salam | OSM ways 506272267, 506272268 |
| Minarets, north pair | (−40, −190), (49, −190), 70 m | OSM ways 506272262, 506272263 |
| **The minarets' OSM places above and below are 3-6 m too far east** | see "The old block" | |
| Minarets, six of 1985-94 | (−187.5,−86.5) (199.5,−84) (−186.5,−280) (199.5,−281) (38,−291) (−26.5,−292), 104 m | OSM; Wikipedia gives 103.89 m |
| Camera | (6, 1.6, 82): 97 m from the qibla wall, eye 1.6 m, heading 0 (north) | chosen to match day02/day10/night06 |

## The old block and the minarets {#old-block}
**Lean of the satellite picture.** From the tall southern minarets alone: the rims of three balconies (37.7, 57.4, 73.9 m) and the tip (104 m) lie on a line of 0.60 m a metre; the feet come out at x -193.4 and +193.4. The 72 m pair: -44.7 and +44.3.
| Thing | OSM, built before | Satellite (0.60; old minarets by their own balconies) | Second source | Built now |
|---|---|---|---|---|
| Main minaret | 45.5, -25 | 42.8, -26.5 | `day04` solved: fits to 1 px with the front | 42.6, -26.4 |
| Bab as-Salam minaret | -34.5, -23.5 | -37.4, -26 | the same | -37.4, -24.9 |
| Green Dome | 35.1, -40.5 | 29.8 to 31.8, -41.7 | air04 29.9, -42.6; day04 31.1 | 32.2, -41.9 |
| White Dome | 13.0, -29.5 | 8.6 to 10.5, -29.1 | air04 10.3, -31.7; day04 9.4 | 10.1, -30.9 |
| Portico, west and east end | -44.3, 50.6 | -39.4 (0.49), 47.1 | day04 -39.4, 47.1; day02 47.3 | -39.5, 47.1 |
| Upper wall, ends | the same | -40.4, 47.7 | day04 -40.5, 48.1; measured plan 87.8 m: -40.1, 47.7 | -40.4, 47.8 |
| East wall, per metre northward | straight | in by 0.135 | air04 0.21; plan 0.04-0.08 | 0.094 |
| Southern tall minarets | -187.5, 199.5 | -193.4, 193.4 | air04 -194.8, 194.4 | -193.4, 193.6 |
| Northern 72 m pair | -40, 49 | -44.7, 44.3 | the review's overlay on air04: 5-7 m west | -44.7, 44.3 |

Third source: `night-commons-2007`, camera solved again from nine minarets: 3.34 px with OSM's places, 4.22 if only the old pair moves, **1.86 with all moved**. `day04`: camera (22.4, 88), 1874 px focal in a crop 2000 px wide.
Arches: 21 in day04, night06 and night07, plain ends of about 3.65 and 3.9 m, 3.76 m a bay. **Agreement is good to about 1 m, the northern four to 3 m.**

### Bab as-Salam and the west wall {#bab-salam}
| Fact | Value | Source |
|---|---|---|
| Gate house | 11.6 m wide, about 19 m high, front at x -48.2, south side at z -27 | p2-sal01 (scaled by the minaret's shaft), day04, satellite |
| West wall | outer face about x -47.2, 17.4 m high, 6.8 m of rooms behind | satellite, air04, day04 |
| Doors 2 and 3 | 16.5 and 29.5 m north of the gate's middle | p2-sal01; OSM has 2 at z -41, 3 at -61 |
| Its parts | piers, rough foot, net of lozenges, gilded cornice, green band, porch with tiles, ring chandelier | gate01, gate02, gate03, p2-sal02 |

## Facade {#facade}
Measured on `day02` (2940 px, frontal, from the camera spot): 113 px a bay at the facade's depth = 29.7 px/m.
| Fact | Photo | Scene | Off |
|---|---|---|---|
| Portico bays across the front | 25 (94.9 m / 3.8 m) | 25 | 0 |
| Bay (column to column) | 113 px = 3.80 m | 3.80 m | 0 |
| Arch opening / bay | 0.77 | 2.95 / 3.80 = 0.78 | 1% |
| Springing / portico height | 0.56 | 3.95 / 6.9 = 0.57 | 2% |
| Portico to merlon top | 225 px = 7.6 m | 7.45 m | 2% |
| Upper wall above the portico | 170 px = 5.7 m | 5.65 m | 1% |
| Upper / portico height | 0.76 | 0.76 | 0 |
| Raised bay with two windows | x 9.4 … 18.1 | 9.4 … 18.1 | 0 |
| The two arched windows | x 12.9, 14.6 | 12.9, 14.6 | 0 |
| Door bay | x 4.3 … 6.6 | bay 13 (x 3.4 … 7.2) | — |
| Service box before the portico | x −9.8 … −0.7, ~4 m high | same | 0 |
| Merlon pitch | ~0.78 m (dome01) | 0.78 m | 0 |

## Green Dome {#green-dome}
Profile traced on `dome01`; heights from `day09` with its camera solved (focal length 1600 px of a 1400 px wide image, pitch
11.9 deg, 86 m from the front).
| Fact | Value | Source |
|---|---|---|
| Eave | 16-16.7 m across at 18.7 m | OSM way 232440740, day09, dome01 |
| Top of the lead | 31.1 m | day09 |
| Tiers above the eave | octagon with 2 blind arches a face, drum with 16 window pairs and a frieze of 56 small arches, pointed dome with raised seams | dome01, dome03, tasnim16 |
| Base | white cube with corner wedges, green-framed openings on each side | air03, dome01 |

**Profile, traced again (22 Dec 2026):** the left edge of `dome01` against the sky gives the radius, as a share of the foot's, at shares of the rise: 0.98 at
0.14, 0.93 at 0.28, 0.86 at 0.42, 0.81 at 0.49, 0.66 at 0.63, 0.37 at 0.80; `dome03` gives 0.82 at half height. The earlier curve was up to 0.10 too slim at
the shoulder.

## White Dome {#white-dome}
| Fact | Value | Source |
|---|---|---|
| Heights | octagon foot at the roof, dome 17.4-23.3 m | day09 |
| Octagon | ~11.4 m across, an ochre-framed window triple on each face | day09, p2-aer02 |

## Minarets {#minarets}
| Fact | Value | Source |
|---|---|---|
| Main minaret | shaft 4.94 m wide to 26.4 m, first parapet top 29.9, chevrons 30.4-34.6, second balcony 38.0, third 45.0, cap 47.8-50.8, tip ~54.6 m | day09 (camera solved) |
| Bab as-Salam | about the main one's height; round drum under a dark green cone, lit green at night | night04, night06 |
| Saudi minarets | 104 m and 70 m | OSM; Wikipedia gives 103.89 m |

## Roof {#roof}
Deck ~12 m; one small lead dome per bay of the old hall, some raised on drums with ochre windows (air03, p2-aer02, p2-aer04). Which
bays are raised is read from oblique pictures and is approximate.

## Courtyard, lamps, umbrellas, barriers {#floor}
| Fact | Value | Source |
|---|---|---|
| Paving | white marble slabs in long panels bounded by double grey bands: maroon star medallions, plain, and great grey hexagons by turns | p2-aer02, day02, marb01-02, night09 |
| Lamp columns {#lamps} | ~11.3 m, ~24.5 m apart: octagonal granite shaft, arabesque capital, grey carved block, four leaning gilded lanterns under one octagonal roof; which way the rows are shifted is good to a few metres | day02, day09, p2-lmp01, p2-lmp03 |
| Umbrellas {#umbrellas} | 250, 25.5 × 25.5 m each, 14.4 m tall open, 21.7 m closed, over ~143,000 m²; open by day, folded at dusk and night | Wikipedia: Prophet's Mosque; umbd01-05, night01, night06 |
| Barriers {#barriers} | white expanding lattice ~1.25 m high on castors before green moulded plastic barriers ~2 m long | day02, day09, night01, night06 |

**All of them (23 Dec 2026):** 244 hubs found in the satellite picture of 26 Sept 2025 (0.34 m a pixel, accuracy given as 8.5 m), median match 0.87; the rows of a field agree within 1.6 m. 23.5 m from hub to
hub, so the 25.5 m membranes overlap: a newspaper gives two heights, 14.40 and 15.30 m, one over the other. Which of two neighbours is the upper one is not known: ours go by turns. North 102, west 45, east 30,
along the south fronts 37, in the south court six single columns of five. 250 are published: the other six stand **folded** in the open strips of the south court, x -185 and -110, z 16.5, 63.5, 87, by their long shadows (found 23 Dec).
**The picture leans** 0.60 m east and 0.065 m north for each metre of height (corrected 23 Dec 2026; 0.49 before; the umbrellas are moved 1.4 m west for it, and their columns then stand on the lamp columns' own lines, measured on the ground). OpenStreetMap's pavilions fit the picture on the ground.

## The Saudi walls, domes and lamps, measured again {#saudi-walls}
| Fact | Value | Source |
|---|---|---|
| East side | roof edge in the picture: wall 210.9-211.6, gate houses 213.5-214.4, recesses 201.8-202.2; less 13.6 m x 0.60: 203, 206, 193.9. In air04, laid over by its 26 clear domes: 199, 202, 190. **Built: 202, 205, 192.9, straight from end to end (+/-1.5 m)** | satellite picture of 26 Sept 2025, zoom 19; air04 |
| The same in OpenStreetMap | 211-216: drawn along the leaning roof; its west side (-201) along the wall's foot | way 461699097 |
| West side | picture, lean taken out: wall -197.4, gate houses -200.5 to -200.9, recesses -189.4: OSM's foot line to 0.5 m | satellite picture, OSM |
| Second source | walls equally far from the outer domes on both sides | plan04 (a drawing: good for the ratio only) |
| Sliding domes, centres | x -149, -124.5, -99.7, 99.4, 125, 150.6; z -95.5, -145.9, -201.1, -251.2; the northern three -26.1, -1.1, 23.9 | one dome's picture matched 27 times in the satellite picture (+/-0.3 m in it), air04 and OSM's squares for the layout. x of the rows of three: all three sources within 1 m, kept; z 1.2-1.4 m further south; the northern three 0.7-1.7 m further east |
| How true the satellite picture is | its rows of domes stand up to 1.7 m east or west of each other; in air04 and OSM they are straight: **the picture itself is bent by 1-2 m**, so one spot in it is no better than that | the three laid over each other |
| Lamp columns | rows z 16.5, 63.5, 87 on the umbrellas' 23.5 m; feet +/-1 m | the picture; `day02`: far lamps 23.5 m apart 94 m off, a near one 47 m off |
| Camera of `day02`, solved again | about (20, 110), focal about 4700 px of 2940; the bay is 143 px there, not 113 | its lamps and bays |

**The paving, by the same picture (23 Dec 2026):** south court, rows from the wall: medallions z -9..10, plain 14-27, medallions 31-51, hexagons 55-95, medallions 99-119; columns repeat after 100.3 m from x -34.2: 32.4, 32.4 and 19.6 m wide
with ways of about 5 m. Eastern court, where it is open: square panels of 20.5 m in double grey frames, 24 m apart, **no red**; the northern and western courts are nearly covered: the same is assumed. Plain white marble from about
x -233 to 234 and z -316 to -11 (the dashed line of plan04).

## The fence {#fence}
| Fact | Value | Source |
|---|---|---|
| Line and gates | 50 gate points, numbers 301-369 | OSM way 623592432; order as in plan04 |
| Pier | 0.8 m wide, about 4.1 m high with its rounded head, a lantern on each side | fence05, fence06, against people (10 %) |
| Panel | about 6.8 m between piers, 2.5 m high on a foot wall of 0.85 m, three parts, stars above and below, gilded spikes | fence03, fence05, fence06 |
| Gate | about 7.4 m wide, two leaves | fence04 |
| Gate house | 3.1 m across, 5.6 m high; beside which gates: a guess (those of two or three openings) | fence05, fence06 |
| Number | about 800 sections and 80 gates | the maker's page |
The photos are of about 1997-2005.

## Open ground round the courts {#open-land}
Read from the same picture, +/-2 m: western court x -545..-347, z -398..-118 with grey ways about 14 m wide; the Saqifah site x -476..-399, z -378..-314, fenced bare ground in it; east of x 334 and north of
Al-Baqi no finished building as far as x 980. Twenty masts stand in the western court, about 31 m high (their heads lean 15 m in the picture).

## The eastern enlargement {#east-site}
OSM way 486835591, 170 x 226 m. In the picture of 26 Sept 2025: concrete decks, an open frame in the north-west, four round wells, about eight tower cranes. Work began in September 2012 (encyclopaedias). **Heights
are estimates (+/-40 %)**, columns under the decks inferred. Its state since is not known.

## The hotels to the north {#north-hotels}
| Fact | Value | Source |
|---|---|---|
| Camera of `day02` | x about 30, z about 120 (not 82, where our view stands) | solved from the two domes and five minarets, 12 px rms of 2940 |
| Flat roofs seen over the parapet | 53, 54, 57 and 52 m at z -440, x -186..-133, -110..-63, 73..81, 101..129 | the same; they fall on OpenStreetMap blocks at x -159, -72, 76 and 104 |
| Seen from our opening view | **no**: from z 82 the parapet stands 6.9 degrees up, the roofs 5.7 | computed; at z 122 they show, as in the photo |

**The panels, corrected from `p2-aer02` and `air03`:** the dark ring in the middle is turned with the red diamond, not with the panel, and is half its
size; on the wide panels a small red square stands at either end; on the small ones the diamond's sides run on past its corners; the great
hexagon panels hold pale round stones with a beige heart and **no red**; the plain panels have one thin line down the middle.

## Colours {#colours}
Linear albedos chosen so the frame matches the photos in the same light: portico cream (sRGB ~#e6d8bf in sun),
upper wall tan (#c9a782), Green Dome deep green (#3f6f3c), White Dome silver-grey (#dfe3e6), floor white marble,
barriers green (#2a9a72). Night: warm white floodlight on walls and minarets, green light rings on the minarets
(night04, night06), lanterns white-warm.

`marb03`, `night03` and `air05` look generated and `min01` shows another mosque's minaret: none is used as evidence.

## Saudi halls: plan and roof {#halls}
| Fact | Value | Source |
|---|---|---|
| Outline | the OSM way, 13.6 m to the parapet | OSM way 461699097 |
| Column grid | 6 m squares; its shift (x 1.2, z 2.5) chosen so that dome squares fall on it | p2-exp04, p2-exp08; estimate |
| Sliding domes | 27, each over an 18 m square: 4 rows of 3 either side, 3 to the north | air04, air01, p2-aer05; placed to 2-3 m |
| Courts | two in the first enlargement, 48 x 36 m, six umbrellas each | air04, air01, p2-exp03 |
| First / second enlargement | a parapet line at x -58.8, 61.2 and z -213.5 | air04 |
| Outer wall bay | ~6 m; lattice window under black and white voussoirs, a pair above | p2-sah04, p2-sah05 |
| Gates | see "Doors" | plan04, OSM |

## Doors {#doors}
Doors 4-38 by plan04's numbers. Its scale from the 27 domes (3.0 px a metre in our copy) puts each door on the wall to about +/-3 m; names from OSM.
| Fact | Value | Source |
|---|---|---|
| Gate houses | the blocks that stand out of the west, north and east walls, 13.5-14 m wide: doors 7, 9, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 33, 35; also 5 and 37 in the south | satellite picture, roof edges, lean taken out, +/-1 m |
| Deep recesses | 11 m back either side of the middle block: x -188.6, z -155 to -173.5 and -200.5 to -216.8 (west); the same in the east; doors 10, 11, 31, 32 in them | the same picture |
| The gates' form | porch of round arches on paired white columns, green tiled hood that turns the corner, band of small windows | p2-sal01, air03, gate02; three arches: a guess |
| Doors 4, 38 | x -60, 66: OSM and plan04 differ by 9 m, the middle is taken (+/-4 m) | OSM, plan04 |
| Doors 21, 4, 38 as gate houses | a guess from their names' weight | none |
| Single doorways (6, 8, 10, 11, 13, 15, 17, 19, 23, 25, 27, 29, 31, 32, 34, 36) | places as above; one drawing for all, after gate01 and p2-sah05 | looks: a guess |
| Bab an-Nisa (39) | z -68.9 in the east wall, 2.6 m wide | OSM; width a guess |
| Bab Abu Bakr (2), Bab ar-Rahma (3) | z -49 and -61.8 in the west wall (the old gate of Rahma stood at -71) | p2-sal01; OSM has 3 at -60.8 |

## Stair pavilions {#stair-pavilions}
| Fact | Value | Source |
|---|---|---|
| Plan | 14.2 x 14.2 m, a block 13.6 m long either side, 25 m over all | satellite picture (pavilion 209), +/-0.4 m |
| Heights | front screen 7.3 m, sides 5.6 m | day03 against its own width; the side's shadow gives 5.3 m |
| Front | portal 3.1 m wide, crown 6.3 m; openings 2.9 x 3.45 m with grilles; three windows each side; lattice box and blind niche at the corners | day03, day09, p2-aer08 |
| Stairs | 30 steps down to -5.1 m, going north | a guess |

## Escalators {#escalators}
Six on plan04 (doors 6, 10, 15 and their counterparts in the east). They are not towers: OSM's four outlines lie inside the walls, and the picture shows a dark roof light of about 4.5 x 11 m over
the middle ones, above a flat stone roof. Place inside the halls +/-3 m; their looks are a guess.

## The red-roofed buildings {#red-buildings}
| Fact | Value | Source |
|---|---|---|
| West and east ends (x) | -300.9/-222.5, -208.7/-147.7, -133.5/-75.7, -42.1/16.1, 30.5/91.5, 105.7/185.5; z 134.4 to 175.4 | satellite picture, +/-1 m |
| Roofs | leaning wings, a terrace, three long hipped roofs (the middle one 9.7 m wide with green caps and a skylight at either end); eight-sided glass houses on the bridges between | the same; p2-aer08, air02 |
| Heights | terrace 8 m, ridge 12.6 m | the west side's shadow gives 7.5 m for the wall; the rest by eye, +/-1 m |

## The small mosques {#small-mosques}
| Mosque | Plan | Height | Source |
|---|---|---|---|
| Ghamamah | middle (-419, 155), 31.6 x 23.6 m, turned 7.8 deg; six domes and five over the porch | hall 8.2 m, minaret 22.5 m, by eye | satellite picture; near01, near02 |
| Abu Bakr | (-482, 116), one dome of 5.2 m radius | 7 m, minaret 17 m: a guess | satellite picture only |
| Ali | (-478, 23), 31 x 10.4 m, seven domes | about 6 m, from its shadow | satellite picture only |
| Dhu al-Nurayn | (-164, 400), 27 x 16.4 m, one dome | about 9 m, from its shadow | satellite picture only |

near02 shows the north porch in black basalt, near01 the south and west walls lighter; both are taken as they look.

## Streets and trees {#streets}
Lines from OSM, widths by class (trunk 14 m ... service 4.5 m: an assumption). The south way's two carriageways, circles about 5.6 m apart, planted strip and round place (-62, 190.5): satellite picture, +/-1 m.
Tree rows from OSM and the same picture; crowns 3-4.5 m; the kind is not known.

## Interiors {#interiors}
| Fact | Value | Source |
|---|---|---|
| Old hall's columns | placed one by one from the plan (11.44 px to the metre; its minarets and dome fall on the OSM ones within 1 m) | p2-pln01 |
| Old hall's heights | capitals ~5.5 m, dome crowns ~10.3 m | read against people, p2-raw06, p2-ott02 (10-15%) |
| Mihrab in the Rawdah; Suleymani; in the qibla wall | (14.5, -33.3); (-3.6, -34.2); (14.3, -22.7) | p2-pln01 |
| Minbar | (6.6, -35.9), ~4 m long, climbing to the south | p2-pln01, p2-raw02, p2-raw07 |
| Chamber's screen | x 27.4-42.0, z -33.0 to -47.5, with its northern part to -54.9 | p2-pln01, p2-plr02 |
| Muezzins' platforms | (7.5, -44.2) and (7.5, -69.6), 3.5 m square | p2-pln01 |
| Saudi halls | column feet 1.7 m square, capitals 5.4-6.6 m, arch spring 7.9 m, ceiling 12.3 m | read against people, p2-exp05, p2-exp08 (10%) |
| Inscriptions | none drawn; places, sizes and what was read: [old-hall-texts](#old-hall-texts) | rule: exactly as the original or plain |

## The old hall inside {#old-hall-inside}
Read 23 Dec 2026 from `p2-raw01` to `raw08`, `p2-ott02` to `ott04`, `p2-muw01` to `muw06`; sizes against people and the plan's column spacing, 10-15 % unless said otherwise. "Guess" marks what no photo or plan shows.
| Fact | Value | Source |
|---|---|---|
| Vaults | rose pendentives with a green and a dark line and a bouquet, a belt of cartouches, a garland, long panels to the crown; two colourings by turns | p2-raw06, p2-raw07, p2-ott03; that they alternate strictly is a guess |
| Arches | plain rose, no gilding | p2-raw06, p2-raw07 |
| Tie beams and lights | polished brass box beams at capital height both ways; double strip lights under those that run east-west | p2-raw06, p2-raw07 |
| Chandeliers and lanterns {#old-lamps} | chandelier 1.6 m wide with eight arms, its bowl about 3.3 m up, in every other bay; two lanterns in the others; fans and cooling boxes on about one beam in five | shape and density p2-raw06, p2-raw07, p2-raw08; the exact bays are a guess |
| Carpet | rows 1.3 m deep along the qibla wall, medallion every 2.6 m, red; sand and olive in the Rawdah | p2-ott02, p2-ott03, p2-raw01, p2-raw03; the edge between the two follows the Rawdah's outer columns (guess, 1 m) |
| West wall | a half column on each row, 0.6 m from the wall | the plan p2-pln01 has a line of columns there; half columns are a guess |
| Side walls | white marble to 2.4 m, one green course, rose above | guess: no photo shows them; the materials are the qibla wall's |
| Rooms north of the chamber | columns at x 23.7 (two) and 30.4 from the plan; the rest (x 27.05, 34.6, 38.9 on the hall's rows) inferred from the roof's domes and vaults | p2-pln01, satellite picture; guess, up to 1.5 m |
| Great vault behind the mihrab | flattened to 5.7 m over the springing so that it stays under the roof; the real one rises into the White Dome | known simplification |
| Minaret feet in the two southern corners | lined with marble and plaster like the walls | guess |

### Columns {#old-columns}
| Fact | Value | Source |
|---|---|---|
| Plain ones | brass foot 0.37 m high; thicker shaft (0.80 m) to 2.3 m with four groups of five gilded reeds and a flower under each; two gilded rings; upper shaft 0.70 m; capital 4.7-5.7 m | p2-raw02, p2-raw06, p2-raw07, p2-ott02 |
| Capital | two rows of eight gilded leaves, a dark red member with corner scrolls, a gilded edge | p2-raw06, p2-raw07 |
| Panelled ones | round casing 1.24 m wide, 2.25 m high, eight panels, a crown of gilded leaves; rose-brown inlays in the Rawdah, a dark eye and a gilded plate on the mihrab's line and before the chamber | p2-raw01, p2-raw03, p2-raw05, p2-ott04, p2-muw05 |

### The qibla wall's courses {#qibla-courses}
From the floor: book case 2.02 m; white marble with red plates and roundels 0.62; blue border 0.16; green 0.80; border; crimson 1.05; border; green 0.72; border; blue to the vaults (p2-ott02, p2-ott03, p2-ott04). Near the mihrab white marble with two rows of blue-lined arches instead of the case (p2-raw03); how far it runs (7.6 m each way) is a guess. Windows over the bands: p2-ott02, one to a bay (guess).
The tiled face stands at z -24.14: the south front's inner stone ends at -24.0 and had hidden the tiles since the front was rebuilt.

### Mihrab {#mihrab}
Block 2.5 x 3.4 m, niche 0.80 m wide, springing at 2.02 m, pyramid 1.6 m high (p2-raw01, p2-raw03, p2-raw05, p2-raw08). The Suleymani mihrab and the one in the qibla wall use the same drawing (guess: no close photo).

### Minbar {#minbar}
Twelve steps of 0.23 m, landing at 2.76 m, columns to 5.0 m, tip of the crescent about 8.8 m (p2-raw02, p2-raw07; steps counted, heights 10 %).

### Texts in the old hall {#old-hall-texts}
No text is drawn (owner's rule of 23 Dec 2026: religious texts exactly as the originals, never in a computer hand). Every place that carries one in truth is a plain ground, framed, in its place and size, for lettering to be laid on later.
| Place | Plain ground, metres | Where in code | What was read on the photos (to be checked letter by letter) |
|---|---|---|---|
| Qibla wall, lower green, crimson, upper green band | 0.80, 1.05, 0.72 high, along the whole wall | `qibla-wall.js` COURSES, `old/rows.js` | not read |
| Marble course of the qibla wall | red plates about 0.58 x 0.42, roundels 0.25 across, one of each to a metre | `old/paint-wall.js` | not read |
| Boards over the chamber's south bays, west, middle, east | bay's width + 0.16 x 0.80, middle at 3.87 | `chamber.js`, `old/cuts.js` BOARD 0-2 | Quran 33:40 (beginning), 49:3, 49:2: p2-muw01, 03, 04, 05; `muw04` shows 49:2 over the middle bay, another state. Words compared with https://alquran.cloud (quran-simple) |
| Boards of the chamber's other sides | the same | BOARD 4 | not read |
| Brass leaves | four rows of two fields, 1.22-2.24 m over the leaf's foot | `old/paint-screen.js` | «لا إله إلا الله الملك الحق المبين» and «محمد رسول الله الصادق الوعد الأمين»: p2-muw02; https://ar.wikipedia.org/wiki/مسجد_الرسول |
| Boards of the Rawdah's gates | gate's width - 0.10 x 0.44, middle at 2.62; the roundel over it 0.40 across | `old/rawdah-gate.js`, BOARD 3 | the hadith «ما بين بيتي ومنبري روضة من رياض الجنة»: p2-raw05, p2-ott04 |
| Mihrab: border, band and plates round the arch | border 0.16-0.17 wide, band 2.30 x 0.12 at 1.94, plates 0.65 x 0.28 at 1.72 | `old/paint-front.js` | not read |
| Mihrab's pyramid | oval plate 0.72 x 0.80 on two sides | `mihrab.js` | not read |
| Belts of the domes | eight cartouches to a dome | `old/paint-dome.js` | not read |
| Glass of the lamps | a band round each | `old/light-map.js` enamelSheet | «لا إله إلا الله محمد رسول الله»: p2-raw07, p2-raw08 |

The green medallions on the screen (names and greetings) are left out.

## The mosque about 1910 {#about-1910}
The whole account, with grades: `src/scenes/medina/PLAN-1910.md`. The main facts:
| Fact | Value | Source |
|---|---|---|
| Outline | 87.8 m south, 65.3 north, 139.9 east, 139 west; corners in the plan file | p2-pln01, whole plan |
| The same by a visitor of 1901-08 | 116.25 long without the north rooms, 86.25 south, 66 north; 327 columns; aisles 12 south, 3 west, 2 east, 2 or 3 north | Mir'at al-Haramayn p. 448, 466 |
| Court | 38 x 59 m, garden and well in its east half | p2-pln01 |
| Minarets now gone | Sulaymaniyya 58 m, Majidiyya 61 m, Bab ar-Rahma 39 m (+/-3) | old-town-print-1926, camera solved to 2.1 px |
| Court front | spring 6.0, arch crown 8.7, parapet 11.0, railing 13.6, crest 15.0 m | old-sadiq-court-1881, scaled by the plan's bays |

## Site map {#site-map}
Scene metres are true metres east and south of the pin 24.4672 N, 39.6111 E (alt. ~600 m); north is up (0 deg). Outline, domes,
minarets, pavilions: OSM ways as in "Plan". Old hall: p2-pln01. Sliding domes, inner courts, gates: air04, to 2-3 m. The basement,
the car park and the cemetery are drawn as rough extents, marked not built. Doors 1-42: plan04 and OSM ("Doors"). Northern stair pavilions: see `osm.js`, COURT_HOUSES.

## Inner court and carpets {#inner-court}
From p2-sah06 (heights against people, to about 0.5 m): the old hall's court front is red-washed, on red columns with gilt
capitals; every few bays one is faced white with a text panel; finialled posts and a stepped crest stand on top. The umbrella
columns there are white and slimmer than those outside, with four small gilt lanterns. Carpets inside are red. Outside
(p2-sah01, 04, 05) they are brown-olive with dark blue borders, about 5.7 by 3.7 m, in blocks with marble aisles; which part of
the courts they cover changes from day to day, so their extent here is an estimate.

## Visitors {#visitors}
Tested 23 Dec 2026: 230 figures of `life.js` (127 walk) over 53 minutes in 42,000 steps, against explore mode's grid: none ever in a solid cell. Against the plan with 0.28 m of air round a body, three walkers come closer for 0.01% of the time.
The old hall's 78 worshippers (`old/worshippers.js`, 23 of them walkers) were moved for 40 minutes of their time the same way: none ever in a solid cell, none stuck.

