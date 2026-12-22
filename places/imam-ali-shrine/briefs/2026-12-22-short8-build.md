# Build notes of the eighth short pass, 2026-12-22

# r: the courtyard's bays (arcade.js, arcade-sheet.js, arcades.js)

1. Spandrels alike: DONE for the north side, INFERRED elsewhere.
   - Three colourings after a02: white with slate leaves, cobalt with orange scrolls, ochre with dark ones. Order on the north side as in
     a02: the two wooden screens white and cobalt, ochre on either side, then white; above, white over white and ochre over ochre.
   - Guesses: the storey above the cobalt bay (a banner covers it in a02) is ochre. The south, east and west sides run on in the
     same order of three; no photo I opened shows their order (a03 is too dark to tell). Beyond the bays a02 shows, the north side too.
   - One sheet with the three bays side by side (`paintBays`, `BAY_TINTS`; `tint` in `allBays()`): still one mesh, no extra draw call.
   - The blue roundels in the courtyard's spandrels are gone (none in a02). The shrine's own faces and Sahn Fatimah keep theirs.
2. Band between the storeys: DONE. Slate and ochre in place of cobalt and white. The crowning band is not changed.
3. Ground-floor windows: DONE. After c12: a frame, one middle post, a rail where the arch begins, 12 thin upright bars.
   The bars are timber-coloured (dark in c12); their number is approximate, not counted.
Also changed, not in the job: the narrow panels between the bays are now grey-blue knots on cream (a02, c12), not blue-grey with
cream lines. NOTES.md line 36 says "grey-blue strips between bays"; to undo, the `ground`/`line` in the loop under "the narrow panels".

Numbers, before -> after (view 1 / view 2 / set view)
- Calls: 103 / 150 / 391 -> 103 / 150 / 391 (the set view gives 310 or 391 from shot to shot, before and after).
- Triangles in view 2: 522,875 -> 523,685. In the other two views moving people change the count more than this work does.
- Sheet: 1536 px for one bay -> 3 x 1152 px (phone 768 -> 3 x 512). So about 1.7 times the texture memory (colour and relief), and
  25% fewer pixels per metre (33% fewer on the phone). No blur seen in view 1.
- GPU, set view 2560x1600: least 4.6 ms, median 6.2, at load 302. No GPU time taken before the edits, so no comparison.

Looked at: both views and the set view, day and night, beside the shots before; the north side by day; phone set view by day.
By night the courtyard tile is as before in brightness, the cobalt bays darker than their neighbours.
Every shot, before and after, reports one 404 error; not looked into.

Not checked: GPU time of the two courtyard views, phone at night, phone in the courtyard, walking (openings and walls were not moved),
the part viewer (the "arcade tile" part now shows three bays on one sheet).

Last build: dist-ali-r, 17:03, holds the final state of the three files. Copies from before: bak-r/. Shots: r-0* before, r-2*, r-3*n*, r-4* after.

DONE r

# s: tomb chamber light and mirrors, zarih grille
Files changed: context.js, rawda.js, zarih.js (originals in bak-s/; steps in s-step1..3/). Judged against d08, d11, d13.

1. Tomb chamber: PARTLY (clearly better than before; s-0b before, s-3b and s-4f after).
   - Light by place (`chamberShade` in context.js): full from about 7.6 m up, down to about 0.4-0.5 at the floor, less again
     in the corners. On the mirrors, dado, cobalt bands, corner medallions, doors. Acts only inside the chamber, so the same
     stone elsewhere keeps its light; the zarih's foot and the floor are not darkened. The factors are judged by eye.
   - Mirrors: the repeated star strapwork is gone. The walls are lozenge fields 0.5 m across with dark seams, each laid at
     its own angle, in pieces of 7.5, 5 or 3.4 cm (before 3.6 cm), each field bright or dark by its own chance; stronger tilt.
     Field and piece sizes are judged by eye, not measured.
   - Lunettes: more contrast from piece to piece, still white and the brightest part of the recesses.
   - Left: the recesses' soffits are still flat (d11 has deep star facets there); near the camera the pieces look like plain
     grey triangles; the cobalt bands darken only a little; no star pattern on the walls now (d08, d13 show some).
2. Zarih grille: DONE as silver level rails with the green kept (s-0a before, s-3a after).
   - Rails silver instead of near black, 9 mm high instead of 13, 6 mm further forward. They run THROUGH the rows of knobs,
     where the dark bars were, not between them as the job says: there they would cut each green opening in half.
   - Green behind a little brighter (#06b84e to #06c454). Compared by eye, the green was not measured.

Numbers: I added no geometry. The shots show 545,531 before and 546,341 after (chamber), 512,267 and 513,077 (near the
zarih): +810 in both; I think it comes from the others' files in the same build, not proven.
GPU, one view (0,1.7,6.2 to 0,4.6,-3), after only: least 4.54 ms, median 5.35 ms, machine load 366; no before value.
Seen in the last build: chamber from the front by day, on a phone by day, riwaq by day (nothing wrong seen there).
Seen one step earlier, before the last lunette change: corner view, near zarih, set view by day, chamber by night.
Only console message: one 404, there before the edits too.
Not checked: glitter or shimmer while moving, DPR 1, the part viewer, GPU before against after, set view by night.

DONE s

# t: clock tower, minaret shafts, corbel (2026-12-22, 16:58-17:06)
Files: clock.js, minaret.js, context.js (shaftGold only, plus its new helper fromAfar just above it).
context.js was also being edited by another builder (chamberShade, mirrorBlue, fields): do NOT restore bak-t/context.js whole.

1. Clock tower (c01, e04): DONE
   - Rail: the 48 uprights are gone; on each side two round posts with ball caps between the lantern posts, and two level bars.
     Lanterns on a stouter post, widening upwards to a rim. Post height 0.68 m and bar heights judged from e04, not measured.
   - Belfry: pointed heads and thin columns replaced by eight round-headed openings between slim flat piers, flush with the dome
     (gap of sky between ring and dome closed); four timbers across the openings under their heads; the green night tubes follow the new arches.
   - Finial with collar, ball and knob instead of a plain spike. The emblem on its tip (c01) is not made.
   - Dials and the two lines of text untouched.
   - Not done: c01 seems to show more than one bell, ours has one; the lamp cluster at the finial's foot; the cornices' cells.
2. Minaret shafts from the set view: DONE, lower shaft still a little deeper than the dome
   - Day only, fades in between 25.5 and 30 m from the eye. Mean sRGB in the set view, before -> after:
     left shaft 106,69,7 -> 153,105,24; right 109,71,8 -> 157,108,26; upper shaft 153,105,15 -> 180,131,42; dome 180,140,56; front 147,99,9.
   - Near view (42,2.6,0): the shafts compare as unchanged except a very faint difference at their tops (past 25.5 m).
     The corbels there do change (point 3).
3. Corbel (e20): PARTLY
   - Cups folded from six flat strips with sharp ribs and more pointed mouths; dark upright joints between the plates.
   - Left: e20's cups are narrower and its ribs thinner; ours are still wide.

Triangles, set view: 859,874 before, 843,884 after (visitors move between shots, so the difference is not all from this work).
Views checked: clock day/night, belfry from below, corbel day, near day, set day/night. The finial came last: seen by day only.
Console: one 404 in every shot, also before the first edit; not looked into.
Not checked: GPU time (no --gpu run; frame times here are noise, machine load 60-240), phone, corbel close up by night, the
part viewer, walking in explore mode.
Last build: dist-ali-t, no errors. Shots: t-0-* before, t-4-set, t-3-corb, t-3-near, t-5-*, t-6-bel after.

DONE t
