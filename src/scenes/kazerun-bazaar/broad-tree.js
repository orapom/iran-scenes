// The broad, dark evergreens of Shohada Square (com-shohada-square-of-kazerun-10, -1): a short trunk that forks low and a dense
// round crown wider than high. The species cannot be told from the photos; kin of the town's figs and carobs by its look only.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'kazerun-bazaar/broad-tree', name: { fa: 'درخت پهن همیشه‌سبز میدان', en: 'Broad evergreen of the square' }, kind: 'tree', place: 'kazerun-bazaar', made: 'code',
  size: { w: 6.4, d: 6.4, h: 6 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 7800 },
};
const HEADS = [[0, 3.9, 0, 1.75], [1.35, 3.4, 0.3, 1.5], [-1.2, 3.5, 0.7, 1.55], [0.2, 3.3, -1.4, 1.5], [0.4, 3.2, 1.5, 1.35], [-0.7, 4.5, -0.5, 1.25], [1.1, 4.5, -0.9, 0.95]];
export function broadWood(b, near) {   // trunk, forks, and the shade inside the crown
  const bark = { col: [0.11, 0.095, 0.075] }; b.lathe(0, -0.2, 0, [[0.24, 0], [0.17, 0.5], [0.15, 1.5]], near ? 9 : 5, bark);
  for (const [x, y, z, R0] of HEADS) { const R = R0 * (near ? 0.24 : 0.9); b.bar([0, 1.2, 0], [x * 0.5, 2.3, z * 0.5], near ? 0.15 : 0.12, bark); if (near) b.bar([x * 0.5, 2.25, z * 0.5], [x, y, z], 0.09, bark); b.lathe(x, y - R * 0.38, z, [[0.02, 0], [R * 0.24, R * 0.14], [R * 0.32, R * 0.38], [R * 0.22, R * 0.62], [0.02, R * 0.7]], near ? 8 : 6, { col: [0.016, 0.03, 0.01] }); }
}
export function broad(b, near, r = rng(6)) {   // twigs of leaves, most of them in the outer shell of each head
  const n = near ? 3600 : 340, s0 = near ? 0.26 : 0.84;
  for (let i = 0; i < n; i++) {
    const [hx, hy, hz, R] = HEADS[i % HEADS.length], a = r() * 6.283, e = Math.acos(2 * r() - 1), k = R * (0.4 + 0.66 * Math.sqrt(r())), N = [Math.sin(e) * Math.cos(a), Math.cos(e), Math.sin(e) * Math.sin(a)], c = [hx + N[0] * k, hy + N[1] * k * 0.86, hz + N[2] * k]; if (c[1] < 1.75) continue;
    // the twig points out and up, its face turned at random about it
    const D = [N[0] + (r() - 0.5) * 1.1, N[1] * 0.7 + 0.35 + (r() - 0.5) * 0.7, N[2] + (r() - 0.5) * 1.1], l = Math.hypot(...D), s = s0 * (0.8 + r() * 0.5), V = D.map((v) => v / l * s), q = r() * 6.283, A = [Math.cos(q), (r() - 0.5) * 0.8, Math.sin(q)], C = [A[1] * V[2] - A[2] * V[1], A[2] * V[0] - A[0] * V[2], A[0] * V[1] - A[1] * V[0]], m = Math.hypot(...C) || 1, U = C.map((v) => v / m * s * 0.5);
    const g = (0.45 + 0.65 * (c[1] - 1.7) / 3.8) * (0.7 + r() * 0.55) * (0.6 + 0.4 * (k / R)), old = r() < 0.1, P = (u, v) => c.map((w, t) => w + U[t] * u + V[t] * (v - 0.4));
    b.quad(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), { uv: [[0, 0], [1, 0], [1, 1], [0, 1]], col: old ? [0.16 * g, 0.17 * g, 0.045 * g] : [0.1 * g, 0.165 * g, 0.05 * g] });
  }
}
export function build(ctx) { const B = new Bufs(); broadWood(B.of('leaf'), true); broad(B.of('spray'), true); return B.meshes(mats(ctx), new Group()); }
