# Step 2: the ground of `today` (hard stop 14:02)

The owner gave until 14:06. Write code at once from src/scenes/baqi/PLAN.md; no more research. A working scene must exist
at 13:55, then improve it until 13:59. Log in places/baqi/briefs/PROGRESS.md. DONE by 14:02 at the latest, servers
stopped. Do not commit or publish. No helpers in parallel; the machine is loaded.

Build, one thing per file with `meta` and `build(ctx)`, in src/scenes/baqi/:
1. `plan.js`: outline, paths, enclosures, heights function, cameras (PLAN 1, 2, 4).
2. `terrain.js` + `soil.js`: ground of the whole cemetery, levels from PLAN 2.5, tan to reddish soil, no visible tiling.
3. `paths.js`: block paving and pale kerbs from the centre lines.
4. `wall-today.js`: the arcade, instanced: three grilles, then one pointed arch, 4.3 m bay, plinth, about 5 m high;
   leave the west gate open.
5. `graves-today.js`: instanced earth mounds with one or two dark stones, scattered in the west, rows in the east,
   lighter far away; none on paths or in enclosures.
6. `imams-enclosure.js`: the octagon's rubble wall, open to the west; the shared bed with four stones, al-Abbas's bed.
7. `mosque-today.js`: light silhouettes from the coordinates in prophets-mosque/plan.js (minarets, Green Dome, outline).
8. `src/scenes/baqi.js`: assembles; label as in places.js; `eras` left out for now (only one state exists), `explore`
   with bounds, ground and solids; night: floodlit minarets, lamps on the arcade, dark graves.
9. `sitemap.js` if time allows: from plan.js, `built` flags honest.

Test the opening camera of PLAN 4, and a second from the west side, and pick the one that reads best today.
Build: `OUT=dist-baqi BUILD_EXTRA=baqi node tools/build.mjs baqi` (if the loader is missing in src/view.js of this
worktree, add it there; it is not published from here). Serve on 8224. Shots with tools/work/shot.mjs: day, night, both
with --mobile, into .work/baqi/shots/. Open them beside today-commons-2019 and today-wikishia-cemetery.
Final message: what stands, frame ms, start-up, console errors, what is missing, and the worst three differences.
