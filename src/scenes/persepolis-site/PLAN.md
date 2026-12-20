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
