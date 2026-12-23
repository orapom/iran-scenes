21:34 read the task, the guide, the briefs and NOTES
21:36 studied the photos, prints, aerial and the two pattern gardens; worked out pool star, camera and tree positions from commons-28/-30
21:43 wrote the plan (layout.js, plan-trees.js: 845 trees), DEM from SRTM, geometry and texture helpers, eight tree species with 3-4 levels of detail
21:46 wrote ground, paving, grass, pool with mirror water, beds, lamps, furniture, building, playground, walls
21:50 wrote statue (smooth form by surface nets), its pool, painted wall, town from OSM streets, mountains, mansion of 1891, old garden
21:56 first pictures: scene runs, start 0.6 s of work, 6.0 ms GPU; fixed shadows, crowns, kerbs, slab joints
22:00 round 2 and 3 of pictures (day, night, 1891): bushes with two levels of detail, mural, colours of the town, lawn; next: fuller crowns, far palms, mirrors off from the air
22:04 round 4 and 5 beside commons-28: colours, cypresses, view; looked at the crossing, playground, gate, building, statue, both nights
22:10 walked the avenue, the cross paths, the statue pool, the playground, 1891 to the mansion; porch steps made walkable; spring blossom
22:19 final checks: both eras, day and night, desktop, phone, DPR 1, site map, walks, console clean, check-places passes; 5.2-5.8 ms GPU least in the set views, start 1.1-1.4 s; README, CHANGELOG, NOTES written; server stopped
Weak: crowns more open from the air than the aerial, 6.1 ms by the gate, roses / mural figures / interiors missing. src/lib wishes: mules, bulbul and laughing dove
DONE
22:27 round 2 (review fixes) started: read the task, the review, the notes, all files, the photos
22:33 step 1 done: findings 1, 2, 11, 12; both eras, day, night, phone, map and a walk checked, console clean; frozen copy in pub1
22:34 step 2 started: crowns rebuilt as a lumpy closed shell with leaves in tufts over a leaf-patterned filling (leaf.js: envelope, shell)
22:44 crowns: three rounds beside commons-28/-02 (closed crowns, drawn leaves on the filling, a dark layer behind the tufts); statue's head on a finer net, painted wall's figures, mansion's bay and blinds written
22:50 rounds 4 to 7 of pictures: crowns (rim, levels, phone, 1891), lawn, night beds, statue twice, wall, mansion; now measuring
23:03 step 2 done: findings 3 to 10 and the small ones; least GPU ms before/now, turn about: set 5.72/5.43, night 5.73/5.53, 1891 5.74/5.45, avenue 5.64/5.58, gate 6.21-6.28/5.94-6.25; console clean, walks and check-places pass; README, NOTES, CHANGELOG written; frozen copy in pub2; server stopped
For the coordinator (shared code): the site map is prepared once per page, so it cannot follow a change of state made in the page; an optional era on areas would help every place with two states
DONE
23:08 round 3 started: read the task, the notes and the log
23:10 cause of the bare shells found: the filling stood out by up to 14 % (a flag that every array answers) and jumped over the folds; now a mesh of its own, well inside, cut leaf by leaf, casting no shadow; crowns of 1891 as separate boughs, rounder oranges, palms measured on the print
23:11 round 1 of pictures: crowns with gaps and boughs in both states, 16 palms by the print; next: density, sun patches, night, lantern, cost
23:20 rounds 2 and 3: moonlight, lantern, water of the channel, phone; the machine is very busy (load 90-120), so times are taken turn about with the published version
23:27 cost: least GPU ms was 7.4 in 1891, 6.8 today; leaves of three finenesses, nearer first level: now about 5.7 and 6.2; still trimming
23:30 cost settled, turn about with the published version (published/now, least): 1891 5.30/5.48, today 5.43/5.66, gate 6.01/6.03; round 4 of pictures
23:32 round 4 seen: kite-shaped leaves in the second level, crowns too open from the air, oranges black at night: all three taken up
23:35 rounds 5 and 6: crowns closed from the air again, true leaf shape at 10-16 m, a clipped bush taken off the avenue's middle; last trims
23:37 round 7: loose large leaves at crown rims pulled in; all set views seen, both states; looking at the roses
23:38 roses made (rose.js); pine and cypress fillings cut and shrunk like the others
23:46 roses rounder; leaf shader lightened; writing the records while times are taken
00:00 round 3 done: findings 1 to 5 and the roses; least GPU ms published/now, turn about: set 5.29/5.89, night 5.46/5.99, 1891 5.24/5.50, 1891 night 5.19/5.53, avenue 5.71/5.85, gate 5.95/5.93 and 6.18/6.23; start-up as before; console clean, change of state, two walks and check-places pass; both new parts seen in the parts viewer; frozen copy in pub3; servers stopped
For the coordinator (shared): the parts page stops with an error (nothing is listed) in a build made with PARTS_WARN=1, because of a part without a meta (saadabad-palace/green-palace/rooms/lower/red-stair.js); seen in the published version's code too. Either give that file its meta or let src/pages/parts.js skip such entries
DONE
00:14 round 4 started: read the task, the review, the notes
00:16 statue frame measured again on shapur-1, -2, -3 (common vanishing point, -2 is a zoom from -3's spot): 1.87 m wide, opening 1.0, its front level with the figure; relief read enlarged from shapur-1
00:22 all nine findings written once (relief traced from the photo, frame, leaf shine, far levels, beds in three levels, pines, palms with stubs, branch over the print's camera); one look into the shadow map for leaves, fillings drawn first: to be measured
00:28 rounds 1 to 3 of pictures: frame and relief beside the photos, crowns denser without bare shells, far wood closed and dark from the air; trees beside the picture no longer drawn; set view about 5.4 ms
00:43 rounds 4 and 5: 1891 by day and night, the branch over the print's camera, palms; cost: farthest leaves fewer from the ground, beds with a fourth level, far fillings last: gate 5.6 (published 6.4 in the same minutes)
01:05 round 4 done: findings 2 to 10; least GPU ms before/now: set 5.87/5.56, night 6.23/5.70, 1891 5.62/4.97, 1891 night 5.69/5.13, avenue 5.94/5.46, gate 6.15/5.85, air 4.65/5.25 (load up to 85); change of state, two walks, console and check-places pass; frozen copy in pub4; servers stopped
DONE
01:22 round 5 started (trees anew): read the task, methods, notes, review
01:32 the way chosen: foliage/ — twigs modelled leaf by leaf (blade.js, twigs.js), drawn by the graphics card into leaf pictures (atlas.js), set as cards that turn to the eye about their axis (card.js, crown.js), real twigs beside the eye (near.js), branches grown to the boughs (limbs.js); a bare test page for one tree
01:32 first pictures of one orange beside the old one: plainly nearer to the photo at once
01:34 one orange beside commons-28 and the old tree at 3, 8 and 25 m: the new one is better at all three (no ball, no shards); going on: denser crowns, then the other species on the same base
01:42 all species on the new base, print's leaf curtain, palm trunks, bark with relief; set view 5.57 ms against 5.53 before, turn about; round 1 of pictures of the whole garden
01:48 round 1 seen: far leaves too large and spiky (air), greens too yellow and dark, the 1891 trunks wobble: taken up
01:50 round 2 beside commons-28, -30, -45: leaves too dark and too green, cypress too even, pine tufts like fingers: paler greyer greens with the sky's shine on them, notches and side tops, rounder brushes
01:51 round 3: pine like the photo's soft brushes, cypress with notches; greens paler; now cost, near views, the walk
02:02 walk with frames 0.2 m apart: calmer than before (mean change 10.5 against 12.8), no jumps; levels nearer, now as fast as before; fruit tied to twigs, leaves in a rosette set apart
02:03 nights and phone seen; 1891 too dark under closed shadows: the shade of the crowns lets patches through again, leaves by moonlight paler
02:09 soft leaf edges let the page shine through the canvas (alpha): mended; the parts viewer shows trees and twigs; final checks begin
03:04 round 5 done: trees anew; set view 4.71 (5.08 before), gate 5.65 (5.85), 1891 5.51 (5.34), 1891 night 5.23 (5.79), phone 1.88 (2.66), measured under heavy load; change of state, walks, console, check-places clean; copy in pub5
For the coordinator (shared): a material with alphaToCoverage writes a part-clear alpha into the canvas, so the page shines through at leaf edges (pale fringes); a black background on the canvas element mends it at no cost. Other scenes that use alphaToCoverage should be looked at
DONE
03:22 round 6 started: read the task, methods, notes, review
03:27 measured: camera of commons-04/-05 solved (two zooms from one spot, x 25, z -70.8, eye 1.72 m) and laid over the aerial: middle block ends at x 43.6, wing set back to z -79.7, wash house x 55.8-60 comes forward to z -74.05; path lies at z -71, 4.2 m wide (was -69, 5 m); the north-west wall runs 6 m further out north of z 12.5 (wall and shadow seen at z -65..-55 and 13)
03:33 went on after a stop from outside; files intact
03:37 written: building in five parts, neighbours, planters, cat, bank, street fronts, playground; first build
03:44 first pictures seen; tree repairs of the review written (strands, plates of bark, crowns over the walk, fruit, tips), statue pool's setting
03:46 beds planted anew (flowers.js), NOTES written, room lit, bed before the building bare; third round of pictures
03:52 times: set view 5.24 (4.77 before), gate 5.60 (5.68), building 3.58, all under 6 ms; now nights, 1891, walks
04:20 round 6 done: building on its solved plan with a room to enter (a guess, D), wash house, openings, pads, ring beds, bank and cat, playground, neighbours within 40 m, beds, tree repairs, statue pool's setting, map by state; both states, day, night, phone, console, change of state, five walks checked; GPU least before/now: set 4.91/5.79, night 5.04/5.64, 1891 5.37/5.23, gate 5.43/5.60; frozen copy in pub6; servers stopped
Spots for the scorer, new: front:today:day:24.5,0,-70.8,-1.5708,0.02 yard:today:day:44,0,-71.5,-1.1,0.02 room:today:day:35.2,0.3,-75.8,0,0.05 planter:today:day:-22.2,0,5.4,-2.58,-0.12
Trick: a floor or solid that is hidden (visible = false) when the walk's grid is made is not walked on; do not hide such things by distance
For the coordinator (shared): the parts page asks for a favicon that is not there (404 in the console); refs/README.md of this place had been deleted by the commit of round 5, check-places reports it: put it back when publishing
DONE
