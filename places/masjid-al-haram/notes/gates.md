# Notes: gates, facades, minarets, plazas (22 Dec 2026)

Frame: `plan.js` (metres from the Kaaba's centre, +x bearing 56 degrees, +z bearing 146). Plan source for everything marked
OSM: OpenStreetMap contributors, ODbL 1.0, fetched 22 Dec 2026 (see SOURCES.md, "Other sources"). `gates/survey.js` holds the
numbers: OSM's outlines of relation 1472531 (mosque), 9331006 and 9331009 (west and north squares), the gate, mast, washroom and
ablution nodes and ways, and the building outlines round them, simplified by 0.6-3 m (Douglas-Peucker).

## Minarets
Thirteen, each mapped in OSM as `tower:type=minaret` with the heights of its stages: nine low, four high. The old list in
`minarets.js` had eleven; it is replaced. "13 minarets": also Arab News, https://www.arabnews.com/node/1895956/amp .

| Pair or single | Places [x, z] | Tip (m) |
|---|---|---|
| King Fahd Gate (79) | (-257.5, 11.5), (-257.5, -22.5) | 89 |
| King Abdulaziz Gate (1) | (-102.5, 123.5), (-127.5, 97.5) | 89 |
| Umrah Gate (40) | (-101, -128.5), (-126.5, -104.5) | 89 |
| al-Fath Gate (30) | (103, -126.5), (127.5, -101.5) | 89 |
| Safa end, single | (35.5, 145) | 89 |
| King Abdullah Gate (100) | (27.5, -370), (-23.5, -370.5) | 137.5 |
| west and east corners of the third expansion | (-227, -297), (231, -293) | 137.5 |

- OSM tags the low ones' gilded finial `height=84.3`, `min_height=89`: the two are swapped (the bulb ends at 84.3), so the tip is
  read as 89 m. 89 m is also the figure in EBSCO's article (292 ft).
- Stages, low (m, OSM): grey tower to 39; corbel 39-43; gallery 43-47.5; entablature to 49.7; roof to 51.2 (7.2 m to the corner);
  shaft 3.5 m radius to 71.2; second gallery 72.9-76.9; roof to 78.8; bulb to 84.3. High: tower to 55.4; corbel to 59.5; gallery
  62.1-68.7; roof 70.9-74.3 (9.2 m); shaft to 106; gallery 109.8-114.1; roof 115.1-118.9; bulb to 129.2; tip 137.5.
- Details from gates-01, 12, 21, 32 and r23: pierced triangles in the corbels, posts round the galleries, small arches at the shaft's
  head, ribbed bulb. The high shaft's radius (4.6) and the grey towers' foot (5.9 and 8.6) are estimates from photos.
- Every minaret has an unbroken core from foot to finial, so no stage can float.

## Gates
| Fact | Value | Source |
|---|---|---|
| Old gate block (Fahd, Abdulaziz, Umrah, al-Fath) | 26 m wide between the towers, 32 m high, parapet above | OSM outline (front 28 m wide at x -263.3); height read off gates-06 against the block's width |
| Its arches | three, 4.2 m wide, 5.5 m apart, apex 13.2 m, black and white voussoirs on white columns | gates-06, 08, 24 |
| Panel | white star lattice framed in green, three triple windows, a cornice of hanging niches, white outer frame ending in scrolls | gates-06, 08, 27 |
| King Abdullah gate | the same design at about 1.75-2 times: 37 m wide, 54 m high, arches 8 m wide, 10.4 m apart, apex 27.4 m | OSM minaret spacing (51 m) and doors; gates-04, 05, 09 |
| Mapped doors | 79, 1, 40, 30, 100 are the main ones; the small doors stand 8-11 m apart along the walls | OSM `entrance` nodes |

The signs with gate names and the round plaques carry writing in reality: they are plain here (no text drawn). OSM names used only in
these notes.

## Facades
| Fact | Value | Source |
|---|---|---|
| Old mosque and King Fahd hall | wall 21.4 m, attic and cresting to about 24.5 m | OSM (21 m, upper edge 25 m); divisions read off gates-26 against its doors and barriers |
| Order of the bays | white window bay, door under a green-tiled canopy, window bay, tall arched window; about 8.6 m each | gates-24 to 27. The order repeats by rule, not door by door |
| Stair and escalator towers | two, at x -185..-158, 3 m higher than the wall | OSM ways 301820698, 301822142; gates-33 |
| Third expansion | 42 m (OSM `height`); bays 10.5 m, arch apex 21.6 m, triple window above, cresting | OSM door spacing 10.4-11 m; gates-04, 05, 14 |
| Crescent building north of the plazas | same bays at 0.6 of the size (25 m) | outline OSM; height from the bridges' mapped 25 m; the bays from gates-30, not measured |
| Bridges | four over the north plazas (9.5-25 m), four to the old mosque (9.5-21 m) | OSM ways 948830389-392, 620454084-092 |

## Materials
Grey-veined marble in slabs about 1.5 x 0.75 m; white carved marble; black plinth; dark green edge lines and roof tiles; bronze
grilles; gilded doors (gates-06, 08, 09, 25, 27). Plaza: near-white marble in long slabs (gates-14, 28).

## Plazas
- **Outline for the walking bounds:** `BOUNDS` in `gates/bounds.js` (a closed polygon, local frame): the west and north squares, the front
  of the crescent building, then the outside of the third expansion and of the Mas'a. x -504..297, z -557..253.
- **No giant umbrellas.** The task asks for the plazas' big umbrella canopies. Large folding umbrellas were announced for the north
  plaza in 2014-2016 (https://saudigazette.com.sa/article/150690 , https://gulfbusiness.com/?p=81897), but no photo found of
  Mecca's plazas shows them standing, and OSM maps none; the many pictures a search returns are of Medina. Left out, as reality wins.
- **East plaza** (22 Dec 2026): from the third expansion's east side along the Mas'a to Safa, and the strip south of it to the west
  plaza (`PLAZA_EAST` in survey.js). Inner line: the Mas'a's and the old walls as surveyed. Outer line: palace (way 142133166),
  the washrooms (way 620457249, 128 x 43 m) and the wheelchair office (way 663593022), and between them along the mapped
  footways, so estimated there. Both blocks take the washroom blocks' 8.5 m and dress (gates-28); no photo of these two was found.
  People praying before the Mas'a's wall: masa-26; the carpets' and the masts' places are ours. Footbridges 631115012-14 and
  941118088 are left out.
- Light masts: 16 mapped in OSM on the west side; 11 more on the north and south are placed by eye (`mast.js`). Height 28 m from
  gates-02 against the wall.
- Washroom blocks: 18 outlines from OSM; (19 with the one on the east) 8.5 m high from the person beside the block in gates-28 (OSM says 2.5 m, too low for that photo).
- Ablution rings: 7 octagons from OSM (outer radius 10 m, inner wall 2.5 m high as mapped); taps and seats are a plain guess.
- Carpets in rows round the Kaaba: gates-07, 14, 31; which parts of the plaza they cover changes by the day, so the fields are our choice.
- Mist fans and plastic barriers: gates-07, 08, 12, 26; their places are ours.

## Edge
Clock-tower complex: OSM outlines and heights (base 80 m, front wing 30 m, near towers 232 and 279 m), rose stone, dark portal
(gates-15); window pattern is generic. Hotels west and south: outlines and heights from OSM.

## People
From `src/lib/people.js`, palette `haramHalls`, 110 in a 38 m bubble round a visitor on foot, walking to or from the nearest main gate;
2,600 still far figures (pilgrims.js) thicker near the gates.

## Needed in files this section may not touch
Tested in a scratch copy with exactly these changes; without them the plazas have city blocks and hills standing on them and
nobody can walk out.
1. `masjid-al-haram.js`, walking bounds: `import { BOUNDS } from './masjid-al-haram/gates/index.js';` and in `explore.bounds`
   `BOUNDS.map(([x, z]) => ...)` in place of `polygon(G0 + RING.depth - 1.5).map(...)`. The grid's cell becomes 0.23 m (4096 cap).
2. `city.js`: `import { cityMask } from './gates/bounds.js';`. In the terrain loop `const rise = cityMask(x, z, 60, 260) * Math.min(...)`
   (the rest as it is); in the blocks loop `if (ground > 70 || cityMask(x, z, 26, 1) < 1) continue;`.
3. `masjid-al-haram.js`, shadows out on the plazas (the shadow box covers only 170 m round the Kaaba). Before the `lastSun` test:
   ```js
   { const ex = Math.hypot(eye.x, eye.z) > 170 && eye.y < 60, sx = ex ? Math.round(eye.x / 40) * 40 : 0, sz = ex ? Math.round(eye.z / 40) * 40 : 0;
     if (sun.target.position.x !== sx || sun.target.position.z !== sz) {
       sun.position.x += sx - sun.target.position.x; sun.position.z += sz - sun.target.position.z;
       sun.target.position.set(sx, 0, sz); sun.target.updateMatrixWorld(); } }
   ```
4. `ring.js`: its placeholder "halls beyond" had to go; the halls worker has done that (03:55).
5. `city.js` clock tower: its podium and six towers overlap the surveyed ones now in `edge-buildings.js`; keep only the central
   shaft, clock stage and spire there.
