# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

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
