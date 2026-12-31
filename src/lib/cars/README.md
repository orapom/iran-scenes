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
- **carFleet**: `mix` is `'city'`, `'tehran'`, `'old'` (old quarters, small towns), `'village'`, `'iraq'`, `'saudi'`, or your own weights `{ small: 3, pickup: 1 }`; `full` 0..1 is the share of places taken;
  `kinds` (9) is the most different bodies one fleet takes, since each costs a draw call per grade.
- **Cost**: three grades per body, drawn by instances: `near` (14 m, at most `cap` = 8 at once), `mid` (42 m), far to `max`. One draw call per kind and grade, one more for the panes seen near.
  Lower `cap` and `mid` where the frame is tight; `shadows: 'near'` or `false`; `shade: false` drops the soft dark patch.
- **Look**: `mirror: { sky, horizon, ground, dust }` are the colours reflected in paint and glass, and the dust on it: give the colours of your street. By night the lamps of those driving glow
  and light the road before them.

## Plates
```js
makeCars({ ..., plates: { city: 'kazerun' } });                      // or { province: 'yazd' }, { province: ['fars', 'bushehr'] }, { codes: [63, 93] }
makeCars({ ..., plates: { country: 'iraq', province: 'karbala' } });  // also 'najaf', 'baghdad'...; { country: 'saudi' } for Medina and Mecca
```
- Without `plates`: Fars. `local` 0..1 is the share from here (0.86; the rest come from the provinces most visitors come from), `seed` changes all numbers.
- **Provinces** by name (`PROVINCES` in `cars/plates.js`; the ids of `src/places.js` work too): tehran, alborz, isfahan, fars, razavi-khorasan... **Cities** with their own letters: shiraz, kazerun, marvdasht, jahrom, fasa, mashhad, isfahan, tabriz, ahvaz.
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
Every body stands for a real car; it carries no maker's mark or lettering (the names here are for us).

| kind | the real car | length x width x height, wheelbase (m) | usual paints |
|---|---|---|---|
| `small` | Pride (saloon), the one seen most | 3.94 x 1.61 x 1.46, 2.35 | any |
| `s405` | 405 | 4.41 x 1.70 x 1.41, 2.67 | any |
| `saloon` | Pars, the 405's younger sister | 4.41 x 1.70 x 1.41, 2.67 | any |
| `taxi` | taxi of Shiraz, Kazerun and the south: the 405 in yellow, chequered band, sign on the roof | the same | `taxi` (yellow), `taxiGreen` |
| `taxiModern` | taxi of Tehran: the Samand in plain yellow with a sign | as `modern` | `taxi`, `taxiGreen` |
| `modern` | Samand | 4.50 x 1.72 x 1.46, 2.67 | any |
| `dena` | Dena | 4.56 x 1.72 x 1.46, 2.67 | any |
| `tiba` | Tiba | 4.11 x 1.64 x 1.48, 2.41 | any |
| `saina` | Saina | 4.22 x 1.66 x 1.48, 2.42 | any |
| `quick` | Quick | 4.01 x 1.69 x 1.53, 2.41 | any |
| `l90` | L90 (Tondar) | 4.25 x 1.74 x 1.53, 2.63 | any |
| `hatch` | 206 | 3.84 x 1.65 x 1.43, 2.44 | any |
| `h207` | 207 as built in Iran | the same | any |
| `sd206` | 206 with a boot (and the Rana) | 4.19 x 1.66 x 1.46, 2.44 | any |
| `old` | Paykan | 4.30 x 1.61 x 1.42, 2.50 | white, cream, ... |
| `pickup` | Z24, the blue one-ton pickup, with sheet-iron sides and the shelf over the cab | 4.69 x 1.69 x 1.86, 2.78 | blue |
| `pickup151` | 151, the Pride pickup | 3.94 x 1.61 x 1.46, 2.35 | white |
| `oldpickup` | Paykan pickup with its rack | 4.38 x 1.61 x 1.75, 2.50 | white, cream |
| `van` | H100 van | 4.74 x 1.69 x 1.95, 2.43 | white |
| `minibus` | town and village minibus of the 1970s and 80s | 5.95 x 2.08 x 2.55, 3.50 | cream, white, red |
| `moto`, `rider` | 125 cc motorcycle on its stand; with its rider, for driving | 1.94 x 0.75 x 1.05, 1.20 | red, black |
| `camry` | Camry of the 2010s: Iraq, Arabia | 4.83 x 1.82 x 1.47, 2.78 | any |
| `cruiser` | Land Cruiser 200: Iraq, Arabia | 4.95 x 1.97 x 1.91, 2.85 | white |
| `hilux` | Hilux with two rows of doors: Iraq, Arabia, a few in Iran | 5.33 x 1.86 x 1.82, 3.09 | white |

New bodies: take a photograph from the side and one from each corner, solve their cameras, draw the body over them; `cabin()` in `body.js` makes windows, doors, handles, mirrors and wheels from
outlines, `bed.js` an open bed. Still missing: the 405 estate, Shahin, Tara, Chinese crossovers, trucks and town buses.

`/parts/?part=shared/cars-street` shows them all in a street. Measured there (23 Dec 2026, M3 Pro, 2560x1600, other programs running): 19 parked and 5 driving vehicles, seen from the
kerb, cost 2.0 to 2.2 ms of GPU time and 0.2 ms of CPU time (2.3 to 2.8 and 0.3 with the fourth version, on a much busier machine). The near grade of a body has 24,000 to 40,000 triangles (motorcycle 7,000), the middle 8,000 to 16,000, the far 2,000 to 3,000; it is made when first
needed (0.1 to 0.3 s, one per frame at most, so the first walk up to a new kind may stutter once).

## Blind score (24 Dec 2026)
A reviewer who saw pictures of 32 vehicles from the front and back corner, 8 of them the version before, mixed and without a word on which is which, named each car first and then scored it beside the
photographs (10 a photograph, 7 a good game model, 5 plain but clearly the right car). Realism / accuracy:

| | mean | named |
|---|---|---|
| before (8 bodies) | 4.0 / 4.4 | 7 of 8 |
| after (24 bodies) | 5.2 / 5.9 | 23 of 24 (the van taken for a HiAce) |

Best: 405, its taxi, Pars, Pride, 151, Paykan, minibus, motorcycle (6 / 7). Weakest: van, Land Cruiser, Hilux (4 / 4). After it the van's nose, the head lamps of the 405, Pride, L90 and Paykan, the
lamps of the 206, Tiba, Saina were mended; not scored again. Still open: two designs of wheel covers for nearly all, paint too even, plain seats, the Hilux made without photographs.

## Changes
- 31 Dec 2026 (speed): the bodies a scene opens with are made by workers beforehand (`shapes.js`: the list of bodies and the shape of one, `shapes.job.js`; `../README.md`, "Made ahead"). A new body goes into `BODIES` of `shapes.js`. No call changes, the same numbers.
- 23 Dec 2026: first version: the way of modelling, the material, parked and driving cars, lamps by night, the small saloon.
- 23 Dec 2026, second: long saloon, taxi, rounded saloon, hatchback, old saloon, pickup, van, minibus, motorcycle with and without rider; the demo street.
- 23 Dec 2026, third: seen from 8 m on, the far wheels, the wheel wells and the mirrors were open at the back: closed. Head lamps with mirror bowls; the motorcycle's engine, cylinder and side covers
  at their true size; the rider's shoulders and hands; orange lamps in the small saloon's bumper.
- 23 Dec 2026, fourth: after the blind score: three wheel covers, bright hub caps on the old saloon, black tyres; glass alike near and far and less blue; brighter lamps; figures on the plates that
  cannot be read; the hatchback's body as wide as its wheels; no loose parts on the minibus; the van's screen; the motorcycle's tank, bands and plate, its cylinder's fins from the middle distance.
- 24 Dec 2026: number plates that can be read, right for the province, the kind of car and the country; `plates` option.
- 24 Dec 2026, second: every body names its real car; the Pride, Pars, Samand, 206 and van remade after solved photographs, the plain taxi replaced by those of Shiraz and Tehran; new: 405, Dena, Tiba, Saina,
  Quick, L90, 206 with a boot, 207, 151 and Paykan pickups, Camry, Land Cruiser, Hilux; mixes for Tehran, Iraq and Arabia; `kinds` in `carFleet`; seams in the paint's own dark, lamps with depth,
  pressed edges, closer mirrors. The same draw calls, 2 % more triangles in the test street, least frame time 5.1 ms against 5.0 for the version of 23 Dec (in turn on a busy machine; the medians swing by 1 to 3 ms and say nothing).
