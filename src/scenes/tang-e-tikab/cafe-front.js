// Before the mouths of the coffee house: the edge of the floor in squared stone, a narrow channel of water along it between two low kerbs, and at its
// head a rough stone bowl with green in it (mount-tange-tikab-of-kazerun.jpg). How far the channel runs to the east is inference.
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { water } from './water-material.js';
import { CAFE_Y, TERRACE_Y, TWIN } from './site.js';
import { P } from './cafe-furniture.js';
export const meta = {
  id: 'tang-e-tikab/cafe-front', name: { fa: 'جوی و سنگاب جلوی قهوه‌خانه', en: 'Channel and stone bowl before the coffee house' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 10, d: 5, h: 1 }, sources: ['mount-tange-tikab-of-kazerun.jpg', 'places/tang-e-tikab/NOTES.md#twin-cave'], budget: { tris: 2500 },
};
export const A0 = -1.9, A1 = 4.4, Q = [-4, -3.6, -3.16, -2.9];   // its two ends; outer kerb, water, ledge, edge of the floor
// six low steps at its east end down to the terrace behind the green cabin (inference: some way down there must be); how high one stands on them, or null
const S0 = 4.7, S1 = 6.6, TREAD = 0.27, N6 = 6;
export const frontStep = (a, q) => (a > S0 && a < S1 && q <= Q[0] && q > Q[0] - TREAD * (N6 - 1) ? CAFE_Y - (CAFE_Y - TERRACE_Y) * (Math.floor((Q[0] - q) / TREAD) + 1) / N6 : null);
export function build(ctx) {
  const g = new Group(), k = new Kit(), y = CAFE_Y, N = 8, V = (a, q, h) => { const [x, z] = P(a, q); return [x, y + h, z]; };
  for (let i = 0; i < N; i++) {
    const a = A0 + (A1 - A0) * i / N, b = A0 + (A1 - A0) * (i + 1) / N, j = 0.015 * Math.sin(i * 7.1), flat = (q0, q1, h) => k.quad(V(a, q1, h), V(b, q1, h), V(b, q0, h), V(a, q0, h), [a, q0], [b, q1]), up = (q, h0, h1) => k.quad(V(a, q, h0), V(b, q, h0), V(b, q, h1), V(a, q, h1), [a, h0], [b, h1]), dn = (q, h0, h1) => k.quad(V(b, q, h0), V(a, q, h0), V(a, q, h1), V(b, q, h1), [b, h0], [a, h1]);
    k.of(5).color('#d8cdb6'); flat(Q[0] - 0.02, Q[1], -0.17 + j); flat(Q[2], Q[3], -0.29); k.color('#8f8674'); flat(Q[1], Q[2], -0.56); k.of(0).color('#efe2cc'); up(Q[3], -0.6, 0.02); up(Q[2], -0.6, -0.29); dn(Q[1], -0.6, -0.17 + j);
  }
  k.quad(V(A0, Q[0], -0.8), V(A0, Q[3], -0.8), V(A0, Q[3], 0.02), V(A0, Q[0], -0.17)); k.quad(V(A0, Q[3], -0.8), V(A0, Q[0], -0.8), V(A0, Q[0], -0.17), V(A0, Q[3], 0.02));
  // the bowl: thick rim, belly drawn in to a narrow foot, chipped
  { const [x, z] = P(A0 - 0.1, -3.2), n = 22, R = (i, r) => { const t = i / n * 6.28318; return r * (1 + 0.05 * Math.sin(t * 3 + 1) + 0.03 * Math.sin(t * 7)); }, prof = [[0.34, -0.3], [0.42, -0.1], [0.55, 0.1], [0.62, 0.32], [0.65, 0.5], [0.6, 0.55], [0.49, 0.53], [0.44, 0.38], [0.3, 0.26], [0.02, 0.24]]; k.at(0, 0, 0, 0).of(5).color('#d6c6a6'); const W = (i, [r, h]) => { const t = i / n * 6.28318, q = R(i % n, r); return [x + Math.cos(t) * q * 1.12, y + h, z + Math.sin(t) * q]; }; for (let j = 0; j < prof.length - 1; j++) { if (j === 7) k.color('#6b5f4a'); for (let i = 0; i < n; i++) { const m = i / n * 6.28318 + 0.14, o = prof[j + 1][1] - prof[j][1], e = prof[j][0] - prof[j + 1][0], l = Math.hypot(o, e) || 1, nn = [Math.cos(m) * o / l, e / l, Math.sin(m) * o / l]; k.tri(W(i, prof[j]), W(i + 1, prof[j]), W(i + 1, prof[j + 1]), nn, [i * 0.18, j * 0.2], [i * 0.18 + 0.18, j * 0.2], [i * 0.18 + 0.18, j * 0.2 + 0.2]); k.tri(W(i, prof[j]), W(i + 1, prof[j + 1]), W(i, prof[j + 1]), nn, [i * 0.18, j * 0.2], [i * 0.18 + 0.18, j * 0.2 + 0.2], [i * 0.18, j * 0.2 + 0.2]); } } }
  k.quad(V(A1, Q[3], -0.8), V(A1, Q[0], -0.8), V(A1, Q[0], 0.02), V(A1, Q[3], 0.02)); k.quad(V(A1, Q[0], -0.8), V(A1, Q[3], -0.8), V(A1, Q[3], 0.02), V(A1, Q[0], 0.02));
  { const [x, z] = P((S0 + S1) / 2, Q[0]), t = Math.atan2(-TWIN.u[1], TWIN.u[0]); k.at(x, TERRACE_Y, z, t).of(5).color('#d8cdb6'); for (let i = 1; i < N6; i++) { const h = (CAFE_Y - TERRACE_Y) * (N6 - i) / N6; k.box(0, h / 2 - 0.1, -TREAD * (i - 0.5), S1 - S0, h + 0.2, TREAD); } }
  g.add(k.mesh(stone(ctx), 'cafe-front'));
  const w = new Kit(); w.quad(V(A0, Q[2], -0.5), V(A1, Q[2], -0.5), V(A1, Q[1], -0.5), V(A0, Q[1], -0.5)); const m = w.mesh(water(ctx), 'cafe-water'); m.castShadow = false; m.renderOrder = 1; g.add(m); return g;
}
