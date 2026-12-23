# Fish

One procedural library for the life in every water scene: 20 animals of the Persian Gulf, the Caspian, the rivers
and the wetlands, at their real sizes, shapes and colours. Reef fish, schooling sardines and anchovies, mullet that
leap, sturgeon and kutum, carp and barbel, dolphins that surface in groups, a green turtle, jellyfish. Seen from above
through clear or murky water, with their shadows on the floor and rings, foam and spray where they break the surface,
or seen under water. Lit like everything else, by day and by night. Instanced, so hundreds are cheap. Nothing is
loaded from files: shapes are lofted from outlines and skins are painted on a canvas, both drawn from reference
photos (looked at, never copied).

```js
import { makeFish, makeFishPreset } from '../lib/fish.js';

// one kind of life
const sardines = makeFish({ species: 'sardine', count: 300, mode: 'school', area: { x: [-20, 20], z: [-40, -5] }, depth: [1, 8],
  water: { type: 'gulf', y: 0 }, floor: (x, z) => -10 + 0.3 * Math.sin(x * 0.2), seed: 3 });
// or a whole place's sea life
const life = makeFishPreset('gulf-open', { water: 0, area: { x: [-30, 30], z: [-60, 0] }, floor: (x, z) => -12, sun: sunDir, camera: cam.pos });
scene.add(life.group);
// in the scene's update(t, dt, camera):   life.update(t, dt, camera);
// in applyColors(col, night):            life.applyColors(col, night);
```

## makeFish(options)

| option | default | |
|---|---|---|
| `species` | `'sardine'` | a name, a list, or weights `{ moonJelly: 3, crambionella: 1 }` |
| `count` | 20 | |
| `mode` | the species' own | `school` (boids), `single` (wander, pause), `reef` (near the floor: hover, pick, graze; butterflyfish in pairs), `bottom` (cruise just over the floor), `jump` (a loose school near the surface whose fish leap), `pod` (dolphins: groups travel and surface together to breathe), `drift` (jellyfish) |
| `area` | `{ center: [0, 0], r: 15 }` | where they live, on the water's plan: `{ x: [x0, x1], z: [z0, z1] }` or `{ center: [x, z], r }` |
| `depth` | the species' own | `[min, max]` metres below the surface (or one number); never below the floor |
| `water` | `0` | the surface: a level, or `{ y, type: 'gulf' \| 'gulf-open' \| 'caspian' \| 'river' \| 'wetland', color, ext \| clarity }`; `false` for no water (test benches) |
| `floor` | 60 m down | the bed: a number or `(x, z) => y`; given, fish cast soft shadows on it |
| `sun` | `(0.35, 1, 0.25)` | the direction toward the sun, for the shadows (bent steeper under water, as light is) |
| `current` | none | `[vx, vz]` m/s: the water flows; fish swim against it, holding station, and drift with it |
| `seed` | 1 | the same seed gives the same fish |
| `size` / `sizes` | 1 | scales every fish / `{ species: scale }` |
| `rate` | 1 | how often they rise, leap and breathe |
| `schoolSize` / `podSize` | ~180 / `[3, 7]` | fish per school (each school has its own wandering goal) / dolphins per pod |
| `threats` | | other `makeFish` results (or `setThreats(list)` later): schools flee and tighten when they come near |
| `surface` | own | a `makeSurface({ y, shadows })` shared by several groups: one draw each for rings, spray and shadows |
| `shadows` | `true` with a floor | |
| `sparkle` | false | at night rings, spray and jellies glow faintly blue-green (the Gulf's sea sparkle) |
| `lod` | `{ close: 9, near: 35, sim: 40 }` | full detail within `close` body lengths, near detail within `near` body lengths; beyond `sim` they steer only every third step; `{ fixed: 'near' \| 'far' }`; `cull` (body lengths, 900) |
| `camera` | | a Vector3 or camera for the first frame's detail |
| `still` | false | no motion (pass `ctx.STILL`) |
| `hz` | 20 | simulation steps a second (drawing extrapolates to every frame) |

Returns `{ group, fish, surface, water, update(t, dt, camera), applyColors(col, night), setThreats(list), setSparkle(on),
disturb(x, z, size), stats(), dispose() }`. `fish` are the records (`p`, `v`, `f` heading, `state` swim | air, `plan`,
…); `disturb` puts rings and spray anywhere (a stone, an oar, a boat's bow); `stats()` gives `{ fish, draws, tris, shadows }`.

## Presets

`makeFishPreset(kind, { water, area, floor, sun, current, density, seed, camera, still, sparkle, rate, lod, shadows })`
makes the life of one kind of place (`presets.js`) with one shared surface; `density` scales the counts. Same
return as makeFish, plus `parts`.

| kind | life |
|---|---|
| `gulf-reef` | parrotfish, butterflyfish and bannerfish (pairs) over the reef, groupers lurking, a school of snappers, a bait school of sardines, a green turtle; clear turquoise water |
| `gulf-open` | two sardine schools and an anchovy school that give way to the dolphins, a jumping mullet school, a pod of humpback dolphins and one of bottlenose dolphins surfacing to breathe (bottlenose leap now and then), a turtle, drifting moon and crambionella jellies |
| `caspian` | kilka shoals, kutum, golden grey mullet leaping, two Persian sturgeon cruising over the bottom; greener, less clear water |
| `river` | a shoal of siah-mahi (Capoeta), carp and shabout barbel holding against the flow; green-brown water a metre or two clear (Zayandeh, Karun) |
| `wetland` | carp rising to the surface, two pike lying in wait, small cyprinids; murky green water (Anzali, Shadegan) |

## Species

| | name | where | how they move |
|---|---|---|---|
| `parrotfish` | Blue-barred parrotfish · طوطی‌ماهی | Gulf reef | rows with its pectoral fins, tail in bursts; grazes the rock, beak first |
| `butterflyfish` | Black-spotted butterflyfish · پروانه‌ماهی خال‌سیاه | Gulf reef | a deep disc that sculls and hovers, in pairs |
| `bannerfish` | Pennant coralfish · پرچم‌ماهی | Gulf reef | the same, with its long white pennant |
| `grouper` | Orange-spotted grouper · هامور | Gulf reef | lies still near home, fins fanning; slow turns, sudden bursts |
| `snapper` | Blackspot snapper · سرخو | Gulf reef | loose schools |
| `sardine` | Indian oil sardine · ساردین | Gulf | tight schools that wheel and flee |
| `anchovy` | Buccaneer anchovy · آنچوی | Gulf | tight schools near the surface |
| `kilka` | Caspian kilka · کیلکا | Caspian | shoals |
| `mullet` | Mullet · کفال | Gulf, Caspian, wetlands | loose schools just under the surface; leaps (0.2–1 m), often two or three times running, falling on its side with a splash |
| `sturgeon` | Persian sturgeon · تاس‌ماهی ایرانی | Caspian | a long slow body wave over the bottom; five rows of bony plates, shark-like tail, barbels |
| `kutum` | Caspian kutum · ماهی سفید | Caspian | loose schools; rises |
| `carp` | Common carp · کپور | rivers, wetlands | wanders, rises to sip at the surface (rings) |
| `barbel` | Shabout barbel · شیربت | the Karun | holds against the current |
| `capoeta` | Siah mahi · سیاه‌ماهی | the Zayandeh | shoals in shallow water |
| `pike` | Northern pike · اردک‌ماهی | Anzali | waits, still, then darts |
| `humpbackDolphin` | Indian Ocean humpback dolphin · دلفین گوژپشت | Gulf coasts | travels in pods, surfaces together every 12–22 s: back, hump and fin roll out, a blow, rings |
| `bottlenoseDolphin` | Indo-Pacific bottlenose dolphin · دلفین بینی‌بطری | Gulf | the same; leaps now and then |
| `greenTurtle` | Green sea turtle · لاک‌پشت سبز | Gulf | flies with its front flippers, steers with the rear; rises to breathe every minute or two, head up |
| `moonJelly` | Moon jellyfish · عروس دریایی ماه | Gulf | bell pulses, drifts; four violet horseshoes, fringe and oral arms |
| `crambionella` | Crambionella jellyfish · عروس دریایی گنبدی | Gulf of Oman, Hormuz | a firmer, taller dome; blooms |

Habitats are in `HABITATS` (species.js).

## How it works

- **Shape** (`geometry.js`, from `species.js`): the body is lofted along its length from a side-view outline (the
  greatest depth and where it is, snout, peduncle, the share above the midline, hump, sag; or explicit outlines for
  dolphins and the turtle) with superellipse sections. Dorsal, anal and tail fins are flat polygons in side view (tail
  shapes: forked, round, truncate, lunate, heterocercal), subdivided so they bend with the body; paired fins and
  flippers are flat shapes from a base point on the flank; barbels hang under the snout. Dolphin flukes lie flat. The
  turtle is a lofted shell with a head and four flippers; a jellyfish is a bell of revolution with a fringe and oral
  arms. ~600–950 triangles near, ~150–250 far.
- **Skin** (`paint.js`): each species is painted once on a 512² canvas: the body (along × round the girth), the median
  fins in side view, the paired fins and head in a band. Countershading, stripes, bars, spots, scale nets, plates,
  eyes, gill covers, scutes.
- **Swimming in the vertex shader** (`material.js`): per instance a tail-beat phase, amplitude, bend (turning) and fin
  phase. The body is displaced sideways (dolphins: up and down) by a travelling wave whose envelope grows toward the
  tail (carangiform, subcarangiform, anguilliform-like for the sturgeon, thunniform for dolphins); the tail lags; normals
  follow. Paired fins open and close (strongly for the reef fish that row with them); turtle flippers flap and sweep;
  jelly bells contract and tentacles trail.
- **Through the water** (fragment shader): light is dimmed on its way down to the fish and on its way back to the eye,
  red first (`ext`, per metre), and the water's own colour is scattered in. So fish fade into the blue with depth seen
  from above, and with distance under water. A fish (or a dolphin's back) above the surface is not dimmed. The scene's
  floor should do the same (see the demo's floor) for the two to match.
- **Behaviour** (`school.js`): each animal steers toward a wish (boids for schools, neighbours in a numeric hash grid,
  at most 7 counted, every other step; wander; hover; graze; rise; leap; surface roll; breathe; drift) relative to the
  water, which may flow. Leaps are ballistic with a roll; entering and leaving the water throws spray, foam and rings.
  The simulation steps at 20 Hz and drawing extrapolates position and phase to each frame; instance matrices are
  written directly and only the used part of each buffer is uploaded.
- **Surface and floor** (`surface.js`): rings (packets of crests and troughs running outward), foam patches and spray
  droplets (blows hang as mist) live in fixed pools animated in their shaders; spawning writes one slot. Floor shadows
  are soft fish-shaped quads, sharper and darker the nearer the fish is to the floor, offset along the refracted sun,
  fading in murky water and at night.
- **Cost**, measured on the test bench (Apple M3 Pro, 2560×1600, fish on and off alternately in one page): 500 fish of
  one species **0.20–0.32 ms** a frame (1–2 draws); 500 of nine species ~0.40 ms (each species and level of detail is a
  draw, ~13 in all with the shared surface); presets: `gulf-reef` (203) ~0.20 ms, `caspian` (346) ~0.22 ms,
  `gulf-open` (448) ~0.37 ms, `river` (55) ~0.08 ms. The simulation itself is ~0.12–0.16 ms of that for 500.

## In a scene

- The scene's water surface must let the fish show through: transparent, its alpha rising toward grazing angles
  (Fresnel), drawn with `renderOrder` below 10 (rings and spray draw at 10–11, after it). The demo's `waterSurface`
  is a small example.
- One water per scene: the fish materials share the water uniforms (`WATER`); the last `makeFish` with water sets
  them.
- For a scene seen from above, give `floor` and `sun`; for one under water, put the camera below `water.y` and use a
  fog of the water's colour.

## Test bench

`node tools/fish-demo.mjs`, then `node tools/serve.mjs 8133 dist-fish` →
`http://localhost:8133/?preset=gulf-reef` (also `gulf-open`, `caspian`, `river`, `wetland`; `&view=under`,
`&theme=night`, `&density=`, `&rate=`, `&cam=x,y,z,lx,ly,lz`, `&area={"x":[..],"z":[..]}`),
`?view=close&sp=grouper&yaw=90` (`&top=1` from above), `?view=lineup&set=0|1|2`, `?view=perf&n=500` (`&sp=sardine`).

## 23 Dec 2026: seen from near

`tools/fish-demo.mjs` and `.html` are in the repo now. Within `lod.close` body lengths: modelled eyeballs (placed where the
species paints its eye, or by `eye`), rounded fins, a grouper's spines (`spines`), snouts that taper, mouth lines and a shaded
gill cover; dolphins and the turtle have eyes. The API is as it was. Scores: `SCORES.csv`; photos looked at: `SOURCES.md`.
