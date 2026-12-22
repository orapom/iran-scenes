# Step 03: brick parapet above the eaves (#27), eaves brought level (#26 corrected)

## Files
- New `parts/brick-parapet.js` (meta + standalone `build(ctx)`): a vertical wall on the court wall line above the eaves,
  22 courses (1.49 m) plus two projecting cap courses, round all four ranges; the raised bricks of each lozenge are
  instanced geometry (standing out 5.5-7 cm), 14 wall runs in three meshes.
- New `materials/parapet-brick.js`: the courses, pockets and shadow of two patterns: `lozenge` (wings, east range) and
  `lattice` (over the talars).
- `parts/eaves.js`: runs level across the talars (was 1.4 m higher there), joists 0.5 m apart (was 0.78 m), a thin edge
  board instead of a deep fascia so the joist ends show, warm grey sheet edge instead of blue-grey.
- `sculta/interiors.mjs`: the old frieze under the roof line, the sandstone bands and the raised block over each talar are
  gone. `sculta/build.mjs`: the windcatcher's brick base goes down to the lowered roof. `sculta/roofs.mjs`: one roof level.

## Evidence and measurements
- r0102, r0395, r0105: eaves and parapet run level across talar and wings.
- r0327: brick length against course height gives the scale (93 px/m): lozenge pitch 4 bricks = 0.94 m, 13 courses high,
  two cap courses, small pockets on diagonals below each lozenge. The same scale and r0142 (11 joists over a 5 m bay)
  give a joist pitch of 0.5 m, not the 0.78 m of step 02.
- r0481: the face is vertical on the wall line, raised outline, rows of half-bricks between pockets, plain butt corner.
- r0102, r0395: over the west talar a finer net of diagonal slits. Used on all three talars (N and S not photographed).

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| sunlit | r0102 168/153/131, r0481 170/142/110 | 172/140/102 |
| shaded / low light | r0481 176/160/138 (bright shade), r0327 147/102/67 (dusk) | 126/102/72 |

## Shots
`garden`, `garden-phone`, `aerial`, `n-wing-rake` as before. `w-talar`, `e-range`, `corner-nw`, `n-parapet` use a free
inspection camera at eye height with the orange-tree leaves hidden (they block these views, #18).

## Checks
Console clean. GPU minimum 3.2-4.8 ms in all views (`gpu.json`), medians noisy (other renders on the machine).
Above head height; seen from every court walk.

## Still missing
- The pattern over the N and S talars is assumed equal to the west one; no hip joist at the eaves' corners.
- r0101 (east range) shows the diagonals below the lozenges as raised brick; here they are slits.
