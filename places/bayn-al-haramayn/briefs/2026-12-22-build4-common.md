# Build round 4, for two builders at once in one worktree (`.work/bayn-al-haramayn/wt`)

The owner chose the opening view: eye level on the plaza, looking to the Imam Husayn shrine. Everything serves that one frame first; the target is that
it stands beside a photograph. Read the end of `places/bayn-al-haramayn/briefs/2026-12-22-base-progress.md`, then the parts of
`places/bayn-al-haramayn/NOTES.md` and `plans/` for your area, then OPEN the photos named (paths under the main checkout ~/p/iran-scenes).
Rules as before: no names, no invented inscriptions (plain or purely ornamental bands), no people yet, no photo or texture from one, one thing per
file with `meta`, no commit, push or publish, no agents, only the files you own. The other builder works beside you: keep the scene building at
every step, wait and retry if their half-saved file breaks your build, never revert their work.

- Builder FRONT: port 8262, OUT=dist-bayn-a. Owns facade.js, tiles.js, dome.js, minaret.js, roof.js, shrine-shell.js, shapes.js, plan.js,
  plan-data.js, make-plan.mjs, bayn-al-haramayn.js (camera and assembly) and new files for its parts.
- Builder PLAZA: port 8263, OUT=dist-bayn-b. Owns ground.js, mats.js, ornament.js, palm.js, lamp.js, rib.js, canopy.js, rows.js, massing.js and new
  files. First step: move ROWS, ORNAMENT, PAVING, CANOPY out of plan.js into a new `plaza-plan.js` (the one edit you make in plan.js, at once). Export a
  `build()` from any new part and tell FRONT by a line in `build/handover.md`; you may add its one import and call to bayn-al-haramayn.js yourself.

Look every few minutes: `node tools/work/shot.mjs` day and night, and compare side by side with the photos at the same crop. Log to
`.work/bayn-al-haramayn/build/PROGRESS-<front|plaza>.md`. At your stop time: a working build, last shots, the 5 biggest differences left,
server stopped, last line DONE.
