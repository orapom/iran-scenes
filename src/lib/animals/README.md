# Animals: pack animals, sheep, goats

Sheep and goat (25 Dec 2026) have a chapter of their own [below](#sheep-goat).

A donkey, a mule and a one-humped camel, true to size, standing or walking, with the loads they carried in the bazaars, caravanserais and
villages of Iran. Sculpted by script as distance fields (`sculpt/`), no photo and no ready model. Started from the donkey and camel of
`src/scenes/bishapur/city/` (which stay there).

```js
import { makeAnimals, caravan } from '../lib/animals.js';

const beasts = makeAnimals({ seed: 3, still: ctx.STILL, ground: (x, z) => 0, list: [
  { species: 'donkey', x: 2, z: -4, rot: 0.6, load: 'panniers' },
  { species: 'camel', x: -3, z: -8, rot: -1.2, load: 'bales', coat: 'brown' },
  { species: 'mule', path: [[0, 0], [12, 3], [9, -9]], speed: 1, load: 'sacks' } ] });
const string = caravan({ species: 'camel', n: 6, path: [[-40, -20], [40, -20], [40, -60], [-40, -60]], load: 'bales' });
scene.add(beasts.group);       // the meshes arrive a moment later: ctx.later(beasts.ready, 'animals')
// update(t, dt, camera):      beasts.update(t, dt, camera);
// applyColors(col, night):    beasts.applyColors(col, night);
```

| in `list` | default | |
|---|---|---|
| `species` | `donkey` | `donkey` (1.08 m at the withers), `mule` (1.32 m), `camel` (1.85 m at the shoulder, 2.1 m at the hump) |
| `x, z, y, rot, scale` | ground, 0, 0.95-1.05 | `rot` about y; 0 looks along +z |
| `load` | 7 of 10 loaded, the kinds common for the species mixed | `true` its usual one, `false` or `'none'`, `panniers`, `sacks` (a pair of bulging bags with narrow stripes), `blankets` (a rough heap 0.4 m high, a dark cloth hanging at the haunch), `bales`, `firewood`, `jars`, `saddle` |
| `variant` | in turn | sacks 0-3, blankets 0-2: other colours, stripes and folds |
| `loadOptions` | | for this animal's load alone, over those of the herd: `{ haunch: 'left', heap: 0.7 }` |
| `coat`, `tone` | by chance | donkey `grey brown dark pale`; mule `bay black chestnut grey`; camel `sand brown pale` |
| `head` | by chance | how a standing animal holds its head: `'high'` (as sculpted), `'level'` (neck level: a mule's poll at 1.4 m, eye at 1.3), `'low'` (muzzle at 0.5 to 0.7 m, a camel's 0.9), or a number from 0 (high) to 1 (low). Left out, each takes its own, and looks a little aside. It lifts again as the animal walks off; `head` also as an option for all |
| `path`, `speed`, `loop`, `at` | stands | walks along the points (m/s); `loop: false` goes to the end and starts again |
| `follow`, `gap` | | walks behind another: its number in the list, or any `{ x, z }` that moves (a person of `makePeople`) |

Or without a list: `{ species: { donkey: 3, camel: 1 }, count: 8, area: { center: [0, 0], r: 6 } }`. More options: `lod: { close: 9, near: 28,
cull: 900 }` (metres), `shadow: false`, `loadOptions: { panniers: { fill: ['pomegranates', 'straw'] } }` (`greens straw pomegranates earth`), `sacks: { top: true }` (a rolled blanket on top), `blankets: { haunch: 'right' | 'left' | 'both' | false, heap: 1 }`, and
for all `cloth` (the saddle blanket's colour) and `pad` (the pack saddle's sacking).
Returns `{ group, animals, ready, update, applyColors, stats, dispose }`. They are not solids: put posts round standing ones (0.45 m, camel 0.8 m).

**How it works.** `sculpt/gen.mjs` (the shapes) → `sculpt/convert.mjs` (occlusion baked, packed) → `meshes/<animal>.js` (about 150 KB each, loaded when
first needed). Three levels: 11 000, 3 600 and 700 triangles, and the load. The shader (`hide.js`) walks them without sliding, in each one's own
order of steps (a camel's two legs of one side go almost together), bends the neck along an arc (`neck()`; `headAt()` gives where the muzzle comes to), nods the head, and in standing ones turns the head, the ears and the tail; it draws
the short hair and the eyes. Tack lies on the hide itself (`tack.js`, `wrap`). Rebuild: `node gen.mjs /tmp/a.glb && node convert.mjs /tmp/a.glb`.

**Cost**: 60 animals of three kinds with loads, 4 to 60 m away: 0.2 to 0.3 ms (38 draws; each kind of load and variant is one a level) of GPU time at 2560 × 1600 (least of 60 frames, shown and hidden in turn,
busy machine).

**Test bench**: `node tools/animals-demo.mjs`, `node tools/serve.mjs 8135 dist-animals` →
`http://localhost:8135/?view=close&sp=camel&load=bales&yaw=50` (`&head=1`, `&hold=low`, `&walk=1&step=1.5`, `&coat=`), `?view=court`, `?view=road`, `?view=lineup`, `?view=perf&n=60`.

**Known gaps** (`SCORES.csv`): bodies too smooth (shoulder, haunch and tendons little modelled), the donkey's muzzle pinched, the camel's wool and lips
too plain, jars all alike. The hanging cloth does not swing with the step; the ears are thin seen from the side, the halter stands a little off the head. The loads are the ordinary ones of pack animals; for a named place and time check them there.

## Sheep, goat
```js
const flock = makeAnimals({ seed: 3, ground, species: { sheep: 5, goat: 2 }, count: 20, area: { center: [0, 0], r: 9 } });   // no two alike
makeAnimals({ list: [{ species: 'sheep', form: 'ram', pose: 'lie', coat: 'redneck', x: 2 }, { species: 'goat', pose: 'graze' }, { species: 'sheep', path: [[0, 0], [9, 2]], speed: 0.8 }] });
```
| | forms | coats | height at the withers |
|---|---|---|---|
| `sheep` | `ewe`, `ram` (coiled horns) | `white redneck brown black grey` | 0.71 m without wool |
| `goat` | `doe`, `buck` | `black socks brown grey pied` | 0.70, 0.78 m |

New in `list` (and as options for all): `form`; `pose`: `stand`, `graze` (muzzle on the ground), `lie`; left out, both come by chance. A walker (`path`, `follow`) always stands on its feet. They carry no loads (`load` is ignored).
`life` 0..1 also decides an animal's own marks. Bench: `sp=sheep|goat`, `&form=`, `&pose=`, `&m=<metres>`, `&life=`; `?view=flock&sp=sheep,goat&n=14`; `?view=perf&sp=sheep`.

**How it works.** `sculpt/ruminants.mjs` with `sheep.mjs`, `goat.mjs` (the bodies, standing and lying apart; `sect.mjs`: oval sections along a line) → `convert.mjs` → `meshes/`. At load `coat.js` puts one animal
together as ONE draw: body, coat, `horn.js`, `ear.js`, `eye.js`, `bag.js`. The coat is of two kinds: `shell.js`, the skin again and again a little further out, each strand cut out of all layers (wool, short hair); `locks.js`,
ribbons in one ordered list (the goat's long hair, tufts, beard, tail). `pelt.js` moves and colours it: colours go by place on the body, never by point, so patches have no straight edges and are the same on all levels.
Rebuild: `node sculpt/ruminants.mjs /tmp/a.glb goat && node sculpt/convert.mjs /tmp/a.glb sculpt/ruminants.mjs`.

**Cost.** Triangles near / middle / far: ewe 36 800 / 4 100 / 730, ram 39 900 / 4 300 / 800, doe 37 700 / 4 800 / 800, buck 39 500 / 4 900 / 800. 60 animals 4 to 60 m away: 0.3 to 0.5 ms.
**A flock close by is dear:** 14 sheep within 3 to 9 m 4.8 ms (GPU, 2560 x 1600), 14 sheep and goats 4.0. Keep near ones few, or lower `lod: { close: 4 }`.

**What taught us something.** Bump from screen derivatives, and locks shading each other in the shadow map, both turn hair into rows of beads. Strips show as strips when each has its own brightness and a rounded light; one light for all, strands inside, and
they become a coat. Skin and layers must share one mesh, or the skin looks through as bald patches. Noise read from a 32-cubed block instead of worked out: 8.6 to 5.1 ms, same look.

**Known gaps** (four independent blind judges, 25 Dec 2026, realism / accuracy: sheep 6.2 / 6.9, goat 6.2 / 6.4; its builder's own reviewers were stricter: 5.5 / 6.3 and 5.8 / 6.5). Goat: hair still broad close by, tail a stiff brush,
horns too alike, ears flat plates, neck like a tube when grazing. Sheep: face too smooth, ragged edge of the wool on crown and throat, a few stiff spikes under the belly. Both: lying poses stiff. A cow was made too, but stayed under 6 / 6 and is not in.
The wool changes visibly at 7 m if one looks through a long lens.

- 25 Dec 2026: sheep and goat; `form`, `pose`. Donkey, mule and camel unchanged.
- 23 Dec 2026: first version.
- 23 Dec 2026, round 2: `head` (high, level, low; by chance when left out). Coats are palettes of their own (`dye()` in `equine.js`), chosen per animal in the vertices:
  as a tint over the whole animal the mule's `grey` turned hooves and muzzle blue. New load `blankets`; `sacks` are now bulging striped bags instead of clean white bolsters, the
  pack saddle is worn brown sacking over a striped blanket, bales are darker, every animal's load a little differently faded. Hooves are horn without hair. Looks change in scenes with these loads, calls do not.
  Blind scores (14 pictures, realism / accuracy): 4.4 / 3.6 before, 4.9 / 5.3 after; the closed saddle pad and the horn hooves came after that score.
