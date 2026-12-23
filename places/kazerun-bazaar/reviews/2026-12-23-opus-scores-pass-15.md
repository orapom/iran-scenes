# Scores of pass 15, both eras (independent review, 23 Dec 2026)

Reviewer: claude-opus-5-6. Commit ce803e0. The reviewer did not build the scene and did not read earlier reviews, scores, the changelog or the history.
Method: all 56 pictures were looked at beside the photos in `refs/`, and the code was read for the causes of the faults. Nothing was measured on
screen, and the scene was not run or walked, so movement, frame time and the spots between the cameras are not judged.
`ava-5`, `koj-5` and `negah-3` were not opened: SOURCES.md files them as another town's bazaar.

## Spots used
- **today, day:** set, MK, MO, H1, G1, G3, F2, IS, AV, M3, V4, LE, VA, AB, HA, HC; shops: spices, clothes, shoes, cloth, grocer, gold, pots, felt.
- **today, night:** set, AV, MO, G1, F2, M3. No night photo of the lanes exists, so night counts for realism only.
- **1920s:** set, SO, V4, B1-B6, S1-S6, M1-M3; the same eight shops.
- Not usable as meant: `old/M3` shows the mosque's front, not the lane (two spots share the name), so the 1920s lanes are judged on `V4` and the shop
  pictures. `old/clothes` shows closed shutters. No picture shows the 1920s butcher, the seminary's outer walls, the Sang-farsh stalls from near, or the bath's roof.

## Scores: today
| Part | Realism | Accuracy | Built % | Why |
|---|---|---|---|---|
| whole | 5.5 | 6 | 80 | The layout, the trades and the main buildings are recognisably this place. From near, everything has the same clean edges, flat light and repeated goods, and the people give it away at once. |
| entrance-front | 6 | 6 | 90 | Judged on the opening view. The arch, shutter, pots, burners, tray and scalloped tiles of `koj-3` are all there. The plaster is far more blotched and cracked than the real wall, the inside of the mouth is dark grey where the photo has pale plaster, and the wares stand apart instead of in a heap. |
| vaulted-lanes | 6 | 6 | 85 | `LE` is good from afar: ribs, webs, light holes and small bricks are of the right kind. The ribs are thin hard bands with straight facets, where the photos show thick, hand-smoothed plaster. The floor of `VA` does not have the photo's columns, and the crossing of `negah-5` was not seen. |
| metal-roofed-lanes | 6 | 6 | 85 | Trusses, sheets, wall stumps and brackets are right in kind, and the rough timber of `AB` is close to `negah-4`. One bay and one cooler repeat down the whole lane, and the walls are bare where `ava-1` has layers of goods, boards and lamps. |
| shops-and-goods | 5.5 | 5.5 | 75 | Every trade can be told at once, and the felts are the best of them. Shelves are evenly spaced rows of the same few models, cloths are flat sheets with saw-tooth tops, and the shops are a third as full as in `ava-1`. |
| people | 4.5 | 5 | 70 | Smooth, doll-like figures: helmet hair, wedge noses, blown-up sleeves, a chador like a polished cone, all standing with their arms down. Dress is right in kind, but there are too few black chadors and almost nobody sits, carries or bargains. |
| shohada-square-garden | 5.5 | 6 | 80 | The monument, its ribbon, the lamp strings, the kerb and the lawn follow the photo well. The trees are the same dark ball with coarse leaf strips, the lawn is a flat carpet, and the slabs are grey where the photo has warm cream. |
| square-street | 5 | 5.5 | 75 | Peaked awnings, blue glass strip, boards, poles, taxis and bus are the right things. The cars and the bus are boxes with black panes, the front is one straight clean wall, and the crowd and stalls of `negah-2` are a small far group. |
| shohada-mosque-outside | 5.5 | 6 | 80 | Silhouette, portal, wings, marble foot, bench and minaret stumps are right. The muqarnas reads as straight ribs running up to a point, not as hanging clusters. The lattices are a small repeated star, and the lettered bands are scrolls (a stated gap). |
| shohada-mosque-hall | 5.5 | 4.5 | 70 | A believable plain hall with a good mihrab, but the walls and columns are blank and evenly lit. The inside is wholly inferred; only the place and the roof have evidence. |
| seminary | 5 | 4.5 | 55 | Seen only in `HC`: bricks far too large and embossed, flat arches without depth, black windows. Plan and court come from the satellite image, the walls are inferred, and the students' rooms are not built. |
| seminary-hall | 4.5 | 4 | 60 | Blank blotched walls with shallow round recesses, red blocks for cushions, and hard lines where the wall changes colour. No evidence for the inside except the dome above it. |

## Scores: complete (about 1927)
| Part | Realism | Accuracy | Built % | Why |
|---|---|---|---|---|
| whole | 5 | 4.5 | 65 | A coherent picture of the one written account, honestly marked as inferred. The surfaces are too clean and the squares too empty for a town of ten thousand on a market day. |
| market-square | 5.5 | 4.5 | 60 | In `S6` the porch, the pack animals, the shop row and the mountains make a good picture. The ground is one even sand sheet without ruts, straw or stalls, and there are hardly any people. The square's place and form are inferred. |
| lanes | 5.5 | 5 | 70 | The mats on poles and the light through them in `V4` are the best thing in this era. The street runs dead straight there, while the account says it twists and turns, and the wall tops and openings are ruler-straight. |
| shops-and-goods | 5 | 5 | 65 | Givehs, saddles, copper and felts fit the account. The shops are the modern box with other goods: white shoes float in rows on little boards, hides are flat coloured rectangles, and the grocer is half empty. |
| bath | 5 | 4 | 65 | The columns, shallow domes, dado and basin make a convincing plan. The light is flat and dry, the puddles are grey cut-outs, and corner shade shows as steps in `B6`. Only the rows of domes are documented. |
| caravanserai | 5.5 | 4.5 | 70 | The court with well, trough, camels and arcades is convincing from above. The stone is one embossed sheet, the arches have no brick or stone edge, and samovar and water pipes are toys. The stone, the coffee-shop and its columns are documented, the rest is not. |
| mosque | 4.5 | 3.5 | 55 | A blank wall with one hole (`M3`), and inside bare walls, a pale niche and three steps. Nothing is documented beyond the town having minarets, and they do not show in any of the three pictures. |

## Ten findings, most valuable first

1. **The people break every picture they are near.** Where: today `AV`, `felt`, `clothes`, `VA`, `M3`; old `V4`, `pots`, `B2`. Files: `folk.js`, and the figures in `src/lib/people/` (shared: `figure.js`, `extremities.js`, `outfits.js`, `pose.js`).
   Fix: (a) in the library, give the near figure a real hairline and hair volume, a rounded nose, lids and a jaw; narrow the shoulders of shirts and add folds at elbow and waist; give the chador an open front, a face edge, a hand holding it and hanging folds, and take off its shine. (b) In `folk.js`, let about half of the shopkeepers sit on stools or lean on the counter; add poses that carry a bag, hold cloth or point; raise `chador` in `TODAY` from 0.27 to about 0.45. (c) Keep still figures at least 2 m from the listed spots.
   Match: `com-kazerunhistoricalbazaar` (seated man on the yellow stool, woman in black), `ava-1`, `negah-2`.

2. **The shops are a third as full as the real ones, and too tidy.** Where: today `spices`, `grocer`, `shoes`, `pots`, `M3`; old `shoes`, `grocer`. Files: `goods/grocer.js`, `goods/spices.js`, `goods/shoes.js`, `goods/cloth.js`, `goods/spill.js`, `goods/kit.js`.
   Fix: fill the front metre of each shop first. For the grocer: herb drums side by side with rolled canvas rims, striped sacks 0.9 m high, a tin bowl of garlic on a worn crate, coloured sacks piled to the ceiling, oil bottles behind. Vary size, turn and gaps of every item, let things lean and overlap, leave some shelves half sold. Give hanging cloth hangers or a folded top edge in place of the saw-tooth, and fold it in depth.
   Match: `ava-1`, `ava-7`; for shoes and suitcases `com-kazerunhistoricalbazaar`.

3. **The muqarnas of the Shohada mosque has the wrong structure.** Where: today `MO`, `G3`; night `MO`. File: `muqarnas.js` (`PEND`, `OUT`, `HALF`, `MORE`).
   What is seen is a fan of straight ridges from the wall to the point. In the photo, clusters hang down in steps with deep dark hollows between them, each tier shifted half a cell from the one below. Fix: shift every second tier by half a cell, end each cluster in its own hanging tip at a different height, deepen the three large hollows, and close the top with the broad lobed shell of the photo, about a quarter of the opening wide. Then darken the hollows strongly.
   Match: `com-shohada-bazaar-mosque-of-kazerun-3` for the whole, `-2` for the cells.

4. **The metal-roofed lanes repeat one bay and lack their second layer.** Where: today `M3`, `AB`, `AV`, `V4`. Files: `shed.js`, `shops.js` (the cooler at 42 % of bays), `cooler.js`.
   Fix: make three or four coolers (open wood-wool pads in a frame, a split unit, a rusted one), hang them at different heights and turn a few; add ducts, cable bundles along the walls, meter boxes, lamps on arms, sheet canopies over the doors, clothes hung up the piers to 3 m, and posters. Vary door height and wall height from bay to bay. Lower the even fill light, so that the roof goes dark and the lit shops and the gaps in the sheets carry the picture.
   Match: `ava-1`, `koj-1`; for the timber roof `negah-4`.

5. **The opening view: wall, mouth and heap of wares.** Where: today `set`; old `set`, `SO`. Files: `square-walls.js`, `square.js`, `mats.js` (`old`), `vault.js` (`STYLE.vaultOld`).
   Fix: cut the blotches and cracks on the front by about two thirds, keeping a few long rain streaks and one broken patch at the right pier, where the photo has it. Plaster the first two bays of the mouth pale cream, let the lane behind fall off to near black, and thicken the rib edge. Push the pots, blue burners, boxes and black burners together so that they overlap. Put the loaded barrow at the right edge in full view, a carpet cover and saddle bag on the motorcycle, and a patterned skirt under the woman's chador.
   Match: `koj-3`, `ava-6`.

6. **The white vaults are too thin and too regular, and the floor of the busy one is wrong.** Where: today `VA`, `LE`. Files: `vault.js` (`STYLE.vault`, `NX`, the ribs), `mats.js` (`T.ogee`), `vault-life.js`.
   Fix: (a) round the rib's edges over about 6 cm and blend them into web and pier, and raise `NX` from 9 to about 16 so that the near arch shows no straight pieces. (b) `T.ogee` colours by column and row parity, which makes a warped chequerboard that reads as bands across the lane. Colour by column only, with edges that swell and pinch, so that maroon and cream columns run down the lane. (c) The board's second line is dark blue in the photo, not black. (d) Replace the segmented box duct with a round pipe and hang the bulbs from one thick twisted cable. (e) Lay the sills of `LE` in polished cream tile.
   Match: `com-kazerunhistoricalbazaar`, `com-ceiling-of-kazerun-historical-bazaar`, `com-kazerun-bazaar-5`.

7. **The street front is clean, straight and empty, and its cars are boxes.** Where: today `F2`, `MK`; night `F2`. Files: `bazaar-front.js`, `car.js`, `square-street.js`, `street-stall.js`.
   Fix: bend the front at the gate as in the photo, set the ogee gate in its own higher cream bay with the blue line over it, and stain the render below the window strip. For the cars: a sloped bonnet and screen, real wheel arches with whole wheels (from behind, `MK` shows the far wheels as flat slabs), thin pillars, glass that lets the seats show, and bumpers that are not full black bars. Divide the bus side into its six windows. Move stalls and at least 30 people, mostly in black chadors, to the pavement in front of the camera.
   Match: `negah-2`, `com-shohada-square-of-kazerun-1`, `-2`.

8. **The 1920s bath and mosque look dry, blank and evenly lit, and corner shade shows as steps.** Where: old `B3`, `B4`, `B6`, `M1`, `M2`, `M3`. Files: `soft.js`, `bath.js`, `town-mosque.js`.
   Fix: in `soft.js`, `fade()` draws four strips of constant strength (0.70, 0.79, 0.88, 0.97), which gives the hard level lines of `B6`; give the two ends of each strip their own strength so that they meet. In the bath, lower the fill light by about half, let shafts from the glass eyes make bright rounds on floor and steam, and make the wet floor shiny with soft edges instead of grey cut-outs. In the mosque, add a brick or plaster frame round the gate and a rain spout, deepen the wall niches, and move spot `M3` so that a minaret shows.
   Match: no photo of either exists. `ava-2` and `koj-2` give the local plaster, rounded arches and red dado; `com-qajar-town` gives the walls and arcades of the town.

9. **The square's trees and ground.** Where: today `G1`, `G3`, `IS`. Files: `broad-tree.js` (`HEADS`, 2,700 sprays of 0.34 m near), `garden.js`, `tower.js`, `mats.js` (`grass`).
   Fix: build three tree forms of different height with open crowns, visible branches and gaps of sky, sprays of about half the size and a mix of light and dark leaves. Warm the monument's slabs from grey to cream, with stains under the ribbon. Break the lawn with bare earth, worn edges and low shrubs, and patch and stain the road, with faded lines.
   Match: `com-shohada-square-of-kazerun-10`.

10. **The mosque's lattices and brick, and the seminary's brick, give away the scale.** Where: today `MO`, `HC`, `HA`. Files: `mosque-tiles.js` (`lattice()`, `brick()`), `mosque.js` (`net`), `seminary.js`, `seminary-hall.js`.
    Fix: the net repeats a small star every 0.8 m, and the code draws twelve rays where its own comment says ten. In the photo two or three large sunbursts fill a tall window with fine irregular cells between them, so draw one sheet per window, with thinner bars. Behind it, light the brick gallery less evenly so that the depth shows. In the seminary, reduce the brick to about 20 × 5 cm with flat joints and set the windows deeper; in its hall, replace the red blocks with soft cushions, deepen the recesses and blend the wall's foot.
    Match: `com-shohada-bazaar-mosque-of-kazerun-1`, `-3`; the brick of `com-view-of-kazerun-18` for the seminary, by analogy only.

## Notes on the scale
- Built % is an estimate from the README's list of gaps and the pictures; it was not counted.
- Parts whose form has no evidence were kept at 5 or below in accuracy. The 1920s lanes reach 5 because today's plan and standing vaults support them.
- The set view at night reads better than by day: the lit vault and shops hide the plaster and give depth.
