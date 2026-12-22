# Step 14: the site map

Made on origin/main (92e96bb) with every step patch applied, in the worktree `wt4b` (the first one, `wt4`, only served for testing step 12b).

## Files
- New `src/scenes/arg-karim-khan/sitemap.js`: 93 built areas (square, footing, towers, walls, gate, hashti, court, beds, channel and pools, three
  talars and shahneshins, every entrance, room and corner hall, east rooms, small courts, bath, roofs, wall-walks) and, grey, what is not
  built: tower interiors, the small upper rooms, five roof stairs, the bath's furnace, the town. Computed from `wing-layout.js`.
- New `sitemap-around.js`: buildings and main streets from OpenStreetMap (ODbL 1.0). `arg-karim-khan.js`: the `sitemap` hook.
- `places/arg-karim-khan/` README, NOTES, SOURCES and the scene README: parts, gaps, frame time, the map's fit to the earth.

## Fit
Four tower centres against OpenStreetMap: `north` 309.74, residuals 1.8-3.5 m. The scene README's 142 degrees for the east axis was wrong: 130.

## Checks
- `check(sitemap)`: no problems. `check-places`: no failures.
- Every built area activated on the full map, desktop and phone: 77 of 93 land inside the area, on foot, on the right floor. The other 16 are
  water, walls, towers, the windcatcher, the footing pit and the hot reservoir, where one lands standing beside them on purpose.
- Pointer clicks and taps tried on two built areas (hashti, warm room) and two unbuilt ones ("not built yet"), desktop and phone.
- Marker, view cone and floor follow on the ground and on the roof (shots `map-mini-*`, `map-roof-*`), day and night. Console clean.
- On this engine: stair, roofs and all four wall-walks connected; GPU 3.6-4.9 ms minimum, medians up to 5.0 (`gpu.json`).

## Still missing
- The altitude (1490 m) is approximate.
