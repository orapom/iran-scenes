# Notes: measured facts and proportions

Each fact with its source. No inscriptions are drawn in the scene (the memorial's boards stay plain).

Scene frame: origin 35.26983 N, 59.18516 E, ground 1482.5 m; x east, z south, y up (metres). Grades: A published, B
measured from imagery with a metre grid or from elevation data, C from photographs, D estimate.

## Viewpoint
The first round put the camera at the origin; that is a walled private yard. Solved again on 22 Dec 2026:

| Fact | Value | How (grade) |
|---|---|---|
| True bearings in `day-classic-memorial-tele2.jpg` | 107 px a degree; the hill at x 470 = 48.0°, the cone at x 1595 = 58.5° | peaks matched with the skyline computed from SRTM (`src/scenes/pishkuh/gen/sky.py`) (B) |
| … so in that photo | kiosk 52.4°, pavilion 56.5°, square's island 45.6° | read off (B) |
| Same check, `day-classic-wide-isna.jpg` | hills at x 265 / 480 = 43.0° / 48.0°; kiosk 50.7°, pavilion 55.4° | (B) |
| Camera that sees those three so | about x 65–110, z 45–70: the upper water garden's top wall, 35.2693 N, 59.1860 E, ~1475 m | (B) |
| The same place in a walk video | `vid-f_trzah1f_15.jpg`: stone channel in front, the basins, road, square and memorial below | (C) |
| Fuel tanks from there | 46.9° computed from imagery, 46.7–47.9° in the photo | an independent check (B) |
| Lens | 25° high (the photos are longer, 12–19°): wide enough for the water garden, the square and the memorial together, and for the sun and moon | chosen |

## Plan
Everything in `src/scenes/pishkuh/site.js`, traced under a 10 m grid on Esri World Imagery z18 (0.49 m a pixel), looked at only (B).
Map pin of the park: about 35.270 N, 59.187 E; `src/places.js` has it since 25 Dec 2026 (it stood 35.235, 59.26 before, about 8 km to the south-east).

| Fact | Value |
|---|---|
| Water garden's axis | bearing 43°, from the stone tiers (100, −6) to the lower court (225, −130); paved width ~20 m |
| Square | ~65 × 60 m of asphalt; round island r 8 m at (266, −130) |
| Memorial terrace | irregular, ~58 m along NE–SW, 22–28 m across; kiosk at (334, −138) |
| Promenade | ~130 m long, 12–14 m wide, three fountains on a central runnel |
| Pavilion | (399, −156), roof ~13 m across |
| Great roundabout | r 30 m at (590, −690) |
| Trees | 3,078 dark crowns found in the imagery by an own classification, median 3.8 m across |

## Levels
| Fact | Value | How |
|---|---|---|
| Lookout | −6.9 m from the origin | SRTM, 1.2 m allowed for the garden's fill (B/D) |
| Memorial terrace | −45.0 | 7.0–7.4° below the lookout's horizon at 322 m (C) |
| Car park by the pavilion | 3.6 m under the terrace | base lines 7.4° / 6.74° in the photo (C) |
| Road in front of the walls | ~6–8 m under the terrace | SRTM and the photo (C) |
| Basins | four, falling ~8 m over 45 m of walk | SRTM along the axis (B); steps between them from `day-cascade-terraces2.jpg` (C) |

## Kiosk
From `day-classic-memorial-tele.jpg` and `day-memorial-color.jpg`, scaled by its bearing width (1.76° at 322 m = 9.9 m) (C).

| Fact | Value |
|---|---|
| Plan | a 7.5 m square of **four** broad pointed arches with a 1.6 m panel across each corner (not eight arches, as the first round had it) |
| Arches | 5.2 m wide outside, spring 4.2 m, apex 7.75 m, 0.75 m deep, grey stone between two dark lines |
| Corner panels | 4.75 m high, dark frame, board above, open niche below |
| Shell | white, from the arches' crests to a ring 5.4 m across at ~8 m, netted with dark lines that cross over each corner |
| Dome | 16 gores, 5.5 m across, 4.45 m high, a darker band round its foot; top at ~12.5 m, small finial |

## Memorial terrace
Rubble-stone wall ~2 m with an iron railing and clipped hedges; a planted bank of brown soil with a green schist patch; two low
walls with a hedge bed, then the road (`day-classic-memorial-tele*.jpg`, `day-memorial-wide-low.jpg`) (C). The green oval board and
the picture boards are plain: their text cannot be read in any photo found.

## Pavilion
Eight sides, wall ~2.6 m, a low roof with deep eaves, a glazed lantern with its own cap, a green door (`day-classic-memorial-tele2.jpg`) (C).
The bench round the inside is an estimate (D): no interior photo found.

## Water garden
`day-cascade-terraces.jpg`, `day-cascade-terraces2.jpg`, `day-cascade-top-isna.jpg`, `overcast-city-view.jpg`: stone tiers with a channel;
a plaza of river stones and red-white slabs; a square pool with a blue spout step; four brick posts; clipped round conifers and
locusts; four basins behind white copings, each weir open in the middle; sheet-roofed picnic booths. The orange hall in the older
photos is gone in the imagery; the long blue-white canopy there now is built instead (B).

## Upper garden
`vid-f_trzah1f_06/07/08/15.jpg`: walls of pale rubble, terraces of lawn, a stone channel, agaves, red benches; the shell-shaped pool with a
blue inner wall and black bow lamps with yellow heads. The number of terraces (four) is read from one frame (D).

## Square
`day-classic-memorial-tele2.jpg`: island kerbed in white and orange-yellow, rock garden, planters, two concrete poles with a
transformer, white sedans.

## Climber
Bronze, ~3.4 m (235/3 px at 280 m), rucksack with a rolled lid, right foot on the higher rock, stick in the right hand, facing the city
(`day-hiker-statue-peak3.jpg`). His face is not shown in any photo found: kept plain (D).

## Promenade
`day-promenade.webp`, `vid-f_z54cj49_04.jpg`: brick paving, runnel, octagonal stone fountains, blue benches, white twin cone lamps, yellow sunshades.

## Props
Tall white lamps ~8–9 m with one or two arms; twin cone lamps ~3.4 m; booths ~3 × 2.6 m; sedans 4 m long (C).

## Halls
Outlines from the imagery (B); heights 4–10 m from shadows and photos (D).

## Planting
Positions from the imagery; Eldar pine, Arizona cypress, ash and young broadleaves by crown size; locusts and clipped conifers on the plaza
(photos). Species are read from the photos and from what is commonly planted in Khorasan's forest parks (D).

## Land
SRTM 1 arc-second: 8 m grid near, 60 m under the city, a polar sector (0.25° × 1.7 %) for the ranges, 600 m elsewhere. Ground classes (brown
soil, grey-green schist, dark rock, gravel, grass) at 6 m: an own classification of the imagery.

## City
Cells of 16 m from the first round's classification (57,822 built, 11,037 gardens, 5,976 main street). Landmarks: eleven white fuel tanks at
(3120–3370, −2620…−2935), the row of white slabs at (1922–1958, −1812…−1692), blue-roofed halls (B). The two groups of towers are placed by
their bearings in `day-classic-memorial-tele2.jpg` (43.6–44.6° and 49.7–51.5°); their distance is an estimate (D). Houses mostly 1–2 storeys.

## Night
`night-memorial-lit.jpg`: the terrace lit orange, the arches violet-white, the dome gold. `night-park-restaurant.jpg`: white and orange lamps.
Only two night photos found; the city's pattern follows the street cells.

## Park
~800 ha, of which ~60 ha laid out for visitors, on the slopes of Se-Qolleh (park page, SOURCES.md) (A).

## Site map
North up, 1:1 with the scene (`north: 0`, origin as above). Checks: the memorial lands on its OpenStreetMap node (35.27105 N, 59.18867 E) within ~15 m.
