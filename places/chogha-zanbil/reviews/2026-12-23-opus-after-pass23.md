# Chogha Zanbil: independent review after pass 23

Version 56e2919, reviewed 23 Dec 2026 by `claude-opus-5-6`, which did not build it. Judged from the still frames in `.work/rev23/`, the reference
photos, the plan (`plan1.jpg`, `plan2.jpg`) and the two overlays. Earlier reviews and scores were not read. The scene was not walked. The photo r51 is not
in `refs/` any more, so the classic view was judged against r27 and r50.

## 1. What is in the real place and not in the scene

Only what is missing from both the README's "Known gaps" and the greyed areas of the site map. Places away from the ziggurat were read off `plan2.jpg`
at 1.09 m a pixel, turned to the scene's axes; Palace I and the north house fall within about 5 m that way, so read them as ±5 to 10 m.

- **The line of bushes along the south-western gully.** On the aerial view the gully from about (290, 400) to the outer wall is a dark string of shrubs.
  The bed in `today-day-gully` is bare.
- **The stream bed with shrubs that passes the reservoir** on the west (plan2 pixels 20,480 to 410,230).
- **The straight embanked road in the north-west** (plan2 pixels 200,220 to 340,30; about x -560, z -20). README lists only the road to the palaces.
- **The old mud brick showing in the mound** (w36): tilted blocks, broken courses, holes and undercut ledges. The scene has smooth ribs and a few loose boxes.
- Smaller: a faint dashed line at about x 130 to 165, z -30, and a mark at about x 238, z -15 to -8 outside the temenos. Use unknown; list them or leave them out on purpose.

**Largest gap already listed:** the car park, ticket office, guard buildings and modern road. A visitor sees them today.

## 2. The scene over the plan

| Thing | Offset | Remark |
|---|---|---|
| Ziggurat, outline of the base | 1.5 to 2.5 m on the north-east and south-east, about 1 m on the south-west | already listed as open; the drawn faces also run 1 to 1.5° off the red square, which is drawn without the scene's 1.4° lean |
| Ring wall | under 1 m where it can be read | the red line cuts the corners of the curve in the north-east by up to about 1 m |
| Temenos wall | under 1 m along most of its length | the south corner is inferred, as stated |
| North-western and eastern temples | about 1 m or less | the third eastern temple's south end is completed beyond the drawing |
| Temple before the Royal Gate, west temple | 16 m instead of 19 to 20.5 m a side | already listed |
| Remains south-west of the ring wall | within about 0.5 to 1 m | piers and small house in `remains.js` agree with the drawn blocks in place and size |
| Palaces I, II, III and the thick-walled building | within about 1 m | Palace III's south range is completed, as stated |
| **Reservoir** | **about 25 m** | scene (-418, 170); on plan2 about (-435, 194). Not listed. Check against map data before moving it |

## 3. Scores

Halves allowed, the lower one when in doubt. The last column names the one change that would raise a score below 7 most.

### Today
| Part | Realism | Accuracy | The one change |
|---|---|---|---|
| whole | 6.5 | 7 | mound and ground surfaces (findings 1 and 3) |
| ziggurat | 6.5 | 7 | broken mud brick and gullies on the mound |
| gates and stairs | 6.5 | 6.5 | the plastered block's colour and the depth behind the arch (finding 2) |
| ring wall and courts | 6.5 | 7 | worn, chipped top edges with dry grass, as in w37 |
| temples | 6 | 6.5 | sharper wall stumps; they now read as dunes |
| temenos wall | 6 | 7 | an irregular top and foot instead of one smooth extruded profile |
| outer wall and royal quarter | 5.5 | 6.5 | a crisp, undercut bank round the washed-out hollow |
| ground and plants | 5.5 | 6 | break up the blotches seen from above; dry grass between the green |
| night light | 5.5 | 5.5 | fewer, uneven lamps; no night photo proves the present arrangement |

### Complete, about 1250 BC
Scored against the plan and finds. Much of what stands above the first stage can only be plausible, not proven.

| Part | Realism | Accuracy | The one change |
|---|---|---|---|
| whole | 6 | 6.5 | wear, dust and tone differences between the stages |
| ziggurat | 6 | 7 | brick relief and joints that survive at 30 to 150 m |
| gates and stairs | 6 | 6.5 | a true vault ring and reveal behind the glazed frame |
| ring wall and courts | 6 | 7 | paving with worn, uneven bricks; the grid is too regular |
| temples | 5.5 | 6.5 | roof edges, drains and door frames in the bare court walls |
| temenos wall | 5.5 | 7 | mend the stepped foot (finding 5) |
| outer wall and royal quarter | 5.5 | 6.5 | roofs with parapets, hatches and stairs instead of flat slabs with pale squares |
| ground and plants | 5.5 | 5.5 | trodden ground near gates and camp; varied palms |
| night light | 5.5 | 5.5 | light that falls off from each fire (finding 7) |
| interiors | 5 | 5.5 | plaster and brick at true scale, with soot (finding 6) |
| tombs | 5.5 | 6 | brick laid as a vault ring by ring, with an end wall in bond |
| guardians | 5.5 | 6 | the bull's joints, dewlap folds and worn glaze from the museum photograph |
| people and camp | 5.5 | 5.5 | cloth with folds; varied poses and figures |

## 4. Findings, worst first

1. **The mound's skin is wrong up close (surface, partly shape).** `today-day-river-view`, `today-day-head`, `today-day-ne-gate` against w36. The photo shows
   cracked mud, tilted blocks in broken courses, holes and ledges. The scene shows even ribs, leopard-like brown spots and a few sharp-edged boxes.
   *Mend:* replace the spots with slope-driven colour, cut ledges along brick courses into the height field, and half-bury clusters of eroded blocks.
2. **The head of the south-west stair does not match (light and surface, partly shape).** `today-day-stair` against w39. The plastered block is grey and
   streaked; in the photo it is the same warm brown as the brick, plain, with a thin cap, and lower than the brick to its left; here it stands level or slightly higher.
   Behind the arch the photo has a deep dark passage; here it is a sunlit brick face.
   *Mend:* tint the plaster to the brick, drop the block by about half a metre after checking the eye point, and darken the passage behind the arch.
3. **The plain looks like camouflage from above (surface).** `today-day-above`, `today-day-air`, `today-day-nusku-air` against plan1 and w36. Hard-edged
   blotches of one size cover everything, and the grass drifts show parallel stripes in `today-day-gully` and `today-day-royal`.
   *Mend:* mix three scales of variation steered by slope and hollows, soften the edges, and remove the stretched noise from the grass colour.
4. **The core brick on the north-west is a row of thin stepped panels (shape).** `today-day-strip`, `today-day-outside-sw` against f70 and w35. The photos show
   one heavy torn mass with deep vertical breaks and a ragged arched top. The scene has regular small steps and pale vertical seams between panels.
   *Mend:* build it as one thick body with irregular broken courses and 0.3 to 1 m of depth variation, which also removes the seams.
5. **The foot of the complete temenos wall steps and shows sand wedges (shape).** `complete-day-temenos`, `complete-day-passage`, `complete-day-susa`. Each
   wall piece ends at its own level, so the foot forms a saw-tooth against the ground with pale triangles between. No photo applies; it is a building fault.
   *Mend:* carry every piece at least 0.5 m below the lowest ground along it and drape one continuous low bank over the joint.
6. **Interiors look like modelling clay (surface and light).** `complete-day-storeroom`, `complete-day-store`, `complete-day-hall`, `complete-day-tomb`. Wall
   relief is far too coarse, the same hair-like crack repeats, lamps are identical blocks and the brick is perfectly regular. In the tomb the end wall's brick
   smears into long bands. The w39 brickwork is the measure for the bond.
   *Mend:* quarter the relief's scale and depth, drop the crack stamp, add soot above lamps, and map the tomb's end wall with whole bricks.
7. **Night light is uniform (light).** `complete-night-open`, `today-night-open`. Whole terraces glow orange with equal scallops while the ground stays
   nearly unlit, and the guardians in `complete-night-gate` turn into flat dark shapes. No night photo supports either arrangement.
   *Mend:* let brightness fall with distance from each fire, vary the fires, and give the ground and guardians their share of the same light.
8. **The washed-out hollow has a soft, dune-like edge (shape).** `today-day-basin`, `today-day-nusku-air`, `today-day-royal` against plan2, pixels x 1050-1230,
   y 690-1020. The drawing and aerial view show a crisp, dark, indented bank with side gullies. The outline's place is right; its section is not. (The
   missing lobes and side gullies are already listed.)
   *Mend:* use a finer mesh along the bank with a near-vertical upper face, a short scree and small notches.

## 5. The spots asked about

- **Mound outline, `open` and `r27` against r27.jpg:** good. The stump on the left, the dip, the long crest and the dark torn edge on the right are all there, and
  the heights agree within a few per cent of the monument's height. The crest is a little too flat, and the right-hand edge too rounded.
- **From the west, f70, w35, w40:** the two tops and the saddle can be recognised in `today-day-outside-sw`, but the saddle is narrower and the
  northern top rounder than the pointed one in the photos. No frame repeats the photos' spots, so this is less certain.
- **`r28`:** the gap, path and thicket are right. The gate's dark slot in the south-east face does not show, the thicket is one even hedge, and the gravel
  reads as rippled sand.
- **`altar` against w32:** steps, niche and board are right. The niche's raised frame hardly shows, and the drum's bricks are too clean. The lines have one
  slack rope where the photo has thin wires.
- **`altar-stair`, `rooms`, `bay`, `room-a` against w37 and f73:** the bay and the rooms agree in number, order and openings with f73. In `room-a` the opening, bench and back wall are clear; the
  crack lines repeat from wall to wall.
- **`strip`:** the stair is in the right place on the rubble; its cheeks are too regular.
- **`w27`, `plinth`:** the slot is right. The dark boxes on the plinth look like lamp housings placed at every gutter; they draw the eye.
- **`pave`, `walk`:** the broken-up paving works. On the walk, round blobs in the brick pattern look like cobbles and are wrong for square brick.
- **`meadow`, `river-view`:** the grass is better in tufts than from above, but lacks the straw-yellow of w36. River, woods and hills are convincing in kind;
  the hills are too evenly rounded.
- **`outerair`, `gully`:** believable banks, but no brick, bushes or broken ends.
- **`northhouse`, `northstore`, `swhouse`, `outside-sw`:** places agree with the plan. The complete small house is a plain box with two doors.
- **`camp`, `camp-huts`:** the reed huts are the best of the camp. In `camp` a tent post and cloth fill the right third with stretched texture.
- **`passage`, `susa`:** layout right; finding 5 spoils both.
- **`se`:** good composition; the shaded face loses nearly all brick relief.
- **`p3-room`:** the spot shows a court, not a room. It is large, clean and nearly empty.
- **Phone, both eras:** the monument fits, with a great deal of empty sky and ground.

**Not opened, so not judged.** Today: `gate` by day, `wall`, `top`, `palace-court`, `scarp`, `path`, `outer`, `p2`, `northhouse`. Complete: `wall`,
`palace-tombs`, `court-altars`, `ringwall`, `swwall`, `bench`, `p3`, `altar`, `paths`, `nusku-air`, `plinth`, `rooms`, `bay`, `room-a`, `northstore`, and at night
`court` and `kiririsha`. The reservoir has no frame of its own.

## 6. What to keep

- The mound's outline in the classic view, and the torn brick band under it (`torn`).
- The ring wall's rooms and bay, the cut altar, and the steps before the gates.
- The plan of the royal quarter and the small remains.
- The brick of the complete ziggurat at 5 to 15 m (`bull`, `stair`) and the glazed frames.
- The reed huts, and the way inferred things are marked in the README and notes.

## 7. Camera spots

All spots are in `.work/rev23.json`; use the same ones next time. Worth adding: one frame from f70's spot and one from w35's, one of the reservoir, and one inside Palace III.
