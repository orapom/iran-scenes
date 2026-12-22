# Persepolis: the tombs on the mountain, today and complete (orchestrator, night of 22 Dec 2026)

Work ONLY in the git worktree you start in (~/p/iran-scenes-work/wt-tombs: the site as published, plus finished parts not
yet live). Other workers use ~/p/iran-scenes: do not touch it. The method, the review at the start, measuring with grades and
sources, one thing per file with meta + build, both eras from ONE geometry, solids for explore, the checks and the rules are
those of ~/p/iran-scenes-work/persepolis-site/TASK-part4-tachara.md: read it, CLAUDE.md, docs/GUIDE.md, PLAN.md and parts.js
first, and read "the Tachara" there as this part. Reuse the finished parts' columns, reliefs, frames, hall and stone files.

What to build: the two rock-cut facades above the terrace at their true place and height, their carved registers, terraces and chambers inside, the unfinished third tomb, and the paths up.

Interior and exterior in full. If sitemap.js exists, set this part's built flag and goto. If the scale is too much for one
pass, finish the whole at true plan and size first, then the details, and list what is missing.
Files: new tomb*.js, their entries in parts.js, a new PLAN.md section, the flags in sitemap.js; nothing else. References in
~/p/iran-scenes-work/persepolis-site/refs/tombs/ (look only), records in records-tombs.md, shots in shots/tombs/, beside that task.
Port 8309, OUT=dist-tombs BUILD_EXTRA=persepolis-site. Names of people or companies nowhere in repo files. Do NOT commit or push.
Stop your servers. Keep each check script to about a minute. Log to ~/p/iran-scenes-work/persepolis-site/PROGRESS-tombs.log
AS YOU GO with real `date +%H:%M` (first line "NIGHT tombs", last DONE); at the end: what was built, the weak points, the files.

Showing a new part also needs
persepolis-site.js (the list of parts added to the scene, explore's ground/solids/bounds): edit those lines there directly, for this part only.

## Added 22 Dec 2026, 18:58 (overrides anything older above)
- The worktree is origin/main of 18:58. New in the shared code since the Tachara: explore solids (a8e5adf), a scene's update() gets the
  visitor's camera while exploring (934e6fc), hidden parts' shaders are made ahead (5773dad). Read src/explore.js and docs/GUIDE.md for them
  and use them; never edit shared files (src/explore.js, src/lib, tools, pages): report a shared bug in the log instead.
- Reuse fire.js for flames, tachara-stone.js's relief light, the damage rule of the *-atlas.js files (`gone()`: damage only removes stone), and
  `fuller()` for standing figures. Check every column and brazier position by numbers, as ~/p/iran-scenes-work/persepolis-site/col-check.mjs does.
- Real inscriptions only, each with its source; otherwise a plain band. No names of kings, people or companies in repo files.
- Do not run Codex; the orchestrator does the outside review.
- 14 GB of disk is free and thirteen sessions share this Mac: ONE browser at a time, closed after each batch; keep only final pictures and
  overwrite the working ones; remove your own dist-tombs when done. Long commands: split, about a minute each.
- Publishable steps: as soon as the whole part stands at true plan and size in both eras with a clean console, write a line
  "STEP READY <what> <files>" in the log and copy the changed files to ~/p/iran-scenes-work/persepolis-site/snapshots/tombs-step1/ (same
  relative paths), then go on with the details. The orchestrator reviews and publishes that step while you continue.
