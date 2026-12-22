# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented). No inscriptions
are modelled in this scene.

"Build log 2026-12-15" is `briefs/2026-12-15-progress-before-refine.md`; "code" is the named constant in
`src/scenes/dowlatabad-garden.js` or `src/scenes/dowlatabad-garden/*.js`. Scene coordinates: x to the right of the view, y up, z toward the camera.

| Fact | Value | Source |
|---|---|---|
| Location | the pool's axis passes 31.9018 N, 54.3538 E; scene origin 31.90222 N, 54.35323 E | OpenStreetMap ways 440601777, 474167378 |
| Bearing of the view | 131.5° | OpenStreetMap way 440601777 (the long sides of the pool) |
| Long pool | 205 × 5.8 m | OpenStreetMap way 440601777. A travel page gives 194 × 12 m, taken as the pool with its walks (https://www.kojaro.com/attraction/8567-باغ-دولت-اباد/) |
| Pool's near end to the front | 10.6 m (OpenStreetMap), 11 to 17 m (photos); 12.5 m used | way 440601777; w01, c36 |
| Pavilion outline | about 25.4 × 26.7 m with cut corners | OpenStreetMap way 474168733 |
| Front face / chamfer | 11.9 to 12.6 m / about 9 m | published small plan (https://ensani.ir/fa/article/download/368638, p. 7); w01, c36 |
| Hall | octagon about 9 m across, centre 12.4 m behind the front; three shahneshins with orsis | same plan |
| Corridors | about 4.5 m either side of the axes, round the corner rooms and stairs | same plan |
| Chamber under the windcatcher | 4.5 m square, centre about 21.5 m behind the front | same plan |
| Roof / ring / shaft width | 8.5 m / about 22.8 m / 5.2 m | w01, c36, c37 scaled by the 33.8 m tower |
| Orsi | 4.5 m wide pointed arch, apex 7.4 m | w01, c37 |
| Side bays | 2.0 m wide, 4.54 m from the axis, two storeys | w01, c36, c37; same plan |
| Lantern on the roof | 3.7 to 3.8 m wide, top about 12.3 m | w01, c36 |
| Basin before the orsi | shallow stone basin, about 5 m wide | c34, w01 |
| Walls and watchtower | inner garden about 113 m wide; round tower at the east wall | OpenStreetMap ways 592848999, 592849000, 592848998; c16, w06 |
| Garden size | 116 × 274 m and 104 × 278 m, about 6.4 ha | https://www.kojaro.com/attraction/8567-باغ-دولت-اباد/ |
| Colours sampled on w01 | front (149,104,67), chamfer (181,135,93), tower (173,128,97), paving (128,118,98) | w01 |
| Founded | about 1747 / about 1160 AH (late Afsharid / Zand); Persian Wikipedia says 1125 AH | `src/places.js`; https://en.wikipedia.org/wiki/Dowlatabad_Garden; https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |
| Garden area | about 70,000 m² | https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |
| Qanat | about 65 km, from Mehriz | https://en.wikipedia.org/wiki/Dowlatabad_Garden |
| Windcatcher height | 33.8 m (to the top of the cornice in the model, `TOWER.top`) | https://en.wikipedia.org/wiki/Dowlatabad_Garden; code |
| Crown band | 1.6 m | build log 2026-12-15 (w01, c37) |
| Small arched window in shaft | one, front face, 15.6–16.15 m | code (from photos) |
| Wooden poles | every ~1.1 m up, projecting ~1 m both sides | build log 2026-12-15 (w01, c37) |
| Floor band | ~4.0 m | build log 2026-12-15 (w01, c37) |
| Planting | two large leaning Eldar pines framing left and right; cypresses beside the pavilion; low clipped box hedges | build log 2026-12-15 (w01, c37); review 2026-12-16 (c07, c36) |
| Kahgel colour | lit ~#c8a57c, shadow ~#8a6a4e | build log 2026-12-15: sampled from photos |
| Paving colour | pale grey-buff | build log 2026-12-15 |
| Night lighting | facade washed warm gold from below, orsi glowing coloured, tower lit cool blue/violet, path lamps warm, long reflections in the pool | build log 2026-12-15: from photo w47 |
| Heritage listing | Iran national list no. 774, 23 Esfand 1346 (1968); UNESCO 2011, "The Persian Garden", ref. 1372-007 | https://en.wikipedia.org/wiki/Dowlatabad_Garden; https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |

## The Sardar
Footprint 21.7 × 21.5 m, garden front at the pool's far end (OpenStreetMap way 440601775). Heights and widths are read from
w14 against its small doors, taken as 1.2 m wide: terrace floor 4.2 m, roof about 10.6 m, glazed arch 4.5 m wide and
3.6 m high, doors 3.75 m from the axis with a round hole over each, upper windows 1.7 m and 1.0 m wide; so within about
10 %. The end recesses, the pierced balustrade and the upper storey's end arch are from w52; the palm from w10 and w14.
No inscription is seen on it.

## Fountain heads
Round posts about 0.4 m high with a groove under a domed cap, on a flat foot (c12, w14, c29).

## Site map
`sitemap.js` turns OpenStreetMap (ODbL) into scene metres: from 31.9017945 N, 54.35379 E, an axis frame along bearing
131.477° (x right of the view, z back toward the camera), then scene x = x + 1.0 and z = z − 71, which puts the pool's
axis on x = 0 (its centre line is 2.1 m left of the tower's in OpenStreetMap; the photos show both on one line, so the scene
keeps them aligned; the walls and buildings are therefore good to about 2 m). Altitude about 1220 m.
