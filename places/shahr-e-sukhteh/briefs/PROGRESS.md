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
