// The cypresses: dense dark flames, round-based and pointed (Cupressus sempervirens and arizonica, c20, c37), 6-15 m.
import { Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { newBag, drawPlants } from '../trees.js';

export const meta = {
  id: 'dowlatabad-garden/cypress', name: { fa: 'سرو', en: 'Cypress' }, kind: 'tree', place: 'dowlatabad-garden', made: 'code',
  size: { w: 3.4, d: 3.4, h: 12 }, sources: ['refs c20, c37, w01'], budget: { tris: 3500 },
};
const PR = [[0, 0.72], [0.1, 1], [0.3, 0.98], [0.55, 0.78], [0.78, 0.45], [0.92, 0.2], [1, 0.03]], prof = (f) => { for (let i = 1; i < PR.length; i++) if (f <= PR[i][0]) { const [a, b] = [PR[i - 1], PR[i]]; return a[1] + (b[1] - a[1]) * (f - a[0]) / (b[0] - a[0]); } return 0; };
export function grow(B, t, r, sun) {
  const R = (a, b) => a + r() * (b - a), h = t.h, w = h * 0.14 * (t.wk || 1), y0 = h * 0.06, H = h - y0, wind = [0, h, r() * 6.28], q = t.lod || 1, ti = t.tint || [0.25 + R(0, 0.1), 0.27 + R(0, 0.05), 0.13], d = new Vector3();
  B.wood.push({ a: new Vector3(t.x, -0.2, t.z), b: new Vector3(t.x, h * 0.2, t.z), r0: h * 0.014, wind, col: [0.42, 0.36, 0.3] });
  B.cores.push({ shape: 'flame', p: new Vector3(t.x, y0, t.z), s: new Vector3(w * 0.7, H * 0.93, w * 0.7), col: ti.map((x) => x * 0.1), wind });
  const N = Math.round(H * w * 21 * q);
  for (let k = 0; k < N; k++) {
    let f; do f = r(); while (r() > prof(f) + 0.12); const rad = w * prof(f), a = r() * 6.28, e = R(0.8, 1.03); d.set(Math.cos(a), 0.3, Math.sin(a)).normalize();
    const p = new Vector3(t.x + Math.cos(a) * rad * e, y0 + H * f, t.z + Math.sin(a) * rad * e), k2 = (0.45 + 0.6 * Math.max(0, d.dot(sun))) * (0.72 + 0.28 * f) * R(0.7, 1.25) * (0.75 + 0.35 * (e - 0.78) / 0.28);
    B.leaves.push({ p, s: Math.max(0.5, Math.min(1.25, w * 0.62)) * R(0.75, 1.1) * (q < 1 ? 1.3 : 1), a: r() * 6.28, c: ti.map((x) => x * k2), center: new Vector3(t.x, p.y - 0.3, t.z), wind: [...wind, r()], needle: true });
  }
}
export function build(ctx) { const B = newBag(); grow(B, { x: 0, z: 0, h: 12 }, rng(5), new Vector3(0.75, 0.6, 0.25)); return drawPlants(ctx, B); }
