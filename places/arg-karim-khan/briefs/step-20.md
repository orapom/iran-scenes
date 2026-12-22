# Step 20: lanterns, seats, bins, low posts and people on the square

## Files
- New `square-layout.js` (places), `parts/lantern-post.js`, `parts/square-furniture.js`, `parts/square-people.js`; `arg-karim-khan.js`. Pass 2's fix 2 gave the idea of
  the lamp and the walking area; everything is built again from close photos. `src/lib/people.js` is used as it is on origin/main, nothing copied.
- SOURCES (twelve photos of the square, with their pages), README, NOTES. The photos lie in the git-ignored `refs/`.

## Evidence
Lanterns: 051 (close), 003, 021. Seats: 049, 017, 016, 071. Bins: 017, 051. Low posts with wires: 001. People: 051 (about 14 in view), 071, 020, 021.

## Measurements
36 lanterns, 3.75 m, lanterns 0.76 m apart, about 12 m from one to the next (mapped by eye, within 3 m). 16 pairs of seats of 0.5 x 0.5 x 0.46 m. 7 bins of 1 m. 16 low posts of
0.78 m. 24 people walking or standing and 6 sitting. From the street view no lamp, tree or person stands before the tower; the nearest lantern stands before the wall.

## Colours (sRGB)
Iron 1/0/0 in shade against 21/22/25 (051) and 29/34/21 (003), both hazier exposures; seats in shade 112/99/80, in photo 017 129/125/107; bins 46/52/62, dark navy as in 017.
Night: warm white lanterns, no real lights; the walls' own light unchanged.

## Checks
Console clean, day and night, desktop and phone. Walk test: the gate, approach, east, south and back walks reached; posts, seats and bins are walked round.
GPU minima 4.9-5.5 ms (street, gate, square), aerial 7.4-8.8 with the machine at load 25-50. +63,000 triangles, +12 draw calls.

## Still missing
- The people's faces and gait are the library's. The horse carriage and the statue seen in some photos are left out.
- The lamps' light on the paving is faint; adjusted in step 21.
