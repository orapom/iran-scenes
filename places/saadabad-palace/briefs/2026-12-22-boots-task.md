# saadabad-palace, pass 9c: the bronze boots (22 Dec 2026, 16:57 to 17:18)

One job, one worker, no helpers. HARD STOP: publish started by 17:12, everything of yours stopped by 17:18 (`date +%H:%M`).
Read: CLAUDE.md, briefs/ORCHESTRATOR.md (16:52, point 1), the end of briefs/PROGRESS.md, the boots' files in src/scenes/saadabad-palace/ and
their rows in PARTS.md and NOTES.md, briefs/2026-12-22-tool-guidance.md.

Problem: the legs are rubbery bulges. Open every photo in refs/boots-statue first. They show trouser cloth in vertical and slanting folds,
cut off ragged at the top; a flat cuff line at the boot's top; nearly straight leather shafts with fine creases at the ankle; shoes with
a thin sole and heel, toes worn golden; the statue on a patch of broken ground.
1. Re-sculpt with the existing generator or Blender headless (script kept as `generator` in meta), baked normals/AO, same true size and
   place, no more triangles than the budget in meta allows. Keep collision and the map entry.
2. Compare at the angles of two or three photos, then the opening view, day and night, phone, console, frame time beside live.
3. Publish only if clearly nearer to the photos than live, with PARTS.md, NOTES.md, CHANGELOG.md ("Codex: reviewed", reviews/2026-12-22-codex.md):
   `SRC=<your worktree> zsh ~/p/iran-scenes/tools/work/publish-part.sh saadabad-palace "Saadabad Palace: the bronze boots' cloth folds, cuffs and soles"`
   (or without SRC from this clone). Otherwise restore the files from your copies, keep the attempt in .work/saadabad-palace/p9c/, log where to go on.

Limits: first copy each file you will change to .work/saadabad-palace/p9c/before/. Edit only src/scenes/saadabad-palace.js, src/scenes/saadabad-palace/,
places/saadabad-palace/. Shared code is not yours. Never git pull, merge, reset, checkout, stash or clean in this clone. No names of
people or companies, no photos in the repo. Port 8245, build folder dist-saadabad-palace, any temporary worktree under
.work/saadabad-palace/ and removed at the end. Stop only the servers, browsers and Blender runs you started, by their own process ids.
Log in briefs/PROGRESS.md with the real time under "# Pass 9c (boots)". Last line there: `PASS 9c DONE`.
Final message: what changed, the published hash or why not, frame times, what still differs.
