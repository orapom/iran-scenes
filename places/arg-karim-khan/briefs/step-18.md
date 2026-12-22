# Step 18: orange trees, flags of the court (#18, #21; #58 and #59 were already open)

## Files
- New `parts/orange-tree.js`: the 242 trees at their old places; slanting stems from a low fork, crown a shell of 62 leafy sprigs lit as one round body.
  Taken out of `garden.js`, which passes over the numbers the old crowns drew, so every other plant stays where it was.
- New `parts/court-flags.js` and `materials/worn-flag.js`: each flag is its own stone (about 3,800), with earth and grass in the joints. The court is cut out of
  the outer square, whose paving is unchanged.
- `arg-karim-khan.js`: both parts, and the flags as walking ground. README and NOTES of the place.

## Evidence
Trees: r0102, r0124, r0140, r0101. Flags: r0103 (courses along the wing, grass in the joints), r0132, r0149 (irregular, chipped, cracked), r0140 (the two
courses of long flags beside the channel). #58 and #59: both courts reached on foot since step 12a, checked again.

## Measurements
Crowns 3.0-3.8 m across, from 1.7-2.0 m up to 4.15-5.1 m; before 3.4-5.1 m across, from about 1.3 m up. Flags 0.62-1.15 x 0.75-1.6 m, walks 0.7 x 1.1-2.1 m;
joints 1.5-5 cm; heights differ by about 1 cm.

## Colours (sRGB)
| | before | after | photos |
|---|---|---|---|
| flags, sun | 227/208/186 | 191/171/152 | r0149 172/156/142, r0140 147/136/139 (hazy), r0103 154/116/77 (evening sun) |
| flags, shade | 94/89/85 | 88/83/80 | r0132 90/105/113 (blue cast) |
| crowns, garden view | 41/63/2, 46/67/3 | 34/52/3, 42/61/4 | r0140 78/94/18, 81/98/23 (brighter exposure) |
Red to blue of the sunlit flags: 1.26 after, 1.21 in r0149. The leaves' own colour is the old one; the crowns come out about 12 % darker because the gaps show.

## Checks
Console clean, day and night, desktop and phone. Walk test: talars, hashti, plaza, both halves of the orchard and both small courts reached.
GPU: the machine was shared with several other jobs (load 20-30), so times swing by a factor of two from run to run. Minima of the runs, before / after: garden 5.6 / 5.6 ms,
rows 4.7 / 4.4, north front 4.9 / 5.5, aerial 5.2 / 5.8. Measured again at 08:13 (load 6-10, still shared, two runs each), minima
before / after, day and night: garden 5.8, 6.1 / 5.6, 6.3; aerial 6.6, 6.9 / 6.9, 5.9; rows 3.7, 3.9 / 4.5, 4.6; north front 5.4, 5.5 / 4.6, 4.7. The aerial (day) and
the garden (night) are slightly over 6 ms, as they were before this step. +207,000 triangles, +3 draw calls.

## Still missing
- No fruit on the trees; the lawn under them is shaved grass where some photos show bare earth.
- The bed edging in the court is still orange brick.
