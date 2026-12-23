# Contact shades

The soft dark where things stand on the ground, which the sun's shadow map does not give: along walls, round columns, plinths, steps, pots, in inner corners.
One thin mesh, one draw.

```js
import { Contact } from '../lib/contact.js';
const C = new Contact({ ground: (x, z) => height(x, z) });       // or a level; { strength: 0.88, lift: 0.012, colour }
C.outline(footprint, { h: 6 });                                  // round a building; { inside: true } for a room's floor
C.wall(x0, z0, x1, z1, { h: 5, side: 1 });                       // side 1: left of its way, -1: right, 0: both
C.corner(x0, z0, x1, z1, { h: 5, side: 1 });                     // on the floor and up the wall
C.box(x0, z0, x1, z1, { h: 0.3 }).disc(x, z, r, { h: 3 });       // a plinth, a column
scene.add(C.mesh());
```

`h` is the height of what stands there: how dark a spot is follows from how much of the sky it hides, so a high wall shades far and softly, a step only at
its foot. `reach` (metres) and `k` (0..1) override it. Where the ground is in full sun all day use `k: 0.6`.

Seen in `tools/lamps-demo.mjs` (`?theme=day`, `&shade=0` to compare). Known gaps (`SCORES.csv`): in direct sun a little too strong; nothing for a column's shaft on its plinth
unless you add a `disc` at the plinth's height with its own `Contact`.

- 23 Dec 2026: first version, from `src/scenes/bishapur/city/contact-shade.js`.
