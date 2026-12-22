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
