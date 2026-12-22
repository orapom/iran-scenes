# Step 01r: court brick colour (answers step-01/REDO.md)

## Change
- `materials/court-brick.js`: brick 212/172/121 (was 206/172/127), lime joints 225/199/158 (was 226/210/184), brick-to-brick
  variation reduced by a quarter: honey-buff in sun and shade, joints no longer grey. New finish `courtInfill`: the same
  maps, slightly darker, for the infill of the blind arches.
- `sculta/interiors.mjs`: the east range's blind-arch infill and the wall behind its portal use `courtInfill` instead of
  the outer walls' orange-brown `brick`. `model.js`/`citadel.sculta` regenerated. `surfaces.js`: the new finish.

## Colours (mean sRGB of a patch)
| patch | photo | before | after |
|---|---|---|---|
| shaded pier | r0328 109/85/57 | 125/100/66 | 128/98/55 |
| shaded blind-arch infill | r0328 97/76/48 (panel), 100/79/56 | 113/77/26 | 114/80/50 |
| sunlit pier | r0103 192/150/101 to 215/181/116 | 220/184/136 | 224/180/123 |
| shaded south wing pier | r0328 109/85/57 (r0132 is over-exposed: 238/220/207) | 115/93/62 | 118/90/51 |
| night, east pier / infill | no photo of this wall at night | | 95/57/16, 85/45/14 |

All four ranges in one shot each, day and night: `n-`, `s-`, `w-`, `e-wing-rake`: one brick, no two-tone patches.

## Checks
Console clean. GPU minimum 3.3–4.8 ms in every view (`gpu.json`). Medians up to 7.5 ms: other renders were running on
the machine at the same time, so they are noisy; the change adds one draw call and no new texture.

## Still missing
- The real infill has a square brick grid with small vents (r0328): step 10 (#13).
