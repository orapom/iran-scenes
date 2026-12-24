# Old walls from near, laid stone by stone

For places where a visitor stands one to ten metres from an old wall. Reviews had blamed six scenes for it: "one tiled block pattern on a wavy sheet", "one stamped brick on flat walls",
"bare boxes with tiled texture", "stretched stains", plaster without edges. Here every stone and brick is a body of its own, laid by rules whose sizes, spreads, joints and colours were
**read off a photo laid flat in metres**; mortar, coats of plaster, cracks, broken tops and corners are built as such. Nothing is tiled, nothing repeats, no photo and nothing taken from one is shipped.

```js
import { wall } from '../lib/walls.js';
const w = wall(ctx, 'rubble', { line: [[0, 0], [30, 0], [30, 12]], height: 3, thick: 1.1, ground: (x, z) => groundY(x, z) });
scene.add(w);
// update(t, dt, camera):   w.userData.update(t, dt, camera);     // needed: it brings the levels
// explore:                 solids: () => [..., w.userData.solid]  // the wall stops the walker
```
The front is on the side of the viewer who sees the line run from left to right.

| kind | read from | after the photo: realism / accuracy (live wall beside it) | by rule, in the real engine |
|---|---|---|---|
| `rubble` coursed blocks, the core of rubble in gypsum mortar where the facing fell, a loose top | wall beside a door, Bishapur | 6 / 7.5 (3 / 2.5) | 6 / 7.5 (3 / 4) |
| `brick` fired brick, worn above, pointed with pale mortar below | foot of a tower of the Arg, Shiraz | 6 / 6.5 (3.5 / 2.5) | 5 / 6.5 (4 / 4) |
| `mud` mud brick, two coats of straw plaster falling off, fired-brick coping | a lane in Nishapur | 5.5 / 7 (3 / 1.5) | 5 / 6.5 (4 / 3) |

**The aim was 7 and at least 1.5 above live.** It is 2.5 to 3 above live in realism after the photo and 1 to 3 by rule (brick and mud only 1, short of the 1.5 asked for), accuracy reaches 7 for two of three; **7 in realism is not reached**.
Five blind judges and one for the walls by rule; all rounds in SCORES.csv. The last small changes (denser core, fewer missing bricks, finer plaster) came after the last judge and are not scored.

## Options of `wall(ctx, kind, options)`

| option | |
|---|---|
| `line` | points [x, z]; a bend of more than about 25 degrees is a corner (the courses bond round it), smaller ones a curve: give a round tower a point every 0.5 m |
| `height` | a number (then `broken`, metres by which the top is worn down here and there), `[[s, h], ...]` along the line, or a function of s; above `at` |
| `thick`, `back: false`, `ends: false` | thickness; leave out the far side or the ends where nobody sees them (saves half) |
| `ground(x, z)`, `at`, `sink` | the ground at the foot (for the damp and dust there), the wall's origin, metres below ground |
| `seed` | another wall of the same kind |
| `rubble`: `bare` (0.24), `heap` (0.45) | how much of the facing is gone, height of the loose top |
| `brick`: `pointed` (1.85), `dentil` | height up to which it was pointed anew; height of a row of bricks on edge |
| `mud`: `bare` (0.55), `coping` (4) | height of the bare foot, rows of fired brick on top |
| `course: { h, dh, w, dw, gap, jitter }` | course height and its spread, length and its spread, joints, metres |
| `look: { dirt, lichen, smear, damp, grey }` | colours of dust, lichen and mortar on the stone, strength of stains, saturation |
| `water: [[s, y, width, length, strength], ...]` | streaks under a spout or a sill; others come from the low places of the top by themselves |
| `plants` (1), `near` (7), `mid` (24), `ms` (3), `reach` (1) | weeds; metres of the levels; milliseconds of work a frame, by default shared by all walls of the scene, the nearest waiting bay first (25 Dec 2026), given: this wall's own; all distances at once |
| `shadows: true` | the single stones cast shadows too (dear; the core always does) |
| `still: true` | build everything at once (pictures, tests) |

## Cost (Apple M3 Pro)

| | |
|---|---|
| download | 60 KB, 26 KB packed, once for all kinds; no pictures, no models |
| 500 m, both sides | 20 MB of pictures from afar, 13 to 43 MB more for what stands within 30 m |
| GPU at 2560 x 1600, 500 m of wall, least of 40 | from 2 to 3 m +1.2 to 3.0 ms, from 45 m +0.1 ms; with the shadow map drawn anew each frame up to 1 ms more (machine busy, load 20 to 30) |
| walking 30 m along it | median 16.7 ms, 95 % under 21 ms, single frames of 22 to 55 ms when a bay arrives |
| start | the skins take about 0.3 s once; what stands within 10 m of the first view 0.8 to 1.5 s in slices, meanwhile its sheet is seen; `ready.js` waits for it |

Levels: within 7 m stones of 208 triangles with the full skin; to 13 m 56, to 24 m 16 to 24 with one look into the skin; beyond, one sheet a face, painted from the same layout (3 cm a pixel).
A phone starts at the second level.

## How it works

| file | |
|---|---|
| `../walls.js` | `wall()`: faces, bays of about 4 m, levels, slices |
| `kinds.js` | the three kinds: sizes, colours, zones, damage |
| `layout.js` | courses, scattered stones, corners; pure numbers, the same for the same seed, every bay by itself |
| `body.js` | one stone: eight points of outline, depth, edge, bulge as an instance; the vertex shader makes the block, the fragment shader its skin |
| `sheet.js` | bed of mortar, coats of plaster with broken edges, joints and cracks |
| `relief.js` | the four skins (limestone, brick, earth, mortar), made at start-up |
| `far.js` | the sheet from afar, rain streaks, damp foot |
| `tufts.js` | dry grass and weeds |
| `traces.js` | what was read off the photos, and helpers for outlines |
| `demo.js`, `tools/walls-demo.mjs` | the test bench |

## A new wall, step by step

1. **One photo**, 3000 px or more, a known size in it, courses visible over 3 to 4 m. It need not be straight on. Write page, author and licence into SOURCES.md.
2. **Lay it flat.** Mark three course lines, each at 4 to 6 points, and one or two uprights; solve the camera so that each course is level (focal length from the photo's own data) and
   paint the wall plane at 300 px a metre with a metre scale at the edge. Ten minutes; it gives sizes, and later the same camera for the comparison. A round tower: the same on a cylinder.
3. **Read off**: course height and spread, length and spread, joint width and depth, how corners bond, which zones there are and where they end, how the top broke, where water ran.
   Write them into a new kind in `kinds.js` (copy the nearest). For a wall everyone knows, trace it too: boxes round the stones, outlines of the plaster (`traces.js`, option `trace`): about ten minutes for 250 stones.
4. **Colours by numbers**: means of small fields on the photo, 6 to 10 to a palette with weights; then compare mean, blue/green and red/green of photo and frame. The site's tone curve takes about 0.04 from
   every channel and turns dark walls orange: `uSheen` in `body.js` gives it back.
5. **Look**: `node tools/walls-demo.mjs`, `node tools/serve.mjs <port> dist-walls`, `?kind=<name>&trace=1&view=photo`, then `view=near|corner|top|far|long&len=40`.
6. **Blind judge**: photo, new, live, as A and B by turns. First the layout, then edges, last the skin.

What moved the scores: the layout after the photo (accuracy from 2.5 to 7 in the first hour); a skin of its own for each material instead of one crumpled relief on all (+0.5).
What did not: crumbs of mortar as 200 small bodies a square metre, plants, more noise.

## Weak points

- **Stones in mortar** look laid on, not sunk: the mortar should lap over their edges. Next step: a relief sheet for mortar and stone edges together, as `relief/` makes them, over the nearest 3 m only.
- **Plaster** is one coarse grain by low sun; no trowel marks, no writing, straw hardly seen. Cracks have no lifted edges.
- **Brick by rule, seen from 10 m and more**: whiter joints and redder single bricks than on the real tower, so it looks more speckled than the photo; nowhere worse than the live walls, but near them.
- **Brick**: the change from old to new pointing is too sudden; too little pitting and too few broken corners.
- Two thin stones on top of each other come back too often in `rubble`. At corners of `rubble` small dark gaps remain between the last stones.
- Doors, windows and arches are not cut out: end one wall and begin the next beside them, lintels are the scene's own.
- The solid for explore is the wall's smooth face: one walks up to it, not into its hollows. Its top cannot be walked on.
- 2026-12-24: worn by bishapur (its arch ruin and the mosque in the west).

## History
- 24 Dec 2026: first version, three kinds.
