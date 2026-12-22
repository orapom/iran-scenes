# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none (a natural site). Values marked "estimated" are the scene's choices from
the photos, not measurements of the real place.

| Fact | Value | Source |
|---|---|---|
| Location pin | 30.53 N, 58.2219 E (the Kalut area, not a surveyed viewpoint) | `src/places.js` |
| IUGS site point | 30°31'48.0"N, 58°13'19.0"E | https://iugs-geoheritage.org/geoheritage_sites/yardang-kalut-in-the-lut-desert/ |
| Age | Pliocene–Pleistocene: carved from Pliocene lake silts and clays after the lake dried up | `src/places.js`; IUGS page above |
| Rock | lacustrine silt, clay and silty clay with salt and gypsum layers (Lut Formation) | IUGS page above |
| Wind | a strong, steady wind of about 120 days (the Sistan wind); ridges and corridors parallel to it | IUGS page above; https://whc.unesco.org/en/documents/141564 |
| Yardang area | about 120 × 65 km, in the west of the property | https://worldheritageoutlook.iucn.org/explore-sites/lut-desert |
| Yardang area (other figure) | about 7,185 km², more than 40 km long; about 32% of the World Heritage core zone | IUGS page above |
| Yardang height | up to 150 m (IUCN); highest more than 225 m (IUGS) | IUCN and IUGS pages above (they differ) |
| Yardang length | several kilometres | IUCN page above |
| World Heritage | inscribed 17 July 2016, criteria (vii) (viii), ref. 1505; 2,278,012 ha, buffer 1,794,137 ha | https://en.wikipedia.org/wiki/Lut_Desert; IUCN page above |
| Hottest surface | 70.7 °C land-surface temperature, 2005, MODIS on Aqua | https://en.wikipedia.org/wiki/Lut_Desert |
| Sun / moon | NDC (−0.8, 0.76); sun #ffe9cf at 3.6, moon #a4b8e6 at 1.25 | scene choice, tuned by eye |

## The plan
Frame: metres; (0, 0) = the viewpoint, 30.80661 N 57.77786 E (floor 325.5 m, SRTM); -z = bearing 157 deg. The map pin is
the middle of the whole field, ~50 km away; geotagged photos show the visited kaluts at 30.787-30.810 N, 57.769-57.785 E.

| Fact | Value | Source |
|---|---|---|
| Axis of the ridges | bearing 153-157 deg | satellite picture, SRTM hillshade |
| Corridor at the viewpoint | 25-40 m of sand between the ramps, floor level within ~5 m for 700 m | satellite picture, SRTM |
| Ground north of it | falls 22 m in 160 m | SRTM |
| Traced ground | 2.8 x 4.3 km | `src/scenes/lut-kaluts/gen/plan.py` |
| Ruined caravanserai | middle at scene (-1327.2, 2109.3) | satellite picture; geotags 30.8288 N 57.7820 E |

## The castles
112: 30 outlined by hand on the 0.5 m picture, 82 found from their shadows (grade C). Height = shadow length x 1.6, set
against SRTM (great right castle ~28 m over its floor) and n32 (tower ~22 m, from the people beside it). Backs of the 82 are estimated (D).

## The caravanserai
Mud-brick ruin 125 m from the road; no written plan was found. Plan from the satellite picture (0.51 m a pixel, +-0.5 m);
heights from photos (grade C: scale 37 px/m in n22, from the plan's 18.8 m between the front towers).

| Fact | Value | Source |
|---|---|---|
| Sides, tower to tower | gate wall 18.8 m, west 21.3, north 21.0, east 22.4 | satellite picture |
| Gate | 4 m wide, facing SSE, a thicker pier each side | satellite picture; n22, n29 |
| Towers | 2.5 m wide at the foot, 4.6 m to the merlons (n18: height 1.7 x width) | n18, n22 |
| Walls | ~2.15 m high today, 0.6 m thick (estimated), higher beside the iwan | n19, n22 |
| Tower ornament | three rows of bricks set cornerwise, zigzags of bricks left out between them; loopholes; arched opening to the court ~1 m over the wall top | n17, n18, n22 |
| Iwan and vaulted room | in the west wall; the room runs ~14 m out under an earth mound | mound on the satellite picture + n19, n20 (the match is an inference) |
| Iwan | arch ~3.2 m wide inside, ~3.5 m high, taking the doorway as 0.88 x 1.5 m (estimated) | n19 |
| Room | plaster to ~1.1 m, brick barrel vault in two bays, a hole broken in the crown at the bay arch, a smaller one near the end, a small dark niche in the end wall; ~2 m wide, 2.4 m high (estimated) | n20 |

## The road and the cars
The road's line is from the satellite picture; its 7.4 m width, worn paint and the sand on its edges are estimated (grade C).
Cars stand by the visitors as in w5; their makes are not copied, sizes are ordinary ones (estimated). Block sizes: estimated.

## Site map
Origin 30.80661 N 57.77786 E, 325.5 m; the scene's -z axis bears 157 deg; one scene metre = one metre. Castles and salt are the
traced outlines of `plan-data.js`; castle numbers are ours, not names in use. Relief: `ground.js` sampled every ~29 m, without
the castles, which stand on it. The road leads SSW to Shahdad and N to Nehbandan. Not built: the four tower chambers.

## Colours
By eye from n03, n05, n28, n30, c21, w5: sand floor grey-brown, firm silt paler, walls tan with thin pale seams.
