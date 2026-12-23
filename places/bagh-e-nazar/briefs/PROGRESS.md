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
04:35 round 7 started: read the task, methods, notes, review
04:37 FOUND: shapur-4 taken 14:18:45 with the sun in it (azimuth 242): it looks to bearing 224, SOUTH-WEST, not south-east; the pool must turn by 90 degrees: aerial shows its north corner at x 73.2, z -72.4; painted wall = the notch wall (x 71..101, z -57..-60); the path runs on past it at z -73..-79
04:40 solved: pool x 73.2..98.9, z -72.4..-60.9; statue (87.3,-64), facing the street (north-east); wall 24+ m at z about -60; path stays at z -71, a paved court beside the pool leads on to the street
04:43 wall laid flat from shapur-4 with the solved camera (all lines straight and level: the solution holds); layout, trees, houses, fans, cypresses, beds, bench edited; now originals for the relief and the prints
04:47 print of the mansion read at 3840 px: front turned about 8 degrees from the garden's axis (its level lines run down to the right), every opening listed; three beasts, a chest and a sack seen; writing the mansion
04:55 relief sculpted by script from the traced outlines (height field, 48 000 triangles, 53 s); painted wall, king, stones, frame written; next the statue
05:01 statue sculpted and packed; first pictures: pool, wall, relief and houses stand as in shapur-1 and -4; mending: winding of the mansion's front, stones, mirror
05:06 1891: mansion's front, dry ground, weeds, ditch, square stones, palms, bare shrubs stand; next the three pack animals (they stand 39 m from the camera, 10 m before the door)
05:09 beasts sculpted, stand before the door; 1891 looks like the print; now today's corner from near, then times
05:18 far trees wholly behind five nearer crowns are no longer drawn: gate 5.22 (5.66 before), set 5.44 (5.22), 1891 4.92 (5.18); looking for the rest
05:23 set view now 6.45 against 6.90 before in the same busy minutes; roses, beds, notes and sources done; now wear at the star pool, lawn's colour, final checks
05:33 all spots, nights, phone, map, parts seen; change of state and check-places pass; now walks, start-up, last times
05:47 round 7 done: points 0 to 4, of 5 the star pool's wear and the roses; the lawn only in colour. Night of 1891 seen but not timed (no free browser in ten minutes)
Spots for the scorer that moved with the statue's pool: statue:today:day:86,0,-73.4,3.28,0.05 statue2:today:day:86.4,3.4,-70.6,3.45,-0.08,1 wall:today:day:81.5,2.1,-67.4,3.02,-0.02,1; new: mural:today:day:92.5,2.2,-68,3.2,-0.05,1 relief:today:day:79.1,1.9,-63.6,3.19,-0.02,1 close:today:day:87.4,3.1,-68.2,3.24,0,1 beasts:complete:day:42.8,0,98.6,3.05,-0.02 path4:today:day:25,0,-70.8,-1.5708,-0.03 (the spot of commons-04)
Trick: python3 sculpt/relief.py out.png x draws the relief in a minute without making the mesh; sculpt/look.py shows a packed mesh without a browser
For the coordinator (shared): the parts page builds a part and frames it at once, so a part whose mesh is fetched shows empty; ours hold the place with an unseen box, but build() returning a promise would be better served in src/pages/parts.js. Commons keeps the photos' time and lens (imageinfo, iiprop=metadata): with the sun in the picture this gives the bearing; other scenes placed from photos should be checked so
DONE
06:05 round 8 started: read the task, methods, notes, review
06:08 aerial turned again without its grid lines and measured by brightness: cross avenue bends, its southern strip is the same path (its line runs on to a pale opening at u -32.5, v 68-77; whole length then 136 m, published 135); playground 3.5 degrees
06:10 new lines in layout.js: cross avenue, plaza beds and walk, playground turned, the two streets by the aerial; first plan picture
06:13 plan laid over the aerial: fits; written: turf and grass in three rings with worn earth from one map, lawns 0.26 m under the paths, sunken bed, trees meeting over the building path, beasts on level ground with contact shade, slab joints; first pictures
06:15 first pictures good (grass, canopy, beasts, beds); second round: tones, litter, bark; then the statue's setting, king, stones, statue
06:20 statue sculpted anew (hair, legs, globe), king modelled, stones, three blocks of flats with their windows, wall ends at the frame; second round of pictures
06:25 third round: king smoother, hair calmer, pear stone, board, weeds, cypresses paler, night grass; next: times, then the other spots
06:29 went on after a stop from outside; files intact; times again
06:31 NOTES, README, CHANGELOG written (two gaps marked @@ in CHANGELOG); times wait for a free browser
06:34 times under 6 everywhere, 0.4-0.6 dearer in path and avenue: grass costs nothing, it is the new crowns; broadleaf levels nearer
06:41 grass and sward trimmed; six spots seen, good; rest of the spots
06:47 phone, map, parts, change of state good; then nights, walks, start-up, last times
06:55 plan over the aerial fits, dashes gone; walks and start-up good; last times
06:57 step before the building's door closed to the path (the walk had stopped there); sward read once, oranges' levels nearer: times again
07:03 round 8 done: all six points; least GPU ms before/now: set 5.76/5.50, night 5.69/5.37, 1891 5.03/5.41, 1891 night 5.07/5.33, gate 5.03/5.16, path 4.74/5.27, statue 3.37/3.37; walks, change of state, phone, map, parts, console, check-places good; frozen copy in pub8; servers stopped
Spots for the scorer, new: lawn2:today:day:-57.5,0,2,1.9,-0.12 (like commons-20) cross:today:day:-25,0,47.6,1.35,0 (cross avenue) man:complete:day:4.4,0,40.5,3.3,-0.05 corner:today:day:80,0,-76,1.6,-0.25. All old spots stay
Trick: osm/rot.py without its lines gives a clean aerial to measure by brightness (edges at half height of 2 m wide strips); lines finer than a pixel in a shader must be widened to fwidth and paled, else they break into dashes
For the coordinator (shared): OpenStreetMap's streets can lie 10 m off beside a place: lay them over the aerial before moving the place. src/lib/people.js lacks an outfit with robe, open cloak and turban: ours is put together in life.js (OUTFITS.cloakTurban), worth moving into the library. The parts viewer shows grass empty (it follows the eye) and asks a 'material' part for a Material
DONE
07:26 round 9 started: read the task, methods, notes, review
07:33 painted stones redrawn at 6 to 12 cm, battlements squared; relief: rounded bodies, folds, 2 to 8 cm, group a twentieth wider (measured 84 % of the field, not 90), stained dark; next the statue
07:43 statue: compact hair on the shoulders, flatter breast, fluted globe, peeled spots by the photo; plaza pink paled (one slab in six, faint: measured); far end of the bed kept at -25 (commons-30: both beds end 25 to 27 degrees from the axis; the aerial ends under a crown); written, not yet seen: south-east houses, bare corner and yard, stems, ground of 1891
07:54 seen: houses in the south-east side, bare corner and yard (plan over the aerial fits within a metre), stems, print spot; first times turn about: today set 5.07/4.87, gate 5.22/5.34, path 4.94/5.05; low yard walls and a parked car at the end of the building path; next: all spots
08:10 all spots seen in both states, day and night; peeling and stems trimmed, house lowered to 5.3 m (hidden from the pool as in shapur-4), worn rounds kept under the same trees; now times, walks, phone, map, change of state
08:48 round 9 done: points 1 to 7, of 8 the ring kerbs and the bright gap; least GPU ms before/now: set 5.06/5.12, 1891 5.36/5.13, print 4.57/4.61, gate 5.22/5.32, path 4.94/5.05, start-up equal (load 14 to 23); walks, change of state, phone, map, parts, plan over the aerial, console good; check-places fails only for another place; frozen copy in pub9; servers stopped
Spots for the scorer, new: jut:today:day:58,0,1,-1.5,0.03 (south-east yard and houses) corner2:today:day:50,0,108,-2.3,0 (bare south corner) ncorner:today:day:-77,0,-78,0.8,-0.1 (lawn to the wall). All old spots stay
Trick: trees added or gone shift the numbers by which the grass under crowns is worn: mark new ones late (today-trees.js) and give crown() the number gone. A photo piece and a scene piece at 1 cm to the point, one over the other, judge sizes better than any count
DONE
09:07 round 10 started: read the task, methods, notes, review
09:08 stones: original photos looked at (shapur-3 at 3024 px shows every stone); bank to blue wall in brightness 1.0-1.2 in the photo, 0.75 in the scene; now drawn anew as fitted cells
09:14 painted wall done but for a last look: stones as fitted cells, long courses at the right foot, the small house and mouths read stone by stone, columns, king's body worn; next the foliage
09:18 foliage: colours measured (photo blue/green 0.67-0.74 in the sun, scene 0.36-0.41): greyer leaves, more shine, less yellow; oranges in four forms, uneven heights, thin ones, single shoots; first pictures good
09:21 opening view: right cypress up by 11 %, paving to the right edge, water in the joints, fan joints pale; the lamp at the right stands upright (only the lens leans it), moved out of the picture as no photo shows it; now water's tone, small things of point 7
09:23 point 7: car out of the wall, ring-bed weeds, rust on the posts, playground turned by the aerial, reveals; statue's paint anew; trees of 1891: fork made plainer, crowns narrower over the walk near the eye
09:26 statue, 1891 (forks, strip of sky), weeds seen, good; twig on the phone was the tip of the right cypress, its far pictures left a gap: mended; now times
09:35 last trims (shine greener, path's cut edge anew, trunks less red); NOTES and README written; all spots being taken, machine very busy (load 40 to 67)
09:48 all spots, plan over the aerial good; times turn about not dearer; now 1891, night, start-up, walks, change of state
10:12 change of state, walks, phone, map, console good; start-up was 85 ms dearer (weeds, knobs, bark): made leaner, measured again
10:19 round 10 done: points 1 to 7; least GPU ms before/now: set 4.76/4.90, night 5.17/5.18, 1891 5.04/5.19, 1891 night 5.36/5.66, gate 5.20/4.99, path 5.35/5.30, beds 5.54-5.93/5.49-5.73; start-up equal today, own work of 1891 0.03 s longer; frozen copy in pub10; servers stopped
Spots for the scorer, new: bank:today:day:28,0.15,-74.9,3.0,-0.25,1 (cut edge, commons-21) mural2:today:day:86.5,2.0,-64.6,3.0,-0.12,1 (stones right of the statue, shapur-3). All old spots stay
Trick: compare colours as ratios (blue/green, red/green), which a photo's exposure does not change. Under a load over 60 the flight of explore.goto is not over after 5 s: take the picture again before looking for a fault. Weeds, knobs, bark: look at the laps in start9.mjs after adding small things by the thousand
DONE
10:40 mending after the blind review started (p-r10-mend.txt): walk, orange rows, crowns of 1891, lamp posts, fan joints, rubber
11:08 mended after the blind review: walk back to 10.5 m with a kerb and filled bed beside it, orange rows closed (4 to 6 m, 4 or 5 stems), shoots rooted in the crown, crowns of 1891 meeting with one gap, rust on one lamp post in five, fan joints half way, rubber's edge 0.8 m; least GPU ms live/now: set 4.95/4.74, night 5.02/5.17, avenue 4.96/4.88, 1891 4.92/4.97, 1891 night 6.01/5.50; frozen copy in pub10 again
Trick: whatever is built of several twig cards (a shoot) needs one common turn value, else a level change leaves pieces of it in the air. Stretching a tree by more than a fifth shows in its fruit: scale the whole tree instead
DONE
11:25 round 11 started: read the task, methods, notes, review, log
11:27 part 1: leaves in the twig pictures now shade each other (depth of the model read while the picture is made): single leaves at 10 m at once; next colour, then the other species
11:32 leaves' colours measured against commons-28/-02 (blue to green 0.41 -> 0.5-0.6 in the shade, 0.65-0.8 where bright), pines and cypresses grey-green; brighter crowns; next the statue's pool
11:33 statue's colours measured against the blue wall: the figure was right (1.55-1.68, photo 1.47-1.71), frame too dark (1.11, photo 1.26-1.56), water too dark (1.5-1.9, photo 1.9-2.4); poles placed by their bearings in shapur-1
11:46 statue's pool: frame, blocks, water lightened by the measured ratios; new files rock.js, floating.js, poles.js; duct, cables, sheeted side on the buff block; pool turned 2.0 (was 2.7), north-west wall by the measured line
11:47 written: dry west and pale strip, two trees in the rows' gaps, stems parted at the foot, uneven thicket, limbs with knots, feathered far palms, slide's place, rosettes, king's crown and face, rubber's joints, wash house
11:53 parts 1-7 built and looked at (statue, king, dry west, strip, print, playground, planter, opening by night); plan.mjs: wall and strip on the aerial's line; next the map, all spots, times, texts
12:18 checks done (spots, phone, map, walks, change of state, times), README, NOTES, CHANGELOG, map written; copying to pub11
DONE
12:36 mending after the blind review started (p-mend.txt)
12:51 mended after the blind review: near leaves, statue's water and rocks, left orange of the opening view, stems' foot, ring beds, shrubs of 1891; least GPU ms live/now: set 4.88/4.97, avenue 4.76/5.02, statue 3.47/3.86, 1891 5.65/5.74; change of state, phone, console good; copied to pub11 again
Trick: the opening camera looks towards +z, so the left of the picture is +x: check the side before changing one tree
DONE

13:05 round 12 started: read the task, methods, notes, review, log
13:18 barks drawn anew on the graphics card (barks.js: colour and relief, 1 mm to the point), limbs kept out of the building wall, kerbs in rounded chipped lengths with peeled paint (kerbstone.js), weeds (weeds.js), coping of the pool in several blues on one side, bare on the other as in commons-30; next the canopy
13:19 photo data from Commons: commons-18, -19, -42 to -45 taken 14:48:20-30 from one place, between the cross avenue (14:46) and the lawn of commons-20 (14:51): the north-western path; planted after them (leaning locust, pines, palm); strips of bare soil along the rows; king painted anew, boulders, blue, stones: to be seen; next 1891
13:24 king with rounded pieces and softer folds, paler blue; cobbles with own outlines and relief, ditch between crumbled banks, second piece of the jar, finer grey pomegranates, single shoots bent; part 7 written; to be seen
13:30 notes written; cobbles once more (sunk, frayed edge), jar turned
13:32 README, CHANGELOG drafted; last looks at lamp, wall step, nights; then times
13:36 all spots seen, day and night, both states; lamp turned, king lighter; next times, phone, plan, change of state
13:46 last pictures good; times disturbed by other sessions, to be repeated
14:14 times taken three times over, still disturbed (README); texts done; copied to pub12
15:07 round 13 started (step 0 first): read the task, methods, notes, review, mansion report
15:12 place checked against both aerials: avenue's middle in the 1956 view reads 5 m too far north-west in the report's fit (star pool square at v -5, avenue's end at v 4 where today's line gives 10); tied to pool and avenue the door lies at x 9.5, z 139.5; the 1956 avenue changes from closed dark crowns to a pale path at u -93, just where the print's camera then stands (z 90.5) under its oranges. House, grove, path, beasts move together by (-35.5, +25.5)
15:17 step 0: slide and runs mended and seen, times being taken; snapshot of the step in ../step0; round 13: layout moved, wall builder written (mansion/wall.js), next plan, front, roof, inside
- 15:30 R13: new mansion (front, sides, back, wings, roof), rooms, entrance house and map written; first pictures good; timings of step 0 being repeated.
- 15:36 Step 0 finished: times in README and CHANGELOG, copied to pub12, READY12b set.
- 15:41 R13: rooms have a light of their own, sun leaks closed by hidden masonry, frames let into the walls; second pictures running. pub12 and READY12b are out.
- 15:55 R13: front against the print at 3840 px three times (tones paler, eave rolled, spouts, cord, shutters grey), earthen wall made anew, both house doors walkable; upper room of 1808 in the entrance house written with passage and stair, first look next.
- 16:13 R13: walks good in both houses (front door, stairs both ways, back door, passage, upper room of 1808); map has both upper floors; last pictures, era switch, times running.
- 16:28 Spots: those of the old house moved with it by (-35.5, +25.5) (print, beasts, house, housen; ../spots8.sh); new spots front3, door, side, back, gatehouse, gatein, gatepass, gateroom, gateroom2, gateroomn, hall, halln, stair, landing, great, great2, greatn, porch, leaf. All of today's spots compared with round 12: same but for the hour of the sun. Change of state 6 of 6, console clean.
- 16:51 R13: rooms lightened (house drawn before the trees indoors: great 6.6 → 4.0, upper room 7.8 → 4.9 ms), entrance house's walls made after the first pictures, garden's sheet and land outside of one colour, night light on the front softer; two faults of my own on the way (a swallowed shader line, a name out of scope) found by the checks and mended; all last checks running again on the final build.
- 17:04 R13 finished: walks, map jumps, change of state, phone, check-places good on the final build; times in README; texts done; copied to ../pub13, READY13 set. Not committed, not published.
- 17:24 R13m mending after the blind review started: read the task, review, report, sources; the 'poles' behind the mansion are the far form of the date palms (only two fifths of their few broad leaves are drawn from the ground), no poles.
- 17:32 R13m: dates table, unknown ground, map names, README, about.js done; arch, eave, spouts, shutters, plaster, back door, stores, gate at the avenue's street end after the print, town side, far palms, glass, stairs built and seen once; second look next.
- 17:47 R13m: walks through both houses, map jumps, change of state 6 of 6, phone, times (all under 6) good; 17:52 today's garden compared with the version before: no difference beyond moving leaves and people.
- 17:59 R13m finished: stores behind the stacked openings closed at their edges; CHANGELOG, README, NOTES, SOURCES, about.js, map up to date; copied to ../pub13, READY13b set. Not committed, not published. Tools: ../m13b.sh (build), ../m13.sh <prefix> spots (pictures, port 8404), ../mapgo.mjs (every map entry), ../live-t.mjs (a picture at another hour).
Spots for the scorer, new: gate:complete:day:0,0,-78,0,0.05 (gate, kitlv-81839)
Trick: the farthest leaves of a kind with four levels are thinned to two fifths from the ground (forest.js, mixed): palms need `full`. Sun through the front's shutters falls only while the sun stands north-east: test with date=2026-06-21&time=07:30.
Open: whether the gate of kitlv-81839 is the archway of the entrance house itself.
DONE

18:02 round 14 started: task, review, report, rooms' code read
18:08 left room, closet, right room built and seen; dyes, sacks, soot, quilts, frames mended after the first pictures
18:17 roof as a floor of its own, hatch moved over the landing, ladder, roller, dates; service building's stains softer
18:28 walks, jumps good but one: the door from the great room stopped the walker, its stops widened; shade under things
18:33 times, change of state good; rooms not drawn from the roof; last build, last walks and pictures
Trick: a box that stops the walker must leave a door 0.12 m wider on either side than it is. A turned or lofted form that looks like glass has its faces the wrong way round.
Trick: when three browsers are open one waits up to four minutes: put walks, jumps and pictures into one run.
18:42 last checks on the last build good (phone, night, map, change of state); copied to ../pub14, READY14 set. Not committed, not published.
DONE

- 19:34 round 15 started: task, review, report read; first build and first pictures.
- 19:38 step 1 done and seen by day: trodden track painted into the ground (house-track.js), edges with weeds, pomegranates with bends and four orders of twigs, thicket closed. The library's pomegranate is a tree in leaf; the print's are bare, so ours stay. Next: front from near, animals.
- 19:40 step 2 and 5 done and seen by day: shutters of single boards with dark joints, strap hinges, nail heads; plaster in warm and cool fields, runs under the sills, chips at foot, sills and spouts; three mules of the library, three coats. Next: fields behind the house, mud roof.
- 19:42 step 3 built and seen once: plots with banks, track, scrub, stubble behind the house (old-fields.js), roof of mud and straw (mansion/mud-roof.js); banks too dark, roller's lanes too strong: being mended. Next: rooms.
- 19:45 step 3 mended (banks lit rightly, roller's lanes soft), step 4 done and seen by day: poles and framed trap over the stair, ladder against the wall by the great room's door (1.1 m free), rugs 7 mm thick with wavy edges, fringes, weave (mansion/strip-rug.js), stretched plaster on the shaft's side mended for all walls. Next: furrow, nights, times.
- 19:47 step 6 done: furrow of its own (furrow.js), low rounded banks with crumbs and leaves; the plain at night as dark as the garden; day and night seen. Times running; then walks, texts.
- 19:49 print's view measured 4.89 → 9.64 ms: far too much, the thicket's twigs (2 million triangles). Being made flat strips for the finest orders.
- 19:54 thicket mended: finest twigs as flat strips, four levels; print 4.91 → 5.68 ms, house 4.61 → 5.09; roof still 6.42, being mended (levels change nearer from above, no relief map). Fields are made only when first seen.
- 19:58 walks good (avenue, track, house, stairs both ways, past the ladder, great room to right room, roof); one 404 in the console came from a rebuild while the page was open, to be checked again; CHANGELOG drafted; times and opening running.
- 20:01 opening of 1891 was 35 ms slower (own work 551 → 586): the thicket's nearest level is now made when first come near. Final build; last pictures, times, map jumps, phone running in one go.
- 20:14 R15 finished: walks, map jumps, change of state 6 of 6, phone, times (all measured views under 6: roof 5.87, print 5.76), check-places good; texts done; copied to ../pub15, READY15 set. Not committed, not published.
Trick: thousands of thin tubes cost more than all leaves: from 5 m on twigs are flat strips, and a twig whose bough is left out must go too, or it floats. Don't rebuild into the served folder while a page is open (404): build into another and swap.
Open: a lowered head and striped sacks for the library's mules; roof close to the limit; night views and side rooms not timed this round.
DONE
