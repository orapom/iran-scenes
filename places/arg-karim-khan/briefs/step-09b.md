# Step 09b: room walls, niches and doors (#40, and the doors of #38)

## Files
- New `parts/room-walls.js`: wide rooms get a mid-height shelf, blind niches between the ribs, framed panels, three niches on
  the back wall and a grey stone dado; the entrance passages a muqarnas cornice, a slot niche and small side niches.
- New `parts/room-door.js`: pine frames and one folded-back panelled leaf at every cross wall and talar side door.
- `materials/arabesque-paint.js`: a floral version for the painted niches (first room north and west, each side).
- `surfaces.js`: finish `limeDado`.

## Evidence
r0261, r0263 (shelf, niches, panels), r0255, r0362 (doors in line, dark grey-green dado about 1.1 m high), r0249, r0271, r0480
(passages: low flat ceiling on a small cornice, slot niche at the back), r0254, r0468 (red flowers among olive leaves).

## Measurements
Shelf 3.62 m (2.5 m above the floor), doors 1.24 x 2.2 m, passages 3.15 m high.

## Colours (mean sRGB)
Room plaster: r0362 143/114/84 (lamp and daylight), r0468 145/135/117 | after 134/119/100.

## Checks
Console clean. Every room, passage and talar reached in the walk test. GPU minimum 4-6.6 ms: `room-walls` alone is 390 000
triangles, nearly all in the passages' cornices. Step 11's patch cuts that to a quarter (see there).

## Still missing
- The recesses are framed relief, not cut into the wall. Exhibits and lamps come in step 13.
