# Notes: the city, its towers and hills (22 Dec 2026)

Frame: `plan.js` (metres from the Kaaba's centre, +x bearing 56 degrees, +z bearing 146). Code: `city.js` and `city/`. The four data
modules (`dem.js`, `roads.js`, `blocks.js`, `complex-plan.js`) are made by `city/make-data.mjs`; its header names the inputs.
OSM = OpenStreetMap contributors, ODbL 1.0, fetched 22 Dec 2026 (21.392-21.453 N, 39.795-39.858 E).

## Clock tower
| Fact | Value | Source |
|---|---|---|
| Whole complex | 162 mapped parts with outline, foot and top | OSM building parts, `complex-plan.js` |
| Base | 80 m; front wing 30 m; dark portal 55 m; two set-backs of 50 and 67 m | OSM; look from city-06, 07, 30 |
| Near towers | two of 232 m, two of 279 m; two outer ones of 232.4 m on 51 m | OSM |
| Shaft | 80-356 m; stone collars to 372; columned head 364-403; band 403-416.5; terrace to 426 | OSM |
| Clock stage | 426-469 m; corner towers to 492, their gilt domes to 505; panels over the dials to 494.8 | OSM |
| Dials | centre 447.5 m; 42 m across on the two long faces, 36 m on the two short ones, as the mapped stage leaves between its corner towers | OSM parts 958867125-135; the published 43 m (NOTES.md) is for the great faces |
| Ball, spire, crescent | 500-532, 532-577, 577-601 m | OSM; shapes from city-01, 02, 03 |
| Hands | Mecca time (UTC+3), or the page's `?time=` / theme | code |

- Writing: the green band and the panels over the dials carry calligraphy in reality. Plain here (no verified text).
- Night: dial, band and panels green with white strokes and hands, gold spire lit warm (city-21, 22, 23; f02-119505, f02-963298).
- Estimated: the profile of the ball and the spire's fins, the canopies' size (about 9.5 m apart, 4.6 m out), the portal's arch.

## Hotels
Outlines and heights: `gates/survey.js` BUILDINGS (OSM). Fronts from city-06, 08, 30, gates-15, 22, halls-31, 33: beige with rows of
arches (160 and 120 m), white marble with brown wooden bays (85-95 m), grey-brown ribs (70 m, before the King Fahd gate).
Bay widths (3.4-4.2 m) and storeys (3.4-3.5 m) are read off the photos, not measured.

## Towers
The west hill's group: OSM outlines, 100 m towers on 40 m podiums; the joined pair 145 m (one mapped outline; the two towers and the arch
from city-16, 17, their split is an estimate). Which front each of the others has is a choice.

## Houses
1,600 mapped buildings (OSM); 72 have a mapped height, the others are guessed from plan size and slope. OSM leaves most
houses out, so about 7,700 invented ones fill the free lots along the mapped streets, less often on slopes over 0.3 and
further than 1.2 km out. Their density was judged on city-11, 12, 14, 19; no single one of them is a real house.

## Land
| Fact | Value | Source |
|---|---|---|
| Heights | SRTM 1 arc-second, tile N21E039 (public domain), sampled at 40 m to 3 km and 200 m to 13 km | https://elevation-tiles-prod.s3.amazonaws.com/skadi/N21/N21E039.hgt.gz |
| Zero | 300 m on SRTM = the plazas (y = 0) | mean of SRTM round the mosque |
| Highest near | about +280 m, 1.4 km to the east-south-east | SRTM |
| West | low: hills of 20-65 m within 1 km, so the opening view has no high mountain behind the towers | SRTM; agrees with city-10, 11 |

- Levelled to 0 within 45 m of the plazas and the buildings round them, back to the survey at 230 m.
- Gullies and crags (up to about 15 m) are added noise, only where the survey shows a slope.
- SRTM is of 2000: ground cut away since for the towers and the third expansion still stands in it beyond the levelled part.
- Streets: OSM lines at assumed widths by class. Lamps along them are placed by rule. Orange light: city-24, 25, g04-544613.
- Cranes: none; the photos with cranes are of the building years.

## Fronts
Eighteen sheets drawn in code (`textures.js`), one texture array of 512 x 512 x 18.

## Integration
`gates/edge-buildings.js` draws the same near buildings as plain masses. `near-hotels.js` and `clock-tower.js` replace them, so its call
must go from `gates/index.js`, or the two are drawn in the same place and flicker:
1. drop `import { build as edge } from './edge-buildings.js';`
2. drop `, E = edge(ctx)`; `group.add(old, neu, g1, g2, E, onIt)` becomes `group.add(old, neu, g1, g2, onIt)`
3. drop `[E, /edge/], ` from the `low` list, and `, E` at the end of `solids` (they lie outside BOUNDS, but for one corner 1.1 m inside)
4. `masjid-al-haram.js`, in `applyColors`, so the clock follows the time bar:
   `if (sky && sky.minutes !== C.userData.min) C.userData.setTime(C.userData.min = sky.minutes);`
