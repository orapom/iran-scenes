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

### The reliefs, 23 December 2026
Measurements and what each choice rests on: places/persepolis-site/NOTES.md "Reliefs". Files: relief-raster.js (the sculptor of height fields), relief-carve.js (its operations), relief-people.js, relief-dress.js, relief-lionbull.js, relief-beasts.js, relief-royal.js (the figures),
apadana-relief.js (who stands where), apadana-stone.js (facadeStone, the light in the shade, the rows of lamps). A figure is a list of operations in metres: masses and limbs with a rounded edge and a
cut round them, folds as steps, grooves, beads, curls, locks. To add one: write it with carve(), look at it with a raking light outside the scene, name it in apadana-figures.js or a palace's atlas.

### The plaster as built and the daylight in the halls, 23 December 2026
| What | How | Grade |
|---|---|---|
| The coat itself | the colours and finds as before (lime white outside, the Treasury's greenish-grey, red floors): unchanged | T, as given per palace |
| Its surface (gate-ground.js, 'plaster') | uneven over metres, straw and grit, fine cracks, brick courses of 13.5 cm telling here and there, the laps of a day's work every 1.9 m | A: how mud plaster on brick behaves; not found or measured here |
| Wear | rain runs and a dirty edge under parapets, a damp foot 0.4-1.2 m high with a faint line of salts, the coat rubbed thin lowest down; kept light, for these were kept-up palaces | A, low |
| Floors | trodden ways, dull patches, crazing | A, low |
| Daylight (door-light.js) | pools before the openings to the open air or a portico of the halls of the Tachara (5), Hadish (14), Hundred Columns (9), Tripylon (2): from each opening's own width, height and place in the plan; the even dimness lowered by as much. The columns' shade is not worked out; the Apadana's hall has its own fuller light | openings T; strength A (the eye used to the room) |

## Complete west

The complete state ("as built", `?era=complete`) of the west front, the Great Stairway and the Gate of All Nations.
Each part is built by the same functions as today's ruin from one plan, with `complete = true`: terrace.js, stair.js,
ground.js, gate.js, plus complete-parapet.js (whole merlon runs, fresh cut stone) and complete-gate.js (what the ruin
no longer has). Grades: **M** measured (report, satellite, today's stones), **T** excavated trace (footings, sockets,
fallen pieces), **A** reconstruction by analogy (mainstream published reconstructions, other Achaemenid buildings),
low confidence where it says so. References were looked at only; no geometry or image taken from them.

| Choice | Value | Grade, what it rests on |
|---|---|---|
| Terrace wall | today's courses whole, no fallen or set-back top blocks, no modern repairs, clamp sockets covered | M (today's courses), T |
| Terrace parapet | stepped four-tier merlons on a coping along every built edge (not against the mountain), ≈ 0.95 m pitch | T (merlons fallen at the wall foot, restored ones by the stair), A (spacing as the stair's) |
| Great Stairway | 2 × (63 + 48) steps sharp-nosed; outer and inner parapets whole, a merlon every ≈ 0.95 m; runs along the top landing | M (steps, parapet thickness), T (restored merlons) |
| Modern things gone | rails, timber step covers, plaza paving, shelter, signs, lamp masts, floodlights, boardwalk, glass, visitors, trees, the town and roads | — |
| Plain | the land as today's model without the road, gravel and paving; the approach a beaten earth track | A |
| Stone | the same grey limestone fresh from the chisel: no crust, flaking, rust or runs; joints hairline | A (sheltered surfaces and excavated blocks) |
| Gate plan | as today's (PLAN Part 2): 24.75 m square room, walls 4.9 m, doorways W/E 4.5 m wide, S 5.125 m | M |
| Jambs | whole in today's course heights up to the lintel at 11.77 m, the lintel through the jamb's depth | M (the east lintel in place) |
| Cornice | torus, three-step cavetto and top slab over the W and E doorways outside | T (the block on the east doorway's north jamb) |
| South doorway | jambs whole to a lintel at 8.2 m | **A, low**: its height is not preserved; set lower than W/E as a secondary door |
| Walls | mud brick to the roof (17.8 m); outside, 1.6 m bays with every other one a 0.45 m niche, as the footings, from the plinth to 15.4 m; no windows (the plan shows none, only the three doorways) | T (footings, niches, plan), A (height) |
| Plaster colour (pass 2; superseded 24 Dec 2026: greenish grey, NOTES.md "White, grey or green") | outside a lime-white coat (warm off-white) over the mud plaster, thinner in patches where the buff shows; inside the hall red ochre over the white | **T/A, low**: painted plaster from Persepolis analysed in museum collections: a white layer, then red (hematite/ochre) paint, clay-bound; red-painted lime floors; the Treasury's walls painted likewise; Pasargadae plaster greyish green. Find-spots not recorded, so which walls were red is not known: here only the hall's inside |
| Plaster surface (pass 2) | hand-laid: waviness over metres and trowel sweeps (normal only), faint runs under the parapet, mud splashed up the foot, arrises softened and worn to the buff (only convex arrises: the builder knows them) | A (mud-plastered walls in the region, mainstream reconstructions) |
| Batter (pass 2) | outer faces lean in 1.2 % (0.21 m over 17.8 m), inner faces plumb; the stone jambs stay plumb, standing a little proud higher up | **A, low**: usual in thick mud-brick walls; not measurable at the gate |
| Plinth (pass 2) | the plaster thickened 5 cm from the socle to 1.3 m round the outside; the stone socle 0.62 m, 8 cm proud | A (the footings' stone base course), T (socle) |
| Roof | flat: main beams in the double bulls' saddles along the room's z, joists across, planks at 16.9 m, earth to 17.8 m; parapet 0.95 m with stepped merlons 1.35 m | M (column height 16.66), A (timber layout, parapet) |
| Glazed frieze | rosettes, white and yellow on turquoise, between yellow bands, under the parapet, round all four faces; pass 2: laid as bricks 33 cm long in 8 courses (running bond), each brick its own tone and gloss, the design slipping a little at the joints | **A, low**: by analogy with the glazed bricks of Susa (brick size, design painted across the joints); glazed brick fragments from Persepolis exist in museum collections |
| Columns | all four whole with their double-bull capitals, square to the room | M (the SE one re-erected whole) |
| Colossi | the west bulls with face, muzzle, eyes, ears and horns (hoof to horn tip 5.5 m, horns 2.3 m apart); the man-bulls with faces, crowns and wings unbroken | M (report reconstruction sizes), A (head forms after the bull capitals) |
| Doors | two timber leaves per doorway on pivots in the stone sockets at the inner corners, standing open into the room, bronze bands | T (the pivot stones), A (leaves, bands) |
| Floor and bench | stone slabs in the room as in the passages; the bench whole along the walls; the stepped stone at the north wall | T (bench and passage slabs), A (room paving: mainstream reads stone or hard plaster) |
| Avenue east | its walls to 6.2 m, plastered, merlons on top | **A, low** |
| Night | no floodlights: 8 bronze braziers (4 before the colossi, 4 in the room), a small warm flickering light | A |
| Torches (pass 2) | 15 bronze cressets on 2.5 m timber poles: 2 at the stair's bottom landing, 1 on each middle landing, 2 on the top landing, 9 behind the west front's parapet about 25 m apart; light reaching about 16 m (complete-light.js) | **A, low**: no fitting survives and the reliefs show none; a guarded gate and stair would have had fire at night |
| Moonlight (pass 2) | by night the complete state's materials fade toward a cool grey (night vision) with a cool fill from the moonlit sky, so the plaster and stone read grey-blue, not brown; the torches stay warm | — |
| Shaded faces by day (pass 2) | the fresh stone takes the sky's and the sunlit plain's fill on faces turned from the sun: the front's shaded returns ≈ half the lit face, as in photos (were near black) | M (photos of the west front's returns) |
| Proportions check (pass 2) | today's model seen from the photo cm-gate-front's spot puts the man-bulls' crowns at 0.82 of the lintel's height, the photo 0.83; bulls, lintel (11.77 m) and walls kept | M |
| Light in the room | the sky reaches in through the doorways only (gate materials' roof shade) | — |
| People | none in the complete state yet | — |

## Complete Apadana

The Apadana as built (`?era=complete`), from the same plan and the same functions as today's ruin (apadana*.js, each
given `env.era`), plus apadana-hall.js (walls, doorways, roof, towers) and apadana-capital.js (the impost animals).
Grades as in "Complete west": **M** measured, **T** excavated trace, **A** reconstruction by analogy. References were
looked at only; no geometry or image taken from them.

| Choice | Value | Grade, what it rests on |
|---|---|---|
| Columns | all 72 whole at the report's heights: 36 in the hall and 12 in each portico; hall and north portico composite (bell base, fluted shaft, drooping and rising leaves, volute block), east and west plain shafts on bell bases; 48 flutes | M (the report's table of heights and parts; the 13 standing ones) |
| Impost animals | double bulls on the hall, north and west columns; horned lion-griffins on the east portico; 2.1 m, saddle at 1.04 m, folded forelegs, collar, curled chest | M (height, report), T (fallen impost blocks), **A, low** for the griffins' place: the report gives the east portico, other accounts leave it open |
| Beams | cedar beams lying in the saddles, N-S over the hall and the north portico, E-W over the east and west porticoes; joists 0.32 m every 0.6 m, planks under | A (the saddles' width and direction; cedar named in the foundation texts of Susa), low for the joist spacing |
| Roof | flat earth roof 1.5 m over the beams (top ≈ 23.3 m above the court), parapet of stepped merlons round every edge | A (as the gate), low for the thickness |
| Walls | mud brick 5.32 m thick round the hall, plastered, plain (no niches or windows on the faces: none known) | M (thickness, report), A (plain faces), **low** |
| Corner towers | four, to the platform's edge, 3 m above the roof with their own parapets | T (the mounds and their plan), **A, low** for the height |
| South side | a closed storerooms' block between the south towers, two small doorways into the hall | T (plan), A, low |
| Doorways | north two (4.6 m), east and west one (5.3 m), south two (2.6 m); stone jambs, lintel at 10.6 m (south 6 m), sill, stepped cornice outside; timber leaves open into the hall | M (widths), **A, low** (heights scaled from the gate's doorways and the columns) |
| Plaster (superseded, see line below) | lime-white outside; red ochre over white inside the hall; red plaster floor in the hall | **T/A, low**: painted plaster and red-painted floor fragments from Persepolis in museum analyses (hematite); find-spots unknown |
| Glazed frieze | rosettes on turquoise round the towers' outer faces and the south face, under the parapet | **A, low**: glazed bricks of Susa's Apadana; glazed fragments from Persepolis exist |
| Stairways | every relief figure whole and crisp (no pits, chips, cracks, lost faces or noses), every merlon in place, steps sharp, no shelter | M (today's figures and layout), T (restored merlons) |
| Central panel | kept as today's guards facing the centre (the audience relief once there was taken away in antiquity; not rebuilt) | M, a deliberate gap |
| Paint | none on the reliefs: stone left fresh grey | restrained by rule; traces are known but too scant to draw a scheme |
| Platform | top course whole and true, paved with stone slabs on a 4 m grid; no gravel, beds, rails, lamps, boardwalks or signs | M (courses), A (paving) |
| Light inside | the roof's shade worked out from the plan in the shader (sun only through the doorways and the open porticoes; sky 0.5-0.9 near the doorways) | — (the site's shadow map does not cover the Apadana) |
| Night | 14 bronze braziers on tripods (3 on each stair's landing, 4 before the portico doors, 4 inside the hall), light falling off as 1/r² to ≈ 24 m; moon fill inside by the sky that reaches in | **A, low**: no fittings survive |
| People | none in the complete state yet | — |

## Fix pass 1

22 Dec 2026, after two outside reviews of the live colossi and complete Apadana. Where this section and "Complete
Apadana" differ, this one holds. Grades: **M** measured, **T** trace found by the excavation, **A** analogy.

**The colossi**, metres over the plinth and behind the chest's front (x). Fronts from the excavation report's 1:100
elevation of the west doorway (118 px/m on the scan), sides from a photograph from the plain whose camera was solved
from the jamb and the NW column, the man-bulls from level views of the east doorway.

| What | Was | Now | Grade, source |
|---|---|---|---|
| Brisket's foot; knee | 1.62; 1.17 | 1.85; 1.30 | M, elevation and photograph |
| Leg (hoof to brisket) / body (brisket to back) | 0.93 | 1.09 | M |
| Cannon's width; legs' centres from the axis | 0.32-0.39; 0.45 | 0.30; 0.37 | M, elevation |
| Tail; hind hooves | -5.07; to -4.8 | -5.98; -2.5 to -3.4 and -4.8 to -5.6 | M (photograph, ±0.2) |
| Lost face of the bulls | leaning back 30° | nearly upright at x 0, the crest to 5.2 | M (photograph) |
| A third foreleg behind the chest | yes | none | no photograph shows one |
| Locks | 10-11 cm apart, in the mesh | 7-7.8 cm, breast panel ten across (43% of the chest) | M (counts), drawn in the shader |
| Man-bulls: beard's foot; crown's rim | 2.85; 5.9 | 3.1; 6.28 | M (level view, scaled by the chest), ±0.1 |
| Wing | bumps, tips to 5.5 | rows of coverts lengthening to flight feathers, tips to 6.1 | M (outline), rows drawn from close views |
| Bulls' heads (complete) | rounded | the elevation's: poll 5.36, eyes 4.42, muzzle's foot 3.4, horns 2.3 across | M (outline), **A** (carving) |

Stone today: warm buff under a thin grey skin flaked off in sheets with pale chipped edges; honey on the jambs' ends;
the beds hairlines, the upright joints nearly lost. Complete: the same stone fresh, warm grey, polished.

**The complete Apadana**

| Choice | Value | Grade, what it rests on |
|---|---|---|
| Plaster | walls and floors mud plaster with a greenish-grey finish coat (was white outside, red inside, red floor) | **T, high**: the report found this coat on this building's walls and floors alike |
| Windows | five in the north wall, six in the east, six in the west, between the column lines | **T/A, medium**: the report calls this count justifiable and saw what may be a fallen window frame; not proved |
| Niches | five in the south wall, 1.1 m deep | **A, medium**: the same passage |
| Their size and frames | 2.1 x 3.9 m, sill 1.1 m, grey limestone frames in two steps under a cavetto | **A, low**: the site's stone windows |
| Towers' outer faces | three groups of three half-round shafts, 0.84 m across, plastered | **T** (found on the south-east tower's east face; the report gives them to all exposed faces), **A, low** for size and spacing |
| Towers' doorways from the porticoes | 2.72 m wide, two leaves, shown closed | **T** (width), A (height 4.6 m, leaves) |
| Towers' stairs | not built: found 1.40 m wide, risers 16 cm, turning up to the roof | T; a gap |
| Impost beasts | foreparts through drawn sections, locks, collars, manes; lion's mask with horns on the east portico | M (height 2.10, saddle about 1 m lower), T (fallen capitals), A for the lion's face |
| Daylight inside | each doorway's and window's light with the columns' shade, on a 1.4 m grid (apadana-light.js); the sun's beams and the columns' shadows per pixel; brightness as an eye used to the room sees it | computed from the plan |
| Timber plate under the joists | round every wall | **A, low** |

## Part 4: the Tachara

Status 22 Dec 2026, pass 1: built in both states (`tachara*.js`, listed in `tachara.js`, registered in `parts.js`).
Tachara frame: u east, v south, origin the hall's centre. M measured in the report's drawings (figs 90-94, page scans
of the 1953 publication), T a trace on the ground or in photos, A analogy. Reference images: records-tachara.md in the
work folder. Every coordinate of the walls, frames and columns is in `tachara-plan.js`.

| What | Value | Grade, source, confidence |
|---|---|---|
| Place | hall centre at tx 15.2, tz 201.3 | T: satellite and survey agree to ~1.5 m; ±1 m |
| Outline | 29.0 x 41.7 m, u ±14.46, v -21.85 to 19.88 | M, figs 90, 92; high |
| Levels | floor 2.41 m over the south court; the lower smooth course 1.42 m, the upper one set back ~1 m | M, fig. 91; high |
| Hall | 15.4 x 15.1 m inside, walls 1.5 m, 12 columns (4 x 3) | M, fig. 92; high |
| Portico | 15.4 m wide, 8 columns (4 x 2) | M, fig. 92; high |
| Northern rooms | two, 4 columns each, with narrow rooms round them | M/T, fig. 92; medium |
| Column base | two square steps 0.78 and 0.61 m, 0.145 + 0.13 m high; shaft 0.435 m, wood | M, fig. 94; the wooden shaft T |
| Doorways, large | opening 1.385 x 4.185 m, 5.95 m high with the cornice, 26 flutes | M, fig. 93; high |
| Doorways, guardrooms | 1.05 x 3.66 m, 5.37 m high | M, fig. 93; high |
| Doorways, small | 1.04 x 3.137 m, 24 flutes | M, fig. 93; high |
| Doorways, north | 1.465 x 4.18 m | M, fig. 93; high |
| Windows and niches | opening 0.95 x 1.435 m, sill 0.38 m over the floor, 24 flutes; 4 windows, 10 niches | M, fig. 94; high |
| Antae | 7.52 m high, 1.03 x 1.5 m, stepped from 5.93 m | M, fig. 94; high |
| Beams and roof | beams' underside 5.93 m, roof about 8.1 m over the floor | T (the antae's cut); the roof A, medium |
| South stair | two flights, 20 risers of 0.1205 m; facade panel 2.06 m, 2 x 9 guards, inscription panels, lion and bull | M, figs 90, 91 and photos; high |
| West stair (later) | v -14 to 2.6 outside the west wall, two flights to a landing at v -5.6 | M, figs 90, 91; medium |
| Wooden doors | hall south, hall north (two), west entrance only | T, the report; medium |

Difference to settle: `frame.js` has the terrace's west edge here at tx -19.6; the survey and the satellite give about -15.

**The files**: `tachara-plan.js` (the measured plan), `tachara-frame.js` (one doorway, window or niche from its drawing),
`tachara-frames.js` (all 29 and their carved jambs), `tachara-antae.js`, `tachara-platform.js`, `tachara-flight.js` (one flight with
its parapet), `tachara-stair.js`, `tachara-ground.js`, `tachara-hall.js` (as built only), `tachara-figures.js` and
`tachara-atlas.js` (the reliefs, sculpted by the Apadana's workers into one 16 x 8 m height texture, only when a visitor comes
within 130 m), `tachara-geo.js`, `tachara-stone.js` (the stone, and the palace's own sun shadow: the site's shadow box ends
100 m north of it).

**Today** takes from the whole stones what the plan of the remains and the photographs show lost (`now` in the plan; `KEEP` in
`tachara-stair.js`; `losses()` in the atlas). The upper course's single blocks, the walls' base blocks and the fallen stones follow the
drawings in kind and density, not one by one (A, medium).

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Walls, rooms, openings, four doors | M / T: the report's reconstructed plan and its door pivots |
| Dark stone polished to a gloss | M: the report ("exceptionally glossy"), the surfaces that keep it |
| Red floor in every room | T: found in the north-west rooms; the report extends it to the whole building |
| Wooden shafts, no stone ones | A, medium: no shaft was ever found |
| Double-bull brackets on the columns | A, low: the royal tombs' carved fronts |
| Beams at 5.93 m, stepped eaves | T: the cuts in the antae |
| Roof at 8.1 m, parapet, large merlons | A, low |
| Walls pale inside and out | A, low |
| Braziers, paved court | A, low |
| The winged ring and sphinxes on the parapet | T: one sphinx survives, the rest by the report's description |

**Texts** (23 Dec 2026): the Old Persian ones on both stairs, the western anta and the southern doorway's jambs and their Elamite versions are cut sign by sign, and today the Kufic text of AH 344 (`tachara-texts.js`,
`tachara-text-west.js`; NOTES.md "Inscriptions"). **Left out**: their Babylonian versions, the garments, the windows' borders: plain, until each is read sign by sign. The guard and the flower stem on the corner stones at the stairs' feet; the holes for the king's gold ornaments; roof drains.

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 853 and 375 x 812, console clean; the walk goes up both southern flights,
through the portico, the hall, the northern and western doorways, and jambs stop it; the default view is the same picture and frame
time as without the palace. Frame cost in views of the palace: +0 to 2.6 ms (preview machine, busy). The scene file has to add the
parts and their walking ground (the work folder's `tachara-scene.patch`).

## Part 5: the Hall of a Hundred Columns

With its court, the Army Road and the Unfinished Gate. Status 22 Dec 2026, pass 1: built in both states (`hundred*.js`, listed in `hundred.js`,
registered in `parts.js`). Hall frame: u east, v south, origin the hall's centre. **M** measured in the excavation report's drawings (figs 58-62, page
scans of the 1953 publication) or its text, **T** a trace on the ground, the satellite or a photo, **A** analogy or estimate. Reference images:
records-hundred.md in the work folder. Every wall, frame and column in coordinates: `hundred-plan.js`.

| What | Value | Grade, source, confidence |
|---|---|---|
| Place | hall centre at tx 185.5, tz 155.9 | T: satellite turned to the terrace axes, its offset taken from the gate and the Apadana; ±1 m |
| Turn | the complex stands ~0.4° clockwise of the terrace axes; kept parallel here, the gate shifted 1.2 m east instead | T, satellite; medium |
| Levels | hall floor 11.64-11.71 m over the datum, y 0.03; court 11.75-12.2, y 0.06; street under the south edge 9.30, y -2.4 | M, fig. 58; high |
| Hall | 68.50 m square inside; 10 x 10 columns, 6.227 m apart | M, text and fig. 59; high |
| Walls | north 3.45 m, the others 3.1 m; outer walls 3.4-3.9 m, niched outside in three steps | M, figs 58, 59; niches' spacing T |
| Portico | 56 m wide, 2 x 8 columns on the hall's lines, its front at v -52.4 | M; high |
| Corridors and rooms | 2.7-2.9 m wide on three sides, partitions with 1.9 m openings; two pairs of guardrooms | M / the report's reconstruction; high |
| Column | 12.96 m with its impost, hall and portico alike | M (computed in the report); high |
| Its parts | bell base 1.0, torus 0.22, shaft 6.45, capital 3.9, bulls 1.39 m; shaft 0.94 m across at the foot | A: the Apadana's north portico x 0.672, checked on a photograph of the re-erected column (10.9 against 10.6 m to its broken top); medium. 36 flutes: C, a count on photographs, low |
| Doorways, north (2) | opening 4.0 x 9.18 m, 12.1 m with the cornice, 3.25 m deep | M, fig. 62 A; high |
| Doorways, south (2) | 3.12 x 8.35, 10.87 m high, 2.92 m deep | M, fig. 62 B; high |
| Doorways, east, west (2 + 2) | 2.10 x 6.29, 8.58 m high, 3.2 m deep | M, fig. 62 C; high |
| Doorways, guardrooms (2) | 2.02 x 6.29, 8.5 m high | M, fig. 62 D; high |
| Windows (7), niches (29) | opening 1.39 x 2.3 m, sill 1.31 m, 5.02 m high; niches 0.75 m deep | M, fig. 61 A; high. The report's text counts nine niches in three walls and two in the north |
| Where they stand | doorways midway between the third and fourth column lines, windows and niches on the lines between | M, fig. 59 (every opening within 0.3 m of the grid); high |
| Guardian bulls | stone 6.5 x 1.75 m, front 1.7 m before the portico; the beast the gate's x 0.9 | M (plan), A (height 4.9 m); medium |
| Court | 69 m wide, 57 m to the gate; double wall with rooms on the west, wall with rooms and a recess of 2 x 8 wooden columns on the east | M / the report's broken lines, T on the satellite; medium |
| Unfinished Gate | 55 x 38 m, room 27 x 26 m, passage 5 m; jambs 6.7 m long; four bases 9.06 m apart | M, figs 58, 59, T; medium. The western half was never dug: planned only |
| Its bases | steps 2.52 x 0.62 m and 2.08 x 0.53 m, torus 0.3 m, drum 1.8 m across, unfluted | M, fig. 61 B; high |
| Its double-bull capital | the shared bull unit at full size (2.1 m) | M, fig. 61 C; high |
| Army Road | 9.4 m between its walls as the gate's part has it, rooms 7 m deep north, 4.3 m south | T, satellite. The satellite gives about 8.2 m for the road: gate.js's own figure to settle |

**What each doorway carries** (the report's description and plates 94-117): north, the king in audience under his canopy over five rows of ten guards; south,
the enthroned king over three rows of throne-bearers (four, five, five), the winged symbol above; west, north doorway, the hero and a bird-headed monster; west,
south, a lion; east, north, a horned lion-monster with a scorpion's tail; east, south, a bull; guardrooms, two guards, the first behind a tall shield. The king faces north everywhere,
the hero faces into the hall, the guards face the portico.

**Today**: what stands of each frame (`now` in the plan) follows the plan of the remains and photographs; the niches' losses are placed by kind, not one by one (A).
The bases lost in the 1930s plan are low lumps, though most have been set out again since (satellite). About one base in four carries a stump. One portico column was
re-erected whole (photographs, its shadow on the satellite). Fallen stones lie in the rows the satellite shows. The footings are modern restorations.

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Order and height of the columns; double bulls in the hall | M; the portico's had human-headed bulls (the report): shown as bulls, a gap |
| Roof: beams at 12.24 m, top at 13.9 m, stepped parapet | T for cedar (the ash on the floor), A for the layout, low |
| Hall roof higher than the corridors', an opening over each niche | the report's suggestion, not proved; low |
| No doors; curtains | the report found no pivots and thinks curtains alone hard to believe; low |
| Pale walls, white coat on the floor | T: patches of white plaster on the hall's floor; walls A, low |
| Bull walls (antae) in stone to the eaves | A, low |
| Court floor of trodden mud plaster, walls 5.4 m, road walls 6.2 m | T (mud-plaster floor), A for the heights, low |
| The gate: walls risen to 1-2.7 m, scaffold, waiting blocks | A, low: it was left unfinished, how far its walls had risen is not known |
| Braziers | A, low |

**The terrace round it**: `terrace.js` has the ground 0.3-1.2 m too high here and 3.4 m at the hall's southern edge, where the real ground drops 2.4 m to the street.
`hundred-ground.js` lays its own floor and sinks the terrace's mesh under it (`levelTerrace()`, called in the scene file); south of the street the old level comes back in a bank until the Treasury is built.

**Files**: `hundred-plan.js`, `hundred-stone.js` (the Tachara's stone under this place's own light, shadow and roofs), `hundred-frame.js`, `hundred-frames.js`, `hundred-figures.js`,
`hundred-atlas.js` (16 x 8.25 m of relief), `hundred-column.js`, `hundred-columns.js`, `hundred-bulls.js`, `hundred-walls.js`, `hundred-hall.js`, `hundred-ground.js`, `hundred-road.js`, `hundred-gate.js`.

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 800 and (today) 375 x 812, console clean; the walk goes from the court over the timber walk through the portico, the hall and
its southern doorway, the western doorway and guardroom, through the gate, along the road, and down the corner stair to the street; jambs, columns and niches stop it. The default view is the same picture as
without the part (only the moving birds differ). Frame time: all the part's pieces together add 1.4-6 ms from inside the hall and court (dpr 1), on a machine under very heavy load; not measured on a quiet one.
The reliefs appear 6-8 s after a visitor comes near (longer under load).

**Left out, for the next pass**: the human-headed bulls of the portico's capitals; the eagle-headed double capital by the road; the 32-columned hall and the garrison east of the court; the
stair up to the Council Hall; the guards' and bearers' dress nation by nation (types only); the wooden columns and roof of the court's eastern recess; visitors.

## Part 6: the Hadish and the palaces D, G, H

Status 22 Dec 2026, pass 1: built in both states (`hadish*.js`, listed in `hadish.js`, registered in `parts.js`). Hadish frame: u east, v south, origin the centre of the
Hadish's hall; the three smaller palaces are laid out in it too, for the report draws them together. **M** measured in the excavation report's drawings (figs 95-99, 113, 116, 117,
120-122, page scans of the 1953 publication) or its text, **T** a trace on the ground, the satellite or a photo, **A** analogy or estimate. Reference images:
records-hadish.md in the work folder. Every wall, frame and column in coordinates: `hadish-plan.js`.

| What | Value | Grade, source, confidence |
|---|---|---|
| Place | hall centre at tx 57.2, tz 279.3 | T: satellite, its offset taken from the Tachara next to it; ±1 m |
| Levels | western court 15.42, floor 17.90, stair heads 17.97, southern landings 15.12, harem floor 8.62 | M; high. Here all hang on the Tachara's court as built (y 2.57), which stands about 1.1 m lower than its own level (15.42 - 11.71 = 3.7): a difference in `frame.js`'s `topH`, to settle for the whole south-west |
| Outline | 56.2 m wide, v -27.5 to 15.6, the balcony's edge at 17.64 | M, fig. 97; high |
| Hall | 26.5 m square, 6 x 6 columns 3.787 m apart | M; high |
| Portico | 6 x 2 columns, open to the north | M; high |
| Apartments | one each side: a room of four columns, one with alcoves, three small rooms; two guardrooms; a stair to the roof in the east | M / the report's reconstruction from guide lines on the rock; medium |
| Column base | plinth 0.51 m in radius, bell 0.5175 m, torus 0.1575 m | M, fig. 98 D; high |
| Shaft and capital | stone, fluted, under double bulls | T: pieces found in the harem below; 32 flutes and the bull's scale (0.6) A, low |
| Doorways of the hall (5) | opening 1.74 x 4.71 m, 32 flutes, 6.9 m high | M, fig. 99 A; high |
| Doorways, guardrooms (2) | 1.22 x 4.005 m, 30 flutes | M, fig. 99 B; high |
| Doorways, inner rooms (4) | 1.025 x 3.48 m, 28 flutes | M, fig. 99 C; high |
| Windows (25) and niches (4) | opening 1.02 x 1.475 m, 26 flutes, sill 1.2 m over the floor | M, fig. 99 D; high. The portico's two side windows T (sill slabs) |
| Antae | 7.14 m on two steps of 0.26 m | M, fig. 98 E; high |
| Beams, roof | beams' underside 7.66 m (the antae's top), roof 9.9 m | T for the beams, A for the roof, low |
| Western stair | 2 x 30 risers of 8.5 cm, 24.1 m long, front 8.4 m, landing 3.64 m | M, figs 96 B, 97; high |
| Eastern stair | four flights of 15 (report: 14 and two on each landing), middle 4.13 m, 17.4 m long | M, figs 95, 96 A; high |
| Balcony and southern stairs | 1.15 m walk behind a parapet 0.35 m thick; 31 steps to each landing, 2.85 m down; then a flight cut in the rock to the harem | M, fig. 98 B, C for the upper; the lower flights' 36 steps A, medium |
| Eastern gate | four columns, niched walls | M, fig. 97; medium |
| Palace H | front line at v -22.4, hall 4 x 4, portico 6 x 2, room 2 x 2 | M, figs 120, 121 (the report calls its plan tentative); its floor 1.9 m over the court A |
| Palace G | platform 51.7 x 38 m; its southern front 30.38 m, over the marks found on the rock | M, figs 116, 117; the floor 2.0 m over the court M (the front's height) |
| Palace D | sill, mud wall's line, two column bases, the L-shaped pedestal | M, fig. 113; high. Restored footings of the substructure T (satellite), their height A |

**What the carvings show** (the report's description, plates 159-205): doorways of the hall, the king under the parasol with two attendants, leaving to the north and entering from
the side rooms; guardrooms, two guards; inner rooms, bottle and towel, censer and pail; the hall's windows three servants; the southern windows a man leading an ibex. Western stair: guards at three
framed panels, over them the winged symbol with its bearded figure between two sphinxes; servants, palms, the lion on the bull. Eastern stair: two pairs of guards at the middle panel, the lion and bull twisted
into the corners, eight guards on each end. Palace H's front: sixteen guards a side from palace G, tribute-bearers from an older palace.

**Today** follows the plan of the remains for what stands (`now` in the plan): ten of the eleven doorways, whole or by one jamb, seven windows, two antae under modern caps, the bases in rooms 9 and 10 and one in the portico.
The fallen stones, the lost blocks and the broken edges are in kind and density, not one by one (A). The hall's floor is real bedrock: its joints here are made, not traced (A).

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Walls, rooms, openings, doors | M / T: the report's reconstructed plan and its door marks |
| Stone columns in the hall and portico; the same in the apartments | T, medium: the pieces fell into the harem; which rooms they stood in is not known |
| Red floor | A, low: the Tachara's |
| Court walls niched, 5.2 m; gate 7.7 m | T for the niches (cuttings on the stairs' stones), A for the heights, low |
| Palace H: not there | the report thinks it later than the fire (pp. 43, 279-282); it stood here whole until 23 Dec 2026. Open ground instead: what stood before is unknown |
| Palace G: only the platform and its front | nothing of the building was found: left out on purpose |
| Palace D: portico, hall, side rooms round the few fixed lines | **A, very low**: the report only suggests a plan like the Tachara's |
| Braziers, parapets, pale plaster | A, low |

**The terrace round it**: south of the palaces the real ground lies 9.35 m under the Hadish's floor. `sinkTerrace()` (in `hadish-south.js`, called in the scene file) takes the terrace's rough top and its outer wall
down there (tz over 294, dying out at tx 126-142), and clears the rough top from D's court. The low ground lies at y -4.23.

**Files**: `hadish-plan.js`, `hadish-stone.js` (the shared stone under this place's own light, shadow and roofs), `hadish-frame.js`, `hadish-frames.js`, `hadish-atlas.js` (16 x 8 m of relief; servants, rosettes, palmettes and
the stairs' lion and bull come from the Tachara's), `hadish-platform.js`, `hadish-stair.js`, `hadish-eaststair.js`, `hadish-south.js`, `hadish-columns.js`, `hadish-hall.js`, `hadish-ground.js`, `hadish-g.js`, `hadish-h.js`, `hadish-d.js`.

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 800 and 375 x 812, console clean; the walk goes up the western and eastern stairs, through the gate, portico, hall and side rooms, out to the balcony, down both rock-cut
stairs to the low ground, and on to palace H; jambs, walls and columns stop it; every place on the site map can be reached. The default view is the same picture as without the part (only the moving birds differ). Frame time: all the pieces together
add 0.6-6.7 ms in their own views (dpr 1, machine under heavy load): the 6 ms budget is not proved on a quiet machine. The reliefs appear some seconds after a visitor comes near.

**Left out, for the next pass**: the two outer niches the report suspects south of the small rooms; every text (panels, antae, doorways, garments, column tori): plain, until each is confirmed sign by sign; the guards on the stairs' newels; the guardian animals at the gates; the
two guards cut in the rock beside the south-western stair; the servants' attributes in their real order; the pavilion below palace H; the benches today; visitors.

## Part 7: the Tripylon

The Central Palace, the report's Council Hall. Status 22 Dec 2026, pass 1: built in both states (`tripylon*.js`, listed in `tripylon.js`, registered in `parts.js`). Tripylon frame: u east, v south, origin the
measuring stone in the middle of the hall. **M** measured in the excavation report's drawings (figs 51-57, page scans of the 1953 publication) or its text, **T** a trace on the ground, the satellite or a photo,
**A** analogy or estimate. Reference images: records-tripylon.md in the work folder. Every wall, frame, floor and column in coordinates: `tripylon-plan.js`.

| What | Value | Grade, source, confidence |
|---|---|---|
| Place | hall centre at tx 120.4, tz 195.4 | T: satellite and the Apadana's platform; ±1.5 m |
| Levels | northern court y 0.02, stair's foot 0.11, floor 2.74, western rooms and southern vestibule 3.64, street by the harem -2.4 | M (the report's levels less 11.71); high |
| Hall | 15.46 m square inside, four columns 5.2 x 5.26 m apart | M, figs 51, 52; high |
| Porticoes | north 15.8 m wide between towers, two columns at v -15.5, its edge at v -20.95; south two columns at v 15.8 | M, fig. 52; high |
| Doorways (3) | opening 2.8 x 6.72 m, 2.6 m deep, 9.1 m to the cornice's top | M, fig. 56; high |
| Column | bell base on a round plinth 0.135 m high, full torus, 36 flutes, capital under double bulls | M for the base, girth and order of the parts, fig. 54 (1:40); the flutes' number and the height, 10 m to the beams, A, low |
| Benches | 0.53 m deep, 0.495 m high | M, fig. 56; high |
| Northern stairway | on each side 20 + 2 + 8 risers of 8.8 cm, 27.7 m long, 7 m deep; the middle 7.3 m wide; parapet 0.70 m over the steps | M, fig. 53; high |
| Southern stairway | six risers of 15 cm, 2.45 m wide, parapets 0.265 m | M, fig. 57; high |
| Inner court and western rooms | court 28 x 10.5 m with two porches; the rooms west of the corridor on wooden columns | M / the report's reconstruction, fig. 52; medium. The eastern half had washed away: mirrored from the west |
| Eastern edge today | dry-stone wall 21.8 m long, 1 to 2.2 m high, great rough blocks under the doorway | T, one photograph from the mountain; line and height ±0.5 m |
| Shelters today | one over the stairway, one over the eastern doorway | T, satellite and photographs; ±1 m, heights ±0.5 m |

**What the carvings show** (the report's description, plates 62-87): north and south doorways, the king with staff and flower under the parasol, two attendants behind, the winged symbol above; east, the king enthroned and
the prince behind him, on a dais carried by twenty-eight bearers in three rows. Stairway: four guards each side of a blank panel, sphinxes and palmettes over them; the lion on the bull standing on the outer front and lying along the slope of the
inner one; guards at the landings and ends; Persian nobles in fluted tiaras and Medes in round caps climbing, holding flowers or each other's hands. Southern stairway: nine guards outside each parapet, servants with food inside.

**Today**: the northern doorway under a lintel put back in new stone, the south's western jamb, the east's two (plates, photographs); the western walls restored in low clay, a stone kerb north and east; bases, drums and rubble laid along the hall's
western side and the southern portico: in kind and place, not one by one (A).

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Walls, rooms, openings | M: the report's reconstructed plan |
| Heights: hall roof 12 m over the floor, corridors 10.4, low rooms 6.4, towers 1.2 m over the hall | A, low |
| Bulls on all capitals | A: the hall's bore bearded human heads (a gap, below); the court's porches horned beasts |
| Two-leaved doors | A, low |
| Red floor, pale plaster, braziers, stepped merlons on the roofs | A, low (the Tachara's; the stair's own merlons are M) |
| The way down from the north-eastern guardroom to the street by the harem | T for the way, A for its 30 steps, low |

**The terrace round it**: `sinkTripylon()` (in `tripylon-ground.js`, called in the scene file) takes the terrace's rough top down under the northern court, the eastern way and the western rooms, and meets the floor of the Hall of a Hundred Columns' street.
Today the eastern doorway ends at the dry-stone wall: the walk goes round by the northern court.

**Files**: `tripylon-plan.js`, `tripylon-stone.js` (the Hadish's stone under this place's own light, shadow and roofs, and the doorways' amber, cracked variant), `tripylon-ground.js`, `tripylon-platform.js`, `tripylon-stair.js`, `tripylon-south.js`,
`tripylon-frames.js`, `tripylon-columns.js`, `tripylon-hall.js`, `tripylon-shelter.js`, `tripylon-figures.js`, `tripylon-beasts.js`, `tripylon-atlas.js` (16 x 10.25 m of relief).

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 800 and 375 x 812, console clean; the walk goes up both wings of the northern stairway, through the portico, hall and southern doorway, over the inner court, up the southern stair to
the vestibule, into the western rooms; jambs, walls and columns stop it; every place on the site map can be reached. The default view is the same picture as without the part (only the moving birds differ). Frame time: each piece adds under
1 ms in its own view, but the machine was under very heavy load and whole frames there took 5-24 ms: the 6 ms budget is not proved.

**Left out, for the next pass**: the human heads of the hall's capitals and the horned beasts of the court's; nobles turned to face us, their neck rings and bow cases one by one; softer, rounder modelling of the beasts and faces; the bearers'
dress nation by nation (types only); the trees at the ends of the nobles' rows; the glass screens at the eastern doorway; the masons' marks; visitors.

## Part 8: the Treasury and the Harem

With the museum, the harem's main wing as rebuilt in the 1930s. Status 22 Dec 2026, pass 1: built in both states (`treasury*.js`, listed in `treasury.js`, registered in `parts.js`). Everything is laid out in the terrace frame itself. **M** measured in the
excavation report's drawings (figs 63-75, 102-108, page scans of the 1953 publication) or its text, **T** a trace on the ground, the satellite or a photo, **A** analogy or estimate. Reference images: records-treasury.md in the work folder.

**How the plan was read.** The report's two reconstructed plans (the Treasury 1:400, fig. 65; the harem 1:600, fig. 105) have their walls filled in grey. The grey was cut out of the page scans by machine, and rooms, doors and niches taken from it
in metres (the work folder's `treasury-tools/rooms.py`, `plan2js.py`, `genplan.py`), scaled by the report's own outer sizes. A building is its outline less what is open in it, so today's footings and the walls as built come from the same lists (`treasury-plan.js`, `treasury-mass.js`).

| What | Value | Grade, source, confidence |
|---|---|---|
| Treasury | 77.6 x 133.9 m outside, about 75 rooms, two courts | M, text and fig. 65; walls ±0.1 m, high |
| Its place | north-western corner at tx 176.6, tz 205.05 | T: satellite, the streets' widths in figs 63 and 103; ±2 m |
| Northern store hall | 5 x 20 columns; great store hall 9 x 11 (once 11 x 11); southern halls 5 x 6 and 5 x 4 | M; high |
| Bases | torus 0.71 m, 0.16 m high, one moulding, on a plinth 0.735 m square (halls, porticoes); a torus alone in the oldest rooms | M, fig. 72 (1:20); high |
| Shafts | wood wound with reeds under plaster, 0.57-0.6 m thick, painted with lozenges and scrolls in the two great halls | T, fragments; the pattern redrawn from fig. 72, not traced |
| Outer face | piers 5.5-5.7 m apart, recesses 0.36 m deep, three-stepped niches to 0.9 m, a slot 1.45 m high in each pier | M, text and fig. 69; high. The southern wall's last 21 m and the western's last 10 plain |
| Floors | brown-red in every room but the two under the flights | T, the report; high |
| Audience reliefs | 6.26 x 2.66 m each, in the eastern and southern porticoes of the northern court | M, plates 119-123 (1:20); length ±0.1 m |
| Harem, main wing | 37 m wide, 133 m long; hall 15.8 x 15.6 m, 4 x 3 columns; portico 4 x 2 | M, figs 103, 105; high |
| Doorways of the hall | opening 1.38 x 4.17 m, guardrooms 1.035 x 3.64 m, windows and niches 0.86 x 1.385 m | M, fig. 106 (1:50); high |
| Antae | 7.8 m high, 1.57 x 1.05 m | M, text and fig. 106; high |
| West wing | three tiers of apartments under the Hadish, 108 m long; columns 6.195 m to the beams | M, figs 102, 104, 105, 108; high |
| Levels | both buildings' floors 8.4-8.7 m over the datum, the street by the Hundred Columns 9.3 | M; high. Treasury and main wing at y -3.09; see below for the west wing |

**Three joins this model had to make.** (1) The Hall of a Hundred Columns and the Hadish stand 5 m closer to each other here than in the survey: the harem's northern court is 2.6 m shorter than it should be, and the west wing stands 2.7 m off the Hadish's rock, its wall that
much thicker. (2) The Hadish hangs 1.14 m too low (part 6): the west wing keeps to it and a ramp 3.5 m long leads up to the main wing at its eastern end; in reality all is level. (3) The Tripylon reaches 2-4 m into the harem's north-western corner: the narrow stair room, the vestibule and one side room there
are left out. All three end when `topH` and the palaces' places are settled for the whole south.

**Today**: footings half a metre high under rounded caps of earth, lime and straw (the restorers' work: the report, photographs), a few bases missing; the eastern relief in its housing, the southern's wall bare (it is in the national museum); the harem's rebuilt wing with its red timber, eastern shop windows, light roof over the
small court, show cases (T, photographs and satellite; what the cases hold is only in kind, A). The museum's inner partitions follow the ancient plan: the changes made for its use are not known here (A).

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Walls, rooms, doors, courts | M: the report's reconstructed plans |
| Treasury's low roofs 7.7 m | T: the ramp and the stair reach it at 7.67 to 7.81 m |
| Great halls' roofs 10.3 m, openings under their eaves | A, low: the report's suggestion of a clerestory |
| Greenish-grey finish on every wall | T, high: found on the walls of both buildings; the tone here a guess |
| Painted rosette frames on the northern court's doorways | T, fig. 68 in colour; their height A |
| Brackets of two fans on the wooden columns | A: the restorers' own; no wooden capital was found |
| (The harem's rooms: see "The harem again" below) | |
| Three porticoes of the southern court walled up | M: the final phase |
| Parapets, braziers, door heights 2.75 and 2.5 m | A, low |
| The harem's roofs 4.2, 7.1 and 7.8 m | T for the hall and portico (the antae's height and the cuts in them, the restored front on plate 191), T for the west wing's columned rooms, the rest A |

**The terrace round it**: `sinkTreasury()` (in `treasury-ground.js`, called in the scene file) takes the terrace's rough top, its southern wall and the neighbours' ground down over the whole south-east; a rough stone wall holds the higher ground in the west. Along the eastern street a plain mud wall 3 m high **stands in** for the garrison's
quarters and the eastern fortification until they are built.

**Files**: `treasury-plan.js`, `treasury-mass.js` (the wall builder), `treasury-stone.js`, `treasury-ground.js`, `treasury-walls.js` (today), `treasury-hall.js` (as built), `treasury-columns.js`, `treasury-timber.js` (wooden columns, ceilings, eaves, merlons), `treasury-relief.js`, `treasury-frames.js`,
`treasury-atlas.js` (16 x 8 m of relief), `treasury-museum.js`.

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 800 and (today) 375 x 812, console clean; beside photographs from the hillside, the northern hall, the great hall and the museum's court. The walk goes from the Hundred Columns' corner stair into the harem, through the museum's portico, hall and southern doorway, into the Treasury by both its doors, along the
streets, down the Hadish's rock stair into the west wing and up the ramp into the main wing; walls and columns stop it; every place on the site map is reached; as built the first flight of the ramp to the roof can be climbed. The default view is the same picture as without the part (112 of 4 million pixels differ, the birds among them) at the same
frame time. Each piece adds 0.5-2.4 ms in its nearest view, all together about 2 ms (dpr 1, loaded machine).

**Left out, for the next pass**: the garrison's quarters, the eastern fortification and the pavilion below palace H; the museum's real room divisions and what its cases hold; its small annexe in the west, the modern shelters over the west wing; the southern court's stone drains, the brick sills, door leaves, the pedestals of the lost statues in the northern court; the benches along the great hall's
walls; the second flight of the northern stair and the roofs as places to walk; the masons' marks; the reliefs' faces, hands and weapons, softer and deeper; the king's garment patterns; visitors.

### The harem again, 23 December 2026
What the review called the weakest part. Source of all M rows: the 1953 excavation report's chapter on the harem (pp. 255-263, figs 106-108), read again in full. J marks our judgement.

| As built | What | Grade |
|---|---|---|
| Column | base 0.785 of the Hadish's: 0.80 m wide, 0.53 m high; round wooden shaft 0.49 m thick at the foot (was 0.60 with sixteen sides), 13 % slimmer at the top | M (fig. 107 G, H; p. 260), taper J |
| Niches | three steps, 1.90 m high, 1.69 m wide at the face, 1.0 m inside, 0.17 m a step, 0.69 m deep; sills 1.0 m up | M (fig. 108, the wall cut in the rock; sills 0.93-1.05 m) |
| Doors | main rooms and corridors: stone sill 5 cm proud, two leaves turning into the room, pivot rings; panels between level grooves as on the tombs' stone doors; rows of gold-headed bronze nails (28 were found lying here) | M (sills, pivots, width), T (panels, nails); two leaves, how far open: J |
| Side rooms | no sill, no door: curtains on a rod with bronze rings | T ("curtains may have been used"; rings from the Treasury); cloth and dyes J |
| Torches | 13 cm sockets stand 2.30 m up midway between the niches in the rock-cut wall, "perhaps for torches": bronze baskets on arms there; the same height in the other rooms and corridors | T for that room, J elsewhere. No lamp was found at Persepolis |
| Light by day | two openings 1.2 x 0.55 m high in each side wall of a columned room, over the lower roofs beside it | J, as the restorers gave the main hall |
| Floors | greenish-grey plaster. NOT red: "nowhere in the harem do we find red-surfaced floors"; the museum's piece of dark red "original floor" belongs to the older building under it | M |
| Furniture | couches, low tables, stools, censers, chests, carpets, jars, bowls (harem-furniture.js names what each kind rests on); "furniture, fabrics and the like" burnt in three rooms, two large coarse vessels, gold-headed nails were found | kinds T/A, every place and colour J |
| People | none: no source shows who stood where | - |

| Today | What | Grade |
|---|---|---|
| Museum | the same slim columns in a brighter red, a row of dentils standing proud, glass doors in a thin white frame before the hall's doorway (the dark bar is gone), a polished floor that mirrors columns, walls and the bright court (worked out per pixel, museum-floor.js) | T, photograph treasury/cm/38 |
| Cases | white lit insides, varied finds by kind: vessels, trumpet, tablets (no signs), arrowheads, rosettes, blue pigment, stone dish, beaker, silver bowls; storage jars in the small court | kinds T (treasury/cm/39-66), which case where J |
| Footings | spring grass and yellow flowers between the harem's walls; straw showing in the caps, their lips rubbed through and sunk here and there | T, treasury/cm/18 (a spring photograph; other seasons are bare) |

**Lamps**: `lamp-pool.js` lets a building have any number of fires: each frame the ten (Apadana sixteen) nearest to the eye go into the shader's slots, the last fading out before it is dropped; in the harem each fire lights only its own room (`trLb`). Used for the harem's torches, the museum's lamps, and twelve new braziers 4 m before the Apadana's carved fronts (J, as the other braziers).
**Files**: `harem-plan.js` (rooms, doors and niches by kind), `harem-column.js`, `harem-doors.js`, `harem-torches.js`, `harem-furniture.js`, `harem-rooms.js`, `museum-doors.js`, `museum-cases.js`, `museum-finds.js`, `museum-floor.js`, `treasury-grass.js`, `lamp-pool.js`.
**Left**: the corridors' covered drains, the brick stair to the roof, the porch in the south-west with its second floor, the rock-cut wall's cornice bands; figures of the doorways' garment patterns; the museum's true room divisions.

## Part 9: the tombs on the mountain

Status 22 Dec 2026, pass 1: the two finished tombs above the terrace, their courts, chambers, platform and buildings, the unfinished tomb 500 m south, the slope they are cut in and the ways up, in both states (`tomb*.js`, listed in `tombs.js`,
registered in `parts.js`). Each tomb has its own frame: u along the facade to the viewer's right, y up from the portico's floor, w out of the mountain, origin in the middle of the portico's back wall. **M** measured in the published survey of the royal
tombs (its text; figs 31, 32, 36, 37, 38 at 1:100, 1:40, 1:20; plates 63-79; page scans of the 1970 publication), **T** a trace on the satellite, the elevation data or a photo, **A** analogy or estimate. Reference images: records-tombs.md in the work
folder. Every line of the plans in coordinates: `tomb-plan.js`.

| What | Value | Grade, source, confidence |
|---|---|---|
| Places | north: portico's middle at tx 358.8, tz 123.8; south: 438.3, 489.4; unfinished: 70.3, 809.5 | T: satellite turned to the terrace axes; ±1.5 m (the pictures lean) |
| Facing | north 41 degrees west of south, south 15 degrees south of west | M, text; high. Unfinished: about south-east by the quarry's walls on the satellite (T); the survey says about south-south-east |
| Levels | north: floor 32 m over the Hundred Columns' floor, the platform's top 7 m lower | M, text; high. South: 32 m, T from the elevation data, ±5 m. Unfinished: quarry floor about 2.5 m over the model's plain, T, low |
| Palace front | north 20.17 m wide, antae 1.71 x 1.38 m; south 19.80 m, antae 1.46 x 1.30 m | M; high |
| Height | 7.75 m to the fillet's top; columns 6.16 m, entablature 1.59 m | M for the northern tomb; the southern is given the same |
| Columns | four, 3.40 m apart; two-stepped plinth, torus, plain shaft, double bulls carrying a beam's end | M, figs 32, 36, 38; high. The shaft's girth 0.49 to 0.385 m |
| Entablature | three beams, dentils 0.19 m wide 0.11 m apart, a band, eighteen lions, the fillet; 0.385 m deeper at its top than at its foot | M, fig. 32 (the oldest tomb), fig. 38 C; high |
| Upper register | 10.9 x 8.5 m, set back 1.06 m from the fillet's edge | M: the oldest tomb's size, checked on plate 63 (10.93 x 8.4 m); the setback from the text; high |
| Its figures | king 2.7 m on three steps of 0.18 m; bearers 1.36 m, 0.545 m apart; rails at 1.51-1.91 and 3.39-3.96 m; frame's figures 1.6 m in three storeys | T: plate 63 and photographs, scaled by the columns; ±5 cm |
| Doorway | opening 1.5 x 1.6 m under a sham door 1.88 m high; cornice of twenty-four flutes; three rows of rosettes (north) | M; high |
| Northern chamber | vestibule 4.33 x 2.70 m, 3.39 m high; vault 4.25 m deep, its floor 1.33 m up; graves 2.90 x 1.20 x 1.40 m and 2.47 x 1.19 x 1.26 m | M; high |
| Southern chambers | vestibule 13.05 x 2.65 m, 3 m high, askew; three vaults 3 m deep; six graves about 2.15 x 1.0 x 1.0 m | M; high |
| Cut | north about 37 m long, 20-22 m wide; an upper floor 16.4 m deep, a step of 5.4 m, the lower court | M (about 40 x 20 m, text), T (satellite; the step on a photograph, people for scale, ±0.4 m). South: 28.5 m, upper floor 8.2 m, step 4.7 m, T |
| Platform | about 32 x 15 m on top; four walls of rough stone, 12.6 m high in all | M (top, text), T (walls' lines, satellite; heights, photograph). The survey counts "apparently five steps": the lowest is not seen now |
| Buildings | mud brick, 13.4 x 25.2 m (north), 15.4 x 34.4 m (south) | T: satellite, ±1 m; rooms simplified |
| Land | `tomb-dem.js`: SRTM and ASTER, 40 m apart, tied to the terrace's edge, the platform and each facade's top | T; ±5 m between those |
| Ways up | the paths drawn on the open map | T; the flight of steps out of the street is this model's own (A): its street lies about 3 m below the slope's foot |

**What the carvings show** (survey, text and plates): thirty bearers in the dress of their nations, twenty-eight between the throne's legs and two outside them, arms linked; the king with his bow, one hand raised, before the fire on its altar; the winged ring with its
figure; the moon, the crescent under the orb. On the left frame the bearer of the king's spear, the bearer of his axe and bow case, a guard; on the right three courtiers mourning, a sleeve to the mouth; on the side walls three pairs of guards (left) and of
mourners (right); on the portico's side walls three pairs of guards each. The palmette between the lions is the northern tomb's only. The southern tomb's rails carry short labels naming the nations in three languages: left plain here until each is confirmed.

**Today** follows the plates and photographs: on the northern tomb the lower bearers' faces and hands chiselled off, the altar's shaft worn, the left anta mended with new slabs; on the southern the great cleft with its lost patches (wing, bow, steps, bearers 5-7, 19-20,
both rails), two columns broken. Small flakes, stains and veins are in kind and density, not one by one (A). The iron grilles stand open here so that a visitor can go in; in reality they are shut.

**As built**, how sure each choice is:

| Choice | Grade and evidence |
|---|---|
| Creamy white rock | T: the survey on this cliff's stone when newly cut |
| Colour on the carvings, brown-red and blue, thin | T that such colours were used (traces at the oldest tomb), A, low, for which figure had which |
| Stone door leaves, here open | T: fragments before the southern tomb; their panels A |
| Lids on every grave | T (the lids lie there); how the dead were laid in them is not known |
| Masonry stairs beside the courts | A, low |
| Buildings 4.2 m high, plastered, flat roofs; what they were for | A, low; the survey only thinks of rites |
| Braziers | A, low |
| The unfinished tomb | the same in both states: it was never finished |

**The land round it**: `fitLand()` (in `tomb-land.js`, called in the scene file) takes the site's own land and the terrace's eastern top down under this part's. The old mountain foot behind the terrace lay about 12 m too low.

**Explore**: three more floors: `tombs` (the slope, courts, platform), `crypts` (porticoes and chambers: rock hangs over them), `quarry` (the plain from the terrace's south-western corner to the unfinished tomb). The vaults' floors are over a step high: seen from
the vestibule, not entered.

**Files**: `tomb-plan.js`, `tomb-dem.js`, `tomb-land.js`, `tomb-stone.js` (the Tachara's shader under each tomb's own light and shadow, the mountain's looks), `tomb-figures.js`, `tomb-atlas.js` (16 x 8.6 m of relief for each tomb), `tomb-face.js`, `tomb-door.js`, `tomb-crypt.js`,
`tomb-court.js`, `tomb-platform.js`, `tomb-quarry.js`, `tomb-fittings.js`, `tombs.js`.

**Checked** (22 Dec 2026): both eras, day and night, 1280 x 800 and (today) 375 x 812, console clean; beside photographs of both tombs and the platform. The walk goes from the street by the Hundred Columns up the steps and the path to the northern tomb, up its stairs, through the
doorway into the chamber and out, into the building; along the slope to the southern tomb, its stair and chambers; over the plain into the quarry; walls, columns and lids stop it; every place on the site map is reached. The default view is the same picture as without the part
(24 of 4 million pixels differ, the birds). Frame time (dpr 1, machine under very heavy load): the default view 0.2-0.4 ms more, before the facades 2.7 ms more, over the platform and from the air 5-9 ms more, most of it the slope's shader: the 6 ms budget is not proved on a quiet machine.
The reliefs appear some seconds after a visitor comes within 120 m. Start-up: about 1.2 s more on the loaded machine, 0.8 s of it the slope.

**Left out, for the next pass**: the labels of the nations on the southern tomb's rails; each bearer's dress as the survey's tables give it (types only) and heads in true profile; the king's hands and face, deeper and softer; the repair sockets and cramps along the cleft; visitors and spring grass in the courts;
the fence on the ridge; the eastern fortification and its towers between the terrace and the platform; the rock-cut cistern; real rock forms on the slope from close photographs; the vaults as places to climb into; the unfinished tomb's scaffold of recent years; plaster forms, doors and
furnishing of the two buildings; a lighter slope for phones, and the slope made after the first frame.

## The far level
`far.js` (23 Dec 2026). Every heavy mesh (over 2 500 triangles) gets up to three lighter ones, made in a worker while the visitor moves
about by drawing together the points in one cell (5, 14 or 38 cm). A level is drawn only where its cell is smaller than 0.9 pixel for the
camera that draws the frame; what is itself under about a pixel is left out; meshes of one material that are all at the last level are drawn
as one. The swap lasts only for the drawing of the frame: shadows, walls, floors and rays always meet the full shape. At the opening views
nothing is swapped. When the view is taken down `gone()` lets the light meshes and the worker go.

Calls and triangles, full / with the far level (1280 × 800, day; measured 23 Dec 2026):

view | today | complete
---|---|---
opening view | 140, 1.73 M / the same | 102, 1.72 M / the same
north tomb, looking back | 344, 3.74 M / 342, 2.66 M | 212, 4.06 M / 211, 2.39 M
unfinished tomb, looking back | 442, 4.63 M / 347, 2.24 M | 297, 4.92 M / 296, 1.55 M
over the terrace, 60 m up | 390, 4.18 M / 385, 2.70 M | 254, 4.52 M / 250, 2.57 M
over the south, 60 m up, 420 m off | 412, 4.26 M / 318, 2.12 M | –

Pixels that differ by more than 24 of 255: at most 0.18 % of the picture, all edges and relief of a pixel's size. Memory: 52 MB of light meshes
at the unfinished tomb, 71 MB once the north tomb has been visited too, beside about 1 150 MB for the scene; none is carried over an era switch.

## Part 10: the rest of the terrace
What the first nine parts left as rough ground. Sources: the excavation report's plan of the whole terrace (fig. 21, the pocket plan; the unshaded broken lines in its north are what the Iranian Antiquity Service dug after 1939, elsewhere broken lines are reconstruction: the plan's own title and key, p. 5 n. 27),
fig. 82 (1:200) and its text (pages 61-62, 206-212); the satellite at zoom 20, turned to the terrace axes, where the places stand today as restored footings. Fig. 21 was laid on the model by the Hundred Columns'
portico and stretched 2.25 % south of it, so that its hall meets the measured 68.5 m; the rest agrees with the satellite to about 1 m (T). **M**, **T**, **A** as above. Records: records-missing.md in the work folder.

### The garrison, the Hall of Thirty-two Columns, the rooms east of the Unfinished Gate

| What | Value | Grade, source, confidence |
|---|---|---|
| Rooms east of the gate | 13 x 50 m, niched to the court; two halls 5.4 x 14.4 and 5.4 x 15.7 m with pairs of piers; behind them thin-walled rooms, under earth today | T, fig. 21; ±0.3 m on the plan |
| Hall of Thirty-two Columns | 20.7 x 34.6 m inside, 4 x 8 columns 4.2 x 3.8 m apart; portico 2 x 8 toward the court; two doors each side | T, fig. 21 and the satellite (31 bases counted); the portico's bases are gone |
| Garrison | 28 x 103 m; seven rooms 16.7 m wide in one row, four with a row of four square piers; a corridor on each side; a street door in the south | T, fig. 21, satellite; high |
| Door between rooms 2 and 3 | 1.6 m | T, satellite only |
| Grated pit in room 5 | 3.2 x 3.5 m, over the great drain, whose steps fig. 21 draws here | T |
| Level | the court's, y 0.05 | A, medium: no level is given |
| As built | garrison 5 m high (the report thinks the soldiers' quarters by the Treasury about so high), the hall 6.6 m with openings under its eaves, portico 5.4 m; wooden columns under the Treasury's plain brackets; slots under the ceilings; niches on the street side | 5 m T, low; the rest A, low |

`hundred-ground.js` now keeps the court's level to the mountain's foot (tx 262-271); it rose from tx 243 before.
**Files**: `mudworks.js` (the kit: footings, whole walls, niches, floors, roofs from one plan), `edge-light.js` (three more lights), `garrison-plan.js`, `garrison-walls.js`, `garrison-ground.js`, `garrison-columns.js`, `garrison-hall.js`, `garrison.js`.
**Left out**: what the garrison kept in its rooms; plaster benches; the drains' covers; the hall's doors.

### The terrace's true edges, the north and the east

| What | Value | Grade, source, confidence |
|---|---|---|
| Northern edge | from the north-western tip in nine set-backs to the great bastion, on to the corner bastion where the mountain wall begins | T: fig. 21 and the satellite's shadows agree to 1-2 m; the tip itself kept as part 1 has it |
| Southern edge | nine steps from (-10, 300) to (139, 362), then straight to the Treasury's south-eastern corner | T: fig. 21, moved 2.5 m south as the Treasury stands here; satellite within 1 m. The bastion that runs further south (fig. 21) lies under today's yard: left out |
| The north-western hill | up to 8.4 m over the gate's level | T: read off the report's contours at 34 points, ±0.7 m |
| Shelf of the north fortification | y 5.2 | T, medium: the contours 17 to 19 at the walls' foot; not levelled by the report |
| Great bastion | 28 x 23 m, walls 5.5 to 7 m thick, two corridors of 2 m round a stair of 9.5 m | M, fig. 21 (dug in the 1930s); high for the plan |
| Store rooms along the wall | three groups; rooms 8.6 x 2-3 m | T, satellite and fig. 21's broken lines; the third room of each group from the satellite alone |
| Eastern towers | 19.5 x 19 m, 39.4 m from middle to middle, curtains 10 m thick; heads preserved 6 m over the street | M for one tower (fig. 82, text), T for the pitch (the faces set up again on the satellite; the report's seven mounds stand on it) |
| Garrison's houses | a row of rooms 4.8 m deep behind a niched wall along the street; floor about 0.8 m over it | T, satellite; M for the few the report dug (fig. 84), which lie where the satellite shows them |
| As built | north: wall 9.5 m, bastion 12.5 m over the shelf; east: curtains to y 11, towers to y 14.5; houses 4.6 m | the report: 10 to 15 m over the terrace's edge, quarters about 5 m; T, low |
| A gate in the eastern curtain where the way climbs to the tombs | 5.4 m wide | **A, low**: stands in for a crossing nobody has found |

**Left out**: the moat behind the towers and its retaining wall (14.7 m and 18.5 m over the datum: they would cut the published slope); the towers' rubble-filled chambers; towers 1, 2 and 7 as mounds; the rock scarp between tx 257 and 267 in the north-east; the
drainage tunnel under the garrison.

### The courts, the Apadana's towers and stores, the smaller things

| What | Value | Grade, source, confidence |
|---|---|---|
| Courts | gravel, a reddish patch in the east, trodden ways over the north-western hill | T, satellite; colours C |
| The Apadana's towers | 25.5 m square, their inner faces past the hall's corner (they were 20 m here before) | M for the two eastern (dug), T for the western (the report's reconstruction) |
| North-eastern tower | five rooms, a corridor, a stair at the outer wall; two doors to the northern portico | M, fig. 21 at 1:600; ±0.3 m |
| South-eastern tower | six rooms and stores, two stairs, one door to the eastern portico | M, the same |
| Southern storerooms | two corridors, fourteen stores in four groups, a way through to the south | M in the east, T in the west |
| Hall's walls today | low mud footings, not the kerbed beds this model had | T, satellite |
| Porches at the terrace's western edge | two, 2 x 4 columns | T, fig. 21; roofs A |
| Griffin capital | on a kerbed bed by the Army Road | T, OpenStreetMap ±2 m, photographs |
| Cistern | 4.15 m square, some 24 m deep, a parapet of 0.55 m in the east | M, the report pages 212-213; its mouth stands at y 7.6 here, 2 m under the report's, because the slope does; shown 11 m deep, water at 9 m A |

A traveller of 1704 (quoted by the report, page 212) found the cistern's shaft empty for about 25 feet; one of 1811 (page 62) reports the last standing column of a hall south of the terrace as just destroyed. Neither describes the garrison or the northern wall.

### Round the terrace

| What | Value | Grade, source, confidence |
|---|---|---|
| Houses of the southern plain | four buildings, 61 x 51, 66 x 64, 40 x 40 and 44 x 49 m, every wall traced | T, satellite at zoom 20, ±0.4 m; laid 3 m south; the hall is fig. 14 of the 1953 report (sixteen columns, three porticoes of 2 x 4: Darius I or Xerxes, p. 55); no report was read for the other three, their date is unknown. Two more further west show only as marks in the grass: not built |
| Pavilion at the south-western corner | twelve rough foundation slabs, 4 x 3 | M, p. 264, fig. 21; later than the wall it replaced: today only |
| Southern fortification | about 11 m thick, its inner face on fig. 21's broken line, its outer on the terrace's edge | T, p. 206 n. 1; as built `south-fort.js`; today a low remnant 3.8 m wide |
| The wall over the mountain | 2.6 m half width, along the crest for about 400 m | T, satellite ±3 m, the report page 62; its towers' places between the knolls A |
| Tent city | a dry fountain of 14.7 m radius in the middle, five avenues, fifty rings of 7.2 m; west of it a roundabout, the Tent of Honour's frame (34 m), the dining tent's floor | T, satellite ±1.5 m; frames after photographs (C); places/persepolis-site/NOTES.md, "Today: the tent city and the woods" |
| Hotel, visitors' buildings, offices, garden | outlines T (OpenStreetMap, satellite), heights and faces A | medium |
| Pine woods | about 5 700 trees over 500 x 745 m | T for the cover in 5 m cells (`woods-map.js`), A for each tree |

As built none of today's things stands. **Files**: `east-fort-plan.js`, `east-fort-ground.js`, `east-fort.js`, `north-fort-plan.js`, `north-fort.js`, `fortress.js`; `terrace-soil.js`, `apadana-stores-plan.js`, `apadana-stores.js`, `court-things.js`, `griffin-capital.js`, `cistern.js`, `tachara-shelter.js`, `courts.js`;
`kit.js`, `around-soil.js`, `south-today.js`, `south-houses-plan.js`, `south-houses.js`, `mountain-wall.js`, `tent-city.js`, `west-today.js`, `pine-woods.js`, `around.js`.

**Explore**: two more floors: `west` (the tent city with its woods to x -634, the hotel) and `south` (the garden, the offices); the southern houses are on the quarry's floor.

## The ground, the walls and the mountain, 23 December 2026

After the second independent review (its nos. 2, 3, 5, 6, 8 and 10). Files: `ground-grain.js`, `loose-ground.js`, `mountain-rocks.js`, `garden-pool.js`; changed: `ground.js`, `terrace-soil.js`, `around-soil.js`, `tachara-ground.js`, `gate-ground.js`, `apadana-earth.js`, `mudworks.js`, `hundred-ground.js`, `treasury-stone.js`, `stone.js`, `tomb-land.js`, `tomb-rock.js`, `tomb-platform.js`, `tomb-atlas.js` and the faults' own files.

- **One source for all ground.** `ggGravel(p, fw, bump, grain)` and `ggEarth(p, fw, red, straw, green, bump, grain)` after `ggSet(p)`; `nTex` must be in scope. Each file keeps its own map of what lies where; only the look is shared. Who lays another colour over it multiplies by the grain (gG, gE), or the detail is washed out.
- **No repeat:** each spot reads two places of the 2.4 m (gravel) or 3.1 m (earth) picture chosen by a slow number; the slow variation is two turned readings whose tiles share no length; past 3 to 14 cm a pixel the grain fades, so the tile cannot show from the air.
- **Loose things** stand on the ground meshes as built (their triangles sorted by 4 m cells, one mesh a frame), under the light of the part they lie in. A new ground mesh needs a line in ZONES.
- **The wall:** `aTop` (geo.js, withTop) carries the height of the top edge to every point, so runs start at each block's own edge. In the stair's niche the runs are weaker (photographs).
- **As built** the wall is the same masonry without runs, holes and crust, paler (FRESH). The bastion's stair leads to a gallery over the corridors (A, low: the report has the stair, not its goal).
- **The mountain's stones** are placed by rule, not traced: rows along the level lines, boulders below them, most round the northern tomb. The paths g1 to g3 are traced on the satellite (T, ±1.5 m).

**Left:** the high mountain; ruts and footprints; the plain below the terrace as built (roads, gardens, canal: no plan yet); fallen blocks against the wall's foot; the eastern fortification's ruled tops; roofs of the great shelter and the museum in the wrong tone; visitors in the courts.

## Paint, furnishing and people of the complete state, 23 December 2026
Evidence, claim by claim with grades: places/persepolis-site/NOTES.md, "Paint, furniture and people". Only the complete state; today's builders are untouched.
- **Reliefs**: every carve operation names an ink; `relief-paint.js` stamps the inks into an atlas beside the heights; the shader (`PAINT`) mixes it into the stone by its grain.
- **A hall inside**: one file per hall fills a `Fit` (`hall-fit.js`) with furniture, carpets, cloths, bands, beams; the Fit merges each kind into one mesh in the hall's own light, drops them beyond a distance, and leaves an unseen solid for the walk. Hangings fall into the gaps between the frames of the hall's plan by themselves.
- **People**: five crowds by how they are lit (open air, portico, hall, stores, courts' business); the last two go home at night. Under a roof the sun is taken off their materials, since the shared figures know only the scene's lights.
- **Left**: pleated robes, bow cases and shields for the guards; lions and bulls on the canopy; the glazed frieze's writing; paint on the Gate's bulls; today's visitors in the courts and the plain below as built (step 5 of the brief) not begun; the leaves' wear on capitals.

## The worst faults of the third review, 23 December 2026
- **Walls are solid for the walk** (`walk-mass.js`): `SB.box` over 0.95 m thick and `shell()` keep plates through their mass in `geometry.userData.mass`; `fillWalls` hangs them under the wall as unseen meshes. The palaces' halls are drawn face by face: `sliceWalls` cuts them level every 1.4 m and fills from a face looking back to the next looking on. A new thick wall made with either needs nothing more.
- **Boulders** (`rock-seat.js`): lowered onto the drawn triangles after the lands are fitted, complete state only.
- **Tomb leaves** (`tomb-door.js`, `leaf`): the angle is worked out from the plan of the front wall, so that the leaf clears its every bend. That the leaves opened inward and lay so is ours (A).
- **The southern house** stands on ground cut level at y -11.0 as built (A; `tomb-land.js`): today its south-eastern corner lies in the slope.
- **Light in a hall** (`hall-cube.js`): give it the room, its columns and openings (from the plan's frames), hand the uniforms to the hall's light and `cubeGLSL` to its shader; `gain` is the strength, `share` how much of the even dimness goes. Openings under a portico count 0.6. Strength is by eye (A).
- **Paint** (`relief-paint.js`): near by the ink picture (two pigments a cell, 5 + 5 + 6 bits, never filtered), from about 7 mm a pixel on the plain colour picture with its smaller copies. A new pigment goes into `PIG`, a new part into `INKS`. Painted faces carry a polygon offset, since many lie on a plain wall.
- **Quarters** (`quarter-room.js`): a `Room` puts things along a room's walls, clear of its doorways, piers and what is there already, into a `Fit` of its own that is dropped beyond some 30 m; the things are in `soldier-goods.js`. Doorways are read from the plans.
- **The towers' stair**: the shafts (`SHAFT` in `apadana-stores-plan.js`) are cut through the towers' mass up to 10.6 m; the steps are in the walk's `ground` list, not among the solids.
- **Stone block by block** (`TONE`, `taStone({ tone })`): the block's own number (`id`, the mesh's `aS.x`) picks its stone; the noise is shifted by it, so patterns end at the joints. Without `tone` the stone is as before (east, south, tombs).

## The complete state, dated, 23 December 2026
The state as built is early 330 BC. Why, what it means for each building, and the date of every map entry and part: `places/persepolis-site/NOTES.md`, "The complete state, dated". Changed in the scene:
- `hadish-h.js`: as built only the open ground of the south-western corner with the terrace's parapets; Palace H, its court wall and its unfinished eastern stairs are today's alone. Its front stands as built on Palace G (`hadish-g.js`), where the report's measurements put it.
- `south-fort.js` (new, part `fort-south`): the southern fortification. Its line from fig. 21, moved 2.5 m south as the terrace's edge is here. Tops 10 m over the low ground, 12.5 m at the two thick places (p. 62: 10 to 15 m; which places were towers: A). Its shadow falls on the Treasury's street and the harem's yards (their lights' casters).
  The harem stands about 5 m too far west here, so the wall west of it is 15 m thick instead of 19 and the yard 4 to 7 m wide instead of 5 to 7.5. The last 14 m in the east (A) close the gap to the eastern wall; a service gate there (p. 63) was tried and taken out: the slope outside lies 4 m over the street.
- `frame.js`: the southern edge's stretches are kind 'f' (a fortification stood on them), so no parapet is drawn there.
- `south-houses.js`, `south-houses-plan.js`: the pavilion's twelve slabs, today only; the hall of fig. 14 with sixteen columns, the eastern portico's bases today, and as built three porticoes, four corner towers, brown-red floors.
- `hadish-stone.js`, `hadish-ground.js`: Palace H's inner light and its brazier taken out (the brazier stands in the court).
- `sitemap.js`: entries marked by state.
- `stair-fort.js` (new, part `fort-stair`, 23 December 2026): the fortification round the Great Stairway up to the Gate, as built only. Course from figs 21 and 26, height by p. 64; grades in NOTES.md, "The fortification round the Great Stairway". It stands in the scene's own sun shadow and in the gate's plaster (`gate-ground.js`, foot 0, top 10), lit at night by the torches and braziers that were there.
  Behind each face, 0.8 m inside the masonry, runs an unseen second face: the scene's sun has a bias of about half a metre, which drew bright lines down the inner corners and along the foot. The gate's sides of the plan lie 1 m inside its walls, behind its niches and batter. Level plates inside it stop the walk (`walk-mass.js`).
