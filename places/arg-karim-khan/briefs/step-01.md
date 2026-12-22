# Step 01: courtyard materials (#24, #62)

## Split first (picture unchanged)
`surfaces.js` (400 lines) gave up its texture code to `materials/`:
- `materials/canvas.js` (canvas/texture helpers), `materials/masonry.js` (brick/ashlar/paving/rubble/flagstone generator),
  `materials/limewash.js` (the wash canvas);
- `materials/lime-plaster.js` (finish `lime`) and `materials/dado-stone.js` (finish `stone`), each with `meta` and a
  standalone `build()` returning the material.
Pixel diff of the split against the before shots (day, 7 views): 0 to 0.015 % of pixels differ (the moving flock only).

## Change
- New `materials/court-brick.js` (meta + build): two finishes, both drawn brick by brick, 1024 px per 4 m tile with a
  matching normal map:
  - `courtBrick`: pale buff brick, 0.21 × 0.05 m bricks, 60 courses per 4 m, pale lime joints;
  - `courtChevron`: the zigzag brick of the panel round each arch head (r0103): columns 0.115 m wide, bricks leaning
    45° one way then the other.
- `sculta/interiors.mjs`: the courtyard `bay` part is split into `bay` (piers up to the springing, 5.16 m, `courtBrick`)
  and `spandrel` (the panel from the springing to the top, `courtChevron`), same outline and arch cut as before. The
  east range's court-side portal wall (`gateSpandrel`) is `courtBrick` instead of `sand`. `model.js`/`citadel.sculta`
  regenerated.
- `lime` (talar and room walls) is now white lime plaster: tint 250/246/236, mottling at 55 % of the old wash.
- `stone` (dado bands, platform edges) is cream limestone 0xe2cfb8 instead of the dark grey 0x928e85.

## Evidence
r0103 (sunlit piers about rgb 205–218 / 170–180 / 115–130; zigzag brick panels round the arch heads; cream dado slabs
about rgb 210/180/142), r0132 (paler brick in shade, fine courses), r0105 (white talar plaster).

## Shots
`garden` (desktop + phone), explore `n-wing-bays`, `n-wing-rake`, `e-wing-front`, `talar-n-side`, day and night,
`-before`/`-after`. (`room-n-along` did not place, so its pair shows the set view only.) `compare.jpg`: rake (r0132),
bays (r0103), talar wall (r0105).

## Checks
Console clean. GPU (2560×1600, min/median ms): street 3.03/3.09, gate 3.31/3.41, garden 3.42/3.53 (night 3.43/3.47),
aerial 3.90/3.98, explore rake 3.17/3.31, talar 2.83/2.88 (`gpu.json`; one noisy garden-night median of 8.25 re-measured
at 3.47). Nothing to walk to: materials only.

## Still missing for these parts
- The zigzag panel has no plain brick border strip round it (r0103 shows a narrow straight-coursed frame) and the
  arch reveals take the same finish as the face.
- The platform (`floor`) and the forecourt still use the regular paving (forecourt flags are step 14).
- The parapet band above the bays is still `sand` (step 3 replaces it).
