# «بیشاپور» — Bishapur

- **Persian / English:** «بیشاپور» / Bishapur (city and county «کازرون» / Kazerun, province «فارس» / Fars; as in `src/places.js`)
- **Province / country:** Fars, Iran
- **Scene:** `src/scenes/bishapur.js`, parts in `src/scenes/bishapur/`
- **Live:** https://orapom.github.io/iran-scenes/bishapur/
- **State:** built, refined part by part: landscape, columns, city and the Temple of Anahita done (5 passes each), the
  palace quarter at pass 5, Tang-e Chogan at pass 4 (reliefs I to V carved, pass 1 each; VI still blank). The `complete` era covers the whole walled city (columns and city at pass 1); the ruins round the columns follow the measured plan (pass 2); the fortress over the gorge stands in both states, after the survey of 1962.

**One world, two addresses (23 Dec 2026):** /bishapur/ and /shapur-cave/ are the same world; the cave's own files and notes are in `places/shapur-cave/`.

## What it is
The ruined Sasanian city of Bishapur, about 15 km west of Kazerun, at the mouth of the Tang-e Chogan gorge on the
Shapur river. It was founded by the Sasanian king Shapur I in the 3rd century AD (about 266) after his victories over
Rome, laid out on a grid of streets, and is part of the UNESCO World Heritage property "Sassanid Archaeological
Landscape of Fars Region". The scene shows the two votive columns at the crossing of the main streets, the excavated
rubble rooms round them, the palace quarter with the Temple of Anahita half a kilometre away, and the gorge between
its two folded limestone mountains.

بیشاپور شهر ویران‌شدهٔ دورهٔ ساسانی در حدود ۱۵ کیلومتری غرب کازرون است، در دهانهٔ تنگ چوگان و کنار رود شاپور.
این شهر را شاپور یکم ساسانی در سدهٔ ۳ میلادی (حدود سال ۲۶۶) پس از پیروزی‌هایش بر روم بنیاد نهاد و با خیابان‌های
شطرنجی ساخت؛ بیشاپور بخشی از پروندهٔ جهانی «منظر باستان‌شناختی ساسانی منطقهٔ فارس» در یونسکو است. صحنه دو ستون
یادمانی سر چهارراه خیابان‌های اصلی، اتاق‌های لاشه‌سنگی کاوش‌شده پیرامون آن‌ها، بخش کاخ‌ها با معبد آناهیتا در نیم
کیلومتری، و تنگه میان دو کوه آهکی چین‌خورده را نشان می‌دهد.

**The Islamic period** has no state of its own: a study of 23 Dec 2026 ([ISLAMIC-ERA.md](ISLAMIC-ERA.md)) found good plans of four buildings and an eyewitness of about AD 985, but almost every house in the opening view would
have been our invention (دورهٔ اسلامی حالت جداگانه ندارد: نقشهٔ چهار بنا و گزارش یک شاهد از حدود ۳۷۵ هجری را داریم، ولی تقریباً همهٔ خانه‌های نمای آغازین حدس ما می‌بود).

## The viewpoint and why
The camera stands on the slope of the spoil heap 20 m west of the two columns (bearing 277° from them), eye 5.4 m over the
columns' paving, looking ENE (heading 81°, pitch +0.9°, horizontal field of view 63°). This is the view most photos share; it
was fitted on reference photo `b010` (see SOURCES.md) by laying the elevation data's skyline over it, so the gorge's V,
the SE mountain's prow and both ridges line up. The columns sit right of centre, the palace quarter ~500 m out (Temple
of Anahita, cruciform hall, the mosaic court's shed roof, north rampart), and Tang-e Chogan left of centre. The camera
was moved from 15 to 20 m once the columns were measured at ~8.6 m, so they do not fill the frame. On a phone
(portrait) the view turns to heading 92° and rises slightly, so the columns, the prow and the sun stay in frame.

## How it is built
| Part | File(s) | How |
|---|---|---|
| the two addresses | `src/scenes/bishapur.js`, `src/scenes/shapur-cave.js` | thin: each names its own side and how to fetch the other |
| what joins them | `src/scenes/bishapur/world/`: `world.js` (fetching, the one sun, light and haze by place, explore mode's floors), `frame.js` (the cave's place), `seam.js`, `valley.js` (one ground), `road.js` (road, bridge, river), `bounds.js`, `rough-floor.js`, `veil.js`, `sitemap.js` (one map) | both states; NOTES.md, "One world with Shapur Cave" |
| the valley between gorge and cave | `src/scenes/bishapur/valley/`: `plan-data.js` and `plan.js` (what stands where, read off the satellite picture), `ground-cover.js` (earth, limestone, fields, river gravel in the shader), `cliffs.js` (the escarpment), `orchard.js`, `scrub.js`, `scree.js`, `houses.js`, `lamps.js`, `stair-head.js` (paved landings), `mouth-shade.js`, `stand.js` (near trees and far pictures), `index.js` | today and 270; what is small is set out round the visitor only; from the cave's address it is fetched first. NOTES.md, "The valley floor" |
| the city's side: parts, light wanted, camera | `src/scenes/bishapur/side.js` | builds the parts in order, one shadow-casting sun drawn once (4096 map round the columns), fog, day/night colour blend, wind and the phone turn; `?debug=1` exposes `window.__bsp` (build timings, triangle count) |
| site frame and ground height | `src/scenes/bishapur/site.js`, `dem.js` | origin between the columns, metres; `groundY()` from a 60 m elevation grid (171 × 171, bilinear), the NE mountain reshaped (gorge end lifted 46 m), tilted rock beds, the city field, ruin mounds, the river cut, the temple pit |
| the two mountains by the gorge | `src/scenes/bishapur/mountains/`: `dem-fine.js` (heights every 24 m, made by `make-dem.py`), `relief.js` (beds, ravines, gullies, shrubs as one relief), `look.js` (their colours) | both states; NOTES.md, "Mountains" |
| the plain's plants and stones | `src/scenes/bishapur/plain/`: `gate.js` (loads them after the opening view), `where.js` (where they may grow), `shrubs.js`, `meadow.js` | bushes in both states, meadow today only |
| excavations | `src/scenes/bishapur/dig.js` | the measured plan's floors dug ~3 m below the field, each at its own level; the spoil heap; drawn in a ground patch of its own at 0.5 m |
| ruins round the columns (today) | `src/scenes/bishapur/rooms/`: `plan.js` (the plan of 1998), `index.js`, `walls.js`, `rubble-tex.js`, `arch.js`, `vault.js`, `bath.js`, `oven.js`, `steps.js`, `turf.js`, `assemble.js` | 110 walls as broken masses in two kinds of masonry (laid face, bare core), heaps of fallen stone, grass and grit on the trodden court; the vaulted room, the bath with niches and its floor on piers, ten ovens, the stepped lane |
| terrain, river, plants | `src/scenes/bishapur/landscape.js` | nested terrain rings (1.5 m near grid, two 5 m crag grids, 10 m mid ring, 40 m far ring) with one terrain shader (field, paths, buff limestone beds, ledges, gullies, shrub dots); river ribbon; instanced grass, weeds, flowers, stones, konar, almond, plane, willow, tamarisk and orchard trees |
| textures | `src/scenes/bishapur/tex.js`, `city-tex.js` | limestone, ground, noise and leaf textures, and the rubble-masonry texture, all drawn in code |
| stone material | `src/scenes/bishapur/mats.js` | triplanar stone material with a warm ground-bounce term |
| votive columns | `src/scenes/bishapur/columns.js` | platform, stepped bases of separate weathered blocks, six displaced lathe drums per shaft, broken chunks, grass at the foot |
| the writing on the NE column and on relief V | `src/scenes/bishapur/letters/` (`strokes.js` cuts strokes into any stone; `shapur-text.js`, `narseh-text.js`: place and stone; `column-strokes.js`, `narseh-strokes.js`: the strokes) | Apasay's text of AD 266 in Middle Persian and Parthian after the first edition and the photo, Narseh's text after a photo; no font |
| the king's statue (complete, conjectural) | `src/scenes/bishapur/statue.js`, made by `sculta/gen-statue.mjs` | Shapur I on the central pedestal, after his cave statue; nothing of the original was found |
| platform stone | `src/scenes/bishapur/ashlar-material.js` | crust, pits and streaks of the steps' blocks, drawn per pixel |
| carved stone | `src/scenes/bishapur/sculta/` (`gen-cols.mjs`, `cols.sculta`, `gen-whole.mjs`, `whole.sculta` and `whole-mesh.js` (capital and base undamaged), `gen-temple.mjs`, `temple.sculta`, `convert.mjs`, `load.js`, `mesh.js`, `temple-mesh.js`) | capitals, attic bases, the temple's door frames and bull capital modelled with a headless CSG modeller, baked AO, packed into JS modules |
| city ruins | `src/scenes/bishapur/city.js` | the far ruin field's low lines on the 35°-turned street grid; the north rampart with half-round towers |
| people, animals, well (complete, assumed) | `src/scenes/bishapur/city/townsfolk.js`, `donkey.js`, `camel.js`, `animal.js` (what they share), `well.js`; the animals made by `sculta/gen-animals.mjs` with `sculta/field.mjs` | the shared people library with a palette of the time; animals sculpted as distance fields, two levels of detail |
| the river along the city | `src/scenes/bishapur/bank/`: `course.js` (river, bank and tracks as traced, the land's shape and colours), `gate.js` (loads it when a visitor comes near; the ground on foot), `ground.js` (2 m sheet), `face.js` (the cut bank), `plants.js`, `shrub-places.js` | both states; sources in NOTES.md, "The river and the city's edge" |
| the city, both states | `src/scenes/bishapur/outline.js` (wall, streets, gates, ditch) and `city/`: `complete.js` (puts it together, near and far), `plan.js` (blocks, plots, the open square), `geo.js` (walls with openings), `house.js`, `garden.js`, `vaulted-row.js`, `vessels.js`, `street-goods.js`, `lamplight.js`, `oil-lamp.js`, `contact-shade.js`, `trees.js`, `palm.js`, `gate.js`, `plaster-material.js`; `wall.js` (the N rampart in both states, the whole wall when complete) | complete: every block of the street grid, rooms within 70 m, walkable |
| Temple of Anahita | `src/scenes/bishapur/temple.js` and one file per part in `temple/`: `plan.js` (measures, both states), `geom.js` (block layer), `court-walls.js`, `corridor.js` (vaulted ring), `outer-walls.js`, `wall-tops.js`, `floor.js` (and the complete state's pool), `stair.js`, `carved.js` (sculta door frames, capitals, stumps), `outside.js`, `plants.js`, `stone.js` (the limestone), `basin.js` (270) | the sunken court laid course by course, the SW gable (broken today, whole in the complete state), four doors into the vaulted corridor ring, the stair, wall tops, paths and plants; walkable |
| palace quarter | `src/scenes/bishapur/palace.js` and `palace/`: `plan.js` (the published plan, heights of both states), `masonry.js` and `part.js` (plan to walls), `hall.js`, `ambulatory.js`, `north-rooms.js`, `mosaic-iwan.js`, `mosaic-floor.js` and `iwan-stucco.js` (270: floor, stucco), `mosaic-court.js`, `west-rooms.js`, `se-wing.js`, `floors.js`, `upper-stair.js`, `valerian.js`, `museum.js`, `dome.js`, `stucco.js` (complete only), `shelters.js`, `props.js`, `plants.js`, `visitors.js` (today only), `stones.js`, `stone-shapes.js` and `face-stone-material.js` (face stones), `materials.js`, `floor-material.js`, `coat-material.js` (old plaster), `gravel.js`, `scatter.js`, `turf.js` (green ground round the palace), `banks.js` (grassed bank and mounds), `scrub.js` (bushes), `heaps.js` (fallen rubble, spoil), `paths.js` (trodden paths), `moonlight.js` (colours by night), `shade.js` (how much sky each spot sees) | walls cut from plan rectangles with doors, niches and vaults; from afar textured cores, within ~100 m laid stone by stone in 13 m patches; walkable throughout |
| Tang-e Chogan, both states | `src/scenes/bishapur/gorge/`: `plan.js` (places, sizes, the land), `look.js` (ground colours), `gate.js` (loads it when near; explore mode's ground), `index.js`, `ground.js`, `cliff.js`, `crag.js` (the river face of the fortress's hill), `cliff-material.js`, `face-map.js` (the N mountain's beds, clefts and hollows as one relief, drawn by the graphics card and read back), `rock-form.js` (noise and broken pieces), `dome.js` (N mountain's face), `scarp.js` (S mountain's wall, always drawn), `scree-cover.js` (blocks and bushes under it), `rock-tex.js` (cracks and facets), `boulders.js`, `broadleaf.js`, `panel.js`, `relief-1.js` to `relief-6.js`, `water.js`, `roads.js`, `furniture.js`, `plants.js`, `willow.js`, `sprig-tex.js` (twigs with leaves), `impostor.js` (far trees: pictures of the near ones), `gravel-tex.js`, `visitors.js` | cliffs as one sheet of rock a bank with openings for the six panels; II and III are carved, see below |
| relief I, both states | `src/scenes/bishapur/gorge/relief-1.js` (the carved panel), `gorge/relief-1-rock.js` (brow, pier, edge, ledge), `reliefs/drawn/` (the drawing: `relief_1.py` figures, `relief_1_today.py` damage, rock and colours; `build.py` bakes and packs them with `src/lib/relief/bake/`; `relief-1-*.js`, `bedrock.js`: the result), `reliefs/drawn-stone.js` (its light) | drawn line by line after photos laid flat; the lost upper half of 270 after relief V; NOTES.md, "Relief I" |
| relief IV, today; the uncut rock in 270 | `src/scenes/bishapur/gorge/relief-4.js` (the carved panel; `uncut()` for 270), `gorge/relief-4-rock.js` (brow, boulders, pier, nose, ledge and slab; the bare face), `gorge/rock-sheet.js` (sheets of the bedded limestone), `reliefs/drawn/` (`relief_4.py` figures, `relief_4_today.py` channel, breaks, colours, `sheet.py`, `stone.py` broken rock, limestone and honeycomb, `build_4.py`, `limestone.js`; `relief-4-*.js`: the result) | drawn line by line after thirteen photos bent onto one another; whole, as it was cut after 274, only in the part viewer (`gorge/relief-4-cut.js`); NOTES.md, "Relief IV" |
| relief V, today; the uncut rock in 270 | `src/scenes/bishapur/gorge/relief-5.js` (the carved panel with Narseh's text; `uncut()` for 270), `gorge/relief-5-rock.js` (brow, pier, bed, right side, foot; the bare face; tufts), `gorge/relief-5-cut.js` (as it was cut, part viewer only), `gorge/rock-sheet.js` (`skin`: sheets with the shared rock's fine tile), `reliefs/drawn/` (`relief_5.py` figures, `relief_5_today.py` breaks and colours, `mass.py` round bodies, `build_5.py` bakes) | drawn line by line after ten photos bent onto one another; NOTES.md, "Relief V" |
| relief II, both states | `src/scenes/bishapur/gorge/relief-2.js` (the carved panel), `gorge/relief-2-rock.js` (brow, cheek, shelf and ground), `reliefs/relief-mesh.js` (face from its height picture, near and far), `reliefs/relief-material.js` (stone), `reliefs/relief-2-today.js` and `-complete.js` (made by `reliefs/sculpt/build.py` and `pack.py`; figures in `kit.py`, `men.py`, `relief2.py`, `sides2.py`, damage in `damage.py`) | 31 people, a winged child and 13 horses modelled in metres after photos flattened onto the panel; a 5 mm height picture gives form, slopes and shade; sources in NOTES.md, "Relief II" |
| relief III, both states | `src/scenes/bishapur/gorge/relief-3.js` (the carved hollow), `gorge/relief-3-rock.js` (brow, cheeks, shelf), `reliefs/relief-3-today.js` and `-complete.js` (made by `reliefs/sculpt/build3.py` and `pack.py`; figures in `small.py`, `left3.py`, `right3.py`, `king3.py`, damage in `damage3.py`); face and stone as relief II | five rows on the hollow's measured curve: 73 riders and some 44 people, elephant, lions, chariot; sources in NOTES.md, "Relief III" |
| fortress Qal'eh Dokhtar, both states | `src/scenes/bishapur/fortress/`: `plan.js` (walls, towers, terraces, rooms and shrubs as surveyed; the hill's steps, cut and ledges), `survey.js` (the hill's relief after the survey's contours), `masonry.js` (walls and towers as masses, whole or worn), `stone-tex.js` (their stone), `solid.js` (what is in a walker's way), `index.js` (near model with rubble, slits, vault mouths; far model) | near model made and shown with the gorge, a coarse one of ~12 000 triangles from afar; sources in NOTES.md, "The fortress" |
| the palace's neighbours | `src/scenes/bishapur/neighbours/`: `plan.js` (outlines, heights, places), `stonework.js` (rubble laid stone by stone, near and far), `masses.js` (walls, piers and tower in it; unseen boxes for walking), `madrasa.js`, `madrasa-floor.js`, `column-base.js`, `info-board.js`, `block-building.js`, `postern.js`, `laid-block.js`, `gate.js` (loads them when near), `index.js` | today: madrasa, eight piers, arched postern, 56 dressed blocks; 270: postern and piers whole, by `city/complete.js` |
| the bridges, the lone tower, the E gate's mound | `src/scenes/bishapur/bridges/`: `plan.js` (places, sizes, the ground heaped about them, what carries and stops a walker), `gate.js` (loads each when near), `index.js`, `masonry.js` (stones on any slope, arch rings, vaults, paving), `gabri-ruin.js` (today), `rubble-bridge.js` (270, both bridges), `road-bridge.js` (today's steel bridge and the Kazerun road), `mouth-bank.js` (reeds, stones, willows at the gorge's mouth), `east.js` | both states; which part is known and which assumed: NOTES.md, "The bridges" |
| the W of the town: mosque, bath, four arches | `src/scenes/bishapur/west/`: `plan.js` (every number, the ground, what stops a walker), `gate.js` (loads each when near), `index.js`, `ground.js`, `mosque-walls.js` (shared wall library, mihrab, rooms), `mosque-piers.js` (piers, drums), `bath.js`, `fire-temple.js` (both states), `grass.js`, `masonry.js` | mosque and bath today only (Islamic period), four arches in both states; NOTES.md, "The mosque, the bath and the four arches" |
| site map | `src/scenes/bishapur/sitemap.js` | the whole walled city on two floors, built parts open on a click |

## Day and night
Day: a spring-morning sun (bearing ~102°, ~17.5° up) over the SE mountain, side- and back-lighting the columns.
Night: the moon at the same spot with cold light from the same side, no floodlights on the ruins, and ~110 warm village
lights (along the road E and SE, N of the river, at the museum). No reference photo of the ruins at night was found
(the nearest is one at dusk), so the night is not from photos.

## Eras
`today` and `complete` (`?era=complete`, ~270, the reign of Shapur I). The Temple of Anahita (whole
walls and gables, intact double-bull capitals, a flooded court) and the palace (whole walls, vaults, the dome, painted
niche frames, mosaic borders) change between them (evidence in SOURCES.md, reasoning in NOTES.md). The columns stand
whole on open ground beside the crossing of the two main streets. **The half-ruined rooms round them today are of the Islamic period**, built later and on average some 2 m higher than the level of the columns, so they do not stand in 270 (P1, P2 in SOURCES.md). **What stood there in 270 is unknown**: the open ground and its size (48 x 18.5 m, grade D) are our assumption, not a finding; that the columns stood at the crossing is written (cgie.org.ir 229280, A), and the line of the street to the bridge still shows on the satellite picture (B) (دیوارهای نیمه‌ویران پیرامون ستون‌ها از دورهٔ اسلامی‌اند، نزدیک دو متر بالاتر از تراز ستون‌ها، و در سال ۲۷۰ نبوده‌اند؛ آنچه در آن سال آنجا بود ناشناخته است و زمین باز و اندازه‌اش فرض ماست), and the ruin field gives way to the walled city: streets, houses, gardens, wall and gates (what is known and what is assumed: NOTES.md, "The complete city").

## Known gaps
- **Known to be wrong, to be mended by the parts concerned** (found in the official drawings and dig reports, 24 Dec 2026; numbers in NOTES.md, "What the official drawings say"):
  1. (Mended 24 Dec 2026: the temple, rebuilt after the measured drawings; the basin and the jar stand in 270 since pass 2.)
  2. (Mended 24 Dec 2026: the iwan of 270; its vault, seventh niche and side halls are assumed.)
  3. 270, columns: each shaft was one piece of stone, not six drums; the steps, base and capital differ in size; two small pedestals are missing.
  4. The building of eight piers N of the rampart was a gateway, probably a triumphal arch, with half-columns on both fronts.
  5. Fortress: rebuilt after the survey of 1962 on 24 Dec 2026 (terraces, citadel, walls, relief). Left: its entrance, reservoirs and stairs are not known; the lower end of the S wall.
  6. Relief II is carved deeper than the 13 cm reported; a late Sasanian visitor's text on it is missing today.
  7. The moat was 7.5 m deep, ours is 4 m.
- Valley (valley pass 1): the escarpment too low and too evenly bedded, without the slanting buttresses of mountain-from-below; its slope smoother and emptier of angular blocks than there; the slope's shrubs of one kind; asphalt smeared from 2 m; nobody can go into a house; no car, person or animal; nights very dark away from the lamps; the far range's trees set by rule and stopping abruptly; five villages without shops, mosque or school.
- River and city edge (city-outline pass 1): the bank tidier than P1's photo, the water flat from afar; the field's wall traces, mounds, pits and trenches, the house in the bend missing; today's ditches SE and SW not cut; the river's course in 270 unknown, today's is shown; the houses of the N and W cannot be entered.
- Mosque, bath, four arches (pass 1): the bath's masonry falls apart from very near and lacks plaster; the mosque's stones look too clean and evenly outlined, its walled ground is missing; the SW wall's height, the bath's size and depth and all of the arches' state in 270 (dome, squinches, altar) are approximate or assumed; the dome shimmers from afar; walls take up to 25 s to appear one by one after a jump.
- Bridges (pass 1): in 270 the arches' curve, height, cutwaters, parapets and paving of the ancient bridge are assumed, and the whole form of the great one at the gorge's mouth; no photo of the ruin later than 1971 was found; the river there lies too shallow in its banks (radar heights); the stones too clean, without lime runs, damp or silt; the wall of 270 by the lone tower one repeated picture; the E gate's mound a guess in height; the pits W of the road missing.
- Relief V (pass 1): the figures still look put together out of padded pieces where muscle, cloth and harness run into one another; the mantles are rows of single shells, the trousers' edges loops; the king's bent arm is boxy and his hand on the sword not made out; the dead man's strip has too sharp a border; the rock round it is soft and of one beige, its slabs end in cut edges seen from the side.
- Relief IV (pass 1): figures still a little swollen, the king's face flat and his forearm ribbed too evenly; the rock round it rounded like cushions, with hair-like streaks in its creases where hard broken edges and a heavy overhang stand; the channel's lip is an even strip of pits; our measure of its height (3.6 m) and the published one (3.40 m) do not agree.
- Relief I (pass 1): the figures are flatter and softer than the photos show (thighs, arms and horses are round there and throw deep shadows); the god's great tassel looks like a masked face where rows of curls hang; the rock round the panel has swirling fibres and the top edge is a straight cut (b073: hard broken limestone, an uneven overhang); in 270 the faces, the mantles' billows and the saddle cloths are schematic; Ahriman's head and Gordian's face are partly hidden by the ledge; the top of the panel is known to ±0.2 m only.
- Tang-e Chogan (pass 4): relief VI is a blank panel (I to V are carved); from 2-5 m the rock still looks soft (b101: hard edges, cracks, black water stains beside ochre); under the reliefs a smooth apron where f151 and f153 have a level ledge
  over a rough upright face; the S wall evenly folded, its W flank smooth; bushes on the gravel single and too green (f138); built up the valley to x 1420 only.
- Fortress: wall faces folded where q02 is flat with pale mortar; the crag's beds are ours in place and thickness (corrections pass 2), and E of it the older, streaked rock goes on; in 270 all heights assumed, no gate, stairs, people or furnishing; reservoirs and entrance not found.
- Plain and mountains (plain-and-mountains pass 1): the SE mountain's ledges too regular and bright, without the folded ribs at its foot (b023); the NE mountain's summit over the gorge stretched to a point; the fortress's hill smooth, with a straight seam to the mountain; bushes of one kind with hard-edged leaves; the ground between the grass blurred, the plain without its mounds and flowers in number (b085, b053). The shape of single beds and the place of single shrubs are ours.
- Columns: the S capital's broken top too flat and tall close up; step and platform faces softly mottled instead of
  sharp spalls; the lower step read 2.75 × 0.55 m in the last pass against 2.6 × 0.5 m in the code.
- Inscriptions (pass 2): the Parthian letters are too upright and loosely set beside the photo; the corpus of 1978 not seen; relief II's fine writing and Narseh's first line not drawn; in the cave the small words of both panels are only partly readable, and the rock round them is still soft.
- Relief II (pass 1): bodies still rounder and faces plainer than in b083; the riders of the lower left and the men of the upper right are guessed where water or shade hides them; depths judged by shadows; the brow over it smoother than the pitted rock of f159.
- Relief III (pass 1): the figures rounder and more toy-like than in w03 and t07, the riders too much alike, above all in 270; the rock round it soft and flaky where b130 shows hard limestone with a sharp edge and a deep straight side wall on the right; cracks and holes too even and dark (w04, b120); in 270 today's ragged shelf still hides the lowest feet. The winged child and the upper halves of row 5 are guessed.
- Switching today / complete while in the gorge: for some seconds, until its near model has loaded, one sees the coarse far land from below.
- Round the columns (columns-surroundings pass 2): the stones of the walls are drawn and only partly stand out, and slopes and wall ends still show some stretched stones; the walls between the bath's rooms look thin, its vaults have only their starts, its smoke outlet and the doorway with leaning slabs (sketch 1) are not made; wall heights no photo shows are guessed; rooms closed on the plan have no way in (one can jump into them from the map); the two digs farther N only a few wall lines; in 270 nothing is known of what stood on the open ground, and the main street's fronts step a little from block to block instead of following its slant.
- Palace's neighbours (palace-neighbours pass 1): the rampart beside the postern still a flat dark texture against its laid stones; bases and low walls of the madrasa too even close up (f113); the piers read as one mass from the museum (b087); in 270 the piers' height, roof and use unknown, shown plain; the museum only a plain outside; the double wall NE of the temple and the house by the SE wall not built.
- Temple of Anahita (corrections pass 2): the wedge stones and gaps over the lintels hardly show; the basin's size and the jar's form in 270 assumed; heights of the water tunnel and rooms assumed; what covered the court in 270 is not known.
- Palace (pass 5): joints and hollows not as dark as in f110; wall faces too plane; the stucco under the small shelter missing; complete outer walls and dome plain for want of evidence; beyond ~400 m the plain still far too dark (landscape).
- Complete city (pass 5): houses, shops, gardens, fronts, goods, roofs, household things, animals and who stands where are assumed; faces and hands look doll-like from 1-2 m; walkers and led donkeys only on the two main streets, the square's animals stay in their places; nobody indoors; garden walls bare; the SE gate cannot be reached.
- The king's statue is conjectural (NOTES.md, "The king's statue"): only its pedestal is known; from the opening view the S column hides it.
- Night: the columns are lost against the mountain, especially on the phone (outside review, medium confidence).
- Frame time well over the 6 ms budget (below).

## Frame time
Measured headless at 2560×1600 on the work machine (not the M3 Pro of the budget), often under load from other
processes:
- Blocking (20 Dec): day 4.6-5.2 ms, night 4.8 ms, start-up ~760 ms.
- Lowest after the landscape was detailed (landscape pass 2, 20 Dec): day 7.83 ms, night 8.42 ms, phone 6.6 ms,
  start-up 1.17 s.
- Latest (anahita-temple pass 2, 22 Dec, load average 5-10): day 15.0 ms, night 14.8 ms, phone 8.4 ms, start-up
  1.74-1.78 s. The landscape (terrain shader, grass) is most of the cost; the temple ~0.2 ms.
- Palace pass 1 (22 Dec, load average 80-130, so high): set view, day 16-26 ms with ~1 ms of it the palace (measured shown and
  hidden in turn); standing in the hall 15-16 ms, ~7 ms of it the palace today, ~2 ms complete; phone 10-14 ms;
  start-up 2.7-6 s, of which the scene builds in ~2 s (the palace ~0.2 s, the terrain ~0.9 s).
- Palace pass 2 (22 Dec, load average 28-70): palace shown and hidden in turn at 2560×1600: set view 12.7 / 12.2 ms, standing in
  the hall 11.3 / 7.3 ms (~4 ms of it the palace), complete ~0 ms measurable; single runs of the set view 31-37 ms, phone
  12-14 ms; start-up 2.2-2.5 s, the palace 0.15-0.2 s of it.
- Palace pass 3 (22 Dec, load average 14-20): palace shown and hidden in turn at 2560×1600: set view 12.7 / 12.0 ms, standing in the
  hall 11.9 / 7.8 ms today, 7.0 / 7.4 ms complete; single runs of the set view 19-49 ms, phone 10 ms; start-up 2.1-2.6 s, the palace ~0.2 s of it.
- Palace pass 4 (22 Dec, load average 17-29): palace shown and hidden in turn at 2560×1600: set view 12.6 / 12.0 ms, standing in the
  hall 13.2 / 8.2 ms today, 6.8 / 7.6 ms complete; single runs of the set view 15-31 ms, phone 10-11 ms; start-up 2.3-2.5 s, the palace ~0.25 s of it.
- Palace pass 5 (22 Dec, load average 47-103, so high): palace shown and hidden in turn at 2560×1600: set view 19.8 / 17.9 ms, standing in the
  hall 22.2 / 16.1 ms today (~6 ms of it the palace, up from ~5), 9.7 / 13.2 ms complete; single runs of the set view 15-66 ms, phone 8-21 ms; start-up 2.1-2.9 s in most runs.
- Complete city pass 1 (22 Dec, load average 23-70): the city shown and hidden in turn at 2560×1600, set view: today 17.6 / 13.9 ms, complete 17.1 / 13.9 ms (lowest 12.3 / 10.9); phone 13-18 ms;
  start-up 2.5-3.5 s, the complete city ~0.1 s of it. Setting out to walk builds the near houses and the grid: ~0.6 s.
- Palace-neighbours pass 1 (23 Dec, load average 34-37, so high): GPU ms at 2560×1600, the 9th of 24 frames, new parts shown / hidden / shown, today: over the madrasa 45 / 45 / 48; before the postern 36 / 34 / 42; at the block building 27 / 31 / 30; at the blocks by the temple 58 / 51 / 51. Load hides any difference; they add 0.03 to 0.8 million triangles. The opening view does not load them.
- City-outline pass 1 (23 Dec, load average 18-25): GPU ms at 2560×1600, least of 40 frames, new / old in turn, two runs, today: opening view 13.2-13.6 / 13.0-14.3; on the bank near the museum 12.2-12.5 / 7.6-8.9; at the N bend 3.4-3.5 / 3.0-3.1; complete (first round) opening view 14.8-19.2 / 13.4-13.7,
  on the bank 10.8-10.9 / 12.1-15.7; start-up 2.5-3.0 / 2.4 s. The river's near model loads only when a visitor comes within 330 m of the bank.
- Relief V pass 1 (24 Dec, load average 5-11): GPU ms at 2560×1600, least of 40 frames, new / old, two rounds: front today 11.6-12.5 / 10.7-10.8, before the king 11.1 / 9.4-9.5; front in 270 7.3 / 7.2; opening view 13.2-13.5 / 13.1-13.6. Start-up 3.9-4.4 / 3.9 s today, 2.5-2.6 / 2.5-2.6 s in 270.
- Relief IV pass 1 (24 Dec, load average 4-8): GPU ms at 2560×1600, least of 40 frames, new / old, two rounds: front today 11.3-12.0 / 12.1-12.9, before the king 12.4-12.6 / 10.7-11.0; front in 270 6.7-7.0 / 6.9-7.4; opening view (measured one step earlier) 13.7-14.2 / 13.3-14.4. Start-up 4.3-4.5 / 4.1-4.4 s today, 2.7-2.8 / 2.6-2.7 s in 270.
- Relief I pass 1 (24 Dec, load average 15-31): GPU ms at 2560×1600, least of 40 frames, new / old, two states with two rounds each: front today 11.9-18.6 / 11.9-15.8, close by 12.0-17.6 / 10.3-13.8; 270 front 12.0-22.9 / 13.8-15.9, close 12.1-21.3 / 12.2-13.8; opening view 14.3-23.7 / 14.1-18.5 (nothing changed there: noise). Measured one version before the last. Over the 6 ms budget, as the gorge was before.
- Relief III pass 1 (23 Dec, load average 16-22): before the relief 14-17 ms at 1280x800, dpr 1.25, before the pass; after it, at dpr 1, least of 30 frames 18.5 ms, middle one 28 (noisy: other sessions were busy; not a like-for-like pair); 3.25 million triangles there. Over the 6 ms budget, as the gorge was before. Phone: ready in 3.5 s.
- Relief II pass 1 (23 Dec, load average 11-17): single runs at the review spots, before / after: from the front 9.0-11.5 / 11.5-16 ms, close 9.6-15.6 ms after (19-23 ms while other sessions were busy); ~4.3 million triangles there, some 0.45 million more than before. Over the 6 ms budget, as the gorge was before it. Phone: ready in 3.5-3.9 s.
- Tang-e Chogan pass 4 (23 Dec, load average 32-57): GPU ms at 2560×1600, least of 40 frames, old and new in turn, three runs, today: before III 12.9-14.6 after, 13.9-17.4 before; before VI 9.3-14.9 / 9.2-9.7; over the river 13.8-14.8 / 13.3-15.8;
  by the bridge 14.7 / 14.6-19.4; set view 12.8-16.2 / 12.1-14.0 (same number of triangles). Measured before the pass's last round; that round measured only at a noisier time, old and new alike. Building the gorge on arrival: 5.6-5.8 s, 4.6-5.2 before.
- Tang-e Chogan pass 3 (23 Dec, load average 58-68): least of 40 frames, old and new in turn, today: set view 14.4-21.3 ms after, 14.3-15.4 before; before relief IV 15.9-19.0 after, 13.0-14.6 before; by the weir 16.2-22.5 after, 14.0-15.1 before.
- Tang-e Chogan pass 2 (23 Dec, load average 34-60): set view, least of 40 frames, old and new in turn: 12.6-15.3 ms after, 13.5-15.9 before; in the gorge 14.0-16.1 ms.
- Complete city pass 5 (22 Dec, load average 49-60): GPU time of the set view, complete, least of 40 frames, old and new build in turn, three runs each: 12.9-14.4 ms before, 12.0-14.8 ms after; start-up 2.3-3.3 s.
- Complete city pass 4 (22 Dec, load average 20-43): GPU time of the set view, complete, least of 40 frames 10.8 ms before, 11.6 ms after; start-up 2.1-2.8 s.
- Complete city pass 3 (22 Dec, load average 62-80, so high): GPU time of the set view, complete, with the people and animals shown and hidden in turn (30 frames each): least 16.7 / 14.5 ms, median 26.3 / 22.7 ms;
  start-up 3.9-5.3 s on the desktop view.
- Columns-surroundings pass 2 (23 Dec, busy computer, load average 10-30): GPU ms at 2560×1600 at the opening view, least of 40 in each of three openings, new / old in turn: today 52-58 / 42-49 (twenty minutes earlier, before the loose stones were made lighter, 42-56 / 34-46), 270 47-48 / 28-52. So some 15-25 % dearer today; both far over the 6 ms target, and these figures cannot be compared with those of quieter days below. Start-up 3.9-4.0 / 3.5-3.6 s today, 2.4-2.5 / 2.4-3.2 s in 270.
- Columns-surroundings pass 1 (23 Dec, load average 15-28): GPU ms at 2560×1600, least of 40, new / old in turn, two runs, today: opening view 12.8-16.7 / 13.4, from the N 7.4-9.8 / 7.8-8.6, from the SE 9.8-12.7 / 10.3-14.3; 270 before the last rounds 18.5-22.6 / 19.7-22.1 (other browsers open). The scene builds in 3.0-3.1 s against 2.2-2.4 s (ground 0.2, rooms 0.5); start-up 3.7-4.6 / 2.7-2.8 s.
- Fortress pass 1 (23 Dec, load average 16-22): GPU ms at 2560×1600, least of 40, new / old in turn, two runs, today: opening view 13.1-15.4 / 13.3-15.0, in the hall 10.6-10.9 / 10.2-11.2, before the hill 11.2-11.6 / 8.3-8.4, on it by the keep 12.5-12.7 / 6.6, over the river 14.3 / 10.3-11.0. The far model builds in 0.03 s; the gorge with the near one 16-19 / 12-13 s in these runs, in slices.
- Valley pass 1 (23 Dec, load average 11-16): GPU ms at 2560×1600, least of 30, new / old in turn, two runs, today: on the valley road 8.6-8.8 / 8.2-8.9, at the village 8.3-9.4 / 6.0, at the mountain's foot 10.8-11.1 / 6.3-8.6, from the stair 9.4-9.5 / 6.1-6.3, opening view 15.2-21.6 / 15.0-22.0; phone 2.4-4.0. Start-up 3.7-3.9 / 3.7-4.2 s, at the cave's address 1.5 / 1.5-1.6 s. First jump from the cave to a village: 8.0 s, longest stop 0.5 s (before 8.2 and 0.7).
A measurement on a quiet machine is still needed.
- Plain and mountains pass 1 (24 Dec, load average 27): GPU ms at 2560×1600, least of 40, two runs, new / old: opening view 15.4-20.5 / 22.3-25.0, 270 13.2-13.5 / 13.9-19.4, in the field 13.2-18.5 / 9.7-12.8, gorge mouth 19.2-19.4 / 14.8-14.9. Start-up 4.9-5.4 / 4.4-6.4 s.

## History of the place
Bishapur was founded in AD 266 on the orders of Shapur I (r. 241-272), the second Sasanian king, to mark his victories
over Rome, including the capture of the emperor Valerian after the battle of Edessa
([Wikipedia: Bishapur](https://en.wikipedia.org/wiki/Bishapur)). The city was laid out on a rectangular grid of
streets, with two main streets crossing near the centre and ending at gates; tradition holds that Roman prisoners
helped build it ([Wikipedia](https://en.wikipedia.org/wiki/Bishapur)). The two votive columns at the crossing carry
the foundation inscription in Parthian and Middle Persian, dated to AD 266
([Iran Gazetteer: Bishapur](https://irangazetteer.humspace.ucla.edu/catalogue/bishapur-%D8%A8%DB%8C%D8%B4%D8%A7%D9%BE%D9%88%D8%B1/)).
The palace quarter holds a cruciform hall of about 781 m², an iwan with mosaic floors, and the sunken, mortarless
stone court usually called the Temple of Anahita
([Temple of Anahita, Bishapur](https://en.wikipedia.org/wiki/Temple_of_Anahita,_Bishapur);
[Livius: Bishapur palace](https://www.livius.org/articles/place/bishapur/bishapur-palace/)); a building some 150 m
from the hall is known as Valerian's palace ([Wikipedia: Valerian Palace](https://en.wikipedia.org/wiki/Valerian_Palace)).
In the gorge of Tang-e Chogan beside the city, Sasanian kings carved rock reliefs of triumph and investiture.
The city fell to the Arab conquest in the 7th century, declined in the 8th-9th centuries as people moved to Kazerun,
was partly revived under the Buyids, and was razed around 1101
([Wikipedia](https://en.wikipedia.org/wiki/Bishapur); [Persian Wikipedia: بیشاپور](https://fa.wikipedia.org/wiki/%D8%A8%DB%8C%D8%B4%D8%A7%D9%BE%D9%88%D8%B1)).
Excavations began in 1935 and resumed in the late 1960s; only a small part of the city has been uncovered
([Wikipedia](https://en.wikipedia.org/wiki/Bishapur)). It was listed as a national monument in 1931 and inscribed by
UNESCO in 2018, with its reliefs and Shapur Cave, within the [Sassanid Archaeological Landscape of Fars Region](https://whc.unesco.org/en/list/1568).
Photos: [Commons category Bishapur](https://commons.wikimedia.org/wiki/Category:Bishapur).

**Who dug and mended it** (nomination text pp. 113-115, 256-263; Athar article): a survey in 1931; Georges Salles and Roman Ghirshman for the Louvre, 1935-41; Ali Akbar Sarfaraz from 1968; Mohammad Mehryar from 1995; further seasons from 2003.
Much of what stands is rebuilt: the temple and the columns about 1975, temple, hall and rampart again from 1980 on, the rooms round the columns after 1995. The mosaics and the best stuccoes are in museums in Tehran and Paris and at Bishapur.

## Files here
- `SOURCES.md`: every reference image. `refs/`: the local copies (git-ignored; `node tools/fetch-refs.mjs bishapur`).
- `NOTES.md`: measured facts and proportions with their sources.
- `CHANGELOG.md`: one entry per round of work. `reviews/`, `briefs/`: dated reviews, briefs and build logs.
