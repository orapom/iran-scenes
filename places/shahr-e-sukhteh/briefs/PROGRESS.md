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
