# Review after pass 34 (commit b344f63f)

Independent reviewer, model claude-opus-5-6, 23 Dec 2026. Judged from the frames in `.work/rev34/`, the photos and the plan.
Earlier reviews, scores and the CHANGELOG were not read.

**What was looked at.** About 60 of the 120 frames, at full size, each part in at least one frame. Not opened, so not judged: today `gate` (day), `path`, `scarp`,
`scarp-near`, `top`, `wall`, `swwall`, `plinth`, `pave`, `altar-stair`, `room-a`, `court-sw`, `door` (desktop), `bank2`, `walk`, `outside-sw`, `swhouse`, `kiririsha`,
`outer`, `p2`, `p3`, `palace-court`, `basin`, `northhouse`, `northstore`, `ne-gate`, night `channel`, `court-sw`, `door`, `west`, phone `channel`, `court-sw`, `west`;
complete `altar`, `altar-stair`, `basin`, `bay`, `bench`, `camp-huts`, `court`, `court-sw`, `door`, `gateway`, `nebank`, `northhouse`, `northstore`, `nusku-air`,
`open` on the phone, `outside-sw`, `p2`, `p3`, `palace-tombs`, `passage`, `paths`, `plinth`, `ringwall`, `room-a`, `rooms`, `se`, `store`, `swhouse`, `swwall`,
`temple-a`, `top`, `walk`, `wall`, and night `gate`, `hall`, `kiririsha`, `susa`, `tomb`. Phone was seen in one frame only (`today-phone-door`). Offsets were
read by eye off the overlays (10 m grid), so about ±1 m; nothing was measured by machine.

## 1. In the real place and not in the scene
Missing from the scene, from README "Known gaps" and from the greyed areas of the site map:
- **A gully or channel through the temenos' south-west wall**, two bold dark lines at about x -130 to -110, z 125 to 215 (`overlay.jpg`). It lies in the
  gap of the wall between x -150 and -80. `today-day-above` has the gap and level ground in it. The plan does not name it.
- **The smooth plastered block on top of the south-west stair** (`web/w39`, `w40`, `w35`): a brick block stands there instead (finding 1).

Large things missing but already listed: car park, ticket and guard buildings, modern road, fields and orchards, double-lined way by Palace I, second temenos line, the
two blocks on the outer wall. In `today` the road and the guard compound are the largest: they are plain on `plan1.jpg`.

## 2. From above, over the plan
| Thing | Offset seen | Kind |
|---|---|---|
| Ziggurat | overlay square stands 2 to 3.5 m past the plan's north-east edge, most at the north corner; about 1 m past it at the south-east. It is an older copy without the 1.4° lean, so part of this may be gone | shape, known (1.5 to 2 m) |
| South doorway of the ring wall | on the plan's place, but in `r27` its gap shows at x 980-1008 of 1280; the photo's falls at about 1090-1107. That is some 2.5°, about 5 m | shape, known; plan and photo disagree |
| Temenos | the line runs on the drawn wall within what can be read, about 1 m; its south corner is not on the plan | shape, known |
| Ring wall | on the drawn wall within about 1 m; gate block at x 75 to 88 right | none found |
| Royal quarter | rooms and walls sit on the drawing; no turn over 1° seen; the south-east corner of Palace III is completed, not drawn | none found |
| `remains.js` | piers, terrace lines and house agree with the plan to about 1 m, as far as can be read; the house's -7° agrees | none found |

`r27` beside the photo: stump, outline of the crest, terrace heights and south-east gate fall within about 20 px of 1280 (0.5°). That is the best-fitting thing in the scene.

## 3. Scores
Realism / accuracy. Under 7: the one change that would raise it most.

### today
| Part | R | A | One change |
|---|---|---|---|
| whole | 6 | 7 | finding 2, the mound's surface |
| ziggurat | 6 | 7 | finding 1 for shape, 2 for surface |
| gates and stairs | 6 | 6.5 | finding 4 |
| ring wall and courts | 6 | 6.5 | finding 5 |
| temples | 5.5 | 6.5 | walls that differ in height with broken ends, as in r39, not one rounded profile |
| temenos wall | 6 | 7 | crumbled foot and fallen earth along the wall, so it stops looking set down on the plain (`temenos`) |
| outer wall and royal quarter | 5.5 | 6.5 | palace walls with fallen edges and earth in the rooms; now they are flat slabs of even height (`royal`, `palace-tombs`) |
| ground and plants | 6 | 6 | dry straw-coloured grass and several shrub sizes as in w36; now one bright green bush is repeated |
| night light | 6 | 5 | no photo proves the lighting; vary lamp strength and leave some out, the pools are too regular (`night-open`) |

### complete
| Part | R | A | One change |
|---|---|---|---|
| whole | 6 | 6.5 | finding 7, the light at night; by day, wear on the great walls |
| ziggurat | 6 | 6.5 | brick courses that still read from the opening view, where the walls look like smooth plaster |
| gates and stairs | 6 | 6 | depth behind the arch: it ends in a flat brown plane (`stair`) |
| ring wall and courts | 5.5 | 6.5 | fewer, uneven crenels and worn wall feet; now an even row of domes |
| temples | 5.5 | 6 | use marks and goods in the courts; `kiririsha` and `court-altars` are nearly bare |
| temenos wall | 5.5 | 6.5 | mud plaster with repairs and rain runs at the scale of the wall (`susa`, `temenos`) |
| outer wall and royal quarter | 5.5 | 6 | trodden ground and yards round the palaces; they stand on empty grassland (`royal`) |
| ground and plants | 5.5 | 5.5 | trampled, darker soil in the camp and at gates; the ground is one tone (`camp-in`) |
| night light | 5 | 5 | finding 7 |
| interiors | 5 | 5.5 | finding 8 |
| tombs | 5.5 | 6 | one lamp with real falloff; the vault is evenly orange (`tomb`) |
| guardians | 5.5 | 6 | the bull's own head: finer muzzle, eye, longer horns, as in bull-livius |
| people and camp | 5 | 5 | cloth with folds; robes are smooth tubes (`stair`, `gate`) |

## 4. Findings, worst first

1. **The top block is brick; it should be smooth mud plaster.** `today-day-stair`, `head`, `torn`, `r27` against `web/w39`, `web/w40`, `web/w35`. The photos show a
   smooth block with a level top in two or three upright faces, paler than the brickwork. The scene has a stepped brick block, and brick closes the slot under it. It is on the skyline of the classic view.
   *Shape and surface.* Mend: replace the block with two flat plastered faces, level on top, and keep brick only in the block to its left.
2. **The mound looks like soft dunes.** `today-day-mound`, `head`, `river-view`, `se2` against `web/w36` and r27. The photo shows a hard, cracked crust in long ledges, with brick-sized slabs
   breaking out in rows and small dark holes. The scene has round bumps of one size, dark blotches with no form under them, and thin flat wafers that seem to float (`river-view`).
   *Mostly surface; the outline is good.* Mend: ledges along the old courses, cracks in the normal map, and thick blocks sunk two thirds into the slope instead of wafers.
3. **The shaded south-east side reads as one flat red-brown wall.** `today-day-r27`, `open`, `gate-se`, `se-gate` against r27 and r41. In the photos every bay of the first terrace is parted by a dark
   upright line and the brick is a duller brown. In the scene the lines nearly vanish and the brick is more orange. *Surface and light; the buttresses are there.*
   Mend: darken the re-entrant corners by ambient occlusion that does not depend on the sun, and take some red out of the brick.
4. **Gates: earth-coloured wedges in the niches, and a blank panel over the flight.** `today-day-stair`, `gate-se`, `se-gate` against `web/w39`. Tall grey-brown slivers stand beside the stair on both gates; the photo has
   stepped brick there. The south-east flight ends in a smooth grey panel. The side blocks of the outer steps end flush with the plinth; in w39 they
   stand about a metre above the steps beside them, and the slot over the arch is deep and dark. *Shape.* Mend: cut the mud mesh out of the gate passages, close them with brick, raise the side blocks and deepen the slot.
5. **The temples' court does not yet look like r39.** `today-day-court-nw` against r39. The fallen brick is a carpet of angular stones; the photo has broken courses lying in flat steps.
   The jar is a round tub; the photo's is squarish, broad at the shoulder and narrow at the foot. The paving shows as neat tiles with dark outlines; in the photo a few worn slabs
   just break the earth. *Shape for rubble and jar, surface for paving.* Mend: lay the rubble as tilted runs of whole bricks, remodel the jar on a rounded square, fade the paving's joints.
6. **Foreground stones and shrubs give the picture away.** `today-day-open` against r41, `r27` against r27. The photo's field is dense small broken brick mixed with gravel. The scene has fewer, larger, sharp-edged
   pieces of one colour on smooth ground, and round pebbles that sit on top of it. *Surface and scatter.* Mend: three sizes with most under 10 cm, sunk by half, and gravel in the ground texture between them.
7. **The complete city at night is lit by nothing one can see.** `complete-night-open`, `night-terrace`, `night-court`. The stages are an even dark brown; the fire bowls leave hardly a pool on wall or
   floor, while white robes glow. The upper stages can now be told apart, only just. No photo exists; judged against README's "the walls are lit from them". *Light.*
   Mend: stronger, shorter pools at each bowl on wall and paving, and robes lit by the same light as the ground.
8. **Interiors are clean boxes.** `complete-day-storeroom`, `hall`, `tomb`, `temple-b`, `p3-room`, against NOTES (stage rooms, tombs). One storeroom wall is raw, very large brick beside plaster. The hall's
   vault has a stretched texture. The spot `p3-room` shows a court, not a room, so Palace III's rooms are not judged. *Surface and furnishing.* Mend: plaster all storeroom walls, map the vault along its curve, and
   put the reported grain, timber and pottery where the storeroom view shows them.

## 5. The new spots in short
- `r28`: gap, level wall ends and thicket agree with the photo. The path should be coarse pale gravel, not smooth sand.
- `altar` (w32): steps, niche and frame right; bricks too even.
- `strip` (f70): the stair is in the right kind of place; its cheeks look new. The arched core brick above it is good.
- `w27`: the cut is right in kind; in the photo it is narrower, half filled, with displaced bricks.
- `rooms`, `bay` (f73): the bay, bench and room openings agree. The photo's tops are broken paving; the scene's lattice of blurred lines is too coarse.
- `river-view`, `nebank` (w36): hills, ravines and river convince in layout; the woods should be a continuous belt, not single balls.
- `nusku-air` (`plan2.jpg` was not opened): hollow and bank read as washed out, but the floor is one smooth sheet; its lobes and side gullies are a listed gap.
- `west`: the bent court wall and two piers agree with the plan. Wall tops too smooth.
- `gully`, `channel`: believable; the bushes in the gully are too alike.
- `high`: the layout agrees with the plan; grass patches are scattered evenly like a pattern.
- `yard`, `camp`: good grouping. Striped, wavy patterns on the tent cloth; faceted red bundles.
- `roofs`: believable, but the roofs and the walls are one colour.

## 6. Keep
- The outline of the mound and terraces in `r27`, and the camera solved for it.
- The south-east gate's place and flat towers.
- The plan work: ring wall, temenos, royal quarter, western temple, small remains.
- The torn brick band in `torn` and the arched core brick in `strip`: the most convincing surfaces here.
- The ravines behind the north-east wall, and the approach in `r28`.
- The listing of what is inferred.
