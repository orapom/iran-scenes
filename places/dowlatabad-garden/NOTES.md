# Notes: measured facts and proportions

Each fact with its source. Inscriptions: the exact text and where it was confirmed (never invented). No inscriptions
are modelled in this scene.

"Build log 2026-12-15" is `briefs/2026-12-15-progress-before-refine.md`; "code" is the named constant in
`src/scenes/dowlatabad-garden.js` or `src/scenes/dowlatabad-garden/*.js`. Coordinates: x east, y up, z toward the camera.

| Fact | Value | Source |
|---|---|---|
| Location | 31.9037 N, 54.3514 E | `src/places.js` |
| Founded | about 1747 / about 1160 AH (late Afsharid / Zand); Persian Wikipedia says 1125 AH | `src/places.js`; https://en.wikipedia.org/wiki/Dowlatabad_Garden; https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |
| Garden area | about 70,000 m² | https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |
| Qanat | about 65 km, from Mehriz | https://en.wikipedia.org/wiki/Dowlatabad_Garden |
| Windcatcher height | 33.8 m (to the top of the cornice in the model, `TOWER.top`) | https://en.wikipedia.org/wiki/Dowlatabad_Garden; code |
| Windcatcher width | ~5 m across, 0.28 × the front face width; model: octagon apothem 2.6 m, face 2.15 m | build log 2026-12-15: measured from photos w01 (x01) and c37; code `TOWER.r` |
| Tower position | 7 m behind the front face, on the axis | code `TOWER.z` (estimated from photos) |
| Vent section | top ~48 % of the height above the roof (~10.5 m); ring moulding at 22.6 m; vent top 32.2 m | build log 2026-12-15 (w01, c37); code `TOWER.ring`, `TOWER.ventTop` |
| Crown band | 1.6 m | build log 2026-12-15 (w01, c37) |
| Small arched window in shaft | one, front face, 15.6–16.15 m | code (from photos) |
| Wooden poles | every ~1.1 m up, projecting ~1 m both sides | build log 2026-12-15 (w01, c37) |
| Pavilion front face | 17 m wide × 10.6 m high (W/H ~1.6), two storeys | build log 2026-12-15: measured on w01 face-on and c37 |
| Floor band | ~4.0 m | build log 2026-12-15 (w01, c37) |
| Centre bay | 6.7 m panel (code 6.6 m), 5.9 m pointed arch to the ground holding the orsi, 3 lower door panels | build log 2026-12-15 (w01, c37); code |
| Side bays | 3.9 m panels, 2.7 m pointed upper recess with lattice balustrade over a flat-topped dark lower opening | build log 2026-12-15 (w01, c37) |
| Chamfer / side face | 6 m / 9 m (side face a guess, never seen) | code `CH`, `SIDE` |
| Tower above roof : roof height | 1.93 in w01; 1.85 in the scene after the camera move | build log 2026-12-15 |
| Camera distance | ~45–48 m from the face in the photo; scene camera ~56 m, eye height 1.65 m, fov 46° | build log 2026-12-15; code `CAM` |
| Pool | ~6.5 m wide water (model 6.8 m), ends ~15 m before the face at a paved plaza with a small basin (model: ~6 m gap) | build log 2026-12-15 (w01, c37); code `POOL` |
| Basin under the orsi | a shallow stone basin at the head of the pool (missing in the model) | review 2026-12-16, photo c34 |
| Planting | two large leaning Eldar pines framing left and right; cypresses beside the pavilion; low clipped box hedges | build log 2026-12-15 (w01, c37); review 2026-12-16 (c07, c36) |
| Kahgel colour | lit ~#c8a57c, shadow ~#8a6a4e | build log 2026-12-15: sampled from photos |
| Paving colour | pale grey-buff | build log 2026-12-15 |
| Night lighting | facade washed warm gold from below, orsi glowing coloured, tower lit cool blue/violet, path lamps warm, long reflections in the pool | build log 2026-12-15: from photo w47 |
| Heritage listing | Iran national list no. 774, 23 Esfand 1346 (1968); UNESCO 2011, "The Persian Garden", ref. 1372-007 | https://en.wikipedia.org/wiki/Dowlatabad_Garden; https://fa.wikipedia.org/wiki/باغ_دولت‌آباد |
