# Trees

The trees most scenes need, grown by script, with near and far levels, wind, snow, seasons and lamp light. The way of making them is that of the Nazar
Garden (`src/scenes/bagh-e-nazar/`, docs/METHODS.md): twigs modelled leaf by leaf, drawn once by the graphics card into a texture, set as cards on
branches that really grow to them; within 3.5 m of the eye the modelled twigs themselves.

```js
import { makeTrees } from '../lib/plants.js';
const T = makeTrees(ctx, { date: '2026-10-20', trees: [
  { species: 'cypress', x: -5, z: -12, h: 12 }, { species: 'plane', x: 18, z: -30 }, { species: 'orange', x: 9, z: -8, kind: 2, rot: 1 } ],
  lamps: [{ x: 3, z: -4, r: 7, k: 0.8 }] });          // their light on trunks and leaves by night
scene.add(T.group);
// update(t, dt, camera):          T.update(t, dt, camera);
// applyColors(col, night, sky):   T.applyColors(col, night, sky);   T.sunFrom(vector) if the scene aims its own sun
// explore:                        posts: T.posts
```

| `species` | forms (`kind`) | |
|---|---|---|
| `cypress` سرو | 0, 1 the slim closed column of the gardens, 12.5 and 10.8 m; 2, 3 the old ragged spire, 13 to 14 m | upright plumes to the ground |
| `plane` چنار | 15.5, 13, 17.5 m | flaking cream and olive bark, big arms, lobed leaves |
| `palm` نخل خرما | 8.6, 6.4, 11.2 m | trunk with the stubs of old fronds |
| `orange` نارنج | 4.9, 5.3, 4.5 m, and a thin one | several stems; fruit November to March, green from August, blossom in spring |
| `pomegranate` انار | 3.6, 3.1, 4.1 m | many crooked stems; red fruit September to December |
| `pine` کاج | 14.2, 12.2, 15 m | uneven arms, long needles |
| `broadleaf` توت و اقاقیا | mulberry-like 10.6 m, locust-like 11.6 and 9 m | also for ash and elm at a distance |
| `eucalyptus` اکالیپتوس | 16, 14 m | hanging strands |

Of a tree: `x, z, y` (0), `h` (its height in metres) or `s` (a scale), `w` (wider or slimmer, 1), `rot`, `kind`, `straight: true` (no chance lean). Also
`seed`, `shade` (46: metres round the eye within which trees cast shadows), `glow` (the lamps' colour). `T.setDate('YYYY-MM-DD')` changes the season;
`T.onshade = () => …` is called when other trees cast shadows, for scenes that redraw their shadow map by hand; `T.shadows(x, z, r)` sets that by hand.
More than 40 trees are drawn a little thinner far off, where they hide each other.

**Weather**: read from `scene.userData.weather` (src/lib/weather.js puts it there) with nothing to do in the scene: crowns lean and stir with the wind,
hanging strands swing out with it, snow lies on what looks up and is open to the sky. The group is marked `noSnow`, so the weather does not lay it on twice.

**Cost** (Apple M3 Pro, 2560 × 1600, machine under load 9 to 19, so rough): an avenue of 54 trees 72 draws and 330 000 triangles, 300 trees round the eye
76 draws and 210 000 triangles. GPU time, shown and hidden in turn: 0 to 3 ms from one run to the next, so not settled: to be measured again on a
quiet machine before a scene with hundreds of trees relies on it. Start-up: about 60 ms a species.

**Files**: `trees.js` (makeTrees), one file a species, `forest.js` (levels, instancing, hiding), `foliage/` (twigs, their pictures, cards, near twigs, crowns,
branches, light), `barks.js`, `palm-bark.js`, `stage.js` (what they share), `leaf.js`, `mould.js`. A new species: a twig and a bough in
`foliage/twigs.js` (`VARIANTS`: 20 places, all taken; add a row in `foliage/atlas.js`), a bark, a file like `plane.js`, a line in `trees.js`.

**Test bench**: `node tools/plants-demo.mjs`, `node tools/serve.mjs 8136 dist-plants` → `http://localhost:8136/?view=tree&sp=plane&d=22` (`&kind=`, `&date=`,
`&h=`, `&ly=`), `?view=lineup`, `?view=garden&weather=snow-lying|windy|heavy-rain`, `?view=perf&n=300`, `&theme=night`.

**Known gaps** (`SCORES.csv`): pine tufts not all joined to a twig, leaves of the plane without teeth, orange crowns dark inside, the cypress' sprays too
open from 3 m, no dead skirt or dates on the palm.

- 23 Dec 2026: first version, from the Nazar Garden's forest (which stays as it is). Mended on the way: hanging strands were stiff, far leaves lime-yellow.
  New: plane, pomegranate in leaf, the slim cypress, plane bark, snow, wind from the weather, a season for each species.
