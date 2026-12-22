# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented).

| Fact | Value | Source |
|---|---|---|
| Location | 29.617605 N, 52.544704 E | `src/places.js` |
| Built | 1766–1767, Zand era | `src/places.js`; [Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan) |
| Overall plan (outside) | 124.8 m east–west × 93.6 m north–south | [Encyclopaedia Iranica](https://www.iranicaonline.org/articles/arg-e-karim-khan/), as cited in `src/scenes/arg-karim-khan/README.md` and the review |
| Courtyard (inside) | 93.6 m × 72.8 m | same |
| Wall height | 12 m | same |
| Wall thickness | 3.0 m at the base, 2.8 m at the top | [International Journal of Civil Engineering structural study](https://doi.org/10.1007/s40999-016-0086-2), as cited in the scene README |
| Tower diameter | about 12 m | scene README (Iranica / structural study) |
| Tower height | 14–15 m (sources differ: Iranica ~15 m, Wikipedia 14 m); the model uses 15 m | scene README; [Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan) |
| Land area | 4,000 m² in the centre of a 12,800 m² compound | [Wikipedia](https://en.wikipedia.org/wiki/Arg_of_Karim_Khan) |
| Fort axis (true azimuth of the local east axis) | 129.7°: least-squares fit of the four tower centres to OpenStreetMap way 68810561 (1.8–3.5 m residual). Pass 1 found 129.6° the same way; the 142° once given in the scene README was wrong | [OpenStreetMap relation 1082541](https://www.openstreetmap.org/relation/1082541) |
| Talar openings; column spacing | 9.3 m and 4.7 m (N, S); 10.4–10.7 m and 5.6–5.8 m (W) | conservation study, Figure 4, at 12.67 px/m |
| Wing rhythm | from each talar a narrow door bay (2.9 m) and a wide window bay (4.2 m) alternate every 4.67 m (N, S) or 4.45 m (W) | Figure 4; widths from photos of the bays |
| Talar and room floors above the court | about 1.1 m, three to four steps | photo of a door bay, straight on |
| Southeast tower lean | 5.1° in the model; not measured from photos (pass 1 could not measure it) | `src/scenes/arg-karim-khan/sculta/build.mjs`; build log 2026-12-21 |
| Courtyard water channel | 3.90 m wide, with 1.40 m walks on each side | [Courtyard landscape survey](https://nbsh.basu.ac.ir/article_3527.html) (p. 248), via `courtyard-layout.js` and the scene README |
| Channel layout in the model | runs from x = −42.1 to 36.9 m; end basin 11.7 m × 7.1 m; side pools 31.5 m off the axis; citrus beds 25.2 m wide | courtyard survey figs. 1, 2, 12, as laid out in `src/scenes/arg-karim-khan/courtyard-layout.js` |
| Footing pit | 0.8 m deep (lamp boxes about 0.4 m high reach half way up its wall); 3.5 m wide beside each wall, about 0.6 m at the outer corner; it stops about 1.1 m short of the curtain walls | Commons photos File:Arg_e_karim_khan.jpg (from the outer corner, against the tower's 12 m) and File:Arg_of_Karim_Khan_01.jpg |
| Plan of citadel and hammam | marked 1:500 | [Commons plan](https://commons.wikimedia.org/wiki/File:پلان_حمام_کریم_خان.jpg) |
| Tile panel over the gate | Rostam fighting the White Div, Qajar period | [Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان) |
| National registration | 14 Khordad 1351 SH (1972), no. 918 | [Persian Wikipedia](https://fa.wikipedia.org/wiki/ارگ_کریم‌خان) |

Inscriptions: none recorded yet. The star-shaped plaque over the inner gate carries a text that no photo found so far shows clearly.

## Site map
`src/scenes/arg-karim-khan/sitemap.js`. Origin (scene 0, 0, 0) 29.617603 N, 52.544710 E; `north` 309.74 (the scene's -z axis, nominal west).
Fitted to the centres of the four towers of OpenStreetMap way 68810561: residuals 1.8, 3.3, 3.5 and 2.0 m, because the real outline is a
slight trapezoid (tower to tower 122.4–125.8 × 93.3–97.7 m) and the scene's a rectangle (121.6 × 90.4 m). Streets in the scene (north, west)
fall within a few metres of the mapped ones. The altitude, 1490 m, is approximate.

## Towers inside and roof stairs
Read from the conservation study's Figure 4 (3.17 px/m) and checked on the 1:500 plan; offsets run from the tower's centre toward the court.

| Fact | Value | Source |
|---|---|---|
| Round room in each tower | 4.9-5.2 m across (north-west 5.1, south-west 4.9, south-east 4.9, north-east 5.1) | Figure 4; the 1:500 plan agrees |
| Corner of the hall or court beside it | north-west 2.6 m (north-south) and 4.2 m (east-west); south-west 3.0 and 4.2; south-east 2.8 and 2.65; north-east 1.9 and 5.7 | Figure 4. The model uses 2.7 and 3.35 in the south-west, to leave a walk round the basin |
| Ways in | about 1.0-1.4 m wide, slanting: north-west through a closet of 1.8 x 3.5 m, south-west from the service court, south-east through the hall's corner; none drawn in the north-east | Figure 4; the 1:500 plan shows only the north-west one |
| Storeys | three, joined by winding stairs, with a guards' room and an arms room on each | Persian Wikipedia, a paragraph without a citation. The plans show one round room, so one room is built |
| Storey heights | 4.0 m (floors at 1.1, 5.1, 9.1, top at 13.1 m) | inferred: the tower's height shared out |
| Roof stairs | one on each side of every shahneshin, two flights, 4.9 x 2.1 m, from 3.15 to 8.05 m off the axis | Figure 4 |
| Risers | 28 of 27.7 cm (roof stairs), 15-19 of 26-27 cm (towers) | inferred from the heights |

## Outer parapet and tower spouts
Measured on Commons photos against the 4 m step of the openings (Arg-e_karim_khan.jpg: 261 px) and the merlons' step on the towers (0.69 m).

| Fact | Value | Source |
|---|---|---|
| Square holes between two pointed openings | three, 1.0 m apart, about 0.13 m | commons File:Arg-e_karim_khan.jpg, File:161-Shiraz_(16286834492).jpg, File:Arg-e_Karimkhan_04.JPG |
| Support under each opening | 0.43 m wide, 0.22 m high, tapering, top 0.25 m under the sill | the same three |
| Spouts on each tower | two, one beside each adjoining wall, 2.0 m under the openings' sills (about 11.1 m up), about 0.9 m long | Commons photos of the south-east tower from the south-east (both seen), File:Arg-e_Karim_Khan_(Shiraz,_Iran)_(28615252815).jpg (height). The other towers show one in each photo; two are assumed |

## Orange trees and court paving
| Fact | Value | Source |
|---|---|---|
| Orange trees | crowns 3-4 m across, bottom about 1.6-2 m up (a standing man's head), 4-5 m high; two to four stems from a fork below 1 m | photos along the channel and before the west talar, against the people in them (inventory r0140, r0102, r0124) |
| Flags of the forecourts | courses along the wing, 0.6-1.15 m deep, flags 0.75-1.6 m long, joints 1-4 cm with grass | photos of the wing fronts, against the 2.9 m door bay (inventory r0103, r0132) and from the gate (r0149) |
| Walks beside the channel | two courses of long flags | r0140 |

## The square
| Fact | Value | Source |
|---|---|---|
| Slabs | 1.2 m, whole or halved to 0.6 m, dark and light by turns; stone bands about 0.2 m wide every two courses, along the wall | Commons photos File:Karim_Khan_Citadel_Shiraz_(2).jpg and the cropped view "ارگ کریم خان در شیراز 02"; slab length against a bin's 0.5 m plinth |
| Diagonal field off the leaning tower | smaller square slabs, about 0.7 m | the same cropped view, foreground |
| Approach to the gate | slab walk 3.4 m wide (the portal's width) between stone borders, pebble fields to about 5.5 m on each side; the model stops at the beds, 4.3 m | "1399010915315834720008004" on Commons, against the 3.36 m portal |
| Pebble strip along the east and south walls | about 1 m wide | File:Arg_of_Karim_Khan_01.jpg; south side from the view from the outer corner |
| Lanterns | about 3.7 m high, two lanterns 0.76 m apart, every 12 m or so | commons-051 (twice the height of the people near it), commons-003 |
| Stone seats | blocks about 0.5 x 0.5 x 0.45 m, in pairs, beside the kerbs | commons-049, commons-017 (beside the bin) |
| People in view | 5 to 15 on the east side of the square by day | commons-051, commons-071, commons-020, commons-021 |

## The town around
| Fact | Value | Source |
|---|---|---|
| Boulevard on the south side | in a tunnel (`tunnel=yes`, `layer=-1`) from the roundabout, about 390 m south-east | OpenStreetMap ways 28367058, 28367075 |
| Camera of photo 020 | x 4, z 78, eye 1.7 m, looking 24.6° from +x (north) toward -z (west), focal length 1453 px at 1800 px width | solved from the north-east tower's edge and height |
| North row, by that camera | shops 5.8 m; awning from 4.0 m to 5.5 m; brown brick block 14.9 m, its left edge at z 72 (OpenStreetMap: 69) | photo 020 |
| North street, by the drone photo | road 12.6 m between kerbs, three lanes; a row of parked cars at the far kerb, about 24 from tower to tower; trees on both pavements; ten beds along the wall | `refs/drone-soraya.jpg`, 10.4 px/m after enlarging, the towers' centres as marks |
| Round island | about 41 m across; hedge edge, ring walk, lawns, basin about 16 m | OpenStreetMap way 464941173; proportions from `refs/commons-roundabout-night.jpg` |
| Municipality | two storeys on a dark plinth, bowed entrance in the inner corner; height 9.6 m is judged from its doors | `refs/commons-municipality.jpg`; OpenStreetMap way 449163609 |
| Justice building | three storeys, four-column porch, two forward end wings; height 11.6 m is judged from the people | `refs/commons-justice.jpg`; OpenStreetMap way 464899235 |
