# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: opens without a standstill, the picture the same
- **Changed:** the build stops after every part (and within the land, the grove, the birds and the falling water), so the page goes on while it opens. "How far from this line, this outline?" was asked a million times with a square root for every side: now one root for the nearest, and none at all where the place's box is out of reach (`field.js`).
- **Measured** (emulated phone, processor slowed four times): longest stop 7.8-8.6 to 0.52 s, first picture 8.6-9.6 to 6.3-6.7 s.
- **Checked:** every shape equal by checksum; seven views, day on a computer and night on a phone, equal but for clouds and flying birds. Nothing new was built, so no review.
- **Left:** the falling water looks for the rock step by step (0.35 s at the desk).

## 2026-12-25: jumps on the map without a standstill (shared work, not a pass of the scene)
- Parts made when a visitor comes near go through one queue (`nearPart`, `src/parts.js`), 10 ms a picture; Salman Park's ground (`salman-ground.js`, 10.3 s in one piece at a slowed processor) is made in slices. Same pictures as before at the
  opening and three spots over the park, desktop and phone (clouds aside). Longest stop over two jumps 13.9 to 3.6 s.
- Reviewed: compared point by point with the live version (`tools/same-view.mjs`); no scores, nothing was built.
- **Left:** `build` is not a generator: 8.5 s in one piece at the opening. Trees outside the view cast no shadow into it: a shadow at the edge comes and goes with the moment the shadow picture was drawn.

## 2026-12-23: independent scores after pass 8
- An Opus 5.6 worker that did not build the scene scored 27 parts (`reviews/2026-12-23-opus-scores-8.md`, `SCORES.csv`): whole 6 / 6.5, as after pass 7. Halal-Haram Hole 6.5 / 6.5 (was 6 / 6.5), car park 6 / 6 (5 / 6),
  upstream valley 5 / 4.5 (4.5 / 5), twin cave 5 / 6 (5.5 / 6.5). Parts nobody touched moved by up to a point too, so steps of half a point say little.
- **Next, worst first:** the wood is too open (the satellite shows closed crowns from the car park to the pool); jagged light and shadow triangles on the twin cave at 5 m; near rock too smooth and cream; the lot, garden and houses west of the
  promenade; streaked black and white flowstone and tufa at the waterfall and the geese pool; frame time on a quiet machine (last measured 7.98 ms by day, goal 6).

## 2026-12-23: pass 8, second part: crust, cars, mountains, ruin
- **The hole's crust** (`rock-material.js`, `crust()`): the noise had been laid on the wall from one side and drew out to hair wherever the rock turns away; it is now read in space, in no direction. By night a dark veil dims the lamp-lit slope in the opening.
- **Parked cars** come from the shared library (`parked.js`); this scene's own `cars.js` is deleted. Same places; wheels and shadows on the ground, day and night looked at.
- **Mountains outside the gorge** (`hillside()`): grey-brown, with dark cliff bands across the slope and joints between them, after the satellite picture and salman-park-of-kazerun-14.jpg; the lens-shaped spots are gone.
- **The ruin** (`ruin.js`): more, angular stones that sit in the bank without gaps; brown soil on its hill. Still a low bank with stones, not a close-packed dry wall.
- **On the map in grey:** the small park with its round middle and the houses west of the promenade.
- **Not solved: the straight-edged light and dark triangles on the twin cave from 5 m.** Not the cause: the coarse rock's shadow (they stay with shadows and sun off), a second surface, the near mesh. Two causes of such edges in the rock's colours were mended
  (dark runs and wide patches now follow the smooth normal), which did not remove these.
- **Speed:** the hole's look is drawn only on the triangles beside it. No gain can be shown on a busy machine (README.md, "Frame time"); goal of 6 ms not reached.
- **Times:** 19:34 to 20:38. **Reviewed by:** the builder on pictures and the orchestrator (the crust); no scores yet. **Left:** the triangles above, frame time on a quiet machine, small pale flakes where the hole's mesh meets the main rock.

## 2026-12-23: pass 8, first part: the Halal-Haram Hole after its photo and clip
- The opening seen from inside is a flat, pointed eye with a thin layered upper lip and glaring daylight; through it one sees trees and rock, no longer the mast and the town. The groove above is a ragged, sooty hollow that runs into its corner; the wall
  round it has a crust of broken scales, pits and rubbed tops in brown and rust (its first version looked combed like hair and was not published) and slanting slots in groups; by night the opening only glimmers; outside a broken dark hollow under a slanting lip in flaked rock, moss above. Still passable both ways (walked with real keys).
- The row of black openings above the big cave's hood is gone: the photos show unbroken rock there.
- The opening view draws 829 000 triangles instead of 988 000: far ridges, town and hills are cut into pieces and only those in the picture are drawn (`sectors.js`); the hole has a light mesh beyond 12 m. It looks the same.
- **Left:** the place of the hole is still a reading of photos; frame time not measured again yet.

## 2026-12-23: pass 7, repairs after the review
- **Shards at the fork, gone** (`land.js`): they were squares of the coarse land along x 240, where the two baked rocks meet: 8 m triangles from the bed to the brow, on both sides of the line. Once the upstream rock has come, none is drawn there between z -108 and 108.
  Checked: 147 456 points from above between x 226 and 262, z -128 and 128, none without ground.
- **Parked cars on the ground** (`cars.js`, `west-plan.js`): set by the heights under their four wheels, 3 cm lower; a contact shade under body and tyres, laid on the asphalt; the body now casts from its upper side, as the floor pan lay within the shadow
  map's bias. Five cars moved: two had stood behind others with their tails beyond the asphalt's edge, three reached over it.
- **"Torn sheets" at the big cave's jamb: nothing changed.** The spot `opening-rock,floor-2m` (30,48.1,-49.5) lies inside the jamb, 0.28 m behind its surface, and `blockedAt` is true there: one sees the rock's back. From `jamb-4m`, which stands free, no loose sheet was found.
  The next review should move that spot; the row is left as it was.
- **Checked:** fork near, from upstream and from above, the hollow, cars by day and night, opening view day and night; console clean; check-places clean. **Left:** small thin rims of rock (a hand or two) high on the south wall by the seam; cars are still this scene's own simple ones.
- **Reviewed by:** the builder only, on pictures before and after; no new scores.

## 2026-12-23: pass 7, second part: what was new made sound
- **Times:** pass 7 ran from 15:23 to 18:32 (three builders one after the other); this part from 17:15. Scored by an independent worker (`reviews/2026-12-23-opus-scores-7.md`).
- **Scores, before to after (realism/accuracy):** whole 6/6 to 6/6.5; new: hole 6/6.5, upstream valley 4.5/5 (flat pale shards at the fork); big cave outside 5.5/5.5 to 6/6, inside 5.5/5 to 5.5/6; opening rock 6.5/7 to 6/7. Mean change of the 8 older
  parts worked on +0.06/+0.44, of the 16 not touched -0.03/+0.25 (the scorers' own spread).
- **Found and mended:** the visitor's lamp deep in the big cave never gave light (it was added before the shelter was multiplied in); patches that came back in rows on the slopes upstream; the hall by Abshar Street had a mint-green
  roof; the map's jump to the geese stood behind the terrace wall.
- **Speed:** the hole, the lamp and the upstream slopes are now compiled only into the rock that lies there: 0.2 ms less by day, 0.1 by night, the pictures unchanged. The opening view is still **slower than before pass 7**: day 7.3 ms against 6.6, night 8.1
  against 7.4 (README.md, "Frame time").
- **Documents:** NOTES.md "Upstream valley", "Ruined enclosure", "Abshar Street"; README's parts, inferences and frame time; SOURCES.md.
- **Checked:** opening view day, night, desktop, phone; hole, cave, upstream valley, ruin, hall and geese by day and night; the hole walked with real keys both ways and from the cave's lip, the southern branch 151 m up from the slot; the ways to the
  ruin, its inner enclosure, the saddle, the northern branch and the hollow above the slot by search on the scene's own ground, not with keys; 48 000 points in the hole, the slot and upstream, none without ground; console clean; check-places clean.
- **Left:** the 0.7 ms above and the 6 ms goal; the crust round the hole is rougher and redder in the photo and the lens's upper edge more layered; a small hook on the overhang of the big mouth; a frame from above laid over the satellite picture for the new
  parts; the northern branch above (399,-110) could not be reached by the way tried; the shared cars (`src/lib/cars.js`) instead of this scene's own; the garden west of the promenade and the houses between park
  and town are not built and not yet on the map in grey.

## 2026-12-23: the Halal-Haram Hole, the valley upstream, the ruin (first part of pass 7)
- **Halal-Haram Hole, new** (owner's wish): the narrow way through the west jamb of the big cave's mouth in its real shape, after a clip of somebody passing through it and `cave.jpg`: bright slanting lens, dark groove, bend, worn
  edges, pale recess with moss outside. One can walk through it both ways; on the map by name with a jump. Its place is our reading of photos (NOTES.md, "Halal-Haram Hole"). Left: the photo's crust is rougher and redder.
- **Upstream valley, hollow above the slot, ruined enclosure, new:** the gorge goes on beyond the bend; its rock is fetched when somebody comes near.
- **Opening view:** no more hole and splinter in the slab, the hanging tooth nearly gone, herbs laid along the photo's lines of sight, the twin cave's right mouth wider.
- **Also:** seam and tongue over the big cave's mouth gone; geese swim instead of lying in a flying pose; Salman Park's play group and benches; Abshar Street, a hall on it and the house in the yard.
- **Flags:** all reference photos looked through again, no flag in any of them, none built.
- **Checked:** opening view day, night, phone; hole day and night; five places upstream; walk through the hole with real keys; map check and console clean. **Left:** speed (about 6.9 ms by day against the goal of 6), a full round of the upstream ways.

## 2026-12-23: the visitors' account (`about.js`)
- New page `tang-e-tikab/about/`, Persian and English: what the place is, what rests on evidence, what is assumed, what is missing, and the story of the Halal-Haram Hole with its sources.
- **Left:** its lists of what is missing change when the hole's real passage and the upstream valley go live.

## 2026-12-23: pass 6, the opening view after its photo, Salman Park
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores-5.md` opened this pass; an independent scorer closed it (`reviews/2026-12-23-opus-scores-6.md`).
- **Scores, before to after:** whole 5.5/6 to 6/6; opening rock 6/5.5 to 6.5/7; plaza 5.5/5.5 to 6/6.5; new: Salman Park 5.5/5.5. Big cave outside fell, 6/6.5 to 5.5/5.5 (seam and hanging tongue over the mouth). Mean change of the 9 older
  parts worked on: realism and accuracy +0.28 +0.17; of the 14 not touched: +0.07 -0.11. About 172 minutes. Weakest: people and birds 4.5/5 (the geese lie on the water in a flying pose).
- **Opening view:** the photo's camera solved again on points that lie on the plaza (NOTES.md, "The opening photo solved again"): 2.7 m lower and further south-west than thought. Cave lip, stair head, slab and its brow
  re-made with it; plaza, cabins, mast and jamb now stand within about 30 px of 1280 of the photo, and the metal stair lies outside the frame, as in the photo. Worn slab with cracks, pits and earth pockets, herbs in
  their places, the near relief also at the opening spot.
- **Salman Park, new:** stone stair from the boulevard, paved place with brick lines, tiered curved seats, wavy benches, round playground, palm promenade, football pitch, bowl of earth, four small courts, walled orchard,
  lawns, 770 trees crown by crown, a date palm as a new kind, lamps, palms lit green and yellow by night. The round blue "pool" of the task is a playground: 18 photos and the satellite agree. The night
  fountain of `tange-tikab-in-kazerun.jpg` does not fit here and is left out (NOTES.md).
- **Small ones:** no camouflage patches on the mountain from the air; the straight seams at x −208 and x −640 broken up; grove lamps white with a green tinge instead of yellow-green; the cliffs by night two to three times brighter,
  yellow; trees by the metal stair stand on the lowest ground under them; the cliff beside the south path meshed finer (0.36 m instead of 0.7) instead of the straight joint; edgings of the north park in one piece with mitred corners.
- **Checked:** ray test, 40 698 points over the gorge and 134 460 over the rest of the bounds, none without a surface; in the caves 4 points without a floor (1 before) at the back wall of the big one. Walks with real keys: from the big cave's
  lip down the stair to the plaza; square to park; car park over the stone stair to the place; place to promenade and along it; courts; south path in two legs. Two longer walks stopped short: one hugged the park's outer bound at (−16,485), one
  stopped at (−24.8,68.3) on the south path; the same ways in shorter legs arrived. Day, night, desktop, phone; no console errors; every jump of the map ends on free ground; check-places clean; frame from above on the satellite picture.
- **Speed:** opening view **slower**: day 6.6 ms, before 5.8; night 7.9, before 6.5 (taken before the last savings; a later try, 8.8 against 7.3, on a busy machine) (README.md, "Frame time"). The new view shows more near rock; the park costs nothing there. Cheaper crack drawing, a smaller near zone and coarser trees brought
  it down by day from 7.0; splitting far plain and town into sectors gave nothing and was dropped.
- **Checked again by the orchestrator** on the merged build: frames by day, night, phone and from the air; walks of 200 m (place to the end of the palm promenade) and 36 m (opening spot down to the plaza); console clean. Frame time could not be
  confirmed: the computer was too busy (least value 10 ms at a load of 59), so the builder's numbers stand.
- **Seen and open:** a sharp-edged hole and a white splinter in the foreground slab, a flat hanging tooth on the big overhang's edge, herbs that look cut out (next pass).
- **Left:** the 0.8 ms above; from high up the park's trees and orchard are missing until one comes near; the park's inferences (NOTES.md); the street round the park; upstream valley, ruin; the parapet and the broken block are darker than in the photo.
- **For the scorer:** `score-spots.csv` still has the old camera for photo 1. The new one: 31,46.1,−44.4, bearing 180.1, pitch −4.73, vertical angle 91.1° at 4:3 (1280×960).

## 2026-12-23: pass 5, the north-west half of the park and the promenade
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores-4.md` opened this pass; an independent scorer closed it (`reviews/2026-12-23-opus-scores-5.md`).
- **Scores, before to after:** whole 6/6 to 5.5/6. New: north park 5/6, promenade 5.5/6.5. Big cave outside 6/5.5 to 6/6.5, inside 5/5 to 5.5/5.5. Mean change of the nine older parts this pass
  worked on: realism 0.0, accuracy +0.11; of the twelve it did not touch: -0.17 and +0.04 (the scorers' own noise). A wider place, not a finer one. About 108 minutes.
  Found and open, the worst first: the opening view hides the plaza that fills the middle of the photo behind a bulging rock floor, and the metal stair's landing stands there instead.
- **New, all to its crooked outline on the satellite picture:** the promenade of Abshar Boulevard (474 m: raised strip with 67 lamps, gutter, tiled walk with its grooved strip, middle beds, second way, bed and drain),
  after the two night photographs; the turning place at its north-west end; the lane and the small white building on the town's side. In the park the long way at the mountain's foot, the wide way,
  the second one, the links, nine lawns, 29 picnic platforms and a ring of round slabs, the storm ditch, the narrow strip with its track, 526 trees each where its crown is seen, a new kind (pine), blocks
  and scrub at the slope's foot. Behind the lane the works' halls and, in the quarters south-west, houses along the mapped streets (until now bare ground).
- **Walkable** from the gate's car park to the north-west end and back; bounds and site map widened.
- **Playground:** the invented swings, seesaw and arch are gone: the satellite shows one group in the middle of the mat, so there stands one group of towers with pale roofs, bridge and slides. Shade trees crown by crown; three lamps.
- **Big cave:** the face no longer stands back in a V: it goes out over the lip as a roof, so that the slope is unbroken from above. The opening is higher, the rib between the halls set back; from inside the main mouth is one eye.
  A cement step at the stair's head (inference). The stair does belong in the view of photo 1; why the photo lacks it stays open (NOTES.md).
- **Small ones:** grass gives way to gravel towards the slot instead of ending in a line; cars stand on their wheels on the sloping asphalt; the geese are white; lanterns light crowns and grass in the grove by night; kerbs keep
  their corners; the town's plain is no longer drawn as rock; two slits of sky between the sheets of land closed.
- **Done differently:** the trees were not placed by chance within outlines but found one by one in the picture by a script (dark against their surroundings): 526 crowns in a minute, and the frame from above lies on the picture.
- **Checked:** ray test (105 891 points over the bounds, none without a surface); ten walks with real keys, among them 985 m in one go: car park, promenade, turning place, wide and long way, lane, car park; metal stair to the inner hall, lip
  to west hall. Not walked again: coffee house, slot, south path. Frames from 2 km up over the satellite picture; day, night, desktop, phone; no console errors; site map check and check-places clean.
- **Speed:** opening view not slower (day 5.79 ms, before 5.93; night 6.72, before 6.83); first download 2.52 MB compressed, before 2.47. Among the pines 7.3 ms: over the goal.
- **Left:** Salman Park, upstream valley, ruin; no ground photo of the north-west half exists for us, so its surfaces are inference; the mountain's slope there is plain close by, and its green patches are soft blots; mown turf shows gaps with straight
  edges near by; pine crowns are thin from below; the hood of the big cave is still redder and smoother than in the photo, and from inside the rib still takes the right third of the scorer's view; café terrace; the geese swim with stiff outstretched necks (library).

## 2026-12-23: pass 4, the weakest built parts: cave mouth, coffee house, slot, wood, lawns
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores-3.md` opened this pass; an independent scorer closed it (`reviews/2026-12-23-opus-scores-4.md`).
- **Scores, before to after:** whole 5.5/5.5 to 6/6. Coffee house 5/5 to 6/6, big cave outside 5.5/5 to 6/5.5, slot 5.5/4.5 to 6/5. Mean change of the ten parts this pass worked on:
  realism +0.25, accuracy +0.35; of the eleven it did not touch: +0.18 and +0.18 (the scorers' own noise), so only the coffee house is clearly better. About 95 minutes.
  Found and open: the rock face round the big cave cut back in a sharp V (the satellite shows an unbroken slope), the cave's opening seen from inside, the lawn's
  straight end at x 79, car wheels sunk in the asphalt, white geese shown grey, the grove almost black at night.
- **Outlines** (NOTES.md, "Outlines measured again", "The slot's two feet", "The wood"): the green cabin's long side from bearing 73° to 35°. Satellite and 77 mm photo
  agree: the photo's earlier reading of 50° had taken a point behind a tree for a corner. The plaza ends at x 69; its paved way is its own south edge, not a second strip
  beside it, so lawn, discs, pole and terrace wall moved 1.5-3 m north-west with it. The paved way to the bridge goes round by (2.6,34).
- **Slot:** both feet read along its whole length; the bed is 9-10 m wide at x 190 instead of 15. The side bay is a hollow of its own above the north wall. Blocks of broken limestone
  in the gorge's rock (`fallen-block.js`) instead of rounded lumps; the flood-worn walls without sudden steps; no crumbs or thin plates standing over the rims.
- **Big cave:** the mouth is one leaning eye, high at its east corner, under a deep hood, both traced from the photo through its camera. The second hole and the free pillar are gone: a
  slanting rib with its edge behind the eye parts the halls. The shards at the west hall's edge are gone. Face east of the mouth massive, pitted, grey-white; the hall
  darker, black from outside.
- **Coffee house:** a tight crooked room between bulging walls, a hanging mass over the tables, a square-shouldered opening into a bright niche; carved chairs, day-beds with rugs and iron
  rails, pictures on a ledge, a planted kerb; before it a channel with a stone bowl. The lamps' colours stand in patches with dark between.
- **Wood:** nine closed pieces from the waterfall's notch to the tunnel of lights (`canopy.js`), tall trees whose crowns meet; the group beside the metal stair. A fourth, very light level
  of detail; some far sprays lie flat, so the crowns close from the air. The trees in the west no longer vanish in flight.
- **Lawns:** short turf without a gap within 9 m of the visitor (`lawn-near.js`), greener ground, paving greyer with grass in its joints.
- **Quick faults:** no bush in the asphalt; tree trunks run into the ground, and no longer twist; the land beyond the baked block and the block's rim share one colouring, so the seam and the
  repeated blotches are gone; the metal stair stands on a concrete block.
- **Done differently:** the cave's mouth was drawn as a curve through points of the photo put back through its solved camera, and checked first as a section printed in letters, before any bake. Seven bakes, not
  one: each showed something the sections did not.
- **New in the coffee house, inference:** six low steps from its floor down to the terrace behind the green cabin; without them, now that the cabin stands right, that terrace had no way in.
- **Checked:** ray test (55 380 points over the bounds, none without a surface; caves as before); walks with real keys: along the plaza to the metal stair, up it to the big cave, the lip to the west hall, up
  the wide steps into the coffee house, to its niche, down the new steps to the terrace, and in the slot from x 86 to 121; the rest of the slot, to its bend, by the walking grid only. Frames from 2 km up over the satellite: plaza, cabin,
  tree groups and both feet of the slot lie on it within about 2 m. Day, night, desktop, phone; no console errors; site map check and check-places clean.
- **Speed**, old and new build in turn, least value on a busy machine (load 8-27): opening view by day 5.98 ms (before 6.04), by night 6.71 (6.98): not slower. Inside the grove 8.2 ms (7.6 before): over the 6 ms
  goal before and now. Making the parts at the start took about 0.2 s longer in the runs measured, mostly the trees; two savings made after that were not measured by themselves.
- **Left:** promenade and north-west half of the park, upstream valley, Salman Park; the café terrace before the big cave; flowers in the round planters; the curtain of black and white drips at the
  geese pool; people, geese and cars; night light on cliffs and grove still weaker than in the photos; walls and paving of the walk too clean; the path from the bridge to the pool court; the
  brown hollow beside the stair; the lip hides the plaza from inside the hall, which two photos show.

## 2026-12-23: pass 3, true outlines, and the places before and beside the gate
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores-2.md` opened this pass; another independent scorer closed it (`reviews/2026-12-23-opus-scores-3.md`).
- **Scores, before to after:** whole 5.5/5.5 unchanged. Mean change of the parts this pass worked on: realism +0.31, accuracy +0.5; of the parts it did not touch:
  +0.3 and +0.0 (the scorers' own noise). New parts: car park 4.5/5.5, south garden and square 5/5, south path 5.5/5, playground 4.5/4. Found and open: green cabin
  turned wrong, plaza's east corner 5-6 m too far, trees in the west not drawn when flying over the plaza, the wood too thin.
- **Outlines mended** (NOTES.md, "Outlines measured again"): tunnel of lights turned 2° and moved at the gate, stepped walk south of the bridge 4-5 m east, bridge
  turned 10°, kiosk, round pool, the statues on its rocks; the metal stair's head 2.7 m and its upper flight 13°, weighed between the leaning
  satellite picture and two photos. The rock was baked again under the stair. The two tiled walls across the pool. The coffee house's floor stands
  on a stone wall instead of in the air; two lamp posts that hung in the wide steps' opening stand on the terrace.
- **New:** car park and end of the boulevard, drive and forecourt, islands with painted kerbs, walled median, orange trees, poles with wires, double-armed
  lamps, high mast, fifteen parked cars; south lawn and its building; the square with the round basin; the path with five platforms up to the bridge;
  the playground; two clearings; benches, yellow bins, lanterns; over 400 more trees and bushes. All to their crooked outlines, day and night.
- **Also:** 39 invented town houses that stood on the car park and the boulevard are gone; bare earth beyond the yard wall; the scrub on the far slopes no longer
  stands in rows; paler, more even brick and a taller finial on the gate.
- **Done differently:** every outline drawn as a line over the satellite picture first, and at the end a frame from 2 km up laid over it: errors show
  at once. The two gate photos' cameras read from the gate's width, then compared side by side three times.
- **Checked:** ray test (55 152 points over the larger bounds, none without a surface; caves as in pass 2); thirteen walks with real keys, among them car park to gate, gate into the tunnel,
  gate to playground, square along the south path (in four pieces) to the paving below the bridge, metal stair to the big cave, terrace to twin cave, up the wide steps, up the
  stepped walk under the bridge. Three more along the south path failed: one
  found benches standing in the way (moved since), and in two long ones the tool's own shortest way ran over the rock's foot beside the path. Day, night, desktop,
  phone; console clean; site map check and check-places clean. Opening view against the version before, in turn: 5.95 to 5.86 ms by day, 6.93 to 7.14 by night: no difference
  that can be told from noise.
- **The opening view:** the eye moved 1.4 m and turned 1.5°, because at its true place the stair would stand in it, which the photo contradicts. The big fallen block looks larger than before.
- **Left:** promenade and north-west half of the park, upstream valley, Salman Park; the small building's inside; slot width, cave mouth, coffee-house room, people (next
  pass); grass is still single tufts; asphalt has few of the photo's cracks; crowns thinner than in the photos; the cars are plain near by; the paving is too clean.
- **Seen by the orchestrator before publishing, for the next pass:** some bushes along the car park grow out of the asphalt before the low wall; from the air the land outside
  the detailed block shows a repeated blotch pattern with a hard straight seam; grass is still single tufts.

## 2026-12-23: pass 2, the rock from near, the slot, the inside of the big cave, the stairs
- **Reviewed by:** the scores of `reviews/2026-12-23-opus-scores.md` opened this pass; another independent scorer closed it (`reviews/2026-12-23-opus-scores-2.md`).
- **Scores, before to after (realism/accuracy):** slot 4/4 to 5/4, stairs 4.5/4.5 to 5.5/5, big cave inside 4.5/4.5 to 5/5, whole 5.5/5.5 unchanged. Parts this pass did not
  touch moved by up to 1 between the two scorers, mostly down, so half a point is within the noise. New and still open: outlines off the satellite (light tunnel, metal
  stair, walk south of the bridge, slot width), the coffee house's floor, the divider walls of the round pool.
- **The rock from near** (slot, both caves, west jamb): knife edges, flat facets and stretched texture had three causes: the baked mesh is made for eight metres
  and more, the shader showed its flat faces on purpose, and the texture's direction came from smoothed normals that did not fit the faces. Now the mesh is
  divided and broken up in the page round the visitor (`rock-near.js`), the shader uses smooth normals near, and the texture follows the real faces.
- **Slot:** a stream bed of gravel, cobbles, silt, blocks, oleander, almond and herbs instead of the bare green sheet; massive, scooped lower walls, beds above.
  All inference: no photo from the ground was found (NOTES.md, "Slot").
- **Big cave inside:** daylight from the mouth on walls and floor; pale, flaked, scooped walls; the mouth an eye shape with a low curtain of drip
  stone instead of a row of teeth; the ridge across the floor. The west jamb breaks into upright faces instead of lumps.
- **Twin cave:** pillar and jambs in folds, wider at the foot, massive rock round them.
- **Stairs:** the wide steps are cut open through terrace, lawn and walls; no rock on the metal stair, which has grey steel treads, a concrete foot and a
  gravel path before it (also on the site map).
- **Two old faults found on the way:** all stone walls were turned inside out (hence the grey band above the brick and the joints like black holes at
  night); the bake threw away wall triangles beside plain ground (hence the torn feet of the walls).
- **Done differently:** relief made in the page from the baked mesh instead of a finer bake: a finer bake of the slot alone cost 600 KB, this costs none. Old and new
  version timed in turn in one browser: differences of 0.1 ms can be read on a busy machine.
- **Checked:** ray test (38 402 points of open ground, none without a surface; caves: 1 of 7 503 without a floor, at a wall); five walks with real keys, gate to
  pool, metal stair to big cave, plaza to twin cave, up the wide steps, slot to its end; day, night, desktop, phone; console clean.
- **Left:** a few thin spikes and dark notches high on the slot's walls; the boulders of the slot are smoother than broken limestone; the high slot walls
  still show even courses; the hood over the big cave and the second hollow beside it (review, "big-cave-outside") are untouched; from the photo's own
  camera the metal stair still shows where the photo has none; planters with flowers on the steps; grass tufts too solid.

## 2026-12-23: fixes after the outside review, before the first publish
- **Reviewed by:** an independent reviewer that had not built the scene (`reviews/2026-12-22-opus-review.md`: four blockers, fifteen
  findings). Codex: unavailable (not installed on this machine); the next pass must try again.
- **Blockers:** the ground north-west of the grove is closed; the slot now ends in a bend of its north wall, and the walk stops before
  it; the holes in the caves came from the bake throwing away small corners of surfaces that went on in the next chunk; the basin's and the
  pool's water ends inside their walls. A ray test every metre over the whole bounds and every half metre in both caves is in
  `briefs/PROGRESS.md`.
- **Rock:** the relief is made of broken beds: blocks between joints, undercut at the foot, with slopes that step down along the beds; new
  textures (chips, pits, grit; courses with a shadow under each ledge) instead of the drawn crack net and wood grain; the lip before
  the cave runs level, with hollows of earth and herbs; the two landmark blocks cut by their own planes; the west jamb dark and craggy, with
  its long crack; drip stone in tapering curtains; the brow over the big cave, the grey apron full of shrubs.
- **Views:** the photo from the west hall and the one from the metal stair now fit (the second camera was solved again: NOTES.md).
- **Waterfall:** black wet tufa with dry ochre pillars, a hollow under the lower ledge, many thin broken threads of water, plants on the ledges.
- **Trees:** a second, feathery spray, more shapes of the two commonest kinds, lighter grey-green crowns, a grove of about 590 trees and shrubs.
- **Also:** gullied bare ridges across the plain; one floor for the coffee house; pool statues (two flamingos, two cranes, a crocodile);
  the green cabin's mossy roof, the red cabin's one slope, a paler town; the grove meets the tunnel's paving; people lit by
  the lamps, a warm lamp and the blue beam in the court; only the lamps that reach the view are worked out.
- **Left:** frame time on a quiet machine (see README.md, "Frame time"); the walls near the coffee-house mouths and inside the caves are
  still coarse and sharp-edged close by; the opening view by night is still over the 6-7 ms asked for; the front rock keeps some fine dark fissures; leaves are cards; the gaps listed in README.md.

## 2026-12-22: first version
- **Changed:** the whole gorge as one walkable place: both walls, the big cave, the twin-mouthed cave with its coffee house, the
  narrow slot, the plaza with its terraces and cabins, the stepped walk, bridge, metal stair and wide steps, the pool, basin,
  waterfall and geese pool, the statues, the gate, the forecourt and the tunnel of lights, the grove of eight kinds of tree, the plain, the
  town and the ridges; the night with its coloured lamps; the site map. Six photos were solved together for the camera and the heights: the
  high mast is about 27 m, not 19-20.
- **Reviewed by:** the builder, against the photos (`briefs/PROGRESS.md`). Codex: unavailable (not installed on this machine); the next pass
  must try again.
- **Left:** the gaps listed in README.md; not built: the upstream valley, the ruined enclosure, Salman Park. Bird library: rock nuthatch,
  wheatear and laughing dove are missing.
