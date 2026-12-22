# Build notes of the fifth short pass, 2026-12-22

# j: gold by night and by day, minaret rings (22 Dec 2026, 16:06-16:18)
Files changed: context.js, dome.js, minaret.js, lamps.js, and one number in plan.js. Copies: bak-j/ (as found; step1/2/3/5 between). Shots: j-0* (before), j-1..7* (after; j-6* and j-7* are the final code).

1. Night: MOSTLY DONE.
   - New `gilt()` in context.js wraps the library's gold: a ring of 12 lamps at the dome's foot and 3 at each minaret's, each with its own yellow-white pool that fades upward, darker gold between; a second pool over the gallery's eave on the upper shafts (n02).
   - Even wash down: dome 1.0 -> 0.32, shafts 0.95 -> 0.34, trim 0.55 -> 0.34, hood 0.34 -> 0.26; night mirror 0.8 -> 0.5 (dome, shafts). Flood colour paler ('#ffe6a6' -> '#ffe8b4').
   - Tile glow: bay 0.22 -> 0.14, upBack 0.8 -> 0.5, lowBack 0.7 -> 0.45, niche 0.75 -> 0.45. Drum windows' green halved. A glare on the three finials.
   - Left: the dome's pools are upright and rather even beside a08; the finials' glare is a round disc, not a star; the drum windows are still flat green; carpets and tents still evenly lit (hemisphere light in the scene file, not mine). The number and spread of the lamps are by eye.
2. Day: DONE. The dome's dark level belt is gone (`lift` in `gilt()`: pale roofs and haze in place of the dark arcades); a little darker still at the foot. Plates turn more (tilt 0.02 -> 0.034) and vary more. Shafts: less satin (rough 0.46 -> 0.34), plates mirror differently.
   Left: a13's silver-blue is not there; `lift` is painted light, not a true reflection; the upper shafts still show a mild chequer.
3. Ring over the cups: DONE. 36 flat plates, each turned a hair (count estimated from e15 and e20, not counted all round); the plain strip under the cups likewise, 28. The corbel has its own gold (`goldCorbel`).
4. DOME.tip 28.56 -> 28.11: DONE. Searched src/scenes/imam-ali-shrine only: nothing there reads it.

Fault made and fixed: black specks on the shafts (a power of a value just under zero), and joints that vanished by day.
Outside review: points 1 (gold), 2 (night) and part of 6 (the ring) taken. The cups' depth (6) not touched.

Numbers, 2560x1600 (other builders' edits are in the same builds):
   set view, day     305 -> 309 calls, 747,571 -> 747,789 tris; GPU 4.51 ms least, 4.81 median, load 72
   set view, night   305 -> 309 calls, 731,466 -> 725,190 tris; GPU 4.58 ms least, 5.07 median, load 72
   GPU before was not measured in this job. meta budgets not recounted.
NOT checked: explore mode, part viewer, dusk (lamps half on), day on the phone, the clock's cupola close by (it shares the dome's gold), GPU in any other view.
Seen, not mine: in j-6night.jpg a small dark scribble on the left end of the parapet over the gold front.
Console: only the 404 that was there before.
Final build in dist-ali-j works (j-8final.jpg).
DONE j

# k: hood.js, gold-relief.js, front.js (sculta/ untouched)

## 1. Cost of the view before the iwan (42,2.6,0,20,9,0,60): PARTLY
- Triangles NOT under 0.75 million. Before 1,034,482 to 1,058,216, after 1,051,420 to 1,080,715 (the count moves with where
  visitors and pigeons happen to stand; others were editing too). My files hold only about 37,000 of them.
- Per mesh, after (k-tris.mjs prints the list): people at least 472,000 (near figures 8,400-49,000 per draw, batch 139,000 in
  9 draws), city 75,000, birds 43,000, balusters 36,000, side-cornice 33,000, minarets 26,000, block-cable 21,000,
  hood 15,818 (was 21,954), arch cable 10,640, trim 10,524.
  To get under 0.75 million the near figures must go to the light model sooner (visitors.js / src/lib/people): not my files.
- GPU, least value, 2560x1600: day 6.21 before (load 144), 4.87 after (load 72). Not a proven saving: before any edit a second
  run gave 4.84 (load not noted), so the scene was already under 6 ms there; the 11 ms was not reproduced.
  Night 6.55 at load 114 (after the hood change; no night value from before), so night may still be over 6.
  Platform 4.99 -> 4.74; set view after 4.53 (no value before).
- What costs, by hiding parts (one run, 4.84 whole): people about 0.9 ms, the whole front about 0.5, the rest within noise.

## 2. Hood: DONE, with a different reading of the photo than the job's
- a13 enlarged shows cells scooped BACK into the hood: the lip is furthest back in the middle and comes forward at both ends,
  and the pair of ribs stands on the middle of the lip, not between cups. The old cups bulged the other way. Built as in the
  photo: `niches()` in hood.js. Hollows smooth, lips and ribs sharp-edged, plain wall where the tiers have no depth.
- Nine tiers, their heights, plan lines and overall size unchanged. Cell width 0.68 -> 1.05 m, estimated from a13 (215 px
  between feet of one tier against 1650 px for the arch), not a measured figure.
- The gates', block's and tomb chamber's hoods use the old code paths, unchanged.
- One medallion each side of the vase instead of two: the two were half buried in the hood. a13 shows more there: left open.

## 3. Sheet joints: DONE
- Thinner and paler, level joints stronger than upright ones, each showing more or less; less tone and tilt from sheet to sheet.
  Low on the front some sheets still show as patches from the courtyard.
- Also: the pilasters' relief is now the net of wavy lines with pointed cells of a13, instead of lozenges with bosses.

## Left
- The cap of the hood is still a pleated fan; a13 shows zigzag rows of small lozenges. Lip and rib sizes are by eye.
- PLAN.md / NOTES.md line 52 ("swells toward the court") contradicts a13 as read here; not my files, not changed.

## Checked
- Final state: day set view, iwan, platform; night iwan; phone day set view. Earlier step: three close views, no holes seen.
- Console: only a 404 for one resource, there before the first edit.
- Compared with a13 and e12. NOT opened: a07, a08, p01, the other hood photos. NOT checked: phone at night, night set view
  after the last edit, walking, gates and tomb chamber by eye, the part viewer.

DONE k

# Job l (22 Dec 2026, 16:06-16:20)

Files changed: zarih.js, rawda.js, riwaq.js, clock.js. chandelier.js unchanged. Originals in bak-l/.

1. **Cost of the tomb chamber: done, under budget in these runs.** Sunlight and its shadow were worked out on every pixel of
   the closed rooms, where the sun does not reach. New `indoor(material)` in riwaq.js leaves out the directional lights; used
   on the tomb chamber's materials (not the carpets, which turned darker, nor the shared silver) and on the riwaq's mirrors
   and wall marble.
   Least GPU ms, 2560x1600, day (machine loaded, 44-144, so runs differ):
   - tomb view: 8.04 at the start (load 144); 5.6-5.9 in the profiling runs just before this change; 4.70 after it, 4.91 with
     the carpets put back. The change itself is therefore worth about 1 ms; the rest of the 8.04 is mostly load.
   - riwaq view: 6.00 at the start, 5.07 at the end. Triangles: tomb 763,000 to 752,000; riwaq 1.02 to 1.01 million.
   - Left, not in my files: from inside the tomb chamber the outside parts (court, arcades, gates, clock tower, front, dome,
     lamps, umbrellas, furniture, visitors, north halls, inside of the mosque) together still cost about 1.3 ms (5.8 to 4.5
     without them). The scene file could hide the ones not visible through the doors when `core` is true.
2. **Zarih's grille: done.** Within 3 m turned half-spindles with a round knob between two collars (d13); farther off eight-faced
   knobs. Thin dark bars behind, knobs shaded at their edges, the green 0.2 m back instead of 0.09, emerald above and nearly
   black at the foot (e24), the recess closed at its ends and sill. Bays, windows and door as before. Not done: the door's own
   panels (e24), heavier chasing of the spandrels.
3. **Riwaq mirrors: partly.** Star to star 0.84 m instead of 0.40, larger glass with more tilt, softer slate lines; vaults now
   silver with the same pattern instead of brown-gold, warm light near the lamps weaker. Still livelier than d02. d02's
   broad bands of bright teeth and its gold-edged panels need the library (mirror.js). One doorway on the right of the view
   is still brown-gold: not in the riwaq's walls or vaults that I changed; I did not trace which part it is.
4. **Clock cornices: partly.** Six wide niches a side in the lowest tier of both (NOTES.md gives six for the shaft's cornice;
   on the upper one it is my assumption). Above them staggered, deeper cells with hanging points at the joints. The counts there
   (11-13 below, 11-14 above) are estimates from e04, not counted; the upper cornice has five tiers instead of six, also an
   estimate. Corners are still plain mitres; e04 has larger corner clusters.

Looked at: tomb, riwaq and clock views, day and night; set view by day; tomb view on the phone; the zarih close by day.
Last build works; every shot logs one 404, which was there before the first edit.
Not checked: walking and waypoints, the switch of the knobs at 3 m in motion, the zarih close at night, set view at night,
GPU time at night or on a quiet machine, the part viewer (/parts/), shimmer of the mirrors in motion. After the last riwaq
tuning only the riwaq by day, the tomb by night and the set view were shot again.

DONE l
