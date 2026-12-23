# Independent review after pass 27 (commit d9dd87d)

Reviewer: claude-opus-5-6, did not build the scene and read no earlier review or score. Judged from the frames in `.work/rev27/`; the camera spots
are in `.work/rev27.json`. Distances taken from pictures are estimates and say so.

## First: what is in the real place and not in the scene?
Missing, and in neither the README's known gaps nor the site map:
- **Two dark blocks just west of Palace III**, about (596, -461) (`overlay-palaces.png`). The listed "broken line of wall by the third palace" ends further north.
- **A small dark mark in the fork of the double-lined way**, about (567, -306) (`overlay-palaces.png`).
- **Small dark marks outside the temenos' north-east-facing side**, about x 236 to 242, z -18 to -5 (`overlay.jpg`). Perhaps modern; use unknown.
- **The opening and blocks in the ring wall seen in r27 and r41**, right of the south corner (finding 2). Which gate they are has to be checked.
- **Fields of broken brick on the plain** in front of the monument (foreground of r27, dense in r41). The scene has single stones only.
- **The dark bushes along the bank of the washed-out hollow** (`plan2.jpg`). The scene has a handful, scattered on the floor.

Already listed as gaps and still absent: the hollow's two lobes and side gullies, the double-lined way, the west houses, the second temenos line, the modern road, car park, offices.

### Laid over the plan
The overlays are from an earlier round, so only the ring wall, temenos and royal quarter are judged by them. Read by eye on a 10 m grid, about ±0.5 m.

| Where | Offset |
|---|---|
| Ziggurat square | red lies 1.5 to 2 m north-east of the black square, whose north-east edge also runs about 1.5° off it (old overlay; both known: README, NOTES) |
| Ring wall, east side, z -50 to 10 | the drawn wall lies up to about 1 m outside the red line |
| Temenos, north-east side, x -190 to -50 | the drawn band is clearly thicker than further east and the red line runs near its inner edge: 1 to 2 m at worst. The line is an axis, so check the built thickness |
| Temenos, south corner | not on the plan; the bend is inferred (known) |
| Palaces I, II, III and the long building | within about 0.5 to 1 m and 1°; the completed south ranges of I and III are not drawn (known) |
| Remains south-west of the ring wall (`remains.js`, `above`) | piers, lines and three-bay house stand where the plan has them; no offset over 1 m seen |

At its scale `today-day-above.jpg` (about 0.5 m a pixel) cannot prove anything finer than 1 m.

## Scores
Realism / accuracy, 0 to 10. `complete` is scored against the plan and excavation evidence.

### today
| Part | R | A | The one change that would raise it most |
|---|---|---|---|
| whole | 6 | 6 | lower the north-west half of the skyline to r27 (finding 1) |
| ziggurat | 6 | 6.5 | the same, with an eroded stump instead of a box |
| gates and stairs | 6.5 | 6 | a dark, narrow, deep passage under the arch (finding 4) |
| ring wall and courts | 6 | 6 | broken, sunken paving under earth (finding 6) |
| temples | 5.5 | 6 | brick courses and rubble in the stumps instead of smooth mud (finding 5) |
| temenos wall | 5.5 | 6 | ragged broken ends and heights, as r16 |
| outer wall and royal quarter | 5 | 5.5 | sharp, uneven stumps instead of soft slabs (finding 5) |
| ground and plants | 5.5 | 5.5 | brick scatter and dry trampled earth (finding 6) |
| night light | 5.5 | 5 | fewer, uneven pools; no photo proves the lighting, so accuracy is only "plausible" |

### complete
| Part | R | A | The one change that would raise it most |
|---|---|---|---|
| whole | 5.5 | 6.5 | uneven brick and small wear on the big faces (finding 7) |
| ziggurat | 5.5 | 6.5 | the same; plan and stage count follow the evidence, height shares are inferred |
| gates and stairs | 6 | 6 | glazed frames with depth, chips and joints instead of a flat pattern |
| ring wall and courts | 6 | 6 | show the north-west walk, which is only a thin seam in `complete-day-walk` |
| temples | 5.5 | 6 | articulate the blank court walls (finding 7) |
| temenos wall | 5.5 | 6.5 | level the stepped wall feet into the ground (`complete-day-temenos`) |
| outer wall and royal quarter | 5 | 5.5 | walls, roofs and doorways that differ from range to range |
| ground and plants | 5.5 | 5 | worn ways with soft edges; the palm groves are inferred |
| night light | 6 | 5 | light falling off with distance from each bowl; even brown elsewhere |
| interiors | 5 | 5 | brick at its true size and more to see in the rooms (finding 8) |
| tombs | 5.5 | 6 | vault courses that do not stretch into a fan at the crown |
| guardians | 5.5 | 5.5 | remodel neck, hump and head on the museum bull (finding 8) |
| people and camp | 5 | 5 | cloth folds and less uniform figures |

Not shown well enough for a firm score: temple-A and the first storeroom (cameras face a bare wall), the outer wall of `complete` near by, the reservoir (no frame),
the outer wall of `today` near by (`outer` shows hardly any wall).

## Findings, worst first
1. **Shape. The skyline of the south-west side is too high towards the north-west, and the stump is a box** (`today-day-r27` laid on `r27.jpg`, same height).
   The south corner, the terraces near it and the saddle agree well. But at the left the upper bands stand about 25 px, some 2 m, over the photo's, and
   their steps reach about 40 px further out. The brick block left of the stair is about 0.9 m too high. The stump is about 0.8 m too high and runs some 2.5 m
   too far to the right, with ruler-straight edges and a smooth striped face; in the photo it is worn brick that slumps into the mud.
   *Mend:* fit the band tops and step places north-west of the stair to r27, checking them on w40, then narrow the stump and break its edges.
2. **Shape. The ring wall hardly shows from the south, and its opening is missing** (`today-day-r27` with r27, r41). In the photos a clear plain band with joints runs along
   the foot, 20 to 25 px high, and right of the south corner it has an opening between blocks. The scene shows about 14 px and no opening. Part of this may be the solved
   camera (about 8° right of its axis).
   *Mend:* lower the ground outside the wall by about 0.5 m, then find the opening's direction on r41 and compare it with the Royal Gate at (83, 26) before moving anything.
3. **Shape. A low mud wall stands in the foreground where the photo has open ground** (`today-day-r27`, left, x 0 to 350, with r27).
   It is a stump of the temenos at or near its inferred south corner.
   *Mend:* end the stump where the plan's drawing ends, or recheck the camera's place if the plan does have wall there.
4. **Shape and light. The south-west stair reads as a walled-up arch** (`today-day-stair` with w39, and `today-day-altar` with w32). In the photos the slot is a narrow dark passage
   with steps running under the arch and a second dark slot above. In the scene the opening is wider, and a pale brick wall fills the arch.
   *Mend:* set the back wall under the arch several metres deeper, narrow the slot, and darken its inside.
5. **Shape and surface. Palace and temple stumps look poured** (`today-day-p2`, `p3`, `palace-tombs`, `nusku-air`, `kiririsha`; compare r16 and the low walls in w36). They have wide, flat, evenly
   rounded tops, blurred brown spots and a pale frilled skirt along the foot. Real stumps are ragged, with broken edges and brick or mud courses showing.
   *Mend:* vary the top by whole courses, cut sharp breaks, drop the skirt, and replace the blurred spots with fine cracks and rubble.
6. **Surface. Ground and paving are too clean** (`today-day-altar`, `pave`, `palace-court`, `open` with w32, r01, r41). Crisp tiles with pale joints fade into smooth sand like a decal, and dark grid lines
   appear on every flat top (`head`, `kir-court`). In the photos single worn bricks lie sunk in cracked earth. The plain lacks brick scatter, and the mound carries loose slabs of one kind where w36 has creased earth and clods (`river-view`).
   *Mend:* mask the paving brick by brick with height, remove the grid from horizontal faces, add a brick-scatter layer, and replace most mound slabs by creases.
7. **Surface. The big walls of the complete city are blank** (`complete-day-court`, `p2`, `p3`, `temenos`, `se`). Palace courts are plain boxes with one stain texture, and the stages turn into horizontal streaks at mid distance.
   *Mend:* give each range its own height, wall rhythm and repairs within the evidence, and fade the brick texture to an even tone with distance.
8. **Shape and surface. Interiors and guardians near by** (`complete-day-storeroom`, `store`, `hall`, `tomb`, `griffin`, `bull` with `bull-livius.jpg`). Bricks beside the store stairs look several times too large, flames throw little shadow, and rooms are nearly
   empty. The bull's hump sits apart from a thin upright neck; the real one is massive and flows into it. The griffin's wings are stacked slats on a horse-like body.
   *Mend:* map indoor brick at 37 x 10 cm, thicken and lower the bull's neck, and model the wing as one curved surface with cut feathers.

Small: the inside of the altar niche's arch glows yellow against dark brick (`today-day-gate`), a surface or light fault: give it the same brick and shade as the niche.

## The new spots
- **altar**: drum, steps and niche have the right shape; too orange, and its bricks are too whole beside w32.
- **altar-stair, rooms, bay, room-a**: the order of bay and rooms agrees with f73. w37 and f73 show a much deeper, narrower stair well with rough brick edges than the scene.
- **r28**: path, gap and thicket are recognisable. The wall is too dark and too square, and the gravel too fine.
- **strip**: right idea and place beside f70. The arched brick top is good; its stepping is too regular.
- **w27**: the cut through the plinth is convincing. The dark box beside it hides the gutter mouth, and the photo's bricks are rounder with deeper gaps.
- **basin, nusku-air**: the bank's line follows `plan2.jpg` roughly. One smooth bowl stands for two lobes, the southern one with a ragged, bushy edge.
- **northhouse, northstore**: rooms agree with the plan as far as eye-level frames show; surface as finding 5.
- **walk, outside-sw, swhouse**: places agree with the plan. In `complete` the piers are bare blocks without a readable purpose.
- **gully, outerair**: believable landforms; no photo to test them.
- **meadow**: density is fair; r50 has darker, clumped growth and cracked bare earth between.
- **camp, camp-huts**: reed huts are the best of the camp. The tent close to the camera is a flat brown slab.
- **passage, susa**: gate masses follow the plan; long blank walls.

## Keep
- The terraces at the south corner, the saddle and the crest line: in the r27 blend they nearly coincide with the photo.
- The buttress rhythm, the brick of the first stage at 5 to 15 m, and the core brick with its arched top.
- The curve of the ring wall and the temenos' real, crooked line; the palaces' measured turns.
- The round altar's cut drum, the drains through the plinth, the reed huts, and the honest list of what is inferred.
