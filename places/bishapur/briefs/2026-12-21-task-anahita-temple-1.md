<!-- Brief from the work folder (bishapur/TASK-anahita-temple-1.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Bishapur, part «anahita-temple», pass 1 of 5

Read work/brief-common.md, PLAN.md, PARTS.md, refs/INDEX.md and the end of PROGRESS.log (all in
work/bishapur/). Rules: own files only (src/scenes/bishapur.js and src/scenes/bishapur/); port 8166;
build with OUT=dist-bishapur BUILD_EXTRA=bishapur node tools/build.mjs bishapur; do NOT commit or push (the driver
pushes after this run, so the scene must work when you stop); stop your server at the end. Import only from three,
the repo's committed shared files (src/engine.js, src/sky.js, src/tex.js and what they import) and your own folder;
never from src/lib/ or another scene (copy a helper into your folder if you need it).
Log each step with the real time AS YOU GO to PROGRESS.log; first line `PART anahita-temple PASS 1`, last line DONE.

This run works on part «anahita-temple» only (see PARTS.md); leave the other parts as they are.

## Method
Pass 1: model this part properly from the photos and PLAN.md, replacing its blocking.
0. Outside review first: run `zsh work/codex-review.sh bishapur` in the
   background (it builds, shoots and asks Codex; several minutes; it writes work/bishapur/CODEX.md
   and prints "bishapur reviewed" or "FAILED"); wait for it while you start on step 1. Read CODEX.md: take every
   finding about this part into step 3's list (log which you took, and why you set any aside); note findings about
   other parts in PROGRESS.log for their passes. If it FAILED, log that and go on without it.
1. Look again at every reference of this part (add more photos if fewer than 15 show it, especially close-ups).
2. Take frames of the scene (day, night, desktop, phone; plus a close debug camera on this part if it helps) and put
   them beside the best matching photos (make side-by-side images in shots/, e.g. with python PIL).
3. List the 10 biggest differences in this part, worst first, in PROGRESS.log: shape, proportion, position,
   colour, texture, damage, plants, light.
4. Fix them in that order; rewrite a piece rather than tweak it when tweaking will not get it right.
   For carved and broken stone (bull capitals, mouldings, eroded ashlar, wall tops, column drums) use sculta
   (`~/.local/bin/sculta`, headless CSG): follow the pipeline in src/scenes/imam-reza-shrine/sculta/ (a node
   generator writes the .sculta, sculta makes a GLB, convert.mjs packs it, a module lazily imports it); copy those
   helpers into src/scenes/bishapur/sculta/. Overlap touching solids by ~3 cm or booleans roll back.
5. Compare again; log the 3 biggest differences left (the next pass starts from them).
Frame cost of the whole scene < 6 ms target (log it); start-up < 1.5 s; no console errors.
