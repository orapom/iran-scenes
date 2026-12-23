# Build what is missing today, big things first

Source: places/baqi/reviews/2026-12-23-missing.md (sections 1, 2, 4, 6, 7). Before each part look at the satellite tile and photos again yourself; the list was made from code and maps, not from pictures of our scene.
**Stage M1, then stop with `M1 DONE`:**
1. Umbrellas of all courts in the real pattern (about 250), one list in plan.js; near ones as now, far ones light (instanced, few triangles). The mosque's opening view must stay as photographed and under 6 ms.
2. Invented blocks removed from the eastern site, the western court, the Saqifah garden and the open ground; the eastern enlargement as an unfinished frame, as far as the satellite shows it, its state named with the picture's
   date or "date unknown". The courts' true edge with fence and gates.
3. Map: every flag of section 4 put right, everything missing added as not built, with honest names.
**Stage M2:** Al-Baqi's entrance (forecourt, ramps, retaining walls, booths, gate leaves), path at x 300, Malik and Nafi's enclosure (name it only as far as sources agree), the building for washing the dead with its yard;
the Imams' enclosure wall in irregular dark basalt with pale mortar and its four graves, as in the review of 23 Dec (today, findings 1-4).
**Stage M3:** six red-roofed buildings, stair pavilions and escalator towers, Bab an-Nisa and the missing doors, nearby mosques, streets and trees.
After each stage: before/after frames from the same spots (both opening views, day and night, phone, walk, air), GPU least time, console clean, records in the CHANGELOG of both places. Own files cleaned up. No commit, no publish.
**State at the start:** 1910 is live (7627919); this tree equals it. You wrote the list; now carry it out. Do not touch src/scenes/medina/1910/ except where a shared plan forces it. Right umbrella pattern of the east:
`git show b563e3b:src/scenes/baqi/city-today.js`. `OUT=dist-medina node tools/build.mjs`, port 8226, one browser, scripts that end in about a minute. Log in places/baqi/briefs/PROGRESS.md.

## After M1 (accepted; the before/after pairs are very good)
**M1b first, small:** measure again and mend what you found: the Saudi east wall, the western sliding domes, the south court's lamp rows (with the picture's lean of 0.49 m a metre of height taken out, and a second source: OSM outline or plan04;
if they disagree, say so and leave it). The two opening views must stay as the photos. Lamp columns and a few far visitors in the new courts, within the budget. From the air: a lighter level for far umbrellas and fence, aim 8 ms.
Then **M2** as written above. The orchestrator also saw: the paving's red motif goes on under the new courts at one size (check in the satellite picture whether the north, west and east courts carry it at all); the stair pavilions are plain white boxes
seen from every court (that is M3, but if you pass them, they are the next thing). Stop with `M2 DONE`. Same rules. The 1910 map's names are already put right (outside only).

## After M2 (looked at; the new camera on day02's line is accepted: lamps and minarets fall as in the photo)
**Small fix first, then stop with `FLOOR DONE`** (M2 waits for it to go live): the hexagon paving is now the whole foreground of the mosque's opening view and looks drawn. `p2-aer02` (top right of it, enlarged) shows discs packed like a honeycomb, with small
pale stones at the meeting points, thin soft grey joints, a faint peach tint in only some discs and grey or white in the rest, each a little different; from eye height, `day02` shows hardly any of it, only polished marble with faint streaks and reflections.
So: far less contrast, no crisp peach blob repeated in each disc, varied tints, slab joints and veins inside the discs, the small stones between, fading into plain polish with distance and grazing angle. Compare day and night with `day02` and `night09` from the
opening view and `p2-aer02` from the air. Nothing else in this step. GPU no higher.

## Stage M3, go on from here (floor accepted, M2 and it are live)
As written above: the stair pavilions and escalator towers in their real, open form (they stand white and plain in every court), six red-roofed buildings, Bab an-Nisa and the missing doors, nearby mosques, streets and trees. If a fresh review
stands in places/prophets-mosque/reviews/2026-12-23-opus.md, put its worst findings for `today` before the far things. Small: from 2 m the marble's veins read as map contours (thin closed lines): make them broken, soft, of one direction a slab.
Same rules; before/after frames in .work/m3/. End with `M3 DONE`.

## Stage M3b, straight after M3 (independent scores of 06:43; reports in places/*/reviews/2026-12-23-opus*.md)
1. **First of all, for respect:** no visitor may stand in or on a grave, kerb or enclosure: (285, -12.5) stands in a grave wall. Test every figure of Al-Baqi, both eras, all its walk positions, against walls, kerbs and graves; list the result.
2. The broken ramp and hanging kerb stones at (300, -78); chandelier and ceiling panels through the south-west facade from (-150, -42); columns in two doorways; floating cornice from (-300, -60); loose beam from (-5, 140).
3. **Old mosque 5-7 m too far east of the Saudi building? (mosque finding 2).** Measure on the satellite picture with its lean, each thing at its own height, and on a second source; both minarets, Green Dome, White Dome, the south wall's
   corners at the foot. Move nothing before two sources agree; write the numbers in NOTES. If it is real, move the old block whole, with doors, floor, map, views and the 1910 state's shared points.
4. Bab as-Salam and the Saudi gates as real gate houses (gate01-03, p2-sal02).
5. Al-Baqi's wall by night: no even glow; its light must come from lamps that are there.
Same rules; frames in .work/m3b/. End with `M3B DONE`.

6. (from the look at M3) From the air GPU back under 8 ms: far lighter forms of pavilions, red buildings, trees and hotels, merged and culled; opening view of the mosque back to 6.0. Measure against 2422f13 in one run.
7. (from step M3b-A) The mosque courts' visitors: no walker through the new stair pavilions, columns, lamps or fences (three groups in the north, west and east courts overlap them); test as in Al-Baqi.

**Order now:** 6 (speed), 7, 3, 4, 5. Stop after each of 6+7, 3, and 4+5 is not needed: go through all, end with `M3B DONE`. Commit nothing.
   Point 6 also: time to the first picture (3.1-4.2 s live at 09:50, load 12-15; it was 2.1-2.8 s for 2422f13 at load 35): build the new parts after the first picture.

**News from the coordinator (09:51):** the brown night sky is a shared fault and is being mended in src/lib/sky: leave that folder alone, and for point 5 change only the wall's own light. New on origin/main (7da6ef6 to c057e01): better tile, marble slab,
gilding, muqarnas and mirror materials as options per material (src/lib/shrine/README.md, 23 Dec). Not for this step: they come with the next pass (old hall, Saudi halls, court floor), once merged here.
