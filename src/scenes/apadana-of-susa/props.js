// Small things of the visited site today: lamp posts and benches at the castle's foot, benches and arrow signs by the paths, the
// town's radio mast on the skyline (refs c010, c080, c087, c159). Their places are judged from the photos, to a few metres.
import { Group, Mesh } from 'three';
import { Geo } from './geo.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/site-props', name: { fa: 'چراغ، نیمکت و تابلوهای محوطه', en: 'Lamp posts, benches and signs' }, kind: 'prop', place: 'apadana-of-susa', made: 'code', size: { w: 260, d: 330, h: 4.2 }, sources: ['SOURCES.md'], budget: { tris: 9000 } };
export const LAMPS = [[-172, 262], [-152, 268], [-132, 273], [-112, 278], [-92, 286], [-78, 300]];
const BENCHES = [[26.6, -33.6, 0.1], [23.6, -33.8, 0.1], [-140, 269.5, 0.25], [-120, 274.5, 0.25], [44, 30, 1.4]], SIGNS = [[3.4, 27, 0.4, 1], [43, 6, -1.2, -1], [-57, 84, 0.2, 1], [40, 118, 1.0, -1], [92, 137, 0.1, 1]];
export function build(env) {
  env = standalone(env, 'today'); const G = new Group(), y = env.ground, m = new Geo(), w = new Geo(), l = new Geo(), solid = []; G.name = 'site-props';
  for (const [x, z] of LAMPS) { const q = y(x, z); m.tint(0.62, 0.64, 0.62); m.lathe(x, z, [[0.13, 0], [0.13, 0.35], [0.06, 0.42], [0.05, 3.6], [0.09, 3.66], [0.09, 3.74]], 10, null, q); l.tint(1, 1, 1); l.lathe(x, z, [[0.08, 3.74], [0.17, 3.85], [0.19, 3.98], [0.13, 4.12], [0.01, 4.17]], 12, null, q); solid.push([x, z, 0.2]); }
  for (const [x, z, a] of BENCHES) { const q = y(x, z), c = Math.cos(a), s = Math.sin(a), p = (u, h, v) => [x + c * u + s * v, q + h, z - s * u + c * v]; m.tint(0.30, 0.36, 0.33); for (const u of [-0.75, 0.75]) { m.rod(p(u, 0, 0.2), p(u, 0.42, 0.2), 0.03, 6); m.rod(p(u, 0, -0.2), p(u, 0.86, -0.3), 0.03, 6); m.rod(p(u, 0.42, 0.22), p(u, 0.42, -0.24), 0.03, 6); } w.tint(0.55, 0.56, 0.44); for (const [h, v] of [[0.45, 0.19], [0.45, 0.06], [0.45, -0.07], [0.60, -0.25], [0.74, -0.28]]) w.rod(p(-0.92, h, v), p(0.92, h, v), 0.045, 6); solid.push([x, z, 0.6]); }
  for (const [x, z, a, d] of SIGNS) { const q = y(x, z), c = Math.cos(a), s = Math.sin(a), p = (u, h, v = 0) => [x + c * u + s * v, q + h, z - s * u + c * v]; m.tint(0.72, 0.70, 0.62); m.rod(p(0, -0.1), p(0, 1.75), 0.03, 6); w.tint(0.42, 0.28, 0.18); const P = [[-0.4, 1.42], [0.3, 1.42], [0.48, 1.56], [0.3, 1.70], [-0.4, 1.70]].map(([u, h]) => p(u * d, h, 0.04)), R = [[0, 1, 3, 4], [1, 2, 3, 3]]; for (const k of R) { const f = k.map((i) => P[i]); w.quad(...f); w.quad(f[3], f[2], f[1], f[0]); } }
  { const x = -470, z = 60, q = y(x, z); for (let k = 0; k < 14; k++) { m.tint(...(k % 2 ? [0.75, 0.74, 0.72] : [0.62, 0.22, 0.16])); const e = (h) => 1.5 - h / 60 * 1.1, a = k * 4, b = a + 4; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { m.rod([x + i * e(a), q + a, z + j * e(a)], [x + i * e(b), q + b, z + j * e(b)], 0.09, 4); m.rod([x + i * e(a), q + a, z + j * e(a)], [x - j * e(b), q + b, z + i * e(b)], 0.06, 3); } } }
  const add = (g, mt, n) => { const o = new Mesh(g.build(), mt); o.castShadow = o.receiveShadow = true; o.userData.noCollide = true; o.name = n; G.add(o); };
  const glass = surf(env.u, { tex: 'plaster', tile: [1, 1], color: 0xf4efe2 }); glass.emissive.set(0xffd9a0); glass.emissiveIntensity = 0; env.night.push((k) => { glass.emissiveIntensity = k * 1.6; });
  add(m, surf(env.u, { tex: 'plaster', tile: [1, 1], rough: 0.6, stain: 0.1 }), 'props-metal'); add(w, surf(env.u, { tex: 'plaster', tile: [0.8, 0.8], side: 2 }), 'props-slats'); add(l, glass, 'lamp-globes'); G.userData.posts = solid; return G;
}
