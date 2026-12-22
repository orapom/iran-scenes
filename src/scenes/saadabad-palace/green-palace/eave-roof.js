// The Green Palace's roof (green-palace-007, 012, 086, 122, 142, 162, 184): the broad black boarded eave on every side, a little higher over the two bays, its edge of scalloped tiles; over it a skirt of
// green sheet, a tall flaring band of the same sheet standing back from the edge, and behind that low hips with standing seams meeting in a short ridge, two metal stacks and the rain spouts at the corners.
import { whole } from '../slices.js';
import { Soup } from '../white-palace/geo.js';
import { materials } from './stone.js';
import { placed, HX, HL, XB, XG, ZE, ZB, ZG, ZGB, ZS, TOP, EAVE } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-roof', name: { fa: 'لبه و بام سبز کاخ سبز', en: 'Green Palace: eave and roof' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 33.6, d: 26.2, h: 6.0 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace (007, 012, 086, 122, 142, 162, 184)'], budget: { tris: 26000 },
};
const SLOPE = 0.5;   // from the far end of the garden the ridge stands ~4.6 m over the band (086)
// a hipped roof over a rectangle, uv.x along each eave (the seams run up the slope)
function hip(S, x0, x1, z0, z1, y) { const w = x1 - x0, d = z1 - z0, h = Math.min(w, d) / 2, Y = y + h * SLOPE, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = w > d ? [[x0 + h, cz], [x1 - h, cz]] : [[cx, z0 + h], [cx, z1 - h]], A = [a[0][0], Y, a[0][1]], B = [a[1][0], Y, a[1][1]], C = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], u = (p, k) => [p[k ? 2 : 0], p[1] / SLOPE];
  const T = (p, q, r, k) => S.tri(p, q, r, u(p, k), u(q, k), u(r, k)); if (w > d) { T(C[3], C[2], B, 0); T(C[3], B, A, 0); T(C[1], C[0], A, 0); T(C[1], A, B, 0); T(C[0], C[3], A, 1); T(C[2], C[1], B, 1); } else { T(C[0], C[3], B, 1); T(C[0], B, A, 1); T(C[2], C[1], A, 1); T(C[2], A, B, 1); T(C[1], C[0], A, 0); T(C[3], C[2], B, 0); } return Y; }
export function* steps() {
  const M = materials(), g = placed('green-palace-roof'), e = new Soup(), r = new Soup(), t = new Soup(), O = EAVE.out;
  const body = [[XG - 0.4, ZG], [HL, ZG], [HL, ZS], [HX, ZS], [HX, ZE], [-HX, ZE], [-HX, ZS], [-HL, ZS], [-HL, ZG], [-XG + 0.4, ZG]], bayE = [[XB, ZE - 3.2], [XB, ZB], [-XB, ZB], [-XB, ZE - 3.2]], bayG = [[-XG, ZG + 3.4], [-XG, ZGB], [XG, ZGB], [XG, ZG + 3.4]];
  for (const [P, y, hi] of [[body, EAVE.y, 0], [bayE, EAVE.bay, 1], [bayG, EAVE.bay, 1]]) { yield;
    e.ao = 0.62; yield; e.sweep(P, [[-0.02, y - 0.02], [0.14, y - 0.02], [0.14, y + 0.05], [O - 0.08, y + 0.10]], false); e.ao = 0.9; yield; e.sweep(P, [[O - 0.08, y + 0.10], [O - 0.08, y + 0.02], [O, y + 0.02], [O, y + 0.16], [O + 0.05, y + 0.2], [O + 0.05, y + 0.36], [O + 0.1, y + 0.42], [O + 0.1, y + 0.47]], false, true);
    yield; r.sweep(P, [[O + 0.12, y + 0.47], [-1.02, y + 1.22]], false); r.ao = 0.8; yield; r.sweep(P, [[-1.02, y + 1.22], [-1.16, y + 1.45], [-1.2, y + 1.8], [-1.1, y + 2.2], [-0.82, y + 2.52], [-0.80, y + 2.60]], false); r.ao = 1; yield; r.sweep(P, [[-0.80, y + 2.60], [-0.95, y + 2.62], [-1.7, y + 2.66]], false); yield; void hi;
    // the scalloped tile rim
    for (let i = 0; i < P.length - 1; i++) { yield; const [a, b] = [P[i], P[i + 1]], L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L0, uz = (b[1] - a[1]) / L0, nx = uz, nz = -ux, turn = (p, q, s) => { if (!p || !q) return 0; const c = (q[0] - p[0]) * uz - (q[1] - p[1]) * ux; return Math.abs(c) < 1e-6 ? 0 : Math.sign(c) * s * (O + 0.1); }, s0 = i ? -Math.sign((P[i][0] - P[i - 1][0]) * uz - (P[i][1] - P[i - 1][1]) * ux) * (O + 0.1) * -1 : 0, s1 = i < P.length - 2 ? Math.sign(ux * (P[i + 2][1] - b[1]) - uz * (P[i + 2][0] - b[0])) * -(O + 0.1) * -1 : 0; yield; void turn; const S0 = -s0, L = L0 + s1, n = Math.max(1, Math.round((L - S0) / 0.21)), q = (L - S0) / n; for (let k = 0; k < n; k++) { yield; const c = S0 + (k + 0.5) * q, p = (u, v, d) => [a[0] + ux * (c + u) + nx * (O + 0.13 + d), y + 0.46 + v, a[1] + uz * (c + u) + nz * (O + 0.13 + d)]; const m = 5, w = q * 0.36; for (let j = 0; j < m; j++) { yield; const A = (j / m) * 3.1416, B = ((j + 1) / m) * 3.1416, U = (T) => [Math.cos(T) * w, Math.sin(T) * 0.085]; const [x0, v0] = U(A), [x1, v1] = U(B); yield; t.tri(p(0, -0.02, 0), p(x1, v1, 0), p(x0, v0, 0), [0, 0], [x1, v1], [x0, v0], [nx, 0, nz]); yield; t.quad(p(x1, v1, 0), p(x0, v0, 0), p(x0, v0 + 0.09, -0.32), p(x1, v1 + 0.09, -0.32)); } } }
  }
  const y = EAVE.y + 2.64, I = 1.6; yield; hip(r, -HX + I, HX - I, ZG + I, ZE - I, y); yield; hip(r, -XB + I, XB - I, -3, ZB - I, EAVE.bay + 2.64); yield; hip(r, -XG + I, XG - I, ZGB + I, 2, EAVE.bay + 2.64);
  // stacks and spouts
  yield; t.box(-0.62, y + 3.9, -3.6, 0.62, y + 5.4, -2.5, 'y'); yield; e.box(-0.7, y + 5.4, -3.7, 0.7, y + 5.52, -2.4); yield; e.box(-0.5, y + 4.75, -3.63, 0.5, y + 5.3, -2.47, 'y'); yield; t.box(7.0, y + 1.0, -6.6, 8.1, y + 2.2, -5.7, 'y'); yield; e.box(6.9, y + 2.2, -6.7, 8.2, y + 2.3, -5.6);
  const spout = (x, z, dx, dz, yy) => { const L = Math.hypot(dx, dz), a = dx / L, b = dz / L, p = (u, v, d) => [x + a * u - b * d, yy + v + u * 0.05, z + b * u + a * d]; t.slab((u, v, d) => p(u, v, d), 0, 1.5, 0, 0.13, -0.09, 0.09); }; for (const s of [-1, 1]) { yield; yield; spout(s * (XB + O), ZB + O, s, 0.55, EAVE.bay + 0.33); yield; spout(s * (XG + O), ZGB - O, s, -0.45, EAVE.bay + 0.33); yield; spout(s * (HL + O), ZG - O, s, -0.7, EAVE.y + 0.33); yield; spout(s * (HX + O), ZE + O, s, 0.7, EAVE.y + 0.33); }
  yield; g.add(e.mesh(M.eave, 'gp-eave')); yield; g.add(r.mesh(M.roof, 'gp-roof')); yield; g.add(t.mesh(M.tile, 'gp-tiles')); return g;
}
export function build() { return whole(steps()); }
