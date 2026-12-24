# Cars and motorcycles of Iran's streets

`src/lib/cars.js`, one file per body here. Bodies are modelled in code after photographs from several sides (SOURCES.md), without makers' names or marks; every one has a real kind of number plate (see Plates).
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
  `lamps: true`: its lamps are on by night although it is parked. `plate`: the kind of its plate (see Plates; `yellow: true` is the older way to say `'public'`). `hidden` may be changed at any time (`cars.cars[i]`).
- **Driving**: `line` of `[x, z]` or `[x, y, z]`; closed when its ends meet, otherwise the car starts again at the beginning, so begin and end the line out of sight. Wheels turn and steer.
- **carFleet**: `mix` is `'city'`, `'old'` (old quarters, small towns), `'village'`, or your own weights `{ small: 3, pickup: 1 }`; `full` 0..1 is the share of places taken.
- **Cost**: three grades per body, drawn by instances: `near` (15 m, at most `cap` = 8 at once), `mid` (45 m), far to `max`. One draw call per kind and grade, one more for the panes seen near.
  Lower `cap` and `mid` where the frame is tight; `shadows: 'near'` or `false`; `shade: false` drops the soft dark patch.
- **Look**: `mirror: { sky, horizon, ground, dust }` are the colours reflected in paint and glass, and the dust on it: give the colours of your street. By night the lamps of those driving glow
  and light the road before them.

## Plates
```js
makeCars({ ..., plates: { city: 'kazerun' } });                      // or { province: 'yazd' }, { province: ['fars', 'bushehr'] }, { codes: [63, 93] }
makeCars({ ..., plates: { country: 'iraq', province: 'karbala' } });  // also 'najaf', 'baghdad'...; { country: 'saudi' } for Medina and Mecca
```
- Without `plates`: Fars. `local` 0..1 is the share from here (0.86; the rest come from the provinces most visitors come from), `seed` changes all numbers.
- **Provinces** by name (`PROVINCES` in `cars/plates.js`): tehran, alborz, isfahan, fars, razavi-khorasan... **Cities** with their own letters: shiraz, kazerun, marvdasht, jahrom, fasa, mashhad, isfahan, tabriz, ahvaz.
- **Kinds**: `plate: 'private'` (white), `'taxi'` (yellow, ت with TAXI over it), `'public'` (yellow, ع), `'government'` (red, الف), `'police'` (green, پ). A taxi has its own by itself, a body's
  `spec.plate` says it for the others; use the last two only where such a car really stands. Motorcycles have their own plate of two lines, at the back only, as in Iran.
- 520 x 110 mm (Iraq the same, Saudi Arabia 335 x 155), the letters of the official drawings, the flag from `src/lib/flag.js`. Numbers are made up by seed; `cars.cars[i].plate` is the text.
- One 1024 px sheet per country, drawn in code, holds the empty plates and each letter once; every car carries only its numbers. No draw call more, no measurable frame time (24 Dec 2026, in turn with the
  version before: 6.4 to 7.4 against 6.0 to 6.9 ms on a busy machine, least 4.8 to 5.5 against 4.9 to 5.2), sharp from 1.5 m.

## Changing over from a scene's own cars
1. Keep the scene's list of places. `{ x, z, yaw }` with yaw 0 to +z is the same as in most scenes: check one car against its bay. Replace the old call by `makeCars`.
2. Replace the kinds by the ones here, or let `carFleet` choose; pass the scene's ground function if the street is not level.
3. Hook `update`, `applyColors`, `posts`; delete the scene's own car files; compare the set views day and night, and the frame time, before publishing.

## Bodies
| kind | what | length x width x height, wheelbase (m) | usual paints |
|---|---|---|---|
| `small` | small saloon, the one seen most | 3.94 x 1.61 x 1.46, 2.35 | any |
| `saloon` | long low saloon | 4.41 x 1.70 x 1.41, 2.67 | any |
| `taxi` | the same body, plainer, sign on the roof, chequered band, yellow plate | 4.41 x 1.70 x 1.41, 2.67 | `taxi` (yellow), `taxiGreen` |
| `modern` | taller rounded saloon | 4.50 x 1.72 x 1.46, 2.67 | any |
| `hatch` | small rounded hatchback | 3.84 x 1.65 x 1.43, 2.44 | any |
| `old` | old square saloon, chrome bumpers | 4.30 x 1.61 x 1.42, 2.50 | white, cream, ... |
| `pickup` | one-ton pickup with sheet-iron sides and the shelf over the cab | 4.69 x 1.69 x 1.86, 2.78 | blue |
| `van` | van with a sliding door | 4.74 x 1.69 x 1.95, 2.43 | white |
| `minibus` | town and village minibus | 5.95 x 2.08 x 2.55, 3.50 | cream, white, red |
| `moto` | 125 cc motorcycle on its stand | 1.94 x 0.75 x 1.05, 1.20 | red, black |
| `rider` | the same with its rider: for driving | the same, 1.70 high | red, black |

`/parts/?part=shared/cars-street` shows them all in a street. Measured there (23 Dec 2026, M3 Pro, 2560x1600, other programs running): 19 parked and 5 driving vehicles, seen from the
kerb, cost 2.0 to 2.2 ms of GPU time and 0.2 ms of CPU time (2.3 to 2.8 and 0.3 with the fourth version, on a much busier machine). The near grade of a body has 24,000 to 40,000 triangles (motorcycle 7,000), the middle 8,000 to 16,000, the far 2,000 to 3,000; it is made when first
needed (0.1 to 0.3 s, one per frame at most, so the first walk up to a new kind may stutter once).

## Blind score (23 Dec 2026)
By a reviewer who was not told which is which, beside the photographs; realism and accuracy 0-10, from 4 m / from 15 m. Taken before the fourth version, which mends what
the review named; not scored again since.

| here | score | the scenes' own | score |
|---|---|---|---|
| small saloon | 6.5 / 7 | alaeddin-hossein-shrine | 4.5 / 5.5 |
| long saloon, old saloon, pickup | 6 / 7 | kazerun-bazaar | 3 / 3.5 |
| van | 5.5 / 6.5 | tang-e-tikab | 2.5 / 3.5 |
| minibus | 5.5 / 7 | lut-kaluts | 2 / 2.5 |
| hatchback | 5 / 6 | arg-karim-khan | 1.5 / 2.5 |
| | | kandovan | 1 / 2 |
| motorcycle, with rider | 6.5 / 7, 6 / 7 | motorcycles of alaeddin-hossein-shrine, kazerun-bazaar | 3.5 / 4.5 both |

The rounded saloon and the taxi were not in it. Still open: boot lids and lower bumpers too round, seams a little heavy, roofs' edges thin, the pickup's grille too fine, the rider's
clothes without folds.

## Changes
- 23 Dec 2026: first version: the way of modelling, the material, parked and driving cars, lamps by night, the small saloon.
- 23 Dec 2026, second: long saloon, taxi, rounded saloon, hatchback, old saloon, pickup, van, minibus, motorcycle with and without rider; the demo street.
- 23 Dec 2026, third: seen from 8 m on, the far wheels, the wheel wells and the mirrors were open at the back: closed. Head lamps with mirror bowls; the motorcycle's engine, cylinder and side covers
  at their true size; the rider's shoulders and hands; orange lamps in the small saloon's bumper.
- 23 Dec 2026, fourth: after the blind score: three wheel covers, bright hub caps on the old saloon, black tyres; glass alike near and far and less blue; brighter lamps; figures on the plates that
  cannot be read; the hatchback's body as wide as its wheels; no loose parts on the minibus; the van's screen; the motorcycle's tank, bands and plate, its cylinder's fins from the middle distance.
- 24 Dec 2026: number plates that can be read, right for the province, the kind of car and the country; `plates` option.
