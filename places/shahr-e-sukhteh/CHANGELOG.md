# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: opens sooner and without a standstill, the picture the same
- **Changed:** the dug areas (`dig/field.js`) and the six drawn sheets of the ground (`land/sheets.js`) are worked out by workers beside the page (`made.js`, `made-list.js`; src/beside.js); the heaps of sherds ask only the ground round each heap, not that of the whole site (0.46 s at the desk).
- **Measured** (emulated phone, processor slowed four times): first picture 12.7-13.3 to 7.3-9.0 s, longest stop 2.8-3.2 to 0.35-0.44 s.
- **Checked:** every shape and sheet of both eras equal by checksum; six views, day on a computer and night on a phone, equal (a bird apart). Nothing new was built, so no review.

## 2026-12-24: a night without a moon
- The light already followed the real sun. On nights without a moon in today's state it went on shining from under the ground; now a faint light comes from above. By day nothing changed. Checked beside the live version at 9:00, dusk, 20:00 and 22:00, and with the clock dragged; no console errors.

## 2026-12-23: paused; photo addresses mended
- Addresses in SOURCES.md freed of tracking text; ten reference photos that had come as error pages can be fetched again. All 91 photos looked through for a flag: none shows one.
- **Reviewed by:** nobody yet: the second independent review was cut off before it was written.
- **Left:** that review; `briefs/PROGRESS.md`, last section.

## 2026-12-23: the city lived in, raw edges of today mended
- **`today`:** upright, broken banks of the gullies without teeth; crust with clods and flecks of salt at 10-40 m; heaps of sorted sherds; gravel and sunk bowls at the visitor building.
- **Rooms:** hand-smeared mud by house and age, soot over hearths, floors that curve into the walls; Building 20 white with red ochre doorways, its two great hearths; Building 33 and Building 1 furnished after their dug areas.
- **People:** hands at the tool, knees apart, thread from the hand (own poses); women's dress to below the knee after the bronze woman, some fringed cloth, short wraps at work. New: fishers, a pen with a butcher, cooking, eating, grinding, ash, dung and straw in the lanes.
- **Graves and water:** wrapped dead on mats with their vessels, baskets and beads, one hollow chamber; clay water pipes with an open stretch and the oval basin.
- **City and land:** undug houses of five kinds of plan with lower yard walls, 612 of them now lean on a neighbour; fields drawn per pixel with plots, banks and rows, corn, stubble, pulses and sedge near by, ragged grass on the shore, poplars leaf by leaf; night from the air darker, without green; people in the phone's opening view; goats' legs.
- **Mended on the way:** a few houses whose door opened on a gap too narrow to walk; reapers stood in stubble.
- **Checks:** all 2,278 buildings and 15,936 rooms can be walked into; 0 pairs of walls in one plane.
- **Frame time, old and new in turns:** `complete` 6.23 to 5.69 ms by day, 5.97 to 5.28 by night; `today` 4.61 to 4.97, beside a gully 5.2 to 6.3 (least).
- **Done differently:** the fields are one small table read by the shader, by the plants and by the people, so that edges are sharp at any distance and reapers stand in ripe corn.
- **Reviewed by:** the builder's own pictures from the review's spots; an independent review is due.
- **Left:** README.md, "Known gaps"; the written tablet; moving hands; firelight between rooms.

## 2026-12-23: today true to the photos, plain faults of the old city mended
- **Land of today:** gullies, stream beds, salt and dark ground traced from the satellite image (`gen/today-land.py`, 68 km of lines) and cut into the ground with broken, upright banks; rills, hummocks, a crust with cracks, sherds thick round the digs and on slopes. From the air the net of pale gullies replaces the random blots.
- **Coated walls:** firm faces without folds (their normals come from the plan), straw in the face's own plane, fallen coat with brick courses, holes, cracks on the tops, grey and pale coats; floors in their own clay.
- **Visitor building** rebuilt after photos: vaults with air catchers, arched way in, porch, forecourt, mast, boarded path. **Museum** room after photos: wall cases, storage jars, grave, cloth, plate, wood floor. Seals, game board, goblet and eye done again; four new finds.
- **Position:** walkway, fences, map outlines stood 6.9 m too far west and 6.6 m too far north (wrong origin read on the satellite mosaic): put right. The path no longer runs through the Burnt Building.
- **New:** three direction signs with the words of the photos, floodlights along two digs, the second, low roof.
- **`complete`:** compound of the Central Quarters moved off the cliff, no turf on slopes, 1,088 pairs of walls in one plane parted, whole rims round the graves, brick graves above ground, walkers round the mats, people at the fire in the first frame by night.
- **Frame time, old and new in turns:** `today` 4.87 to 4.48 ms, `complete` some 6.5 to 6.0-6.2 ms (least, loaded machine).
- **Done differently:** the image does not become a texture: its pale lines steer a flow model, so that even the gullies too small for it join the seen ones.
- **Reviewed by:** the builder's own pictures beside the photos; an independent review is due.
- **Left:** review findings 6, 7, 8 (goods in the graves), 10 of `complete`; README.md, "Known gaps".

## 2026-12-23: independent review of both eras
- **Review:** `reviews/2026-12-23-opus-1.md`, by a reviewer who did not build the scene; 20 rows in SCORES.csv. `today` 5 / 6, `complete` 5 / 5 (realism / accuracy). Weakest: the museum hall (4 / 3).
- **Next:** `briefs/2026-12-23-5-today-true.md`: the plain faults first, then visitor building, museum, land and walls of `today` after the photos; then rooms, people and fields of `complete`.

## 2026-12-23: life, crafts, finds, graves and night in the city of 2500 BC
- **Night and light inside:** moonlight from one side with real shadows; fires in hearths and ovens, stone lamps in rooms, a fire in the square with people round it, light before doors, lit doorways over the whole town from the air, smoke by day. By day light falls into a room from its doorway
  and fades into its depth. The light of rooms is worked out while a building is made, not while one walks.
- **People:** the opening view is a square at work: bricks moulded, mud mixed, bricks stacked, corn spread and winnowed, wool spun, water and baskets carried, a man on the stair, talk by the gate. Then streets, courts, rooms, roofs, the lake's landing, the fields: some 2,600 by day, 1,700 in the evening, 30 walking.
  Dress after the site's bronze woman and its cloth; men's inferred.
- **Animals:** humped cattle, goats, sheep, dogs (own shapes, in code); ducks, geese, cormorants, herons from the shared birds. No donkeys: not sourced.
- **Crafts:** potter's kiln and wheel, weavers, alabaster cutters, bead makers, mat and basket makers, comb maker. **Cemetery:** the ten kinds of grave, one burial being made ready.
- **Finds:** eleven, one file each, true size; in `today` in the octagonal hall of the museum, whose doorway is open now. That is the only change in `today`: its set view has the same triangles and calls as before (1,218,362 / 188).
- **Changed:** nearer switch between full and plain houses, cheaper ground shader from some way off; `sky.date` is 23 June when a page opens in `complete` (10 June has no moon in the evening).
- **Done differently:** light baked at the corners of the generated houses instead of real lights: a town full of fires costs two point lights (for people) and one shader loop.
- **Reviewed by:** the builder's own pictures by day and night. An independent review is due; SCORES.csv has no rows of this pass.
- **Owner session's check before publishing:** men who squat or bend wear the long shirt for now, as the people library draws no shins below a kilt in those poses (patch sent). Both eras, day and night, desktop and phone, without console errors; 203 + 277 jumps of the map have a floor. Against the version live before, on a loaded machine: set view by day 6.7 ms least (5.4 before), by night 5.5-5.9 (5.2-5.8): by day over the budget, to be brought down next.
- **Left:** README.md, "Known gaps". Frame time: README.md, "Frame time".

## 2026-12-23: the city of 2500 BC mended before it goes live
- **Cause of the fins, slits and hanging beams:** walls, roofs and doorway heads were each traced and straightened by themselves, and the line between two floor heights cut lengthwise through walls. Now every spot of a plan has one label and all
  faces are made from one shared net of lines (`gen/net.py`); a wall between two floor heights is high through its whole thickness; a roof ends on a wall everywhere. Done for all thirteen excavated buildings, none by hand.
- **Great stair:** whole wall on its left, stepped cheek on its right, a whole front with a vaulted doorway behind it; the opening in the low south wall is 4.1 m wide (ours), so the stair is seen whole from the set view.
- **Doorways:** inner ones vaulted, the main entrance under wooden beams, by the nomination file p. 39 (NOTES.md). **Plaster:** hand-smeared, with patches, a worn dark foot and rain marks under some pole ends; the streaks came from noise laid on the ground plane.
- **Things:** soft contact shade under jars, bowls, baskets, querns and bundles; pottery with grit, wipe marks and fire clouds in buff, red and warm grey; wood, reed and stone no longer pale or blue (their colours had been taken for linear ones).
- **From above:** shades of plaster, floor heights and upper rooms vary more; mats with drying crops, firewood, jars and ladders on the roofs; poplars with crowns in loose groups.
- **Rooms:** a jump on the map lands where the room is seen best and nothing stands in the way; seven living rooms of inferred houses added to the map; the lane of Area 26 is entered in the lane. No strip of sun under the ceilings (finer shadow bias, this era only).
- **All rooms can be entered**, the three by Area 26's lane too.
- **Reviewed by:** the builder's own before/after pictures, then the orchestrating session on the published base: console clean in both eras, day and night, desktop and phone; 451 map jumps have a floor; era switch 6 of 6. GPU at 2560x1600, busy machine, least/median: `complete` day 5.5/6.4, night 5.8/9.9; `today` day 5.0/7.5, night 5.4/6.0 ms. An independent review is due. `today` is unchanged in triangles, calls and shader.
- **Left:** README.md, "Known gaps"; GPU time from the air is over 6 ms on this loaded machine.

## 2026-12-23: the city about 2500 BC (era `complete`), stages 1-3
- **Added:** the excavated buildings whole, roofed and furnished: Building 1 with its court and great stair, Building 33 of 2600-2450 BC and the Central Quarters compound (both newly traced from the reports), the houses of the eastern area,
  Workshop 28; the later Building 20, Burnt Building and lane of Area 26, named as later. The rest of the city: 2,265 inferred courtyard houses on the mound's relief, every one with its own rooms, doors, roof and most with a stair to it. The lake in the city,
  a pond, a river arm, marsh, fields, reeds, tamarisk, poplars, palms, the cemetery ground. A site map of its own for the era. Two floors to walk on: ground and roofs.
- **Changed:** `eras` offers `today` and `complete`. The old `complete` (the ruins' height field raised 2.45 m) is no longer used. `today` is as it was.
- **Done differently:** the buildings are worked out by a program from the traced walls (rooms, doorways, roofs, and which rooms cannot be reached), so today's ruins and the city stand on one tracing; a second program walks every room of them and of sampled houses.
- **Left:** README.md, "Known gaps"; life, finds, night, craft work; an independent review.

## 2026-12-23: the era today, made right and whole
- **Changed, set view:** camera solved again from 15 points of photo c2016-11; heights of Building 1 from the same solution (the rows climb to the stair, which now stands high); the south rows redrawn from the photo:
  sunk room with bench and bare hole, long wall on the right, torn dark earth. Walls everywhere broad and flat-topped with upright sides (their height comes from the distance to the wall's edge, not from a blurred picture).
  Plaster paler, with straw, pits and small stones; new trodden soil; finer cracks, not all closed; no violet patches. The sun outside the frame, high in the east.
- **Added:** Workshop 28, building south-east of Building 20, four rooms on the west ridge, two digs by the path, Trench 5 with its spoil, southern trench, old cut on the west rise, three small cemetery trenches, spoil heaps, the pink flat,
  a shelter, timber stubs, rope rods; visitor building with court, sunshades and car park; building in the walled plot; museum complex (all three outside only, heights ours).
- **Corrected:** "house on the north-west" is Building 33 / House of the Courts: the report's Layer 3 plan falls on its walls. Building 20's size confirmed by a published room; its hearths are 1.14 m. A gap at the head of the great stair
  that stopped the visitor is closed. Rows and spots in the ground seen from the air are gone.
- **Eras:** only `today` is offered until the complete city is built. **Site map:** 206 areas, 15 of them "not built yet", seven of those with "place not known".
- **Done differently:** the nearest walls were set from one photo with a solved camera and a table of heights, checked on the aerial.
- **Reviewed by:** the orchestrating session: frames beside the photos, console clean by day and night on desktop and phone, all 191 map jumps have a floor. GPU at 2560x1600 on a busy machine, least/median: day 5.0/5.8 ms, night 5.7/9.1 ms (to be measured again on a quiet one). No independent review yet.
- **Left:** "Known gaps" in README.md; an independent review; `complete`.

## 2026-12-23: the land, the plans and the era today
- **Changed:** first version. Eleven buildings traced and laid on the satellite image; the whole mound and the plain to the horizon; the era `today` with its plastered stumps, great stair,
  cemetery, walkway, fence, museum and power line; walkable everywhere; site map with every traced room. `complete` shows the same walls raised, no more.
- **Done differently:** the ruins are not meshes on a terrain but part of it: walls, floors and trenches are one height field, drawn by the ground's own tiles.
- **Reviewed by:** none yet (the builder's own comparison with the photos).
- **Left:** everything under "Known gaps" in README.md; the city of `complete`.
