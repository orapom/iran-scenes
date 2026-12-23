# Al-Baqi and the Prophet's Mosque as one world: the merge plan

Frame: `prophets-mosque/plan.js` and `baqi/plan.js` already share it (metres, x east, z south, origin 24.4672 N 39.6111 E).

| File | What |
|---|---|
| `world.js` | builds everything for one of two opening views; layers, updates, colours, explore |
| `views.js` | the two views: camera, heading, flock, phone framing |
| `light.js` | the one sun, environment, fog and colours; the shadow box that follows the eye |
| `city-plan.js` | the buildings: OSM first, the older estimates only where OSM has nothing; no overlaps, none in Al-Baqi |
| `court-plan.js` | the marble's outline, the walking bounds and the umbrellas, all clipped at Al-Baqi's outline |
| `mosque.js`, `baqi.js` | the two halves |
| `open-land.js`, `east-site.js` | the open ground round the courts, where no invented block may stand; the eastern enlargement's unfinished frame |
| `hotels.js` | the hotels round about, five types; one mesh, window patterns in the mosque's shader (kinds 40-48) |
| `west-masts.js` | the tall lamp masts of the western court |
| `ridge.js`, `ridge-data.js`, `dem/make.py` | the mountains: true distances, drawn in the last bit of the depth range |
| `cast.js` | shadows of standing visitors, for the stored shadow map only |
| `shaders.js` | the first picture's shaders, asked for together |
| `slices.js` | work spread over the frames after the first |
| `sitemap.js` | both maps as one |

`baqi.js` and `prophets-mosque.js` keep id, label and address and call `world(ctx, view)`.

## Load order
1. Before the first frame: the mosque, the marble, the city, Al-Baqi's wall. View `baqi`: also all of Al-Baqi. View `mosque`: also the visitors of
   the court.
2. After the first frame, in slices of at most about 20 ms (`slices.js`): view `mosque`: Al-Baqi's ground, paths, enclosures, graves and visitors; view
   `baqi`: the court's visitors. Explore mode asks for its ground through `made()`, which finishes the rest at once.
   In both: the mosque's rooms, the fence, the ground outside it, the eastern site, the escalators, the red-roofed buildings, the small mosques, streets and trees.
3. Shaders (`shaders.js`): asked for all together in the first `update()`, and once more in the second for what the sky shows; the engine's warm-up
   (`src/warm.js`) makes the rest later and does not repeat these.
4. No dynamic import: the whole scene is about 120 KB compressed, the rooms about a tenth of it, and from Al-Baqi the far half is the view itself.

## Drawn from where
- Eye on the ground in Al-Baqi: no inner courts, court front, carpets, barriers, or walls facing west and north; no mirror. Beyond x 330 also light
  roof domes, and no lamps, fence, court visitors or small domes of the old hall.
- Umbrellas (`fields` in `prophets-mosque/umbrellas.js`): up to 72 full ones within 120 m of the eye, the others light; those the mosque hides are left out (HIDE in `mosque.js`).
- Eye in the south court: as the mosque scene had it, and no graves or visitors of Al-Baqi (its wall hides them).
- In the air (over 25 m): everything, without the marble's mirror. Over 40 m light forms stand in for the Saudi walls and gates, the pavilions, the red buildings, the trees and the sliding domes
  (`userData.air`, pairs of full and light; `PAIRS` in `mosque.js`). Pavilions and the fence's piers choose their form by distance (`look`).

## Walking
Four grids: `g` (the courts, the halls, the stairs down and the moving stairs), `roof`, `plaza` (the small mosques, west of the gates) and `baqi`. The marble and the city's ground have holes
over the 36 stair wells (`wells` in `stair-pavilion.js`); the moving stairs end on the deck, where the walk goes over to `roof`. The bounds of `g` and `baqi` overlap in a strip of about 10 m along the west wall; the paved way inside the
gate is in the ground of both, so the walk carries over there and flying crosses anywhere along the strip.
