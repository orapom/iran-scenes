# Changelog

One entry per round of work, newest first. Add the entry in the same commit as the code change.

## 2026-12-26: opens sooner and without a standstill, the picture the same
- **Changed:** the arithmetic without three.js (rain on the mound, the heights of the core, the noise, crack and brick sheets) is done by workers beside the page (`made.js`, `made-list.js`, `core-height.js`, `sheets.js`; src/beside.js) and kept on the device; the distance to an outline takes one root instead of one for each side (`plan.js`); the ziggurat, enclosures, temples and palaces are built in steps (`make.steps`).
- **Measured** (emulated phone, processor slowed four times): first picture 9.4 to 5.7 s, longest stop 2.0 to 0.38 s, stops over half a second 7 to none.
- **Checked:** every shape and sheet of both eras equal by checksum; six views, day on a computer and night on a phone, equal but for flying birds and the flag in the wind. Nothing new was built, so no review.

## 2026-12-24: the shadows go with the sun
- The light that throws the shadows stands where the real sun stands at the clock's hour, by night the moon (`src/lib/sun-light.js`); before, it stood still at bearing 252, 44 up. The scene opens at 16:20 on 8 April as before, the sun now at bearing 260, 29 up.
- On nights without a moon the soft light from the north-west is weaker (0.43 of 0.95): the floodlit terraces carry the picture.
- Checked: both states through the day from 6:30 to 22:00 beside the live version, on foot at the south-east face, phone, the clock dragged through the day (no jump larger than before); no console errors. Left: what glows by the lamps is baked and does not move, as it should.

## 2026-12-23: pass 36: the guards' hut with the flag of Iran; today's lamps set by a photo
- `today`: the prefabricated guards' hut at the head of the visitors' path, with the official flag from `src/lib/flag.js` on its roof, as in f71 (`guard-hut.js`, on the site map; its place ± 20 m, its length and door inferred: NOTES.md). f71 is the only photo at hand that shows a flag here.
- `today`: at night the terraces' facings are lit evenly from lamps at their feet and the mound stays dark (f71).
- Reviewed by: the independent review of pass 35 had not been run; it is taken together with this pass.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU of `today` at 2560x1600, measured in turn with the live pass 35: least 9.4 to 10.3 ms against 10.0 to 10.2, so no slower; still above the 6 ms goal.
- Left: as after pass 35; the car park itself, the other modern buildings and the road.
- Paused here on 23 Dec 2026. Go on with: the independent review of passes 35 and 36 together (not run yet), then the weakest parts of `complete` (interiors: storeroom walls, goods, tomb light; night: visible sources, short strong pools; people), its south-east gate about 1 m north-east of the middle of its side as measured for `today`, and the crust of the mound (w36).

## 2026-12-23: pass 35: the plastered block over the south-west stair, bays that read in the shade, brick in the gates
- `today`: the stump of the upper temple is again the restorers' smooth mud plaster, level on top, in two faces, 8 m long (w39, w40, w35, r27); pass 34's narrowing was a misreading and is undone (NOTES.md).
- `today`: the corners between buttress and recess are shaded, so that the bays can be told apart on the side the sun does not reach (r27, r41); the brick is less orange from afar.
- `today`: no more wedges of mud in the four gates; the head of the south-east flight is closed with brick.
- `today`: in the temples' court the fallen brick lies as broken courses of whole bricks, the jar is square with round corners, the slabs' joints are fainter (r39). The brick fields before the classic viewpoint have more and smaller pieces, sunk into the ground (r41).
- `complete`: the fire bowls throw a stronger light on the paving round them.
- Reviewed by: independent Opus review of pass 34 (`reviews/2026-12-23-opus-after-pass34.md`): 1, 3 and most of 4 done; 5, 6 and 7 in part; 2 and 8 not begun.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600: `today` least 10.8 and 11.2 ms against 9.5 live, `complete` 8.5 and 11.8 against 10.5, on a machine under a load of 40 to 165: too noisy to tell; to be measured again in the next pass.
- Left: the mound's cracked crust and thick blocks (2); the complete era's south-east gate still in the middle of its side; storeroom walls, vault texture, goods in the rooms (8); a gully or channel through the temenos' south-west wall at about x -130 to -110, z 125 to 215 (plan); grass and flowers; cloth; ruins and roads listed in the README.

## 2026-12-23: pass 34: the south-east gate and its buttresses in their measured place; brick that reads as brick from afar; a calmer mound
- `today`: the south-east gate measured again on r27: two flat towers only 0.4 m before the wall, a 4.2 m doorway a metre off the side's middle, the slope beside it in the wall's own plane; the buttresses of that side moved by 2.4 m to the photo's rhythm (NOTES.md). The stump of the upper temple is 3 m narrower and breaks down in steps on its right.
- `today`: single bricks and courses stay visible as far as the classic viewpoint, the big dark stains are weaker (r27, r41).
- `today`: the mound has long smooth slopes with fewer, deeper runnels; its crust is broken only in some bands, and the loose blocks lie deeper (w36, r27). The heap on the south-east terrace is lumpy, not domed.
- `today`: in the temples' court the fallen brick is tilted, worn and half buried; the floor has soft stains without streaks and smaller islands of slabs (r39).
- `complete`: at night the upper stages are nearly dark, lit by a little sky light, as their small fires cannot be seen from below.
- Reviewed by: independent Opus review of pass 33 (`reviews/2026-12-23-opus-after-pass33.md`): 3 done but for the heaps; 1, 2, 4, 5 and 7 in part; 6 and 8 not begun.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 beside the live version on a loaded machine (load about 40): `today` least 8.8 ms against 8.7 live, `complete` 7.8 against 8.1: no slower; above the 6 ms aimed at.
- Left: the complete era's south-east gate still in the middle of its side; mud banks left of the south-west stair and the plaster over it (4); the brick tables of r39 (the scene has three small ones; their size and place must be read off again) and the temples' wall height (5); grass, flowers, gravel (6); cloth, rooms, glaze, the stair behind the arch (8); three curved lines in the north-east court of the plan, to be checked; ruins and roads listed in the README.

## 2026-12-23: pass 33: ravines side by side down to the river; fallen brick and the tall jar in the court; broken crusts on the mound
- Both: the badlands are long, sharp ravines side by side with short gullies, from the plateau's edge to the river (aerial view, w36), not round hills, and go on outside the outer wall along the royal quarter, where the ground breaks off steeply (NOTES.md).
- `today`: in the temples' court the heap of broken courses at the wall's foot and the tall tapering stone jar of r39, and spilled brick at the feet of other walls (`court-rubble.js`; the last inferred). The courts' floor is stained, trodden earth with fewer, clearer islands of slabs.
- `today`: the mound's crust breaks off in small sharp scarps and its steep sides have rough, edged clods (r42, w36), its south-east slope stays smooth (r27).
- `today`: the south-east gate's towers have level tops and the slope on the left is straight; the round shadow on its front is gone. Brick changes a little from bay to bay and keeps its grain at a distance.
- Reviewed by: independent Opus review of pass 32 (`reviews/2026-12-23-opus-after-pass32.md`): finding 4 done; 1, 2, 3 and 5 in part; 6, 7 and 8 not begun.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 beside the live version on a loaded machine (load 10 to 24): `today` least 8.6 and 10.0 ms against 9.4 live, `complete` 7.8 and 8.7 against 8.8: no slower; above the 6 ms aimed at.
- Left: the heap on the south-east terrace, whose courses still bend; the stump's right edge (6); even plaster and merlons of the complete city, storeroom doors (7); fires on the upper stages, moonlight in the courts (8); the ring wall's height before the south doorway; ruins and roads listed in the README.

## 2026-12-23: pass 32: r27's camera solved again; the south-east gate, the stump and the broken crest after it; night light with sources
- `today`: the camera of r27 is solved from nineteen edges (NOTES.md#today), to about 2 px instead of 13. After it: the south-east gate is two flat towers with a wide doorway, a slope of brick on its left and two steps on its right, not a row of fins; the stump of the upper temple is a brown block over the south-west stair, 2.6 m further west; the core's broken courses under the south-east crest are one long face with two bites; the heap of torn brick lies 3 m further south-west and is lower; the small stair moved 1.3 m.
- `today`: small square openings in the upper facings (four read off r27, six more at the same spacing: inferred). No clay stands above the brick on the south-west's left half; no gap under the upper facings.
- `today`: stumps of the temples, palaces and temenos have squarer edges and ends, narrower skirts and more level tops (r28); the torn bands on the south-west are flatter faces with ledges.
- Both: the badlands have ravines cut deeper between crests, on a finer mesh over a wider stretch north of the temenos.
- Both: brick no longer runs into level streaks from the middle distance; walls in shade get light back from the sunlit ground (r27).
- Night: light falls off from the lamps and bowls and leaves dark between them; what is not lit is cooler and darker.
- Reviewed by: independent Opus review of pass 31 (`reviews/2026-12-23-opus-after-pass31.md`): findings 4, 6 and 8 done; 2, 3 and 5 in part; 1 measured, the doorway left where the plan has it; 7 not begun.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600, in turn with the live version on a very loaded machine (load 8 to 34): `today` least 10.1 and 11.4 ms against 9.4 and 18.3 live, `complete` 10.1 and 11.9 against 11.2 and 12.5: no difference beyond the noise; above the 6 ms aimed at.
- Left: the ring wall's height before the south doorway (1); the mound near by; signs of use round the palaces of the complete city and the figures there (7); storerooms' bare walls; the torn, stacked paving and the tapering stone jar in the temples' court (r39); marks in the royal quarter; the temenos' thicker stretch x -195 to -100; ruins and roads listed in the README.

## 2026-12-23: pass 31: the ravines behind the north-east wall; torn brick and clay humps on the south-east terrace; the camp in yards
- Both: five folded ravines with their heads at the foot of the temenos' north-east wall, traced from the plan (`ravines.js`, NOTES.md#ravines); before, a flat belt lay there. `today`: the low bank outside the north-west wall.
- `today`: the south-east first terrace carries a domed mass of torn core brick, clay humps on both sides and gullies between, placed from r27 through its solved camera (r41, r42), instead of a smooth ramp with a heap of shards.
- `today`: runnels straight down the mound with small broken lips; the brick fields are two to three times as dense, of small worn pieces half sunk in the earth (r41); near by, brick is less orange and varies more brick by brick; the block over the stair has no stripes.
- `today`: a worn earth bank closes the courts on the west instead of a sheer cut (`court-bank.js`, inferred). Both: the dark rim round the sunken courts is gone (the ground's shading there was wrong).
- `complete`: vault brick is laid in true courses, measured along the curve; the squares of relaid brick on the stages have toothed edges and less contrast; the camp stands in ten family groups round shared yards with ash, straw, reed screens, pens and firewood (`camp-yard.js`, inferred).
- Reviewed by: independent Opus review of pass 30 (`reviews/2026-12-23-opus-after-pass30.md`): findings 1, 3 and 4 done; 2, 5, 6, 7 and 8 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600, side by side with the live version on a very loaded machine: the denser brick fields first cost `today` about 2 ms; with eight-faced crumbs and fewer far patches the least time was 9.1 to 10.4 ms against 8.4 to 10.2 live, `complete` 7.8 against 7.3; above the 6 ms aimed at. The pieces were rounded and grained after the walk test; day frame looked at again, no errors.
- Left: the mound's soft swells near by (2); ruins of temples and palaces in one soft mould (6); storerooms' bare walls (7); figures near by (8); the torn, stacked paving and the tapering stone jar in the temples' court (r39); the four small marks in the royal quarter; the temenos' thicker stretch x -195 to -100; ruins and roads listed in the README.

## 2026-12-23: pass 30: brick as red as in the photos; the broken arch as one face; the western temple after the plan
- `today`: brick and ground have the colours of r27, compared channel by channel (NOTES.md#today); the haze begins 130 m off. South and east of the ziggurat the ground is bare and stony, with a field of broken brick in the foreground of r27; the grass stays in the north and west.
- `today`: the arched core on the north-west is one weathered wall with long level ledges under a broken top (r34, r40, f70), not a row of slabs.
- `today`: the mound is less rippled, with finer rills and a rougher skin, its clods sunk deeper; the stumps beside the visitors' path have washed, rounded tops (r28); lower cheeks beside the south-west stair (w39); a paler, more creased floor in the washed-out hollow.
- Both: the western temple has the shape the plan gives it, a thick block with a wing and a thin bent court wall, not a square, and stands about 3 m further north-east; the ring wall's west end lies 1 to 2 m further north-east, with the two piers outside it.
- `complete`: courses, squares of relaid brick and streaks under the terraces' edges show from the opening view; the ground of the holy quarter is trodden, with little green (inferred).
- Reviewed by: independent Opus review of pass 29 (`reviews/2026-12-23-opus-after-pass29.md`): findings 1, 4 and 7 done; 2, 3, 5, 6 and 8 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 10 to 11): `today` least 8.1, median 8.4 ms; `complete` 7.5 and 9.2; above the 6 ms aimed at. The lamps' colour was made a little less orange after that run and looked at again.
- Left: the mound still reads as soft earth near by (2); the wells and the torn joint at the south-west stair (3; w37, f73); the path's line through the temenos (6); straight edges of the complete stages (8); guardians, people and camp; tomb vaults; night light.

## 2026-12-23: pass 29: torn brick as one worn face; the south doorway, a channel and a block from the plan
- `today`: the torn bands of brick are one continuous slumped face with hollows, ledges and mud over part of it, and only a few loose bricks standing out (`torn.js`); before, rows of separate cubes.
- `today`: the south-east gate has one brick pier on each side of its doorway instead of two dark slots, and the walls beside it step up to it (r27); the two small stairs on that terrace have cheeks.
- Both: the ring wall's south doorway stands where the plan has it, 23 m from where it was (NOTES.md#courts), and the visitors' path and the way from the Susa gate lead there. The ground before it is lower, so more of the wall shows.
- `today`: the channel inside the temenos (`channel.js`, NOTES.md#channel). Both: the block, small square and thin line in the south-west court.
- `today`: the washed-out hollow's edge has broad uneven fronts with gullies between them, on a finer mesh, not saw teeth; fields of broken brick lie on the plain (r41, r27).
- `complete`: bare, trodden ground about the palaces and along the ways (inferred).
- Reviewed by: independent Opus review of pass 28 (`reviews/2026-12-23-opus-after-pass28.md`): findings 3 and 5 done; 1, 2 and 4 in part; 6, 7 and 8 not begun.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 13 to 15): `today` least 9.6, median 14.0 ms; `complete` 8.6 and 15.2; above the 6 ms aimed at. The brick fields glowed at night; mended after that run and looked at again.
- Left: the temenos stumps by the path (6); the complete city's freshly cast look (7); the guardians' legs and heads, folds in the clothes, camp litter (8); stubs outside the ring wall x -63 to -56, z 70 to 75; the cross wall x 212 to 223, z -6; the arch over the south-west stair (w39); the photo's gap in the ring wall is still about 40 px from ours in r27.

## 2026-12-23: pass 28: life in the palaces and on the roofs; the north-west skyline as in r27
- `complete`: palaces and temples have white bands round the doorways that give on the open, brick sills, a footing of fired brick, shallow buttresses in the courts too, and eaves of palm beams, reed and mud round the palace courts. Upper rooms, mats, jars, reed bundles and shelters stand on the palaces' roofs; looms with clay weights, querns, straw, jars and mats in their courts (`household.js`, all inferred), with people at work.
- `complete`: the bull's neck is a quarter thicker and its hump runs out into it (museum photo); the griffin's wing is one bent sheet with cut feathers instead of slats; tents of dark goat hair in sewn strips on round poles; people talk, fold their arms and carry bags, four variants of each.
- `complete`: the ziggurat's brick no longer turns to level streaks at a distance.
- `today`: the brickwork north-west of the south-west stair is 1 to 3 m lower and steps down as in r27 (NOTES.md); the plastered block over the stair is narrower, lower and uneven; no stump of the temenos stands before the photo's camera any more; more broken brick on the plain; fainter joints on the wall tops.
- Reviewed by: independent Opus review of pass 27 (`reviews/2026-12-23-opus-after-pass27.md`): findings 1, 3 and 7 done, 6 and 8 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 15 to 16): `today` least 9.0, median 14.6 ms; `complete` 7.4 and 11.0; above the 6 ms aimed at. A shelter was taken out of the courts after that run; only one court was looked at again.
- Left: the ring wall's opening seen in r27 and r41 (2); the stair's dark slot (4); the palaces' and temples' stumps, still soft (5); paving sunk in earth (6); fuller rooms; the tomb vault's courses at the crown; the marks on the plan listed by this review (x 596 z -461; x 567 z -306; x 236 to 242 z -18 to -5).

## 2026-12-23: pass 27: the outline of r27, solved from the photo; brick to the foot of every wall
- `today`: the camera of r27 was solved from ten corners of the brickwork (NOTES.md#today), and the mound cut to that photo's outline: the saddle between the two tops is about 1.5 m deeper, the crest up to 1.4 m lower. Before, both had been set by eye.
- `today`: the block of brick left of the south-west stair's head stands about 3 m further forward and 2.3 m lower (front at 32.1, top 20.8 m) and the plastered mud behind it 1.2 m further back and 0.8 m higher (23.9 to 24.1 m): where the sight lines of r27 and w39 cross. The mud now stands clear above the brick, as in both photos.
- `today`: the mound is smooth and broad towards the south and east (r27), with ledges and fallen mud brick towards the river (w36).
- `today`: no smooth curtains of mud before the brick of the upper terraces: the core stays behind its facings, and these go down to the terrace. The south-west flights have all their treads.
- `today`: the palaces' stumps are uneven, with rounded edges and earth against them; the visitors' path is buff (r28).
- Both: the brick walk in the north-west court lies almost flush; the dark line along it was a kerb's shadow. `complete`: more goods in the storerooms (inferred).
- Reviewed by: independent Opus review of pass 26 (`reviews/2026-12-23-opus-after-pass26.md`): findings 1, 2 and 4 done, 3, 5, 6 and 8 in part. Its "blurred altar top" was the top seen from 18 cm above it.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 14): `today` least 8.5, median 10.2 ms; `complete` 7.2 and 8.0; still above the 6 ms aimed at.
- Left: a patch of bare mud on the landing between the south-west flights; the way through the temenos wall, not in line with the ziggurat as in r28; the middle distance (7); wear, streaks and life in the complete city; the arched north-west facing's toy-like steps (f70); the small marks on the plan listed by this review; the small temple before the Royal Gate, 16 m where the map has 20.5.

## 2026-12-23: pass 26: ledges in the mound, cracked brick on the wall tops, a long torn edge, true floors
- `today`: the torn courses of core brick under the south-east crest run about three times as far as before and sink towards the south corner (r25, r26, r27).
- `today`: ledges break out of the mound's slopes; they are now cut after the rain has run, which had washed them away. Longer ribs, more drops, the clods sunk deeper (w36).
- `today`: the bricks on terraces, treads and wall tops are flat, square and cracked into two or three pieces, with thin joints (f73, w37), not round cobbles.
- `today`: the ring wall and the other plastered walls are nearly the brown of the brick (r27, w35), and brick shows in larger stretches; the inner jambs of the south-west gate stop 1.4 to 1.9 m below its towers (w39).
- Both: the paving by the north-western temples no longer ends in a spike with a drop: the hollow's edge there follows the line on the plan. The floor of the house in the north corner is no longer crossed by soil.
- `today`: the visitors' path is a little warmer, though it still reads grey; the thicket by it is greyer and uneven in height (r28).
- `complete`: the brick keeps its courses at a distance and has fewer brown blotches; shorter streaks in the plaster, less gloss on the glazed figures.
- Tried and dropped: a net of cracks painted on the mound's crust; it looked drawn on.
- Reviewed by: independent Opus review of pass 25 (`reviews/2026-12-23-opus-after-pass25.md`): findings 1, 3, 5 and 6 done, 2, 4, 7 and 8 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 2 (one fewer than before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a heavily loaded machine (load 29 to 32): `today` least 8.5, median 11.8 ms; `complete` 9.3 and 14.9; above the 6 ms aimed at, to be measured again on a quiet machine.
- Left: undercuts and holes in the mound; the darkness of the stair's passage (w39); the hollow's soft bank; goods in the stores; bare palace courts, wear and trodden ground in the complete city; the brickwork of the tomb's end wall; the small temple before the Royal Gate, 16 m where the map has 20.5; new from the review and not yet checked on the plan: a dark band inside the temenos' north-east wall (x -195 to -110, z -165 to -145) and a line of dashes at x 103 to 110, z -190 to -130.

## 2026-12-23: pass 25: rain on the mound, square-cut walls, a torn brick edge, dry grass and gravel
- `today`: the mound's ribs and gullies are no longer drawn by noise: 26,000 drops of rain are let run down it once at the start (`erosion.js`, about 0.1 s), and take and leave soil; mud bricks of about 40 cm lie in broken rows across the slopes (w36). The method is new here and could serve other scenes' bare slopes.
- `today`: broken courses of core brick under the east end of the crest (r27), in place of smooth flutes.
- `today`: the ring wall's rooms and the stretches of the temenos by the path have sharp upright corners, level tops and a narrower skirt (w37, f73, r28); the plaster's net of cracks is mostly gone.
- `today`: the visitors' path is of broken stone, not rippled sand (r28); more yellow grass gone dry on the plain (w36), without the parallel stripes.
- `today`, night: the clods on the mound no longer glitter.
- `complete`: the fourteen platforms and the offering tables' tops are of brick, not white (`NOTES.md#courts`); the plaster in the rooms has lost its long upright streaks.
- Reviewed by: independent Opus review of pass 24 (`reviews/2026-12-23-opus-after-pass24.md`): findings 2, 4 and 6 done, 1, 3, 5 and 7 in part. The "lit gap in the ring wall" by night is the south-west gate of the ring wall, through which the lit ziggurat shows; it is open by day too.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 13 to 20), the live pass 24 and this pass in turn: `today` medians 12.3 to 13.7 before, 12.1 after; `complete` 8.1 to 10.7 before, 10.9 after: no slower within what so loaded a machine can show, but above the 6 ms aimed at.
- Left: undercut ledges and holes in the mound; the square masonry box beyond the ring wall (w36, place not known); more trodden paths; the stair's depth; the hollow's bank and the paving of the north house (8); goods in the stores; the small temple before the Royal Gate, 16 m where the map has 20.5.

## 2026-12-23: pass 24: rooms, the mound's skin, walls that meet the ground, fires that light their surroundings
- `complete`, indoors: finer plaster without the repeated crack, dark joints in the brick, soot over the lamps (**inferred**), vaults drawn round instead of in facets.
- `complete`: the heaps of soil at the foot of the temenos and outer walls are gone; they made a saw-toothed edge. The walls now meet the ground directly.
- `complete`, night: the fires before the gates and on the altars light the steps, the guardians and the walls near them; along the stages no two fires burn alike (**inferred**).
- `today`: the mound is pale where it lies flat and brown where it is steep, with more ledges and broken rows of half-sunk clods (w36); the spots are gone.
- `today`: the plastered block over the south-west stair is as brown as the brick and 0.4 m lower, the brick to its left 0.5 m higher (w39).
- `today`, night: floodlights of uneven strength.
- `today`: bushes along the south-western gully and the stream bed in the west (aerial view under the plan); of the stream only the bushes are drawn, not its cut.
- Both: the plain's patches have softer edges and are less stretched.
- Reviewed by: independent Opus review of pass 23 (`reviews/2026-12-23-opus-after-pass23.md`): findings 5 and 6 done but for the tomb's end wall, 1, 2, 3 and 7 in part. The reservoir was not moved: with the scene's own fit of the plan (`NOTES.md`) its drawn place falls about 8 m from where it stands, within the error of the plan there, not 25.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 17 to 18): `today` least 10.5 ms, median 12.7; `complete` 6.8 and 9.2; above the 6 ms aimed at, to be measured again on a quiet one.
- Left: the north-west core brick as one torn mass (4); the hollow's bank (8); the dark passage behind the stair's arch (2); the tomb's end wall; the embanked road in the north-west; flat roofs of the palaces; people, guardians, camp cloth.

## 2026-12-23: pass 23: the mound's outline after four photos, brick by brick on the complete ziggurat, open seams closed
- `today`: the mound has a peak behind the plaster block, a notch before it and a long smooth slope beyond (r27), a small top between the stump and the crest (r28) and a higher arched core wall on the north-west (f70); small lumps cut to a third, fewer and deeper clods (w36). Heights by eye, ±1 m.
- `complete`: the ziggurat's brick varies brick by brick and in ragged stretches; the square patches and upright bands of pass 21 are gone.
- `complete`: crenels of the outer and temenos walls no longer hang in the air where the wall steps down a slope (its ends were open); the soil at the feet of towers thins out at its ends.
- `today`: no open slits at the bay's sides; the frame of the round altar's niche no longer sticks out; the four jars stand in the paving.
- Both: spring grass is broken up and mixed with straw as seen from above (w36, r50); black flakes on the paving gone (a division by zero in the pebble shader).
- `today`, night: fallen bricks and clods take the floodlight like the mud under them.
- Reviewed by: independent Opus review of pass 22 (`reviews/2026-12-23-opus-after-pass22.md`): findings 7 and 8 done but for the jars at night, 1, 3, 4 and 5 in part.
- Checked: walk test, 224 doorways and the rooms of the ring wall: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 11 to 18): `today` least 7.7 ms, medians 8.5 to 15.7; `complete` 7.0 and 8.1; above the 6 ms aimed at, to be measured again on a quiet one.
- Left: the south-west stair's depth, pits and broken shoulders (2); the royal hollow, the gully and the outer wall's torn faces (6); lamps of uneven strength (4); row of blocks at about z 54 to 61 in the south-west court and lines in the east of the temenos (x 105 to 110, z -180 to -130; x 195 to 205, z -145 to -130), use unknown; people, guardians, interiors' plaster.

## 2026-12-23: pass 22: the middle wall's gaps in their right places, torn brick on the north-west, cleaner city walls, floodlights that fall off
- `today`: the standing and lost stretches of the temenos wall on the south-west were exchanged; they now follow the plan (standing x -225 to -150 and -81 to -38, lost between them and at -38 to -23), and the south-east wall ends at z 66.
- `today`: over the first terrace of the north-west side stands the steep, torn core of broken brick courses either side of the small stair (f70, f80), no longer a soft slope.
- `today`: the crest of the mound stands about 0.5 to 0.8 m higher and is smoother (r27); its clods lie deeper and its surface has no combed streaks near the eye. Ruined walls are less swollen, with steeper sides (w36).
- `today`, night: the floodlights make pools at the foot of the brick that fade upwards, and light the terraces, steps and plinth beside it too (their places are **inferred**).
- `complete`: far fewer stains and fallen patches on walls in use; the brick courses of the ziggurat can be read again; no grass at the edges of the paved ways.
- Reviewed by: independent Opus review of pass 21 (`reviews/2026-12-23-opus-after-pass21.md`): findings 1, 3 and 5 done, 2, 4, 6 and 7 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU: 2560x1600 on a loaded machine (load 21 to 24): `today` least 7.8 ms, median 9.9; `complete` 8.1 and 10.5; above the 6 ms aimed at, to be measured again on a quiet one.
- Left: people and guardians (8); three kinds of grass and the gravel path (7); thinner, crisper walls in the royal quarter (4); the royal hollow's lobes; the restored brick footing of w02, whose place is not known yet; the open points of pass 21.

## 2026-12-23: pass 21: the middle enclosure on the plan's line, washed walls instead of blocks, a mended face on the complete ziggurat
- Both: the temenos wall moved by up to 1.6 m onto the plan's line all round, its north-east and Susa gates and their ways with it (measured by unrolling the plan along the wall).
- `today`: the ruined temples, palaces and small remains are continuous walls with humped, washed tops (r39, f82), no longer lengths that step up and down like blocks.
- `today`: the ring wall and its rooms have a coat with rounded edges, and the broken stretch rises and falls without steps (f73, r28).
- `complete`: the ziggurat's brick differs from bay to bay, with paler mended stretches, a damp foot and long streaks (**inferred**).
- Reviewed by: independent Opus review of pass 20 (`reviews/2026-12-23-opus-after-pass20.md`): findings 1 and 4 done, 2 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU at 2560x1600 on a loaded machine (load 13 to 18): `today` least 8.3 ms, median 11.2; `complete` 6.6 and 6.9; above the 6 ms aimed at, to be measured again on a quiet one.
- Left: the near ground (3), the royal hollow's lobes and gullies (5), sand and paving at the Royal Gate (6), today's lamps as separate pools of light (7), people and tent cloth (8); the stone vessel and fired-brick layers in the north-west court (r39); whether the ziggurat's north-east and south-west sides are really 1.8 degrees askew.

## 2026-12-23: pass 20: a ground that holds at eye level, broken brick tops, age on the city's walls, spurs in the royal hollow
- Both: the ground near the eye has single stones and crumbs of brick with their own light and shade, finer soil, and no dark streaks any more (r50, w36).
- `today`: the ends of the ziggurat's brick bands and of the gate towers have lost courses, step by step (w39); washed clay leans against the plastered block at the head of the stair, and the crest falls in steps (r27).
- `complete`: plastered walls show hand-laid lifts, rain streaks, hair cracks and a few fallen patches low down; stronger streaks on the ziggurat (inferred). No grass on floors in use.
- Both: the bank of the royal hollow is cut by short side gullies with spurs between them (places invented).
- Both: the second line and the northern 17 m of the walk in the north-west court, two more blocks, 6 m of terrace; the long walk moved 0.7 m north-west, the small house's cross walls 1 m shorter: all as the review measured on the plan.
- Reviewed by: independent Opus review of pass 19 (`reviews/2026-12-23-opus-after-pass19.md`): findings 1, 2, 3, 5 and 7 done, 4 and 6 in part.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU at 2560×1600 with other browsers running: least 7.3 ms in both eras, medians 13 to 15; above the 6 ms aimed at, to be measured again on a quiet machine.
- Left: finding 8 (ruined temples like stacked blocks); the floor of the royal hollow; the temenos sides 1 to 2.5 m off the plan; repairs and variation on the complete ziggurat; the thick block on the temenos' south-east wall.

## 2026-12-23: pass 19: the head of the south-west stair, small remains round the ziggurat, feet of the complete walls
- `today`: over the head of the south-west stair stands the smooth plastered block, highest of all, with the stepped brick block on its left, as in w39 and r27; the skyline from the south now agrees with r27.
- Both: the strip in the north-west court (as a brick walk), ten piers, low terrace edges and a small house outside the ring wall on the south-west, after the plan; on the site map. Their use is inferred.
- `complete`: a bank of washed earth lies against the feet of the temenos and outer walls and their towers, following the slope.
- Reviewed by: independent Opus review of pass 17, findings 2 and part of 7, and its list of missing things.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU at 2560×1600 on a loaded machine (load 13): `today` 7.6 ms least, 9.7 median; `complete` 7.4 and 12.2; to be measured again on a quiet one.
- Left: the lobes in the royal hollow; age on the complete walls; the ring wall's rounded coping; the thick block on the temenos' south-east wall.

## 2026-12-23: pass 18: broken walls, laid terraces, clay mound, grass in drifts; the north corner and the south-western gully
- `today`: temples and palaces are broken walls now: each length has lost its own number of courses, with upright breaks that show the raw brick, instead of one soft skin.
- `today`: terraces, treads and wall crests are laid with square bricks, askew, chipped and with open joints (f73, w37); before, they had the bond of a wall's face. `complete`: even square bricks.
- `today`: the mound is ribbed and clodded clay with beds of broken mud brick (w36), no longer a dune. The slanting stripes on rounded earth walls are gone (stains followed the normal).
- Both: spring grass in dense standing drifts with bare, redder soil between (r50, w36) instead of small patches everywhere; near bushes have fine leaves wherever one walks.
- Both: two buildings in the north corner of the city, after the plan, with rooms, on the site map. `today`: the gully that cuts the outer wall in the south-west, and the wall's three thick pieces.
- The outer wall's south-west side moved outwards by up to 11 m onto the plan. The dark line round the royal hollow (its finer mesh) is gone.
- Reviewed by: independent Opus review of pass 17 (`reviews/2026-12-23-opus-after-pass17.md`), findings 1 (surface), 3, 4, 5 and part of 6. A new review follows.
- Checked: walk test, 224 doorways: `complete` none blocked, `today` 3 (as before); day, night, phone, both eras and the site map, no console errors. GPU at 2560×1600 on a loaded machine: `today` 6.5 ms, `complete` 6.2 ms (least of several runs; medians 6.6 to 14.7 with other browsers running; the live pass 17 measured beside it: 6.7 and 6.2).
- Left: the head of the south-west stair after w39; the lobes in the royal hollow; the feet of the complete gate towers; age on the complete walls; the long structure of the north-west court.

## 2026-12-23: pass 17: the bay and the rooms in the ring wall, one crest for the mound, a leaner griffin
- Both: the ring wall opposite the stair had three ways out that never were there. Plan and photos (f73, w37) agree on a closed bay with a bench and three rooms, two of them entered at their far ends:
  built so, on the site map too. The ways and the visitors' path that ran to those openings now go to the south doorway (inferred). w37 is the photo printed the wrong way round: settled.
- `today`: the mound's crest is one broad back that sinks steadily to the east (r27, r28) instead of a row of knobs.
- `complete`: the griffin has round paws, a leaner neck and chest and larger wings of broad feathers (its build stays inferred).
- Found: r18 probably shows the low sun, not floodlights; the night of `today` is therefore marked as inferred. The review's wish for stronger pools of light was not followed for that reason.
- Reviewed by: independent Opus review of pass 15, findings 1 (outline), 4 and 6 (griffin). A new review follows.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3, and the way into each new room; day, night, phone, both eras and the site map, no console errors. Frame time not measured anew.
- Left: the bull's head and legs, standing grass, the mound's crust near by, small buildings in the north corner, the outer wall's separate pieces and the gully in the south-west.

## 2026-12-23: pass 16: a new city of new brick, a crisp basin, palms with leaflets, a closed river wood
- `complete`: its own brick sheet: whole square bricks of 38 cm, tight joints, hardly a corner gone; every eleventh course, the inscribed one, a shade paler. The glazed temple has it too.
  Date palms with narrow leaflets and ringed trunks. The hearths light the huts and the ground round them at night.
- `today`: the mound shows more ledges of its brick courses, cracks and coursed faces and fewer humps (w36). The dark slit behind the plinth's worn edge is closed (w27).
- Both: the royal quarter's basin is drawn on a mesh of 2.7 m, so that its bank and second floor are sharp; the trees along the Dez are a closed belt (w36), in squares that are coarser from afar.
- Reviewed by: independent Opus review of pass 15, `2026-12-23-opus-after-pass15.md` (whole, realism/accuracy: `today` 6.5/7, `complete` 6/6.5). This pass answers finding 3, most of 2, and parts of 1, 5, 7 and 8; itself not reviewed yet.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors.
- Frame time at 2560×1600 in the set view, by the GPU's own clock (least / median of 40, load 14 to 19): `today` 6.4 / 8.3 ms, `complete` 6.2 / 7.2 ms; before (quietest moments, load about 20)
  7.1 and 6.5 ms. The 9 to 10 ms noted in pass 13 was mostly the machine's load. Still slightly above 6 ms. Triangles, `today`: 1.84 → 1.52 million.
- Left: 1 (the crest line from r27 and r28), 4 (row of open rooms behind the south-west ring wall), 6 (griffin's paws, chest and wings, bull's head), standing grass, 8 (today's floodlights as pools);
  two small buildings in the city's north corner, the separate pieces of the outer wall in the south-west and the gully there; the basin's forked trench.

## 2026-12-23: pass 15: the washed-out basin of the royal quarter, brick before the gates, a deeper notch in the mound
- Both: between the palaces and the temple of Nusku the ground falls into the hollow the plan shows (`basin.js`); the rest of the city's ground is even now (it had hills made by noise).
- `today`: before the gates and on the plinth most of the square bricks are still there, without the bright orange ones, the earth between them smoother (w37). The notch between the
  mound's two tops is 1.2 to 1.4 m deeper and the crest falls more to the east (r27); fewer fallen blocks, sunk deeper. The palaces' walls stand higher and lower from place to place. The gravel's watery grain is weaker.
- Reviewed by: independent Opus review of pass 14, `2026-12-23-opus-after-pass14.md` (whole, realism/accuracy: `today` 6/6.5, `complete` 5.5/6.5). This pass answers parts of findings 1, 2 and 3; itself not reviewed yet.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors. Not checked: the site map's page. Frame time not measured anew.
- Left: 4 (green by hollow and slope, closed river wood, palms near by), 5 (rubble slopes), 6 (drain slot, trench behind the front wall), 7 (bare courts and palaces), 8 (night light too
  even, hearths dark); the basin's bank is softer than in the aerial view, as the ground there is a mesh of 8 m squares; the modern road.

## 2026-12-23: pass 14: the badlands towards the river, spring grass in drifts, a calmer mound
- Both: the clay hills between the holy city and the Dez have some sharp crests, ravines and gullies and bare flanks; straw-yellow and green drifts on the plain are stronger (w36).
- `today`: the mound's skin has longer, smoother runs and fewer small pits; its fallen blocks are thick clods in the mound's own colour (w36).
- Reviewed by: the same review as pass 13 (`2026-12-23-opus-after-pass12.md`), finding 5. A new independent review follows.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors. Frame time as in pass 13 (not measured anew).
- Left: a closed wood along the river; the rest as in pass 13.

## 2026-12-23: pass 13: a court floor worn by feet, a camp that is lived in, people with folds, gestures, loads and shadows
- `today`: the paving slab by slab: askew, sunk or raised, corners gone, and covered by earth by its height instead of whole tiles missing (r01, w32). The mound's second top and a
  broad crest stand against the sky (r27). The slot behind the south-west stair is closed (w39; sky had shown through a wall that hung in it).
- `complete`: the camp has about twice as many huts and tents on trodden ground, firewood, hearths ringed with field stones and families sitting round them; people carry jars and
  baskets on the head, sacks, cloth, bowls and bricks in their hands (`burdens.js`), worshippers raise their hands before the altar, talkers gesture. The ground is worn bare before the gates.
- Both: clothes have fine folds; people who stand still throw real shadows; from high up the shadows reach over the whole city.
- Shared: `src/lib/people` has the option `folds` and the poses `talk`, `worship`, `carry`, `headLoad` (published as a commit of its own; off by default).
- Reviewed by: independent Opus review of pass 12, `2026-12-23-opus-after-pass12.md` (whole, realism/accuracy: `today` 6/6.5, `complete` 5.5/6). This pass answers findings 1, 2, 3, 7 and most of 8.
  Finding 4 (spikes before the altar) is the flight of the ring wall's gate seen from 40 cm above it: the test's camera stood in it, the flight itself is sound.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors. Frame at 2560×1600, mean of 6: `today` 10.3 ms, `complete` 9.3 ms (1.8 and
  2.1 M triangles), the machine under moderate load (9-22): above the 6 ms budget.
- Left: the hills towards the river (sharp gullies, closed woods along the water: 5); the approach solved from r28's camera (6); palaces plain and in bare land, rooms thinly furnished; the
  temenos' lines 1 to 2.5 m off; no animals in the city.

## 2026-12-23: pass 12: the mound's outline, calmer brickwork, the way in through the wall, huts of reed bundles
- `today`: the mound's crest after r27, f70 and w40: a small dip behind the stump, a second top, then a long ridge sinking to a low torn edge instead of a deep saddle and a cliff. The
  narrow stair up the rubble on the north-west (f70); the drains cut through the plinth (w27); the visitors' path passes through the temenos stump between smooth square-ended walls and
  the thicket is one mass, about twice as high (r28); white information panels; paving in joined patches.
- Both: brick joints narrower, lighter and filled to differing depth, bricks more uneven in length. The altars' niches are narrower.
- `complete`: the altars' cornice has an underside (the sky showed through); the griffins modelled anew (paws, beak, feathered wings, mane); reed huts of mats over tied bundles, tents
  that sag between their poles, with ropes; the steps of the ring wall's gates have closed sides.
- Reviewed by: independent Opus review of pass 11, `2026-12-23-opus-after-pass11.md` (whole, realism/accuracy: `today` 6/6, `complete` 5.5/6). This pass answers findings 1 to 3, most of 4, 5
  and 6, and part of 7; finding 8 came from two wrong camera spots of the test, not from the scene. Scores after this pass follow with the next review.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors. Frame time not measured anew (last: pass 11, over budget under load).
- Left: people without folds and with few poses; goods at doors and on roofs, plaster repairs; the altars' missing top bricks; platforms that look like slabs of concrete; an outer bank too
  even; the long structure of the north-west court; the temenos' second line and north-east side.

## 2026-12-23: pass 11: the altars as they stand, a mound with two tops, paving brick by brick, the outer wall
- Both: the round altars after w37, f73, r01 and w32: one half high with its arched niche, the other a low platform with a stepped recess, a straight wall between; the south-west and
  north-west ones moved to their places on the excavation plan. The low line outside the north-western temples is built (its use unknown).
- `today`: the mound has its second peak, the saddle and a coursed face on the north-west; paving lies or is gone brick by brick, chipped and cracked; a gravelled path with ragged edges,
  the thicket on the approach, shoots and stones in drifts; the outer wall's bank is a relief of its own, paler and stonier. Banks and stump feet without stretched streaks.
- `complete`: the outer wall stands without gaps over the hills; recesses darken beside the buttresses, so that these show in shade; no blue sky light under roofs; weaker moon in lit courts.
- What stands beyond 240 m now stands on the ground as drawn (stones and bushes had floated or sunk).
- Reviewed by: independent Opus review of pass 10, `2026-12-23-opus-after-pass10.md` (whole, realism/accuracy: `today` 6/6.5, `complete` 5.5/6.5). This pass answers findings 1 to 4, 6 and
  parts of 5 and 8. Scores after this pass follow with the next review.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, map, both eras, no console errors. GPU time at 2560×1600, least / median: `today` 7.0 / 9.1 ms, `complete` 8.6 / 13.1 ms,
  with the machine under heavy load (80-100): above the 6 ms budget as measured, to be measured again when it is quiet.
- Left: people without folds, the griffin's legs and beak, the bull's muzzle (7); sharp facets on tops of stumps, the gap beside the ring wall's steps (5); white information panels; the
  tomb's bright spot; the slanting flight on the torn face; the long structure of the north-west court; the temenos' second line; thinly furnished rooms.

## 2026-12-23: pass 10: rounded mud walls, open ground without streaks, the keepers' posts, lines and grilles
- `today`: free corners of the earth stumps are rounded, the coat has fallen in hollows on the temenos (r28, r39), tops wash less into dunes; posts with slack lines round the
  altars and along the path, iron grilles at two stair doors (`visitors.js`; their side is not certain).
- Both: the ground no longer looks stretched at low angles (the streaked noise is out of it); the Dez's trees are lumpy crowns of many sizes that run together into belts (w36).
- Reviewed by: the same review as pass 9 (`2026-12-23-opus-after-pass8.md`), findings 5 and 8 and the missing ropes and grille. A new independent review follows this pass.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors.
- Left: the curved line outside the north-western temples, the long structure of the north-west court, the temenos' second line; the north-west part of the temenos' north-east side
  2-4 m inside the plan's band; rooms and storerooms still thinly furnished; frame time of `today` on a quiet machine.

## 2026-12-23: pass 9: the south-east court's slanting wall, a modelled bull, ravines on the mound, a camp lived in
- Both: the straight wall that cuts the south-east court, with its stub and piers, from the excavation plan; the fourteen platforms moved outside it. The gates' steps have eleven
  risers, the lowest three wider between low outer piers (w39).
- Both: bricks differ less from neighbour to neighbour and more in stains metres wide (r40, w39); plaster loss without vertical jags.
- `today`: the mound has ravines down its slopes, sharper ledges and tilted slabs of the core along them (w36).
- `complete`: bull and griffin are one skin over trunk, legs, neck and hump (`skin.js`: a smooth union of limbs taken off a grid), heavier muzzle, folds in the skin; the camp has
  hearths that burn by night, jars, baskets, bundles, mats and trodden ground (inferred), and no shelters run into each other; night light no longer changes at a level line.
- Reviewed by: independent Opus review of pass 8, `2026-12-23-opus-after-pass8.md` (whole, realism/accuracy: `today` 6.5/7, `complete` 6/7; after pass 6: 6/6.5 and 5.5/6). This pass
  answers findings 1, 2, 3, 4, 6 (camp) and parts of 5 and 7.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; the site map's landing places all free; day, night, phone, both eras, no console errors. Frame time not measured (machine under load).
- Left: rounded ends of the stumps (5), river woods as belts and the bank's cut face (8), rope and grille by the altar and stair (review, section 1), the curved line outside the
  north-western temples, the long structure of the north-west court.

## 2026-12-23: pass 8: the bull after the museum piece, a new griffin, coated stumps, trodden paths
- `complete`: the bull redrawn on a side photograph of the restored one; the griffin rebuilt with crest, feathered wings and talons (inferred); limbs no longer twist.
- `complete`: trodden paths lead from every outer door to the nearest paved way (`door-paths.js`, inferred), on the ground and on the map; the painted ground now
  reaches the royal quarter, so the processional way is paved all along.
- `complete`, night: the stages' lights differ from bowl to bowl and fade towards the top, no longer like floodlights.
- `today`: the ruins outside are level stumps with a coat of mud and upright sides (r28), broken into humps only in places (r39), no longer dunes.
- Reviewed by: the same review of pass 6 (findings 5, 7, 8 and its night remark); an independent review follows. Different this time: two passes on one review.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone and map, both eras, no console errors. Frame time not measured (machine under load).
- Left: steps worn as geometry, the long structure of the north-west court, the slanting line across the south-east court, the ring wall's offsets by the Royal Gate.

## 2026-12-23: pass 7: the ziggurat's true angle, a trodden court, full storerooms, a city in use
- Both: the ziggurat is no longer square: map and excavation plan agree on about 1.4° (NOTES.md#angles). Stages, rooms, stairs, footings, guardians, fires, lamps and the site map lean
  together (`leaning()` in `footing.js`, `lean()` in `ziggurat-measures.js`).
- `today`: the court is trodden earth with patches of cracked slabs (r31, w32), no longer one tiled sheet; bricks differ more, with deep joints (r31, r42); the round altar's courses are level again; the
  mound has broad washed backs instead of ripples (w36); clay is the plain's base colour; rounded stones.
- `complete`: storerooms filled on both sides (baskets, small pots, jars of fired clay); the gods' images veiled in dyed wool; bowls, mats and blue bands in the cellas; crenels unbroken over the
  joints of the walls; plaster of different ages, patched, damp at the foot; spouts; buttresses on the temples. All inferred, see README.
- Both: a tower that blocked the Royal Passage is gone.
- Reviewed by: independent Opus review of pass 6, `2026-12-23-opus-after-pass6.md` (whole, realism/accuracy: `today` 6/6.5, `complete` 5.5/6); this pass answers its findings 1, 2, 3, 6 and parts of 4, 5 and 7.
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors.
- Left: the bull and griffin (8), steps worn as geometry (4), ruined walls of the outer buildings (5), the long structure of the north-west court, ways to the palaces' doors.

## 2026-12-23: pass 6: lamplit rooms, a peopled city, the temenos gates, a drier plain
- `complete`: women, children and workmen beside the men, in dress after the queen's statue (NOTES.md#dress; new outfits in the shared people library), in
  groups that face each other, none in front of the gate's stair. Every room has oil lamps whose light falls off; gypsum walls with grime and trowel marks.
- `complete`: each stage stands on a plinth (w19); the slits of sky under the crenels are closed.
- Both: the temenos on the plan's line in the north; its towers had stood on the inside and now stand outside; gates as deep as on the plan; the two walls before
  the Susa gate; the tower of Nur-kiprat moved to the gate in the south-east wall (inferred). Round altars with their steps and niche (w32).
- `today`: ruined walls of uneven height, the ring wall crumbling except where it was restored; courses that sag; the plain with long drifts of dry grass, clearer
  paths, higher hills and a hazy horizon (w36). Paving no longer shows a bare square in the palace court.
- Both: doors to the halls over tombs 1 and 3 and to the piers' cells, which could not be reached on foot.
- Reviewed by: independent Opus review of pass 5, `2026-12-23-opus-after-pass5.md` (whole, realism/accuracy: `today` 6/6.5, `complete` 5.5/6.5); this pass answers its
  findings 2, 5, 6, 8, parts of 3 and 7, and section 1 (built or listed on the map).
- Checked: walk test, 217 doorways: `complete` none blocked, `today` 3; day, night, phone, both eras, no console errors.
- Left: README, "Known gaps"; roofs and blank walls of palaces and temples (7), the mound's skin (4), guardians, frame time on a quiet machine.

## 2026-12-23: pass 5: the palaces from the plan, true walls round the court, a gullied mound
- Both: Palaces I, II and III traced anew from the site plan after a fault in its fit was found (NOTES.md#palaces); added the rooms north of the palace of
  the tombs, all four pieces of Palace II, a building of thick walls by the gateway, a building with rooms and a thinner wall inside the south-east temenos wall.
- Both: the ring wall and the temenos moved onto the plan's lines; the south-west ring wall has its real thickness, a third doorway and two rooms with
  benches; earth no longer pokes through the foot of the ring wall.
- `today`: the mound is gullied, with broken ledges, drying cracks and clods (w36, r42); the arch over the stair is closed with mortar (w39);
  yellow and dark red bricks among the brown ones (r42).
- `complete`: shallow buttresses on the palaces' outer walls (inferred).
- Reviewed by: independent Opus review of pass 4, `2026-12-23-opus-after-pass4.md` (whole, realism/accuracy: `today` 6/6, `complete` 5.5/5.5); this pass
  answers its findings 1, 2 and 3 and part of 5. A review of this pass is still to come.
- Checked: walk test, 212 doorways: `complete` none blocked, `today` 3; day, night, phone and map without console errors.
- Left: README, "Known gaps"; frame time on a quiet machine; interiors, dress and guardians (findings 6 and 7); the sun in the north (shared sky).

## 2026-12-23: pass 4: rooms inside the ziggurat, furnished halls, the badlands and the Dez
- `complete`: the first stage is hollow where it was: 28 rooms from the excavation plan, storerooms with stairs down from the first terrace, the two
  temples of Inshushinak, with goods, podiums, door leaves. Temples and palaces furnished (benches, mats, jars, ovens, awnings), doors that led into walls or
  tomb stairs corrected: the walk test now tries every one of the 151 doorways. Rooms have light by day. By night every stage has its fire bowls.
- `today`: the brick arch over the south-west stair (w39); ruins' walls joined without gaps; finer, less rippled mud.
- Both: badlands with ravines, spring grass and trodden paths after the photograph from the mound (w36); the Dez on its mapped course with its woods. The
  engine's camera ended at 1.2 km and hid it: this scene now sees 9 km.
- Map: the rooms, the closed inner row, and everything known but not built yet, greyed; areas marked by era.
- Method: a list made from plan, map and photos before building; the plan laid over the scene's outlines, which found the errors in NOTES.md#angles.
- Reviewed by: the pass-3 review (`2026-12-23-opus-after-pass3.md`) set the work; an independent review of this pass follows with the next commit.
- Left: README, "Known gaps"; 12-14 ms at 2560×1600 on the loaded machine; three doorways of today's ruins cannot be stepped through; the sun in the north.

## 2026-12-23: passes 2 and 3, after the independent review of pass 1
- `today`: the stumps of temples, palaces and temenos are no longer boxes: rounded, uneven, washed tops, sides with fallen plaster and bare
  mud brick, a skirt of mud at the foot (`worn.js`; photos r22, r39). The mound is rebuilt on its crest line as read off r51: one broad back with shallow gullies and a broken scarp on the
  south-east; the two torn bands on the south-west are solid broken courses (`torn.js`), no longer loose bricks on sand.
- `complete`: the royal tombs have brick vaults as excavated; the light leak along their foot is closed; the invented jars are gone.
- Guardians: legs joined to the body without open rims. Rooms are lit by day by the light from their doors.
- Reviewed by: independent Opus reviews after pass 1 (`2026-12-23-opus-after.md`), of the draft of pass 2 (`…-after-pass2.md`, never published by
  itself: the mound's shape was its first finding) and after pass 3 (`…-after-pass3.md`), all in `reviews/`.
- Scores (whole, realism/accuracy): `today` 4.5/4.5 before, 5.5/6.5 after pass 1, 6/7 now; `complete` 0, 5.5/6, 5.5/6. Method: the crest line and wall
  tops read off the classic photo with its solved camera, which raised the opening view more than any added detail.
- Left: the sun shown in the north (shared sky library, reported); bare halls; plain long walls; too regular brick close up; hard-edged
  night light; Elamite dress; ground clods; no frame time at 2560×1600 yet.

## 2026-12-23: pass 1 of the new build: the whole holy city, today and about 1250 BC
- **Changed:** built anew. The camera solved from the classic panorama and every face of the ruin set from it; a new brick;
  the whole plan (ring wall, temenos, outer wall, temples, palaces with tombs to go down into, courts with altars and
  platforms, reservoir) over real elevation data; the `complete` era: five stages with stairs to climb to the glazed temple,
  guardians, fire bowls, tents and reed huts, people; walking, flying and the site map in both; night after r18.
  The way of working: plan and walls as data, one masonry kit that writes the walkable floors too, and a headless walk
  test without a browser that tries every stair, gate and map jump in seconds.
- **Reviewed by:** Opus, `reviews/2026-12-23-opus-before.md` (the old scene: 4.5 / 4.5) before; the review after this pass follows with the next commit
- **Left:** see README.md, "Known gaps".

## 2026-12-22: place folder
- **Changed:** places/chogha-zanbil/ made to the repo standard (README, SOURCES, NOTES, CHANGELOG, reviews, briefs).
- **Reviewed by:** none
- **Left:** the refine round and the `complete` era (see below); fill page URLs, authors and licences for the r* rows
  in SOURCES.md.

## 2026-12-16: outside review; refine round briefed (no code change)
- **Changed:** nothing in the scene. An outside review scored the committed state realism 5.5/10, accuracy 6.5/10,
  with seven findings, one fact and three keep points. A refine round was briefed: check each point against the named
  photos (CONFIRMED / REJECTED), fix the confirmed ones worst first, keep the keep points, at most 10 ms at 2560×1600.
- **Reviewed by:** Codex (`reviews/2026-12-16-codex-codex.md`); orchestrator note "not checked against the photos yet"
  (`briefs/2026-12-16-later.md`); brief in `briefs/2026-12-16-task.md`.
- **Left:** the refine round has not been carried out; the scene files are unchanged since 1da139c.

## 2026-12-15: 1da139c ragged brick tiers, temple corner and mud core, ruins in the foreground, wall lamps at night (pass 2)
- **Changed:** after the review of pass 1: stages measured from r27 (tops 6.8 / 12.4 / 17.2 / 20.6 m) standing in
  ragged stretches; upper temple corner to 26.6 m at top left; gullied mud crest; stairway up stage 2; instanced rubble
  heaps and half-buried stumps; the low outer wall at the foot; brick shader with original vs repaired patches,
  per-brick tone, rounded edges, damp feet with salt, putlog holes; one lamp per stage-1 panel with 1/r² falloff;
  new `ground.js` (cracked clay, grit, runnels, ruts, footpath, clumped tufts, shrubs, pebbles); foreground ruin walls;
  desktop camera 235 m fov 26, phone 178 m fov 38. Then upper tiers eroded more, brick warmer (`#bb8052`), ground warm
  tan, smoother shrubs, warm brown night ground. Committed with the loader, `built: true` and the README row (pass 1
  was never committed on its own). Headless 2560×1600: day 7.3–9.7 ms, night 8.0–9.5 ms.
- **Reviewed by:** orchestrator review of pass 1 (`reviews/2026-12-16-orchestrator-review-not-accepted-yet-fix-these-log-in.md`;
  file date 16 Dec, written before pass 2); build log `briefs/2026-12-15-progress-before-refine.md`.
- **Left:** wall tops too boxy, temple corner steps down too evenly, brick courses only tone at this distance, no glazed
  bulls or gate guardhouses; over the frame budget.

## 2026-12-15: complete era briefed (not built)
- **Changed:** nothing in the scene. A brief for a `complete` state about 1250 BC (five stages, about 52 m, temple on
  top, glazed brick, bulls at the gates, processional way).
- **Reviewed by:** none (`briefs/2026-12-15-chogha-zanbil-eras-task.md`)
- **Left:** all of it; the job was never run and the scene has no `eras`.

## 2026-12-15: first build (pass 1, not committed on its own)
- **Changed:** 32 Commons and 38 other reference photos gathered; `ziggurat.js`, `textures.js`, `shade.js`, `noise.js`
  and the scene written: paved court, dusty plain, cracked crust, enclosure wall stumps, temple foundations, round altar,
  16k dry grass tufts in the wind, thorn trees, date palms, shadow-mapped sun, floodlights at night; then the camera moved
  to the corner view inside the enclosure (f70, r07, f80), its own phone view. The first worker stopped on a network
  error and was resumed. Headless 2560×1600: day 4.0–4.5 ms, night 5.8 ms, phone 2.5–2.9 ms.
- **Reviewed by:** orchestrator: not accepted, six points (stages, ruin, brick, ground, phone, night)
  (`reviews/2026-12-16-orchestrator-review-not-accepted-yet-fix-these-log-in.md`); log `briefs/2026-12-15-progress-pass1.md`.
- **Left:** a low dome with two tiers, clean box walls, blurry ground with spike artefacts, half-empty phone frame,
  even floodlight; all taken up in pass 2.
