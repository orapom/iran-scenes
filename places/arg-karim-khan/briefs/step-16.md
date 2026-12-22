# Step 16: the bath's band net, motifs and marble (#48-51, #53, #54)

## Files
- New `parts/bath-bands.js`. Changing hall: double rows of diamonds along every arch, crossing into lozenges, those on the corners filled with
  flowers; bands down the corners; flower tympana on the four small sides; a framed arch and crossing bands on the back walls of the four bench
  niches. Warm room: framed bays with the heart and crescent palmette; zigzag bands and ewers in the corners of the nine vaults.
- New `materials/bath-paint.js` (bands, flowers, palmette, ewer) and `materials/bath-marble.js` (floor, dado stone, flagstones).
- `parts/bath-relief.js`: the deer panel redrawn denser with its trellis, and moved to the back walls of two facing bench niches, where r0042 and r0044 show it.
- `sculta/hammam.mjs`: the older vase panels are gone; finishes of its own for stone, floors, bands and water; the warm room's flagstones apart from
  the marble. `assembly.js`, `surfaces.js`, `arg-karim-khan.js`: those finishes, and the new floor in explore mode.

## A correction to step 11
The muqarnas hoods of step 11 are removed: r0044 and r0042 show smooth niche vaults crossed by painted bands, no cells.

## Evidence
r0042, r0044, r0004, r0082 (changing hall); r0005, r0059, r0015, r0021, r0069 (warm room).

## Colours (mean sRGB, day)
| | photo | before | after |
|---|---|---|---|
| hall floor | r0044 54/56/44 shaded, 96/97/97 and 109/113/108 lit | grey-blue | 79/77/71 |
| dado and benches | r0044 79/81/69 | brown | 84/79/65 |
| basin water | r0044 38/36/30, 36/40/34 | teal | 49/53/34 |
| warm-room floor | r0005 177/145/109 (tungsten); grey in daylight, r0059 | blue-grey | 136/121/106 |
| bands and grounds | r0044 about 60 dark, 200 light | purple-black | dark brown-grey on cream |
Plaster keeps its colour; in r0005 it looks ochre under tungsten lamps, in r0044 and r0059 grey-white.

## Checks
Console clean. GPU minimum: bath 3.6 day, 3.7 night; warm room 4.2 day, 4.1 night (a second run: 4.9-5.1 and 5.5 with the machine loaded by other work;
medians are not usable). Both halls reached on foot, as are all other rooms.

## Still missing
- Which niches hold the tree is read from one photo; the second tree and the plain frames opposite are inferred. In r0044 the lower third of
  one tree is lost plaster: not shown.
- The small sides are narrower than the bench sides in the photo; the model's octagon has eight equal sides. The basin's coping is not rounded.
- The net is painted flat; in the building it follows shallow folds of the plaster.
