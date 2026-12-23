# Independent review after pass 15 (commit da3e40a, 23 Dec 2026)

Reviewer: claude-opus-5-6, did not build the scene; earlier reviews, scores and the changelog were not read. Judged from the frames of
round 15 (`<era>-<day|night|phone>-<spot>`), the reference photos, `plan1`/`plan2` and the overlays. Camera spots are in the round's json.
`r51` is not in `refs/`; the classic view was judged against `r27`.

## First: what is in the real place and not in the scene?
Missing from the scene **and** from both lists (README "Known gaps", greyed areas of the site map):
1. **Two small buildings in the north corner of the city**, between the temenos and the outer wall: drawn in black on `plan2` at pixels
   (453, 190) and (505, 168), about x -360, z -140 and x -340, z -200 (converted by eye, ±40 m).
2. **The outer wall's standing pieces on the south-west.** `plan2` draws separate thick stretches with gaps between them (pixels 235-262, 722-758;
   293-322, 800-835; 358-415, 875-935). `today-day-outerair` shows one unbroken, evenly rounded bank.
3. **The gully that crosses that side** (`plan2`, from about 200, 900 past 360, 870 to 590, 960), lined with bushes. No frame shows it.
4. **The inner form of the washed-out hollow**: two floors, crisp edges and the branching trench at its head (finding 2). The hollow itself is there.

Missing but already listed, the largest first: the long structure of the north-west court, the small rooms outside the south-west ring wall, the second
temenos line, the double-lined way by Palace I, and today's car park and offices.

## Laid over the plan
Read off the overlays by eye, good to about 1 m. The overlays are from an earlier round.

| Part | Offset |
|---|---|
| Ring wall | within about 1 m all round; no turn seen |
| Ziggurat | square 1.5-2 m north-east of the drawn one (listed); drawn north-east and south-west faces lean 1-2° against the red square. The overlay predates or omits the lean given in NOTES, so this is not counted as a fault |
| Temenos, south-east side, z -110 to -60 | 2-3.5 m inside the drawn wall (listed as 1-2.5 m) |
| Temenos, north-east side, x -200 to -60 | up to 2 m (listed) |
| Temenos, north-west side, z -60 to -10 | about 2 m outside the drawn wall: **not listed** |
| Temenos, south corner | not on the plan; inferred (listed) |
| Palaces I-III and the pier building | within 1-2 m; no turn over 1° seen. The south range of Palace III goes beyond what is drawn (listed) |
| Temple of Nusku, outer wall, reservoir | not on either overlay: **not checked** |

## Scores (realism / accuracy) and, below 7, the one change that would raise each most

### Today
| Part | R | A | One change |
|---|---|---|---|
| whole | 6.5 | 7 | realism: the mound's surface and outline as in `r27` |
| ziggurat | 6.5 | 7 | realism: crusted, cracked mud with brick courses in place of smooth dunes |
| gates and stairs | 6.5 | 7 | realism: broken, uneven arrises on towers and treads (`w39`) |
| ring wall and courts | 6.5 | 6.5 | worn wall tops and hollow rooms behind the south-west wall (`w37`) |
| temples | 6 | 6.5 | flat-topped, broken wall stumps in place of draped mounds |
| temenos wall | 6 | 6.5 | set the north-west and south-east sides on the plan's line and roughen the tops |
| outer wall and royal quarter | 5.5 | 6 | the hollow's two floors, sharp bank and trench (`plan2`) |
| ground and plants | 5.5 | 6 | denser dry grass standing up from the ground, green gathered in the damp hollows (`w36`) |
| night light | 6.5 | 6.5 | lamps as pools with scalloped upper edges, brighter (`r18`) |

### Complete, about 1250 BC (against plan and excavation evidence)
| Part | R | A | One change |
|---|---|---|---|
| whole | 6 | 6.5 | a new-brick finish: tight joints, whole edges |
| ziggurat | 6 | 6.5 | the same; with the 11th-course band readable from the court |
| gates and stairs | 6 | 6.5 | the same, on towers and stair cheeks |
| ring wall and courts | 6 | 6.5 | rounder crenels and softer, hand-laid plaster edges |
| temples | 5.5 | 6 | thresholds, door frames, roof edges and use marks on blank court walls |
| temenos wall | 6 | 6.5 | correct the plan offsets above |
| outer wall and royal quarter | 5.5 | 6 | roofs with a slight fall, parapets round the courts, signs of use |
| ground and plants | 5 | 5.5 | palms with fine leaflets in place of saw-toothed strips |
| night light | 6.5 | 6 | light from the camp's hearths on huts, people and ground |
| interiors | 5.5 | 5.5 | fill Temple A and the stores, and hang door leaves |
| tombs | 6 | 6 | vault bricks laid as an arch ring, with soot and lime on them |
| guardians | 6 | 5.5 | the griffin's feet and the bull's head and legs (finding 6) |
| people and camp | 5.5 | 5.5 | varied, worn huts and more goods round them |

## Findings, worst first
1. **The mound is the wrong kind of surface, and its outline is too lumpy (shape and surface).** `today-day-mound`, `-river-view`, `-open`, `-r28`
   against `w36`, `r27`, `r28`. The photos show a crusted slope with long ledges, cracks, holes and mud bricks still lying in courses. The scene has
   soft, evenly spaced humps like dunes, with a few clean blocks lying loose on them. In `r27` a pale, fairly smooth crest rises again behind the
   stump and falls to the right; in `-open` it is a row of similar knobs. In `r28` the top is one broad plateau with a small notch; the scene shows
   two domes with a wide dip. *Mend:* model the crest line from `r27` and `r28`, cut stepped ledges along the brick courses, and add a cracked
   crust with half-buried bricks near the paths.
2. **The hollow by the palaces is one smooth saucer (shape).** `today-day-basin`, `today-day-nusku-air` against `plan2`, pixels x 1050-1230, y 690-1020.
   The plan shows a pale upper floor and a separate grey lower floor in the south with its own rounded edge, a crisp bank on the west, and a trench
   that forks at the head. In the frames the place and general outline are right, but the bank is a gentle slope, the second floor can hardly be made out
   and no trench is seen. The floor is also a plain tan with no cracks or silt lines (surface). *Mend:* trace both floors and the trench as break
   lines, steepen the west bank, and give the floor its own cracked-silt material.
3. **The brick of the new city is as worn as the ruin's (surface, complete).** `complete-day-gate`, `-altar`, `-bull`, `-top`: chipped edges, wide
   dark joints and nibbled corners on walls that should be new, even on the glazed temple. NOTES gives fired facing brick of 37 × 37 × 10 cm, but the
   11th-course band cannot be made out in these frames. Close up the bricks look soft and moulded in both eras; `w39` and `r40` have thin, tight,
   level courses. *Mend:* a second brick finish for `complete` with 5-10 mm joints, whole edges and a clear 11th-course tone.
4. **The south-west ring wall lacks its row of open rooms (shape, today).** `today-day-altar-stair` against `w37` and `f73`. The photos look down into a
   row of sunken rooms behind thin walls with rough brick tops, going on well to the side of the gate. The scene shows thick solid blocks with flat,
   sharp-edged tops; only two hollow rooms by the gate are seen in `today-day-above`. *Mend:* continue the rooms along the wall from the plan's
   openings, thin the walls, and break the tops. Part of this may be the listed "small rooms outside the ring wall": settle which.
5. **The plinth has an open black slit behind its lowered coping (shape, today).** `today-day-w27`, `today-day-plinth`, about x -52, z 21 to 30. Where the
   top courses are missing, a dark trench opens between the coping and the walk; in `w27` and `r40` the walk runs level to the edge. The drain
   itself is in the right place below the gutter, but in `w27` it is a narrow, ragged slot with bricks stepping down in it, not a clean box cut.
   *Mend:* fill behind the coping up to the walk, narrow the slot and set three or four broken bricks in it.
6. **Guardians: right animals, wrong details (shape).** `complete-day-griffin`: the feet are long, with toes like a person's; a lion's body needs round
   paws. The front half is swollen and the wings are small stacked slats. `complete-day-bull` against `bull-livius`: the photo's muzzle reaches
   forward from a thick, folded neck and the legs have marked knees; the scene's neck is more upright and the legs are smooth tubes. *Mend:* reshape
   paws, chest and wings; lower and lengthen the bull's head, add knees and hooves.
7. **Ground, grass and palms give the scene away (surface and shape).** `today-day-path`, `-temenos`, `-outer` against `w36`: the grass is a yellow stain on a
   flat surface with a few identical tufts; in the photo it stands in drifts and follows the damp hollows. `complete-day-temenos`, `-passage`,
   `-gateway`: palm fronds are saw-toothed strips and trunks are stacked cones; the paving before the Royal Passage ends in a straight edge
   on sand. *Mend:* clumped instanced grass near the paths, leaflet cards for the fronds, and broken paving edges with sand over them.
8. **Night light is too even (light).** `today-night-open` against `r18`: the photo has strong yellow-orange pools with curved upper edges on the
   third terrace; the scene lights every brick face alike, so it looks like a glowing material. `complete-night-open`: the camp and its people
   lie in the dark although hearths burn there by day. *Mend:* one falloff cone per lamp housing, higher peak and darker gaps; small warm
   lights at the nearest hearths.

## The new spots
- **altar** (`w32`): shape good: two steps, drum, straight cut, frame. The niche is too deep; in the photo it is a shallow blind recess. The paving round it
  is too whole: `w32` shows mostly bare earth and broken pieces.
- **altar-stair** (`w37`): today good in layout and in the slant of the cut. In `complete` the camera stands inside the vault's masonry and sees a wall: the
  frame **does not show the altar**, and nothing was scored from it.
- **stair** (`w39`): the stepped towers, arch and plastered band are there, but the altar hides the steps, so the stair was judged from `gate`. The plastered band
  is lower and less plain than the smooth block that stands above the brick in `w39`.
- **strip** (`f70`): right place, slope and width, with two cheeks. The slope beside it is smooth sand; in `f70` it is eroded brickwork with ledges (as finding 1).
- **r28**: path, gap in the wall, square ends and thicket all agree. The gate's dark stair slit, clear in the photo, cannot be seen in the scene.
- **river-view** (`w36`): river, woods, clay hills, temple ruin and forked path are in the right order. The ring wall seen at the photo's lower left is hidden
  by the mound, and the woods are separate blobs, not a continuous belt.
- **pave**: the best ground in the scene; the slabs are a little too regular. **outerair**: believable as a bank; see "missing", point 2.
- **camp, camp-huts, camp-in**: form of the huts convincing, but all are clean and alike. `camp-in` shows mostly empty ground.
- **susa, passage**: plan shapes right; large blank plaster faces with sharp corners. **se**: strong; the shaded face holds its detail.
- **p3-room** shows a court, not a room: bare but for an altar, a bench and an awning. **store** looks at an empty end wall.

## Keep
- The gate towers' stepped recesses and the torn brick band (`today-day-torn`), the best match to the photos.
- The plan work on the ring wall and the palaces.
- The approach in `r28`, the court paving, the bank of the outer wall, and the river view's composition.
- In `complete`: the massing, the south-east court with its platforms, the glazed door frames, the hall and tomb lamps.
- The clear labelling of what is inferred.
