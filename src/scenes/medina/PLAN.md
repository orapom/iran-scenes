# Al-Baqi and the Prophet's Mosque as one world: the merge plan

Frame: `prophets-mosque/plan.js` and `baqi/plan.js` already share it (metres, x east, z south, origin 24.4672 N 39.6111 E).

| File | What |
|---|---|
| `world.js` | builds everything for one of two opening views; layers, updates, colours, explore |
| `views.js` | the two views: camera, heading, flock, phone framing |
| `light.js` | the one sun, environment, fog and colours; the shadow box that follows the eye |
| `city-plan.js` | the buildings: OSM first, the older estimates only where OSM has nothing; no overlaps, none in Al-Baqi |
| `court-plan.js` | the marble's outline, the walking bounds and the umbrellas, all clipped at Al-Baqi's outline |
| `mosque.js`, `baqi.js`, `hills.js` | the two halves and the hills |
| `sitemap.js` | both maps as one |

`baqi.js` and `prophets-mosque.js` keep id, label and address and call `world(ctx, view)`.

## Load order
1. Before the first frame: the mosque's outside, the marble, the city; Al-Baqi's ground, paths and wall (walking needs them).
2. View `baqi`: also the graves, the enclosures and its visitors. View `mosque`: these come after the first frame, in
   slices of at most about 20 ms.
3. Later (not done): the mosque's halls by dynamic import from Al-Baqi.

## Drawn from where
- Eye on the ground in Al-Baqi: no inner courts, court front, carpets, barriers, or walls facing west and north; no mirror. Beyond x 330 also light
  umbrellas and roof domes, and no lamps, court visitors or small domes of the old hall.
- Eye in the south court: as the mosque scene had it, and no graves or visitors of Al-Baqi (its wall hides them).
- In the air: everything.

## Walking
Two grids: `g` (the courts) and `baqi`. Their bounds overlap in a strip of about 10 m along the west wall; the paved way inside the
gate is in the ground of both, so the walk carries over there and flying crosses anywhere along the strip.
