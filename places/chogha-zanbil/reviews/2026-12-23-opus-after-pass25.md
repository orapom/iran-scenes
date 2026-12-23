# Review after pass 25 (Opus 5.6, did not build the scene)

Commit 44ea279, frames `.work/rev25/`. Earlier reviews, scores and the CHANGELOG were not read.

**Limits of this review**
- r51 (the classic panorama) is not in `refs/`. The classic view was judged against r25, r26 and r27 instead: the same side of the mound, but not the solved camera.
- About 70 of the 107 frames were opened, all by eye. No image tools were available, so nothing was laid over or measured by program; sizes read off photos are ±10 %.
- `today-swhouse` shows only open ground and the ring wall, not the house; the house was judged from `outside-sw`. No frame seen shows the reservoir. `complete-stair` is a third covered by the altar's top.
- r18 was not used for the night.

## 1. What is in the real place and not in the scene
Most of what is missing is already in README "Known gaps" or greyed on the site map. In neither list, by eye on the plan:
- **A broad dark band inside the north-west part of the temenos' north-east wall**, about x -195 to -110, z -165 to -145 (`overlay.jpg`). It may be a bank, a trench or shading: check it on the plan and list it.
- **A broken line of dashes** at about x 103 to 110, z -190 to -130, west of the eastern temple row (`overlay.jpg`). The listed "wall lines in the north-east" lie elsewhere (x 145 to 165, z -115 to -85).
- **The earth heap outside the ring wall in w40** (foreground right, about man-high). It may be old excavation spoil that has since gone: check a recent photo before building it.

In `complete` nothing large that the plan proves was found missing beyond the listed gaps.

### The scene from above over the plan
| Thing | Difference | Known? |
|---|---|---|
| Ziggurat, north-east side | scene's edge about 3.5 m outside the plan's at the north corner, 1.5 to 2 m at the east corner; so the plan's side runs about 1° aslant to the scene's line | the 1.5 to 2 m is listed; the larger gap at the north corner is not |
| Ziggurat, other sides | within about 1 m | - |
| Ring wall, temenos | on the drawn line to about 1 m by eye; no new offset can be named with certainty | five places listed |
| Small temple before the Royal Gate | 16 m instead of 20.5 m | listed, still open |
| Palaces I to III | outlines on the drawn walls, no turn over 1° seen | - |
| Paving round the north-western temples | ends in a sharp spike at about x -83, z 84, with a hard drop along its west edge; the plan has no such edge | **new** (finding 5) |
| `remains.js` | walk, piers, terraces and house agree with the plan's marks to about 1 m by eye | - |

## 2. Scores
Realism / accuracy, 0-10. "Raise" is the one change that would help most, for any part with a score below 7.

### Today
| Part | R | A | Built % | Raise |
|---|---|---|---|---|
| whole | 6 | 6.5 | 85 | the mound's shape and surface (findings 1 and 2) |
| ziggurat | 6 | 6.5 | 95 | carry the torn brick band along the whole east crest |
| gates and stairs | 6.5 | 6.5 | 95 | lower the inner jambs and darken the slot, after w39 |
| ring wall and courts | 6 | 6.5 | 90 | the ring wall's brown and its brickwork, after w35 |
| temples | 5.5 | 6 | 85 | replace the melted dune tops by flat broken wall tops |
| temenos wall | 6 | 6.5 | 85 | one worn, level top with an eroded face, as in w36 |
| outer wall and royal quarter | 5 | 6 | 75 | a crisp, gullied bank for the hollow |
| ground and plants | 5.5 | 6 | 80 | real gravel, and dark dry litter between the grass |
| night light | 6 | 5 | 90 | fewer, uneven lamps; no night photo proves the present scheme |

### Complete, about 1250 BC
| Part | R | A | Built % | Raise |
|---|---|---|---|---|
| whole | 5.5 | 6.5 | 85 | break the clean, even wall faces and edges |
| ziggurat | 5.5 | 6.5 | 95 | brick courses that hold at a distance instead of brown blotches |
| gates and stairs | 6 | 6 | 95 | wear on the steps and depth in the glazed frame |
| ring wall and courts | 5.5 | 6 | 90 | uneven paving with dirt and wear |
| temples | 5.5 | 6 | 85 | fittings and wear in the bare courts |
| temenos wall | 5.5 | 6.5 | 90 | softer, irregular mud-plaster edges and crenels |
| outer wall and royal quarter | 5 | 6 | 80 | life and use in the palaces' courts and on the roofs |
| ground and plants | 5.5 | 5 | 80 | trodden ground round the camp and gates |
| night light | 6 | 5.5 | 90 | light that falls off from each visible fire |
| interiors | 5.5 | 5 | 85 | plaster without the stretched vertical streaks |
| tombs | 5.5 | 6 | 85 | true brick courses on the end wall and vault |
| guardians | 5.5 | 6 | 90 | matt, worn glaze and sharper modelling |
| people and camp | 5 | 5 | 85 | cloth with folds, more varied figures |

Most heights, roofs, fittings, dress and the camp are inferred (README says so), which caps the accuracy of the complete era.

## 3. Findings, worst first

1. **Shape: the torn brick band on the east crest is far too short.** In r25, r26 and r27 a dark, ragged brick band runs under the crest for about 28 % of the first stage's visible width. In `today-open` and `today-r27` it is a lump of about 10 % at the right end, and pale mud lies where the band should be.
   *Mend:* carry the torn band west along the south-east crest to about three times its length, falling in height, with the mud set back above it.

2. **Shape and surface: the mound looks like sand dunes with loose chips.** w36 shows long, firm ridges with cracked mud-brick courses breaking out of them; r27 shows broad smooth slopes. `today-river-view`, `today-mound` and `today-head` have evenly spaced soft humps, wind ripples and flat angular plates that seem to float.
   *Mend:* fewer, longer ridges running down the slope; drop the ripple; replace the plates by rows of half-buried mud bricks along the ridges.

3. **Surface: the ring wall is too pale and pink, so it falls away from the ziggurat.** In r27 and w35 it is nearly the same brown as the ziggurat, with brick showing in large areas. In `today-open`, `today-r27` and `today-ringwall` it is a light, smooth band with small repeated brick patches.
   *Mend:* bring its lit colour to the measured `#876144`, and show whole stretches of brick next to whole stretches of mud.

4. **Shape and light: the south-west stair recess.** In w39 the inner jambs stop well below the outer towers, and the passage behind the arch is narrow and nearly black. In `today-stair` the inner jambs rise almost as high as the towers, and the sun lights the steps and wall behind the arch.
   *Mend:* cut the inner jambs to roughly the arch's crown plus 1 m, add the broken arch springers above, and darken the passage. Part of the light difference is the overcast sky in w39.

5. **Shape: floors and paving with false edges.** `today-northhouse` shows bare ground cutting through the hall's paving along a straight diagonal. In both `above` frames the paving by the north-western temples ends in a spike, and `today-air` shows a dark drop along its west edge. `today-kiririsha` shows a smooth grey striped strip behind the temple, which looks like the same drop.
   *Mend:* press the terrain below every floor, and let the paving fade into the ground along the walls the plan draws.

6. **Surface: wall tops and altar steps look like cobbles.** w37 and f73 show square bricks, cracked and broken at the edges, with earth between. `today-rooms`, `today-head`, `today-strip` and `today-kir-court` show rounded pale stones in a dark, blurred grid, cut off dead straight at every step.
   *Mend:* use the court's cracked square-brick pattern on all tops, with broken outer edges and loose bricks along them.

7. **Surface and shape: the approach.** r28 has a wide path of coarse pale gravel up to a gap between long, low, earth-topped walls, and a thicket of uneven dark trees. `today-r28` has a smooth grey, road-like strip, wall blocks with a dark plinth line, and an even green hedge.
   *Mend:* pale buff gravel with visible stones and a ragged edge, no plinth line, and uneven crowns in a greyer green.

8. **Surface, complete era: everything is new, clean and even.** Judged on its own terms, not against the ruin: in `complete-open` the bricks turn into brown blotches at a distance; `complete-court` and `complete-p3-room` are bare boxes with one round platform; `complete-hall` and `complete-northhouse` have streaks stretched down the plaster; the end wall in `complete-tomb` has bricks drawn out into boards.
   *Mend:* fix the texture scale on vaults, end walls and plaster first, then add wear at doors, wall feet and the paths people take.

## 4. What to keep
- The rooms and the open bay opposite the stair: `today-rooms` agrees with f73 in order and in which wall pieces are longer.
- The round altar on its two steps with the slanting straight wall (w32, f73).
- The drain through the plinth (`today-w27` against w27) and the narrow stair up the rubble (`today-strip` against f70).
- The stepped brick skyline left of the stair and the plaster block above it (w39).
- The palace plans on the excavation plan, and the clear labelling of what is inferred.
- The bull's hump, neck folds and stance (`complete-bull` against bull-livius).
- The view over hills and river in `today-river-view` as a layout; its hills are lower and rounder than in w36.
