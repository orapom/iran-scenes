// The big hall with a turquoise tin roof on the town's side of Abshar Street, and the low flat house before its end. Outline and ridge off the satellite picture (10 m
// grid, about 1 m); its height, gates and windows are inference, what it is used for is not known and the inside is not built.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { baseHeight } from './field.js';
export const meta = {
  id: 'tang-e-tikab/street-hall', name: { fa: 'سالن بام‌فیروزه‌ای کنار خیابان', en: 'Hall with a turquoise roof by the street' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 62, d: 65, h: 9 }, sources: ['places/tang-e-tikab/NOTES.md#abshar-street'], budget: { tris: 1500 },
};
export const HALL_P = [[-263, 164.5], [-220.5, 207], [-239.5, 227], [-282.5, 182], [-274, 172]], LOW_P = [[-225.4, 215], [-221, 218.6], [-234, 229.6], [-238.2, 226]];
const R0 = [-272.5, 173.4], R1 = [-230, 217];   // the ridge
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), y = Math.min(...HALL_P.map((p) => baseHeight(...p))) - 0.3, h = 6.4, H = 8.9;
  const side = (P, Q, h0, h1, y0, col, K, d = 0, u0 = 0, u1 = 1) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]), dx = (Q[0] - P[0]) / l, dz = (Q[1] - P[1]) / l, nx = dz, nz = -dx, A = [P[0] + dx * l * u0 + nx * d, P[1] + dz * l * u0 + nz * d], B = [P[0] + dx * l * u1 + nx * d, P[1] + dz * l * u1 + nz * d], N = [nx, 0, nz]; K.color(col); K.tri([A[0], y0 + h0, A[1]], [B[0], y0 + h0, B[1]], [B[0], y0 + h1, B[1]], N, [l * u0, h0], [l * u1, h0], [l * u1, h1]); K.tri([A[0], y0 + h0, A[1]], [B[0], y0 + h1, B[1]], [A[0], y0 + h1, A[1]], N, [l * u0, h0], [l * u1, h1], [l * u0, h1]); };
  s.of(5); k.of(0); HALL_P.forEach((P, i) => { const Q = HALL_P[(i + 1) % 5], l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); side(P, Q, -1, h, y, '#e6dac2', s); side(P, Q, h - 1.6, h, y, '#7a918c', k, 0.05); if (l > 30) for (let q = 0; q < 9; q++) side(P, Q, 3.2, 4.4, y, '#2a3235', k, 0.06, (q + 0.3) / 9, (q + 0.7) / 9); });
  side(HALL_P[1], HALL_P[2], 0, 4.6, y, '#6d8d92', k, 0.08, 0.36, 0.62);
  const v = (p, q) => [p[0], y + q, p[1]], roof = (A, B, C, D, c) => { k.color(c); const up = [0, 1, 0]; k.tri(v(A, h), v(B, h), v(C, H), up); if (D) k.tri(v(A, h), v(C, H), v(D, H), up); }; const [a, b, c, d, e] = HALL_P; roof(a, b, R1, R0, '#638b82'); roof(c, d, R0, R1, '#6d958b'); roof(e, a, R0, null, '#638b82'); roof(d, e, R0, null, '#6d958b'); k.color('#7a918c'); k.tri(v(b, h), v(c, h), v(R1, H), [0.72, 0, 0.69]);
  const y2 = Math.min(...LOW_P.map((p) => baseHeight(...p))) - 0.2; LOW_P.forEach((P, i) => { const Q = LOW_P[(i + 1) % 4]; side(P, Q, -0.8, 3.4, y2, '#e2d5bb', s); const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); if (l > 8) for (let q = 0; q < 4; q++) side(P, Q, 1.1, 2.4, y2, '#242c30', k, 0.05, (q + 0.3) / 4, (q + 0.65) / 4); });
  k.color('#aca386'); const w = (p) => [p[0], y2 + 3.4, p[1]]; k.tri(w(LOW_P[0]), w(LOW_P[1]), w(LOW_P[2]), [0, 1, 0]); k.tri(w(LOW_P[0]), w(LOW_P[2]), w(LOW_P[3]), [0, 1, 0]);
  g.add(s.mesh(stone(ctx), 'street-hall'), k.mesh(plain(ctx), 'street-hall-roof')); return g;
}
