<!-- Brief from the work folder (persepolis-site/TASK-complete-bulls2.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Persepolis: the gate colossi's bodies, wings and jamb bond, both eras (orchestrator, 21 Dec 2026)

Context: the complete state of the west front, stair and gate is LIVE (commit 4e76f30, ?era=complete). Two reviews
(work/reviews/complete3-astra.md, and the orchestrator's) found the colossi weak: the bulls stand like
free statues on narrow plinths in front of the doorway instead of being carved out of the jamb's block; the bodies are
thin cylinders (chest, shoulder, belly, rump too small; legs short and segmented, small feet); the man-bulls' wings are
a fan of parallel ribs instead of long overlapping feathers with small covert feathers over the shoulder; the bull's
face is soft and cow-like; the complete night is too dark and its torches tiny.
A body study answers most of this: work/astra-bulls2/ (bull-body.mjs, manbull-body.mjs, revised
bull-head.mjs / manbull-head.mjs, NOTES.md with the wiring, bull.png / manbull.png). That code was written for this
project; port it in. Read PROGRESS-complete.log (the earlier complete passes) first.

## Do
1. Port the body modules into src/scenes/persepolis-site/ (gate-bull-body.js, gate-manbull-body.js; update
   gate-bull-head.js / gate-manbull-head.js from the revised heads). No names of people, companies or tools in code or
   comments.
2. Wire per NOTES.md for BOTH eras: the bodies are shared, so today's ruin gets the better bodies too, but today must
   still match the photos of the colossi as they stand (refs/gate): compare today's colossi side by side with those
   photos from their own standpoints before and after. Today's rest of the scene must not change.
3. The bond with the jambs: one continuous block from jamb to chest to flank, contact shadows where body meets wall.
4. Complete night: brighter overall (moonlight on the pale walls), torches large and warm enough to read, as fire.
5. Inspection cameras that are not hidden by the parapet (the east passage).

## Checks (shots/complete4/)
- each colossus today vs its photo, complete vs today, west 3/4 and east front/profile, day and night; the default
  view complete and today, day and night; phone 375x812. Final shots also in 3840x2160 (tools/shot.mjs --4k if present).
- cost: gate build time and default-view frame time, both eras, before and after.
- console clean.
Edit only gate-figures.js, gate-sculpt.js, gate-bull-*.js, gate-manbull-*.js, gate-head-carving.js, complete-light.js,
complete-gate.js. Don't touch apadana*, terrace, stair, ground or other sessions' files. Port 8297, build dir
dist-complete (OUT=dist-complete BUILD_EXTRA=persepolis-site). Never commit. Log to PROGRESS-complete.log AS YOU GO with
real `date +%H:%M` (first line COMPLETE BULLS 2, last DONE). If the study folder has no bull-body.mjs (the study
stopped early), do the bodies, wings and jamb bond yourself from the photos and the review.
