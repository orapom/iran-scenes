# Notes: measured facts and proportions

Each fact with its source. Inscriptions: none in this scene. Photo names (x62, n07 …) are the files in `refs/` listed in
SOURCES.md. Grades: A published or surveyed, B from a map or satellite view, C read off photos, D estimate.

## Terrain
Scene frame: true metres; x = south, z = west, so the scene's −z axis looks due east (`north: 90` in the site map); the
origin is 27.0342 N 56.4632 E on the red beach; y = metres above the sea.

| Fact | Value | Grade, source |
|---|---|---|
| Where the red beach is | on the island's SOUTH coast; the beach runs 510 m from east −25 to 484, facing south | B, OpenStreetMap coast ways 642162611, 642162612, beach outline 642162613, point "Red Beach" 27.0342 N 56.4636 E |
| Which way the classic photos look | east along the beach, sea on the right (x62, x42, n07, n10); x16 and n06 look west, sea on the left | B, the photos set against the map and the elevations. Passes before 22 Dec 2026 had the beach on a west coast, seen northward and mirrored: wrong |
| Heights | highest cell 197 m at 27.0436 N 56.4458 E; the dome's middle ~120–190 m | A, Copernicus DEM GLO-30. The encyclopaedia's 186 m is lower |
| Red yard above the beach | ~20 m above the sea, 100 × 35 m | A/B, DEM; outline OSM way 1395060262 |
| Maroon crag over the beach | ~48 m, east 300, north 45 | A, DEM |
| Ochre hill | ~55–62 m, east 600–720 | A, DEM |
| Eastern headland | up to 66 m, east 1050–1250 | A, DEM |
| Beach width | 38 m in the middle, narrowing to 24 m at its east end; the white valley's beach 27 m | B, OSM outlines |
| Ring road | 8.4 m wide where asphalt | D |
| Relief finer than 30 m | generated: gullies 40 m and 17 m apart, soft lumps, blocks 27, 11, 4 and 1.5 m across in the hard crags | C/D, n07, n10, x62 |

## Geology
Zones (centre, size, colour) are listed in `geology.js` (`Z`), read off the satellite view and the photos: B/C.
Red-brown core ~1.2 km in radius round 27.068 N 56.457 E, rings of maroon, ochre and brown to ~2.6 km; cream marl cliffs on
the south-west coast; white gypsum and salt at the white valley (east 700–1000), the "snowy mountains", and a dozen
smaller domes; tan plains with scrub in the north. Rock age: Hormuz Series, about 560 million years (`src/places.js`).

## Ground
Mean colours of patches of the photos (sRGB): x62 slope #955f54, #976257; bright red mound #b25a50; crag #663d3f; ochre hill
#96735d; pink salt #a37a75; sand #c49a7f, #cb9d83; cobble band #877774; surf #8f8598; sea #55839d, far #4c8aa7; n07 slope
#865f59, purple rock #805d57, sand #917669, grey gravel at the slope's foot #626266. The scene's frame, same patches after
this pass: slope #895747 before the greying (then turned duller), sand #a48877, sea #7a96a8.

## Sea
Red water only off the red beach (east −260 to 1150), strongest to 10–40 m out (x42, n27); elsewhere green shallows over
sand. Waves about every 7 s, run-up to ~3.5 m (D). Plankton glow: flash ~0.1 s a cell, a broken wave glows ~1 s, sparks
linger 1–3 s, blue ~470–480 nm (build logs of 15 Dec 2026; URLs not recorded then).

## Rocks
Dark shelves run into the water at the beach's west end (n17, n27) and under the ochre hill (x62): B, positions in `SHELVES`,
`terrain.js`. Boulders in the shallows off the beach: n20, n27. Cobble band at the waterline ~9 m wide by the shelf, ~5 m at
the far end (x62). Counts: 222 blocks, 600 stones, 5200 chips, 5600 cobbles.

## Pinnacle
On the last headland's ridge, east 1128, north −34 (from its bearing in x62 and n07 against the terrain); 21 m tall from its
angle in x62 (~1.2° at 1.07 km), C.

## Ships
Tankers and carriers at anchor are seen on the horizon in x16 and n17; nine hulls of 180–330 m at 7–14 km, placed freely (D).

## Night
No true night photo of the red beach was found. The mainland's lights are behind the island from here; what is lit in the
view is the ships, small boats, the moon and the sea sparkle.
