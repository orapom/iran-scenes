<!-- Brief from the work folder (persepolis-site/TASK-part2-pass4b.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 2, pass 4b: finish pass 4's checks, then the default camera (orchestrator, 20 Dec 2026)

Pass 4 stopped at its usage limit after its model work (see the end of PROGRESS-gate.log, "PASS 4"). Same rules as
TASK-part2-pass4.md. Port 8295; OUT=dist-persepolis-gate BUILD_EXTRA=persepolis-site; log to PROGRESS-gate.log with
real `date +%H:%M` AS YOU GO, first line "PASS 4b", last DONE; do NOT commit; stop your server. No names of people or
companies in any repo file. Another worker builds the Apadana now: it adds files apadana*.js and entries in
src/scenes/persepolis-site/parts.js; do not touch those.

## 1. Finish pass 4's checks (gate files only: gate.js, gate-*.js)
- Night from the stair landing and from the plaza; the phone (375x812) by day and night. Fix what is broken.
- Cost at 2560x1600, the default view, gate shown minus hidden, best of 8 alternating, `uptime` load under 6
  (wait for it). Budget: the gate adds <= 0.6 ms. If it is over, cut the near jambs' triangles (pass 4 logged ~27k per
  jamb) with LOD by distance, not by losing the worn edges seen from the paths.
- Console clean; ?part=gate and ?part=gate&solo=1 still work; explore mode still walks through the gate.

## 2. The default camera (src/scenes/persepolis-site.js: the CAM and PHONE constants and their comments only)
Pass 4 found the default camera ~37 m on the wrong side of the stair's axis compared with the photo it is meant to
match (lv-1, "stairs of all nations 1"): its solve put the photo at terrace ~(-43..-95, +27..+42), ours is (-70, -10).
Part 1's pass 4 solved the camera from the wall and the stair alone. Solve once more with ALL the features together
(the wall's corners and course lines, the stair's parapets, the gate's jambs and column tops), lens included, and log
the residuals in px for both standpoints. Move the camera only if the joint solve clearly fits better; then check that
the wall, the stair and the gate all sit where the photo has them (gate-p4b-cmp-plaza.jpg beside lv-1) and redo the
phone view to frame the same subject. Keep the day and night look.

## Check
gate-p4b-cmp-plaza, -west, -east2, night from the landing, the phone; frame times day and night of the default view
(desktop 2560x1600 and phone). Log the three biggest remaining differences. Last line DONE.
