// The clipped hedges either side of the long pool, a metre high, square in section, yellow-green on their sunlit top
// (c07, w07): a dark body with leaves over its faces.
import { Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { newBag, drawPlants } from '../trees.js';

export const meta = {
  id: 'dowlatabad-garden/hedge', name: { fa: 'پرچین شمشاد', en: 'Clipped hedge' }, kind: 'plant', place: 'dowlatabad-garden', made: 'code',
  size: { w: 1, d: 8, h: 1 }, sources: ['refs c07, w07'], budget: { tris: 1500 },
};
// t: { x, z0, z1, w, h, n: clumps a metre }
export function grow(B, t, r, sun) {
  const R = (a, b) => a + r() * (b - a), wind = [0, 40, r() * 6.28], ti = [0.24, 0.3, 0.06], { x, w, h } = t;
  for (let z = t.z0; z < t.z1 - 0.1; z += 8) {
    const z1 = Math.min(t.z1, z + 8); B.cores.push({ shape: 'box', p: new Vector3(x, 0, (z + z1) / 2), s: new Vector3(w * 0.86, h * 0.9, z1 - z), col: [0.025, 0.035, 0.01], wind });
    for (let k = 0, N = Math.round((z1 - z) * (t.n || 30)); k < N; k++) { const f = r(), zz = R(z, z1); let p, up; if (f < 0.45) { p = new Vector3(x + R(-0.5, 0.5) * w, h * R(0.92, 1), zz); up = 1.15; } else { p = new Vector3(x + (f < 0.72 ? -1 : 1) * w * R(0.42, 0.5), h * Math.sqrt(R(0.02, 0.9)), zz); up = 0.45 + 0.4 * p.y / h; } B.leaves.push({ p, s: R(0.32, 0.5), a: r() * 6.28, c: ti.map((q) => q * up * R(0.75, 1.25)), center: new Vector3(x, p.y - (up > 1 ? 0.5 : 0.05), zz), wind: [...wind, r()] }); }
  }
}
export function build(ctx) { const B = newBag(); grow(B, { x: 0, z0: -4, z1: 4, w: 1, h: 1 }, rng(5), new Vector3(0.75, 0.6, 0.25)); return drawPlants(ctx, B); }
