// The long curved tiers of stone seats on the south-west side of the place, four steps of yellow stone with pale tops, in two pieces with the way to the
// walled garden between them (salman-park-of-kazerun-12.jpg, -13.jpg, -15.jpg).
import { Kit, offset, along, lengthOf } from './kit.js';
import { stone } from './stone-material.js';
import { groundY } from './field.js';
import { SEATS, TIER } from './salman-plan.js';
export const meta = {
  id: 'tang-e-tikab/salman-seats', name: { fa: 'سکوهای سنگی خمیده', en: 'Curved stone seats' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 43, d: 48, h: 1.6 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 6000 },
};
export function build(ctx) {
  const k = new Kit(), y = (p) => groundY(p[0], p[1]) + 0.06;
  for (const S of SEATS) { const T = lengthOf(S), n = Math.round(T / 1.1), L = Array.from({ length: n + 1 }, (_, i) => along(S, T * i / n).slice(0, 2)), at = L.map(y), R = Array.from({ length: TIER.n + 1 }, (_, i) => offset(L, i * TIER.w));   // to the south-west
    for (let t = 0; t < TIER.n; t++) for (let i = 0; i < n; i++) { const A = R[t][i], B = R[t][i + 1], C = R[t + 1][i + 1], D = R[t + 1][i], ha = at[i] + (t + 1) * TIER.h, hb = at[i + 1] + (t + 1) * TIER.h, u = i * T / n, v = u + T / n;
      k.of(0).color('#e2d9c6'); k.quad([B[0], hb - TIER.h - 0.3, B[1]], [A[0], ha - TIER.h - 0.3, A[1]], [A[0], ha - 0.07, A[1]], [B[0], hb - 0.07, B[1]], [u, 0], [v, TIER.h + 0.23]); k.of(5).color('#d9d4c6'); const nx = B[1] - A[1], nz = A[0] - B[0], l = Math.hypot(nx, nz), e = [nx / l * 0.05, nz / l * 0.05];   // the coping stands out a little towards the place
      const a = [A[0] + e[0], ha - 0.07, A[1] + e[1]], b = [B[0] + e[0], hb - 0.07, B[1] + e[1]]; k.quad(b, a, [a[0], ha, a[2]], [b[0], hb, b[2]]); k.tri([a[0], ha, a[2]], [b[0], hb, b[2]], [C[0], hb, C[1]], [0, 1, 0], [a[0], a[2]], [b[0], b[2]], C); k.tri([a[0], ha, a[2]], [C[0], hb, C[1]], [D[0], ha, D[1]], [0, 1, 0], [a[0], a[2]], C, D); }
    // ends and back
    for (const i of [0, n]) for (let t = 0; t < TIER.n; t++) { const A = R[t][i], D = R[t + 1][i], h = at[i] + (t + 1) * TIER.h; k.of(0).color('#e2d9c6'); for (const [p, q] of [[A, D], [D, A]]) k.quad([p[0], at[i] - 0.4, p[1]], [q[0], at[i] - 0.4, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], [0, 0], [TIER.w, h - at[i] + 0.4]); }
    for (let i = 0; i < n; i++) { const A = R[TIER.n][i], B = R[TIER.n][i + 1]; k.of(0).quad([A[0], at[i] - 0.6, A[1]], [B[0], at[i + 1] - 0.6, B[1]], [B[0], at[i + 1] + TIER.n * TIER.h, B[1]], [A[0], at[i] + TIER.n * TIER.h, A[1]], [i, 0], [i + 1, 2.1]); } }
  return k.mesh(stone(ctx), 'salman-seats');
}
