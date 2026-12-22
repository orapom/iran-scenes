# Build notes of the fourth short pass, 2026-12-22

# g: dome profile, city, minaret corbel (22 Dec 2026, 15:35-15:45)
Files changed: dome.js, city.js, minaret.js. Copies from before: short/g-bak/ (step3/ there: before the last dome step). Shots: g-city0/2, g-corb0/2/3, g-set1/2/3/4, g-set4n (night), g-a084, g-overlay-a08 (left ours, right a08 laid over it at equal dome width). "Before" of the set view: gpu-set.jpg.
1. Dome: DONE, a little narrower than a08 still.
   - New outline: the mean of those read on b10 and a08, then the crown flattened by 2 %. Radius over the greatest radius, at a drop below the tip (also over the greatest radius):
     drop            0.2    0.4    0.6    0.8    1.0    1.2
     before, set     0.231  0.441  0.626  0.767  0.914  0.989
     now, set        0.232  0.462  0.670  0.840  0.933  0.990
     a08 (by hand)   0.275  0.51   0.71   0.88   0.97   1.00
     The two cameras differ (ours is nearer), so part of the gap is perspective. a08's column is read from the picture against a half width of 131 px, +-3 px; an automatic reading gave 139.5 px because lamps at the shoulder were taken for gold, and was not used.
   - Width 16.6 m, band foot, drum and top (32.65 m) unchanged; bulb's tip 28.56 -> 28.11 m, the finial grows by the same 0.45 m. DOME.tip in plan.js (not in this job) still says 28.56 and dome.js no longer uses it (`TIP` in dome.js).
   - Plates: spaced evenly along the new curve. Band and drum windows needed no change. Inside dome: its own measured shape (23.5 m, 13 m across), not changed; by the numbers it stays under the new bulb; not looked at.
   - a02 and b09 were not opened.
2. City: DONE. Hotels 15-34 m -> 13-20 m, and fewer (13 % -> 9 % near, 5 % -> 3 % far); houses 4-18 m -> 3.6-12.6 m; greys and grey-beige for brown and orange; dust in the city's own materials that thickens from 70 m on. Heights and dust strength are by eye, not measured.
   Left: one hotel at the left edge of the set view is still large; the Sahn Fatimah mass, tents and the brick street front (other files) have no dust and look sharper and browner than the town. The crane has no dust either. The city view was not shot again after the last height cut (22 -> 20 m).
3. Corbel: DONE for the cups, after e15. Three tiers of 14 deep cups with pointed mouths, square plates between, each tier half a cell on.
   Left: the smooth ring over the cups should be flat plates (e15); the bowl's height is as before (1.4 m); the plates' joints are faint. a01 was not opened. The band was not touched.
Review: codex.md point 6 (corbel recesses) taken; point 1 (the dome's dark level reflection, plate variation) NOT done: the dark belt is still there. fable.md points on the dome's height, city and corbel taken; the paler band NOT done.
Numbers (2560x1600; other builders' edits are in the same builds): set view, day 305 calls, 755,700 tris; night 731,466 tris, GPU 4.64 ms least, 5.72 median at load 98. Day GPU not measured. Corbel view 730,937 -> 764,369 tris. The meta budget of 30,000 tris in minaret.js was not recounted.
NOT checked: phone, explore mode, close views of the city.
Console: only the old 404. Final build in dist-ali-g works.
DONE g

# h: zarih, tomb chamber (22 Dec 2026, 15:35-15:44)
Files changed: zarih.js, rawda.js, context.js (tomb chamber's materials: `tombLight`, new `tombBand` and `tombShield`, both added to `adapt`). Copies: short/bak-h/ (as found; *-step1/2/3.js between). Shots: h-before, h-p1/p1f, h-p2f/p2n/lun2, h-p3/p3c/lun3, h-p4c/p4n/p4out (final code), h-gpu.
1. Zarih: DONE.
   - It already had 5 bays on each long side and 4 on each short one (18 = 17 windows + the door); the "eight narrow bays" are two sides seen from the corner (4 + 4 or 5 in view). The count is therefore unchanged.
   - Openings wider (0.95 -> about 0.98 m; the space between them 0.27 -> 0.21), silver posts half as thick again (10 -> 15 cm) with deeper flutes and larger capitals and bases, chased silver brighter (was brown), larger knobs, deeper green that goes dark at the foot (d08, d11).
   - A slit between silver, enamel and crown, seen from below, is closed.
   - Crown: NOT changed. d13 and e23 show the same order of rows as ours. d11's coved hood is the cloth, so Fable's point 4 (replace the crown) was not followed. e24 was not opened in this job.
   - Collision: no collision code touched; the foot is unchanged. Not walked.
2. Arches and walls: MOSTLY.
   - Bands: white on dark cobalt with thin white edges in place of the wide turquoise; scrolls, no letters. Their width was already 0.98 m, about a quarter of the opening as in d08, and is kept.
   - Shield: new outline after d11 in bright blue, about 2 m wide. It was a lobed cartouche before, not a star. The star rosettes are on the corner walls, where d08 shows them: kept.
   - Lunettes: brighter blue-white, softer lines, some flashing pieces; cornices over the doors no longer near black. Still short of d11: the even lattice shows and there are few real hot spots. The silver curls round the shield still look drawn on.
3. Night: DONE. Drum windows and their frames go dark with the lamps' value (uLamp), by day as before; the chandelier and its glow are unchanged.
Outside review (codex.md): its zarih point taken in part (brighter metal, darker recess, larger knobs); spindles are still balls on bars. Verses not added: not confirmed.
Numbers (2560x1600, view 6,1.7,4.6, day), before -> after, the other builder's edits in the same builds:
   266 -> 266 calls, 735,332 -> 751,446 tris. GPU 5.6 ms least, 7.01 median at load 100: median OVER the 6 ms budget; no before figure taken.
   The zarih's own triangles were not counted against its budget of 170,000 in meta.
NOT checked: phone, explore mode and walking, the part viewer, the door bay on the west side close up.
Console: only the old 404. Final build in dist-ali-h works.
DONE h

# i: night light, roofs (22 Dec 2026, 15:36-15:44)
Files changed: lamps.js, roofs.js, front.js (only `farGold`: night pools, all multiplied by uLamp, so no change by day). Before copies: short/i-bak/ ; middle step: short/i-bak/step1/ . Shots: i-n0/1/2 (night set), i-m1/2 (night phone), i-r0/1/2 (roofs), i-d2 (day set), i-c2 (night, in the court).
(The before copies were overwritten once by mistake and taken again from origin/main; re-applying step 1 to them gives step 1 byte for byte, so they are the true originals.)
1. Night: PARTLY.
   - Done: the gold front has pools at the foot of its piers and under the eaves, darker gold between; white light on the paving along the arcades; wider green wash on the galleries, weaker spill on the other bays; glare round the lamps on the coping, at the dome's shoulder and at the minarets' feet; roofs stay dark.
   - Not done: dome and minarets are still evenly orange between their streaks (their materials are not in my files), and they now look brighter than the front. The tiled walls, iwans and carpets are still evenly lit. Seen from the court floor the halos on the coping look like flat discs (i-c2). No before shot on the phone.
   What it would need elsewhere (suggestions, not tried):
   - context.js goldDome: flood 1.0 -> about 0.45, upMin 0.2 -> 0.1, envNight 0.8 -> 0.5; keep `spots`. goldShaft: flood 0.95 -> about 0.45, envNight 0.8 -> 0.5. goldTrim: flood 0.55 -> 0.3 (the front's eaves and frames). goldHood likewise.
   - context.js tile glow: bay 0.22, upBack 0.8, lowBack 0.7, niche 0.75 -> about half.
   - context.js flood '#ffe6a6' is multiplied by orange gold: a paler flood gives n02's yellow-white hot spots.
   - scene file: night hemisphere light 0.95 -> about 0.5; it lights carpets and tents evenly.
   - dome.js, minaret.js: the lamp on each finial needs a halo (a08); could be added to `halo()` in lamps.js.
2. Roofs: DONE, with gaps. Irregular groups of 2-6 condensers in one or two rows, some missing; big louvred packaged units with a duct; huts with doors and roof slabs (the old stair heads, and two new); patches of screed and felt in five tones; two longer ducts on the arcades' roofs. After b09, b10; positions and sizes by eye (grade D).
   Left: the patches are plain colour with hard edges; the turquoise skylights are smaller and fewer than b10's; no pipes or cables.
3. Floodlight shelves: NOTED only. Built in gates.js (near line 111), belong in lamps.js.
Outside review (rev/codex.md): points 2 (night) and 9 (rooftops) taken; its exposure and bloom not touched.
Numbers, 2560x1600, before -> after (the other builder's edits are in the same builds):
   roof view, day   357 -> 357 calls, 730,192 -> 749,512 tris (736,072 after my roof step)
   set view, night  383 -> 386 calls, 792,456 -> 834,376 tris; lamps.js adds 2 calls, at night only
   set view, day    305 calls, 755,700 tris (no before figure)
   phone, night     367 calls, 787,537 tris (no before figure)
   GPU time: NOT measured (load 82-138). The new light patches are see-through layers: measure them.
One night shot (first try of i-n1, load 138, frame 2236 ms) came out black; the same build shot again was right, and so were all later ones. Taken for the load, not proved.
NOT checked: explore mode, part viewer, gold front near by at night, the other gates.
Console: only the old 404. Final build in dist-ali-i works.
DONE i
