# Step 02: wooden eaves on all four ranges (#26)

## Files
- New `parts/ranges.js`: the four court ranges in browser coordinates (face centre, direction along, direction into
  the court, half length) taken from the Sculta frames, and `basis()` to lay a part along a range. Later steps reuse it.
- New `parts/eaves.js` (meta + standalone `build(ctx)`; without runs it builds one 6 m sample run for the part viewer,
  the scene calls `build(ctx, courtRuns())`): wall plate, carved joists (one extruded side profile, instanced: a deep
  console at the wall, two scrolled steps, a square end), a cross beam at 56 % of the projection dividing each bay of
  the soffit into an inner and an outer coffer, boarded soffit, fascia with a drip moulding, board top and the modern
  sheet cover.
- New `materials/eaves-wood.js` (meta + build): orange-brown timber with grain and checks; the soffit coffer texture
  (boards parallel to the wall, a carved lozenge in the inner coffer, a small rosette in the outer one, scalloped
  edges).
- `sculta/interiors.mjs`: the four thin `trim` cornice bands the eaves replace are removed (wings at 8.35 m, talar at
  9.64 m, east range ×2). `model.js`/`citadel.sculta` regenerated.
- `arg-karim-khan.js`: adds the eaves after the Sculta assembly; calls the parts' `applyColors` hooks (`partHooks`)
  so the timber takes a warm glow at night, matching the floodlit court faces.

## Evidence and measurements
- r0337 (soffit from directly below): two coffers between each pair of joists, inner one with a lozenge, outer one
  with a rosette; five coffers across a ~3.6 m arch panel → joist pitch ≈ 0.72–0.78 m (0.78 m used, fitted to each run).
- r0103: projection ≈ 1.3 m, depth at the wall ≈ 0.45 m; eaves sit right on top of the bay panels.
- r0481: carved stepped joist ends, wall plate, sheet cover at the roof edge.
- r0105: the talar eaves are deeper (1.5 m used) and sit higher, over the talar front.
- Runs: wings joist top 8.72 m, talar 10.12 m. West and east runs span the full court width (72.8 m); north and
  south stop 1.3 m short at each end so the corners do not overlap. ≈ 330 m of eaves, 430 joists, +33 k triangles,
  +5 draw calls.

## Shots
`garden` (desktop + phone), explore `n-eaves` (looking up at the north wing), `n-eaves-below` (from 4 m out),
`n-wing-rake`, `e-wing-rake`, `corner-nw`; day and night. `compare.jpg`: soffit (r0337), corner (r0481), rake (r0103).

## Checks
Console clean. GPU min/median ms (2560×1600): street 3.15/3.31, gate 3.46/3.60, garden 3.69/4.08, aerial 4.01–4.42/
4.4–6.7 (medians on this machine were noisy during the run; minima all under 5 ms), explore rake 3.39/3.97, talar
2.91/3.09 (`gpu.json`). Above head height, so not a walking obstacle; seen from every court walk.

## Still missing for this part
- No diagonal hip joist at the four corners (r0481 shows one); the runs simply meet.
- The knot frieze still sits under the eaves (step 3 moves it above, as a brick parapet).
- The joists are one profile everywhere; the photos show some variety in the carving and painted traces.
