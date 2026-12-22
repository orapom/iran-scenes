# Step 11: hammam decoration (#49, #50, #52, #53)

## Files
- New `materials/bath-ceiling.js` (out of `surfaces.js`): dark interlacing arabesque scrolls on cream round the light well, red and
  black diamond borders, instead of geometric strapwork. `sculta/hammam.mjs`: octagonal light wells, wider than before.
- New `parts/bath-column.js`: the four warm-room columns: twisted fluted shaft, octagonal foot, square capital in five rows of
  prismatic cells, a quarter of the height. The painted stripes and the small stepped capital are gone.
- New `parts/bath-relief.js`: tree, deer (one suckling a fawn), birds and flowers in white on dark, in a red and black diamond border,
  on the two walls between the deep niches; muqarnas hoods in the heads of the four niches.
- `parts/muqarnas-cornice.js`, `parts/room-walls.js`: coarse cells for the small passage cornices (correction to step 09b):
  the scene falls from 1.20 to 1.02 million triangles.

## Evidence
r0013, r0005, r0015, r0069 (dome and wells), r0057, r0015 (capital), r0027, r0042 (relief), r0044, r0004 (niches).

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| dome plaster | r0013 155/115/51 (tungsten light) | 140/127/108 (daylight from the well) |
| capital | r0057 113/104/98 | 93/80/66 |

## Checks
Console clean. GPU minimum 3.3-5.2 ms. Both halls reached on foot; the columns block walking.

## Still missing
- The net of painted bands between the niches and the painted cartouches of the warm-room vaults (r0042, r0005). The vase
  panels on the other walls are the older, simplified ones. Marble colours of the floor and pool.
