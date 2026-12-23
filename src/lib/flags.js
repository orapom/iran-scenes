// Flags, banners and hanging cloth for every scene (README: flags/README.md). A design (what is on the cloth) hung in one of several ways, moving in
// the scene's own wind and weather.
//
//   import { flagpole } from '../lib/flags.js';
//   const f = flagpole(ctx, { design: 'iran', w: 2.1, at: [[0, 0, 0], [4, 0, 0]], pole: { h: 9 } });
//   scene.add(f);                                   // and every frame: f.userData.update(t, dt, camera)
import { Group } from 'three';
import { Cloth } from './cloth.js';
import { designOf, DESIGNS } from './flags/designs.js';
import { poles } from './flags/pole.js';

// flags on poles. at: the poles' feet; w: the cloth's breadth along the wind (h from the design unless given); pole: see flags/pole.js, false for none
// (then `at` is the hoist's upper end); gap: from the pole's top to the flag; look and cloth: over the design's own
export function flagpole(ctx, { design = 'iran', w = 1.75, h, at = [[0, 0, 0]], pole = {}, gap = 0.12, look = {}, cloth = {}, near, still, wind, calm } = {}) {
  const D = designOf(design, w, h), H = h || w / D.ratio, G = new Group(); G.name = 'flagpole'; const P = pole && { h: 6, hoist: H, ...pole }, ph = P ? P.h - gap : 0, r = P ? (P.top || (P.kind === 'lattice' ? 0.02 : (P.r || Math.max(0.022, P.h * 0.0075)) * 0.6)) : 0.02;
  const c = new Cloth(ctx, { hang: 'pole', w, h: H, pole: r, near, still, wind, calm, name: 'flag', ...D.cloth, ...cloth, look: { ...D.look, ...look }, items: at.map(([x, y, z]) => ({ at: [x, y + ph - H / 2, z] })) });
  if (P) G.add(poles(ctx, { ...P, at })); G.add(c.object); G.userData.cloth = c; G.userData.materials = c.mats; G.userData.update = (t, dt, cam) => c.update(t, dt, cam); delete c.object.userData.update; return G;
}
export { Cloth, DESIGNS, designOf };
export { banner } from './flags/banner.js';       // hung from a bar, stretched between posts, over the front of an iwan
export { bunting } from './flags/bunting.js';     // strings of small flags
export { drape } from './flags/drape.js';         // over a grave, a zarih, a rail
export { domeFlag } from './flags/dome.js';       // beside a dome's finial
export { handFlag, standard } from './flags/carried.js';   // carried by people
