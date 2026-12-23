# Review after pass 22 (live version c492721)

Independent reviewer, model claude-opus-5-6; did not build the scene, did not read earlier reviews or the changelog. Judged from the still
frames in `.work/rev22/` (`<era>-<day|night|phone>-<spot>.jpg`), the photos in `refs/`, the plans `plan1.jpg` / `plan2.jpg` and the two overlays.
Camera spots: `.work/rev22.json`. Nothing was run, so walking, frame time and the console are not judged. r51 is not in `refs/` any more; r27 was used for the
classic view. 87 of the 107 frames were opened; the 20 not opened are listed at the end.
The scores below were fixed before the rows were appended to SCORES.csv; while appending, the rows of pass 21 came into view by mistake. No score was changed after that.

## 1. What is in the real place and not in the scene?
Only things missing from both README "Known gaps" and the greyed areas of `sitemap.js`:
- **A row of blocks in the south-west court, before the plinth.** The plan (`overlay.jpg`) has solid marks at about z 54 to 61: one at x -23 to -19, others near x -12 to -5
  and 4 to 12, one near x 22. The middle ones may be the stair's cheeks and altar steps; the outer two match nothing in `today-day-rooms`, and `courts.js` has only four jars there, at z 67.4.
- **Lines in the east of the temenos:** a dotted line at about x 105 to 110, z -180 to -130, and short pieces at about x 195 to 205, z -145 to -130. The greyed `ne-lines` area
  (x 145 to 165) does not cover them. They may be trenches: put them on the map as unknown.
- **The high coursed cliff of core brick above a gate** (r08, left part of f70). Present as a lower wall with an arched top on the north-west, absent above the north-east gate (finding 1).
- **Pits, broken shoulders and fallen brick round the south-west stair** (w37, f73): see finding 2.
- **Complete era:** apart from the two northern buildings and the camp, the ground inside the walls is empty. The evidence is thin, so this is a remark, not a fault.

## 2. The scene over the plan
| Thing | Offset read | Verdict |
|---|---|---|
| Ziggurat square | about 1.5 to 2 m north-east of the drawn square; the drawn north-east side also runs aslant to the red line | over 0.5 m and over 1°; the shift is listed. The overlay shows a straight square, so the 1.4° lean stated in NOTES cannot be confirmed from it |
| Small temple by the Royal Gate | 16 m against 20.5 m | listed, still open |
| Ring wall | on the drawn line as far as the picture can be read (about ±1 m) | good |
| Temenos wall | on the drawn line within its thickness; the south corner is not on the plan | good |
| Today's gaps, south-west side | scene about x -157 to -79 and -35 to -20; plan about -155 to -82 and -40 to -24 | within reading error (±4 m) |
| Today's gap, north-west side | scene about z 95 to 110; plan about z 88 to 108 | the near end looks some 7 m late; reading error ±4 m, so check it in the numbers |
| Palaces I, II, III, thick-walled building | walls and rooms on the drawing within about 1 m; Palace III's south-east end is completed beyond the drawing | good |
| `remains.js` | strips, twelve blocks, terrace lines and the turned house agree with the plan to about 1 m | good; heights are free |

`*-day-above.jpg` is a perspective picture: offsets under about 2 m cannot be read from it.

## 3. Scores
Realism / accuracy, 0-10. For every part with a score below 7, the one change that would raise it most.

### Today
| Part | R | A | The one change |
|---|---|---|---|
| whole | 6 | 6.5 | rebuild the mound's outline and surface (finding 1) |
| ziggurat | 6 | 6 | the same |
| gates and stairs | 6 | 6.5 | broken shoulders, pits and a dark deep slot at the south-west stair (finding 2) |
| ring wall and courts | 6.5 | 7 | crumbled, uneven wall tops in place of smooth rounded ones |
| temples | 6 | 6.5 | wall tops worn flat and broken as in w36, not dune-shaped |
| temenos wall | 6 | 6.5 | level the tops by the path and make the gravel way as wide as in r28 |
| outer wall and royal quarter | 5.5 | 6 | sharp banks and ravines in place of soft swells (finding 6) |
| ground and plants | 5.5 | 6 | break up the green patches (finding 5) |
| night light | 5.5 | 5 | fewer, uneven lamps and lit loose bricks (finding 4); no sure night photo exists, so accuracy cannot go high |

### Complete, about 1250 BC
| Part | R | A | The one change |
|---|---|---|---|
| whole | 5.5 | 6.5 | brick that keeps its courses and varies with distance (finding 3) |
| ziggurat | 5.5 | 6.5 | the same |
| gates and stairs | 6 | 6 | depth, joints and wear at the door and its glazed frame |
| ring wall and courts | 5.5 | 6.5 | paving with single worn bricks, not a soft grid |
| temples | 5.5 | 6.5 | shape at the wall tops and doors: now flat planes with holes |
| temenos wall | 5.5 | 6.5 | mend the stepped soil at the foot (finding 7) |
| outer wall and royal quarter | 5.5 | 6 | roofs with edges, drains and use, now one flat sheet |
| ground and plants | 5.5 | 5.5 | trodden ground round camp and gates; no fresh bushes against the city wall (`susa`) |
| night light | 5.5 | 5 | light that falls off from each fire; now walls glow evenly and the ground is flat brown |
| interiors | 5.5 | 5.5 | smaller brick scale and real plaster; the hair-like curls and vertical stripes read as a texture fault |
| tombs | 5.5 | 6.5 | finer vault brick, soot, dust and a lamp one can see |
| guardians | 6 | 6.5 | thin, uneven, crackled glaze, not smooth plastic; a sharper muzzle and eye (`bull-livius.jpg`) |
| people and camp | 5 | 5 | cloth with folds and less uniform bodies; tents with sagging cloth and round poles |

The evidence for the camp, the glaze's colours, the dress and all fires is marked as inferred in the README; their accuracy scores are held down for that reason.

## 4. Findings, worst first
1. **The mound is wrong in outline and in surface. Shape first, then surface.** r27 has a clear peak right behind the plaster block, a notch, then a long smooth slope of pale mud; `today-day-r27` and
   `today-day-open` show a level ridge hardly higher than the block. Seen from the approach (r28, r50) the top is one broad mass ending in a steep cliff at the north; `today-day-r28` shows two rounded humps with a
   deep dip. In w36 the surface is large smooth flows with cracks and half-buried mud bricks; `today-day-mound` and `today-day-head` are covered in small sharp lumps of one size, with loose blocks lying on top.
   In r08 a tall coursed brick cliff stands over a gate; `today-day-ne-gate` has blotched mud there (which gate r08 shows is not certain).
   *Mend:* fit the crest to the outlines in r27, r28, f70 and w40 together, drop the lump noise to a third, sink the blocks half into the mud.
2. **The south-west stair lacks its depth and ruin. Shape.** In w39 the slot is narrow and nearly black, with the arch standing free before a rising flight; in `today-day-stair` the arch is wide, lit and seems filled with a
   brick face. w37 and f73 look down on broken shoulders, projecting headers, fallen bricks and deep pits on both sides; `today-day-rooms` and `today-day-altar-stair` show flat slabs with straight edges.
   *Mend:* narrow and deepen the slot, step the shoulders brick by brick, open the side pits and scatter fallen brick on them.
3. **The complete ziggurat reads as a plain model. Surface.** `complete-day-open`: huge even faces, identical bays and a brown cast. Close by (`complete-day-wall`, `complete-day-gate`) the new stains appear as rectangular patches and
   vertical bands with straight edges, which no wall has. Compare the brick-by-brick colour change in w39. *Mend:* drive the stains by gutters, ledges and height with irregular edges, and vary tone per brick, not per block.
4. **Night of today: too even, and black specks. Light.** `today-night-open`: every bay has the same scallop of amber, all faces are equally bright, and the loose bricks on the rubble and mound turn into black dots. r18 was not used.
   *Mend:* give the loose bricks the same lamp light as the mud under them; vary lamp strength, aim and spacing and leave some bays dark.
5. **The spring grass is flat green paint from any height. Surface.** `today-day-air`, `-above`, `-basin`, `-outerair`: smooth olive blobs with clean edges. In w36 and r50 grass is broken, mixed with yellow straw and
   dark weeds, and follows damp hollows and paths. *Mend:* break the mask with fine noise, mix in straw colour, and place it by the hollows of the terrain.
6. **The hollow, the gully and the outer wall are too soft. Shape.** `plan2.jpg` (x 1050 to 1230, y 690 to 1020) shows a crisp, notched bank with side gullies; `today-day-nusku-air` and `-basin` show a smooth edge with regular
   teeth and a nearly bare, single-toned floor. In `today-day-gully` and `-outerair` the outer wall is a rounded dyke without any brick or broken face. The missing lobes are listed; the softness is not.
   *Mend:* a finer mesh along the bank, a steep upper face with ravines, and torn faces on the three thick pieces of wall.
7. **Floating battlements, slits and seams at the walls. Shape.** `complete-day-gateway`: left of the gate two strips of crenels hang in the air beside the outer wall's towers, with sky under them (also seen small in
   `complete-day-basin`, right). `today-day-bay`: pale slits stand open where the bay's side walls join. `complete-day-passage` and `-temenos`: the soil against the walls ends in saw-like steps, and black flakes lie on the paving (birds' shadows or stray faces, the still
   does not tell). *Mend:* put wall under the tower crenels or drop them, overlap the joining walls by 0.1 m, let the soil strip follow the ground's height at every vertex; find the flakes by hiding birds and litter in turn.
8. **Small faults at the altars and in the palace court. Shape and light.** `today-day-swwall`: a pale sliver of the niche's raised frame sticks out from the round altar's edge. `complete-night-court`: the row of jars
   by the far door in `complete-day-court` cannot be seen at night. In `today-day-rooms` the four water jars seem to hover above their shadows.
   *Mend:* clip the frame to the drum's curve; check the jars' night material; sink the jars into the paving.

## 5. The new spots in short
- **strip** (f70): right idea and place, two cheeks and a straight run; its bricks are too clean and it sits on the torn band like a ladder.
- **w27, plinth:** the drain is right in width and place. The photo's slot is dark at the top and has broken edges; here it is a clean cut.
- **rooms, bay, room-a** (f73, w37): plan, openings and bench agree with both photos. Good. The tops are too smooth and rounded.
- **altar** (w32): the best match of all; the niche in the photo is narrower and shallower, with the frame less raised.
- **r28:** gap and thicket are right. The photo's gravel way fills the foreground and is far wider, and the deep dark gate recess in the ziggurat's face is missing from the frame.
- **pave:** convincing at a glance; the cracks look drawn with a pen.
- **river-view** (w36): river, woods and hills are right in kind. The hills are too alike and lack creased ravines; the foreground is finding 1.
- **northhouse, walk, swhouse, outside-sw:** follow the plan. In `today-day-swhouse` the house itself is not in view, so today's house was judged from `outside-sw`.
- **susa, passage, camp, camp-huts, se, p3-room** (complete): sound layouts. The huts are the best of the camp; the near tent in `camp` has a flat smeared cloth and a square post.

## 6. What to keep
The plan of ring wall, temenos and palaces; the first terrace's buttress rhythm and brick size; the round altar with its posts and panel; the bay and rooms in the ring wall; the torn brick band (`torn`, `strip`);
the wall gaps and stumps of the temenos; the bull's build; the reed huts; the honest marking of what is inferred.

## 7. Not judged
Frames not opened: today `kir-court`, `p2`, `palace-tombs`, `scarp-near`, `top`, `wall`; complete by day `altar-stair`, `bench`, `northstore`, `nusku-air`, `outside-sw`, `p2`, `p3`, `palace-tombs`, `plinth`, `ringwall`,
`room-a`, `swwall`; complete by night `hall`, `kiririsha`. The first stage's stores and the tombs were seen from one or two spots each, so those scores rest on little.
