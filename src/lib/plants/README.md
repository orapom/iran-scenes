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

## Low plants (25 Dec 2026)

Shrubs, tussocks, reeds, a potted plant and a better palm, `low/`: **no pictures and no cards**. A plant is a list of small bodies (a leaf, a piece of twig, a blade, a petal,
a fruit), each with its foot, way, face and size, 32 bytes each, in a table the shader reads. Near by a body is a folded, bent strip of 24 triangles, farther off two triangles.

```js
import { makeShrubs } from '../lib/plants.js';
const L = makeShrubs(ctx, { ground: (x, z) => height(x, z), date: '2026-10-20', plants: [
  { species: 'wild-almond', x: 4, z: -9 }, { species: 'dry-tuft', x: 2, z: -3, s: 0.8 }, { species: 'geranium', x: 0, z: 1, y: 0.45, kind: 1 } ] });
scene.add(L.group);
// update(t, dt, camera): L.update(t, dt, camera);   applyColors(col, night, sky): L.applyColors(col, night, sky);   L.sunFrom(vector) if the scene aims its own sun
// explore: posts: L.posts      L.setDate('YYYY-MM-DD')      L.onshade = () => ... for a shadow map redrawn by hand
```

| `species` | forms (`kind`) and height | the year |
|---|---|---|
| `wild-almond` بادام کوهی (Prunus scoparia) | 2.6, 2.1, 3.3 m | white blossom February to 24 March; narrow leaves April to June; almonds April to August; bare green twigs after |
| `dry-tuft` علف استپی (Stipa, Hyparrhenia) | 0.8, 0.5, 0.9, 0.2 m (the last without stalks) | green March and April, straw from June, few stalks in winter |
| `reed` نی (Phragmites australis) | 2.9, 2.4, 3.1 m, a stand 2 to 2.5 m across | plumes from September; gold in October, straw to March |
| `oleander` خرزهره (Nerium oleander) | 2.3, 1.8, 2.5 m | pink flowers May to October, pods after |
| `geranium` شمعدانی in a clay pot | 0.56, 0.49, 0.64 m with the pot | red heads April to November |
| `date-palm` نخل خرما | 8.5, 6, 10.7 m | dates July to October. Better than `palm` of `makeTrees` in blind scores (6.5/7.5 against 4.75/5.75), the same at 60 m as at 10 |

- **Of a plant**: `x, z`, `y` (else from `ground`), `h` metres or `s` a scale, `rot`, `kind`, `tone` (0.8 to 1.2), `slope: [dy/dx, dy/dz]` (else from `ground`), `sink`, `straight`.
- **Of all**: `shade` (40: metres round the eye within which they go into the shadow map), `cast: false` (never), `feet: false` (no dark at the foot), `lamps` as for trees, `seed`.
- **No levels to jump between**: the bodies stand in an order in which any first part is the whole plant, thinner. How many are drawn falls steadily with distance, the last ones
  shrink away, the others grow to cover the same. A body never outlives the stem it grows on, so nothing hangs in the air. From 60 m to 1.5 m no step stands out (at most 1.08 times its neighbours).
- **Own shade** without a shadow map: every body knows how much sun from above and from six sides, and how much sky, comes to it through the plant. Beyond `shade` its shadow lies beside it as a soft
  patch. The feet follow the slope of the ground, the plant stays upright.
- **Weather** as the trees: wind (all bodies of a plant move as one field, so twigs and leaves stay joined), snow, lamps, night.
- **Growing** takes 5 to 100 ms a form on a quiet machine (up to 600 ms seen under load); name the `kind`s you use, or run through `growing(plants, date)` in a scene that builds in steps.

**Cost** (Apple M3 Pro, 2560 x 1600, least of 40, shown and hidden by turns, other programs running: load 13 to 35): 2,000 plants (half almonds) +1.3 to 1.4 ms, phone size +0.4 ms;
8,000 plants +2.3 ms; one palm at 10 m +0.4 ms; an almond 1.5 m before the eye, filling the picture, +2.6 to 3.0 ms. Medians under load were up to three times that: measure again on a quiet
machine. 9 to 10 draws, 0.1 to 0.4 million triangles for 2,000 plants. The table takes 0.03 to 1.1 MB a form.

**Blind scores** (last round, two judges, realism/accuracy, against what is live now): almond 6.5/7.25 (2.75/3.75), tussock 7/7.5 (1.5/1.5), reed 6.5/7 (2.5/2.25), oleander 6.5/7.25 (2.5/2),
geranium 6.5/7.5 (3/3.5, the shrine's palm tub), palm 6.5/7.5 (4.75/5.75). The aim was 7 in realism: only the tussock has it.

**Known gaps**: petals plain and a little purple in the shade; oleander open at the foot, fewer flowers than a bush in full bloom; reed heads too thin; the stubs on the palm's trunk like flakes, its crown
olive from below and bluish from afar; almond twigs flat and even from half a metre; the tussock's stalks too neatly fanned. Not yet tried inside a scene.

**A new kind**: a file like `low/oleander.js` (types with colours and shapes, `season`, `look`, `grow`), a line in `low/shrubs.js`. Files: `body.js` (the list, the shade in it), `glsl.js` (the shader), `bed.js`
(tables, meshes, shadows, feet), `pot.js`, `part.js`. Bench: `node tools/shrubs-demo.mjs`, `node tools/serve.mjs 8137 dist-shrubs` → `?sp=reed&d=5&date=2026-10-05`, `?view=slope|mix|field&n=2000`, `&night=1`, `&snow=0.8`, `&live=1`.

## The trees' bench and gaps

**Test bench**: `node tools/plants-demo.mjs`, `node tools/serve.mjs 8136 dist-plants` → `http://localhost:8136/?view=tree&sp=plane&d=22` (`&kind=`, `&date=`,
`&h=`, `&ly=`), `?view=lineup`, `?view=garden&weather=snow-lying|windy|heavy-rain`, `?view=perf&n=300`, `&theme=night`.

**Known gaps** (`SCORES.csv`): pine tufts not all joined to a twig, leaves of the plane without teeth, orange crowns dark inside, the cypress' sprays too
open from 3 m, no dead skirt or dates on the palm.

- 23 Dec 2026: first version, from the Nazar Garden's forest (which stays as it is). Mended on the way: hanging strands were stiff, far leaves lime-yellow.
  New: plane, pomegranate in leaf, the slim cypress, plane bark, snow, wind from the weather, a season for each species.
- 25 Dec 2026: low plants (`makeShrubs`): six kinds made body by body, without cards. The trees are untouched.
