// The wash house at the south-east end (commons-04): a small block of yellow brick that comes forward to the path. In its western side a recess three
// steps up, lined with veined stone: a trough under a row of taps, a green tank hanging over it with its pipe; beside it the pier clad in pale stone,
// and round the corner the brick with its small stepped openings. A deep flat roof edge stands out beyond the walls.
import { Group } from 'three';
import { shared } from '../context.js';
import { Mould } from '../geom.js';
import { BLOCKS } from '../layout.js';
import { stuff } from './materials.js';

export const meta = {
  id: 'bagh-e-nazar/wash-house', name: { fa: 'آبخوری و دستشویی باغ', en: 'Wash house' }, kind: 'building', place: 'bagh-e-nazar', made: 'code',
  size: { w: 5.9, d: 8.9, h: 4.4 }, sources: ['places/bagh-e-nazar/NOTES.md#service-building'], budget: { tris: 6000 },
};
export function build(ctx) {
  const S = shared(ctx), M = stuff(S), G = new Group(), { x0, x1, z0, z1, h } = BLOCKS.wash, B = new Mould(), C = new Mould(), T = new Mould(), Y = new Mould(), yel = '#ffe0a8', st = '#dccbab', f = 0.53, a = -75.7, b = -74.56, deep = 1.5, top = 3.68;
  // west side: brick up to the recess, the pier after it
  B.quad([x0, -0.3, z0], [x0, -0.3, a], [x0, h, a], [x0, h, z0], yel); C.quad([x0, -0.3, b], [x0, -0.3, z1], [x0, h, z1], [x0, h, b], st);
  // the recess: sides, back, floor, soffit
  const dk = '#b8a07a'; C.quad([x0, f, a], [x0 + deep, f, a], [x0 + deep, top, a], [x0, top, a], dk).quad([x0 + deep, f, b], [x0, f, b], [x0, top, b], [x0 + deep, top, b], dk).quad([x0 + deep, f, a], [x0 + deep, f, b], [x0 + deep, top, b], [x0 + deep, top, a], dk).quad([x0, top, a], [x0 + deep, top, a], [x0 + deep, top, b], [x0, top, b], '#cdc9d8'); Y.box(x0, x0 + deep, f - 0.1, f, a, b, '#8d8474');
  for (let i = 0; i < 3; i++) Y.box(x0 - 0.3 * (3 - i) + 0.3, x0 + 0.02, -0.2, f * (i + 1) / 3, a - 0.02, b + 0.02, '#a79c86').box(x0 - 0.3 * (3 - i) + 0.27, x0 + 0.02, f * (i + 1) / 3 - 0.035, f * (i + 1) / 3, a - 0.03, b + 0.03, '#bdb39c', { bottom: true });
  // trough, splash band, taps
  const xb = x0 + deep; T.box(xb - 0.42, xb, f + 0.82, f + 0.88, a, b, '#54402f', { bottom: true }).box(xb - 0.42, xb - 0.36, f + 0.86, f + 1.14, a, b, '#5d4634').box(xb - 0.02, xb, f + 1.12, f + 1.45, a, b, '#76553c').box(xb - 0.4, xb - 0.38, f, f + 0.84, a, b, '#4b382a');
  for (let i = 0; i < 3; i++) { const z = a + 0.22 + i * 0.35; T.tube([[xb - 0.02, f + 1.3, z, 0.013], [xb - 0.13, f + 1.3, z, 0.013], [xb - 0.15, f + 1.24, z, 0.011]], 6, '#c9ccca').box(xb - 0.1, xb - 0.05, f + 1.325, f + 1.34, z - 0.035, z + 0.035, '#c9ccca', { bottom: true }).tube([[xb - 0.075, f + 1.3, z, 0.008], [xb - 0.075, f + 1.34, z, 0.008]], 5, '#c9ccca'); }
  T.lathe(xb - 0.3, -75.0, [[0.001, 2.52], [0.1, 2.54], [0.15, 2.6], [0.155, 2.86], [0.12, 2.93], [0.001, 2.95]], '#4f6b4c', 16).tube([[xb - 0.3, 2.53, -75, 0.02], [xb - 0.3, 2.44, -75, 0.02], [xb - 0.24, 2.42, -75, 0.014], [xb - 0.05, 2.4, -75, 0.012], [xb - 0.05, f + 1.45, -75, 0.012]], 6, '#d0cbb9');
  // the yellow steel frame of the recess
  for (const z of [a + 0.03, b - 0.03]) T.box(x0 - 0.02, x0 + 0.05, f, 2.86, z - 0.03, z + 0.03, '#d8b23e'); T.box(x0 - 0.02, x0 + 0.05, 2.8, 2.86, a, b, '#d8b23e', { bottom: true });
  // the path side: pale stone at both corners, brick between with its niches, wide above and narrow below
  const N = [[x0 + 0.42, x0 + 1.5, 3.02, 3.52], [x0 + 0.42, x0 + 1.24, 2.5, 2.96], [x0 + 0.42, x0 + 1.0, 1.95, 2.44], [x1 - 1.45, x1 - 0.5, 2.7, 3.3], [x1 - 1.1, x1 - 0.5, 2.05, 2.64]], X = [...new Set([x0 + 0.34, x1 - 0.34, ...N.flatMap((q) => [q[0], q[1]])])].sort((p, q) => p - q), H = [...new Set([-0.3, h, ...N.flatMap((q) => [q[2], q[3]])])].sort((p, q) => p - q);
  C.quad([x0, -0.3, z1], [x0 + 0.34, -0.3, z1], [x0 + 0.34, h, z1], [x0, h, z1], st).quad([x1 - 0.34, -0.3, z1], [x1, -0.3, z1], [x1, h, z1], [x1 - 0.34, h, z1], st);
  for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < H.length; j++) { const u = (X[i] + X[i + 1]) / 2, v = (H[j] + H[j + 1]) / 2; if (!N.some((q) => u > q[0] && u < q[1] && v > q[2] && v < q[3])) B.quad([X[i], H[j], z1], [X[i + 1], H[j], z1], [X[i + 1], H[j + 1], z1], [X[i], H[j + 1], z1], yel); }
  for (const [p, q, y, t] of N) { const d = z1 - 0.3; C.quad([p, y, d], [q, y, d], [q, t, d], [p, t, d], '#c6b28c').quad([p, y, z1], [p, y, d], [p, t, d], [p, t, z1], '#d3bf98').quad([q, y, d], [q, y, z1], [q, t, z1], [q, t, d], '#d3bf98').quad([p, t, z1], [p, t, d], [q, t, d], [q, t, z1], '#b7a37e').quad([p, y, d], [p, y, z1], [q, y, z1], [q, y, d], '#d3bf98'); }
  B.quad([x1, -0.3, z1], [x1, -0.3, z0], [x1, h, z0], [x1, h, z1], yel).quad([x1, -0.3, z0], [x0, -0.3, z0], [x0, h, z0], [x1, h, z0], yel);
  for (const z of [-76.6, -78.8, -81]) T.box(x1 + 0.001, x1 + 0.05, 2.7, 3.2, z - 0.4, z + 0.4, '#4a5557').box(x1, x1 + 0.09, 2.62, 2.7, z - 0.46, z + 0.46, '#c9c2b0', { bottom: true });
  // the roof's edge: a pale lip, brick above it
  B.box(x0 - 0.35, x1 + 1.25, h + 0.08, h + 0.62, z0 - 0.2, z1 + 0.22, yel, { top: false }); C.box(x0 - 0.42, x1 + 1.32, h - 0.02, h + 0.09, z0 - 0.27, z1 + 0.29, '#e0cc98').quad([x0 - 0.42, h - 0.02, z0 - 0.27], [x1 + 1.32, h - 0.02, z0 - 0.27], [x1 + 1.32, h - 0.02, z1 + 0.29], [x0 - 0.42, h - 0.02, z1 + 0.29], '#cdc9d8').box(x0 - 0.39, x1 + 1.29, h + 0.62, h + 0.68, z0 - 0.24, z1 + 0.26, '#d5c39a', { bottom: true });
  const bm = B.mesh(M.brick, { name: 'brick' }), cm = C.mesh(M.stone, { name: 'stone' }), tm = T.mesh(M.trim, { name: 'taps' }), ym = Y.mesh(M.trim, { name: 'steps' }); G.add(bm, cm, tm, ym); S.lamps.push({ x: x0 - 1.6, z: -74.4, r: 6, k: 0.6 });
  G.userData.floors = [ym]; G.userData.solids = [bm, cm, tm]; return G;
}
