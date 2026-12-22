# Step 07: talar walls, ceiling cornice and shahneshin (#34, #35, #36, #37)

## Files
- New `parts/talar-walls.js`: the plaster dressing of the three talars (string course, blind niches, panels, small
  stalactite niches, door frames, ceilings), each talar in its own state. New `parts/muqarnas-cornice.js`,
  `parts/shahneshin.js`, `materials/pine-planks.js`, `materials/arabesque-paint.js`.
- `sculta/interiors.mjs`: the talars' painted bouquets, tile-like strips, crumpled cells and tall side doorways are gone;
  plain walls with a low door into the first door bay, and the front arch of the recess.
- `surfaces.js`: three talar plasters and their relief versions; much weaker mottling on all plaster (`lime`, `chalk`),
  whiter sky light in the talars. `materials/limewash.js` now tiles without a seam.
- `materials/column-stone.js`: hard-edged pits removed.

## Evidence
- Which talar is which: r0339/r0212/r0395 have the windcatcher's west talar with spiral columns and dark scrolls. r0168
  (same white awnings as r0479, titled north building) and r0112 lack the cornice and show roof beams: north. r0105
  (restored white, cornice whole, sun from the left): south. The last two are inferred.
- r0414: rings of concave cells, tips at the foot, painted crown. r0416: three niche bays per side wall, a panel over
  each, two rows in the cornice. r0112: low side doors, framed panels, small stalactite niches, string course at mid-height.

## Colours (mean sRGB)
| | photo | after |
|---|---|---|
| west plaster, shade | r0339 172/162/148 | 132/119/95 (deep recess), side walls lighter |
| north plaster | r0112 169/161/106 (green cast) | 167/150/121 |
| south plaster | r0105 white, 138/105/70 in warm reflected light | 188/173/150 side wall, 155/142/118 back wall |

## Checks
Console clean, GPU minimum 3.3-4.9 ms (`gpu.json`). Walk test: all three talars, rooms and passages reached.

## Still missing
- Individual scenes of the painting are a repeated scroll. The painted cells of the west cornice are only suggested.
  Furniture (ticket desk, show cases of r0112, r0395) is not modelled.
