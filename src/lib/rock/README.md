# Rock, cliffs and cave walls from near

For places where a visitor stands one to ten metres from rock. Reviews had blamed five scenes for it: "smeared rock without strata", "lathe-turned cones instead of flowstone",
"looks melted", "too clean from near", "boulders alike". The cause was the same each time: noise laid over a hill's shape. Here the large forms (beds, joints, blocks, ledges,
hollows, drip rims) are **read off one photo in metres**, then weathered by rule, in space, so that nothing is drawn out on a steep side. No photo and nothing taken from one is shipped.

```js
import { rockPiece, fringe, stalagmites, column, rockSkin } from '../lib/rock.js';
const wall = rockPiece(ctx, 'cliff', { at: [x, y, z], turn: 0.4 });       // its lower left corner; turn 0 looks to +z
scene.add(wall);
// update(t, dt, camera):   wall.userData.update(t, dt, camera);           // needed: it brings the near level and mixes the two
// explore:                 solids: () => [wall]                            // one bumps into the rock itself
```

| piece | size | read from | blind score, realism / accuracy (live version beside it) |
|---|---|---|---|
| `cliff` bedded limestone of the Zagros, foot of the Tang-e Chogan gorge | 10 x 6 m | one photo, SOURCES.md | 7 / 6.5, from 3 m 6.5 (2 to 2.5 / 1 to 2), three judges |
| `flowstone` dripstone wall with a column, drip rims, a dark hollow, Shapur Cave | 4 x 4 m | one photo | 6 to 7 / 6 to 7, from 2 m about 6 (2.5 to 3.5 / 2 to 2.5), seven judges |
| `fringe()`, `stalagmites()`, `column()` free bodies made at start-up | any | one photo, by look | about 5 / 5 (2 to 3.5): for the middle distance, see Weak points |

The aim was 7 and at least 1.5 above live. The cliff reaches 7 in realism; the dripstone wall is far above live but was given 7 by only one judge of seven. All rounds: SCORES.csv.

## Options of `rockPiece(ctx, name, options)`

| option | |
|---|---|
| `at`, `turn`, `scale`, `mirror` | place, angle about y, size, left and right exchanged |
| `line: (x) => [X, Z, angle]` | the piece follows a bent line in plan (angle 0 looks to +z): a gorge's bend, a cave's round wall |
| `tuck: [left, right, top, foot]`, `reach` (1) | metres by which its edges sink back into the hillside over `reach` metres: this is how pieces join |
| `rim` | metres over which an edge dissolves (for a piece laid on rock of nearly the same surface) |
| `tint`, `wet` (0..1), `fine`, `rough` | colour brought to the scene's rock, gloss, strength of the fine tile, roughness |
| `near` (12) | metres at which the near level comes; it is fetched a little earlier |
| `solid: false`, `phone` | leaves it out of explore's walls; forces the light maps |

**Joining without a seam**: let two pieces overlap by 10 to 20 %, give the later one another `scale` and a small `turn`, sink the touching edges (`tuck: [0, 0.9, 0, 0]` and
`[0.9, 0, 0, 0]`, `reach: 1.3`): they then meet along a crooked line that reads as a joint. `?piece=cliff&pair=2` shows it. The dripstone still shows a straight line where its edge
stands beside a deep hollow: put a `column()` or the hall's own rock there. Two copies side by side are recognised by their largest blocks: use a piece once in a view, or mirror
one, hide its lower metre in the ground (`at` y -0.7) or cover the great block with a bush.

**Into a hillside**: `tuck` on all sides of 0.5 to 1 m and the land's surface about 0.3 m behind the piece's face; take the colour of the land for `tint`.

**Free dripstone**: `fringe(ctx, { line: [[x, y, z], ...], longest: 0.5 })` hangs along a line; for the rims of the piece itself
`PIECES.flowstone.rims.map((line) => fringe(ctx, { line, lip: 0 }))` in a group that stands where the piece stands. `stalagmites(ctx, { at: [[x, y, z, height, radius], ...] })`,
`column(ctx, { at, height, radius })`. All have `userData.update`.

**A scene's own boulders**: `rockSkin(ctx, { tint })` is the fine relief as a material for any mesh in metres. It mends a clean surface, not a wrong shape.

## Cost (Apple M3 Pro)

| | far | near (added) |
|---|---|---|
| `cliff` | 266 KB, 14 000 triangles | 2083 KB, 90 000 triangles, about 33 MB on the graphics card (a phone: a quarter of the pictures) |
| `flowstone` | 199 KB, 9 000 | 1879 KB, 70 000, about 25 MB |
| fine tile, once for all | not fetched | 454 KB, 6 MB |

- GPU time in a real scene at 2560 x 1600, two cliffs, a dripstone wall, stalagmites and a column, shown and hidden in turn (least of 40): 3.6 against 1.8 ms at 3 m, 4.3 against
  3.2 at 12 m, 1.9 against 1.7 at 40 m. The machine was busy (load about 20): read it as 1 to 2 ms near by.
- Walking up from 45 m: the near level is asked for at `near` x 1.6 + 3 m and dissolves in over 0.4 s. Median frame 16.7 ms, the worst single one 27 to 33 ms for the two pieces, 54 ms with the free
  bodies (made on the spot when one comes near) and 49 ms on a bent line.
- Tested by a temporary scene in the real engine: day and night, desktop and phone, explore mode (the wall stops the walker), console clean.

## A new piece, step by step

You need python3 with numpy, torch and Pillow, and `npm i --prefix <dir> meshoptimizer` once. A piece takes half a minute to make; the first good state of the cliff came after a quarter of an hour, both pieces stood after about 35 minutes, the rest went into rounds.

1. **One good photo**, straight on, 3000 px or more for ten metres, sun from the side (for a cave: a flash away from the lens). Write its page, author and licence into SOURCES.md.
2. **Metres.** Find the scale from something known in the picture (a relief whose size is published, a person, a step) and write the function `q(x, y)` that turns a point of the
   photo into metres. No scale in the picture: say so in the script, as `flowstone.py` does.
3. **Trace, in this order**, looking at the photo at full size, into `gen/<name>.py` (copy `cliff.py` or `flowstone.py`):
   depths `D` (40 to 80 points: how far forward does the rock stand here?), blocks `B` (outline, depth, lean, how round the edge, how steep the side), joints `J` (points with width and
   depth: they pinch and fill), loose zones, hollows; for dripstone round bodies along a line `B`, drip rims `RIM`, hollows. This step makes the likeness: a wrong block is not mended by any texture.
4. **Look at the bare relief first** (weathering lines switched off) beside the photo, from the photo's own camera: `?view=photo`. Go on only when the shapes agree.
5. **Unfold**: `Sheet(W, H, TEX, relief, lean, dense=...)` gives steep sides as much room as faces; `lean` pushes what stands out downwards: overhangs. This is what stops stretched texture.
6. **Weather in space, from large to small**, each with `S.grow(d)`, along the rock's own normal: beds that stand out or weather back (`beds`), scales broken off along the dip (`scarps`), broken
   planes (`facets`), pits, cracks, rubble; for dripstone flutes that follow gravity over the surface (`S.flow`), rims across it, crust in patches. Every rule gets a **mask from a traced zone**: relief of
   one size everywhere is what judges call waxy or hammered.
7. **Colour out of the form**: pale where rain washes, grey lichen on old upright faces, ochre in fresh breaks and under ledges, dark streaks by `S.flow`, brown in hollows by `S.shade`. Compare numbers with
   `tools/work/compare-colour.py`; colour clouds that ignore the relief look painted on.
8. **Pack**: `MESHOPT=<dir> nice -n 15 python3 src/lib/rock/gen/<name>.py <work dir> src/lib/rock/data`, then a line in `pieces.js` (the script prints the rims).
9. **Look and be judged**: `node tools/rock-demo.mjs`, `node tools/serve.mjs <port> dist-rock`, `?piece=<name>&view=photo|near|side|right|far` (all switches: head of `demo.js`). A blind judge gets the photo, the
   new and the live frame as k1 and k2. Mend its worst fault first; the largest gains came from shapes and zones, none from more noise.

| file | |
|---|---|
| `../rock.js` | `rockPiece`: loading, levels, sinking edges, bending |
| `material.js` | the look: the piece's maps and the fine tile from three sides; `rockSkin` |
| `dripstone.js` | `fringe`, `stalagmites`, `column` |
| `pieces.js`, `data/` | the list of pieces; made data, never edited by hand |
| `gen/rockgen.py` | the tools for tracing, unfolding, weathering, shade; `cliff.py`, `flowstone.py`, `detail.py` use them; `pack.mjs` writes the levels |
| `demo.js`, `tools/rock-demo.mjs` | the test bench |

## Weak points

- **Stalagmites and free columns** (4.5 to 5.5): soft, one tone, no clusters. One round of new rules brought nothing, so not another one: the next step is a traced piece laid round a body
  (`Sheet(..., frame=...)` puts the sheet on any surface, for example a cylinder), first the great mound in the middle of the hall on the second photo. The last change (wood-like lines taken out) came after the last judge.
- **Dripstone wall**: the folds on the right are too alike and too evenly spaced, orange a little strong, the foot ends round instead of running out into the floor.
- **Cliff**: accuracy 6.5: traced from one photo, so depths are an estimate and nothing is known of its sides. Ten metres only: no way yet to clothe a whole gorge without repeats.
- A piece fits its own rock. Another limestone may take `tint`; granite, sandstone or conglomerate needs its own tracing.
- 2026-12-24: worn by bishapur (its gorge). Frame time wants a second look on a quiet machine.

## History
- 24 Dec 2026: first version (two pieces, free dripstone, `rockSkin`).
