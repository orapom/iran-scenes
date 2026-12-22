<!-- Brief from the work folder (persepolis-site/TASK-part2-bulls.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 2, pass 2: the colossi and the columns' height (orchestrator review, 20 Dec 2026)

Repo <repo>. Read brief-common.md, TASK.md (and its MORE REFERENCES section), TASK-part2-gate.md
and the end of PROGRESS-gate.log first. Your files: src/scenes/persepolis-site/gate.js and gate-*.js only (another
session's workers edit other scenes; touch nothing else). Log to PROGRESS-gate.log with real `date +%H:%M` on every
line as you go ("PASS 2 BULLS" first), last line DONE. Port 8295, OUT=dist-persepolis-gate BUILD_EXTRA=persepolis-site.
Shots: shots/gate-b-*.jpg. Do NOT commit; stop your server.

## What is wrong (shots/gate-cmp-west.jpg, gate-cmp-plaza.jpg against refs/gate/)
1. The WEST colossi read as smooth, rounded, fresh statues standing in front of the jambs, with raised snouts. In
   lv-persepolis-goan-western-entrance.jpg, cm-nw-colossus.jpg, fl-bulls.jpg, fk-*.jpg they are carved out of the
   jamb's own coursed blocks: the course joints run straight through the bodies; the forepart stands proud of the
   jamb face on a tall plinth, the body and hind legs are high relief on the passage face; massive square-ish
   chest and legs (each foreleg as thick as a column drum, the legs a stiff block with a gap carved between them),
   the heads and faces heavily broken off, a big rough broken mass at the top; the surfaces are rough, pitted, honey
   and grey, with blocks lost along the joints. Rebuild them from profiles measured on these photos (side and front),
   scaled to the plan's plinths and course heights, so the silhouette from SW, W and the stair landing matches.
   Kill the floating rags of "damage" under the belly; damage must be lost blocks and broken edges along the joints.
2. The EAST man-bulls are better; give them the same course-joint continuity and roughness, and check the beards,
   crowns and wings against fl-east*.jpg, fl-pairwinged.jpg, lv-...-eastern-entrance.jpg.
3. From the plaza (default view) the photo lv-1 shows the standing columns rising clearly above and right of the
   jambs; in ours no column shows. Check every column's total height (base, shaft, capital) against the report and
   lv-persepolis-goan-columns.jpg (the standing columns are taller than the jambs' broken tops), and their positions;
   fix until gate-cmp-plaza matches.
4. The plinths at night look flat white: give them the stone shader and the same light as the jambs.
5. Keep the gate's cost at or under 0.6 ms; measure when the machine is quiet (check `uptime`; wait or retry if the
   load is above 6) and say so.

## Check
New comparisons beside the same photos: gate-b-cmp-west.jpg (lv western entrance), gate-b-cmp-nw.jpg (cm-nw-colossus),
gate-b-cmp-east.jpg, gate-b-cmp-plaza.jpg (lv-1 vs default view), and night gate-b-n-landing.jpg. Log the three
biggest remaining differences. Last line DONE.
