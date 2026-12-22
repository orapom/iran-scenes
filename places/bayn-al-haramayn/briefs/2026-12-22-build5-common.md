# Build round 5: the first version that may go live (four builders at once, one worktree)

Your stop time is in your prompt; after it the orchestrator checks and publishes. Aim: a real, correct first version. The opening view (eye level on the plaza towards the
Imam Husayn shrine, photo p02, true sun, 08:30) comes first; a visitor can then walk or fly anywhere, so nothing outside may look broken.
You are in the worktree root, now on the newest main. References: `places/bayn-al-haramayn/refs/` (link), facts in `NOTES.md` and `plans/`. Rules as before: no names, no invented
inscriptions, no photo or texture from one, one thing per file with `meta` and `build`, no commit, push or publish, no agents. Modest, respectful, true.
Files: edit ONLY your own. `src/scenes/bayn-al-haramayn.js` belongs to PEOPLE; others hand over imports by a line in
`../build/handover5.md` (what to import, what to call), PEOPLE puts it in within minutes. Never revert another's work; if a half-saved file breaks your build, wait 20 s and retry.
Every few minutes look with `node tools/work/shot.mjs` beside the photo. An outside review of the start of this round appears about 16:15 in
`places/bayn-al-haramayn/reviews/`: act on what concerns your files. One shot at a time: the machine is shared.
- FRONT: port 8262, OUT=dist-bayn-a: facade.js and everything of the two shrines (tiles, dome, minaret, roof, shrine-shell, shapes, husayn-front parts, plan.js, plan-data.js).
- PLAZA: port 8263, OUT=dist-bayn-b: plaza-plan.js, ground, mats, ornament, palm, lamp, rib, canopy, rows and the other plaza parts.
- PEOPLE: port 8264, OUT=dist-bayn-c: people.js, birds.js (new), the scene file, explore settings.
- CITY: port 8265, OUT=dist-bayn-d: massing.js and new city files, sitemap.js.
Log: `../build/PROGRESS5-<front|plaza|people|city>.md`, last line DONE; before it: what works, what is assumed, what is not checked. A stop at any moment must leave a working build.
