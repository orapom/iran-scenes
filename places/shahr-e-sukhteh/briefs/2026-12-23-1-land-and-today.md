# Task 1: the frame, the land, the plans, and the era `today`

You are the builder of a new scene, `shahr-e-sukhteh`. Work ONLY in this worktree (`pwd` shows it) and in its parent `.work/shahr-e-sukhteh/`.
Never touch the main clone, never commit, push, stash, pull. Read first: CLAUDE.md, docs/GUIDE.md, docs/METHODS.md, src/scenes/README.md,
tools/work/brief-common.md, src/lib/sitemap/README.md; then places/shahr-e-sukhteh/NOTES.md and SOURCES.md. Look at how `kazerun-bazaar.js`
and `bishapur.js` build two eras in steps.

Material already gathered (W = the parent folder):
- W/fig/: figures. e-000 topographic map; e-002 excavated squares (red graves, green houses, 10 m squares); e-005 where the main buildings
  lie; e-009 aerial of Building 1's whole complex; e-010 aerial of Area 26; e-013 aerial and e-014 plan (scale) of Building 20; e-017 cemetery;
  e-019 to e-022 graves; s-002 House of the Pit; s-003 House of the Stairs; s-004 House of the Foundations; s-005 XH-XC (right half);
  s-006 Burnt Building; s-007 map. Which house plan is which: check it against the captions on page W/pg/f-28.jpg.
- W/pg/: rendered pages (jra-18/19: plans of Buildings 1 and 20). W/web/: the papers. Text layers have wrong digits: read numbers on page images.
- W/sat18.png (4096x3840; tile origin x 175720, y 107645, zoom 18, 0.514 m a pixel) and sat16.png (tile origin 43927, 26908): true positions.
- W/osm.xml. Photos: places/shahr-e-sukhteh/refs/ (more arrive slowly by themselves; do not download from Commons).
- Elevation: copy the way of src/scenes/shapur-cave/gen/make-dem.py (Terrarium z14); name the
  dataset in SOURCES.md. It is coarse: correct the mound with the contours of e-000 / s-007 and the satellite, and say so in NOTES.md.
- If a site answers with a bot check, a login or 403, leave it alone and use another source. The owner may put more reports in W/pdf/: look there
  at the start of each part.

## Build
1. `places/shahr-e-sukhteh/PLAN.md`: frame (x east, z south, metres, true north; origin at the site's centre 30.5953, 61.3264), sizes with
   grades, parts list, viewpoint. `src/scenes/shahr-e-sukhteh/plan/`: one data file per building: wall lines with thickness, doors, stairs, hearths,
   floor heights, at its true place and turn. **Both eras are built from these same files**: today = the same walls cut down to their real stumps,
   complete = raised and roofed. Trace carefully from the scaled plans; check each by laying it over the satellite image (save the overlays in W/check/).
   Order: House of the Stairs + Foundations + Pit + XH-XC (eastern residential area), Burnt Building, Building 1 complex, Building 20, Area 26, cemetery.
2. The land: the whole mound and the plain to the horizon, road, paths, gullies, wind-cut ridges (yardangs), salt crust, gravel and countless
   sherds near the feet, sparse tamarisk and saltbush, power line. Colours from the 2016 photos.
3. Era `today`: rounded stumps under straw-and-mud protective plaster (kahgel), cracked mud in the low rooms, baulks between trenches, the great
   stair, the cemetery with its little mud lids over the graves and its fence, site signs without invented text, the museum as a plain far building.
4. `src/scenes/shahr-e-sukhteh.js`: `eras: ['today','complete']`, `*build` in steps, `shared`, `explore` over all of it, real sun and shadows that
   follow the visitor. For now `complete` may show the same land with the raised walls only; the next task builds it.
5. The viewpoint is the classic photo of the site (c2016-04, c2016-02 or c2016-11: solve which building it is): choose the one that will also show the
   living city best in `complete`, at eye level.
6. Add the entry in src/places.js and the loader in src/view.js of this worktree: province sistan-baluchestan as its neighbours write it, kinds historic,
   age from -3550, completeYear -2499, era names fa/en, ref 'Shahr-e_Sukhteh'.

Every thing in its own file with `meta` and `build(ctx)`; files under about 400 lines. No personal or company names in any file (photo authors only in the
licence column). Frame budget 6 ms, start-up 1.5 s per era. Commands: `OUT=dist-shahr-e-sukhteh BUILD_EXTRA=shahr-e-sukhteh node tools/build.mjs
shahr-e-sukhteh`; serve on port 8430 with tools/serve.mjs; tools/work/shot.mjs for pictures. If node_modules is missing, link the main clone's. The machine
is busy: one browser at a time, `nice -n 15` for long jobs, nothing that needs over 2 GB of disk.

Look at your own pictures beside the photos after every part, day and night, desktop and phone, also from 2-5 m in explore mode, and mend the worst thing
before going on. Log each step in places/shahr-e-sukhteh/briefs/PROGRESS.md with the real time (`date +%H:%M`): what, measured, still wrong. Keep the
README's parts table, NOTES.md and SOURCES.md up to date. Stop your server and browsers at the end. Last log line: DONE, or BLOCKED and why.
