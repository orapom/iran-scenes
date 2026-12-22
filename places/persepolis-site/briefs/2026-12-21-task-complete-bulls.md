<!-- Brief from the work folder (persepolis-site/TASK-complete-bulls.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Persepolis: the complete gate's bull and man-bull heads from the head studies (orchestrator, 21 Dec 2026)

Context: the complete state of the west front, stair and Gate of All Nations is built (TASK-complete-west.md, -west2.md;
PROGRESS-complete.log has both passes; read them first). Its one big weakness: the bulls' complete heads are blocky
placeholders (gate-figures.js, the complete branch around line 88). A separate head study modelled them properly:
work/astra-bulls/ holds bull-head.mjs (bullHeadPrims), manbull-head.mjs (manBullHeadPrims),
carving.mjs (shared helpers), NOTES.md (how to integrate; read it), bull.png / manbull.png (its renders) and render.mjs.
That code is ours to use (written for this project, no outside geometry). Port it in.

## Do
1. Copy the three modules into src/scenes/persepolis-site/ as gate-bull-head.js, gate-manbull-head.js,
   gate-head-carving.js (ES modules like the rest; adjust imports). No names of people, companies or tools in code or
   comments; describe what the shapes are, not who or what made them.
2. Wire them per NOTES.md: west complete = [...bullPrims(), ...bullHeadPrims()] (remove the placeholder face/muzzle);
   east complete = in manBullPrims()'s complete branch replace the section from the beard to the old crown's rosette
   band with manBullHeadPrims(); keep the wing root, wing and the damaged (today) branch. Today must not change.
3. Fit: check the heads sit right on the bodies from every side (no gaps, no floating horns, no heads inside the
   jambs or lintel, horn tips clear of the jamb faces), and against the photos in refs/gate (the surviving bodies,
   chest feathers, crown ornament) for size and placement. Fix the fit in our code, not by rescaling blindly.
4. Detail at real distance: the study notes the mesh spacing (5 cm near, 13 cm far) will lose eyelids, curl centres
   and petals. Give the heads a finer near spacing (only for the head region, only within a few metres) if the cost
   allows; otherwise keep the forms that read at 5 cm and say what was lost.
5. Their surface: same complete-state stone as the rest of the gate (fresh, polished where the photos show polish),
   with the gate's lighting by day and the torches by night.

## Checks (shots/complete3/)
- era comparison from the gate part views (cmp-era-gate*), a close view of each head (west 3/4, east front and
  profile) by day and night, the default view complete day and night, phone 375x812.
- today vs live: ?part=gate and the default view must be pixel-identical (or explain any difference).
- cost: the gate's build time and the default view frame time (complete and today) before and after; the complete
  state may spend a bit more, today nothing.
- console clean.
Edit only gate-figures.js and the three new files (plus gate.js / gate-sculpt.js only if the wiring needs it).
Don't touch apadana*, terrace, stair, ground or other sessions' files. Port 8297, build dir dist-complete.
Never commit. Log as you go; last line DONE.
