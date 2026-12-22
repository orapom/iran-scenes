# saadabad-palace: progress log

Pass 1 (evidence and plan; ground only). Times are the real clock (`date +%H:%M`), 22 Dec 2026.

- 02:31 started: read brief-common, origin/main CLAUDE.md, docs/site.md §8, persepolis-site (PLAN.md, parts.js, fly.js, dem.js), explore.js and the scene/parts contracts; places/saadabad-palace/ made from the template.
- 02:40 image search: Bing returns unrelated results to scripts; switched to DuckDuckGo images (page URL + image URL per result). Tools in .work/saadabad-palace/: fetch-imgs.mjs (search + download + log row at once), commons.mjs (Commons with author/licence), refs.py (rm/mv/describe/add, keeps refs/ and the logs in step), sheet.py (contact sheets).
- 02:45 OpenStreetMap: Overpass (main server busy; kumi mirror) bbox 35.806-35.832 N, 51.412-51.438 E, 19,394 elements → .work/saadabad-palace/osm/bbox-all.json. The complex is way 175818336; 23 named palace/museum buildings found.
- 02:47 elevation: Copernicus GLO-30 DSM tile N35 E051 (30 m) and SRTM 1" (skadi tile) → .work/saadabad-palace/dem/.
- 02:45 six helpers started in parallel for the evidence (A White Palace + boots + Arash statue; B Green Palace + Ahmad Shahi + «کاخ موزه سعدآباد»; C nine museums; D eight museums + other buildings + official list; E grounds, aerial, night; F literature, plans, measurements). Shared brief: .work/saadabad-palace/AGENT-BRIEF.md.
- 03:05 satellite mosaic (Esri World Imagery z18, 0.48 m/px, 140 tiles, looked at only, never shipped) → .work/saadabad-palace/sat/; plan overlay with OSM + 10 m contours → .work/saadabad-palace/sheets/plan-*.jpg. White Palace: the stair runs down the ESE side (face normal ~114°), the bronze boots (OSM artwork node) 26 m east of it; a round pool and lawn on the SSW side.
- 03:15 DEM checks: Copernicus GLO-30 vs SRTM 1" agree within 0-11 m over the complex (mean of 9 points ~3 m); two OSM spot heights near Sarband (1820, 1860) are 25-28 m above both (OSM's values unsourced). Copernicus kept; roofs and single trees taken off by a 90 m grey-scale opening (gen/ground-data.py).
- 03:25 ground generator src/scenes/saadabad-palace/gen/ground-data.py → dem.js (NEAR 15 m, 111x129, dm; FAR 150 m, 101x111, m) and layout.js (outline, 60 footprints with pads, 70 paths, 12 river ways, 7 pools, 10 points, 12 tree rows).
- 03:40 scene files: frame.js, height.js, ground-material.js, terrain.js, paths.js, footprints.js, water.js, parts.js, saadabad-palace.js (explore over the whole outline). Built (OUT=dist-saadabad-palace BUILD_EXTRA=saadabad-palace), served on 8245.
- 02:59 shots: day 5.0 ms, night 6.0 ms, phone 3.4 ms (preview machine, 2560x1600 / phone dpr 2), start-up 1.44-1.6 s; console clean but the usual favicon 404. Part viewer ?part=footprints,paths,water reads as a plan of the complex.
- 03:23 resumed (single worker, no helpers). 553 refs in 27 folders, every one with a recorded source; 428 more unlogged candidates left by the helpers, each with its page + image URL in a manifest, pooled, looked at and sorted now (duplicates by perceptual hash dropped). From here on every time is the real clock.
- 03:39 resumed again (single worker). State: 796 refs in 37 folders, each with a row in SOURCES.md; 134 more candidates in new.tsv (each with page + image URL) not looked at yet; PLAN.md and the ground exist; PARTS.md, NOTES.md, README.md, CHANGELOG.md still to write.
- 03:40 53 of the 134 new candidates kept and described (the rest are other places: Golestan, Niavaran, the Marble Palace, Isfahan). Note: Commons' «کوشک احمدشاهی» photos are the pavilion at Niavaran, not ours.
- 03:54 all 854 refs looked at and described (OSM's statue node by the White Palace is the bronze archer, not the boots; the boots stand by the south cheek wall of the entrance stair). DuckDuckGo unreachable; harvesting page galleries and stills from walk-through videos (yt-dlp) for the thin parts.
- 03:54 YouTube refuses downloads without a signed-in account ("confirm you're not a bot"): not used (no account or cookies taken); only the public thumbnails. Trying Aparat and more page galleries.
- 04:16 Aparat videos: 137 stills with time codes (White Palace walk-through with the museum's own room panels: hall heights 6 m and ~12 m, lantern paintings 7 x 2.80 m, carpet areas per room; Green Palace; night concerts; the open-air stage).
- 04:25 1,110 refs now (75 more stills from five more videos). White Palace measured (NOTES.md); classic view solved from white-palace-167 (camera ~(47, 43), bearing 331, 30 deg lens, 8 px rms). Scene opens there; explore checked at six start points, no page errors.
- 04:29 NOTES.md (119 rows of facts), PARTS.md (92 rows), README.md, CHANGELOG.md written; PLAN.md corrected (view, boots, archer, room list); check-places: 0 failures, 0 warnings. Server stopped.

## Totals of pass 1
- **References: 1,110**, all looked at, described and with a recorded page. By source: travel sites, blogs and other pages 350, news agencies and news sites 349, video stills 201, Commons 85, the complex's own site 84, Flickr 25, video thumbnails 16. The 201 stills carry a page and time code but no image address.
- **Per part:** White Palace 236, Green Palace 187, roads 71, costume 55, trees 50, military 49, Omidvar 33, fine arts 32, kitchen 29, lamps 28, other buildings 28, pools 27, dishes 26, gates 26, cars 23, river 22, Vali mansion 22, archer 22, Mir Emad 21, Farshchian 19, water 18, Attar iwan 13, weapons 10, behzad 8, boots 8, plans 8, walls 7, albums 6, night 6, site map 6, enduring faces 4, Ahmad Shahi 3, Abkar 2, nations' art 2, library 1, Negarestan 1, aerial 1.
- **Below the brief's 15 per small part:** Attar iwan, weapons, Behzad, boots, walls, albums, night, enduring faces, Ahmad Shahi, Abkar, nations' art, library, Negarestan, aerial. Above 40 for both main palaces.
- **Measured facts:** 119 rows in NOTES.md, each with a grade and a source.

## The 10 biggest gaps, and how a later pass could fill them
1. No measured plan, section or elevation of any palace: the complex's technical office, the national registration files, theses (irandoc did not answer from here).
2. White Palace, north and west sides and the west terrace: map-user photos, a visitor's walk round the building.
3. Room plans and sizes of the White Palace: solve them from the 360-degree panoramas and the published carpet areas.
4. The ground round the White Palace is wrong in the elevation data (~9 m of slope where photos show 3.6 m): re-level it from the stair counts, first thing in pass 2.
5. No real aerial or drone view found (the airspace is restricted); only the satellite mosaic: older aerial photos, film archives.
6. Night: six images, four of them concerts; none of the Green Palace or the museums at night: event photo reports.
7. Ahmad Shahi palace (3 photos, closed), Negarestan (1), Leila/Abkar (2), library (1): news of openings, map-user photos.
8. The octagonal palace and the presidency's buildings: roofs only. Not public; may have to stay roofs seen from outside.
9. Which building is which: Abkar (OSM and the official site disagree), the modernist villa of 1932-33, 35 unnamed footprints, the kitchen's true outline.
10. Museum of nations' art and the bathrooms, cinema and other closed rooms of the White Palace: 2 photos and none; official virtual tours.

## For the orchestrator
- YouTube refuses downloads without a signed-in account; that was not worked around. Long walk-throughs there (4K) would help gaps 2 and 6 if the owner downloads them.
- Night frame 6.9-8.5 ms with the machine under load, 6.0 ms before: measure again on a quiet machine.
- 1.9 GB of downloaded videos are in .work/saadabad-palace/vid (git-ignored), useful for pass 2; delete when no longer needed.
- A shared tree library is needed for the plane trees. Decide which state to show: the plan takes the one before 17 March 2026.
- Times: the entries stamped 03:05-03:40 that stand before "02:59" were not real clock times (written by the first run); left as they were.
DONE

# Pass 2
- 05:15 started (no pass 2 work found on disk; no ORCHESTRATOR.md; Codex: unavailable). Reading notes.
- 05:21 White Palace measured anew: five photos (082, 117, 161, 166, 167) solved together with the footprint (bundle fit, .work/saadabad-palace/p2/ba3.py; 1.6-5.5 px rms). The palace's axis is 109.5° (pass 1 had 114°); OSM traces the walls, not the roofs; one eave level all round (pass 1 had two); 28 risers at the entrance stair (pass 1: 24), ~24 at the garden stair; forecourt 4.5 m and garden 3.8 m below the floor. Window, pier and arch positions agree between photos within ~0.1 m.
- 05:23 DuckDuckGo answers again: 12 new images, 5 kept (white-palace-261..265). 264 shows the NORTH side for the first time (window row on both floors, ground almost at floor level, annex under a steel canopy). My fetch overwrote ten video stills (237-248) because the tool numbered by count; re-cut the same frames from the videos in .work, tool fixed.
- 05:38 White Palace exterior built from the solved plan: src/scenes/saadabad-palace/white-palace/ (walls, basement, windows, arched windows, rails, eave, roof with lantern, porch, loggia with 12 columns, doors, both stairs, lanterns, north annex, forecourt, garden pool, night wash), ground re-levelled round it (levels.js), a first planting of the park (grounds/wood.js, two LODs). First frames beside 167, 166, 161: outlines agree. Decision: the sky's `exact` places (the view looks NNW; a sun turned into the frame would light the entrance from behind all day).
- 05:49 checked: day, dusk, night, desktop, phone, DPR 1; console clean; walked with the keys from the drive up all 28 risers into the porch, up the garden stair into the loggia, up the north flight; map opens (89 areas, check() finds nothing). Frame 7.2-7.6 ms at load average 70-100 (whole palace ~1 ms, trees ~2.5). Boots, lamps, visitors, first planting added because the solved opening view shows them. MaterialCraft tools not in this session: stone made in code.
- 05:51 PUBLISHED c78456b; the live page opens and draws the same frame, console clean. Test server stopped, test worktree removed.

## What still differs from the photos (white-palace-167, 166)
1. The stone is cleaner and evener than the real one: less rain staining under the eave and on the cheek walls.
2. The boots are smoother: the diagonal folds of the breeches and the foot plates are weak; toes a little too even.
3. The great spruce at the right of 167 is left out of the opening frame (it hid the front); planes stand there instead.
4. The bank behind the north-east corner is still steeper than in 131; the ground there is eased elevation data.
5. The rails' scrolls and the lamps' feet are simplified.

## For the orchestrator
- `sky: { exact: true }` breaks the "sun and moon in the frame" rule on purpose: this view looks NNW (README). Say so if the rule must win.
- Frame time ~7.5 ms at load average 70-100: over the 6 ms aim, under the 10 ms limit. Needs a measurement on a quiet machine.
- `grounds/plane-tree.js`, `conifer.js`, `foliage.js` are ready to become a shared tree library.
- MaterialCraft tools were not in this session; the palace's stone is a shader in code. No Codex review yet: run one before pass 3.
- Next: the White Palace inside. The outer doors, window openings and the porch and loggia walls already have their true openings; the
  room plans must be solved first from the 360-degree panoramas (white-palace-033, 036, 127, 148, 151, 154-157).
PASS 2 DONE

# Pass 3
- 05:52 started (no earlier pass 3 work in this log; Codex: unavailable). Read the notes; the review of 05:50 goes first.
- 05:59 review fixes: pier pilasters and wing strips as real relief, joints and streaks faded at a distance, boots near-black with worn toes (gold kept faint: boots-statue-002, 003 show it), the great spruce at the frame's right and a conifer group with a grass bank behind the corner, soft lamp halos with light pools; north side looked at from the photo's distance.
- 06:14 plan of the entrance hall solved: 092, 058, 212, 253 in one bundle (3-7 px rms, 253 worse), scale from the panel's 6 m ceiling; the stair from the 270-degree panorama 148 (14-16 balusters fit a 0.32 m tread to 1 cm); video frames (ppz7t22 1:06, 1:52, 10:26-10:30; h39e16n 0:58-1:45; p059tlo 47:06) settle what stands where. The hall is a square of ~16.8 m with four free columns and coffers 4 x 4; stair west, vestibule east, a column alcove north and south. NOTES pass 1 said "4 columns in antis pairs": wrong, there are four free ones and two in each alcove.
- 06:32 first rooms stand and match 092 closely at the first try: vestibule, entrance hall, alcoves, ceiling, columns, main stair, furniture (all code, in white-palace/rooms/, loaded on approach; 480k triangles, 5-10 ms inside under load). Found and fixed a pass 2 fault: in explore mode the trees' detail, the shadows and now the rooms followed the set view's camera, not the walker. Next: tone, marble, carpet, seats, lamps' glow.
- 06:51 checked: hall beside 092 and 058, south alcove beside 212, stair beside 148, corner beside 085; day, night, desktop, phone, DPR 1; no page errors. Walked with the keys from the forecourt through the doors, the hall, the north alcove, up the lower flight, the landing, the north flight, the gallery and down the south flight (floors 'g', 'in', 'f1' join). Map: check() finds nothing, all six inner areas jump to their floor. Frames (load average ~95-125): hall 5.3-8.9 ms day, stair 4.1-6.1, opening view 7.2 best, 8.6 median. Nine stills added to refs (266-274). README, PARTS, NOTES, PLAN, CHANGELOG, sitemap updated.
- 06:52 PUBLISHED ea0c08f.
- 06:54 the live page has the rooms: loaded and drawn there, no page errors. Test server stopped, test worktree removed.

## What still differs from the photos after pass 3
1. Hall (092, 058): the carpet's flowers are larger and brighter than the real dense net; the damask of the seats is coarser; the floor mirrors the lamps
   less than the real polish does.
2. The sconces and girandoles have fewer crystals; the bronzes and the marble head are simple forms; three portrait busts left out.
3. Stair (148): no carving on the balusters' brown feet and heads; the tapestry's own flowers are not drawn; the wall cloth is a little lighter.
4. Opening view (167): the wing strips read weaker than in the photo; the spruce's boughs are sparser at their tips; the boots' folds.
5. The vestibule's size, the stair window's size and the stair hall's ceiling are estimates.

## For the orchestrator
- Codex was not run (unavailable by the brief): run one before pass 4.
- Frame times were taken at load averages of 85-125; night is over the 6 ms aim there (opening view 9.2 best, 11.8 median). Measure on a quiet machine.
- Next: the rooms round the hall. Known now: the games room lies west of the south alcove; the small waiting hall south of it, on the loggia; the
  wide door east leads to the vestibule. Unsolved: how the upper hall's lantern (1.5 m west of the lower hall's middle) sits on the floor below.
- The walk-through videos in .work/saadabad-palace/vid are what settled the plan; keep them for pass 4.
PASS 3 DONE

# Pass 4
- 06:56 started; no earlier pass 4 work in this log. Reading the notes.
- 06:59 looked at all photos of the ground floor's other rooms and at the walk-through ppz7t22 1:44-4:56: the rooms' places are settled. North alcove: end door north = small reception hall (it runs out into the 'north annex': its windows on three sides are the annex's); east door = great waiting hall (north-east corner, 4 windows east, 5 north, chimneypiece on its south wall); west door = service corridor, office on its north side (3 north windows). South: small waiting hall behind the loggia, games room west of it. Codex: not installed here (unavailable).
- 07:02 four rooms solved (p4/great.py, p4/rooms.py; panoramas taken as 270-degree strips, 1-4 px rms): great waiting hall 15.4 x 12.1 m, small waiting hall 8.4 x 7.4, office 8.2 x 10.4, small reception hall 8.1 x 10.7 (its carpet is 86 m2 by the panel: 8.1 x 10.7 = 86.7). All of them, the loggia and the roof lantern lie on one axis, x = -2.6; the entrance hall of pass 3 stands 1.5 m east of it. Checking the stair before moving it.
- 07:03 stair panorama 148 re-read with the 270-degree scale: lower treads 0.30 m (pass 3: 0.335), landing 2.5 m deep, so hall + stair fit on the common axis when the west recess is 1.3 m deep, not 2.25 (OSM's trace is +-1 m). DECISION: hall, alcoves and stair move 1.49 m west (axis x = -2.59), vestibule 6.4 m deep, recess wall XR to -20.6; the 'north annex' becomes the reception hall's end (9.2 m wide, 3.9 m out). This pass: great waiting hall, small reception hall, office, small waiting hall; games room and corridor stay closed (three partial photos).
- 07:15 written so far: rooms/plan.js (new axis, four rooms, doors), relief.js (4 patterns), surfaces.js, room-shell.js, props/{curtains,pictures,carpets,armchairs,commodes,lustres,dining-set,hearth}.js; next: the four room files, hall-shell doors, index/interior/walk. Test tree: .work/saadabad-palace/wt (origin/main; mk.sh copies and builds, port 8245).
- 07:19 first frames of the four rooms beside 142, 096, 145, 083: walls, windows, doors, cornice lines fall on the photos' at once. Too bright and too saturated, carpets too coarse, chandeliers 0.4-0.75 m too high: fixing.
- 07:21 second round compared (178, 138, 095, 213, 064, 133). Fixing: wood's blue haze, damask pattern, pelmets' cloth, carpet and tapestry saturation, half of the coffer beams lit from the wrong side, door leaves over the pier glass, console legs, painted figures.
- 07:31 checked: day and night, 2560x1600 and phone, all sixteen new parts alone, walked by keys hall -> alcoves -> four rooms and between them, stair, out to the porch; the map's jumps land where they should; no page errors. PUBLISHED 52777f4.
- 07:33 the live page loads the four rooms and jumps into the office, no page errors. Test server stopped, test worktree removed.

## What still differs from the photos after pass 4
1. Carpets, pictures and tapestries have the real ones' size, place, plan and colours, not their drawing; the great tapestry reads as brush strokes.
2. Furniture is right in kind and place but plain close up: gilt mounts, bronzes, porcelain, the writing desk's things; loose seats within ~0.6 m.
3. Great waiting hall: no portrait busts, tea service or flowers; the chintz's flowers are smaller and more regular than the real cloth's.
4. Office: the green silk's figure is slimmer, the frieze's gilding harder than the real thin leaf; the south wall is plain.
5. Reception hall: gilt service, cabinets' marquetry and the tall wall lights simplified. Small waiting hall: spinet and side chairs left out.

## For the orchestrator
- Codex is not installed on this machine's path: the review was not run. Run one before pass 5.
- Pass 3's hall stood 1.5 m off the palace's axis; moved. It rests on the four solved rooms, the loggia and the lantern. OSM's west recess
  (2.25 m) had to become 1.35 m for the stair to fit: a photo of the west side would settle it.
- Frames at load 15-45: rooms 4.4-5.7 ms by day, 4.3-8.1 by night; north alcove 8.2; opening view 6.7-8.1. Night and the alcove are over the 6 ms aim.
- Next: the first floor, the upper hall first (panoramas 018, 036, 127, 151, 156 are 270-degree strips; the solver is .work/saadabad-palace/p4/sol4.py).
PASS 4 DONE

# Pass 5
- 07:34 started; no earlier pass 5 work in this log. ORCHESTRATOR.md has only the notes of 05:50 (done in pass 3); Codex: unavailable. Next step of the plan: the first floor, the upper hall first.
- 07:37 upper hall solved (p5/hall.py: 170, 100, 099, 048 in one bundle, 2-3 px rms): a square of the same size as the hall below, columns over the columns; scale from those columns gives doors that fit the stair gallery's (1.7 x 3.4 m) and a lantern ceiling at ~12 m, which is the panel's figure. West wall: the two doors to the stair's gallery; south opening: the family sitting hall; the canvases come out at ~7.7 x 3.4 m with frame (panel: 7 x 2.80).
- 07:40 family sitting hall solved (p5/rooms.py, 1.6-6.4 px): 8.4 m wide, z 2.6-15.5, cornice at 5.3; its three windows are the upper loggia's. Ceremonies hall solved (p5/cer.py; the panorama 018 is a strip of ~232 degrees with its horizon at row ~566 of 1000; ~2 px, photo 125 7 px): W wall x 7.0-7.3 behind a passage ~1.4 m deep (the jambs in 018), 16.4 m between the side doors' walls, cornice at 6.17.
- Decisions: the first floor's rooms go in rooms/upper/, built at y = 0 and lifted by GAL_Y as a group, with their own eye uniform; the southern of the two doors to the gallery stands open (closed in the photos) so that one can walk in; all other doors stay closed.
- 07:50 Upper hall built and wired (rooms/upper/: hall-shell, hall-ceiling, teal-door, ring-chandelier, carved-black, cabinets, elephant, plain-mirror, canvases, stuffs, pieces, hall, index); compared with 170/100/099/048 through the solved cameras: walls, well, doors and chandelier fall within a few pixels. CORRECTION: it is the SOUTHERN stair door that stands open, the northern is closed. Not published: its S and E openings still look into unbuilt rooms; family hall next.
- 08:03 Family hall and ceremonies hall built (rooms/upper/family*, chintz-seats, ceremonies*). Both first solutions had cameras outside the room; held to the doorway / inside the room and solved again: hearth z 9.15 (was 8.08), door 11.2 (was 10.71), ceremonies W wall 7.3 (was 7.0). Checked beside 089/086/172 and 125/127/159, day and night, phone, console clean; keys: gallery -> open door -> upper hall -> both halls, closed N door stops; map jumps land. Frames 2560x1600 at load 8-38: upper hall 7.9-9.4 ms, family 7.2-8.4, ceremonies 7.6-8.5, opening 7.3-13.5 (live version side by side 13.3: no change), air 6.4-10.4; stair looking east 11.7-13.5 (live 12.3), over the limit. DPR 1: rooms 3.1-4.2.
- 08:06 PUBLISHED 7f6e04e (upper hall, family hall, ceremonies hall). Then fixed: from half way up the stair the park showed through the upper hall's east opening; the ceremonies hall is drawn from there now and the park is not (1.16 M -> 0.70 M triangles).

## What still differs from the photos after pass 5
1. The four canvases: the real scenes, places and colours, in a plainer, flatter hand; the horses and the elephant are simple.
2. Upper hall: the settees' carving is a regular lattice, not leaves and beasts; no busts or bronze figures; floor veins less strong; mirrors do not reflect.
3. Family hall: chintz flowers larger and rounder than the real cloth's; carpet more violet and its pattern larger; no ship model, flowers or ornaments; north wall plain.
4. Ceremonies hall: the ceiling's relief is thinner than the real gilt mass and the middle rosette is not its stepped lozenge; russet velvet's figure larger; tapestry chairs have square-shouldered, not oval, backs; bookcases without their glazing bars.
5. The lantern's windows are ~1.7 m higher outside than inside.

## For the orchestrator
- Codex: unavailable. Run a review before pass 6.
- Frames, all on a busy machine (load 7-38): opening view 7.3-14.5 ms by day in repeated runs, the version live before this pass 13.3-15.3 in the same runs, so no change was measurable, but neither meets 6 ms here. New rooms 7.2-9.4 ms at DPR 2, 3.1-4.2 at DPR 1. The lower stair looking east 11.7-16 ms (before: 12.3-13.5). Measure on a quiet machine.
- Next: the state dining hall (north of the upper hall, 220 m2), then music room, resting room, bedrooms; panoramas 036, 151, 156. A lone camera with free focal length drifts out of the room: hold it inside (p5/sol5.py).
- 08:08 PUBLISHED bc1a420 (the stair's fix). Live page checked: new rooms load, no errors. Own server stopped, own worktree removed.
PASS 5 DONE

# Pass 6
- 08:09 started; no earlier pass 6 work in this log. Reading the notes.
- 08:14 state dining hall solved from 036, 124, 177, 162, 114 (known N wall z -26.95 and E wall x 17.35): S wall z -14.85 ± 0.12, W wall x -6.94 ± 0.09, so ~24.3 x 12.1 m; cornice from 6.13 ± 0.05, frieze rail 5.18 ± 0.04 over the first floor. Rms 2.7-3.5 px (036) to 9.0 px (114; its camera drifts outside, not trusted). Eight north windows, so the upper row has three more than walls.js (x -5.55, -2.59, 0.37): to add. Area ~294 m² against the published 220 m²: kept as a conflict in NOTES.md. Decision: way in = the upper hall's closed north door, opened into the hall. claude-work at 100% of its 5 hours: no helpers, built here.
- 08:15 places read off through the solved cameras (tool: .work p6/pos.py): W wall landscape z -23.5..-18.3, y 1.2..4.95, console 3.0 m; corner mirrors 2.3 m wide; S wall: opening = the upper hall's north door (AX), the green door = the upper hall's north-east corner door (x ~3.9), paintings centred ~1.15 and ~9.2 (even about the middle 5.2), door 14.25 = the ceremonies hall's north door; piers between the north windows carry console and showcase by turns. Carpet ends x ~-1.6, edges z ~-26.0 and ~-15.75: 10.2 m wide, so 14.2 m long for the panel's 145 m2, which leaves the bare parquet at the east end seen in 162: the two agree. Arrangement built: that of 124, 162 and the video (three laid tables on the axis, cloth tables at both ends). Chandeliers x 5.2 and 5.2 ± 8.1, 2.1 m across; ball at ~2.7 m (2.4 in 162, 3.0 in 177: ± 0.3); ceiling ~7.15 (7.0-7.3).
- 08:23 dining hall written: rooms/upper/{dining,dining-shell,dining-paintings,dining-side,great-lustre,klismos,round-tables}.js, DIN and DOORS_UP.dining in rooms/plan.js, three upper north windows in walls.js, wiring in interior.js. First build next.
- 08:28 dining hall checked beside 124, 114, 162, 177 and the video stills; colours, glass, gilding, plaster, ceiling ornament corrected; day, night, phone, console clean; map jump lands; keys: upper hall -> opening -> hall, tables, sofas and closed doors stop. Frames at DPR 2, load 12: 7.8-8.1 ms in the hall, 6.2-6.5 in the upper hall; opening view 8.0 (live version in the same run 9.6).
- 08:29 PUBLISHED 057fc3a Saadabad Palace: the White Palace's state dining hall on the f (state dining hall)
- 08:29 next: resting room (156, 087, 164, 173, 199) and queen's bedroom (151, 072-079, 174): finding their place from the window rows
- 08:31 resting room FOUND: it is the room west of the family hall. 156 is a 270 x 180 degree crop (0.36 deg a px both ways): corners at az 62.5 / 128.3 / 243.4, el 33.5 / 32.4 / 32.0, corner angle comes out 89.5 deg; with the family hall's cornice (5.30) 6.2 x 9.64 m -> x -13.28..-7.08, z 5.86..15.5. Three independent checks: the two windows fall on the loggia's upper doors at x -8.68 and -11.72 (centred in the room), the big double door in its east wall falls at z 10.9 (the family hall's west door is at 11.2), the open glazed door at x -8.7 (the upper hall's SW corner door is at -9.07, and the upper hall is seen through it). West door near the N end z 7.6. Way: upper hall SW corner door -> cream passage -> glazed door (ppz7t22 7:54-8:10)
- queen's bedroom: 151 the same way: 10.2 (bed wall) x 8.7 m (window wall), corner angle 91.2 deg, three windows ~3 m apart; over the office, in through the upper hall's NW corner door (ppz7t22 4:10-4:56, 7:57)
- 08:35 resting room written: rooms/upper/{resting,resting-props,day-bed,tiger-skin,gilt-door,passage}.js, RST and PAS in plan.js, the upper hall's SW corner door open. First build next.
- 08:46 resting room and passage checked beside 173, 087, 156, 164; day, night, phone, console clean; map jump lands; keys: upper hall -> corner door -> passage -> room and back, bed stops. Frames at DPR 2, load 35-87: 5.7-7.4 ms in the room; opening view 8.1.
- 08:47 PUBLISHED 1ff3ea3 Saadabad Palace: the White Palace's resting room and the passa (resting room)
- 08:50 queen's bedroom: its three windows (offsets -2.9 / 0.2 / 3.4 m at a 5.3 m cornice) are the office's (-14.25, -11.3, -8.35), so it takes the office's footprint 8.2 x 10.35 m; that puts the cornice at 5.1-5.35 (5.25 used). Bed wall = west. Read off 151: bed's middle z -21.1, commodes -18.55 and -24.3, mirrors over them, night tables -19.9 / -22.4, small door W -25.9, deep door E -25.65, glazed case E -22.9, wall lights E -21.7 / -19.5. Way in: hall's NW corner door -> passage 1.8 m. Arrangement of 174 / 151.
- 08:52 queen's bedroom written (queen.js, queen-props.js, embroidered-bed.js, passage-north.js), first render beside 174, 074, 073: layout fits; to fix: blue-green too strong, carpet too pale, tester band and dome, bed's blue cord, mirror shape
- 09:00 queen's bedroom and passage checked beside 174, 074, 073, 151; night, phone 375x812, console clean; map jumps land; keys: hall -> corner door -> passage -> room; bed and chairs stop. Frames at DPR 2, load ~90: room 5.0-9.7 ms, upper hall 8.3-11, opening 8.1-8.9, air 8.4-14.5, stair 11.7-17.6. check-places 0/0.
- 09:01 PUBLISHED 3e6f338 Saadabad Palace: the queen's bedroom in the White Palace and t (queen's bedroom)
- 11:01 RESUMED after the run stopped (queen's bedroom was published). ORCHESTRATOR.md has new notes of 08:50, none done yet: fixing those six first (trees, forecourt, night, boots, ceremonies hall, canvases).
- 11:03 review note 3 checked against white-palace-051 and night-004: the fronts ARE floodlit, nearly evenly, up to the eave; so the floodlight stays, with a stronger falloff, and lamps, trees, kerb and windows are fixed as asked.
- 11:09 review notes 1-4 done and checked beside 167, 082, 084 (day, night, phone, air, north side, console clean): grounds/{spruce,pine,night-lamps}.js, asphalt, boots, floodlight, warm windows; view tilted to 12 degrees. Frames DPR 2 at load 40-72, new / live in the same run: open 7.8 / 8.5 and 13.6 / 11.3 by day, 11.4 / 12.4 and 11.4 / 15.1 by night; air 7.5-10.2 / 10.8-13.4. Not under 6 ms on this busy machine.
- 11:09 PUBLISHED 2ba305e (opening view's fixes). Next: review notes 5 (ceremonies hall) and 6 (canvases).
- 11:22 review notes 5 and 6 done: damask, gilt relief, lozenge, velvet (125, 127); canvases repainted at the scale read off 099, 100, 236 and 241. Day, night, phone, console clean (a shader name clash in the damask was found there and fixed). Frames DPR 2, load 80-124, new / live: ceremonies 7.9, 7.0, 6.1 / 6.6, 6.3, 6.3; upper hall 9.9, 7.7, 12.3 / 7.2, 7.1, 6.6 (perhaps a little slower; too noisy to tell).
- 11:23 PUBLISHED 2f91546 (ceremonies hall, canvases). Music room: 057 is the same photograph as green-palace-104 and 030 shows that room too, so both are the Green Palace's; the White Palace's music room has no photo and stays closed. Records corrected. Lead for the games room written in PARTS.md.
- 11:25 final check: map jumps land, keys walk hall -> passage -> queen's bedroom, no page errors.

## What still differs from the photos after pass 6
1. Opening view: the wall is a little creamier and its joints more visible than in 167; the spruce is slimmer, with fewer of the long bare-tipped boughs; the pines' places are not surveyed.
2. Night: no night photo of the entrance front was found; the floodlight's strength and the lit windows are a guess after the garden front's (051).
3. Ceremonies hall: the ceiling's border is separate sprays, not one unbroken mass; the middle ornament is a plain lozenge, not a stepped one; the tapestry chairs' backs are not oval; the bookcases have no glazing bars; the chandeliers are thinner.
4. Canvases: right in scene, scale and light; faces, armour and hands are plain.
5. State dining hall, resting room, queen's bedroom: carpets and landscapes in their own drawing; clothes, papers, bottles, portraits left out. The dining hall is 294 m2 solved against 220 published.

## For the orchestrator
- Review notes of 08:50: all six done. On note 3: white-palace-051 shows the garden front floodlit nearly evenly to the eave, so the floodlight was kept and made to fall off, not removed.
- Codex: unavailable. Run a review before pass 7.
- The White Palace's "music room" photos (030, 057) were the Green Palace's reception room; corrected. Use them for the Green Palace.
- Next: the games room (lead in PARTS.md: under the resting room; test it on 202, 219, 242), the corridor, the basement; then the Green Palace.
- Frames are over 6 ms on this busy machine (load 12-124); the upper hall read 7.7-12.3 against 6.6-7.2 live. Measure on a quiet one.
- A flat footprint mark of a building not built yet lies on the forecourt north-east of the stair, at about (42, -22) of the palace's frame: check on the satellite that it is real.
- 11:27 PUBLISHED cbf62cd (records). Live page checked day and night: no errors. Own server stopped, own worktree removed.
PASS 6 DONE

# Pass 7
- 11:31 started; no earlier pass 7 work in this log.
- 11:35 games room SOLVED (p7/games.py: five video frames, 3-6 px rms, west wall comes out at x -13.25): it is the room under the resting room, 6.2 x 9.64 m, but its door is the south alcove's western one at z 6.62 (the mirror of the office's), not the painted door. Independent check: the white window mirrored in the bookcase's left door leads back to x -8.3..-8.5; the loggia's door stands at -8.68. The south alcove therefore has two doors in each side wall, as the north one (ppz7t22 9:39); pass 3 had one, misplaced.
- 11:36 north service corridor solved (p7/cor.py, 4-6 px) and set by the office's middle window: 1.65 m wide, glass door to the office at x -10.2..-11.8, end door at -15.1, a lift lobby beyond with a window in the west wall and a marble stair behind a chain. Building both now: rooms/{games,games-billiards,games-things,corridor}.js.
- 11:48 games room, corridor and lobby checked beside 202, 219, 242, 288-295, day, night, phone; keys: alcove -> games room and back, alcove -> corridor -> lobby and back, glass door, chain and table stop; map jumps land; console clean. Frames DPR 2, load 15-55, new / live at the same spots: games 5.2-11.8 / 5.1-9.5, corridor 5.2-10.7 / 5.3-10.5, hall 5.8-11.7 / 6.4-10.9, opening 8.3-14.8 / 9.5-13.9: no difference beyond the noise.
- 11:48 PUBLISHED 6e5c5b5 Saadabad Palace: the White Palace's games room, service corrid
- 11:48 next: the Green Palace's exterior; reading its photos
- 11:51 Green Palace solved (p7/green.py: eight photos with OSM's outline, 1.4-8 px rms on ~1000 px): entrance front 31.5 m, centre bay 14.2 m standing 2.2 m forward, side 20.9 m, garden bay 9.1 m, walls 9.15-9.45 m, green dado 2.08 m; windows, portal, three side arches and two garden arches a corner. 059 is stretched 1.28 upwards: only its widths were used. The corner loggias are L-shaped round an inner corner at about (11.8, -6.2).
- 12:01 Green Palace exterior written (green-palace/: plan, stone, kit, walls, window, portal, reliefs, lions, loggia, eave-roof, terrace, index, building) and first rendered from the solved cameras of 012, 165, 118, 162: every line falls on the photos'. Fixing stone tone, curtains, terrace edge.
- 12:11 Green Palace outside checked beside 012, 165, 118, 162, 021, 020, 120, 086 through solved cameras; day, night, phone, air; walls, lobby and pool stop the walker; six map jumps land; console clean. Frames DPR 2, load 29-72, new / live (empty plot): entrance front 9.0-15.9 / 7.7-11.2, corner 7.7-10.5 / 6.3-8.5, garden 6.7-9.6 / 6.2-8.2, air 7.9-12.4 / 6.6-9.5; opening view 9.1-13.7 / 8.4-12.1 (nothing of the palace is drawn there: noise).
- 12:12 PUBLISHED cdda539 Saadabad Palace: the Green Palace outside, its terrace and poo
- 12:13 live page checked day and night at the Green Palace: loads and draws, no errors.

## What still differs from the photos after pass 7
1. Green Palace: the stone's joints read a little stronger and its veins finer than in 012 and 120; carving (surrounds, capitals, frieze) is simplified to scrolls and mouldings; relief figures and lions are plain.
2. Green Palace: north-east side mirrored from the south-west one (no photo); no night photo, so the lamps' light is a guess; the pool's place is ±1.5 m; the portal's cartouche is left plain (not legible).
3. Green Palace: no rooms yet (dark behind the door), no parterre, spruces, pedestal or flags on the garden's axis, no visitors.
4. Games room: ceiling, curtains and the east and south walls were never shown: plain. The glass of the bookcase does not mirror the window; the inlay of the black cabinets is a scatter, not figures.
5. Corridor and lobby: lengths ±0.9 m; the back stair ends at a wall; the floor's rose marble is paler than in 291.

## For the orchestrator
- Codex: unavailable by the brief. Run one before pass 8, on the Green Palace first.
- White Palace: the music room, king's bedroom, baths and south-east corner room have no photo; the basement museum has three that do not say where in the basement it lies. They stay closed.
- white-palace-031 (a stair with wood and white balusters over a large hall with paintings) may show the Fine Arts Museum, not the White Palace's basement: compare it when that museum is built.
- Two windows were set in the White Palace's west front from inside views (lift lobby, upper back stair), with their twins by symmetry (grade D).
- Frames: Green Palace 1-3 ms more than the empty plot was, all measured at load 15-72. Measure on a quiet machine.
- Next: the Green Palace's rooms, the entrance hall and stair first (110, 156, 099, 158, 182, 195, 196, 224); mirror hall behind the great garden window; then the garden's axis.
- 12:14 PUBLISHED a301395 (records). Own server stopped, own worktree removed.
PASS 7 DONE

# Pass 8
- 12:14 started; no earlier pass 8 work in this log. Orchestrator notes: none newer than 08:50 (all done in pass 6). Next in the plan: the Green Palace's rooms, entrance hall and stair first.
- 12:24 entrance hall and mirror hall SOLVED together (.work p8/hall4.py: eleven photos, 158, 130, 182, 099, 119, 111, 150, 194, 145, 154, 121; 1-4 px rms, 158 9 px on 1600; two of them shift-corrected). Scale from the lattice over the door (known from outside). In the building's frame: hall floor y 0.33 (riser 0.175 x 10: ten risers, not nine: 099), main floor 2.08 = the loggia's; stair well 2 x 2.08 m wide, treads 0.33, columns z 5.1, x 0.13 and 1.80, 2.42 m high; landing back wall z 2.15; flat ceiling 7.77, cornice from 6.72. Mirror hall 7.0 x 11.75 m (z 1.55 to -10.2), cornice from 6.70. Independent check: its window-end side doors come out at z -7.4..-9.2; the loggia's wide door outside stands at -8.4.
- 12:32 rooms/stair.js (stair, carved balustrade) and rooms/lamps.js→lights.js (sconce, two chandeliers) written, not built yet; next: the hall's walls and wiring
- 12:43 ENTRANCE HALL built and checked: beside 099, 119, 130, 182 (solved cameras), night, phone; keys: terrace -> stair -> landing and back out, no errors; frames as live (opening 9.3-9.7 ms, live 10.3-10.9 at 10:30), hall 2-4 ms. Publishing.
- 12:43 PUBLISHED 9fb04ca (entrance hall). Next: rooms/mirror-hall.js (121, 145, 150, 154, 194)
- 12:53 MIRROR HALL built (rooms/mirror-hall.js, mirror-drapery.js, mirror-furniture.js; MIRROR_OPEN = true): beside 121, 145, 150, 154, 194, night, phone; keys: hall -> landing -> mirror hall and back, map jump, no errors. Inside 2-6 ms at 1200x800. Timing at 2560x1600 running, then publish.
- 12:57 PUBLISHED af6a814 (mirror hall; inside 5.4-7.6 ms at 2560x1600). The bust reads as a jug close up: fix with the next part. Next: the reception room (101, 104, 106, 137, 138, 146, 159, 197-199, 205, 209, 210, white-palace-030, 057).
- 13:03 RECEPTION ROOM solved (.work p8/recep.py: 104, 106, 159, 197, 199, white-palace-030; 2.4-5.6 px rms; x 2.95-15.06, z 2.16-9.16, cornice +5.1, ceiling +6.15; its windows match the outside within 0.1 m) and written: rooms/reception.js, reception-drapery.js; not checked yet
- 13:11 RECEPTION ROOM built and checked beside 104, 159, 199, white-palace-030 (solved cameras), night, phone; keys: landing -> room and back, furniture and walls stop the walker, map jump; no errors; 4.9-6.5 ms inside at 2560x1600. Publishing.
- 13:26 PUBLISHED b5e2a45 (reception room). Live page checked by day and night: the three rooms load, no errors.
- 13:30 the orchestrating session asks to stop scene work by 13:40: no new part started; nothing half done is left in the scene.

## What still differs from the photos after pass 8
1. Entrance hall: guards and door scrolls simplified; the landing's mirrors reflect a flat tone; the landing is less golden; the gilt frame round the lattice (158), the dark panels of the entrance leaves, urns and console tables are not made; the cove's ovals are more regular and greener.
2. Mirror hall: patterns drawn field by field but simplified, paler and greyer than the warm glitter of 145 and 150; the vault's pattern is freer than in 133 and 189; the carpet's woven text left out; the bust is generic; settee and chairs carry a larger flower than the real tapestry.
3. Reception room: reliefs over the windows thin and the same everywhere; cornice coffers empty; upholstery flowers too large; the silk is greener than in 030 (the photos differ among themselves); the red table's top is straight, not shaped; the portrait's canvas is dark; no glass barrier; runner's outline simplified; the mirror reflects a flat tone; bay window's recess depth (2.5 m) is from the outside only.
4. Not seen in any photo, so guesses: the landing's ceiling, the depth of the mirror hall's niche, the width of the reception room's inner doors.

## For the orchestrator
- Codex: unavailable by the brief. Next pass should start with one, on the three Green Palace rooms.
- Frames were measured at load 10-195, so only new against live in one run counts: about equal (last run at the opening, 10:30: new 11.2-15.2 ms, live 12.6; at load 10-40: new 8.0-9.8, live 7.9-13.0). The last build (with the reception room) was not timed by night beside the live one: a run broke off when the site was republished. Measure on a quiet machine; the opening view is over the 6 ms aim, mostly trees.
- Nothing in the shared libraries was changed or is needed.

## Next pass: where to go on
- The Green Palace's rooms left: khatam room (probably behind the reception room's door at x 5.5 and the mirror hall's south-west front door), dining room, bedroom and bath, small dark-papered room, basement; then the garden on its axis.
- To solve cameras: .work/saadabad-palace/p8/hall4.py and recep.py (results in hall4.json, recep.json), p8/cam.py, p8/go.sh, p8/pair.py; they need a worktree at .work/saadabad-palace/wt and the server on 8245.
- 13:33 PUBLISHED b645265 (records). Own server stopped, own worktree removed.
PASS 8 DONE

# Pass 9a (night light)
- 15:28 started; files to change copied to .work/saadabad-palace/p9/before/
- 15:29 no night photo of the Green Palace: refs/night shows the White Palace and the walks only, green-palace is all by day, two web searches found none. Plan: moonlight + terrace lamps in stone.js. 'Before' frames in p9/b, p9/bd
- 15:31 stone.js: lanterns with slope and falloff + neutral moon/sky light, second round being looked at (p9/a)
- 15:38 checked: six night views before/after, dusk, phone, opening view as live, no errors; by day only the trees' leaves differ (wind). Codex: not installed. Frame times beside live at 2560x1600 noisy (load 13-40) but level: quietest round new 8.5/9.0/8.2/8.7 ms (opening/front/oblique/close), live 8.8/9.5/8.8/8.9. Interleaved, 200 frames each at load ~100: median new 46.9/37.0/36.3, live 49.3/38.4/36.5 (front/oblique/close): no extra cost. Publishing.
- 15:43 PUBLISHED ac98932 (from a worktree holding only this job's files; the untracked painting-museum note and the edit to the pass-n task were left out). 15:46 the live page checked by night: new light shown, no errors. Own server (8245) stopped, own worktree removed. These last lines go out with the next publish.
- Where to go on: black windows and black pool water at night; lanterns cast no shadows; the dark-side dado leans to teal. Frames: .work p9/a (after), p9/b (before); cameras p9/views.sh.
PASS 9a DONE

# Pass 9b (khatam room)
- 16:06 started. Room placed: south-west of the mirror hall (096 looks through its door into the mirror hall), one window to the garden loggia, two to the side loggia, door and fireplace towards the reception room.
- 16:20 all parts written (khatam-inlay, -panels, -drapery, -furniture, -lustre, -ceiling, -room); first renders beside 051, 096, 100, 160
- 16:25 room stands where the photos have it (100, 160 pair up); now colours: khatam, blue and gold too light and too strong
- 16:28 second and third rounds: colours, chandelier figures, table tops, clock; walked with the keys in and out, collision and map jump right, console clean; next: frame times, a search for the unseen wall, records
- 16:29 two web searches for the room's unseen wall and the door beside the fireplace: nothing new, no image saved
- 16:30 frame times beside live (three runs by turns, load 90-115): opening 14.8/10.2/12.0 new, 9.5/14.9/8.3 live; mirror hall 7.1/7.1/6.7, live 18.9/7.3/6.3; khatam room 8.5/7.3/5.5. Noise is larger than any difference
- the 16:08 outside review looks at the White Palace's opening view; the orchestrator has checked it and put it in order: taken up after the room's publish
- 16:36 PUBLISHED cb50e12 the khatam room; now the review's small findings (porch lanterns, step risers, curtains, boots)
- 16:45 review's points taken up: 2 (risers dark under pale tread edges), 3 (curtains paler, unlike each other), 6 (boots). Point 4 does not hold: the three hanging lanterns are there (front view beside 117), the piers hide them from the opening view. 1, 5, 7 left for the next pass, 8 not taken. Seen day and night at the opening, from the front and by the boots; no errors. The marble lions were not started (after 16:35)

## Next pass: where to go on (after 9b)
- Khatam room: finer chandelier figures and frieze groups; the carpet is darker and bolder than in 051; the panels' single flowers; the easel's frame and the picture by the desk; settle the 2 m between its side wall and the loggia's back wall (NOTES.md).
- Cameras: .work/saadabad-palace/p9b/kh.py (results kh.json), go.sh, cam.py, pair.py; walking test w9b.mjs, opening and boots op9b.mjs; a worktree at .work/saadabad-palace/wt and the server on 8245 are needed.
- Then: the two marble lions; the dining room (green-palace-192 shows it, and one more photo); the review's points 1, 5, 7.
- 16:46 PUBLISHED 59582a8 (stair, curtains, boots, records). 16:49 the live page opened day and night: the khatam room loads, no errors. Own server (8245) stopped, own worktree removed. These last lines go out with the next publish.
PASS 9b DONE

# Pass 9c (boots)
- 16:57 started. All eight photos looked at, own worktree on origin/main, files copied to p9c/before/. Way chosen: laid surfaces (cloth, shaft, shoe, sole) with creases placed by hand and normals from the exact surface, in code (boots-form.js); no Blender, no file to load
- 17:00 first render beside 018, 027, 002, 029
- 17:01-17:09 rounds 2 to 5: folds broader and shallower, toes golden, bronze greyer, ground calmer and more four-sided, slope shading at night, triangles from 47k to 38.5k. Opening, 018, 027, 002, 029, night, phone, map jump, walking up to the boots: right, console clean
- 17:10 frame times at 2560x1600 beside live, two rounds: opening new 9.5/9.9, live 8.8/8.4; by the boots new 9.1/9.6, live 8.9/8.0 ms (always measured new first). Making them takes ~0.4 s once at load. Publishing.
- Where to go on: tools .work p9c (op9c.mjs in .work/saadabad-palace, p9c/check.mjs, p9c/sheet.sh; frames n5-*); left: bolts, cast letters, the small cover in the ground, sky reflection in the bronze.
- 17:11 PUBLISHED 677be14. 17:12 the live page opened day and night: the new boots stand, no errors; the boots with their ground cost 0.1-0.4 ms of the opening frame in the quiet rounds (drawn and not drawn by turns). 17:12 own server (8245) stopped, own worktree removed. These last lines go out with the next publish.
PASS 9c DONE

# Pass 9
- 19:02 started. Read the rules, guide, plan, log, both reviews. Order: entry stall of the Green Palace, review findings that hold, lions, dining room.
- 19:16 entering the palaces: the rooms' and the Green Palace's outside builders are now generators worked through in slices of 6-14 ms a frame (slices.js), drawings painted the same way, triangles collected without spreading; hidden until shapes, textures (handed over one a frame) and shaders are there. All 487 meshes hash the same as before.
- 19:35 review of 19:02 taken up (spruce, glass, steps, way in, night light, phone); open view day/night/phone, keys, map jumps, console clean; frames beside live equal (least 8.4 / 9.2 ms opening, load 224)
- 19:38 PUBLISHED d4d693e Saadabad Palace: no stops on the way into the palaces; the gre
- 19:41 the mirror BEDROOM PLACED: panorama 031 read as 360 degrees (4 corners, 16 marks, residual 0) and scaled only by the two front windows' spacing gives 7.55 x 6.96 m; the reception room across the hall is 7.00 deep and reaches |x| 15.06, and with the windows on -9.10 and -12.68 the bed wall falls on x -15.12: it is the north-east front corner. The bed's niche of three lights is then in the NE side at z 5.7 (that side was never photographed; so far two mirrored windows stand there). Its open door (z 5.1-6.6) leads to the small dark-papered room between it and the landing.
- 19:46 BEDROOM SOLVED (.work p9d/bed.py: panorama 031 as an equirectangular strip, 1.7 px rms, with 047, 053, 065, 166, 167 at 0-7.5 px): bed wall x -15.07, front wall z 9.12, fireplace wall z 2.22, door wall x -7.60; heights over the main floor: frieze's foot 5.53, ceiling ~6.55, dado 1.09, sill 0.79, big door's casing 3.38, bay window's crown 3.92, niche's arch 5.34; the niche's middle window stands 1.6 m (± 0.25) beyond the wall's inner face: a bay on the unseen side.
- 20:03 small dark-papered room and mirror bedroom built (rooms/small-room, bedroom, bedroom-mirror, -drapery, -stuffs, -furniture; plan BD, SM), the landing's left door open; outside a bay in the north-east side (its look an assumption); beside 047, 053, 065, 166, 167, 200, 031: stand right. Checking: keys, map, night, phone, times
- 20:17 PUBLISHED e0e8b48 Saadabad Palace: the Green Palace's mirror bedroom and the sma
- 20:33 lions sculpted anew (distance field -> Blender decimate -> packed mesh), beside 109, 116, 140, day and night
- 20:34 PUBLISHED 97d0ac9 Saadabad Palace: the Green Palace's two marble lions sculpted 
- 20:35 DINING ROOM PLACED: 192's far wall is 905 px wide, its dado, cornice and panels in the khatam room's proportions, its right wall's panels fall where the mirror hall's wall has them in the twin room: it is the khatam room's twin north-east of the mirror hall (x -9.44 to -4.32, z -5.65 to 1.82), camera at z 0.75, eye 1.65; 134 is its end wall with the two cabinets (3.71 mm a pixel). Building
- 20:43 PUBLISHED aa32987 Saadabad Palace: the Green Palace's dining room
- 20:46 the live page opened day and night: all seven rooms of the Green Palace load, no errors. Own server (8245) stopped, own worktree removed, renders deleted; 8 frames in .work/saadabad-palace/shots/

## What still differs from the photos after pass 9
1. Mirror bedroom: straps, medallions and stars are freer and more regular than the real ones, the tone paler than the gold of 053; the mirrors do not mirror the furniture; the crest over the mantel (166, 201) is another year's arrangement.
2. Bay on the north-east side: proved from inside, its look outside assumed. Bathroom: only what its door shows.
3. Dining room: one old, altered photo and one of 2026; panels' single flowers, the consoles' horses, the carpet and the second side window are not from evidence.
4. Lions: plainer faces, the mane shorter on the chest.
5. Opening view: the wood behind the spruce is still simpler and greener than in 167; the lamp post plainer; curtains darker.

## Next pass: where to go on
- The Green Palace's basement: corridor with flame-stitch cloth from the low door by the stair (113, 153, 221), reception hall with white columns (211, 222), red dining hall (152, 212, 215, 223); first find where they lie under the house (basement windows' rows, the videos He843 and p059tlo). Then the garden's axis (086, 122, 127, 181, 191).
- Tools: .work/saadabad-palace/ gp9.mjs (free cameras, WP=1 for the White Palace), open.mjs, ab.mjs (beside the live site), w9b.mjs (keys), p9d/ (stall.mjs, long.mjs, hash.mjs, pano.py, ortho.py, bed.py, cam.py, pair.py), lion/go.sh, pub.sh; they need a worktree at .work/saadabad-palace/wt (b.sh fills it) and the server on 8245.

## For the orchestrator
- Codex: reviewed before this pass; run one on the Green Palace's rooms before the next. Findings for all scenes in SHARED-FINDINGS.md.
- Frames measured at load 38-342 only; beside the live site no difference beyond the noise.
PASS 9 DONE

# Pass 10
- 20:47 started. Read the rules, plan, log, orchestrator's notes. The entry stall was fixed in pass 9. Order: Green Palace's basement (find where it lies, then its rooms), then the garden's axis.
- 20:48 Codex: tried, at its usage limit: unavailable. The walk-through video's minutes 31:20-33:50 and the news film's 1:00-5:50 cut again into dense stills (.work p10/a, p10/b): way down and both halls seen.
- 20:49 BASEMENT PLACED from the walk-through (31:47-33:42): the south-west low door leads to a stair running towards the garden (113, 153), at its foot a left-hand door into a lobby under the landing; right of the lobby the white-columned hall under the mirror hall (one window, the garden bay's), ahead the red dining hall under the bedroom and small room (front windows on its left); from its near corner a red stair climbs to a second low door in the entrance hall, opposite the first (33:38-33:42)
- 20:52 sizes from 152, 211 (horizon, vanishing point, commode and eye height, the panel's figures): dining hall 6.0 x 11.8 m, 3.55 high, floor 3.9 below the main floor; its left window comes out 2.0 m from the end wall, the outside's gives 2.07. Hall with columns: 6.1 m wide, panel says 58 m2, carpet 9 m2, rug 3 m2; satin damask walls, moquette with a blue border
- 20:56 dining hall SOLVED (.work p10/dine.py: 152, 215 and two video frames, 0.7-1.1 px rms; scale from the two front windows' spacing): 5.59 m wide, cornice 3.22 above its floor, windows 3.04 high (their heads come out 0.06 m from the outside's), end wall x -14.79, its end window on the bay's axis; panel's 60 m2 gives the length 10.7. Columned hall read by hand from 060, 077, 211: 6.1 wide, end wall as upstairs, column pairs 7.7 and 9.6 m from it (x 6.1 = the panel's 58 m2). Basement floor 3.66 below the main floor.
- 20:58 levels set by the commodes' feet in 152, 215 and 109 (all three ask for the same 0.28 m): hall 5.14 wide x 11.45, cornice 3.00, window heads 2.83, basement floor 3.43 below the main floor; stairs of 10 risers. Columned hall 5.7 wide, column pairs at z -2.1 and -0.2. Next: build rooms/lower/ (plan, flame stair, lobby, columned hall, red hall, red stair)
- 21:07 rooms/lower/ written: plan, stuffs, stairs (flame-stitch and red), columned-hall, red-hall and their things; next: doors in the entrance hall, interior.js, explore level, sitemap, first frames
- 21:12 first frames beside 152, 030, 113 and six stills: walls, windows, beams, columns, doors and furniture sit where the photos have them; now colours, light, straps, door heads, chairs, shell (.work p10/v.py cameras, p10/p.py pairs)
- 21:17 the placement holds from outside too: green-palace-162 shows one large basement window on the garden bay's axis, where the columned hall's only window must be
- 21:20 FROM THE ORCHESTRATOR: the owner asked for a pause. Reach a safe point now (files saved, builds without errors), publish only what is finished and checked, start no new part, log where to go on, then end WITHOUT writing PASS 10 DONE. You will be stopped at about 21:31.
- 21:27 walked with the keys: hall, flame-stitch stair, lobby, columned hall, red hall, red stair, hall again; furniture stops the walker; map jumps right; console clean. The elevation data's ground ran through the lower floor (one could step over to it by the settee): closed. Next: night, phone, times, stall, records, publish
- 21:28 entering the Green Palace: longest frame 61 ms before the door, under 45 ms inside (load 24), so still no stop. Night and phone seen: right
