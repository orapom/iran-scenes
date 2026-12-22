# saadabad-palace: short job, the Green Palace's night light (22 Dec 2026, 15:30 to 15:50)

One job only, one worker, no helpers. HARD STOP: published or put aside by 15:48 (`date +%H:%M`), everything of yours stopped by 15:50.
Read: CLAUDE.md, places/saadabad-palace/briefs/ORCHESTRATOR.md (section 12:46, point 1), the end of briefs/PROGRESS.md,
src/scenes/saadabad-palace/green-palace/ (index.js, stone.js, terrace.js) and how the scene lights the White Palace at night.

Problem: outside at night the Green Palace's walls are nearly black with a flat olive tint; the stone cannot be read.
1. Look for a night photo of it in refs/night and refs/green-palace (5 minutes at most, a quick web search included; record any
   saved image in SOURCES.md at once). Light it as the photo shows. Without one: moonlight plus moderate lamplight falling off from
   the terrace lamps, neutral stone colours, and say in NOTES.md that no night photo was found.
2. Compare before/after at night from the same two or three views (front, terrace, oblique), then by day (must be unchanged), the
   opening view at night, a phone size, the console, and the frame time beside the live version. No extra frame cost to speak of.
3. If it is checked and clearly better than live by 15:43: update NOTES.md, CHANGELOG.md ("Codex: unavailable" if it is), then publish:
   `zsh tools/work/publish-part.sh saadabad-palace "Saadabad Palace: the Green Palace's stone readable at night"`.
   Otherwise restore your changed files from the copies you made at the start, keep the attempt under .work/saadabad-palace/p9/, and log where to go on.

Limits: before editing, copy each file you will change to .work/saadabad-palace/p9/before/. Edit only src/scenes/saadabad-palace.js,
src/scenes/saadabad-palace/, places/saadabad-palace/. Shared code is not yours. Never git pull, merge, reset, checkout, stash or clean in
this clone. No names of people or companies, no photos in the repo. Port 8245, build folder dist-saadabad-palace. Stop only the
server and browsers you started, by their own process ids.
Log each step in briefs/PROGRESS.md with the real time under "# Pass 9a (night light)". Last line there: `PASS 9a DONE`.
Final message: what changed, the published hash or why not, frame times.
