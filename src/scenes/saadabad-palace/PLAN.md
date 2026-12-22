# Saadabad, the whole complex: the plan (CC0)

The Saadabad complex is built the way `persepolis-site` is: the whole place at true scale, one part per file, each
with its `meta`, listed in `parts.js` and built from there, every building inside and out, walkable and flyable
(explore mode), over many passes. The evidence is in `places/saadabad-palace/` (PARTS.md: one row per part and
element with its photos, drawings and tool; NOTES.md: every measured fact; SOURCES.md: every image).

Source grades used below and in NOTES.md: **A** measured and published, **B** measured here from the satellite
mosaic, the elevation data or OSM (±1-3 m), **C** read from photos against a known size (±10-20 %), **D** an
estimate standing in until a later pass measures it.

## The frame

- **Site frame** (every part returns its objects in it): metres, **+x true east, +y up, -z true north**.
- **Origin**: the centroid of the White Palace footprint (OSM way 375114161; 35.8135273 N, 51.4241124 E).
- **Height**: y = metres above sea level − **1670** (`DATUM`, dem.js). The White Palace's pad is at y ≈ 6 (1676 m),
  the south gate ≈ −10, the Green Palace ≈ 71, the Ahmad Shahi palace ≈ 91, the north gate ≈ 50 (B, Copernicus).
- Projection: equirectangular about the origin with WGS84 metres per degree (111 007 m per degree of latitude,
  90 330 m per degree of longitude at 35.81°); error < 2 cm across the complex.
- `frame.js` has `toSite(lat, lon)`, `toLatLon(x, z)`, `bearing(dx, dz)`, `dirOf(bearing, elevation)`.
- Each building is laid out in its own frame (its main axis along its own +z) and handed back as a Group turned and
  placed in the site frame, as persepolis-site does with its 21° terrace frame.

## What pass 1 built (the base)

| File | What | Grade |
|---|---|---|
| `gen/ground-data.py` | author-time generator: OSM (Overpass) + Copernicus GLO-30 → `dem.js`, `layout.js` | – |
| `dem.js` | NEAR grid (15 m, 1.65 × 1.92 km, decimetres) and FAR grid (150 m, 15 × 16.5 km, metres) | B |
| `layout.js` | the outline, 60 footprints with pads, 70 roads/paths/steps, the river, 7 pools, gates and points, tree rows | B (OSM) |
| `frame.js` | the frame helpers | – |
| `height.js` | `groundY(x, z)`: the data, the pads levelled (5 m apron), the river bed cut in | B / D (river) |
| `ground-material.js` | the ground's surface (vertex land-cover colours + world-space noise) | D |
| `terrain.js` | 5 m mesh over the complex + 250 m, 150 m mesh to the Alborz crest and the city | B |
| `paths.js` | the roads, footways, paths, steps as ribbons on the ground | B (lines), D (widths) |
| `footprints.js` | every building's footprint marked flat on its pad | B |
| `water.js` | the river in its bed, the pools as level water | B / D |
| `parts.js` | the registry | – |

Known limits of the base: the elevation data is a surface model; the park's continuous plane-tree canopy is still in
it (probably 3-10 m too high under the densest trees; NOTES.md#ground); OSM footprints are a few metres off the
satellite in places (the Military museum ~8 m); path widths are by class; the river's walls and depth are a guess.
Each is fixed by the part that needs it (below).

## The order of building (owner's rule: the main building first, finished inside and out, then the next; the grounds last)

Each step is one part file (or a folder for a building with many parts) with its `meta`, added to `parts.js`, checked
day/night, desktop/phone, published with `tools/work/publish-part.sh`. "Tool" is the provisional choice (PARTS.md
gives the reasons; the orchestrator confirms before pass 2).

### 1. The White Palace (Mellat Palace), exterior — `white-palace/` — BUILT in pass 2 (all steps; the stone in code, not MaterialCraft)
   Now `plan.js` holds the frame (axis 109.5°) and every size; read it before the rooms. Files as listed in README.md.
1. `white-palace/frame.js`, `plan.js`: the building's own frame, its measured plan (footprint traced from the
   satellite and checked against OSM, bays and storeys from the photos: NOTES.md#white-palace). **Re-solve the pad
   and the ground round it**: the ground floor stands ~3.6 m above the forecourt and the garden (24 ± 1 risers, both
   stairs; NOTES.md#white-palace); the DSM is too coarse to show it.
2. `white-palace/walls.js` (code): the stone-faced walls, plinth, storey bands, window and door openings.
3. `white-palace/east-stair.js` (code): the great stair on the ESE front with its landings and cheek walls.
4. `white-palace/portico.js` + `column.js` + `capital.js` (sculta): the columned porticoes.
5. `white-palace/cornice.js`, `balustrade.js`, `window.js`, `door.js` (sculta): mouldings, balusters, frames.
6. `white-palace/roof.js` (code): the low hipped roofs (green-grey sheet on the satellite), skylight(s).
7. `white-palace/stone.js` (MaterialCraft → KTX2): the white stone (its real kind from NOTES.md), plaster, ironwork.
8. Night lighting of the facades (from the night photos).
### 2. The White Palace, interior — `white-palace/rooms/` — vestibule, entrance hall, alcoves and main stair BUILT in pass 3; great waiting hall, small reception hall, office, small waiting hall in pass 4
   `rooms/plan.js` holds their solved plan, `interior.js` loads them within 24 m and gives explore its two inner floors (`in`, `f1`),
   `rooms/light.js` lights each room by itself (add a `roomEnv` a room). A new room: its box, windows and doors in `rooms/plan.js`, a file
   like `rooms/office.js` from `room-shell.js`, `surfaces.js` and the props, its furniture in `pieces-rooms.js`, a line in `ROOMS` (index.js) and
   `BOX` / `SEEN` / `walk()` (interior.js). Pass 5: upper hall, family sitting hall, ceremonies hall (`rooms/upper/`, built at y = 0 and lifted by GAL_Y; add a room to
   `UPPER`, `UPROOMS`, `SEENUP`). Pass 6: state dining hall (`rooms/upper/dining*.js`). Pass 6 also: resting room and passage (`resting.js`). And the queen's bedroom with its passage (`queen.js`). The music room has no photo (030 and 057 are the Green Palace's reception room) and stays closed. Pass 7: the ground floor's games room and service corridor (`rooms/games*.js`, `corridor.js`). With that every room that was ever photographed is built, but for the basement museum, whose place in the basement is unknown. Next: the Green Palace.
9. One file per room (NOTES.md#white-palace-rooms: names, floor, carpet areas and heights from the museum's own panels):
   ground floor (hall, great waiting hall, small reception hall, the Shah's office, small waiting hall, games room), the
   stair hall, first floor (upper hall with its lantern, state dining hall, ceremonies hall, music room, family sitting
   hall, resting room, queen's bedroom), then the basement (museum of nations' art); ceilings (plaster, painted), floors (parquet, marble), fireplaces (sculta), chandeliers
   (Blender), carpets and paintings (MaterialCraft / code), furniture (Blender, LOD). The basement museum of
   nations' art. Rooms load when the visitor is within ~40 m of the building (below).
### 3. The bronze boots and the forecourt (first versions BUILT in pass 2, in code) — `boots-statue.js` (Blender), `white-palace/forecourt.js` (code)
   The boots stand on the asphalt before the stair's south cheek wall, at about (24, 20) ± 2 m, ~2.65 m high. The OSM
   statue node (47.5, 11.6) is the bronze archer on its rock, on the palace's axis across the road (step 7).
### 4. The Green Palace — `green-palace/` — the outside BUILT in pass 7, the entrance hall, mirror hall and reception room in pass 8 (`interior.js`, `rooms/`; explore level `gp`), all in code
   `green-palace/plan.js` holds its frame (axis 321.5°), plan, levels and ground; `index.js` loads `building.js` (walls, roof, loggias, portal, windows, reliefs, lions) from 420 m. Next: solve its rooms
   (entrance hall and stair first: 110, 156, 099, 158, 182; mirror hall: its great window and the two side doors to the loggias are fixed by the outside), then the garden's axis. The plan was: (exterior: the green-marble facing in MaterialCraft, cornice and frames in
   sculta; the setting on Alikhan hill with its stairs; then each room, the mirror hall first: mirror work in code
   + sculta, chandeliers in Blender)
   Pass 9b: khatam room. Pass 9: small dark-papered room and mirror bedroom (`rooms/small-room.js`, `bedroom*.js`), rooms made in slices (`../slices.js`: a room is a generator `steps`, add it to `rooms/index.js`, its box to `interior.js`).
   And the dining room (`rooms/dining-room.js`). Pass 10: the lower floor (`rooms/lower/`, explore level `gpl`, built at y = 0 and lowered by LOW): both stairs, lobby and columned hall, red dining hall. Every photographed room is built. Next: the garden's axis (`green-palace/garden.js`).
### 5. The Ahmad Shahi palace — `ahmad-shahi/` (the two-storey verandahs, the red roof; then the rooms)
### 6. The other palaces and museums, by size and how much is known (PARTS.md has the full list and order):
   the octagonal palace (OSM «کاخ موزه سعدآباد»), Fine Arts, Military, Royal Dishes, Royal Costume, Negarestan,
   Royal Automobiles, Omidvar, Water, Weapons, Albums and Documents, Behzad, Farshchian, Mir Emad, Abkar, Kitchen, the
   Attar iwan (the open-air stage with its white portico), the library, the billiard hall, the service buildings. Each: exterior, then interior.
### 7. The grounds — `grounds/`
   gates and gatehouses, the outer walls, the roads re-laid with kerbs and true widths, the stairs, the river's walls,
   weirs and bridges, the pools and fountains with their jets, lamp posts and furniture (night light from the night
   photos), the Arash statue, then the trees (plane trees by the thousand: a shared tree library in `src/lib/` that
   does not exist yet: propose it), lawns, beds, the ivy, and the people (src/lib/people.js), birds (src/lib/birds.js).

## LOD and loading for a 110 ha site within the budget (< 6 ms on the M3 Pro at 2560×1600)

- **Rings by distance from the camera** (per building, from its footprint): **near** < 60 m: full exterior with
  every moulding, the interior loaded (rooms built on demand, lazily imported, then kept); **mid** 60-250 m: the
  exterior as one merged mesh, mouldings baked into normal maps, no interior, windows dark/reflective;
  **far** > 250 m: a low shell (≤ 2 k triangles) with a baked facade texture; > 600 m: footprint and roof only.
- **Lazy import**: each building's near and interior modules are dynamic `import()`s, started when the camera comes
  within ~150 m (explore mode) so they are ready by 60 m; the set view preloads only the White Palace.
- **Trees**: instanced, three LODs (3D crowns < 80 m, cards < 400 m, a canopy shell beyond), one draw call per LOD
  per species; the park's canopy also hides most buildings from each other, which the culling uses (a coarse
  per-building visibility list from the set view and the explore start points).
- **Shadows**: one 4096 map round the camera's ±260 m, redrawn when the camera moves > 40 m or the sun > 0.6°.
- **Budget split** at the set view: terrain + paths 0.8 ms, White Palace 2 ms, trees 1.5 ms, others + people 1 ms.

## The opening view

The White Palace's entrance front is the most photographed view of the complex: 28 of our palace photos show it, 16 the
garden front (NOTES.md#views). Of the entrance views, the oblique one from the south-east is the only one with
everything the place is known by: the front, the great stair and the bronze boots (refs white-palace-167). Its camera
was solved again in pass 2 with five other photos: building frame (52, 18), bearing 329°. The scene opens at (54, 19) with a
34° lens (`CAM` in the scene file); the phone stands further back on nearly the same bearing.

## Explore and fly

Explore mode (`src/explore.js`) is on from pass 1: walking inside the complex's outline (OSM), the ground read from
the 5 m terrain and the pads; flying up to y = 320 (≈ 230 m over the highest ground). Start points (`STARTS` in the
scene file): the south gate (Zafaraniyeh), the north gate (Darband), the White Palace forecourt, the Green Palace's
terrace, the Ahmad Shahi palace, the museums' valley by the river. As buildings are built they become `solids`, and
their floors, stairs and terraces `ground`.

## Open questions for the orchestrator
- `sitemap.js` is written (pass 2); update its flags every pass.
- Which state to show: before the blast of 17 March 2026 (most photos) or after it? This plan takes the state before it.
- OSM data is ODbL; the footprints and lines in `layout.js` are derived from it (as in prophets-mosque/plan.js and
  bishapur/site.js). Keep with attribution, or replace each by satellite tracing as its part is built?
- A shared tree library (`src/lib/trees.js`): `grounds/plane-tree.js`, `conifer.js` and `foliage.js` are written so they can move there.
