# Masjid al-Haram, refinement: the pilgrims (22 Dec 2026, pass 3)

Read first: places/masjid-al-haram/briefs/2026-12-22-sections-common.md (rules, frame, building, looking, publishing:
all of it applies, except that everything described there as an empty section is now BUILT and live: you refine existing
part files instead of filling a folder), then places/masjid-al-haram/reviews/2026-12-22-codex.md (the review you answer;
score 3/10 for realism: the goal is that this part reads as a photo), README.md and CHANGELOG.md of the place.
The set view (the opening frame, 1280x800, 2560x1600 and phone 375x812, day and night) matters most, then the walking eye.
Put before/after pairs beside reference photos and judge honestly; go on until a photo comparison holds.
Your files, and only these: src/scenes/masjid-al-haram/pilgrims.js, tawaf-near.js. New files for new things are welcome beside them (one thing per file, `meta` + `build`).
Keep every export other files use. Two other workers are editing the other parts at the same time in this same worktree:
never touch their files, never run git checkout/stash/reset/add.
Your port: 8311. Your build folder: dist-mah-crowd. Notes: places/masjid-al-haram/notes/crowd.md. Log: places/masjid-al-haram/briefs/2026-12-22-crowd-progress.md.

## Build
1. The 20,000 far figures (pilgrims.js) read as posts with floating heads. Give them real silhouettes for the distance they
   are seen from: shoulders and neck, the rida over the left shoulder with the right one bare (men in ihram), the izar's hem,
   legs and stride, arms; women in abayas (black, dark blue, brown, white) with a proper head and veil outline; heights,
   builds, skin and cloth tones varied; two or three shapes per kind, not one.
2. Contact shadows under them (cheap: baked into the floor or a blob per figure), so they stand on the marble.
3. The flow: dense and irregular near the Kaaba, looser outward, small groups, gaps, people crossing in and out, no visible
   rings or lanes; the crowd presses at the Black Stone corner and the door; the Hijr's people stand and pray in rows
   toward the wall. Anticlockwise always. The outer court has standing, sitting and praying people facing the Kaaba.
4. Night: the floodlit marble lights them from below and the masts from above, highlights on white cloth, shadowed sides.
5. The join between near library people (tawaf-near.js) and far figures must not be seen while walking: the same dress,
   sizes, colours and light at the hand-over distance; no figure pops or stands inside another; none walks through the
   visitor's eye (keep about 0.6 m clear).
## Cost
The far crowd costs too much: 2.0 M triangles in the set view for the whole scene, 4.2 M walking in the mataf. Use two or
three levels of detail by distance and cull what is behind the eye (chunks round the ring). Target: set view crowd at
most 0.8 M triangles, walking on the mataf the whole crowd at most 1.5 M, both looking better than now. Report ms before and after.
