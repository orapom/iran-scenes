// A public well in the square: a ring of dressed stone, two posts with a cross-beam and a wooden roller, the rope and its leather bucket,
// a stone trough for the animals. ASSUMED: no well of the square has been published; the city stood on the river's gravel, with
// water a few metres down.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { jars } from './vessels.js';
import { rng } from './plan.js';
export const meta = {
  id: 'bishapur/city-well', name: { fa: 'چاه آب میدان (بازسازی)', en: 'Well in the square (reconstruction)' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 1.9, d: 3.6, h: 2.35 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 1500 },
};
const STONE = [0.93, 0.86, 0.75], WOOD = [0.27, 0.2, 0.14], ROPE = [0.5, 0.42, 0.3];
export function well(G, u, v, phi, y) {
  const R = rng(12); G.frame(u, v, phi, y);
  G.lathe(0, 0, 0, [[1.32, -0.3], [1.3, 0.1], [0.001, 0.11]], STONE.map((c) => c * 0.8), 26);              // the paved apron, worn and damp
  for (let k = 0; k < 9; k++) {   // nine curved blocks, a little uneven
    const a = k / 9 * 6.2832 + 0.012, b = (k + 1) / 9 * 6.2832 - 0.012, h = 0.66 + R() * 0.035, tone = 0.86 + R() * 0.16, c = STONE.map((q) => q * tone), P = (r, t, e) => [r * Math.cos(t), e, r * Math.sin(t)], m = (a + b) / 2, n = [Math.cos(m), 0, Math.sin(m)];
    for (const [p, q] of [[a, m], [m, b]]) { G.quad(P(0.78, p, 0.1), P(0.78, q, 0.1), P(0.76, q, h - 0.05), P(0.76, p, h - 0.05), n, c); G.quad(P(0.76, p, h - 0.05), P(0.76, q, h - 0.05), P(0.7, q, h), P(0.7, p, h), [n[0], 1, n[2]], c); G.quad(P(0.7, p, h), P(0.7, q, h), P(0.5, q, h - 0.01), P(0.5, p, h - 0.01), [0, 1, 0], c.map((v) => v * 1.04)); G.quad(P(0.5, p, h - 0.01), P(0.5, q, h - 0.01), P(0.5, q, -1.2), P(0.5, p, -1.2), [-n[0], 0, -n[2]], c.map((v) => v * 0.45)); }
  }
  G.lathe(0, 0, -1.1, [[0.5, 0], [0.001, 0]], [0.03, 0.035, 0.04], 16);
  for (const s of [-1, 1]) { G.lathe(0, s * 0.95, 0, [[0.075, 0], [0.06, 1.4], [0.062, 2.2]], WOOD, 8); G.box(-0.05, 1.98, s * 0.95 - 0.09, 0.05, 2.32, s * 0.95 - 0.055, WOOD); }
  G.box(-0.055, 2.2, -1.12, 0.055, 2.31, 1.12, WOOD, 'b');
  const cyl = (y0, r, z0, z1, c, n = 12) => { for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832, P = (t, z) => [r * Math.cos(t), y0 + r * Math.sin(t), z]; G.quad(P(a, z0), P(b, z0), P(b, z1), P(a, z1), [Math.cos((a + b) / 2), Math.sin((a + b) / 2), 0], c); } };
  cyl(1.78, 0.05, -0.92, 0.92, WOOD); cyl(1.78, 0.115, -0.16, 0.16, WOOD.map((c) => c * 1.25)); cyl(1.78, 0.13, -0.1, 0.08, ROPE);
  G.box(0.118, 0.98, -0.012, 0.142, 1.79, 0.012, ROPE); G.lathe(0.13, 0, 0.66, [[0.09, 0], [0.13, 0.12], [0.14, 0.27], [0.145, 0.29]], [0.23, 0.14, 0.085], 12); G.lathe(0.13, 0, 0.66, [[0.13, 0.25], [0.001, 0.25]], [0.08, 0.1, 0.11], 12);
  // the trough, one long hollowed block
  const T = STONE.map((c) => c * 0.88); G.box(-0.3, -0.2, 1.75, 0.3, 0.46, 1.86, T); G.box(-0.3, -0.2, 3.24, 0.3, 0.46, 3.35, T); G.box(-0.3, -0.2, 1.86, -0.2, 0.46, 3.24, T); G.box(0.2, -0.2, 1.86, 0.3, 0.46, 3.24, T); G.flat(-0.2, 1.86, 0.2, 3.24, 0.36, [0.13, 0.17, 0.17]);
  jars(G, -1.05, -0.75, 3, R);
}
export function build(ctx = {}) { const G = new Geo(); well(G, 0, -0.8, 0, 0); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 'well')); return r; }
