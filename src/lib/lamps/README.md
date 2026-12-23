# Lamps by night

Any number of lamps light the ground, the walls, columns, steps and people round them, softly, from the right side and with a dark behind walls, without
one real light. Until now a scene lit only what its nearest few lights reached, or was lit evenly.

```js
import { makeLamps } from '../lib/lamps.js';
const L = makeLamps(ctx, { lamps: [
    { x: -4, y: 3.5, z: -2, reach: 11, power: 1.5 },                                                    // a post in the garden
    { x: 2, y: 2.7, z: -11.7, reach: 7, power: 0.9, aim: [0, 1], colour: '#ff9a45', flicker: 0.6, post: false } ],   // a lantern on a wall that faces +z
  walls: [[-14, -12.1, 14, -12.1]],      // [x0, z0, x1, z1, height]: light does not go through; columns as two short crossed lines
  body: {} });                            // draws a plain garden post under each lamp (leave it out for your own; `post: false`: none for this lamp)
scene.add(L.group);
L.light(court, facade, people.group);     // everything that stands near a lamp, once it is built
// update(t):                     L.update(t);
// applyColors(col, night, sky):  L.applyColors(col, night, sky);    on from 4° above to 4° below the horizon
```

A lamp: `x, y, z` (the light itself), `reach` (9 m), `power` (1), `colour` (`#ffb469`), `aim`, `flicker` (0..1), `glow` (0: no visible light, 1), `foot`
(height of the ground under its post). Options: `cell` (0.25 m to a point of the light map; at most 1024 points a side), `strength`, `fill` (0.12: light
thrown back from the lit ground), `glow` (0.5 m: size of the halo).

**How**: `map.js` paints all lamps once, from above, into two small pictures: how much light reaches a spot, and from where on average. `light.js` adds to the scene's
own materials (Lambert, Phong, Standard, Physical; their own `onBeforeCompile` runs first) one step that reads them and works out the light for the surface's height,
slope and bumps, with a glint on polished floors. One storey only: for a hall over a hall make two sets. Materials that draw their own light (ShaderMaterial) are left alone.

**Cost**: two texture reads a pixel at night, one comparison by day. Its frame time was lost in the noise of a busy machine (23 Dec 2026): not settled.

**Test bench**: `node tools/lamps-demo.mjs`, `node tools/serve.mjs 8137 dist-lamps` → `http://localhost:8137/?theme=night` (`&lamps=0`, `&cam=x,y,z,lx,ly,lz`).

**Known gaps** (`SCORES.csv`): people, pots and posts throw no shadow from a lamp unless given in `walls`; wall lamps have no fitting; the globe is plain.

- 23 Dec 2026: first version.
