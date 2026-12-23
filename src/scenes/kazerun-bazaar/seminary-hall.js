// The hall under the seminary's dome. Only the dome is known (satellite image, NOTES.md#seminary); the inside is INFERRED and kept plain:
// white walls with shallow arched recesses, a stone foot, red carpets in rows, book shelves, low desks, a lamp hung from the dome. No lettering.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { cupola } from './cupola.js';
import { edge, under } from './soft.js';
export const meta = {
  id: 'kazerun-bazaar/seminary-hall', name: { fa: 'تالار زیر گنبد مدرسه (حدسی)', en: "Hall under the seminary's dome (inferred)" }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 10.4, d: 10.4, h: 15.5 }, sources: ['places/kazerun-bazaar/NOTES.md#seminary'], budget: { tris: 14000 },
};
// x, z: middle, q: half the side, all in the seminary's own frame; the door is in the wall towards the court
export const HALL = { x: -19.25, z: -1.3, q: 4.88, door: 1.25 };
const L = { sky: 0.26, lamp: 1.08 }, WHITE = { col: [0.93, 0.91, 0.86], ...L }, STONE = { col: [0.72, 0.67, 0.58], ...L }, WOOD = { col: [0.6, 0.42, 0.28], ...L };
// a stuffed cushion leaning on the wall, with a pale band across
function cushion(C, x, y, z) { const e = (v, p) => Math.sign(v) * Math.abs(v) ** p; for (const [k, col] of [[1, [0.3, 0.05, 0.05]], [1.012, [0.5, 0.38, 0.24]]]) C.sheet(20, 10, (u, v) => { const a = u * 6.2832, b = (v - 0.5) * 3.1416, c = e(Math.cos(b), 0.5), h = e(Math.sin(b), 0.6) * 0.23, zz = e(Math.sin(a), 0.5) * c * 0.4 * (k > 1 ? 0.35 : 1); return { p: [x + e(Math.cos(a), 0.6) * c * 0.13 * k - h * 0.25, y + h * k, z + zz], uv: [u * 2, v], sky: 0.26, lamp: 0.75 + 0.3 * v }; }, { col }); }
export function seminaryHall(B) {
  const { x, z, q, door } = HALL, w = B.of('white'), r = rng(12), H = 7.35, FOOT = 1.1;
  const wdBar = (a, c) => B.of('wood').bar(a, c, 0.025, WOOD);
  const wall = (a, b, bays = [1.63, 4.88, 8.13], open = -1) => {   // a -> b, left to right as seen from inside
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), U = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [U[1], -U[0]], P = (u, y, k = 0) => [a[0] + U[0] * u + N[0] * k, y, a[1] + U[1] * u + N[1] * k], quad = (u0, y0, u1, y1, k, o) => { if (u1 - u0 > 0.005 && y1 - y0 > 0.005) w.quad(P(u0, y0, k), P(u1, y0, k), P(u1, y1, k), P(u0, y1, k), { ...o, uv: [[u0, y0], [u1, y0], [u1, y1], [u0, y1]] }); }, hw = 1.3, sp = 4, ap = 5.5, K = 14, D = 0.22, F = -0.2, arch = (t) => sp + (ap - sp) * Math.max(0, 1 - t * t) ** 0.6;
    bays.forEach((m, i) => {
      const o = open === i;
      for (const [u0, u1] of [[i ? bays[i - 1] + hw : 0, m - hw], ...(i === bays.length - 1 ? [[m + hw, l]] : [])]) { quad(u0, FOOT, u1, H, F, WHITE); quad(u0, 0, u1, FOOT, F - 0.02, STONE); quad(u0, sp - 0.16, u1, sp, F - 0.05, { ...WHITE, col: [0.8, 0.76, 0.68] }); w.quad(P(u0, sp, F - 0.05), P(u1, sp, F - 0.05), P(u1, sp, F), P(u0, sp, F), WHITE); edge(B, P(u0, 0.056, F - 0.02), P(u1, 0.056, F - 0.02), [-N[0] * 0.5, 0, -N[1] * 0.5]); }
      for (let j = 0; j < K; j++) { const t0 = j / K * 2 - 1, t1 = t0 + 2 / K, A = m + t0 * hw, C = m + t1 * hw; w.quad(P(A, arch(t0), F), P(C, arch(t1), F), P(C, H, F), P(A, H, F), { ...WHITE, uv: [[A, arch(t0)], [C, arch(t1)], [C, H], [A, H]] }); w.quad(P(A, arch(t0), D), P(C, arch(t1), D), P(C, arch(t1), F), P(A, arch(t0), F), { ...WHITE, sky: 0.18 }); }
      for (const e of [-1, 1]) { const v = [P(m + e * hw, 0, F - 0.02), P(m + e * hw, 0, D), P(m + e * hw, sp, D), P(m + e * hw, sp, F - 0.02)]; if (e > 0) v.reverse(); w.quad(...v, { ...WHITE, sky: 0.2 }); }
      if (o) { quad(m - hw, 0, m - door, ap, D, WHITE); quad(m + door, 0, m + hw, ap, D, WHITE); quad(m - door, 2.85, m + door, ap, D, WHITE); } else { quad(m - hw, FOOT, m + hw, ap, D, { ...WHITE, col: [0.8, 0.79, 0.75], sky: 0.2 }); quad(m - hw, 0, m + hw, FOOT, D - 0.02, STONE); edge(B, P(m - hw, 0.056, D - 0.02), P(m + hw, 0.056, D - 0.02), [-N[0] * 0.6, 0, -N[1] * 0.6]); }
    });
    w.box(...P(l / 2, H - 0.18, F / 2 - 0.04), l, 0.18, 0.28, { ...WHITE, yaw: -Math.atan2(U[1], U[0]), skip: '' });   // the moulding under the bowl
  };
  const a = [x - q, z + q], b = [x - q, z - q], c = [x + q, z - q], d = [x + q, z + q]; wall(a, b); wall(b, c); wall(d, a); wall(c, d, [2.08, 6.18], 1);
  cupola(B, x, z, q, H, 4.62, 1.2, [[1, 0], [1.01, 1.2], [0.98, 2.4], [0.88, 3.8], [0.68, 5.1], [0.4, 6.1], [0.15, 6.6], [0.003, 6.75]], WHITE);
  // eight small windows under the bowl light it (inferred)
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) * Math.PI / 4, R = 4.5, y = H + 1.35, p = (k, h) => [x + Math.cos(t) * R - Math.sin(t) * k, y + h, z + Math.sin(t) * R + Math.cos(t) * k], g = (m, k, h, o, n = 0) => { const P = [[-k, n], [k, n], [k, h], [k * 0.6, h + k * 0.7], [-k * 0.6, h + k * 0.7], [-k, h]].map((v) => p(...v)); B.of(m).quad(P[0], P[1], P[2], P[5], o); B.of(m).quad(P[5], P[2], P[3], P[4], o); }; g('tube', 0.3, 0.8, { col: [0.75, 0.88, 1] }); for (const k of [-0.3, 0, 0.3]) wdBar(p(k, 0), p(k, 0.95)); wdBar(p(-0.3, 0.4), p(0.3, 0.4)); }
  B.of('walk').quad([x - q, 0.03, z + q], [x + q + 1, 0.03, z + q], [x + q + 1, 0.03, z - q], [x - q, 0.03, z - q], { col: [1, 0.95, 0.88], ...L });
  // carpets: five rows, a dark border round each and a lozenge at intervals
  const C = B.of('cloth'), rect = (x0, z0, x1, z1, y, col) => C.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { uv: [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], col, ...L });
  for (let i = 0; i < 5; i++) { const z0 = z - 4.6 + i * 1.84, z1 = z0 + 1.78, x0 = x - 4.7, x1 = x + 4.5; rect(x0, z0, x1, z1, 0.045, [0.05, 0.05, 0.12]); rect(x0 + 0.08, z0 + 0.08, x1 - 0.08, z1 - 0.08, 0.048, [0.55, 0.42, 0.26]); rect(x0 + 0.13, z0 + 0.13, x1 - 0.13, z1 - 0.13, 0.051, [0.27, 0.03, 0.035]); for (let k = 0; k < 7; k++) { const cx = x0 + 0.8 + k * 1.27, cz = (z0 + z1) / 2; for (const [s, col] of [[0.5, [0.05, 0.06, 0.15]], [0.4, [0.5, 0.36, 0.22]], [0.24, [0.27, 0.03, 0.035]]]) C.quad([cx - s, 0.053 + (0.5 - s) * 0.02, cz], [cx, 0.053 + (0.5 - s) * 0.02, cz + s * 0.9], [cx + s, 0.053 + (0.5 - s) * 0.02, cz], [cx, 0.053 + (0.5 - s) * 0.02, cz - s * 0.9], { col, ...L }); } }
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const k = q - 0.215; edge(B, [x + e * k, 0.05, z + f * k], [x + e * k, H - 0.2, z + f * k], [-e * 0.5, 0, 0], 0.84); edge(B, [x + e * k, 0.05, z + f * k], [x + e * k, H - 0.2, z + f * k], [0, 0, -f * 0.5], 0.84); }
  // shelves of books in the recesses of two walls, four low desks, cushions along the wall
  const wd = B.of('wood'), BOOK = [[0.2, 0.03, 0.03], [0.03, 0.09, 0.06], [0.04, 0.06, 0.16], [0.3, 0.2, 0.09], [0.08, 0.05, 0.03]];
  for (const e of [-1, 1]) for (const f of [-1, 1]) { const cx = x + f * q * 0.667, cz = z + e * (q + 0.02); for (let s = 0; s < 6; s++) { wd.box(cx, 0.1 + s * 0.4, cz, 2.3, 0.03, 0.34, WOOD); if (s < 5) { let u = -1.1; while (u < 1.05) { const t = 0.025 + r() * 0.035, h = 0.22 + r() * 0.1; if (r() > 0.07) B.of('paint').box(cx + u + t / 2, 0.13 + s * 0.4, cz - e * 0.02, t * 0.92, h, 0.22, { col: BOOK[Math.floor(r() * 5)], ...L }); u += t; } } } under(B, cx, 0.066, cz - e * 0.15, 3, 1); for (const g of [-1.15, 1.15]) wd.box(cx + g, 0.05, cz, 0.04, 2.1, 0.36, WOOD); }
  for (const [u, v] of [[-2.4, -1.8], [-2.4, 1.6], [1.2, -2.6], [1.2, 2.6]]) { under(B, x + u, 0.066, z + v, 0.9, 1.6); wd.box(x + u, 0.36, z + v, 0.5, 0.035, 1.1, WOOD); for (const e of [-0.45, 0.45]) wd.box(x + u, 0.05, z + v + e, 0.4, 0.31, 0.04, WOOD); B.of('paint').box(x + u, 0.395, z + v - 0.1, 0.3, 0.02, 0.42, { col: [0.75, 0.73, 0.66], ...L }); }
  for (let i = 0; i < 3; i++) for (const e of [-0.55, 0.55]) cushion(C, x - q + 0.1, 0.27, z - 3.25 + i * 3.25 + e);
  // the lamp: a ring with twelve arms on a rod from the crown
  const m = B.of('metal'), Y = 5.2, G = { col: [0.6, 0.45, 0.18], ...L }; m.bar([x, Y, z], [x, 15.2, z], 0.025, G); m.lathe(x, Y - 0.2, z, [[0.01, 0], [0.12, 0.08], [0.06, 0.3], [0.03, 0.6]], 12, G);
  for (let i = 0; i < 12; i++) { const t = i * 0.5236, n = t + 0.5236, p = (s, R, y) => [x + Math.cos(s) * R, y, z + Math.sin(s) * R]; m.bar(p(t, 1, Y), p(n, 1, Y), 0.03, G); m.bar(p(t, 1, Y), [x, Y + 0.3, z], 0.018, G); const e = p(t, 1, Y); B.of('tube').lathe(e[0], Y + 0.03, e[2], [[0.02, 0], [0.045, 0.05], [0.03, 0.12], [0.004, 0.16]], 8, { col: [1, 0.95, 0.85] }); }
}
export function build(ctx) { const B = new Bufs(), g = new Group(), o = new Group(); seminaryHall(B); B.meshes(mats(ctx), g); g.position.set(-HALL.x, 0, -HALL.z); o.add(g); return o; }
