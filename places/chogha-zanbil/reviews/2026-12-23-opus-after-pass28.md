# Review after pass 28 (23 Dec 2026), commit fd48c06

By an independent `claude-opus-5-6` that did not build the scene. Judged from the frames of `rev28`, the photographs and the excavation plan;
earlier reviews, scores and the changelog were not read. The panorama r51 is not in `refs/` any more, so the classic view was judged against
r25, r26 (small panoramas) and r27. Frame names are without the ending; coordinates are the scene's (m).

## First: what is in the real place and not in the scene?
Only what neither "Known gaps" nor the greyed areas of the map name:
1. **The channel inside the temenos, south-east** (plan, `overlay`): two heavy bank lines from about (170, -16) by (153, 24) and (174, 42) to (187, 85), then a loop to
   about (171, 130) and (147, 98); a branch meets the temenos wall at about (203, 75). In `today-day-above` and `today-day-path` this ground is flat. Bank, gully or old
   trench: the plan does not say; it is the largest thing missing in the holy quarter.
2. **A block in the south-west court**, about 4 x 7.5 m, x -22.6 to -18.4, z 55 to 62, drawn as heavily as the altar; with it a small square at about (-11, 61.6) and a thin line
   from it to the ring wall. Not seen in `today-day-rooms` or `today-day-above`.
3. **Two straight, narrow stairs or ramps up the south-east terrace**, clear in r27 left and right of the heap of torn brick. The code speaks of "two small open stairs"
   there, but none can be made out in `today-day-r27`.
4. **Two short stubs on the outer side of the ring wall** near its west end, about x -63 to -56, z 70 to 75: none is recognisable in `today-day-above`; check.
5. A short cross wall outside the temenos at about x 212 to 223, z -6 (plan): small, use unknown.

## The scene over the plan
- Ring wall, temenos and palaces lie on the drawn walls within the reading error (about 0.5 m), save the places the README lists.
- Ziggurat: the known shift of 1.5 to 2 m is still there; the plan's south-west and north-east faces also run aslant to the red square (the lean in the code is not in this older overlay).
- Square temple in the west: the drawn north-east wall lies about 1.5 to 2 m further north-east than the scene's. Not listed.
- Small temple before the Royal Gate: size wrong, listed.
- `remains.js`, drawn over the plan for this review: strips, twelve piers, terrace lines and the three-toothed house all fall on their marks within about 0.5 m, the house's turn within about 1 degree. Good.

## Scores
### today
| Part | Realism | Accuracy | The one change that would raise it most (below 7) |
|---|---|---|---|
| whole | 6 | 6.5 | mend the foot of the mound in r27: ring wall, its gap, the gate (finding 1) |
| ziggurat | 6 | 6.5 | weathered torn band instead of cubes (finding 3) |
| gates and stairs | 6.5 | 6.5 | one narrow door and closed piers in the south-east gate (finding 1) |
| ring wall and courts | 6 | 6 | the wall's real height as seen from the plain, and the missing block (findings 1, 2) |
| temples | 6 | 6 | broken tops and lying brick instead of smooth clay swells |
| temenos wall | 6 | 6 | rounded, pale mud coat as in r28, not dark sharp boxes (finding 6) |
| outer wall and royal quarter | 5.5 | 6 | a crisp, gullied bank for the hollow (finding 5) |
| ground and plants | 5.5 | 5.5 | the channel, and ground texture that holds from 2 to 200 m (findings 2, 4) |
| night light | 6 | 5.5 | separate lamps with dark between them; no good night photo of the lamps was at hand, so accuracy is a guess |

### complete (against plan and excavation evidence)
| Part | Realism | Accuracy | The one change that would raise it most (below 7) |
|---|---|---|---|
| whole | 5.5 | 6.5 | break up the even, clean surfaces (finding 7) |
| ziggurat | 5.5 | 6.5 | uneven courses, repairs and stains by the spouts on the upper stages |
| gates and stairs | 6 | 6 | glazed frame set into the wall with a joint and depth, not laid on it |
| ring wall and courts | 6 | 6.5 | the south-west block; worn tracks in the paving |
| temples | 6 | 6 | roof life and used thresholds as the palaces now have |
| temenos wall | 5.5 | 6 | plaster in day-work patches, a worn foot |
| outer wall and royal quarter | 6 | 6 | trodden ground, rubbish and small sheds round the palaces, which stand on clean grass |
| ground and plants | 5 | 5.5 | paths worn into the soil instead of pale stripes (finding 4) |
| night light | 6 | 6 | light falling off from each fire: `complete-night-open` lights whole stages evenly without a source |
| interiors | 5.5 | 5.5 | goods and wear: hall, bench room and store are nearly bare |
| tombs | 5.5 | 6 | brick laid true to the vault with real joints; traces of burial on the bench |
| guardians | 5.5 | 5.5 | muscle and bone in the legs, a lion's body for the griffin (finding 8) |
| people and camp | 5 | 5 | cloth with folds and varied stances (finding 8) |

Not shown well enough: the glazed top temple from near (one frame, one door), the tomb stairs, the reservoir (no frame), the bodies of the outer wall's gate. They are not scored apart.

## Findings, worst first
1. **Foot of the ruin wrong in the solved view** (shape; `today-day-r27` against r27). In the photo the ring wall is a clear band about 22 px high at 1280 px, stepping up to about 35 px by the
   gate, with an open gap and blocks before the south-east stair. In the scene it is about 12 px, broken by the ground, without the gap. The south-east gate is about
   half as wide again as in the photo and shows two deep dark slots where the photo has closed brick piers. *Mend:* lower the plain before the wall or raise the wall till the band matches, open the gap
   on the line of sight, narrow the gate and close the slots.
2. **Missing things** (shape; plan): the channel, the court block and the two south-east stairs listed above. *Mend:* trace the channel into `land.js` as was done with `gully.js`; add the block low; make the two stairs stand out of the rubble with cheeks.
3. **Torn brick reads as piles of cubes** (shape and surface; `today-day-r27`, `today-day-torn`, `today-day-strip` against r27, web/f70). The photo has one slumped band with ledges, hollows and mud run over it, the
   bricks hardly told apart; in f70 the band by the narrow stair is almost all clay. *Mend:* one continuous eroded face with a brick normal map, loose bricks only at its foot, mud over two thirds of it.
4. **The ground is one blurred carpet** (surface; `today-day-r28`, `today-day-river-view`, `today-day-meadow`, `today-day-outer` against r28, web/w36, r27). Real: coarse pale gravel on the way, clods and broken brick, dry grass as standing tufts,
   crossing trodden paths, a strong temenos line. Scene: soft yellow and green stains, thin paths, few tufts. In r27's foreground nearly no broken brick shows. *Mend:* gravel and clod detail within 15 m, instanced dry tufts in the
   yellow patches, broken brick five times as dense there.
5. **The hollow of the royal quarter has a sawtooth rim** (shape; `today-day-basin`, `today-day-nusku-air` against `plan2.jpg`). Its place and outline are right, but the bank is a row of even triangular teeth from the grid, the floor an empty pale sheet. *Mend:* mesh
   strip along the bank line, side gullies of unequal length, runnels on the floor.
6. **Temenos stumps by the path too sharp, too dark, too many** (shape and surface; `today-day-r28` against r28). The photo has two long pale stretches with soft edges and a crumbling top, a narrow gap almost straight ahead; the scene has square dark boxes standing forward of each other,
   and the way passes left of the view's middle. The thicket and the outline of the mound are good. *Mend:* round the edges by 15 to 25 cm, use the pale mud colour, move gap and path to the photo's bearing.
7. **The finished buildings look freshly cast** (surface; `complete-day-wall`, `-air`, `-swhouse`, `-walk` against the brick of r04, web/w27). Bricks alike and machine-straight, plaster one tone, crenellations stamped, piers and small house plain boxes. *Mend:* vary brick length, colour and
   joint by course, repair patches, damp foot, rounded plaster edges, lean the crenellations a little.
8. **Guardians and people are dolls** (shape; `complete-day-bull`, `-griffin`, `-gate`, `-camp-in` against web/bull-livius). The bull's hump, back line, ears and folds now follow the photo; but its legs are smooth tubes, the head is short and blunt and the horns
   too small and straight. The griffin is the same horse-like body with a beak. People share one tube skirt and one shape. In `complete-day-camp-in` the camp is mostly bare ground. *Mend:* knees, hocks and hooves and a longer head; low, long lion's trunk with
   paws; skirts with folds and a hem that moves; hearths, bundles, animals and litter between the huts.

Smaller: the stair (`today-day-stair` against web/w39) has the right parts in the right order, but its arch is walled up in the scene and an open, dark passage in the photo, and the flight is lost in shadow below it. The round altar (`today-day-altar`
against web/w32) is close; its bricks should be more unlike and the court round it bare earth, not neat slabs. The bay and rooms (`today-day-rooms` against web/f73) agree in order and widths. The drain (`today-day-w27`) is right, but open at the top where w27 has a slab-like bridge at the back.

## Keep
- The outline of the mound in r27: stump, saddle, second top and crest lie within about 1 degree of the photo; also the stepped brick left of the stair and the plastered block above it.
- The north-west arch of core brick (web/f70), the altar with its niche, the rooms in the ring wall, the drain, the remains after the plan.
- In `complete`: the palaces' roofs, eaves, footings and doorways (`-roofs`, `-royal`, `-p3`), the glazed top temple, `-night-gate`, the reed huts.
