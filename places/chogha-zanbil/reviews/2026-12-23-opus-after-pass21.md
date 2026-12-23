# Review after pass 21 (claude-opus-5-6, did not build it), commit d484e5b

Judged from the frames in `.work/rev21/`; camera spots are in `.work/rev21.json`. Earlier reviews and scores were not read.

**Limits of this review.** r51 is not in `refs/`, so the opening view was compared with r27 (same corner, nearly the same direction). `overlay.jpg` is
older than the temenos line of this pass, so that line's fit under about 1 m could not be checked. The frames from above give 0.65 m a pixel: offsets
of 0.5 m cannot be seen in them. No contact sheet was made; about 20 photos were opened one by one. `complete-day-camp-in` shows open ground, not the
inside of a hut or tent: camp interiors are not judged.

## First: in the real place, not in the scene (and in neither list)
1. **The temenos' south-west wall between x -82 and -40** (today), drawn thick on the plan: finding 1.
2. **A low restored wall of fired brick with straight paved strips running from it through the grass** (w02, foreground, with the ziggurat behind).
   The photo does not say which building it is; the place has to be found first. No such restored brick footing stands in any frame.
3. **Torn, near-vertical brick core above the first terrace on the north-west** (f70, f80): the scene has a soft slope there (finding 3).
4. Clouds: r14 and r50 have them, every day frame has an empty sky. A choice of light, not a fault of the place.

What else I missed (road, fields, car park, offices, second temenos line, unknown small marks) is already in Known gaps or greyed on the map.

## From above, against the plan
| Thing | Result |
|---|---|
| Temenos, south-west side, today | **standing and lost stretches exchanged**: wall missing at x -84 to -36, standing at x -145 to -84; the plan has it the other way round |
| Temenos, other sides, gates, breaks on the north-west (z 88-108) and south-east (from z about 66) | agree within what the frame resolves, about 1-2 m |
| Ziggurat | north-east edge of the outline 2-3 m outside the plan's black square, north-west edge about 2 m; the south-west edge agrees. The plan's north-east face runs askew to the scene's square outline by a little over 1°. Known gap, still open |
| Ring wall | follows the plan within about 1 m |
| Small temple before the Royal Gate | known gap (16 against 20.5 m) |
| Royal quarter | Palaces I, II, III and the thick-walled building within about 1-1.5 m of the drawn walls. South-east end of Palace III and east strip of Palace I are completed beyond what is drawn, as the notes say |
| Remains (`remains.js`) | house, piers and terrace lines lie on the plan's marks within about 1 m. The use is not judged |

## Scores
| Part | today R | today A | complete R | complete A |
|---|---|---|---|---|
| whole | 6.5 | 7 | 6 | 6.5 |
| ziggurat | 6.5 | 7 | 6 | 6.5 |
| gates and stairs | 7 | 7 | 6 | 6 |
| ring wall and courts | 6.5 | 7 | 6 | 6.5 |
| temples | 6 | 6.5 | 5.5 | 6.5 |
| temenos wall | 6 | 5.5 | 6 | 6.5 |
| outer wall and royal quarter | 5.5 | 6.5 | 5.5 | 6.5 |
| ground and plants | 5.5 | 6 | 5 | 5.5 |
| night light | 5 | 4.5 | 5.5 | 5.5 |
| interiors | - | - | 5.5 | 5.5 |
| tombs | - | - | 6 | 6.5 |
| guardians | - | - | 5 | 6 |
| people and camp | - | - | 5 | 5.5 |

Night today: no photo proves the lighting (r18 left out as asked), so its accuracy is low for want of evidence, not for a proven error.

## Findings, worst first
1. **Shape: the temenos wall is removed where it stands.** `today-day-above`, `today-day-rooms` (gap right of the Susa gate) against the site plan
   (`overlay.jpg`; the same piece is on `plan2.jpg`). `lost()` in `enclosures.js:79` drops x -84 to -36.
   *Mend:* keep the wall at about x -82 to -40, drop about x -145 to -82 and the short gap x -40 to -22; read the ends off the plan again.
2. **Shape and surface: the mud top.** `today-day-r27`, `today-day-open` against r27; `today-day-river-view` against w36. In r27 the crest is a pale, smooth,
   washed back nearly as high as the stump; in the scene it is lower against the stump (about 0.90 of its height over the ground, photo about 0.97; read
   by eye, the two cameras differ), darker and lumpy. Near, the surface is a combed, fur-like streak with clean flat-sided blocks lying on it;
   w36 has rounded folds, cracks and half-buried mud bricks. *Mend:* raise the crest 1-2 m, smooth it at 1-3 m scale, replace the streak normal map by
   cracked mud, and sink the blocks two thirds deep with worn edges.
3. **Shape: the north-west above the first terrace.** `today-day-strip`, `today-day-outside-sw` against f70 and f80: a soft dune with scattered bricks where the
   photos show a steep, ragged face of broken brick courses, with the small stair cut against it. *Mend:* use the torn-band builder of the south-west (`today-day-torn`, which is good) here.
4. **Surface: ruined temples and palaces look poured.** `today-day-kir-court`, `today-day-p2`, `today-day-p3`, `today-day-nusku-air`: thick, round-edged slabs with
   swollen tops; w36 shows thin, crisp, broken walls with sharp shadows between small rooms. The tops near the temples rise in pointed dunes. *Mend:* narrower tops, steep
   sides, height noise in steps of a brick course and fallen earth only at the foot.
5. **Light: today's floodlight glows instead of lighting.** `today-night-open`, `today-night-gate`: all brick has one even amber from foot to top; mud, plinth and stair stay black
   next to it, with hard borders by material. *Mend:* light by distance from the lamp boxes with fall-off upwards, and let the same light reach mud, steps and plinth.
6. **Surface: the complete city is one stained plaster.** `complete-day-temenos`, `-passage`, `-susa`, `-court`, `-p3`: the same dark drips and brick-shaped scars at the same
   scale on every wall of a city in use; on the ziggurat (`complete-day-se`, `-swhouse`) broad vertical smears hide the brick courses. Round altars have bricks
   stretched into vertical streaks (`complete-night-court`, `complete-night-kiririsha`). *Mend:* cut stains by two thirds, tie them to spouts and wall feet, vary by building, map drums by arc length.
7. **Ground.** `today-day-meadow`, `today-day-above`, `complete-day-royal` against r50 and w36: grass drifts are flat green stains with thin tufts, evenly spread; r50 has a dense, dark, knee-high belt
   and dark dry litter, w36 yellow dry grass round the green. `today-day-r28`: the path is a smooth grey sheet, r28 loose gravel with ragged edges. In `complete-day-passage`
   and `-temenos` grass and black specks stand on a paved way in use. *Mend:* three grass kinds (dense green, yellow, dark litter), gravel stones near the path, no grass on used paving.
8. **People, guardians.** `complete-day-se`, `-ringwall`, `-camp-in`: stiff figures with smooth cone skirts, standing apart, few doing anything. The guardians are one flat
   blue by day (`complete-day-se`, `-walk`) and flat green at night (`complete-night-gate`), without glaze sheen or wear; the bull found is modelled in folds (bull-livius). *Mend:* folds and fringe
   in the skirts, groups with a task, and on the animals a glaze with darker hollows and a soft highlight.

## The spots asked about
- **stair** (w39): the best part of the scene: tower steps, arch, slot and plaster block are in the right order. Still different: the tower tops are too ragged, and the photo's courses are straighter, with even, deep joints.
- **altar, altar-stair, rooms** (w32, w37, f73, r01): drum, slanting wall, steps, bay and the two long rooms agree with f73. The tops carry a net of dark blotches that reads as a shadow, not as brick joints.
- **w27, plinth**: cut, gutter and ledge are right; the lamp boxes are plain black cubes. **strip**: the stair is there, its slope is not (finding 3).
- **basin, nusku-air** (plan2): bank and pale floor are in the right place; edges are too soft and the lobes are missing (known gap).
- **r28**: gap and level stumps are right; the thicket is too even in height and leaf. The mound is split by a deeper notch than in r28.
- **ne-gate** (r08, colours of that photo are false): the torn brick wall that crowns the photo is a lumpy mud bank in the scene. Which side r08 shows is not certain.
- **camp, susa, passage**: believable layout; the reed huts are the best thing in the camp. Passage: the gate's arch is half hidden, its towers are bare.
- **northhouse, northstore, swhouse, walk**: plan shapes only; plain, but honest for what is known. The walk's edges draw a thin black line in both eras.
- **p3-room, store, temple-b**: clean rooms with good lamp light; the walls show fine vertical lines and hair-like squiggles that repeat. **temple-a** is nearly empty and its tile pattern is cut off at the edges.

## The one change that would raise each score below 7 most
| Part | today | complete |
|---|---|---|
| whole | the mud top (2) | varied, cleaner walls (6) |
| ziggurat | the mud top (2) | visible brick courses instead of smears |
| gates and stairs | - | relief and depth on the bare towers |
| ring wall and courts | paving joints that read as brick on steps and tops | fewer stains, finer paving |
| temples | crisp thin walls (4) | façades that differ from temple to temple |
| temenos wall | the exchanged stretches (1) | stains tied to spouts |
| outer wall and royal quarter | crisp thin walls (4) | roofs with parapets, stairs and use instead of bare slabs |
| ground and plants | three kinds of grass (7) | trodden ground, no weeds on paving |
| night light | fall-off from the lamps (5) | pools of light round each fire, darker between |
| interiors | - | plaster without the repeated lines; more goods in Temple A |
| tombs | - | traces of use or burial, only as far as sources allow |
| guardians | - | glaze and modelled folds (8) |
| people and camp | - | cloth folds and people in groups (8) |

## Keep
The south-west stair and its towers; the torn brick band; the brick of today's lower stages; the rooms in the ring wall; the plan of the royal quarter; the drain cuts; the tomb vault; the reed huts; the honesty of the notes on what is inferred.
