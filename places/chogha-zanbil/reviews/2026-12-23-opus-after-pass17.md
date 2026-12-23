# Independent review after pass 17 (commit d121f30)

Reviewer: `claude-opus-5-6`, did not build the scene; earlier reviews, scores and the changelog were not read. Frames: `rev17`, day 16:20 and night.
Method: frames looked at one by one beside the photos and plans. Offsets were read by eye off the 10 m grid (about ±0.5 to 1 m), not computed. r51 is
not among the local photos; the classic view was judged by r27.

## What is in the real place and not in the scene?
Missing from the scene **and** from both lists (README "Known gaps", `sitemap.js`):
1. A thick dark block on the line of the temenos' south-east wall at about x 200 to 210, z 80 to 90 (`plan1.jpg`, `overlay.jpg`), where the scene has bare
   ground (`today-day-above`). Tower, gate or wall end: not known.
2. A small comb-shaped mark, like house walls or trenches, at about x 83 to 89, z 135 to 143 (`overlay.jpg`).
3. The inside of the washed-out hollow: `plan2.jpg` shows two lobes parted by a bank, side gullies cutting back into the edge, and a darker southern floor.
   The scene has one smooth scoop with a faint step (`today-day-nusku-air`, `today-day-basin`).

The largest gaps already listed, and still the largest: the long north-west court structure, the rooms outside the south-west ring wall, the double-lined
channel by Palace I, the second temenos wall, the modern road, car park and guard buildings.

## Laid over the plan
| Thing | Offset seen | Listed already? |
|---|---|---|
| Temenos, north-east side, x -200 to -60 | centre line up to about 2 m off the plan's thick wall | yes |
| Temenos, south-east side, z -110 to -60 | 1 to 2.5 m inside | yes |
| Temenos, north-west side, z -60 to -10 | about 2 m outside | yes |
| Temenos, south corner | not on the plan, inferred | yes |
| Ziggurat square | 1.5 to 2 m north-east of the plan's; the overlay draws it unleaned, so its angle cannot be judged there; `today-day-above` shows the lean | yes |
| Small temple before the Royal Gate | 16 m built, 20.5 m on the map | yes |
| Ring wall, Palaces I to III | within about 1 m wherever the plan draws walls; completed corners of Palaces I and III are inferred | yes |

No new offset over 0.5 m or 1 degree could be shown with certainty from these pictures.

## Scores
Realism / accuracy. "Raise it" is the one change that would lift a score below 7 most.

### Today
| Part | R | A | Raise it |
|---|---|---|---|
| whole | 6 | 7 | rebuild the mound's surface (finding 1) |
| ziggurat | 6 | 7 | the same |
| gates and stairs | 6 | 6.5 | the head of the south-west stair after w39 (finding 2) |
| ring wall and courts | 5.5 | 7 | worn, rounded tops with a brick coping (finding 4) |
| temples | 5 | 6 | walls with broken courses instead of waxy banks (finding 5) |
| temenos wall | 5.5 | 6.5 | flat worn tops and square ends along its length, as in r28 |
| outer wall and royal quarter | 5 | 6 | remove the ground seam, then cut gullies into the hollow (findings 3 and 6) |
| ground and plants | 5.5 | 6 | grass in drifts and damp hollows after w36 (finding 6) |
| night light | 5.5 | 5 | visible lamp pools with fall-off; no night photo proves the scheme |

### Complete, about 1250 BC (against plan and excavation evidence)
| Part | R | A | Raise it |
|---|---|---|---|
| whole | 5.5 | 6.5 | age and unevenness on all large walls (finding 7) |
| ziggurat | 5.5 | 7 | the same |
| gates and stairs | 6 | 6 | uneven brick and worn step edges |
| ring wall and courts | 5.5 | 6.5 | softer plaster edges, less regular paving |
| temples | 5.5 | 6 | plaster relief and door frames; Kiririsha's court is four bare planes |
| temenos wall | 5 | 6 | wall feet that meet the ground (finding 7) |
| outer wall and royal quarter | 5 | 6 | roof edges, parapets and wear on the palaces' plain boxes |
| ground and plants | 5.5 | 5.5 | trodden ground round camp and gates instead of today's grass pattern |
| night light | 6 | 5.5 | light on the glazed gate frames and the guardians |
| interiors | 5.5 | 5.5 | more of the reported goods in the storerooms, and wear on their walls |
| tombs | 5.5 | 6 | vault bricks in real courses, with soot and mortar |
| guardians | 6 | 5.5 | sharper modelling of the griffin's wings, feet and head |
| people and camp | 5 | 5 | better faces, hands and cloth (finding 8) |

Not shown well enough: the south-west stair from in front (the altar hides its foot in `stair`), the tombs beyond one chamber, the storerooms' goods
(`storeroom` looks over them), the reservoir (no frame). Those scores lean on what the frames do show.

## Findings, worst first
1. **The mound looks like wind-blown sand.** Surface, partly shape. w36 shows clay in long eroded ribs with cracks, holes and beds of broken mud brick;
   `today-day-river-view`, `mound` and `top` show smooth dunes with a combed ripple and a few clean grey blocks lying on top. In outline, `today-day-open`
   has the south-west stump and the long crest of r27, but the crest is too even: r27, f70 and w35 have a small peak and notches.
   *Mend:* carve ribs and gullies down the slope into the mesh, bed the mud bricks in rows half sunk, drop the ripple, add the peak.
2. **The head of the south-west stair is wrong against w39.** Shape. In w39 a dark, deep passage runs up behind the arch, and the smooth plastered block
   stands clear on the skyline. In `today-day-stair` the arch reads as a shallow blind niche and the plastered band barely shows above the brick beside it.
   *Mend:* open the slot behind the arch to full depth, and raise and widen the plastered block until it matches w39 from the same spot.
3. **A straight seam crosses the plain by Palace I.** Surface or light, a plain bug. `today-day-royal` and `complete-day-royal` show a ruler-straight line
   with a change of tone just east of the palace, from the foot of the frame to the middle distance. It looks like the edge of the hollow's finer mesh
   (not checked in the code).
   *Mend:* share heights and normals along that edge and blend the shading over some 10 m.
4. **Tops of walls and terraces are wrong.** Surface and edges. In f73 and w37 the terraces are floored with large, irregular square slabs, the stair treads
   with square bricks, and the ring wall has rounded tops with a brick coping and dry grass. `today-day-rooms` and `altar-stair` lay the running bond of a
   wall face on terraces and treads, and `bay` and `room-a` have knife-sharp box edges. The layout of bay, rooms and openings does agree with f73.
   *Mend:* use the cracked court paving on every top face, and give the ring wall a rounded, uneven crest with a coping course.
5. **Ruined temples and palaces look like melted wax.** Shape and surface. `today-day-kiririsha` and `kir-court` have diagonal stripes on the plaster,
   creased hills on the walls and a small pyramid lying on the altar; `p2` and `p3` are smooth ridges. w36 shows low, broken wall stubs with sharp shadows.
   *Mend:* step the wall tops by courses, keep the bedding level, put fallen brick at the feet, remove the pyramid.
6. **Ground and hollow are camouflage patches.** Surface, and shape in the hollow. w36 has straw-coloured drifts, dark green in damp hollows and pale
   trodden paths; `today-day-air` and `above` spread the same small patches evenly everywhere, and the hollow (`basin`) is bare and smooth against `plan2.jpg`.
   *Mend:* drive the grass by slope and wetness from the terrain, and cut the side gullies and the dividing bank into the hollow.
7. **The complete city is too clean, and some walls do not meet the ground.** Surface, with one fault of shape. In `complete-day-open` and `se` the stages
   are flat sheets with even lines; in `complete-day-temenos` and `passage` the feet of the gate towers end in a sawtooth of steps above sloping ground.
   *Mend:* vary brick tone and joints by patches, add rain streaks and repairs, and carry every wall below the lowest ground at its foot, with a small earth bank.
8. **People and light give the picture away up close.** Surface and light. In `today-day-gate` and `complete-day-bay` faces are masks and clothes are smooth
   shells; shadow edges break into dots in `complete-day-passage` and `court`; in `today-night-open` the amber stops dead at the plinth.
   *Mend:* keep figures more than 6 m from the usual spots until the shared library has better ones, soften the shadow filter, and give each lamp a fall-off
   that also reaches plinth and court.

## The other new spots
- **altar** (w32): form, niche, two steps, posts and panel are right. The real niche is shallow with a brick back; the scene's is deeper. The paving round it is too whole.
- **altar-stair** (w37 mirrored): the cut drum, the platform and the slant of the straight wall agree with f73.
- **r28**: gap, square-ended wall, thicket and double-humped mound are there. In the photo the gravel runs straight at the gap; here it bends across the front of the wall.
- **strip** (f70): in the right place, but the cheeks are too neat and the rubble behind it is sand.
- **w27, plinth**: the slot through the plinth is right; its edges are too clean, and the lamp boxes beside it are plain black cubes.
- **pave**: slab size is plausible, but the slabs fade into sand like a decal instead of lying proud or broken as in w32.
- **outerair**: a believable bank, too even in height; the plan's separate thick pieces are listed as missing.
- **camp, camp-huts**: arched reed huts are convincing in form; mats and tent cloth are flat, and the ground between them bears no tracks.
- **susa, passage**: gate blocks and forewalls follow the plan; the surfaces are bare plaster.
- **p3-room**: a large empty court, four plain walls and a disc.

## Keep
The plan and its crooked lines; the ziggurat's set-backs and buttress rhythm; the torn brick band in `today-day-torn`; the altar's form; the bay and rooms
in the ring wall; the river and clay hills; the bull; the five-stage outline; the honest list of what is inferred.
