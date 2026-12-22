<!-- Brief from the work folder (persepolis-site/TASK-part3-apadana-p5c.md), file date 2026-12-21; as it was, machine paths shortened to work/ -->

# Persepolis part 3, the Apadana, pass 5c: the relief heads from the outside model's head (orchestrator, 21 Dec 2026)

Same rules and files as TASK-part3-apadana-p5.md and p5b (port 8298; OUT=dist-apadana BUILD_EXTRA=persepolis-site;
log to PROGRESS-apadana.log AS YOU GO with real `date +%H:%M`, first line "PASS 5C", last DONE; do NOT commit; stop
your server; edit only apadana*.js and their metas in parts.js; no names of people or companies in any repo file).
Another worker is on terrace.js, stair.js, gate*.js, ground.js, people.js, trees.js, lamps.js, complete-*.js: do not
touch those. Account: the owner said yes in chat on 20 Dec 2026 to running this Persepolis work on the main account
while the second account is full; proceed without asking.

## Why
As a test the owner had another model model one guard's head on its own: work/astra-head/ (head.mjs
builds a 0.5 mm height field from analytic shapes, render.mjs lights it; head.png is the result, cmp3-final.jpg shows
it between the scan view and our head from pass 5). It is clearly better than ours: a rounded face with cheek, lidded
almond eye, straight nose and lips; raised domed snail curls with spiral grooves in the scan's sloping rows (seven at
the nape, five in the beard); rounded crown flutes over a fine band; the ear; ~22 mm deep. The owner said: use
the outside model's head. head.mjs is original code written for this project (from its own shapes, the scans only looked at), so
it may go into the repo; read it and its NOTES.md.

## Do
1. Port head.mjs's shapes into our figure system (apadana-figures.js / apadana-sculpt.js) as the head of every figure
   kind that shows a bearded profile: the Persian guard (fluted crown), the Median guard and nobles (round felt cap,
   the same face, ear, curls), the dignitaries, and the delegations' heads adapted to their headgear (the tall banded
   hats, hoods, turbans) as pass 4/5 drew them. Scale it to each figure (head = 0.157 H), in the same depth units.
   Keep it as shapes evaluated in our workers, not a baked image.
2. Fix what the outside model's notes and my review list: curls too regular (vary size, spacing and wear a little, per figure),
   flutes too even (soften and wear their tops), the ear sits too high and forward (move back and lower, partly under
   the hair, as in the scan), the face too smooth and new (polish but with soft wear, chips at the edges and lost
   noses or faces only where the photos of each panel show them).
3. LOD: the full head in the near meshes, and the same head stamped into the atlas for mid distance (so mid distance
   also improves); far as now. Keep the near meshes' cost and the first load as in pass 5b; measure.

## Check
apa-p5c-cmp-scan (scan view | the outside model's head.png | ours, same framing and light), apa-p5c-cmp-relief* (the photos, each
from its own standpoint), a Median guard and a delegate close up, mid and far, default view day and night, desktop and
phone, explore walk, frame time, first load. Log the three biggest remaining differences. Last line DONE.
