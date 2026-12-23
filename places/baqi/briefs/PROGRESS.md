# Progress: step 1, references and the measured plan

- 13:18 read CLAUDE.md, GUIDE, docs/SOURCES.md, brief-common, places/baqi/; start of the evidence search
- 13:19 ORCHESTRATOR: DEADLINE. Stop searching at 13:30; PLAN.md by 13:38; NOTES, README, CHANGELOG by 13:42; then DONE. See the end of the brief.
- 13:21 OSM (one Overpass request, cached) gives the cemetery outline; encyclopaedia pages fetched to scratch
- 13:23 37 images saved; Farahani 1885, Burton 1853 and other descriptions read; one archive (1907 album) and one library page refuse automated fetches, not retried
- 13:27 satellite with metre grid: the octagonal trace of the Imams' tomb is still in the ground (about 13.7 m across); measuring the old photographs
- 13:30 searching stopped; today's photo solved to the mosque's plan (5 points, at most 4 px), old panorama solved; writing PLAN.md
- 13:32 PLAN.md written
- 13:33 SOURCES, NOTES, README, CHANGELOG written. 42 images: 17 Commons, 15 from two encyclopaedia/heritage sites, 10 from a devotional site; several are prints of the same view
- 13:34 check-places: 0 failures; nothing committed; no servers or helpers running
- 13:34 DONE
- 13:36 orchestrator: plan read and checked against four images (reviews/2026-12-22-orchestrator-plan.md). Work stopped on the owner's deadline.
- 13:36 GO ON FROM HERE (only when the owner says so): nothing committed or published; all files are in this worktree. Next: (1) grey-box test of the opening camera in both eras; (2) `plan.js`, `terrain.js`, `paths.js`, `wall-today.js`, `graves-today.js`, `imams-enclosure.js` from PLAN.md sections 2 and 5; (3) `sitemap.js` from the same coordinates; (4) check, publish `today`; then `complete`, the Imams' tomb first.

# Progress: step 2, the ground of today
- 13:47 brief read
- 13:50 all parts written, loader added to this worktree's src/view.js
- 13:54 scene builds and runs, console clean; second camera (by Uthman's grave, as in today-wikishia-cemetery) reads best today; fixing stones, soil, wall colour, horizon
- 13:57 ORCHESTRATOR: deadline moved by 20 min. Finish this step as briefed by 14:02 (a working scene with shots); a round of fixes follows until 14:18.
- 13:59 final frames: day 6.6 ms / 1152 ms start-up, night 5.6 / 922, day-phone 4.2 / 908, night-phone 7.3 / 932 (before a last night tint), console clean; one earlier day shot timed out; site map check: no problems; explore opens, not walked; server on 8224 stopped
- 13:59 DONE

# Progress: step 3, fixes to today
- 14:01 brief read
- 14:02 soil, mounds, stones, mosque pattern, night colours, hills, court, visitors written; first shots
- 14:05 walked by script: main path, gate, Imams' enclosure, fields, Uthman's court: feet on the ground at all 8 stops; visitors cost about 0.1 ms of GPU time; now the rubble walls, enclosure floors, court
- 14:09 final frames day 6.75 ms / 1007 ms, night 8.4 / 909, day-phone 4.5 / 1308, night-phone 4.97 / 878, imams.jpg; console clean; server on 8224 stopped; records updated
- 14:09 DONE
- 14:13 orchestrator: al-Abbas's bed moved to its true (south) side, frames and map looked at; GPU 4.2 ms least (day and night) on a loaded machine; publishing `today`
- 14:13 GO ON FROM HERE (only when the owner says so): Codex review of today; one camera for both eras; hotels, umbrellas, stones and rubble close up; then `complete` (about 1910), the Imams' tomb first, with `eras` switched on
- 14:20 orchestrator: today published (b563e3b), respectful Persian name published (6c38f5f); all workers and servers stopped

# Next task (owner's decision, 22 Dec 2026, 14:22): one scene with the Prophet's Mosque
- 14:22 noted only, nothing started. Replaces the earlier "go on from here". Begin only when the owner says so.
- The mosque and Al-Baqi adjoin, so they become ONE scene, owned by this session; origin and axes are already the same.
  1. One world: the full mosque and courts, the plaza between, all of Al-Baqi; one ground, one site map, one explore area. Each
     building once: `baqi/mosque-today.js` gives way to the real mosque, with light levels far off and the far half loaded on approach.
  2. Suggested: both addresses and both pins stay, as two opening views. Nothing live goes until the merged scene is at least as
     good as both, day and night, desktop and phone.
  3. `today` for the whole. `complete` (about 1910) needs the Ottoman mosque and town around the domes, never today's extension;
     if that mosque is not built yet, the label says so.
  4. One places/ folder leads, the other points to it; NOTES and SOURCES merged with no row lost. Shared code for one scene behind
     two addresses: ask the orchestrator.
- Order: Codex review of both live scenes; a merge plan with the frame budget (Al-Baqi alone draws 1.25 M triangles); then the merge.
- 15:34 step 4: brief and both scenes read; live baseline built to dist-live; writing src/scenes/medina/
- 15:36 world.js and its modules written, all pages build; plan checks: 268 buildings, 0 overlaps, 0 in Al-Baqi; 86 umbrellas, 0 in Al-Baqi; map check clean. Now first frames
- 15:42 both views run, console clean (day). GPU least at 2560x1600, machine load ~100: mosque 5.21 ms, 639 k tris; Al-Baqi 6.69 ms, 2.15 M tris (live now 4.82, 1.40 M)
- 15:45 night fill fixed; walked with real keys through the gate in steps, both ways: g -> baqi at x 253, back to g at x 234; phones run, console clean
- 15:46 flown over the west wall from Al-Baqi to the court (baqi -> g); per-part triangles measured; servers on 8225 and 8226 stopped

## Step 4, state at the stop (15:46): not finished, nothing committed or published
**Works** (seen in frames in .work/medina/shots/): one world, `src/scenes/medina/` (`world.js`, `mosque.js`, `baqi.js`, `views.js`, `light.js`,
`city-plan.js`, `court-plan.js`, `hills.js`, `sitemap.js`, PLAN.md); `baqi.js` and `prophets-mosque.js` are thin. All 36 pages build.
Both views day and night at 1280x800, and day on a phone, console clean. One mosque, one city list (268 boxes, 0 overlaps, 0 in Al-Baqi),
86 umbrellas (0 in Al-Baqi), marble cut at Al-Baqi's wall, one sun, environment and fog; Al-Baqi's stone has its own fill (FILL in soil.js, envMapIntensity).
Walked with real keys x 234 -> 253 and back at z 3; flown from Al-Baqi to the court. Joined map: the library's check finds nothing.
**Changed outside medina/**: `prophets-mosque/` city.js, floor.js (outline, mirror switch), sitemap.js, new osm.js (one pavilion at 54, 40 was
tagged as an 18 m block); `baqi/` soil.js, terrain.js, wall-today.js (deeper foot). Deleted: `baqi/mosque-today.js`, `baqi/city-today.js`.

**Numbers** (GPU least of 40 frames, 2560x1600, machine load 85-125, so rough):
| View | New | Live | Limit (live + 0.5) |
|---|---|---|---|
| mosque day / night | 5.21 / 5.60 ms, 639 k tris | 5.3 (brief; not measured again) | 5.8 |
| Al-Baqi day / night | 6.69 / 6.62 ms, 2.15 M tris | 4.82 / 4.41 ms, 1.40 M (same run) | 5.3 / 4.9: **over** |
Al-Baqi's night was timed before the last fill fix. Page start-up 1.5-3.0 s on the loaded machine, live 2.0 s; not judged.
Triangles in the Al-Baqi view: Al-Baqi's half 1190 k, umbrellas 192 k, eight Saudi minarets 137 k, Saudi walls 126 k, Saudi roof 114 k, inside.js 90 k,
Green Dome or neighbour (child 12) 84 k. GPU time per part was too noisy to use.

**Broken or worse than live**
- Al-Baqi's opening view is about 1.9-2.2 ms of GPU time over live: must not be published so.
- At the gate the south pier or bays leave an open gap on the right as one comes in, marble shows beside the path, and the path's round end lies on
  the marble. A visitor can stand within a step of the walker there.
- Umbrellas look brown from above by day (air.jpg); not checked whether live does too.
- tools/walk-explore.mjs cannot search across two floors (it reads one grid): use .work/medina/gate.mjs.

**Not done**: night on phones; the hitch when Al-Baqi's late parts load in the mosque view (not measured); dynamic import of either half (all is in one
bundle); thinned far graves; a crowd at the gate; walk on to the Imams' graves; clicking every map area; the map's floor marker while on level `baqi`
(it is no floor of the map); the ground of the notch south-west of Al-Baqi is bare city ground; Codex findings (no new review files were
there at 15:32); README of both places; names of the deleted files still stand in baqi/PLAN.md and may in the READMEs.

**Next step**: (1) Al-Baqi's budget: thin the graves' far level, light umbrellas, Saudi roof and dome from there, find what inside.js still draws; measure
on a quiet machine against live. (2) The gate. (3) Late-load hitch and dynamic import. (4) Map clicks, reviews, READMEs, final frames.
STOPPED
- 15:47 orchestrator: Codex reviews of both live scenes are in reviews/2026-12-22-codex.md of each place, not worked in yet; nothing published of the merge; snapshot committed locally; start with the 'Next step' above, only when the owner says so

# Step 4, round 2, part A
- 16:05 brief read; live baseline of both scenes being built from origin/main
- 16:09 quiet machine, interleaved: Al-Baqi day live 4.49, new 6.61 ms; graves 1.25, umbrellas 0.6, roof 0.35, Saudi walls 0.3, minarets 0.25
- 16:15 Al-Baqi day 4.92 against live 4.47 (interleaved, same run): 3 grave levels, light umbrellas and roof domes far off, stone without environment; umbrellas near-white from above; now walk, map, hitch
- 16:19 map: 132 built areas, 119 on foot all free, 13 in the air, 9 real clicks land exactly; walked (200,40) -> gate -> Imams' graves (281,26) and back with real keys
- 16:25 late load in the mosque view: graves were 117 ms in one frame, now slices of at most 20 ms; no frame over 40 ms beyond live's own two at the start
- 16:25 final frames of both views, day and night, desktop and phone, with gate-in, gate-back, imams and air, in .work/medina/shots/; console clean; records written; check-places clean; servers stopped; nothing committed or published

| GPU least ms, in turn with live in one run | New | Live |
|---|---|---|
| Al-Baqi day / night | 4.79 / 4.74 | 4.65 / 4.46 |
| mosque day / night | 5.77 / 5.70 | 5.79 / 5.76 |

Kept: the mosque's and Al-Baqi's cull() still reads the eye as the frame is drawn, because on the flights to and from the set view update() gets the set
view. Known and left: three meta warnings (parts in medina/ belong to one of the two places); visitors come close when one walks; all in one bundle;
page start 1.6-3.0 s headless on a loaded machine, not settled. Codex findings: Part B.
For publishing: both scenes go together, with src/scenes/medina/, and baqi/mosque-today.js and baqi/city-today.js are deleted.
PART A DONE

# Step 4, part B
- 16:29 brief read; live baseline = this tree (part A)
- 16:35 night light, slabs, mounds, soil, visitors moved, dome, visitors' night fill, marble written; shadows were there but hid behind the columns (sun 6 deg off the view axis): light turned west near noon; machine load ~190
- 16:47 correction to the line above: the shadows were mostly washed out by the marble's reflection and the sky fill, not only hidden; both are treated now
- 16:47 all six points done, except that visitors cast no real shadows (the shadow map is drawn only when the sun moves; walking figures would leave theirs
  behind, and drawing it every frame costs too much). Eight frames retaken, console clean; walked in to the Imams' graves and back to the gate, no visitor on the
  way (the script's time ran out at x 256 on the way out; nothing there changed since part A). Triangles at Al-Baqi 1.47 -> 1.28 M.

| GPU least ms, in turn with live (part A) in one run, load 56-130 | New | Live |
|---|---|---|
| Al-Baqi day / night | 4.99 / 4.95 | 5.98 (noisy; 4.79 in part A) / 4.86 |
| mosque day / night | 5.75 / 5.82 | 5.63 / 5.68 |

Changed files beside the scene's own: none shared. One walk on the loaded machine showed a 4 s pause at page start; part A saw the same under load; not settled.
Servers stopped; nothing committed or published. Codex findings done and left: both CHANGELOGs.
PART B DONE
- 16:54 orchestrator: part A live as c9b1e96, part B as 790b32a (the sun's true direction kept: the 36 degree turn was taken out). Next, when the owner says so: arcade relief, real hotel fronts and ridge, the mosque's south front relief, nearest lamp, varied visitors, phone framing of Al-Baqi, start-up on a quiet machine and dynamic import of the far half, full return walk again; then the state about 1910 with the Ottoman mosque and town

# Step 4, part C
- 16:56 brief read; live baseline = this tree (the noon light at its true direction, left so)
- 17:01 arcade relief, phone framing and the whole walk done: (200, 40) -> gate -> Imams' graves (281, 26) -> gate -> (200, 39) with real keys, every stop reached
- 17:01 final frames in .work/medina/shots/ (both views day, Al-Baqi night, Al-Baqi day and night on a phone, gate-in, gate-back, wall-near); console clean
- 17:01 GPU least ms, in turn with live in one run: Al-Baqi day 4.92 (live 4.94), night 4.84 (4.93); mosque day 5.74 (5.76). The mosque's night was not measured again.
Changed: baqi/wall-today.js, medina/baqi.js, medina/views.js, records of baqi. Servers stopped; nothing committed or published.
PART C DONE
- 17:02 orchestrator: part C checked and published. Next, when the owner says so: start-up on a quiet machine and dynamic import of the far half; real hotel fronts and ridge; the mosque's south front relief, nearest lamp, varied visitors; stone joints on Al-Baqi's wall; then the state about 1910 with the Ottoman mosque and town

# Step 4, part D
- 17:04 brief read; building the pre-merge version e4fcf48 beside live
- 17:11 opening measured in turn, before the merge (e4fcf48) / live (3bd8d22) / new, headless, machine load 200-440:

| Building the scene, ms (each round) | before the merge | live | new |
|---|---|---|---|
| mosque (2 rounds) | 255, 277 | 442, 577 | 293, 307 |
| Al-Baqi (3 rounds; new 2) | 408, 388, 405 | 857, 504, 623 | 587, 483 |

Per part in live, ms: Al-Baqi's graves 127, court visitors 87-103, facade 43-46, paths 45-47, terrain 44-45, minarets 38-44, light 21-29, interior 23-26, Green Dome 10; the rest under 7.
Time to the first pictures (script, shaders, first draws): 1.4-9.8 s, with more spread between rounds than between versions, so NO gain is claimed there: in the second
round the new mosque view took 2.4 s, live 2.5, before the merge 1.4. First frames, not the build, hold most of it. Measure on a quiet machine.
Late slices: mosque 26, longest 19 ms; Al-Baqi 2, longest 19 ms. Clicked right after opening: the Imams' graves from the mosque view, exact, on foot (281, 27); the old
hall from Al-Baqi, exact, on foot (-11.4, -57.8). Nothing pops in: what comes late is outside the view or behind the wall.
The mosque's insides, roofs and carpets were left as they are: together about 40 ms to build, and already not drawn from the south.
Not done: dynamic import of the far half (not safe in the time). The walk with keys and the GPU time were checked again afterwards (see below).
Final day frames, desktop and phone, in .work/medina/shots/; console clean. Servers stopped; nothing committed or published.
PART D DONE
- 17:13 orchestrator: part D checked again (walk with keys whole, both ways; GPU least 4.83/4.85 Al-Baqi, 5.63/5.82 mosque) and published. Next: as in the line after part C

# Step 4, part E1
- 19:03 brief read
- 19:08 profile of live: first frames wait ~600 ms for ~30 shaders one after another. Now asked for together before the first draw (medina/shaders.js); 4 rounds in turn, least/median ms, load ~90: first frames mosque 674/934 -> 330/394, Al-Baqi 569/943 -> 299/411
- 19:17 also: plan.js questions indexed (341,164 points, 0 differences, 862 -> 136 ms for 60,000), rooms inside made after the first picture, shadow and mirror shaders asked for too, shader sets equal to live's. Fresh browser each time, 5 rounds in turn, medians: mosque 1309 -> 1045 ms, Al-Baqi 1419 -> 1135 ms
- 19:32 E1 finished. ms from the start of the navigation until the first picture is drawn (local server, 1280x800 at 2x), in turn with live, least / median:

| | live | new |
|---|---|---|
| first visit (fresh browser, 5 rounds, load ~110): mosque day | 1120 / 1309 | 956 / 1045 |
| same: Al-Baqi day | 1252 / 1419 | 1092 / 1135 |
| again (warm caches, load ~50): mosque day (5) / night (3) | 1069/1805, 943/947 | 1012/1473, 967/1121 |
| same: Al-Baqi day / night | 1456/1548, 1113/1197 | 1065/1343, 844/983 |

The mosque by night with warm caches is no faster (967 against 943): there the shaders are not what it waits for. The load never went under 20, so these are ratios, not a quiet
machine's times; live measured 1.1-1.4 s here, not the brief's 2.0-2.4 (measured another way).
Where the time goes now (medians, first visit): download 0.14-0.16 s; page and scene build 0.64-0.74 s, of it our scene 0.25 (mosque) and 0.33 (Al-Baqi); first frames 0.16-0.22 s.
Same shaders as live, none extra: 37 in the first picture of the mosque, 33 at Al-Baqi (keys compared). None could be merged: the mirror needs its own because three.js leaves
the tone mapping out there.
Checked: still frames pixel by pixel against live: Al-Baqi day and night, desktop and phone 0.00 % differ, mosque day desktop 0.02 %; the mosque's other three only in motion
(0.15-0.31 %). Clicked right after opening: Imams' graves and old hall, exact, on foot. Walk with keys court -> Imams' graves -> court, whole. Console clean.
Late slices: mosque 13, longest 17 ms; Al-Baqi 5, longest 23 ms (one, a little over the 20). GPU least ms new / live: Al-Baqi 5.01/5.01, 4.97/5.01; mosque 5.82/5.78, 5.82/5.84.
Dynamic import not done: see medina/PLAN.md, load order 4.
**For the orchestrator (shared code, not touched):** (1) `src/engine.js`: the same trick would help every scene: just before the first draw, `renderer.compile()` over what is
visible (ours: medina/shaders.js; mind the shadow pass without fog, render targets, and the sky hiding its bodies only in its own update). (2) The sky's textures take ~150 ms of every
opening: moonTextures ~100 ms, also by day, cloudTexture ~45 (profile of an unminified build). The moon could wait until after the first picture by day.
Servers stopped, second build folder removed; nothing committed or published. New files: medina/shaders.js.
PART E1 DONE

# Step 4, part E2
- 19:36 brief read
- 19:45 hotels in five types at 65 footprints (medina/hotels.js, 14,300 triangles), mountains from elevation data (medina/ridge.js); day seen from the opening view and four others; next night, mosque, GPU
- 19:55 my timeouts had left six headless browsers running (some since 15:36): stopped, after checking by working folder that they were this session's; the scripts now close theirs. Orphans of other sessions are still there (not touched)
- 20:07 E2 finished
- Hotels: 65 footprints, 14,300 triangles, one mesh, about 15-30 ms to build; 268 buildings in all, 0 overlaps, 0 in Al-Baqi. Seen by day and night from both opening views, on the ground
  and from the air. Ridge: 480 x 42 points, 27 KB, 39,000 triangles; both humps where the photo has them.
- GPU least ms, in turn with live, load 60-130: Al-Baqi day 5.09 (live 5.15), night 5.01 (4.94); mosque day 5.99 (6.62, a disturbed run), night 5.88 (5.98).
- Opening, ms until the first picture, warm caches, load 60-70, least / median: Al-Baqi 1206/2469 (live 1519/1859, 7 rounds); mosque 1145/1305 (live 1155/1553, 3 rounds). The spread
  is too wide to call either faster; the least values show no loss. The first-visit comparison ran out of time and was not repeated.
- Phones: only the mosque's view was looked at; Al-Baqi's phone view was not. The walk with keys was not repeated (nothing it walks on was changed).
- Not built: the lattice mast in the west (distance unknown), the hotels' own fronts one by one, the domed low market roofs of air02. The hotel roofs behind the mosque's parapet
  are built at their height but hidden from z 82; to show them the opening view would have to stand about 40 m further back, as day02 does: the owner's choice.
- For publishing: new files medina/hotels.js, ridge.js, ridge-data.js, dem/make.py; medina/hills.js is deleted.
Servers stopped, second build folder and tiles removed; nothing committed or published.
PART E2 DONE

# Step 4, part E3
- 20:11 brief read; order: front and lamp, marble and inlay, dome, minaret light, Al-Baqi's ground, visitors
- 20:37 E3 finished with the additions of 19:01; what was done against which finding: both CHANGELOGs
- Photos corrected us: the red rings on the hexagon panels (strengthened in part B) are not there in p2-aer02; the dome's shoulder was up to 0.10 of its radius too slim; the dark ring in the panels was turned
  45 degrees wrong and half too small. Lamp poles: camera of night-commons-2007 solved to 2.3 px; that they stand 6 m outside the wall is assumed.
- GPU least ms, new / live in one run, load 60-90, live = the public site: mosque day 5.87/5.68 and 6.05/5.82, night 5.97/6.09 and 6.28/5.95; Al-Baqi day 5.11/4.99 (before the last trims), night
  5.13/4.97. Some runs of the evening were disturbed (readings of 7-9 ms on both) and are not counted.
- Map: 133 built areas, 120 on foot all free, 13 in the air; ten clicked, exact, the new one (lamp poles) too. Clicked right after opening: exact. Walk with keys, whole, both ways. Console clean in all eight frames.
- Not measured: the time to open (no second build folder this time); the scene's script grew by about 10 KB.
- For the people library (not changed): figures at 1-3 m still look plain (flat hands and faces, cloaks like shells); a cheap cast shadow for walkers would help every scene.
Final frames, both views, day and night, desktop and phone: .work/medina/shots/new-*.jpg. New files: baqi/lamp-poles.js, medina/cast.js. Servers stopped; nothing committed or published.
PART E3 DONE

# Step 5, the evidence for about 1910
- 20:40 brief read
- 20:53 found: whole-mosque plan already in refs (p2-pln01), Rif'at Pasha 1901-08, Burckhardt's town plan, Sadiq Bey 1880-81, roof photo 1908; camera of the town view solved (2.1 px): minaret heights; Imams' tomb about 20 m across by two independent photos (PLAN.md had 13.7)
- 20:58 step 5 finished: src/scenes/medina/PLAN-1910.md; NOTES, SOURCES and CHANGELOG of both places; five pictures (1.3 MB)
- For the owner to decide: (1) `complete` cannot keep today's cameras: at Al-Baqi, Uthman's tomb stands in front of nearly everything; at the mosque, the camera would be among houses. Proposed: Al-Baqi from (346, 19)
  looking 280, all five minarets, the Green Dome and the great tomb in one frame; the mosque from its old court. (2) The houses between are guesses, one by one: is that acceptable, said openly?
- Weakest points: the Friday Gate's place (+/-25 m), the great tomb's exact size (20-27 m), whether the south portico stood in 1910, no plan of the eastern quarter.
- By hand: the two library pictures (about 1907, 1916). Other refusals: PLAN-1910.md section 6.
PLAN 1910 DONE

# Step 6, building the state of about 1910
- 21:00 F1: brief read, old pictures looked at
- 21:23 F1 PAUSED on the owner's word. No commit, no publish.
- **State of the files:** `src/scenes/baqi.js` is the committed version again, so the site has only `today`; tracked files under src/ equal HEAD. The state of 1910 lies unhooked in
  `src/scenes/medina/1910/` (untracked: do not clean). Its hook is `1910/baqi-hook.js.txt`: copy it over `src/scenes/baqi.js` to switch `complete` on. `node tools/build.mjs baqi` run after this: see the line below.
- **Exists (parts 1-6, all drawn and looked at):** plan, views, materials, masonry (tools), ground, light, imams-porch, imams-tomb, tomb-small, tombs-small (11), tomb-uthman, wall-old, graves-old, world.
- **Found while building:** the close photo's camera solved (2.1 px rms): (244.5, -9.2), looking 129.7, 27.4 degrees high. With the panorama it puts the main door on the **north-west** face (bearing about 317), the
  second door south-west, the blank wall with the spout west, the turret-room on the north-east wall at (295, 20.6). The daughters' tomb falls where that photo shows it. Panorama: eye 15.3 m, pitch -1.65. Flats 17.5 m, crown 19.6 (plan said 20.0).
- **Measured:** build of the 1910 world 460-870 ms (once 1129) at machine load 50-70; opening view about 700,000 triangles, 168 draw calls; phone 535,000; close to the tomb 824,000 and 480 calls; panorama 1.04 M and 609 calls (before the last
  graves change). Pictures: `.work/medina/shots/1910-*.jpg` (day, night, both phones, photo, panorama, door, uthman, wives, air). `day`, `photo`, `panorama` and `air` are older than the last fixes.
- **Half done, not seen in a picture:** the last edits (bump masked where the texture turns, against a dashed line on turrets and domes; smaller stones in the rubble; black slab behind the small tombs' windows moved forward).
- **Not done:** GPU time; first picture under 1.5 s; proof that `today` is the same with the hook on (pixels, scripts fetched); switching state by the button (`arriving()` never run); walking; console on the final version;
  `meta` warnings (PARTS_WARN=1); records (README, NOTES with the camera and door finding, CHANGELOG, parts list, correction of the crown and door in PLAN-1910.md section 3).
- **Next step, exactly:** copy the hook over `src/scenes/baqi.js`; `OUT=dist-medina node tools/build.mjs baqi`; serve on 8226; `node .work/medina/old.mjs` for day, photo, panorama, door, wives; then `.work/f1/chk.mjs today new`, `chk.mjs new`, and
  `chk.mjs today old` with the committed baqi.js, compared pixel by pixel. That run was cut off before it gave any result. Then GPU time and the records, "F1 DONE", stop. F2 and F3 not begun.
- Build after unhooking: succeeds (exit 0). `today` was not rendered again: it is unchanged because its source equals HEAD. The parts of 1910 do show in the local part viewer (/parts/), which lists every file with `meta`.
- My server (8226) is stopped; no browser of mine is running.
F1 PAUSED
- 21:23 orchestrator: paused at the owner's word. Live: cb5c232. Go on with F1 of briefs/2026-12-22-6-build-1910.md from the next step above; the camera question for 1910 is still with the owner
- 01:08 orchestrator: resumed on the owner's word; main merged; F1 to be finished, then F2
- 01:11 orchestrator: cleaned .work (old pictures, saved pages); dist-medina stays while F1/F2 runs, delete it after publishing
- 01:20 F1 surfaces and graves rewritten after the review; F2 parts written: mosque-old, mosque-domes, minaret-north, minaret-rahma, town-wall, friday-gate, house-kinds, houses, palms
- 01:52 **F1 finished** (faults 1-6 of the review): sunken pale rubble, 15 kinds of graves in white and grey, seamless paler limewash stained at the foot, cracks and fallen render instead of folds, palm-rib
  cages (whole, gabled, collapsed), trodden earth with gravel. Written accounts read and noted (NOTES.md): Burckhardt, Burton, Rif'at Pasha; Qajar pilgrims only as quoted in one article, no diary itself.
- 01:52 **F2 finished**: mosque-old, mosque-domes, minaret-north, minaret-rahma, town-wall, friday-gate, house-kinds, houses (202 near, about 1356 far), palms. No Saudi part, lamp or hotel is in the state.
- Hook: `src/scenes/baqi.js` now has `eras`, `eraNames`, `shared: []`; the old world is built in slices (longest seen 50-110 ms, once 240 under load).
- **Measured:** GPU least of three: 1910 day 5.58, night 5.63; today day 5.09, night 5.12 ms: **0.5 ms over today's, under the 6 ms budget**. First picture 1.0-1.34 s. In the air 2.0 M triangles.
- **today unchanged:** `baqi.js` as committed against the new one: day 0 pixels; night 0.040 (AE), two runs of the old one 0.060. Scripts 1,490 bytes more in the listing that counts each file twice, one file more.
- check-era-switch: 6 of 6 ok, 0 errors. Walked from the gate towards the tomb. Consoles clean, desktop and phone. Meta of all parts valid.
- **Not done or weak:** no independent review or scores; at the tomb's door 1.67 M triangles and 669 draw calls, its GPU time not measured; the town's rows look regular from high up; palms are only just in the opening view (over the wall, right).
  Sitemap still shows today only (F3). For the label: COMPLETE YEAR: 1910, عثمانی, Ottoman
F2 DONE
- 01:53 orchestrator: F1 and F2 looked at beside the old photos, good, saved locally; an independent score runs, then F3 (briefs/2026-12-23-2-f3.md)
- 02:05 orchestrator: owner asleep; passes go on, weakest part first; permissions wait
- 02:14 F3 stage A: review and brief read; old-madain-377 solved: camera (208, -19), 10.7 m up = the town wall by the gate; tomb heights and ground measured again in the panorama
- 02:18 written: doors, gate-hall, Uthman anew, rubble, ground, palms anew, town in blocks with suburbs, lamps, dark sky, map of 1910, shaders.js gone
- 02:51 orchestrator: the owner asks what is missing or was lost; a read-only worker lists it (briefs/2026-12-23-3-missing.md). Files: nothing lost in the merge but two stand-in views it replaced
- 03:01 orchestrator: list of missing parts read (32); brief 4 (missing today) written, starts when F3A is live; told the shared-code session about one map per era
- 03:06 orchestrator: one map per era is live on main (2afc81a): hook `sitemap: (era) => ...` to 1910/sitemap.js and drop no-map.js after main is merged, before publishing 1910
- 03:23 **F3 stage A finished.** Review findings: 1 done (Isma'il out; the daughters' tomb 6 % in, as in the photo), 2 done, 3 done as far as the budget lets (denser, stony, broken walls), 4 done, 5 done, 6 land and palms done, 7 rubble and
  the merloned hall done, 8 night sky, lamps and doors done. Kept: the review's "Keep" list.
- **Measured** (GPU least of five, load 14-24, other programs on the GPU): day 5.74, night **6.18** (today's own night 5.67 in the same runs), panorama 5.81, tomb's door 5.12, today 5.13 ms. Start 1.2-1.4 s.
- **today unchanged**, both addresses, against a build of the last commit: Al-Baqi day 0 pixels, night 0.04 (two runs of the old one: 0.02); mosque day 58 (old against itself 45), night 18 (28): moving light, not the scene. Downloads 1.5 KB and one file less.
  First picture without shaders.js, six runs each, least/median: Al-Baqi 1498/2093 ms (before 1546/2668); mosque 1470/2663 (before 1423/2327), under heavy load: no slower beyond the noise.
- Switch of state: same spot and look; the eye is 3.9 m lower or higher because the ground of 1910 is measured flatter than today's estimate, so `check-era-switch` calls the four walking switches BAD (its measure includes height); flying is ok.
- Walked from the gate to the tomb's door, which stops one; no console errors.
- **Needed from the shared page (for the orchestrator):** a map per state. In a scene's default export beside `sitemap`: `sitemaps: { complete: () => import('./medina/1910/sitemap.js') }`. In `src/pages/scene.js`, make the panel by a function of the era
  (`def.sitemaps?.[era] || def.sitemap`) and, when a switch is finished (after `shown(v)` in change()), `const was = panel.state; panel.destroy(); panel = sitemapPanel(ui, map, { ...same, start: was === 'closed' ? null : was })`. The panel already has
  destroy(). Then `1910/no-map.js` and its call in world.js go. `sitemap.js` of 1910 passes check() without a warning.
- **Weak:** night is just over 6 ms on this busy machine; the lamps' places are guesses; from high up a pale band lies before the mountains; stones close up are still angular; the opening view shows only the heads of a few palms.
F3A DONE
- 03:41 orchestrator: frames looked at beside the photos, good; 1910 map hooked by era, no-map.js gone; publishing
- 03:42 orchestrator: 1910 LIVE as 7627919; stage M1 of brief 4 started

# Brief 4, stage M1: today's missing parts
- 03:43 M1: brief read; frames of the state before
- 03:50 satellite picture dated 26 Sep 2025 (0.34 m); it leans 0.49 m east a metre of height (from ten minarets); 244 umbrella hubs found by matching, pitch 23.5 m. The list's 'first column 7 m too far west' was wrong: it had not taken the lean out
- 03:52 fence: line and 50 gate points from OpenStreetMap, look and sizes from 11 photos on the maker's page; now writing
- 04:01 built and seen by day and night: umbrellas, fence, open ground, eastern site, maps; night light under the umbrellas' lanterns added; now all frames, map clicks, walk, GPU
- 04:40 checked: 15 spots before and after, console clean, day and night, both phones; map 244 areas, 147 built, library check empty, 133 places on foot all free, 14 in the air, 18 clicks exact; walked with real keys court -> gate 361 -> Imams' graves -> court, whole

| GPU least ms, 2560x1600, new / live in one run | |
|---|---|
| mosque day / night | 5.89 / 5.93; 5.96 / 6.02 (a disturbed run gave 6.24 / 6.79) |
| Al-Baqi day / night | 5.65 / 5.26 and 5.80 / 5.79; 5.10 / 5.01 |
| from the air, south | 10.73 / 11.99 |

First frames equal to the starting version on one server (5 rounds each view); fence, ground outside and eastern site are made after the first picture.
- **Changed files:** prophets-mosque/ plan, umbrellas, floor, surface, carpets, city, osm, sitemap, new fence.js; medina/ court-plan, city-plan, mosque, world, PLAN.md, new open-land.js, east-site.js; baqi/sitemap.js; records of both places. 1910/ not touched, so the names in its map
  (outside only) are still to be put right there.
- **Found, not done (measure first, then mend):** our Saudi east wall about 7 m too far east (the east court's umbrellas are drawn together by up to 5 m because of it); western sliding domes about 8 m too far east, northernmost row 5 m too far south; the south court's
  lamp rows at z 50 and 64 against about 61 and 85 in the picture; no lamp columns or visitors in the new courts. The picture's date and lean are useful for every scene that measures on it.
- Pictures: .work/m1/before and .work/m1/after. Server stopped, build folder and tiles deleted. No commit, no publish.
M1 DONE
- 04:43 orchestrator: M1 looked at before/after, good; publishing
- 04:44 orchestrator: M1b and M2 started

# Brief 4, stages M1b and M2
- 04:46 M1b: brief read; tiles and map data fetched again, state before being built
- 04:51 measured: Saudi east side 6.6 m too far out (the map traced the west side at its foot, the east side at the roof's edge in a leaning picture); domes by both sources within 1 m; lamps by the picture and day02 solved again; six more umbrellas stand folded: 250; other courts have grey frames without red
- 05:06 M1b built and seen: opening view as day02 has it, halls on the new lines, GPU least new/live: day 5.88/5.77, night 5.75/5.85, Al-Baqi day 5.26/5.24, air 6.93/7.86, 6.89/7.26, 7.88/8.55. Now M2
- 05:23 M2 built, map and walk checked; final pictures and GPU time
- 05:46 M1b and M2 finished. Map 242 areas, 155 built, library check empty, 139 places on foot all free, 16 in the air, 20 clicks exact. Walked with real keys: court -> steps -> terrace -> gate -> Imams' graves and back, whole. Console clean: both views day and night,
  both phones, 24 spots before and after (.work/m2/before, .work/m2/after); 1910 opens without an error (one frame, not otherwise checked).

| GPU least ms, 2560x1600, new / live in one run | |
|---|---|
| mosque day / night | 5.86-5.90 / 5.93; 5.75-5.95 / 5.82-5.85 (one disturbed run 6.51 / 5.81) |
| Al-Baqi day / night | 5.43-5.46 / 5.14-5.32; 5.35-5.47 / 5.22-5.28 |
| at the gate, at the Imams' graves | 4.94 / 4.03; 4.85 / 4.30 |
| from the air: south, east, west, over the entrance | 6.95 / 7.84; 6.89 / 7.26; 7.88 / 8.55; 7.84 / 7.41 |

First frames as in M1 (longest 0.53-0.55 s from this machine, live 0.39-0.46 from its own server: M1 showed that this gap is the server's, not checked again on one server).
- **For the orchestrator to decide:** the mosque's opening view moved 13 m east, to day02's line, because the lamps at their true feet would have hidden the main minaret from the old spot.
- **Not added, against the brief:** lamp columns in the new courts: the picture shows none where the ground is open.
- **Two sources disagree, left:** the Saudi west side (2 m).
- **New files:** baqi/rubble.js, entrance.js, yard.js; medina/west-masts.js. **For every scene:** OpenStreetMap outlines traced from a leaning picture are off by the lean at roof height on one side only; compare both sides with the picture's own lean.
- Next: M3. Independent review and scores of today are due. No commit, no publish.
M2 DONE
- 05:47 orchestrator: M2 looked at, good; the hexagon paving in the opening view to be softened before it goes live
- 05:48 floor fix: brief read
- 06:05 floor fix done: only prophets-mosque/floor.js (and its CHANGELOG). Seen day and night, desktop and phone, close by and from the air, beside day02, night09, p2-aer02; console clean. GPU least, 14 rounds in turn with the version before: day 5.76 / 5.69,
  night 5.75 / 5.75; air 7.08 / 7.64. Pictures in .work/m2/floor. Server stopped, builds deleted. No commit, no publish.
FLOOR DONE
- 06:05 orchestrator: floor good; M2 going live; then an independent score of today, then M3
- 06:08 orchestrator: 2422f13 checked live in 4K (mosque day and night, Al-Baqi day): no errors. In a 16:9 frame a plain white stair pavilion stands at the right edge of the mosque's opening view: first thing in M3
- 06:43 orchestrator: independent scores of today in (mosque whole 6/6, Al-Baqi whole 6/6.5); findings go to stage M3b, the visitor in a grave wall first

# Brief 4, stage M3
- 06:44 brief and the two reviews of 23 Dec read; M3 only, M3b waits
- 07:04 stair pavilions (36, open, stairs walkable), escalators (6, inside the halls: they are not towers), outline with the gate houses' recesses, doors 1-42 placed, softer marble veins: built and looked at; next red buildings, mosques, streets, trees
- 07:25 red buildings, four small mosques, streets from the open map, trees built; walked: stairs down, escalators up to the roof, new doors, plaza; next map, timing, records
- 08:59 checked: walked, 232 map places jumped to, both opening views day/night/phone/16:9, 1910 opens, console clean. GPU: opening views +0.3 ms, from the air +1.4 to 2.1 ms (8.2-9.5, over 8). Records in both places. Not committed, not published; M3b not begun
- 08:59 frames in .work/m3/before and .work/m3/after (same names)
M3 DONE
- 08:59 orchestrator: M3 looked at, good, a clear gain over what is live; goes live with M3b points 1-2; GPU from the air to be brought back under 8 ms (point 6)

# Brief 4, stage M3b, points 1 and 2 only
- 09:00 begun; today's crowds come from baqi/life.js; the 1910 state places no people
- 09:43 point 1: 57 figures, none wrong in 65 minutes (before: 38 of 63); list in NOTES "Visitors"; 1910 has none. Found on the way: rubble walls did not stop a walker; mended
- 09:43 point 2: ramp even, ceilings and cornices closed, no column within 5 m behind a door, (-5, 140) clear. Points 3-5 not begun. Not committed. Frames in .work/m3b/before and after
M3B-A DONE
- 09:44 orchestrator: M3 and M3b-A looked at, good, going live; next M3b points 6, 7, 3, 4, 5
- 09:50 orchestrator: 977edec checked live (mosque day, Al-Baqi day and night): no errors; start-up 3.1-4.2 s from the site on a loaded machine, to be looked at with point 6

# Brief 4, stage M3b, points 6, 7, 3, 4, 5
- 09:52 begun with 6 (speed)
- 10:19 orchestrator: shared sky being mended elsewhere; new shrine materials on main for the next pass (old hall inside first)
- 10:37 point 6 done: light forms from 40 m up, details by distance; in one run with 2422f13: opening view 5.9 (5.8), air 6.7 (6.8) and 7.3 (7.5) ms; next 7
- 10:41 point 7: courts' visitors walk planned ways (medina/strollers.js); next 3 (measuring)
- 10:44 point 3 measured: two old minarets, both domes and the east end stand 2.5-3.3 m too far east (satellite with its own lean, air04, day02); the south front has 21 arches (three photos), 86.5 m, not 25 bays and 95 m; now the plan
- 10:46 point 3: two sources agree (NOTES to follow); moving the old block 2.9 m west, 1.4 m north, 21 arches, slanted east wall
- 10:50 point 4 taken together with 3: Bab as-Salam's gate house, the west wall, the Saudi gates' loggias after p2-sal01, gate01, gate02, air03
- 10:58 found: the picture leans 0.60, not 0.49 (own balconies of two 104 m minarets); the eight Saudi minarets stand 5-6 m too far east (satellite, air04): moved; next 5 (Al-Baqi's wall by night)
- 11:08 point 5 done; checks of everything
- 12:00 all points done: 6 (5.87 against 5.80 ms, air 6.63 and 7.27 against 6.79 and 7.46; first picture about 0.1 s behind 2422f13), 7, 3 (moved, three sources), 4, 5. Open: the picture's lean was wrong since M1b (0.49 instead of 0.60): sliding domes, outer walls and red buildings may stand up to 1.7 m too far east. Nothing committed. Frames in .work/m3b/before and after
M3B DONE
- 12:05 orchestrator: M3b looked at beside day02, p2-sal01, gate01/02: a clear gain (21 arches, Bab as-Salam, west wall, gates' loggias); going live. For the next pass: the plain stone wall now at the end of the hall's aisle where tiles stood; the lean 0.60 for sliding domes, outer walls, red buildings

- 12:20 orchestrator: 2d83276 published and checked live (mosque day, Al-Baqi day and night): no errors, start-up 2.3-2.8 s, GPU least 6.1 / 5.6 / 6.0 ms at load 20. Brief 6 (old hall inside) written; its worker is not started yet
- 12:40 orchestrator: starting a worker on the main account waits for the owner (told so by the coordinator). Done here meanwhile: crowds walk clean in both scenes; domes, outer walls, umbrellas, red buildings measured on three sources and moved; going live as number 17
- 12:55 orchestrator: 171d259 checked live (mosque day, Al-Baqi day and night): no errors; server stopped, own leftovers deleted. Next: brief 6 stage A (waits for the owner: worker account); independent scores of today and 1910 likewise

# Brief 6, stage A (old hall inside)
- 12:20 orchestrator: 2d83276 published; brief 6 written; a fresh worker begins stage A
- 13:14 begun; photos seen; next: frames of the state before
- 13:25 orchestrator: main account may be used up to 95 % of its week (relayed by the coordinator); from about 92 % nothing long is started, at 95 % stop with the state logged; no more workers on claude-work
- 13:28 orchestrator: correction relayed by the coordinator: claude-work may be used to 100 % of its week, new workers there first, then main up to 95 %; the running worker stays where it is
13:36 M4A columns, capitals, vaults, qibla wall, screen, mihrabs, minbar, lamps, carpet and worshippers built for the first time and seen by day; next: compare part by part with the photos
13:50 M4A gloss, gilding, silver, mihrab face, books, south-east corner put right after looking beside the photos; next: north rooms, night, phone, timings (load on the machine is 48 now, wait)
13:54 M4A the rooms north and west of the chamber vaulted, half columns out of the gates; next: night, phone, both opening views, timings
- 14:35 orchestrator: owner's new rule (23 Dec, on origin/main): religious texts exactly as the originals. For the old hall now: leave every text band, board and roundel as its own plain surface with its true place and size, so that lettering can be laid on it later. Brief 7 gathers the texts
14:30 M4A hall walked, worshippers tested, both openings and the 1910 state compared (unchanged), NOTES README SOURCES sitemap written; next: map jumps, timings when the machine is calm, CHANGELOG
15:43 M4A speed: pierced work split off, mirror and roof domes off inside the hall; walk, crowd and map checked again; waiting for a calm GPU measurement
16:10 M4A DONE (not committed, not published; open: hall under 6 ms not shown, machine too busy: load 180; independent review due)
16:24 M4A all lettering taken out, every text band, board and roundel a plain ground of true size (owner's rule, note of 14:35); table for brief 7 in NOTES#old-hall-texts. M4A DONE

# Brief 7 (texts of the mosque and Al-Baqi)
- 16:25 begun: brief, rule, NOTES read; first the photos we have, then the search
- 16:46 orchestrator: M4A looked at beside the photos, far forms and mirror mended (hall now faster than live), scrolls that looked like writing taken off the gates; publishing as number 18
