# Persepolis, the whole terrace: site plan and measurements (CC0)

Working notes for the true-scale model of the terrace, built one part at a time. Every number has its source kind
and how sure it is: **A** measured and published, **B** measured here from satellite imagery or a scaled plan
(about ±1 m), **C** read from photos (±10-20 %), **D** an estimate standing in until a later part checks it.

Sources used (no copies are kept in the repo, they were only looked at):
- the excavation report of the 1930s expedition (published 1953): text, the stairway and gate chapter, its
  reconstructed plan of the stairway and gate at 1:600, and its terrace plan;
- satellite imagery of the site, turned 21° so the terrace walls run straight up the page, with a metre grid laid
  over it (0.13 m and 0.52 m per pixel);
- a measured plan of the plateau from the 1840s survey, and a 1900s sketch plan with a scale in feet;
- photographs from the plain, the plaza, the foot of the flights, the landings and the top (site photo libraries,
  open image collections, travel photo sets).

## The frame

- **Site frame** (what every part module returns): metres, **+x true east, +y up, -z true north**.
- **Origin**: the top landing of the Great Stairway, on the stairway's axis, at the top of its west face (the
  edge of the top landing above the bottom landing). y = 0 is the top landing's surface.
- **Terrace frame** (what the parts are laid out in): the terrace's own axes. Its "north" points 21° west of true
  north (the report: all buildings deviate 19-21° from the cardinal points; the satellite: 21 ± 1°). A part is
  laid out with tx along the terrace's east and tz along the terrace's south, then the group is turned by
  `rotation.y = +21°` about the origin, which puts it in the site frame. `frame.js` has `toSite()` / `toTerrace()`.
- **Datum**: the report's datum (±0) is the bottom landing of the stairway, 11.71 m below the top landing. So the
  report's heights are site y = (report height − 11.71).

## The terrace

| Item | Value | Source |
|---|---|---|
| Sides | W ≈ 455 m, N ≈ 300, E ≈ 430, S ≈ 290; central N-S axis 428 m, E-W 300 m | A |
| Main part of the west facade | ≈ 375 m straight, in the 21° frame; the ends and the N and S faces run irregularly | A |
| Outline of the west front (terrace frame, outer wall face) | NW tip (9.4, −106.5) → (−3.6, −86.5) → (2.4, −84.5) → (2.4, −67.5) → (−7.6, −66.5) → stair niche −36.75 … +36.75 at tx −7.6 → (−9.0, 36.75) → (−9.0, 42) → (−10.6, 42) → (−10.6, 56.5) → bastion west of the Apadana (−23.6, 56.5) … (−23.6, 187.5) → (−19.6, 187.5) … (−19.6, 274.5) → (−15, 274.5) … (−15, 300) → (−10, 300) … SW corner (−10, 345) | B |
| North face | from the NW tip running ESE, (9.4, −106.5) → (110, −83) → (150, −60) → (290, −45) | D (massing only) |
| South and east | south face ≈ (−10, 345) → (275, 340); east edge against the foot of the mountain at tx ≈ 275-285 | D |
| Height at the stairway | top landing 11.71 m above the bottom landing; the bottom landing one step above the plain | A |
| Height west of the Apadana, the Tachara, Palace H | 14-15 m above datum (site y ≈ +2.3 … +3.3) | A |
| Height of the plain at the stairway | ≈ one riser below the bottom landing: y ≈ −11.82 | A |
| North-west part of the terrace top | never fully levelled, rock outcrops and unexcavated earth, ≈ 0 … +3 m | A (text), D (heights) |
| Masonry | grey limestone; in places polygonal blocks, elsewhere staggered rectangular stones of irregular sizes, fitted without mortar; the top course once tied by iron dovetail clamps set in lead (now gone, the hourglass sockets remain) | A |
| Block sizes in the face | courses 0.6-1.6 m high, blocks 1-4 m long, a few far bigger (the foundation-inscription stone on the S face is 7.20 × 2.05 m) | A (inscription stone), C |
| Old mud-brick fortification on the edges | gone; at most low mounds on the N and E | A |

## Part 1: the west front and the Great Stairway (built)

The stairway (report: "a double reversed stairway in an enormous niche of the terrace foundation"):

| Item | Value | Source |
|---|---|---|
| Flights | two divergent lower flights of **63** steps from the bottom landing to the intermediate landings, then two converging upper flights of **48** steps to the top landing | A |
| Flight width | ca **6.90 m** | A |
| Riser | ca 10 cm; 11.71 m / 111 = **0.1055 m** | A |
| Tread | ca **0.38 m** | A |
| Lower flight run | 62 treads × 0.38 = **23.56 m**, rising 63 × 0.1055 = **6.65 m** | A (derived) |
| Upper flight run | 47 × 0.38 = **17.86 m**, rising 48 × 0.1055 = **5.06 m** | A (derived) |
| Niche | **73.5 m** long (N-S) × **15.2 m** deep (E-W) | B (satellite 73 ± 1 × 15.2 ± 0.5) |
| Bands | lower flights in the outer (west) band, upper flights in the inner band; the satellite shadow wedge (deepest at the middle, none at the ends) shows it | B |
| Outer parapet (lower flights) | 0.70 m thick, top 1.0 m above the nosing line, carrying stepped merlons (restored) | B (thickness from the band widths), C (height) |
| Inner parapet (upper flights, over the drop) | 0.70 m thick, ≈ 0.9 m high, merlons mostly lost | C |
| Bottom landing | **12.6 m** (N-S) × 7.6 m, at y −11.71 | B (73.5 − 2 × 6.9 − 2 × 23.56) |
| Intermediate landings | 6.9 × 15.2 m, at y −5.06 | B (square with the flight width; satellite 6-7 m) |
| Top landing | **24.0 m** (N-S) × 6.9 m, at y 0, opening east onto the terrace | B (73.5 − 2 × 6.9 − 2 × 17.86; satellite 26 ± 2) |
| Layout along tz | landing −36.75…−29.85, lower flight −29.85…−6.30, bottom landing −6.30…+6.30, lower flight +6.30…+29.85, landing +29.85…+36.75; upper flights −29.85…−11.99 and +11.99…+29.85, top landing −11.99…+11.99 | A + B |
| Layout along tx | outer face −7.60, lower flight −6.90…0.00, inner parapet 0.00…0.70, upper flight 0.70…7.60, niche back wall 7.60 | B |
| Pivot sockets | three pairs of round depressions on the top landing, by the top steps and the east edge | A |
| Today | timber covers screwed over the treads of the flights and a timber deck on the bottom landing (the stone ends of the steps show at the sides); steel posts with a rope up the flights; a steel rail along the top of the niche | C |
| The plaza below | modern paving of large square slabs, ≈ tx −48 … −7.6, tz −45 … +40, at plain level, with the avenue from the west on the stair's axis | B |

The gate (next part, only its place is used here): the room is **24.75 m** square inside, four columns; its west
doorway with the bulls faces the top landing, ≈ 13 m east of the niche back wall (west face of the gate at
tx ≈ 20, centre ≈ tx 37; outer size ≈ 34 m from the bull piers to the man-bull piers on the satellite); the south
doorway is 5.125 m wide. **A** (sizes), **B** (place). Conflict to settle in part 2: the report's reconstructed
1:600 plan draws a forecourt ≈ 35 m deep between the stairway and the gate and the two flights of a band with equal
runs, which neither the satellite (≈ 13 m) nor the step counts (23.6 vs 17.9 m) bear out; it is taken as a schema.

Modules of part 1: `frame.js` (frames, outline, stair constants), `stone.js` (masonry, slab and step shaders, the
floodlights), `geo.js` (quads, strips, boxes, merlons), `stair.js` (the Great Stairway, near steps / far ramps),
`terrace.js` (the retaining wall round the whole outline, its broken top, clamp sockets, the terrace top),
`ground.js` (plain, plaza, avenue, scrub, the spur and Kuh-e Rahmat), `trees.js` (today's umbrella pines along the
avenue and round the plaza, orchards on the plain), `fly.js` (the `?fly=1` debug camera).

Measured in the model (part 1): flights 63 / 48 steps, riser 0.1055, tread 0.378 (nosing to nosing), width 6.90,
top landing at y 0 = 11.71 above the bottom landing, niche 73.5 × 15.2, turn 21°; outline W 451.5, N 288, S 285,
E 385 (the east edge against the mountain is still a massing line, 10 % short of the report's 430; part 5).

## Parts to build next, in order

1. **The Gate of All Nations** and its forecourt: the mud-brick walls' footprint, the three stone doorways (bulls
   west, winged man-bulls east), the four columns (≈ 16.5 m), the avenue east to the unfinished gate.
2. **The Apadana platform** (≈ 2.6 m high) with its north and east relief stairways, then the hall's 36 columns
   (≈ 19-20 m) and the porticoes; the thirteen standing columns as they stand today.
3. **The north-west quarter**: the unfinished gate, the avenue's niched walls, the Hundred-Column Hall and the
   north fortification mounds.
4. **The Tachara and the Hadish palaces**, the Tripylon, Palace H and the south-west corner of the terrace.
5. **The Treasury**, the south and east edges, the eastern fortification and the tombs in the mountain.

## Pass 4 additions (part 1)
- Kuh-e Rahmat: elevation data (SRTM 1", public domain) sampled on a 100 m x 125 m grid in the terrace frame
  (dem.js). Along the stair's axis the ground starts to rise ~400 m east of the top landing, ~100 m up at 800 m,
  ~130 m at 1.2 km, ~180 m at 1.6 km, ~360 m at 2 km, ~500 m on the summit ridge 2.4-2.8 km out (highest in the grid
  ~680 m). From the default view the ridge stands ~10-11° above the eye. Source: data; sure to ~±15 m (30 m cells).
- Forecourt (satellite, turned into the terrace frame, ±3 m): paved square in front of the stair tx -46..-7.6,
  tz -38..33; paved entrance walk from the west tx -175..-46, tz -7..13 (20 m wide); gravel around them: the
  forecourt tx -47..wall, tz -70..62, and the long band along the front tx -140..-46, tz -220..260. No trees on the
  gravel; the avenue's pines start ~150 m out.
- Default view: lv-1's standpoint, on the gravel at tx -70, tz -10, eye 1.6 m, 14° right of square-on, 12° up,
  55° horizontal lens.
- Outer parapet of the lower flights where its merlons are restored: body ~0.3 m over the nosings at each block's lower
  end (cm-dblstair: the steps show between the merlons); unrestored reaches 0.5-0.9 m. Inner (upper-flight) parapet
  mostly broken to 0.2-0.5 m.

## Part 3: the Apadana

Sources: the excavation report's Apadana chapter (text, the table of column heights, the stairway table), satellite
imagery turned 21° with a metre grid (0.51 m/px; the column shadows give the standing columns one by one), photographs
from every side (open image collections, site photo libraries, travel photo sets). Grades as above.

**Apadana frame**: u east, v south (terrace axes), origin at the centre of the hall. Centre in the terrace frame
**tx 47.4, tz 123.0** (B: the hall's column shadows and both porticoes' rows fitted to the 8.65 m grid, ±1.5 m).

| Item | Value | Source |
|---|---|---|
| Hall | **60.50 m** square inside; 6 × 6 columns | A |
| Hall walls | mud brick, **5.32 m** thick (gone today: low kerbed footprints) | A |
| Column interval | **8.65 m** between axes, hall and porticoes on one grid; hall columns at u, v = ±4.325, ±12.975, ±21.625 | A |
| Porticoes | north, east, west, each **2 rows × 6** columns on the hall's lines; rows at ±44.1 and ±52.75 from the centre | A (plan, interval), B (row places: satellite ±1 m) |
| South side | a row of storerooms between the two southern towers; the southern courtyard about level with the floor | A |
| Corner towers | four, ≈ 20 m square (from the hall's outer wall ±35.57 to the platform edge), stairs to the roof; today low mounds of mud-brick debris | A (plan), B (size) |
| Platform | rock core and fill, **2.60 m** above the courtyards north and east; the west forecourt and the south at floor level | A |
| Platform edge | **±55.5 m** from the centre (≈ 111 m square without the stairs) | B (satellite: the east shelter's west edge, the portico rows + 2.75 m) |
| Levels | floor **y +2.6** (report: west forecourt > 14 m above the plain, the terrace edge there 14-15 m over datum); north and east courtyards **y 0** (the gate's floor level) | A |
| Column heights | hall 19.26, north portico 19.105, east 19.27, west 19.22 m (with the base, ≈ 0.1 m of it under the old floor) | A (table) |
| Hall column | base 1.555 (a square two-stepped plinth and a discoid torus), shaft 9.865, drooping leaves 1.165, rising leaves 1.445, volute block ≈ 3.13, double-bull impost ≈ 2.10 | A |
| North portico column | bell base 1.49, shaft 9.665, then the same composite capital (drooping 1.225, rising 1.505, volutes 3.12, bulls 2.10) | A |
| East / west portico columns | bell base 1.515 / 1.49, plain shaft **15.655 / 15.63**, impost ≈ 2.1: horned lion-griffins (east), double bulls (west) | A |
| Shafts | 48 flutes (one eastern column 52); foot ≈ 1.6 m across, tapering a little | A (flutes), C (diameter, photos against people) |
| Bell bases | round plinth, bell carved in leaves (east portico richer), torus | A |
| Standing today | **13** (the same as in 1840; 20 in 1619) | A |
| Which (grid: hall H(row from N, col from W); porticoes outer/inner row, row from N) | north portico: outer row, col 3 (the only one); hall: H(1,1), H(3,2), H(4,4); west portico: outer rows 1, 5, 6, inner row 3; east portico: outer rows 1, 3, 4, inner rows 2, 3; plus a short shaft (≈ 4 m) at west inner row 6 | A (count, the table's footnotes: hall col in row 4, both east cols in row 3, west col in row 3, north the only one), B (positions: one satellite shadow each) |
| Stairways | north and east, identical: **four flights of 31 steps** (rise 2.60 / 31 = 0.084 m); the two inner flights against the tower foundations' faces lead up to a long landing in front of the portico, the two outer flights converge to a central projection of it | A |
| Stair front | east: 27.24 + 27.155 + 27.31 = **81.705 m**; north: 27.22 + 27.20 + 27.25 = 81.67 m (wing, centre, wing) | A |
| Flights | run 30 treads × **0.40** = 12.0 m; width **6.3 m**, parapets 0.7 m; inner band and outer band 7.0 m deep each | C (tread from photos and the step count; width from the 16.7 m shelter on the satellite) |
| Parapets | crowned by four-stepped merlons with a rectangular recess on each face | A |
| Reliefs | the facades and parapets all carved: 23 tribute delegations, guards, dignitaries, horses and chariots in three registers framed by bands of twelve-petalled rosettes; the lion-bull combat in the triangles at the ends; three panels meant for inscriptions (the centre one blank; Old Persian on the south wing, Elamite and Babylonian on the north wing of the east stair); low relief, ≈ 3-6 cm, the polished figures darker than the matt ground | A (text), C (depth, colour: photos) |
| Central panel | the original audience scene was taken out in antiquity; in its place a panel of guards facing the centre | A (report, museum) |
| North stairway | the same plan, its reliefs badly weathered and mutilated, fragments put back | A |
| East stair shelter | a modern steel space-frame roof ≈ 88 m × 16.7 m over the whole stair, on steel posts | B (satellite), C (photos: underside ≈ 7 m over the landing) |
| Doorways | north portico to hall: two, stone jambs, stone sills; east and west: one each, 5.25 / 5.37 m; south: two | A |
| Today's surface | gravel over the platform; the walls' lines marked by low kerbed beds; fallen drums, capital and impost pieces lying about and gathered in rows; paths, timber boardwalk, rope rails, signs | C (photos) |

Terrace top (frame.js `topH`): from part 3 the courtyards north and east of the Apadana are at y 0 (they were a
ramp to 2.6), the west forecourt, the platform's footprint and the south at 2.6.
