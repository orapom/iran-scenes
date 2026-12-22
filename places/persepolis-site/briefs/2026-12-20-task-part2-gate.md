<!-- Brief from the work folder (persepolis-site/TASK-part2-gate.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis site, part 2: the Gate of All Nations

Read TASK.md (the whole-site rules), brief-common.md, src/scenes/persepolis-site/PLAN.md (its gate notes and numbers)
and the part 1 log (PROGRESS.log) first. All their rules apply.

## Working beside another worker (important)
Another worker is refining part 1 at the same time in the same files tree. To keep out of each other's way:
- You write ONLY src/scenes/persepolis-site/gate.js (already hooked into the scene as `gate(M)`, returning a group in
  terrace coordinates; M = the scene's stone materials { wall, top, step }) and NEW files you create named
  src/scenes/persepolis-site/gate-*.js (and gate-*/ folders, sculta sources included). Do not edit any other file.
  You may import from frame.js, stone.js, geo.js and the others, read-only; if you need a changed helper, copy it into
  a gate-*.js file.
- Your port: 8295; your build folder: OUT=dist-persepolis-gate (BUILD_EXTRA=persepolis-site). Your log:
  work/persepolis-site/PROGRESS-gate.log (real `date +%H:%M` on every line, written as you go). Your
  shots: shots/gate-*.jpg only.
- The other worker may change the scene's default view, people and mountain while you work; that is expected.

## What to build
The gate as it stands today, true to size and position (PLAN.md: room 24.75 m square inside, west face about 13 m east
of the niche back wall, on the axis of the top landing), from every side (it can be walked round and through):
- The west doorway with its two colossal bulls carved from the jambs, and the east doorway with the two winged
  human-headed bulls: their real height, mass, pose and carving (muscle, the rows of curls, the feathers of the wings,
  the hoof, the crown on the man-bulls, the damage: the defaced heads, broken legs and edges) as the photos show. This
  is the centre of the part: spend most of the effort here, at full detail near, simpler far. sculta and node
  generators may help for the block forms; the carving must still read as carving.
- The jambs' plain upper blocks and the trilingual inscription panels above the bulls as rows of cuneiform signs
  (unreadable signs are fine; do not invent text in a readable script). The carved 19th-century graffiti on the jambs:
  leave them out or show only as unreadable scratches; no names.
- The four columns: model the ones standing today (how many, which, their height about 16.5 m, the fluting, the bases,
  the capitals as they survive) and the fallen or missing ones as their bases on the floor, as the photos show; the
  modern posts or fences around if seen.
- The south doorway toward the court, the stone floor, the footings where the mud-brick walls stood, the bench along
  the walls if it survives, the forecourt between the stair and the gate, and the start of the avenue east.
- Day and night (the gate is floodlit at night: lv-night-10250 and others show it).
Gather at least 15 references of the gate itself (all four sides, the bulls close up, the man-bulls close up, the
columns, from the top landing, night). Log the source kinds as before.

## Passes and check
The four passes and the nine-crop check of brief-common, with ?fly=1 from: the top landing looking east, between the
west bulls, inside the room, between the east man-bulls looking west, the south side, and the plaza default view
(where the gate must sit on the skyline as in photo lv-1). Table of at least 12 measured items, plan or photo vs model.
Keep the gate's own cost under about 1.5 ms of frame at 2560x1600. Shots: gate-*.jpg, and shots/gate-cmp-*.jpg
side by side with the best photo from the same spot (at least: the west bulls from the landing, the east man-bulls,
the plaza view). Final line DONE. Do NOT commit; stop your server.
