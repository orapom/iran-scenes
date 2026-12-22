// A walled garden of the complete city: the medieval account has the houses standing among gardens. An earth wall, a door,
// fruit trees in rows, beds of green between their paths. What grew there is not recorded for the 3rd century; the trees
// are the fruit trees and cypresses of the warm valleys of Fars.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng } from './plan.js';
export const meta = {
  id: 'bishapur/city-garden', name: { fa: 'باغ دیوارکشیدهٔ شهر (بازسازی)', en: 'Walled garden (reconstruction)' },
  kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 26, d: 26, h: 2.4 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 700 },
};
export function garden(G, p, y, near, out) {
  // (k0: one tone for the whole wall; drawn per channel it gave each its own hue. Three draws, so that what follows stays as it was)
  const R = rng(p.seed), T = rng(p.seed + 9), [u0, v0, u1, v1] = p.r, w = u1 - u0, d = v1 - v0, k0 = [R(), R(), R()][0], col = [0.86, 0.75, 0.6].map((c) => c * (0.92 + k0 * 0.14)), h = 2.4 + R() * 0.3, t = 0.5, far = !near, door = [0, 1, 2, 3].find((i) => p.st[i]) ?? 0;
  G.frame(u0, v0, 0, y);
  const D = (i, L) => (i === door ? [{ at: L * 0.4, w: 1.2, head: 2.1, wood: 1 }] : []);
  G.wall('a', 0, w, 0, t, -1.1, h, { ops: D(1, w), col, ends: 1, far }); G.wall('a', 0, w, d - t, d, -1.1, h, { ops: D(3, w), col, ends: 1, far }); G.wall('b', t, d - t, 0, t, -1.1, h, { ops: D(0, d), col, far }); G.wall('b', t, d - t, w - t, w, -1.1, h, { ops: D(2, d), col, far });
  // beds between the paths
  const nu = Math.max(1, Math.round((w - 2) / 6)), nv = Math.max(1, Math.round((d - 2) / 6)), bu = (w - 2 * t) / nu, bv = (d - 2 * t) / nv; G.flat(t, t, w - t, d - t, 0.02, [0.62, 0.52, 0.38]);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = t + i * bu, b = t + j * bv, g = R(), c = g < 0.6 ? [0.23 + R() * 0.1, 0.34 + R() * 0.1, 0.12] : [0.42, 0.42, 0.2]; G.flat(a + 0.7, b + 0.7, a + bu - 0.7, b + bv - 0.7, 0.07, c);
    if (R() < 0.86) out.trees.push([u0 + a + bu / 2 + (R() - 0.5), y, v0 + b + bv / 2 + (R() - 0.5), 3.4 + R() * 2.4, 1.8 + R() * 1.1, R() < 0.86 ? 0 : 1]);
    if (T() < 0.3) { const H = 6.5 + T() * 4; out.trees.push([u0 + a + 0.5 + T() * 0.5, y, v0 + b + 0.5 + T() * 0.5, H, H, 2]); }   // date palms at the beds' corners
  }
}
export function build(ctx = {}) { const G = new Geo(); garden(G, { r: [-13, -13, 13, 13], st: [0, 1, 0, 0], seed: 4 }, 0, true, { trees: [], lamps: [] }); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'garden')); return r; }
