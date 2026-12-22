# Step 04: talar columns and lintels (#33, #37)

## Files
- New `parts/muqarnas-capital.js`: rows of concave hexagonal cells from a round shaft to a square abacus (own sizes can
  be passed in; step 11 reuses it for the bath).
- New `parts/talar-column.js`: six columns. North and south: smooth tapering stone. West: weathered wood with a spiral
  rope of 16 flutes, upright over the lowest metre above a band of leaves.
- New `materials/column-stone.js` (faint painted flowers), `materials/column-wood.js` (splits, beetle holes) and
  `materials/night-glow.js` (night wash and an uplight at the column feet for the court's runtime parts).
- `sculta/interiors.mjs`: the dark lathe columns, their beam blocks and ashlar bases are gone; the lintel is a plastered
  soffit at 7.93 m with a brick face (N, S) or a red-brown timber face (W). `surfaces.js`: finish `eavesWood`.
- `arg-karim-khan.js`: adds the columns and a walking obstacle (0.42 m) at each.

## Evidence and measurements
- The inventory says stone everywhere. The photos show two kinds: r0105 and r0112 smooth pale stone; r0339, r0212, r0395
  (the west talar: windcatcher above it, r0102) spiral shafts that are clearly wood (splits, knots, beetle holes).
- The two west shafts mirror each other: rising to the right on the north one (r0339), to the left on the south one (r0212).
- r0112, r0395: spacing 0.48-0.50 of the 12.8 m opening: 6.2 m between centres (was 5.6). Foot 0.70 m, head 0.52 m.
- r0105: capital 1.1 m with four rows of cells, abacus 0.84 m, flush under the lintel face. No base blocks (r0112, r0168).
- r0168 (night): small warm floodlights at the column feet, fading up the shaft.

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| stone shaft, sun | r0105 226/215/191 | 163/142/111 half shade (r0105 shaded 163/152/131) |
| wood shaft, shade | r0339 113/102/103 to 151/145/152, r0102 159/138/115 | 125/99/80 |

## Checks
Console clean (`close.log`), GPU in `gpu.json`. The columns block walking; the way round them stays free.

## Still missing
- Whether the north and south shafts differ from each other is not known. The pointed panels at the capitals' foot
  (r0105) and the carved leaf band in full relief.
- The opening itself is still 12.8 m wide; the conservation study's plan gives 9.3 m (N, S) and 10.7 m (W). Step 5 rebuilds
  the bays on the plan and moves the columns with them.
