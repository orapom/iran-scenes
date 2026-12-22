// The broad, dark evergreens of Shohada Square (com-shohada-square-of-kazerun-10, -1): a short trunk that forks low and a dense
// round crown wider than high. The species cannot be told from the photos; kin of the town's figs and carobs by its look only.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/broad-tree', name: { fa: 'درخت پهن همیشه‌سبز میدان', en: 'Broad evergreen of the square' }, kind: 'tree', place: 'kazerun-bazaar', made: 'code',
  size: { w: 6.4, d: 6.4, h: 6 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 11500 },
};
export function broad(b, near, r = rng(6)) {
  const bark = { col: [0.11, 0.095, 0.075] }; b.lathe(0, -0.2, 0, [[0.24, 0], [0.17, 0.5], [0.15, 1.5]], near ? 9 : 5, bark);
  const heads = [[0, 3.9, 0, 1.75], [1.35, 3.4, 0.3, 1.5], [-1.2, 3.5, 0.7, 1.55], [0.2, 3.3, -1.4, 1.5], [0.4, 3.2, 1.5, 1.35], [-0.7, 4.5, -0.5, 1.25]];
  for (const [x, y, z] of heads) { b.bar([0, 1.2, 0], [x * 0.5, 2.3, z * 0.5], near ? 0.15 : 0.12, bark); if (near) b.bar([x * 0.5, 2.25, z * 0.5], [x, y, z], 0.09, bark); }
  for (const [x, y, z, R] of heads) b.lathe(x, y - R * 0.62, z, [[0.02, 0.1], [R * 0.4, R * 0.26], [R * 0.54, R * 0.6], [R * 0.4, R * 0.95], [0.02, R * 1.1]], near ? 9 : 6, { col: [0.014, 0.026, 0.009] });   // the dark inside of the crown
  const n = near ? 5200 : 460, s = near ? 0.125 : 0.37;
  for (let i = 0; i < n; i++) {
    const [hx, hy, hz, R] = heads[i % heads.length], a = r() * 6.283, e = Math.acos(2 * r() - 1), k = R * (0.52 + 0.5 * Math.sqrt(r())), x = hx + Math.sin(e) * Math.cos(a) * k, y = hy + Math.cos(e) * k * 0.86, z = hz + Math.sin(e) * Math.sin(a) * k; if (y < 1.75) continue;
    const u = r() * 6.283, v = r() * 1.8 - 0.7, c = (0.42 + 0.62 * (y - 1.7) / 3.8) * (0.72 + r() * 0.5), old = r() < 0.12, U = [Math.cos(u) * s, Math.sin(v) * s * 0.6, Math.sin(u) * s], V = [-Math.sin(u) * s * 0.55, Math.cos(v) * s * 0.5, Math.cos(u) * s * 0.55];
    b.quad([x, y, z], [x + U[0], y + U[1], z + U[2]], [x + U[0] + V[0], y + U[1] + V[1], z + U[2] + V[2]], [x + V[0], y + V[1], z + V[2]], { col: old ? [0.12 * c, 0.13 * c, 0.035 * c] : [0.08 * c, 0.13 * c, 0.04 * c] });
  }
}
export function build(ctx) { const B = new Bufs(), b = B.of('leaf'); broad(b, true); return B.meshes(mats(ctx), new Group()); }
