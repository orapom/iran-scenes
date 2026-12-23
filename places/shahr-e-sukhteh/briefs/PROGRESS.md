# Progress: task 1 (land, plans, era today)

- 02:06 Started. Read the rules, notes and sources; looked at all photos, figures and the satellite image.
- 02:09 Found the filled, scaled plan of Building 1 in paper G (page 14): it lies on the aerial of paper C with 1-3 px of error.
- 02:13 Decision: plans are kept as outlines of standing wall (outer ring + holes), not centre lines: thickness and doors stay exact, and the next task can raise the same outlines. All 11 plans traced (gen/trace.py), laid on the satellite image and checked by eye (W/check/).
- 02:13 Decision: the captions on page 28 of paper S do not match the pictures (the grid without doors is called "House of the Pit"): the sheet without doors, 20 small rooms, is taken as the House of the Foundations, as the text describes it.
- 02:13 Found: refs/c-006.png is an error page, not a picture (the download was refused). Left alone.
- 02:32 First frames: set view, digs, cemetery, plain all stand. Start-up 0.85 s. Mended: colours against sampled photo colours, wall profile, pebbles too big, holes at tile seams.
- 03:24 Decision: the ruins are part of the ground (one height field per dug area, drawn by the ground's own tiles), not meshes on it: rounded stumps, trench edges and walking come out right in one go.
- 03:24 Decision: viewpoint c2016-11 (great stair of Building 1), reasons and camera in PLAN.md.
- 03:24 Mended on the way, each against a photo: salt too white and too much, pebbles too big, floors too brown (sampled colours), plank-like cracks, holes in the ground while tiles load, a stray flight of steps in the House of the Stairs, night too dark. Added after photos that arrived meanwhile (c2016-24, -28): opened graves, white number plates.
- 03:24 Measured (shot.mjs, 2560x1600, load 24-37): set view GPU 4.1 ms least / 5.4 median by day, 4.5 / 7.9 by night; frame 10.6 / 14.5 ms with that load. Reachable views GPU least 6-11 ms: over the budget from the air unless a quiet machine shows less. Start-up in the scene 0.8-1.3 s, console clean, desktop and phone.
- 03:24 Checks: site map format clean and the full map looked at; every plan laid over the satellite (W/check/); walked up the great stair with key presses; era switch 5 of 6 ok: the sixth stood on a wall top, which is 1.8 m lower today, so the visitor comes down with it.
- 03:24 Five biggest differences left against c2016-11: the photo's sky is overcast and pale; its walls in front are broader and lower; torn plaster and clods on the platform are missing; the cracked mud in the photo is finer; the walls behind the stair look a little fluted.
- 03:24 Not done or weak: gullies modelled, not surveyed; North rooms laid out by us (D); which ruin is which house is a judgement (C); references mostly from Commons; no night photo found; no independent review yet, SCORES.csv has no rows; Building 20's scale bar read as 3 m.
- COMPLETE YEAR: -2499, دورهٔ سوم شهر سوخته, Period IIIA
- Changed shared files (this worktree only): src/places.js (entry), src/view.js (loader). Nothing committed.
- 03:24 DONE

# Task 1c

- 03:25 Started. Read the rules, plan, notes, reports' addendum, code, last frames.
- 03:48 Set view solved again from 15 points; walls rebuilt from distances; south rows retraced from the photo; Building 33 matched; seven more digs traced; modern buildings rebuilt. First comparison of the other areas next.
- 04:00 Second round on the other areas: lane level with the ground outside, lids' eyes dark, ground without rows or spots from the air, west rise added.
- 04:35 A done. Camera solved from 15 points (error 0-8 px of 1000 for most, 15-41 px for four; PLAN.md "Viewpoint"). Compared with one photo each: Burnt Building c2016-01, residential area c2016-37, cemetery c2016-28, lane c2019-09, Building 20 c2016-23. Best match: Building 20, set view, cemetery. Weakest: Burnt Building (too clean); its photo and the residential one were assigned by us, the captions do not name them.
- 04:35 Decision: the nearest walls are set from the photo itself, because the tracing of the aerial was some 0.3 m out there.
- 04:35 Decision: the page opens on 10 June, 09:00, with true sun places. Why: the view looks north, so a winter noon sun lights every south face flat; a high eastern sun gives the photo's dark west faces.
- 04:35 B done. Building 33 matches the plan of Layer 3, so what stands is the House of the Courts; renamed. Added: Workshop 28, building SE of Building 20, west ridge, path digs, Trench 5 and spoil, southern trench, west cut, small cemetery trenches, pale digs, pink flat, shelter, visitor building, walled plot, museum complex.
- 04:35 Decision: Building 20 keeps 20 x 17 m. The report's fig. 31 scale bar gives 32 m, but its Space 1 (2.50 x 4.42 m) confirms ours.
- 04:35 Decision: Central Quarters are on the map only. The squares map is 18-33 m out on four known digs and nothing shows on the satellite, so building walls there would be an invented spot. Parts with no known place stand on the map as a column off the west edge, named "place not known", because the map format needs an outline.
- 04:35 Found by walking with key presses: a gap at the head of the great stair stopped the visitor; closed, checked up to the platform.
- 04:35 C done. `eras` is today only, the switch is gone from the page, the code for `complete` is kept but was NOT run after these changes (dig/field.js was rewritten for both). check-places: 0 failures. Site map check: clean, 206 areas, 15 not built. GPU set view 4.9-6.3 ms least by day on a loaded machine; the medians go over 6 ms, so the budget is not proven until a quiet measurement.
- 04:35 The last two changes (uneven stumps, lids beside the pits) were looked at by day on desktop only; set-night and the phone pictures in W/shots are from the build just before.
- 04:35 Not cleaned up: deleting was refused in this session, so W/shots/final-*.jpg (old pass), W/t/, W/p1-p4.jpg and wt/dist-shahr-e-sukhteh are still there. One slip: `pkill -x cat` was run once at about 03:58 and may have ended a `cat` of another session.
- Changed shared files: none in this task (src/places.js and src/view.js as before). Nothing committed or published.
- 04:35 DONE

# Task 2, stages 1-3: the city of 2500 BC

- 04:40 Started. Read the brief, the addendum, PARTS.md, plan, notes, reports' plans (Building 33 Layer 1, Central Quarters compound, Building 20's reconstruction, Building 1), the rules on walls, doors, stairs and roofs, what is said of the lake.
- 04:47 Decision: `complete` no longer uses dig/field.js (a height field gives melted edges). Buildings are meshes with straight faces, made from the same traced walls: gen/whole.py turns outlines into rooms, doorways, roofs and wall faces (plan/whole.js). dig/field.js serves `today` alone.
- 04:58 Building 33 (Layer 1) and the Central Quarters compound traced into the same form. Rooms without a preserved doorway get one through the thinnest wall, marked `made`.
- 05:00 Decision: the city's other houses come from a rule (gen/city.mjs), about 2,260 of them on the mound's own relief, each with its own plan from its seed (whole/house.js).
- 05:10 First pictures: runs, console clean, set view 4.2 ms GPU.
- 05:20-06:05 Doorways measured anew on the walls (narrowest way through, middle of the jambs); rooms that nobody could enter opened by rule. Found by a program that walks every room without a browser, now gen/check-rooms.mjs.
- 06:20 Mended: the set view's eye stood only 0.2 m over the new ground; the square before Building 1 now climbs 1.3 m to the gateway as the ground does today, and the switch of era leaves the visitor in place. Cliffs between neighbouring house plots gone.
- 06:29 Walked with key presses: square, gateway, great stair, room behind it; a house's stair up to its roof. Both arrive.
- STAGE 1 READY: Building 1 (set view; ?era=complete), Building 33 (150, -412), Central Quarters compound (300, -166), lane of Area 26 (453, -268), eastern houses (722, -150), Building 20, Burnt Building, Workshop 28. All roofed and furnished.
- STAGE 2 READY: lake (72, -470), pond, river arm with fields, marsh, great lake far west, reeds, tamarisk, poplars, palms, cemetery ground.
- STAGE 3 READY: 2,265 inferred houses, 30 ha of roof and court; look from (255, -400) 45 m up, and into any house near (304, -416). `eras: ['today','complete']` is set; map of its own for the era, README table "Known / inferred", PLAN.md, NOTES.md, PARTS.md, CHANGELOG.md brought up to date.
- Decision: a low south wall (1.05 m) and a gateway before the great stair of Building 1. Why: the plan gives the wall's line only; a full wall would hide court and stair from the opening view. Marked as ours in README and PLAN.
- Decision: Building 20, the Burnt Building and the lane of Area 26 stand although later, as the brief asks; the map and README say so.
- Decision: short inner flights that lead to no known floor are left out; doorways between two floor heights in Building 1 are bricked up.
- Checks: check-rooms 213 buildings, 1,509 rooms, 3 not reached (small rooms by the lane of Area 26); check-walk: all 252 map jumps have a floor; check-era-switch 6 of 6 ok; check-freeze longest 63 ms (it opens `today` only; near and shell work of `complete` timed apart, under 11 ms a step, plants up to 28 ms); check-places 0 failures; console clean, day and night, desktop and phone.
- `today`: same triangles and calls as before (1,218,362 / 188); before and after pictures differ no more than two runs of the same build. Its shader text is unchanged.
- GPU at 2560x1600 on a busy machine (load 12-17), least / median: `complete` set view day 5.6 / 9.1, night 5.1 / 5.6 (at a quieter moment 4.2 / 4.3); on foot 3.4-5.0 least; from the air 6.2-7.0 least, over the budget: to be measured on a quiet machine. Start-up 0.9 s.
- Still weak: thin wall ends at the roofs of Building 1; seams beside some doorways; grey jars blue at night; no life yet; no independent review.
- Left clean for the next run: whole/later.js (what the map shows as not built), near.js `glow` of each building (places of hearths and ovens, for fire light), whole/square.js, whole/things/.
- Wish for the shared library: none yet (people come next).
- Changed shared files: none in this task (src/places.js and src/view.js as before). Nothing committed or published.
- 06:39 DONE

# Task 2b: the city mended

- 06:40 Started. Read the brief, reports on doorways, plan, notes, code, last pictures.
- Cause of fins, slits, hanging beams (points 1, 2): wall faces, roofs and doorway heads were traced and straightened apart, and the line between two floor heights ran lengthwise through walls. New: gen/net.py, one net of shared lines with one label a spot; plan/whole.js made again for all thirteen buildings. Old files of the generator's input are not in the repo: plans.json is made as the head of gen/whole.py says.
- Decision: where a roof stood open to a court or the outside, a wall with a doorway closes it (marked made). Why: a roof edge needs a wall under it, and no beam may end in the air.
- Decision: the opening in the low south wall of Building 1's court is 4.1 m wide (was 2.7), the cheek of the stair 2.05 m stepping to 1.3 m. Why: both are ours, and the stair must be seen whole.
- Decision on doorways: nomination file p. 39 says of the whole city that inner doorways had a vaulted ceiling and no leaf, and the main entrance a wooden door on a stone base. So all inner ones are vaulted, only main entrances have beams (the beams are ours). In NOTES.md.
- Decision: one doorway of the tracing beside the great stair (255.2, -468.9) is walled up, as the opening next to it leads to the same room.
- Plaster: the streaks came from noise read on the ground plane; now read in the plane of each wall. Wood, reed, stone and pottery were pale and bluish because their colours were given as seen but read as linear.
- Strip of sun under every ceiling: shadow bias of 0.36 m; now 0.07 m, in this era only.
- Jumps: whole/spot.js picks the place with the longest view; furniture leaves it free. Seven living rooms of common houses added to the map. The thin light line at a doorway in complete-room.jpg is a sunlit court seen through that doorway (worked out from the corners), not a gap.
- Compared with rp/cq-04: compound has its double wall, corner blocks, inner wall and open court as drawn; its gates and most joining doorways are ours.
- Checks: check-rooms 213 buildings, 1,512 rooms, 0 not reached (the three by Area 26's lane open now), roofs by stair 187 of 187; check-walk --era=complete 260 jumps, all with a floor; check-era-switch 6 of 6 ok, no errors; check-freeze longest 120 ms on opening, under 50 ms after (it opens today only); check-places 0 failures; no console errors in any picture run, day and night, desktop and phone.
- Order: era switch and freeze ran before the last small change (light on inner walls, foot shade in the shader); build, pictures, check-rooms, check-walk and check-places after it.
- today: same triangles and calls (1,218,362 / 188). Its shader text was not touched, shadow bias kept. Pictures before and after differ by 1.5 of 255 on average, two runs of one build by 0.8; 0.08 % of pixels differ visibly.
- GPU 2560x1600, load 13-27, least: set view day 5.2-6.3 ms, night 5.3-6.4; on foot 3.7-8.0; from the air 5.8-11.1. The budget of 6 ms is not proven: measure on a quiet machine. All figures in README.md.
- Weakest now: rooms are dim and evenly lit; rounded lines of the tracing make some fronts of Building 1 wavy in plan; steep banks beside a few houses show smeared soil; roofs of the known buildings are bare; set view without people.
- New files: gen/net.py, whole/spot.js, whole/things/roof-things.js. Changed shared files: none in this task (src/places.js and src/view.js as before). Nothing committed or published.
- Fresh pictures: ../shots/complete-*.jpg (new: complete-houseroom.jpg); those of before in ../shots-before/.
- 08:13 DONE

# Task 3: life, crafts, finds, night

- 08:30 Started. Read the brief, rules, reports' text and plates on dress, graves, crafts, animals, finds.
- Decision: the light of rooms is baked at the corners while a building is made (whole/light-in.js), day and fire apart. Why: thousands of rooms with fires, no cost while walking. Only two point lights exist, for people and animals.
- Decision: a page opened in `complete` has the date 23 June: on 10 June the moon is not up at 22:00, which is why the night was flat. Coming from `today` the date stays; a night without moon is lit softly from the south-west (ours).
- Decision: no donkeys (only wild ass is known), no camels (a few bones only), no horses. Women's dress after the bronze woman (nomination file p. 106), men's inferred.
- Decision: the ten kinds of grave lie open side by side so that they can be seen; the README says that this is ours. The dead are wrapped, no bones shown.
- Decision: goblet and game (2600-2400 BC) lie by a shaft grave in `complete`; the eye (about 2800 BC) only in the museum.
- Decision: the octagonal hall of the museum got a real doorway and hollow walls; its room is made only within 60 m. `today` set view: same 1,218,362 triangles / 188 calls.
- STAGE 1 READY: set view by night (?era=complete&theme=night), room with hearth (151.7, -346.7), room with lamp (135.1, -440.6), the town by night from (255, -400) 45 m up.
- STAGE 2 READY: set view, street (268, -400), lake landing (72, -480), cattle (58, -436, looking south-west), roofs from (304, -416) 7 m up.
- STAGE 3 READY: kiln (193.9, -459.9), weavers (279.6, -462.4), alabaster (-127.5, -781), beads (-88.5, -780.6), reed (-65.5, -778.9), wood (-104, -780).
- STAGE 4 READY (`today`): museum hall (808.6, 782.4), each case is on the map; close pictures ../shots/find-*.jpg.
- STAGE 5 READY: cemetery (-1, -9), burial (-12.9, -28.6), every grave on the map.
- Checks: check-rooms 213 buildings, 1,512 rooms, 0 not reached; people and animals placed: none in a wall or doorway (4,500 tested by a script), walkers' ways clear; check-walk both eras, 203 and 277 jumps, all with a floor; check-places 0 failures; check-freeze today longest 191 ms (first night), with era=complete 133 ms; no console errors in any run, day and night, desktop and phone.
- check-era-switch on the last build: 6 of 6 ok, no errors, longest stop 146 ms (299 before the figures were shaped a few at a time).
- **Budget not met:** set view by day 6.4-9.0 ms least, by night 6.9, on a loaded machine (`today` in the same hours 4.8-5.5). The view from the air came to 7.1-11.6: not brought down as asked; full houses now end at 170 m there, far animals are a few faces. What costs is the ground's shader (3-4 ms) and near people (1-2 ms). README, "Frame time".
- Weakest now: hands do not work, people only pose; women's dress too long; people close by are costly; rooms by day still brownish; the lip of round pits is a little ragged.
- Wishes for the shared library (src/lib/people): a `gown` that ends below the knee (option for its length); no fringe by option; a plain chignon with a ribbon; poses `grind` (both hands on a stone, to and fro), `spin`, `pour`, `weave`, `drill`; small idle motion of arms; two levels between near (9,000 triangles) and far (800); one crowd whose casts can be shown and hidden (day, evening) without two batches.
- No shared files changed in this task. Nothing committed or published. My test pictures, run scripts and logs are deleted, my server on 8430 is stopped; kept beside the worktree: perf.mjs, ab.mjs (cost of single things), syn.mjs (nobody in a wall), bench/ (finds and animals alone).
- Fresh pictures: ../shots/complete-*.jpg, life-*.jpg, life-night-*.jpg, find-*.jpg.
- DONE

# Task 5: `today` true to the photos, and the plain faults of `complete`

- 11:02 Started. Read the review, rules, guide, notes, plan, logs and code.

- 11:19 **STAGE 1 READY** (complete: plain faults). What and why:
  - Banks: the compound of the Central Quarters moved 30 m north (`whole/known.js`; its place has 18-33 m of error, and at the old place its south end hung over the edge of the second hollow, floor 12 m, ground 2 m); its ground levelled, the hollow's edge eased to 1:6, the pond's north shore moved to z -140 (all inferred). Houses take their floor from the ground before their door; the ground is no longer pulled up round them, only a ramp at each door (steeper than 0.6: 0.03 % of the ground near walls, all by Building 1, whose court is measured); walls go down to the lowest ground (`town.foot`).
  - Green by the water only up to 1 m above it.
  - Walls in one plane: 1088 pairs, all of upper rooms standing flush with the house below (seen at 200,-461,-90,10); set in by 10 cm. New `gen/check-planes.mjs`: 0 left of 150615 faces.
  - The hanging line in Building 1's court: a 20 cm sliver of the low wall's top along the high wall (from the tracing), given to the high wall.
  - Graves: whole rims in three rings; kinds 5 and 6 of brick on the ground as in U p. 64; the bowl upside down over kind 10 (U p. 67).
  - Walkers rerouted; `gen/check-walkers.mjs` tests all paths in the square against mats, bricks, mud, fire and people: 0 faults.
  - Night: the people round the fire (by day those at work) are made in start-up; in the first frame at 22:00. Start-up 1.18 s on the loaded machine.
  - Look at (era=complete): 300,-120,0,-3; 200,-461,-90,10; 255.3,-465,-60,-3; 4,-26.2,0,-42; -22,-15.6,0,-42; 4.3,-17,0,-60.

STAGE 2 READY 11:56. Burnt Building: the ruin plan lies right (gen/fit-plan.py: best at shift 0). Wrong was what had been read off the satellite mosaic with the origin pixel 2195, 1819 in place of 2181.55, 1806.2 (gen/trace.py works it out): walkway, wire fences of the cemetery, mound outline and washes, map areas stood 6.9 m too far west and 6.6 m too far north. All corrected; the walkway now runs round the ruin as on the image. The path: OpenStreetMap draws one line through the ruin, the image shows two that end at the walkway: plan/ways.js and gen/ways.py follow the image.
Finds: seals on a round grid (kit.js disc) without saw-teeth, seal grooves and board as a true plait after U p. 140, goblet of pale buff clay with two-stemmed plants and feathered boughs after U p. 138, painting without a seam, the eye with a gold-ringed dark pupil and a copy five times as large beside it (on the label). Look: /parts/?part=shahr-e-sukhteh/seals, game-of-twenty, goat-goblet, artificial-eye; 583,87,30,-8; from above 581,68,0,-89,55.

STAGE 3 READY 11:56. Visitor building after c-089, c2019-26, c2019-04, new files today/mud-kit.js, visitor-building.js, visitor-court.js, mast.js, ramp-walk.js. Counted: east wing 5 vaults to the road and 5 behind, each with a catcher (6 to the front row counted with the one behind the north bay), north block 2 rows of 7, 6 catchers; one arched way through, 2 lattice windows, 3 boards, boulder, 2 brick edges, white bowls, mast at the north-west corner (place found by the lines of sight of two photos). One walks through the arch into a porch on the court. The yard is levelled into the slope (plan/spoil.js PADS): before, the ground fell 4 m under the house. The path from the Burnt Building down to the yard is the boarded one of c2019-26, with its rope posts and two lamp posts. Decision: the eight round sunshades of the satellite image are gone: the photos of 2019 show the place empty. Look: 733,139,90,1,2.4; 597,82.5,-117,-6; 709,139.6,90,-2; 650,85,-150,-14,9.

STAGE 4 READY 11:56. Museum room after c2016-29 to -34: today/wall-case.js, grave-case.js, museum-room.js rewritten; new finds storage-jars, buff-plate, pear-beaker, textile. Six wall cases behind long glass, 14 finds each on a stand near the glass, the row of 8 jars, the grave in its case, wood floor, tile ceiling with light panels, dark strip, armchairs. Decision: which room of the museum the photos show is not known, so the room is set in the octagonal hall (said on the map and in the file); the grave stands knee-high and not in the floor, because the ground lies close below the floor. Cards: the museum's own only where the photo can be read. Look: 816,798,-175,-30; 821.5,793,-130,-7; 816.8,789,50,-35.

## 12:44 STAGE 5 READY: the land of today
Gullies and stream beds traced from the satellite image by gen/today-land.py (pale lines of the image steer the water; output plan/gullies.js 67.8 km of lines, relief-today.js), cut into the mesh by land/gullies.js
(uneven edge, steep side, silt bed, rills by rule), painted for the air by land/map.js, hummocks in land/ground.js, shader land/skin-today.js. Look: 300,-430,90,-28; 420,-300,-60,-14; -85,-215,20,-14; 250,-200,0,-89,900.
Decided: complete keeps the old relief.js (height.js `before`), so its city stands exactly where it was checked; its valleys are closed anyway. Tones are four classes a 10 m cell, no picture.
## 12:44 STAGE 6 READY: the coated walls
Normals of the faces from the plan (no folds), noise in the face's own plane, fallen coat with courses, holes, cracks on the tops, grey and pale areas, floors in their own clay. Building 1 hardly any fallen coat (c2016-11). Look: set view; 128,-671,-40,-22; 252,-470,20,-12; 579,80,34,-7.
Speed (GPU at 2560x1600, old and new in turns, loaded machine): today 4.83 -> 4.44 least; complete 6.44 -> 5.96 least (tiles and people a little farther-fetched, fewer reads).
## 13:18 STAGE 7 READY: signs, lamps, low roof
today/way-sign.js (words of c2019-03, -08, -14 only), lamp-row.js, low-roof.js. Forks, lamp places and the roof's room are ours. Look: 298.5,-329,90,-2; 549,-187.5,180,-2; 707,-212,180,-8.

- Checks: check-walk 219 (today) and 277 (complete) jumps, all with a floor; check-rooms 103 buildings, 809 rooms, 0 not reached, roofs 84 of 84; check-planes 0 pairs; check-walkers 0 faults; check-era-switch 6 of 6, 0 errors; check-freeze 332 ms on opening, 50 ms or less after (opens `today`); check-places 0 failures;
  no console errors in any picture run, both eras, day and night, desktop and phone. Era switch, freeze and rooms ran on the final code.
- GPU in turns with the old build, least: today day 4.87 -> 4.48, night 5.09 -> 4.69; complete day 6.59 -> 6.19 (another run 6.44 -> 5.96), night 6.48 -> 5.75. **complete by day lies at 6 ms, not safely under it**, on a machine with load 16-20: measure again when it is quiet.
- What cost in complete was mostly not the shader: tiles a step coarser and people's levels a little nearer brought the gain; fewer texture reads alone brought none that could be measured.
- Not done: undercut (hollow) banks, a height field cannot have them; heaps of sorted sherds; rubble under fallen coat; review findings 6, 7, 8 (goods), 10 of `complete` (not in this brief).
- Weakest now: teeth of the mesh at the foot of banks seen from close by; fallen coat is colour only; the crust between the gullies is still plain at 10-40 m against c2016-20.
- No shared files changed, nothing committed or published, no scores written. Before-pictures: ../shots/before5/; new: ../shots/today-*.jpg, complete-*.jpg (day, night, phone, places); complete-b33, -house, -houseroom, -lane26, -room, -stair and today-*-4k are older. Test files, old build and server (8430) removed.
DONE

# Task 6: the city lived in, and the last raw edges of `today`

- 13:37 Started. Old build kept in dist-old6 for comparing; before-frames in ../shots/before6/.
- 13:55 (owner session) Note added at the end of the task 6 brief: check-crowd needs --era complete; one person in a solid at 10.9, -440.8. Read it before the final checks.

## 13:55 STAGE 1 READY: the raw edges of `today`
- **Gullies.** The bank was one or two mesh cells wide with its colour in the corners, so foot and brink ran in steps. Now `gullies.js` gives the distance to the brink, and in
  the fine tiles the corners beside it are moved onto the brink and onto the foot (`terrain.js`, `snap`); the edge breaks away in bites of 3-10 cm, the bank stands nearly upright,
  here and there a piece has slid down. Under deep ones the cells are 6 cm within 5 m. The face is lit and coloured by its own plane, with layers in it; the bed near by has the crust's
  tone with flecks of salt, as on c2016-20, no longer a white band. The same for the upper edges of the old walls: no teeth there either.
- **Coat at 579,80:** a real inner corner; the noises lay on two planes and met in a line. They now run along x + z and x - z, which go on round every corner.
- **Crust 10-40 m:** clods, dark stones and flecks of salt that the fine texture lost at that distance.
- **Heaps of sorted sherds** (`land/sherd-heaps.js`): five groups of four or five beside digs; which digs is ours.
- **Visitor building:** gravel of stones 2-4 cm over the whole yard, bowls 0.55 m wide and 0.34 m high, those along the way sunk (c-089), asphalt with dust on it, by night no longer blue.
- Places: `?time=09:00` 300,-430,90,-28; 380,-380,45,-6; 293,-434,115,-25; 579,80,34,-7; 733,139,90,1,2.4 (also 22:00); 296,-434.5,-30,-25 (heaps). Before/after: `.work/shahr-e-sukhteh/shots/before6/t-*.jpg` and `shots/today-*.jpg`.
- Found on the way: test pictures are now taken by one browser for many views, with files straight from a build folder (`.work/.../t/shot.mjs`): old and new can be shot side by side, and no build has to wait for a picture.

## 15:47 STAGE 2 READY: rooms and walls (ready since about 14:00, logged late)
- Strokes, coats by house, soot, coved floors, Building 20 white and ochre, things after the areas of Building 33 and Building 1. Not in the wall's relief: the strokes are colour and light.
- Look (`era=complete`): 128,-680 (Building 20, from the map: Space 4 and 5), Building 33 kitchens and L.92, Building 1's rooms, each by a jump of the map; before: `shots/before6/`, now: `shots/complete-room.jpg`.

## 15:47 STAGE 3 READY: people
- Poses of our own (`life/poses.js`), dress cut below the knee (`life/dress.js`), tools in the hand (`life/loads.js`), fishers, pen, cooking, eating, refuse. Look: 262,-450,0,-5; 58,-456,20,-10; 153,-433,0,-10; 263.5,-452,25,-8; `shots/complete-day.jpg`, `-fish`, `-pen`.
- **Wishes for the people library** (not touched): (1) a kilt whose lap follows the spread knees: now one stiff roll; we cut those faces away. (2) Shins and feet under a kilt when seated or squatting. (3) A one-piece dress ending below the knee, close-fitting. (4) Squatting and kneeling poses with both hands at one point in front (hammer, drill, knife, quern). (5) A hook to cut or replace a garment's geometry per outfit, so that we need not alter shared geometry in place.

## 15:47 STAGE 4 READY: graves and water
- `cemetery/goods.js`: dead and goods in graves 1 and 3-9; the third grave's chamber hollow. `craft/pipes.js`: basin and pipes. Map: line "course inferred". Look: 343.2,-260.4 towards 340.5,-263.2; 347.5,-260.4 towards 344,-263.1; graves -21.8,-27.6; -9,-27.6 (steep down); -9,-16; -3.6,-16.9.
- **Decided:** tablet left out. The one free photo does not let the signs be read surely, and an invented or smudged text is against the rules. Pipes lie above the ground with their coat as a low bank: buried ones could not be seen; the text says bed and coat, not depth. Water is shown clean, since a basin of sewage is only one reading.

## 15:47 STAGE 5 READY: land and houses from the air
- `whole/house.js` (five kinds of plan), `gen/join.mjs`, `whole/fields.js`, `crops.js`, `poplar.js`, `blades.js`, `greens.js`, `water.js`; night light by height. Look: 300,-420,40,-38,60 day and night; 404,-1003,-60,-14; 300,-893,200,-8 (ripe corn); 620,-700,-20,-25,120 day and night; 62,-448,160,12 (poplar); 66,-462,74,-3 at 22:00; phone set view.
- **Found:** `gen/city.mjs` no longer gives the published `plan/city.js` (2,212 houses instead of 2,265: the known buildings and streets have changed since it ran). The published plots were kept and joined; run `city.mjs` again only if the layout is to change.

## Checks at the end
- check-walk: 219 jumps (today), 280 (complete), all with a floor; check-era-switch: 0 errors; check-freeze: 89 ms on opening, 53 or less after; check-rooms over **all** 2,278 buildings: 15,936 rooms, 0 not reached, roofs 1,944 of 1,944 (after that run only plants, people's tools and the size of ground tiles changed); check-planes 0; check-walkers 0 faults; check-places: nothing of ours (one failure in another place).
- check-crowd `--era complete`: 1 in a solid, 42 outside the walk. Looked at: the one at 10.9, -440.8 is the boatman on his reed boat on the lake, where explore mode rightly does not let one walk; the 42 are reapers north of the walk's border (z -1050). No fault, nothing to mend.
- No console errors or warnings in any picture run, both eras, day and night, desktop and phone.
- Speed (README.md, "Frame time"): `complete` set view 5.69 day, 5.28 night, old 6.23 and 5.97: under 6 ms, with little to spare on a loaded machine. **`today` got slower: 4.61 to 4.97, beside a gully 5.20 to 6.32**, there over the budget.
- Weakest now: strokes and soot without relief; hands do not move; stubble looks thin from standing height; grave chamber seen only from above; big blank walls of the undug houses in the lanes.
- Shared files unchanged, nothing committed or published, no scores written.
- Fresh pictures: `../shots/today-*.jpg`, `complete-*.jpg` (day, night, phone, places; those not taken again are older by their date). Kept for comparing: `../shots/before6/`. Test files, old build and server (8430) removed.
DONE
- 16:15 (owner session) After the move to the newest main: skins made fuller (the library now takes a quarter of their colour out), the clay carrier at the pipes is a man in a wrap (a knee came through the gown), the spinner sits 0.5 m further left so that the brick maker is seen. All checks run again: clean.
- 16:26 (owner session) Flag: all 91 photos looked through; none shows a flag at the visitor building, digs or museum rooms, and no photo of the museum's outside is known. None added. If one turns up: src/lib/flag.js, `today` only. Ten photos (c-002..006, 071, 073, 075, 076, 083) had been error pages: addresses in SOURCES.md cleaned, photos fetched. New to use: c-005 painted footed bowl, c-004 necklace, c-006 and c-071 cemetery with its white number boards, c-076 burial.

# PAUSED 23 Dec 2026, 16:35, by the owner. Go on only when the owner says so.
Live: b88f01e0 (task 6). Go on here:
1. The second independent review (briefs/2026-12-23-7-independent-review-2.md) was cut off at 16:55 by a usage limit: frames taken, no review and no scores written. Finish it first, against the commit that is live; then the next brief mends its worst findings, both eras. The scores of the first review (commit dcf101e) are older than both passes since.
2. Known faults to add: a squatting man's wrap sometimes shows as a stiff roll across the knees (seen live at -88,-780.3,180,-8; `life/dress.js` tailor() misses geometry the crowd makes later); beside a gully (`today`) 6.3 ms and at the lake (`complete`) 6.4 ms, both over 6; frame times never measured on a quiet machine; hands do not move.
3. When the people library offers "skin as given", put the first skin colours back (`life/dress.js`, SKIN: '#b48c6c', '#a67c5e', '#987058', '#8b6650', '#ae8464') and drop the fuller ones.
4. New photos: c-005 painted footed bowl, c-004 necklace, c-006 and c-071 cemetery, c-076 burial. No photo of the museum's outside yet.
