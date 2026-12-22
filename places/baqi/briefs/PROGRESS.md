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
