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
| Terrace bays | 11 cross walls, ~26 m apart (plan 24.5–27.7 m); first wall ~20 m inside the gate | r46 |
| Lower big pool | water ~18 × 12 m in the first bay (z 20–47 m from the gate), with its surround ~31 × 22 m | r46 |
| Upper pool | water ~19 × 13 m before the pavilion | r46 |
| Central channel | ~3 m of water between stone rims; ~5 m with rims; flower strips either side | r46 |
| Pavilion (upper, residence) | ~53 m wide with its wings, ~10 m deep; central block ~10.7 m wide × ~10 m high (people on its terrace as scale) | r46; r35 |
| Pavilion face | central 2-storey block: upper floor a large arched orsi window flanked by two small arched balconies; ground floor a large arched wooden door flanked by small arches; one-storey wings with 3-door alcove arches each, balustraded roofs, half-dome rooftop kiosks at their ends; white lime plaster | r35, r36, r37, r39 |
| Terrace walls | ~1.4–1.7 m high, river cobbles in pale mortar with a stone coping; cascade lip ~3–4 m wide; stairs both sides (~6 steps) | r01 (scaled by the cascade width), r02, r20 |
| Fountains | a row of 5 tall jets across the lower big pool (~5 m); one small jet in each basin at the foot of a cascade; 5 jets in the upper pool up to 8 m | r02, r15, r26; https://www.itto.org/iran/attraction/shazdeh-mahan-garden-kerman |
| Classic view camera | from the gate's raised garden porch, ~3.5 m over the forecourt, hfov ~46° (central block 50 px of 1200 in r01) | r01 |
| Trees along the axis | oriental planes and elms (broad, light green), Eldar pines and Italian cypresses (dark), 25–30 m tall; a tall dead bare tree behind the pavilion | r01, r02, r35 |

## Site map
The map is `src/scenes/shazdeh-garden/sitemap.js` (format: `src/lib/sitemap/README.md`). Fit of the scene to the earth:

| Item | Value | Source |
|---|---|---|
| Axis bearing | 214.97° (gate → pavilion), 0.97° more than the 214° read from the tiles | OpenStreetMap way 430107236 (the channel's ends) |
| Scene frame | `north` 214.97°, origin 30.0252044 N, 57.2831394 E (the gate's garden face on the axis), alt 2007 m, scale 1 | the axis above; the origin set so the middle of the big pool and the pavilion's face falls on the scene's |
| Fit residuals | the big pool's centre 5 m further up the axis in OSM (−34 against −29 m), the pavilion's face 5 m nearer (−321 against −326 m); across the axis < 1 m | the same fit |
| OSM steps in the terrace walls | at about −54, −81, −108, −141, −166, −191, −216, −240, −265, −290 m along the axis (OSM frame) | OpenStreetMap highway=steps ways 479870964–479870981 |

The OSM walls are spaced 25–32 m, the scene's every 25.5 m (from the site plan, r46): a check for the next pass.
