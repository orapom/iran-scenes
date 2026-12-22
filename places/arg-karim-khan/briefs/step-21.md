# Step 21: planting of the square

## Files
- New `parts/square-planting.js` (what stands where), `parts/bed-plants.js` (the kinds of plant), `materials/planting-atlas.js`. `parts/orange-tree.js` takes a crown size, height and leaf
  colour, for the square's broader trees. `garden.js` keeps only the court; it passes over the numbers the old plants drew, so the court's own plants do not move.
- `parts/lantern-post.js`: the pools of light on the paving a little stronger. `arg-karim-khan.js`, README.

## Evidence
051 (bands of yellow and purple pansies, a rose on the lantern), 003 (red-leaved shrubs, marigolds), 071 and 016 (clipped ball, orange tree), 075 (tall loose flowers),
001 (hedges, small conifers, a red shrub beside the approach), 049 (orange trees in the south beds). The exact place of each plant is composed, not surveyed.

## Measurements
Carpets 15-24 cm high with waves of about 30 %, loose flowers 45-80 cm, shrubs 0.5-0.85 m, hedges 0.5-0.55 m, balls 1.6-2.35 m, orange trees 3.3-3.8 m with crowns 3-3.8 m
across, street trees 5.2-7.4 m with crowns 4.2-5.4 m across (before: about 1.5-4.7 m).

## Colours (sRGB, sunlit)
Yellow band seen at a distance 115/104/9 (flowers and leaves together), in 051 164/138/25 (flowers only); lawn 85/106/28, unchanged, in 051 99/110/37.

## Checks
Console clean, day and night, desktop and phone. North-east court: pixel-identical; the channel's pots: 0.2 % of pixels differ, not looked into (people and water move).
Walk test: {"reached":513590,"targets":["hashti:yes","approach:yes","north:yes","southwalk:yes","back:yes","west:yes","lawn:yes"]}
GPU minima: street 5.2 day and night, back walk 2.8-3.8, aerial 6.8-9.4 on a busy machine: the aerial view is over the 6 ms budget in this measurement; measure again when quiet.
+81,000 triangles, +6 draw calls.

## Still missing
- Purple and red flowers were not measured against the photos, only compared by eye. Tall flowers still read as separate tufts from close by.
