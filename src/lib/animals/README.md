# Pack animals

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

- 23 Dec 2026: first version.
- 23 Dec 2026, round 2: `head` (high, level, low; by chance when left out). Coats are palettes of their own (`dye()` in `equine.js`), chosen per animal in the vertices:
  as a tint over the whole animal the mule's `grey` turned hooves and muzzle blue. New load `blankets`; `sacks` are now bulging striped bags instead of clean white bolsters, the
  pack saddle is worn brown sacking over a striped blanket, bales are darker, every animal's load a little differently faded. Hooves are horn without hair. Looks change in scenes with these loads, calls do not.
  Blind scores (14 pictures, realism / accuracy): 4.4 / 3.6 before, 4.9 / 5.3 after; the closed saddle pad and the horn hooves came after that score.
