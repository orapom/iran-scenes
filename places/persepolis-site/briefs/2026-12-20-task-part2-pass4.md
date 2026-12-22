<!-- Brief from the work folder (persepolis-site/TASK-part2-pass4.md), file date 2026-12-20; as it was, machine paths shortened to work/ -->

# Persepolis part 2, pass 4: the east lintel, the sight lines and the weathering (orchestrator review, 20 Dec 2026)

Same rules and files as TASK-part2-pass3.md (gate.js and gate-*.js only; port 8295; OUT=dist-persepolis-gate
BUILD_EXTRA=persepolis-site; log to PROGRESS-gate.log with real times AS YOU GO, first line "PASS 4", last DONE; do NOT
commit; stop your server). The gate is LIVE; keep it working. Another worker edits src/scenes/persepolis-site.js and
adds src/scenes/persepolis-site/parts.js now: do not touch those. Read the end of PROGRESS-gate.log and
shots/gate-p3-cmp-*.jpg first.

## Fix, in this order
1. The EAST doorway's lintel: gate-p3-cmp-east.jpg's photo (lv eastern entrance, from the east, the passage straight
   on) shows NO lintel: the two jambs stand free, broken at different heights, the man-bulls' crowns well below the
   tops. Check every photo of the east doorway in refs/gate (fl-east*, fk-*, cm-*, lv-*lintel*), and what the
   "lintel with a capital" photo really shows (a fallen block on the ground?). Model what the photos show today;
   log the evidence for your choice. Same check for the cornice block and the capital "resting on the lintel".
2. The sight lines from the plaza (gate-p3-cmp-plaza.jpg vs lv-1): in the photo the gate spans a wide stretch: the
   west jambs on the left, three or four tall columns standing clear in the middle with sky between, the east jambs
   on the right; ours is a narrow cluster with the columns hidden. Draw it on the plan: the default camera's
   position, the rays to each jamb, column and the east jambs; compare the angles between them with the photo's
   (measured in px with the photo's lens). If the gate's centre, its axis turn, or the camera's place is off, find
   which from the satellite and the plan, fix it (the gate's place in PLAN.md and gate.js; the camera is not yours:
   if the camera is wrong, log the numbers for the orchestrator instead). Then the heights again.
3. Weathering: the jambs now read as blocks pulled out and stacked back crooked. Real damage is eroded: corners and
   arrises worn round and lost in irregular bites, faces pitted and scaled, the broken tops ragged with small
   pieces, not offset whole blocks. Keep blocks in their courses (a few may have slipped 1-3 cm, not more).
4. The bulls' broken faces still read as a cap on the head: the photos show the face sheared off, the break surface
   rough and set back, the mass of the head ending in it; no overhanging lid.

## Check
gate-p4-cmp-west, -nw, -east, -south, -plaza beside the same photos; night from the landing; the phone. Cost <= 0.6 ms
(measure with `uptime` load under 6). Log the three biggest remaining differences. Last line DONE.
