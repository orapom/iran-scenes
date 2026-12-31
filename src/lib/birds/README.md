# Birds

One procedural bird library for every scene: 27 species at their real sizes, shapes and colours, each with its own
wingbeat and way of moving, in flocks or alone, flying, soaring, perched, walking and swimming. Lit like everything
else, by day and by night; instanced, so a few hundred birds are cheap. Nothing is loaded from files.

```js
import { makeBirds, makeBirdPreset, skyFlock } from '../lib/birds.js';

// one kind of life
const pigeons = makeBirds({ species: 'rockPigeon', mode: 'ground', count: 30, area: { center: [0, -20], r: 12 }, ground: (x, z) => 0 });
// or a whole scene's birds
const birds = makeBirdPreset('shrine', {
  sky: { x: [-50, 50], y: [12, 36], z: [-110, -30] },
  ground: { area: { x: [-12, 12], z: [-30, -4] }, y: (x, z) => 0 },
  perches: [{ a: [-20, 14.2, -52], b: [20, 14.2, -52] }],   // a cornice: pigeons spread along it
  around: [[0, 30, -95]],                                    // the dome: swifts sweep past it
});
scene.add(birds.group);
// in the scene's update(t, dt, camera):   birds.update(t, dt, camera);
// in applyColors(col, night):            birds.applyColors(col, night);
```

## makeBirds(options)

| option | default | |
|---|---|---|
| `species` | `'rockPigeon'` | a name, a list, or weights `{ littleEgret: 5, greyHeron: 2 }` |
| `mode` | `'flock'` | `flock`, `single`, `soar`, `perch`, `ground` (also `wade`), `swim` |
| `count` | 20 | (perch: one bird per perch slot by default) |
| `area` | | flying modes: the box of sky `{ x: [x0, x1], y: [y0, y1], z: [z0, z1] }` or `{ center: [x, y, z], r, y: [y0, y1] }`; ground and swim: where they walk or float (`{ x, z }` or `{ center: [x, z], r }`) |
| `ground` | `() => 0` | ground height `(x, z) => y` for walkers and their shadows |
| `water` | | water level (swim, and the terns' dives) |
| `perches` | | `[x, y, z]`, `{ x, y, z, dir }` (dir: heading about y) or `{ a: [x, y, z], b: [x, y, z], dir }` (a ledge, birds spaced along it) |
| `sky` | | perch and ground modes: where they circle when they fly up (default: around their home) |
| `formation` | | flock mode: `'v'`, `'line'`, `'echelon'` or `true` (V or line per group): geese, flamingos, cormorants |
| `groupSize` | `[5, 13]` | formation groups |
| `path` | `'loop'` (`'cross'` for formations) | `cross`: groups enter on one side, cross the area and are gone until the next pass |
| `interval` | `[20, 60]` s | time between passes (`cross`) |
| `circle` | pigeons | flock mode: the flock circles the area's centre, gliding together on raised wings now and then |
| `around` | | points swifts and swallows sweep past (towers, domes, cliffs) |
| `perThermal` | 6 | soar mode: birds sharing one thermal (a kettle) |
| `wind` | `[0.4, 0.15]` | soar: thermals drift with it (m/s, x and z) |
| `restless` | species | ground: scares a second (a few nearby birds fly up, circle, land again); perch: departures |
| `seed` | 1 | the same seed gives the same birds |
| `lod` | `{ close: 9, near: 32 }` | full detail within `close × wingspan` metres, the same shape with fewer rings within `near`; `{ fixed: 'near' \| 'mid' \| 'far' }` forces one (near: the finest); `cull` (× wingspan, 3000) |
| `camera` | | Vector3 or camera for the first level-of-detail choice |
| `shadow` | ground mode | soft blob shadows under birds on (and just above) the ground |
| `still` | false | no motion (pass `ctx.STILL`) |
| `always` | false | ignore day and night (test benches) |

Returns `{ group, birds, update(t, dt, camera), applyColors(col, night), stats(), dispose() }`. `birds` are the records
(position `p`, velocity `v`, `state`, `plan`, `act`, …); `stats()` gives `{ birds, draws, tris }`.

## Presets

`makeBirdPreset(kind, { sky, ground, perches, water, shore, around, density, seed, camera, still, lod })` makes the
birds of one kind of place (`presets.js`); `density` scales every count. Same return as makeBirds, plus `parts`.

| kind | birds |
|---|---|
| `city` | pigeons walking and a circling flock, sparrows hopping and on ledges, mynas, two hooded crows, swifts; bats at night |
| `shrine` | many pigeons: on the courtyard, on cornices and minaret balconies, a big circling flock; sparrows, swifts; bats at night |
| `sea` | Caspian gulls gliding and floating, common terns hovering and diving, cormorants in low lines and on the water |
| `mountain` | a golden eagle and a kettle of griffon vultures in thermals, a flock of red-billed choughs, swifts at the cliffs |
| `wetland` | flamingos wading and feeding, flamingo lines and V's, grey herons, little and great egrets, mallards, greylag V's, white storks soaring |
| `garden` | laughing doves, sparrows and mynas on the ground, white-eared bulbuls and doves perched, swifts |
| `cliff` | rock nuthatches and red-tailed wheatears on rocks and ruins, rock pigeons, swifts (Bishapur, Shapur Cave, Tang-e Tikab) |
| `desert` | a pair of brown-necked ravens, crested larks on the ground, a vulture high up; a barn owl at night |

`sky.base` is the ground or water level under the sky box (low fliers: terns, cormorants, bats, the owl); it defaults
to `water.y`, else 0.

## The engine's flock

`skyFlock({ band, camera, species, count, seed, still, interval })` is a drop-in for the shared flock in
`src/engine.js`: one species crossing the view now and then in the scene's `flock` band. To switch the engine to it:

```js
// in mount(), instead of birdMesh(N, col.bird) and stepFlock/placeFlock:
const flock = skyFlock({ band, camera, species: place.birds?.species || 'rockPigeon', count: N, still: STILL });
scene.add(flock.group);
// render():       flock.update(t, dt, camera);      (stepFlock and placeFlock go away)
// applyColors():  flock.applyColors(col, night);
```

(The engine's flock also veers away from the pointer; that is not in the library.)

23 Dec 2026, `band.js`: the band (`flock: { yMin, yMax, zMin, zMax }`) was laid out for a camera that looks along -z; in a view
that looks more than 45 degrees another way the birds were behind the camera or beside it and never seen. There the band now
lies across the view, as far ahead as zMin and zMax are from the camera, and low enough to be in the picture. A scene may say
it in metres ahead: `flock: { yMin, yMax, ahead: [60, 140] }`. Views along -z are as they were. The engine does this itself;
`skyFlock` does with `look`. Check: `node tools/check-flock.mjs <base url> <ids>`.

## Species

| | name | where | how they move |
|---|---|---|---|
| `rockPigeon` | Rock pigeon · کبوتر چاهی | city, shrines | 6.5 Hz; circling flocks that glide on raised wings, walking with a head bob, pecking, flushing; five colour forms (blue-bar, checker, dark, pale, red) |
| `laughingDove` | Laughing dove · قمری خانگی | courtyards, gardens of the south | 8 Hz; walks and pecks like a pigeon |
| `whiteEaredBulbul` | White-eared bulbul · بلبل خرما | gardens, palms of the south-west | 11 Hz bounding flight; perches, hops |
| `rockNuthatch` | Western rock nuthatch · کمرکلی کوچک | cliffs and ruins, Zagros | 14 Hz bounding flight; hops on rock |
| `redTailedWheatear` | Red-tailed wheatear · چکچک دم‌سرخ | rocky slopes, ruins | 12 Hz; hops, stands upright |
| `houseSparrow` | House sparrow · گنجشک خانگی | city, trees | 15 Hz bounding flight (wings shut between bursts); hops on two feet; male and female |
| `commonMyna` | Common myna · مینای معمولی | city | 8 Hz; walks; white wing patches in flight, yellow bill, legs and eye skin |
| `hoodedCrow` | Hooded crow · کلاغ ابلق | city, fields | 4 Hz, fingered wings; walks |
| `brownNeckedRaven` | Brown-necked raven · کلاغ گردن‌قهوه‌ای | desert | flap and glide, wedge tail |
| `redBilledChough` | Red-billed chough · زاغ نوک‌سرخ | mountains | acrobatic flocks, fingered wings, red decurved bill |
| `crestedLark` | Crested lark · چکاوک کاکلی | desert, fields | bounding flight, runs on the ground; crest |
| `gull` | Caspian gull · کاکایی خزری | sea | 3 Hz flap and glide, crooked wings, black tips with white mirrors; swims |
| `tern` | Common tern · پرستوی دریایی | sea | buoyant flight, hovers, plunges, rises; deep forked tail |
| `cormorant` | Great cormorant · باکلان بزرگ | sea, lakes | 4.8 Hz, low lines; swims low, dives (gone 10–22 s), dries its wings on a perch |
| `flamingo` | Greater flamingo · فلامینگوی بزرگ | lakes, wetlands | 3.3 Hz, neck out, legs trailing, lines and V's; wades and feeds head down |
| `greyHeron` | Grey heron · حواصیل خاکستری | wetlands | 2.3 Hz, neck drawn in, bowed wings; stands frozen, steps, stabs |
| `littleEgret` | Little egret · اگرت کوچک | wetlands | 3.2 Hz; active wading; black legs, yellow feet |
| `greatEgret` | Great egret · اگرت بزرگ | wetlands | 2.6 Hz; slow wading |
| `whiteStork` | White stork · لک‌لک سفید | towers, fields | soars in thermals; stands on its nest, clatters its bill (head thrown back) |
| `mallard` | Mallard · اردک سرسبز | lakes | 9 Hz; swims, dabbles (tips up); male and female |
| `greylagGoose` | Greylag goose · غاز خاکستری | wetlands | 3.8 Hz, V formations; swims |
| `goldenEagle` | Golden eagle · عقاب طلایی | mountains | soars in wide circles, wings in a shallow V, six fingers |
| `griffonVulture` | Griffon vulture · دال | mountains | 2.6 m wings, seven fingers; kettles in thermals |
| `commonSwift` | Common swift · بادخورک | city, cliffs | scythe wings, fast arcs, never lands |
| `barnSwallow` | Barn swallow · پرستو | city, fields, water | fast low arcs; tail streamers |
| `barnOwl` | Barn owl · جغد انبار | night | slow quartering flight, white face and underparts |
| `bat` | Pipistrelle bat · خفاش | night | 11 Hz fluttering, erratic turns; membrane wings |

Habitats are in `HABITATS` (species.js). Day birds leave the sky at night (perched birds stay, asleep, head tucked);
the owl and the bats come out only at night.

## How it works

- **Shape** (`geometry.js`, `skin.js`, from `species.js` and `kinds/`): trunk, neck and head are one skin, lofted between the
  outlines of the back and the belly; the head a true ellipsoid with eyes (iris and pupil), crest or ears; the bill a tapered loft (cone, dagger, hook,
  gull, decurved, flamingo-bent, duck, snout); the tail a fan (square, round, wedge, notched, forked, streamers); legs a
  thigh, a bare tarsus and four toes; wings a cambered strip per side with an arm and a hand (pointed, rounded, scythe,
  membrane with scalloped edge, or slotted with separate primary "fingers" whose tips curl up). Every vertex has two
  positions: in flight (wings spread, legs tucked or trailing, neck carried or drawn in, tail fanned) and at rest
  (wings folded on the flanks, standing, neck up, tail closed, body raised). Colours are painted per vertex by body
  zone, with a separate colour for the underside of wings and tail.
- **Motion in the vertex shader** (`material.js`): per instance a wingbeat phase and amplitude, wing fold, rest blend,
  gait phase, neck bend, leg blend and wing dihedral. Wings turn at the shoulder and the wrist (the hand lags, and
  sweeps back and in on the upstroke); legs swing about the hip with a foot lift; the neck lowers about its base; the
  head bobs on each step. Flight-feather edges are drawn in the fragment shader and fade with distance.
- **Behaviour** (`flock.js`): rest → takeoff → fly → land → rest. Flying birds follow a plan: boids (neighbours in a
  hash grid, at most 8 counted), formation slots behind a leader, wander, hawk (swifts), flutter (bats), hover-and-dive
  (terns), quarter (owls), thermal circles with banking from the turn rate, circling home, approach and flared landing
  (legs down, braking beats). Wingbeat styles: continuous, bounding, flap-and-glide, soaring (a few beats now and then),
  fluttering. On the ground: walk, peck, hop, feed, freeze, stab, preen, swim, dabble, dive, spread wings, clatter.
- **Cost**: one InstancedMesh per species and level of detail (colour forms share it: their colours sit in a float
  texture read by `gl_VertexID`); about 7 000 triangles close, 2 000 near, 250 far. The simulation steps at 30 Hz and the
  drawing extrapolates position and wingbeat to each frame; instance matrices are written directly. Measured on the test
  bench (`view=perf`, 300 birds of five species from 8 m to 200 m, Apple M3 Pro, 2560×1600, birds on and off alternately
  in one page): about **0.33 ms** a frame (best 0.24 ms), 7 draw calls; the shrine preset (108 birds) ~0.24 ms.

## Test bench

`node tools/birds-demo.mjs`, then `node tools/serve.mjs 8132 dist-birds` →
`http://localhost:8132/?preset=shrine` (also `city`, `sea`, `mountain`, `wetland`, `desert`; `&theme=night`),
`?view=close&sp=flamingo&pose=fly|glide|rest|walk|feed&yaw=100&morph=…`, `?view=lineup&set=0|1|2&pose=rest|fly`,
`?view=perf&n=300`.

## 23 Dec 2026: seen from near

- `tools/birds-demo.mjs` and `.html` are in the repo now (above); `&d=1.2` sets how near `view=close` stands.
- Trunk, neck and head are one skin (`skin.js`); folded wings lie as in life (inner feathers on top, the tips behind), so wing
  bars and specula stand where photos show them; rows of feathers, shaft streaks (`streak`, `feather` of a species) and
  feather edges are drawn in the shader; crests are tufts; bills have shapes `song` and `crow`; the owl has its face.
- Mended: far birds with colour forms (pigeons, sparrows, mallards) took their colours from the near mesh's table.
- New: laughing dove, white-eared bulbul, rock nuthatch, red-tailed wheatear, each in its own file in `kinds/` and alone in
  `/parts/`; presets `garden` and `cliff`. The API is as it was.
- Cost: 300 birds on the bench 0.04-0.07 ms of GPU time (before: 0.07-0.13; least of 60 frames, birds on and off in turn, busy machine).
- Scores by an independent reviewer: `SCORES.csv`. Photos looked at: `SOURCES.md`.

## 25 Dec 2026: rock pigeon, mallard and white stork made new, read off photos

These three are no longer a body with a pattern on it. Each is built from one side photo, point by point: a skin through measured cross sections, a
bill, eyes, legs and feet, and every feather group (primaries, secondaries, greater, median and lesser coverts, tertials, scapulars, mantle, tail and
its coverts) as rows of single feathers that fold and spread. Names, options, presets and treasury ids are as they were; the other 24 species use the old way.

- `kinds/rock-pigeon.js`, `kinds/mallard.js` (+ `mallard-colours.js`), `kinds/white-stork.js`: `meta`, `species` and the `plan`. All points of a plan are pixels of ONE
  photo, `photo: { o: [px, py] on the ground under the bird, s: metres per pixel, dir: 1 facing right, -1 left }`.
- `real/`: `shape.js` maths, `skin.js` body and postures of the neck, `plumes.js` feathers, `horn.js` bill, eyes, legs, webs, `store.js` tables, `build.js` the mesh,
  `material.js` movement, `fragment.js` marks and sheen, `face.js` faces, `coat.js` the mallards' coats, `mood.js` posture.
- A feather row: `fb`/`ft` where its feathers begin and end on the spread wing (metres), `rb`/`rt` on the folded one (photo px), `lay: [flight, rest]` height over the
  surface, `n`, `w`, `shape`, `cam` (hollow), `rough` (jitter), `far` (strips in the far level); `disc` (a plain strip, its round end cut out by the shader: smooth at any distance),
  `root` (how high its base lies, as a share of `lay`), `puff` (0-1, how rounded it is lit), `form0` (only the first form shows it), `on: 'body' | 'tail' | 'coat' | 'curl'`.
- A posture of the neck: `off`, `m0`, `m1` (a curve), or `bend: [[share of the neck, radians, + down]]` with `straight`, `long`, `thick`, `late` (thicker toward the head), `yaw`, `up`:
  the measured neck itself is bent, so nothing gapes at its foot. `body` is the tilt of the trunk. `float` lifts a swimmer out of the water (m).
- The mallards' coats are painted **by place** (`coat.js`): each point knows where it lies on the folded, standing bird, so white ring, breast, brown edge of the shoulder feathers
  and the blue patch run on over many feathers. A line that must stand square to the neck when it is stretched uses `vBow` (1 flying or feeding).
  Feathers drawn in rows there must keep one width for each whole row: a width that changes along the feather shears it (the duck's back had been drawn sideways for that reason).
- Test bench: `view=close` also takes `m` (distance in metres), `el` (height of the eye, degrees), `look=x,y,z`, `fov`, `ph` (wing beat 0-1), `gait`, `dabble=1`, `morph`, `lod=near|mid|far`,
  `pose=rest|walk|feed|preen|sleep|swim|extra|fly|glide|land`.
- To find which layer cuts through which, paint every row in its own colour for once: most torn wings were layers in a wrong order.
- Triangles near / middle / far: pigeon 36,624 / 3,772 / 389, mallard 37,464 / 3,656 / 387, stork 33,976 / 3,820 / 399. `view=perf&n=300` at 2560 x 1600, least GPU ms, before and after in
  turn: 1.52 / 1.63, 1.48 / 1.56, 1.44 / 1.62, 1.37 / 1.52 (+0.08 to +0.18).
- Independent reviewers, three at a time, the middle one counts (realism / accuracy, last round): pigeon 6 / 7.5, mallard 6 / 7.5, stork 6.5 / 8. One reviewer differs from another by about half a point.
- Left: under-wing coverts of pigeon and mallard look like plates and the light front edge ends square at the wrist; primaries in flight stand apart like a saw; the drake's folded wing still reads as one shell;
  the stork's edge of white and black is too regular; leg scales are regular rings.
- 2026-12-31 (speed): the shapes of the species a scene opens with are made by a worker beforehand, all three levels together (`shapes.js`, `shapes.job.js`; `../README.md`, "Made ahead"); `birdShapes` waits for them. No call changes, the same numbers.
- 2026-12-26: `yield* birdShapes('rockPigeon', ...)` before `makeBirds()` in a scene that is built in steps: the shapes of measured birds made ahead, a part of the bird at a time (they were one stop of 150 ms at the desk, most of a second on a phone). Nothing else changes.
