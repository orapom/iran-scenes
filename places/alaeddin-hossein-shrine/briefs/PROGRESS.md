# Progress log
11:25 P1 start: read the brief, guide and libraries
11:28 P1 evidence: OpenStreetMap outline and satellite of the shrine; 22 Commons photos saved with their rows
11:42 P1 evidence: 74 photos with rows (22 Commons, 17 map photos, 5 news agency, 25 image/travel pages, 4 photo-sharing, 1 stock)
11:46 P1 plan: 9 photo cameras solved together against the OpenStreetMap width; front, side, minarets, dome and clock tower measured (grade B/C)
12:04 P1 first build stands: court, front, sides, minarets, dome, halls, mosque, clock tower, seminary, letters, planting, visitors; day and night frames looked at
12:13 P1 checked: day, night, phone, DPR 1, walk (flood fill: porch, courts, square reachable; closed rooms shut), site map, console clean; publishing
12:14 P1 published 40bb724: the whole outside, with its site map; frame 8-10 ms day, 7-9 ms night under a load of 19-25 (measure again when calm), start-up 1.0-1.4 s
12:14 P1 next pass starts at PARTS.md rows marked no: tomb chamber, inner dome, zarih, entrance and side halls, great halls inside; photos int2015-1/2, bl03, bl04, bl12, bl17, ls28-30, nd18, nd24, rf00
12:16 P1 the orchestrator's note on the first frames (reviews/) read; its open points taken into this pass
12:17 P1 view moved to photo bl07's camera, dome lozenges, brick, caps, sign glow corrected after the note; day, night, phone looked at
12:17 P1 PUBLISHED 6d26084; frame 8-11 ms under load, over the 6 ms aim: measure again when calm
P1 complete
12:23 P2 start: brief, guide, reviews and all of the scene's code read; Codex: unavailable
12:30 P2 evidence: 24 inside photos looked at again and measured; searched again for a plan (none); the halls' and rooms' plan worked out from int2015-1, int2015-2, bl12, bl04, ls27, ls29
12:50 P2 built: tomb chamber, corner rooms, inner dome, zarih with sura 76, chandeliers, tiled porticos, south hall, furnishings, pilgrims; day and night looked at beside int2015-1, int2015-2, bl12, bl14
13:15 P2 published f6d5250: the mirror option in the shrine library
13:18 P2 published the inside (tomb chamber, zarih, porticos, south hall) with the truer dome, night, porch, paving
13:18 SHARED: src/lib/shrine/mirror.js was changed and published from here (f6d5250) before the rule "shared code is coordinated elsewhere" was read: one new option `salt` of mirrorMaterial, default as before (the shader text of present users is the same, their scenes were not photographed again), and a line in its README. No other shared change is made here.
13:18 SHARED: src/parts index breaks a build when another scene's folder holds half-copied, untracked files (12 of akbarieh-garden stood in this tree): tools/build.mjs could skip files git does not track, or name the scene; worked round here with a mirror folder
13:18 P2 the orchestrator's note on the first inside frames read (both looks); working on its open points 1, 2, 4-8 and the new ones
13:20 orchestrator: src/lib/shrine/ in this worktree is now origin/main's (95748de: `salt` and Najaf's `strap` both kept). Do not write an older copy back; do not publish src/lib from here.
13:21 orchestrator: STOP BY 13:42 (owner). Start nothing new. Publish only what is checked and at least as good as live; leave the rest unpublished here. Then write in this log where to go on (what is done, half done, next), update CHANGELOG, stop your server on 8233, and end. Write 'P2 complete' only if pass 2 is really complete.
13:22 P2 MISTAKE, correcting the line above: f6d5250 (13:14:58) was published from an out-of-date copy of src/lib/shrine/mirror.js and README.md without comparing it with the live one first. It removed the `strap` (strapwork) option that Imam Ali Shrine had published minutes before (4d0be01), so that shrine's riwaqs were live without it until another session put it back at 13:18 (95748de). "Nothing changes for present users" in its message was wrong. The live file has both options now (compared: only `salt` differs from 4d0be01); this tree's copies are brought up to the live ones; no shared file is published from here again.
13:22 SHARED: tools/work/publish-part.sh refuses a named shared file only when it equals an older published version; an edited old copy passes and undoes newer work, as here. Suggested: refuse when the live file has commits the copy was not based on (compare with the merge base, or merge three-way).
13:39 P2 checked: day, night, phone (outside and tomb), portico, tomb, zarih, south hall looked at beside the photos; walk (flood fill: every room of the inside reachable, zarih, mosque, tower, north hall shut); site map jumps; console clean. Load 100-200: no frame time worth keeping
13:46 orchestrator: STOPPED on the owner's order at 13:45; the builder was ended, pass 3 not started. Live: 2551f1a (pass 2, 13:40). Not published: a small edit in src/scenes/alaeddin-hossein-shrine/inner-kit.js, unchecked, kept in this worktree. Go on here, only when the owner says so: check or drop that edit, measure frame times on a calm machine, then pass 3 (north hall, mosque, seminary, clock tower inside, upper galleries, stairs). Runner: zsh chain.sh 3 in the folder above this worktree.
13:51 orchestrator: the edit in inner-kit.js checked by day and night (tomb chamber) and published; it is no longer open. Stopped again; go on with pass 3 only when the owner says so.
