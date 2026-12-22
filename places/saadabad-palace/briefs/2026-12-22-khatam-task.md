# saadabad-palace, pass 9b: the Green Palace's khatam room (22 Dec 2026, 16:06 to 17:00)

One worker, at most 2 helpers for independent files. HARD STOP: last publish started by 16:50, everything of yours stopped by 16:58
(`date +%H:%M`). Nobody can answer questions: decide from the evidence and log it.
Read: CLAUDE.md, docs/GUIDE.md (what you need), in places/saadabad-palace/: briefs/ORCHESTRATOR.md, PARTS.md (green-palace), NOTES.md
(Green Palace), the end of briefs/PROGRESS.md, briefs/2026-12-22-tool-guidance.md; src/scenes/saadabad-palace/green-palace/ and its
rooms/ (mirror hall and reception room are the pattern for structure, doors, lamps, furniture, map flags and explore collision).

1. KHATAM ROOM (rooms/khatam-room.js; split files past ~400 lines): walls, ceiling and furniture in khatam inlay. Open every reference
   photo of it first, search for more if a side is not covered (record each saved image in SOURCES.md at once). Solve the cameras as
   p8/recep.py and hall4.py do; place it by its real door and windows. Inlay: small true patterns (stars, hexagons, triangles in
   wood, bone and brass) readable from close up, not a blurred tile; MaterialCraft or code, whichever stands nearer to the photos.
   What no photo shows is left plain or closed, and PARTS.md says so. Render the photos' angles, put them side by side, fix, repeat.
   Check: day, night, phone, keys in and out, collision, map jump, console, frame time inside and at the opening view beside live.
   Publish when it is right. If it is not ready by 16:50: keep it switched off in the scene and unpublished, and log where to go on.
2. CODEX REVIEW: an outside review is being made meanwhile and lands in places/saadabad-palace/reviews/2026-12-22-codex.md (look for it
   when the room is done). Check each finding against the photos; fix those that are right and small; log the others for the next pass.
3. Only if it is before 16:35 then: the two marble lions (ORCHESTRATOR.md 12:46, point 2). Otherwise leave them.

With each publish update sitemap.js, PARTS.md, NOTES.md, SOURCES.md, README.md, CHANGELOG.md. In the CHANGELOG correct the claim that Codex is
not installed: it is, only not on PATH (`tools/work/codex-review.sh` finds it); say "Codex: reviewed" once the review file exists.
Publish with: `SRC=<your worktree> zsh ~/p/iran-scenes/tools/work/publish-part.sh saadabad-palace "Saadabad Palace: <what this part added>"`
(or without SRC from this clone). Test against the newest origin/main (new: while exploring, update() gets the visitor's camera, 934e6fc)
in a temporary worktree under .work/saadabad-palace/, removed at the end.

Limits: edit only src/scenes/saadabad-palace.js, src/scenes/saadabad-palace/, places/saadabad-palace/. Shared code is not yours. Never git
pull, merge, reset, checkout, stash or clean in this clone. No names of people or companies, no photos in the repo, no invented
inscriptions. Port 8245, build folder dist-saadabad-palace, renders in .work/saadabad-palace/p9b/. Stop only the servers and browsers you started,
by their own process ids.
Log each step in briefs/PROGRESS.md with the real time under "# Pass 9b (khatam room)". Last line there: `PASS 9b DONE`.
Final message: what was built and published (hashes), frame times, what still differs from the photos, what is left.
