# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none recorded.

| Fact | Value | Source |
|---|---|---|
| Location | 30.0016 N, 57.2836 E | `src/places.js` |
| Period | Qajar; from about 1880 (approx.) | `src/places.js` |
| Construction | first ordered by Mohammad Hasan Khan Sardar Iravani; buildings by Abdolhamid Mirza Naser al-Dowleh, AH 1298–1309; left half-finished at his death | https://fa.wikipedia.org/wiki/باغ_شازده |
| Size | 407 m long, 122 m wide (the brief: "about 400 × 120 m") | https://fa.wikipedia.org/wiki/باغ_شازده ; brief 2026-12-20 |
| Area | 5.5 ha (fa Wikipedia also gives ~3.5 ha in another section) | https://en.wikipedia.org/wiki/Shazdeh_Garden ; https://fa.wikipedia.org/wiki/باغ_شازده |
| Layout | walled rectangle; gate (two levels) at the lower end, two-storey pavilion at the upper end, pools and fountains between | https://en.wikipedia.org/wiki/Shazdeh_Garden ; https://fa.wikipedia.org/wiki/باغ_شازده |
| Water | the small Tigran river | https://fa.wikipedia.org/wiki/باغ_شازده |
| Distance from Mahan | 6 km (en Wikipedia, brief) or ~2 km (fa Wikipedia) | https://en.wikipedia.org/wiki/Shazdeh_Garden ; https://fa.wikipedia.org/wiki/باغ_شازده |
| National listing | 14 Aban 1353 (1974) | https://fa.wikipedia.org/wiki/باغ_شازده |
| World Heritage | part of "The Persian Garden", inscribed 2011 (35th session), ref. 1372 | https://en.wikipedia.org/wiki/Shazdeh_Garden ; https://whc.unesco.org/en/list/1372 |
| True position (satellite, look-only) | gate ~30.0253 N 57.2831 E; pavilion ~30.0229 N 57.2812 E (`src/places.js` 30.0016/57.2836 lies ~2.5 km S, in the hills) | Esri World Imagery tiles z14/z17, read 2026-12-22 |
| Axis bearing, gate → pavilion | ~214° (rises to the SW, toward the Jupar range) | satellite tiles z17 |
| Gate → pavilion distance | ~330 m (satellite); ~345 m to the pavilion front on the site plan | satellite; r46 |
| Rise gate → pavilion | ~15 m (2007 m → 2022 m) | SRTM via Terrarium tiles z12 (~38 m cells) |
| Skyline from the gate | the Jupar crest 7–8° above the eye, 12–16 km away, up to ~4200 m (≈2100 m over the garden) | same DEM |
| Inner width | 121 m (plan scaled to 122 m) | r46, Wikipedia |
| Terrace bays | 11 cross walls; see "Plan" below (the first pass had 12 walls evenly 25.5 m apart: wrong) | r46, OSM |
| Lower big pool | water ~18 × 12 m in the first bay (z 20–47 m from the gate), with its surround ~31 × 22 m | r46 |
| Upper pool | water ~19 × 13 m before the pavilion | r46 |
| Central channel | ~3 m of water between stone rims; ~5 m with rims; flower strips either side | r46 |
| Pavilion (upper, residence) | ~53 m wide with its wings, ~10 m deep; central block ~10.7 m wide × ~10 m high (people on its terrace as scale) | r46; r35 |
| Pavilion face | central 2-storey block: upper floor a large arched orsi window flanked by two small arched balconies; ground floor a large arched wooden door flanked by small arches; one-storey wings with 3-door alcove arches each, balustraded roofs, half-dome rooftop kiosks at their ends; white lime plaster | r35, r36, r37, r39 |
| Terrace walls | ~1.4–1.7 m high, river cobbles in pale mortar with a stone coping; cascade lip ~3–4 m wide; stairs both sides (~6 steps) | r01 (scaled by the cascade width), r02, r20 |
| Fountains | a row of 5 tall jets across the lower big pool (~5 m); one small jet in each basin at the foot of a cascade; 5 jets in the upper pool up to 8 m | r02, r15, r26; https://www.itto.org/iran/attraction/shazdeh-mahan-garden-kerman |
| Classic view camera | 4.0 m over the forecourt, 23 m from the first wall, looking 4° up, hfov ~43.8° (solved, see "Plan") | r01 |
| Trees along the axis | oriental planes and elms (broad, light green), Eldar pines and Italian cypresses (dark), 25–30 m tall; a tall dead bare tree behind the pavilion | r01, r02, r35 |

## Plan
Read off the survey drawing (r46) at 0.2465 m per pixel of a 2x enlargement (the scale from the OSM steps, 211 m between
the walls at −54 and −265, and from the inner width of 122 m; both give the same). Grades: B = scaled plan or map,
C = photo. Distances along the axis from the scene's origin, metres.

| Item | Value | Grade, source |
|---|---|---|
| Cross walls | −27, −54, −81, −108, −141, −166, −191, −216, −240, −265, −288 (11 walls) | B: r46; OSM steps at −54, −81, −108, −141, −166, −191, −216, −240, −265, −290 |
| Wall height | 1.36 m (cascade 3.9 m wide = 2.8 × the wall's height in r01; 11 × 1.36 = 15 m, the measured rise) | C: r01; DEM |
| Channel | water 3.9 m wide, 4.7 m with its rims, full width from wall to wall (no separate basins) | B/C: r46, r01, r54 |
| Flower beds | two long beds per terrace, ~4.0 to 6.2 m from the axis | B/C: r46 (3.0–6.9), r28 |
| Steps | 6.5 to 9.2 m from the axis, 8 risers of brick on edge, cut back into the upper terrace | B/C: r46, r04, r14 |
| Ramps | outside the steps, 5.5 m long, climbing to the next terrace | B/C: r46 (the spur walls), r04, r55 |
| Side walls | 11 m from the axis (17.8 m at the two pool terraces), ~0.8 m over the walk, hedge on top | B/C: r46 (10.4; 18), r04, r28 |
| Big pool | inner basin 17.5 × 12.1 m, its rim raised; shallow sheet round it 26 × 20 m | B: r46; r01, r09 |
| Upper pool | 18.4 × 13.6 m | B: r46 |
| Low wall behind the upper pool | at −315, ~0.75 m | B/C: r46, r35, r41 |
| Pavilion | porch face at −321, 53.2 m wide, wings ~10 m deep; central block 11.5 m wide, 9.1 m over the main floor (9.6 at its raised middle), main floor 1.8 m over the court, wings 4.25 m | B/C: r46 elevations, r35 |
| Gatehouse | garden face at +2.7, 21.6 m wide, ~16 m deep, two storeys; front walls to 61 m either side | B: r46 |
| Camera | r01: 18.5 m across at the first wall, 257 m across at the pavilion (11.5 m central block = 50 of 1200 px) → 4 m before the origin, 4.0 m high, 43.8° across | C: r01 |

## Planting
| Fact | Value | Source |
|---|---|---|
| Axis rows | old oriental planes with dark cypresses among them, crowns down almost to the hedges, tops ~29 m over the ground (r01, at the pavilion's end) | r01, r09, r14, r22 |
| Groves | low fruit trees in lines, some elms, cypresses and poplars, open ground between | r43, r44, r45, r48 |
| Behind the pavilion | planes in rows inside a curved wall; cypresses beside the wings; one tall dead tree behind the middle | r35, r40, r45, r46 |
| Pots | terracotta, many sizes, a few black plastic; ~every 0.6 m on the big pool's rim, along the forecourt's channel | r04, r12, r14, r54 |

## Night
| Fact | Value | Source |
|---|---|---|
| Side walls | small warm lamps every ~3 m along both walls, washing the walks | r27, r28 |
| Cascades | lit warm from their feet | r25, r28, r34 |
| Trees | a few near the axis floodlit from below, green-white, some amber; the rest dark | r25, r26, r31 |
| Pavilion | the arches lit yellow inside, the plaster between them nearly unlit but for small uplights | r42 |

## Rooms
| Fact | Value | Source |
|---|---|---|
| Pavilion, main floor | a hall through the central block, front to back, with small rooms either side; in each wing a long room behind the alcove, a middle room at the doorway, a corner room behind the three-arched loggia | r46 (plans, ~0.13 m per pixel: grade B/C); r36, r37, r40 |
| Pavilion, upper floor | one cross-shaped hall behind the orsi, side niches as balconies | r46 |
| Lower hall | white plaster with a coved ceiling, square fired-clay floor tiles, the great wooden door with a small coloured fan, red carved sofas, carpets, wall lamps with glass chimneys | r58 |
| Upper hall | the orsi: a fan of coloured glass (red heart, blue ring, floral wedges, a beaded border) over three sashes of clear panes in a border of blue and yellow squares; floor cushions along the walls | r57, r60 |
| Inner stair | where it really stands is not known: placed in the right-hand side room | grade D, to be checked |
| Furniture in the wings' rooms | after the restored rooms' photos, not placed room by room | r59, r61, r63; grade D |

## Gatehouse
| Fact | Value | Source |
|---|---|---|
| Size | 21.7 m wide, garden bays' faces at +2.7, outer front at +18.7; lower storey 4.95 m, eave ~10.5 m, raised middle ~11.4 m | r46 (plan, B); r75, r76 (heights as ratios to the width, C) |
| Outer front | the portal 2.1 m wide between twin columns on pedestals; blind arches 3.3 m wide 5.75 m from the axis, niches 1.15 m wide at 9.15 m; above, an arcade 3.0 / 1.15 / 3.05 / 1.5 m on white columns, round holes over the small arches | r68, r76, r84 |
| Garden side | two three-sided bays 5.5 m from the axis, the door's wall drawn back between them; white niches, tile chains on the corners, turquoise panels over the niches; open arcades above | r46, r65, r69, r75, r77, r78, r85 |
| Inside | the passage through a square vestibule under a low plaster dome of folded kites closing to a whorl; pointed arches to both sides | r46, r62, r79 |
| Upper floor | verandas on every side of two rooms with an open middle hall | r46, r76 |
| Stair | where it really stands is not known: placed in the left-hand front room | grade D, to be checked |
| Front buildings | one storey, mud-plastered outside, low domes in the roofs, a round tower at each corner, brick arcades to the garden | r46, r48, r72, r75, r77 |
| Court | 25.4 m wide between latticed brick walls; platform, oval pool ~11.6 × 7.8 m in its square, steps, a walk with two beds to +64 | r46, r48, r86 |

### Inscription
| Where | Text | Source |
|---|---|---|
| Lunette over the gate's door | «باغ شاهزاده» and under it «ثبت تاریخی ۹۶۶» | read on r71, r74, r80 (photographs of the lunette). A third, smaller line over the name is not legible in them and is left out |

## Site map
The map is `src/scenes/shazdeh-garden/sitemap.js` (format: `src/lib/sitemap/README.md`). Fit of the scene to the earth:

| Item | Value | Source |
|---|---|---|
| Axis bearing | 214.97° (gate → pavilion), 0.97° more than the 214° read from the tiles | OpenStreetMap way 430107236 (the channel's ends) |
| Scene frame | `north` 214.97°, origin 30.0252044 N, 57.2831394 E (the gate's garden face on the axis), alt 2007 m, scale 1 | the axis above; the origin set so the middle of the big pool and the pavilion's face falls on the scene's |
| Fit residuals | the walls and the pavilion's face within 2 m; the big pool's centre 5 m nearer the gate in OSM (−34) than on the survey drawing (−39, followed here); across the axis < 1 m | the same fit |
| OSM steps in the terrace walls | at about −54, −81, −108, −141, −166, −191, −216, −240, −265, −290 m along the axis (OSM frame) | OpenStreetMap highway=steps ways 479870964–479870981 |

The scene's walls now stand where OSM's steps do (second pass, 22 Dec 2026).
