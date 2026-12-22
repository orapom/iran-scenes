# Step 06: carved stone dado (#28)

## Files
- New `parts/carved-dado.js`: about 150 separate slabs (one mesh) along the foot of the three wing fronts and the talar
  platforms, with open joints, 3-4 cm proud of the brick; coping and column blocks on the talar fronts.
- New `materials/dado-slab.js`: one sheet (colour + normal) with the three carvings: lozenge medallion under a cusped frame,
  the lying drop with a fluted crest, the lobed niche; plus a plain piece.
- `sculta/interiors.mjs`: the plain `stone` band blocks behind are gone.

## Evidence and measurements
- r0215: a window bay is three slabs, about 1.2 / 1.8 / 1.2 m: lozenge, drop, lozenge. r0482: the drop close up.
- r0479, r0426: pier slabs with a lobed niche beside each flight of steps. r0112: talar front with blocks under the columns.
- Height 1.10 m (r0479 against the 2.9 m opening).

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| sunlit | r0426 224/191/157 | 224/190/152 |
| shade | r0215 185/173/162 (cool white balance) | 149/124/99 (`w-talar-front`, deep eaves shade) |

## Checks
Console clean. GPU minimum 2.8-5.8 ms (`gpu.json`), medians noisy (machine under heavy load). Slabs block walking as the wall did.

## Still missing
- Which slab carries which carving is known for a few bays only; the sequence of r0215 is repeated. Individual breaks
  and the brick/pipe line at the foot are not modelled.
