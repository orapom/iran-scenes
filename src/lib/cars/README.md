# Cars and motorcycles of Iran's streets

`src/lib/cars.js`, one file per body here. Bodies are modelled in code after photographs from several sides (SOURCES.md), without makers' names or marks; plates cannot be read.
Every body is its own part in the viewer: `/parts/?part=shared/car-<kind>` (and `&night=1`).

```js
import { makeCars, carFleet } from '../lib/cars.js';
const cars = makeCars({
  parked: carFleet({ seed: 3, mix: 'city', at: [[x, z, yaw], ...] }),            // kinds and paints by seed; or your own list { x, z, yaw, kind, paint }
  driving: [{ line: [[x, z], ...], speed: 8, at: 20, kind: 'small', paint: 'white' }],
  ground: (x, z) => height,                                                      // leave out on flat ground
});
scene.add(cars.group);
// each frame: cars.update(t, dt, camera)      with the light: cars.applyColors(col, night, sky)      explore mode: posts: cars.posts
```

- **A car**: `{ x, z, y, yaw, kind, paint, dust 0..1, seed 0..1, steer, pitch, lamps, metallic, yellow, hidden }`. `yaw` 0 looks to +z. `paint`: a name of `PAINT` or any colour.
  `lamps: true`: its lamps are on by night although it is parked. `yellow`: a yellow plate. `hidden` may be changed at any time (`cars.cars[i]`).
- **Driving**: `line` of `[x, z]` or `[x, y, z]`; closed when its ends meet, otherwise the car starts again at the beginning, so begin and end the line out of sight. Wheels turn and steer.
- **carFleet**: `mix` is `'city'`, `'old'` (old quarters, small towns), `'village'`, or your own weights `{ small: 3, pickup: 1 }`; `full` 0..1 is the share of places taken.
- **Cost**: three grades per body, drawn by instances: `near` (15 m, at most `cap` = 8 at once), `mid` (45 m), far to `max`. One draw call per kind and grade, one more for the panes seen near.
  Lower `cap` and `mid` where the frame is tight; `shadows: 'near'` or `false`; `shade: false` drops the soft dark patch.
- **Look**: `mirror: { sky, horizon, ground, dust }` are the colours reflected in paint and glass, and the dust on it: give the colours of your street. By night the lamps of those driving glow
  and light the road before them.

## Changing over from a scene's own cars
1. Keep the scene's list of places. `{ x, z, yaw }` with yaw 0 to +z is the same as in most scenes: check one car against its bay. Replace the old call by `makeCars`.
2. Replace the kinds by the ones here, or let `carFleet` choose; pass the scene's ground function if the street is not level.
3. Hook `update`, `applyColors`, `posts`; delete the scene's own car files; compare the set views day and night, and the frame time, before publishing.

## Bodies
See the files; each has `meta` (sizes) and `spec` (length, width, height, wheelbase).

## Changes
- 23 Dec 2026: first version: the way of modelling, the material, parked and driving cars, lamps by night, the small saloon.
