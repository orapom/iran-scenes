# Build notes of the seventh short pass, 2026-12-22

# p: the minarets' gold, and what the north riwaq hid

Backups: `bak-p/` (before). Shots: `p-0a`, `p-0b` before; `p-4a`, `p-4b`, `p-4s`, `p-4c` final by day; `p-3an`, `p-2n` night.

## 1. Gold: done (context.js: goldShaft, goldCorbel, goldDome)
- Shafts: the front's `burnish()` by day (k 0.92, deep 1.55, gain 0.7, red 0.25), with silver-grey where the plates mirror the
  sky: from 5 m, full at 15 m, on the court side; amber at the foot, at the back, and below 19 m on the side toward the front (a13).
- Corbel: burnish k 0.85, deep 1.5. Dome: a milder one, k 0.6, deep 1.3.
- Night: the new step is switched off as the lamps come on (night: 0), so the pools should be as before. Seen from the set view
  and from 42,2.6,0; not compared pixel by pixel with a shot from before.
- Left: from straight below the grey is nearly white near the sun's side (a13: greyer); from the set view the shafts are a
  darker orange-brown than the dome, close to the front. The cap and trim (goldTrim) are unchanged.

## 2. North riwaq, (0,1.6,-14) looking north-west: found and mended (imam-ali-shrine.js)
- Two things a visitor sees through the door had vanished: the metal shades on the arcades' roofs (part `roofs`) above the gate,
  and the city through the open gate (`city`), where bare sky stood in its place.
- Cause: the older rule that hides the city, canopies, Sahn Fatimah, pigeons and roofs from anyone in the riwaqs.
  Now, whenever a doorway shows the courts, the first three and the roofs are drawn; when none does, they stay hidden.
- Hidden against everything shown, 960x600: 6,337 pixels before, 75 after (only dome and pigeons are still hidden). Switching the
  dome or pigeons on and off changes 0 pixels; I did not look into the 75.
- Canopies and Sahn Fatimah were put back by reasoning (seen through gates), not because a difference was traced to them.
- Cost: that view is now 201 calls, 572,690 triangles; its figure before the change was not taken.

## Numbers
- Day, final: 42,2.6,0: 290 calls / 760,934 triangles; 27,2.6,0: 379 / 1,002,025; set view: 310 / 745,316.
- GPU, final build, loaded machine (182): the north riwaq view least 3.40, median 5.26 ms. Set view: not finished in time.

## Not checked
- GPU time before the change, and before the iwan after it. The other riwaq points and directions, and the riwaqs by night: all may draw more than before.
- Phone, walking and the waypoints, the switch in motion, the part viewer.
- Every shot's console shows one 404 for a file, as in earlier notes; no page or shader error was printed.
- minaret.js and visitors.js needed no change.

DONE p

# q: zarih grille, riwaq doorway
Files changed: zarih.js, riwaq.js (originals in bak-q/).

1. Zarih grille: PARTLY.
   - Level rails now run between the rows of knobs (before: thin dark bars through the knobs' middles), silver, 14 mm high,
     bright above and dark below (d13). The 14 mm is judged by eye, not measured.
   - Knobs: brighter highlights (roughness 0.2 to 0.16, reflection 1.7 to 2.1).
   - Green light 0.32 m behind the grille (was 0.20), a little darker, the recess closed on a mitre at the corners.
   - Near view: better. Corner view (6,1.7,4.6): the grille reads paler and LESS green than before, because the rails cover
     part of the light; d13 shows more green. Compare q-0b with q-3b. To go back to the original: bak-q/zarih.js.
   - Triangles in the near view: 512,267 before, 509,055 after.
2. Gold doorway on the right of the riwaq view: NOT DONE in the scene, cause found, fix tried.
   - It is the passage from the gold iwan, drawn by front.js:111 with M.mirrorGold; not one of my files.
   - riwaq.js now exports its wall glass, `wallGlass(S, M)` (same look, the riwaq uses it itself). Patch for front.js:
     `import { wallGlass, indoor } from './riwaq.js'` and on line 111 `M.mirrorGold` -> `indoor(wallGlass(S, M))`.
   - Tried by swapping the material in the running page only: the doorway turns silver like the walls (q-2swap.jpg).
     The patch itself was not built. Keep M.mirrorGold in context.js: the riwaq's vaults follow its brightness.

Last build works. Only console message: one 404, there before the edits too.
Not checked: night, phone, set view, GPU time (load 95-180, frame times mean nothing), the near view after the last
thinning of the rails (19 to 14 mm; seen from the corner only), the passage seen from the iwan side.

DONE q

Orchestrator: the zarih's rails were not taken (zarih.js as in the sixth pass); the doorway patch in front.js was built and seen.
