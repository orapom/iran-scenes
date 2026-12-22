# Build log: PROGRESS-parts.log (last written 2026-12-20)

Copied as it was from the work folder; each line starts with the clock time the worker logged.

```text
15:18 start: reading task and code
15:19 read README, explore.js, fly.js, engine camera/zoom, the scene and its part modules; saved the original scene file for the before/after check
15:23 wrote src/parts.js (contract helpers, stage with neutral ground + even light + orbit, list panel and viewer bar), persepolis-site/parts.js (9 parts: stair, front, ground, trees, furniture, town, gate, people, lamps; existing modules wrapped), scene builds from the registry; places from measured bounding boxes
15:27 default view before/after, both built from the same files in a scratch copy (another worker is editing the gate): new vs old day mean |d| 0.40, >8 levels 0.48 % of pixels; night 0.49, 0.82 %. The old build against itself (two shots) gives night 0.30, 0.39 %, the same pattern (stars, wind in the trees, gravel sparkle): the default view is unchanged within run-to-run noise. Explore button still there (explore returned as before).
15:27 first ?part=gate: framed the sphere round the box too loosely (whole terrace in frame); fit now on the box (tan, 0.82)
15:28 costs (solo, framed, shown minus hidden, median of 3x40 frames, dpr 2): stair 1.0, front 1.4, ground 7.4 (3 km of land and mountain seen from above), trees 1.0, furniture 0.0, town 0.0, gate 0.7, people 0.0, lamps 0.2 ms; whole scene at its default view 6.4 ms; written into the metas
15:32 viewer: framing now fits the frame box's 8 projected corners (binary search); gate gets meta.frame (the room, not the avenue east). Each part alone, day and night: shots/parts-<id>-d.jpg / -n.jpg for stair front ground trees furniture town gate people lamps (+ parts-gate-solo-d.jpg, sheets parts-sheet-d/n.jpg); floodlights work at night in the viewer
15:32 list: ?parts=1 panel (Persian name first, Persian line, English line, cost fa + en, needs, link ?part=<id>): shots/parts-list.jpg, parts-list-phone.jpg (375x812, panel at the bottom, 58vh). Viewer bar with links (all parts / with or without needs / whole scene): parts-gate-page.jpg (night), parts-gate-phone.jpg (bar moved to the top on phones; it covered the label at the bottom)
15:32 input checked headless: drag turns (yaw -2.10 -> -3.06), wheel nearer (77.9 -> 44.4 m), Shift-drag moves the centre, double-click frames again; ?part=gate,stair builds stair, front, gate and frames both; ?part=people&solo=1 people only; ?part=nope shows the whole scene with the list and a console warning; theme button switches in the viewer; no explore button in the viewer, explore kept in the full scene
15:32 build and frame, day, 1280x800 dpr 2 (2 runs): ?part=gate build 194/204 ms, start-up 499/492 ms, frame 5.6/5.8 ms; ?part=gate&solo=1 build 135/140, start-up 416/444, frame 4.2/4.3; whole scene build 708/743, start-up 988/1073, frame 5.7/5.8 (the gate's viewer frame is close to the whole scene's because it shows the whole terrace top from above)
15:32 console clean on every page checked (only the favicon 404). Files: new src/parts.js, new src/scenes/persepolis-site/parts.js, edits in src/scenes/persepolis-site.js, "Parts" section in src/scenes/README.md. No change to view.js, pages, places.js, tools or the gate files. Not committed. Servers on 8300-8302 stopped. Test helpers here: cost-parts.mjs, pageshot.mjs, interact-parts.mjs
DONE
```
