# Grounds that look used

Paving laid slab by slab, trodden earth with grit and dry tufts, worn lime floors. Made because reviews of three scenes named the ground as their worst point: "cold grey paving", "ground and kerbs too clean",
"smooth ground", "patches from the air", "gravel even". Everything is computed at start-up from rules read off photographs; no picture is shipped, none comes from a photo.

```js
import { ground } from '../lib/ground.js';
const g = ground(ctx, 'slabs', {                 // 'slabs' | 'earth' | 'lime'
  area: [[-28, 12], [15, 12], [15, 34], [-28, 34]], y: 0,      // or mesh: myFloor (its material is replaced), height: (x, z) => y
  walls: [[[-28, 12], [15, 12]]],                               // lines [x, z]: dust, damp and dirt stay at their foot
  paths: [{ line: [[-8, 34], [0, 12]], w: 3 }],                 // where people walk: rubbed smooth, or trodden pale
  drains: [[-10, 24, 1.2]],                                     // x, z, radius: dark round them
});
scene.add(g);
// update(t, dt, camera):  g.userData.update(t, dt, camera)     // needed for stones and tufts (earth, lime)
```
**Say where walls, paths and drains are.** That, more than the stone itself, is what makes a floor look used, and it is what no rule can guess.

| kind | read from | blind, realism / accuracy (live scene beside it) |
|---|---|---|
| `slabs`: pale tooled limestone, courses of changing breadth | court of the shrine of Sayyid Ala al-Din Husayn, Shiraz | 7 / 7.25 (4.75 / 5.25) |
| `earth`: hard dusty crust, grit pressed into it, stones, tufts | mosaic court of Shapur's palace, Bishapur | 6.75 / 7 (4.25 / 4.25) |
| `lime`: pale crust, crumbs of lime laid bare, worn through in places | a room of the same palace | 6.75 / 6.75 (3.75 / 4.25) |

Means of two judges in the last of four rounds, eye, half a metre and air together; both scenes with their own light, walls and people (SCORES.csv). From 1.6 m alone the last round gave 7 to 7.5 for slabs, 7 for earth, 6.5 to 7 for lime. **The aim of 7 is reached
for slabs, missed by a quarter for the other two.** The trial ran in copies of the scenes; no scene uses the library yet.

## Options

| option | |
|---|---|
| `area` + `y`, `holes` | a flat floor of its own; or `mesh` + `height(x, z)` for the scene's own (hilly too); `box: [x0, z0, x1, z1]` if only part of the mesh matters |
| `turn`, `at` | direction of the courses in radians, where the laying begins |
| `walls`, `paths: { line, w, k }`, `drains: [x, z, r, k]`, `grow: { line or at, w, k }` | the map of use (`field.js`); `k` 0..1 strength. `field` hands over a finished one, for several grounds in one place |
| `reach` (1.1) | metres the dirt of a wall reaches out |
| `tint: [r, g, b]` | factors on the colour: compare with the photo first (`tools/work/compare-colour.py`) |
| `slabs: { rows, lens, tones, spread, sawn, flake, split, over, along, seed }` | another paving: breadths and lengths in tenths of a metre with weights, tones [light, red, blue, weight], share of new sawn slabs, of slabs whose skin came off |
| `joint: [min, max]`, `mortar`, `dirt` | metres and colours of the joints |
| `earth`: `crack` (0), `green` (0.35) | net of dry cracks (0.35: a clay floor in summer); how green what grows is |
| `lime`: `worn` (0.5) | how much is worn through |
| `stones`, `tufts` (1), `near: false`, `loose: {...}` | factors on what lies about; nothing loose at all; any option of `loose.js` (`size`, `tones`, `reach`, `max`) |
| `ambient: { value: Color }` | the scene's own light thrown back from the ground (Bishapur's `bounce`), if it gives its materials one |
| `material` | keep the scene's own MeshStandardMaterial (mirrored sky, pools of lamplight): `groundMaterial(ctx, kind, { material: m, ... })`. Patches put on it afterwards (`pools(...)`, `moonlit(...)`) still work |

Lights, shadows, fog and the shared weather (wet, puddles, snow) work as on any material. The sun is found by itself: the strongest DirectionalLight that throws shadows.

## Cost (Apple M3 Pro, 2560 x 1600, other programs running, least of 40)

| | over a plain material |
|---|---|
| view from 1.6 m (two thirds of it ground) | slabs +0.66, earth +0.60, lime +0.61 ms |
| straight down, nothing but ground | slabs +0.95, earth +0.68 ms: over the 0.7 asked for with slabs |
| stones and tufts (2600 and up to 650, 4 draws) | +0.5 to 0.6 ms on top; nothing from more than 12 m up |

Download 43 KB, 17 packed. Memory: 43 MB of pictures a kind on a desktop, 11 on a phone; for a moment 64 MB more while they are made. Start: 0.1 to 0.6 s for the first ground, mostly its shader. Turning the camera by a quarter pixel at one
pixel a point changes at most 0.2 % of the pixels by more than 20 of 255: no shimmer.

## How it works

| file | |
|---|---|
| `../ground.js` | the one call |
| `bake.js`, `skins.js` | the skins: 2.4 to 2.8 m of height, colour, lean and hollow at 1.2 to 1.4 mm, computed by the graphics card once |
| `slabs.js` | the laying plan: a table of 51 x 51 m, one entry a 10 cm cell, from which the shader knows the slab under every point exactly. Joints stay sharp from any nearness; every slab takes its own piece of the skin, so nothing repeats |
| `field.js` | the map of use |
| `material.js` | the shader. The sun casts small shadows inside the skin: one or two readings toward it |
| `loose.js` | stones and tufts near the eye, each stone with its shadow pressed flat on the ground |
| `kinds.js` | the numbers of each kind |
| `court-slabs.js`, `trodden-earth.js`, `lime-floor.js` | for `/parts/` |
| `demo.js`, `tools/ground-demo.mjs` | the test bench; `await __view.cost()` measures |

## What was read off

- **Slabs** (three photos): 0.4 to 1.2 m long, 0.4 to 0.8 m broad, in courses whose breadth changes, one place in ten with two narrow ones; rows of the point 15 to 16 mm apart (from a shoe of 28 cm), rubbed away where people walk; joints from a hair to about 8 mm,
  black in some stretches, smeared with pale mortar in others; a new sawn slab now and then; ochre patches where the skin came off; brown blots of 2 to 10 cm. In sun L 79 to 80, a 1 to 1.4, b 6.4.
- **Earth**: smooth crust between drifts of grit half a metre wide; stones of 2 to 20 mm by the hundred, thumb to fist few; paler where trodden, darker and with low growth along the walls. L 53 to 64, a 0.2 to 1, b 5.6 to 8.
- **Lime**: L 69 to 73, hardly a colour (b 0 to 3.5); pale crust, white crumbs in drifts, grey-brown where worn, dark with earth and moss at the walls. The photo is small (640 px): the fine grain is assumed.

## What moved the scores

1. Every slab its own piece of skin and joints from a plan instead of one repeated sheet; grit as real heights with the sun's small shadows: +2.5 in the first hour.
2. Joints that change along their length, drifts instead of even grit, wear with ragged edges: +0.5.
3. Taking away what looked drawn: hair cracks as loops, nets of dry cracks, curved straws, outlines round patches. Judges name one such line before anything else.
4. From the air: letting grit and crust run together, slower and broader differences (camouflage pattern gone from slabs, still a little in earth).

## Weak points

- **Tooling** at half a metre is softer than in the photo (1.2 mm a pixel); the big slab beside the eye looks a little like cloth.
- Slabs lie perfectly level, no lifted edge, no broken hole; worn patches have no depth.
- **Earth from the air** still a little cloudy; larger stones a bit too smooth; beyond 13 m no loose stones, the grit there is only picture.
- **Lime**: the crust has no broken layers with an edge; dirt at the wall's foot is too narrow unless `reach` is raised.
- The paving comes round again after 51 m. One kind of stone so far; brick floors are not made (a new skin and `slabs` with brick sizes should do).
- Kerbs, steps and the sides of plinths are not covered: the ground is laid from above.

## In the scenes

- **Shrine of Sayyid Ala al-Din Husayn**: `lazy('paving', ...)` in `context.js`: `pools(groundMaterial(ctx, 'slabs', { material: m, field }), S)` with `m` a MeshStandardMaterial holding `envMap: S.env.day` (0.36) and `userData.shrineEnv`; leave out the `color.setScalar(1.36)`. Tried so.
- **Bishapur**: `palace/floors.js` puts one material with colours at the corners on all floors: give 'plaster' cells `lime`, the others `earth`, each its own mesh in a group that keeps the name `palace-ground` (people stand on it); `ambient`: `floorM.userData.bounce` times 0.27; leave out `palace/gravel.js`. Tried so.
- **Persepolis** has a like method of its own (`ground-grain.js`, `loose-ground.js`); gain there likely from the map of use and from the small shadows. Not tried.

## History
- 25 Dec 2026: first version, three kinds.
