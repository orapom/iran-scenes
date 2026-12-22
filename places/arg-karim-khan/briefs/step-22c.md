# Step 22c: parked cars round the citadel
**Changed:** new `parts/town-cars.js`; import and one name in `arg-karim-khan.js`. Nothing else.
- 90 plain saloons, 4.4 x 1.7 x 1.45 m, one instanced mesh: **1 draw call, 354 triangles each, 31,860 in all** (measured: +1 call, +31,860 in every view; `calls.txt`).
  Wheels, dark glass, lamps, door seams, blank plates; no marks, badges or writing. The lamps are not lit at night.
- Along the mapped streets and the roundabout's edge, parallel to the kerb on the road side, nose the way traffic drives on the right.
  All corners are at least 0.23 m inside the kerb, the closest two cars are 6.2 m apart centre to centre, the farthest is 199 m out (`check.txt`).
  None on the square, on its two own streets, in the bend, near a crossing or where a street ends.
- Paints: about 40 % white, 24 % silver, 18 % grey, 18 % dark. No shadow map: a dark patch lies under each car.

**Evidence:** pass 2 photo 020 shows white, silver, grey and dark saloons standing along the north street. The number, places and shares of paint are JUDGED.
Streets are OpenStreetMap's; traffic direction was read from the order of the mapped lines, not checked in photos.
**Colour (mean sRGB, small crops, `colour.txt`):** photo 020: white 173,167,153; silver 107,96,89; grey 90,84,85; dark 20,18,18.
Scene: white, rear 126,126,128; silver, shaded side 92,93,96; grey, rear 67,64,60. The light and the faces differ, so these are only a rough match: all are near neutral,
and the scene's white and silver are a little cooler than the photo's. Only ONE photo was sampled, not two; the dark paint was not sampled in the scene.
**Pixels (change over 12/255; same page, cars hidden against shown; `pixels.txt`):** aerial day 0.198 %, night 0.082 %. Street view: no car appears in it; the 0.14 % (day) and
0.10 % (night) are the walking people, as a control with the cars hidden both times gives the same (0.14 %, 0.10 %).
**Checked:** aerial, street and two close views (`near`: from the road; `pavement`: from the pavement), day and night; console clean.
**Not checked:** GPU time (not run, as told; the aerial was already over budget as measured in 22b, so measure both together on a quiet machine); phone; gate, footing and
garden views; explore mode (the cars stand outside its walking bounds and have no collision posts of their own).
**Missing:** the photo's cars stand on the square's own north street, which this step leaves empty, as told to keep the square clear: a few there would be the best-founded
next addition. One body shape only. From close by, the town's trees and buildings are still coarse. No CHANGELOG, README or site map entry.
**Seen in 22b, not touched:** the part viewer warns about `parts/town-lamps.js`: "budget.tris must be a positive number" (it is 0). Setting it to 1 would clear the warning.
`compare.jpg`: left before (22b), right after; last row is photo 020. The `.png` files are the lossless shots behind the pixel counts and can be deleted.
