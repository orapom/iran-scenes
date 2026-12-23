// The roof of the mansion after the print: a thin pale board on poles, over it the mud of the roof, swelling between the places where the rain runs to the three
// spouts (tapering tongues of gypsum on a pole), and at the left a small hut with a slatted opening, taken for a short wind catcher. Behind, out of the print's sight, the
// same roof runs on, with a hatch over the stairs (D).
import { SPOUTS } from '../mansion-front.js';
import { shared } from '../context.js';
import { stuff } from './plaster.js';
import { D, EAVE, STAIR, W0, W1, at } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-roof', name: { fa: 'بام، لبه و ناودان‌های کوشک', en: 'Roof, eave and spouts of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 18, d: 9.4, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 14000 },
};
const O = 0.42, bump = (v) => 1 - Math.exp(-v * v / 0.10);
// how high the mud stands over the board, by the distance to the edge and the place along it
export function roofAt(s, d) {
  const front = d + O, side = Math.min(s - W0 + O, W1 + O - s, D + O - d), e = Math.min(front, side), dip = SPOUTS.reduce((m, [q]) => Math.min(m, bump(s - q)), 1), back = Math.min(1, bump(s + 5.2), bump(s - 4.2));
  const swell = front <= side + 0.4 ? 0.10 + 0.21 * dip * (1 + 0.28 * Math.sin(s * 0.9 + 1) + 0.12 * Math.sin(s * 2.7)) : 0.12 + 0.12 * (D - d < 1 ? back : 1), edge = 1 - Math.exp(-e / 0.13), low = Math.exp(-Math.max(0, e - 0.5) / 0.9);
  return edge * (0.05 + swell * low + 0.15 * (1 - low)) + 0.012 * Math.sin(s * 5.1 + d * 3) * Math.sin(d * 4.3 - s);
}
export const HATCH = { s0: STAIR.s0 - 0.12, s1: STAIR.s1 + 0.12, d0: 2.35, d1: 3.35 };   // over the landing, low enough that the print's camera does not see it
export const sag = (s, d) => -0.028 * Math.sin((s - W0) * 0.55) * (d < 1 ? 1 : 0.4) - 0.012 * Math.sin(s * 1.9 + d);
export function roof(near) {
  const F = new Sheet(), W = new Sheet(), P = new Sheet(), line = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * f(i / n)), k = near ? 1 : 0.5;
  const S = line(W0 - O, W1 + O, Math.round(110 * k), (t) => t), Dd = [-O, -O + 0.05, -O + 0.11, -O + 0.2, -O + 0.34, -0.02 + 0.1, 0.35, 0.8, 1.6, 3, 5, 7, D - 0.6, D - 0.1, D + O - 0.24, D + O - 0.1, D + O], mud = [0.50, 0.435, 0.33], C = (s, d) => { const q = 0.9 + 0.16 * Math.sin(s * 3.3 + d) * Math.sin(s * 1.27); return mud.map((v) => v * q); };
  F.grid(S.map((s) => Dd.map((d) => ({ p: at(s, EAVE + 0.10 + sag(s, d) + roofAt(s, d), d), u: [s, d], c: C(s, d) }))), () => true, null);
  // the board under it: its pale edge, a finger thick and uneven, its dark underside with the ends of the poles
  const edge = (A, B, n) => { const L = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = A[0] + (B[0] - A[0]) * t, d = A[1] + (B[1] - A[1]) * t, m = [A[2] + (B[2] - A[2]) * t, A[3] + (B[3] - A[3]) * t], y = EAVE + sag(s, d), w = 0.008 * Math.sin(i * 2.7) + 0.006 * Math.sin(i * 5.9), c = [0.74, 0.69, 0.59]; return [[m[0], y - 0.035, m[1], 0.3], [s, y - 0.035 + w, d, 0.55], [s, y + 0.06, d, 1], [s + (m[0] - s) * 0.04, y + 0.115 + w, d + (m[1] - d) * 0.04, 1]].map(([a, b, e, g], j) => ({ p: at(a, b, e), u: [a + e, b], c: j ? c : [0.34, 0.29, 0.22], g })); }); P.grid(L, () => true, (p, n, q) => [q.g, 0], true); };
  const n = Math.round(60 * k), x0 = W0 - O, x1 = W1 + O, y1 = D + O; edge([x0, -O, W0 + 0.02, 0.05], [x1, -O, W1 - 0.02, 0.05], n); edge([x1, -O, W1 - 0.05, 0.02], [x1, y1, W1 - 0.05, D - 0.02], n / 2); edge([x1, y1, W1 - 0.02, D - 0.05], [x0, y1, W0 + 0.02, D - 0.05], n); edge([x0, y1, W0 + 0.05, D - 0.02], [x0, -O, W0 + 0.05, 0.02], n / 2);
  // poles show under the eave only behind (D); at the front the print has a thin smooth ledge
  if (near) for (let s = W0 - 0.2, i = 0; s < W1 + 0.2; s += 0.42 + 0.05 * Math.sin(i * 3), i++) for (const [a, b] of [[D - 0.06, D + O - 0.03]]) W.box(-s - 0.032, -s + 0.032, EAVE - 0.085 + sag(s, a), EAVE - 0.03 + sag(s, a), a, b, [0.12, 0.088, 0.06], { light: () => [0.42, 0] });
  // the spouts: a trough of gypsum that narrows and thins outwards
  const spout = (s, d, dir, len, w) => { const N = 6, prof = [[-1, -0.09], [-1.08, 0.055], [-0.72, 0.06], [-0.6, -0.01], [0.6, -0.01], [0.72, 0.06], [1.08, 0.055], [1, -0.09], [-1, -0.09]]; const L = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, q = 1 - 0.42 * t, z = d + dir * (len + O) * t; return prof.map(([a, b]) => ({ p: at(s + a * w * q * -dir, EAVE + 0.08 - 0.05 * t - 0.17 * t * t * t + b * (1.25 - 0.3 * t), z), u: [a * w, t * len], c: [0.88, 0.84, 0.75] })); }); P.grid(L, () => true, (p, n) => [n[1] < -0.4 ? 0.4 : 0.95, 0], true); P.grid([L[N], L[N].map((q) => ({ ...q, p: at(s, EAVE - 0.16, d + dir * (len + O)) }))], () => true, null, true); };
  for (const [s, l, w] of SPOUTS) spout(s, 0.02, -1, l, w * 1.2); for (const s of [-5.2, 4.2]) spout(s, D - 0.02, 1, 0.3, 0.12);
  // the hut: three walls and a pier, lintel and breast before a dark opening of thin slats
  { const a = -7.75, b = -6.34, y = EAVE + 0.02, Y = 9.28, z = 0.5, Z = 1.9, c = [0.60, 0.535, 0.415], B = (s0, s1, q0, q1, d0, d1, k = c) => P.box(-s1, -s0, q0, q1, d0, d1, k, { light: (p, m) => [m[1] < -0.5 ? 0.3 : 1, 0] }); B(a, a + 0.26, y, Y, z, Z); B(b - 0.2, b, y, Y, z, Z); B(a, b, Y - 0.17, Y, z, Z); B(a, b, y, 8.47, z, z + 0.2); B(a, b, y, Y, Z - 0.2, Z); P.box(-b + 0.2, -a - 0.26, 8.3, Y - 0.17, z + 0.62, z + 0.64, [0.02, 0.016, 0.012], { light: () => [0.3, 0] });
    for (let i = 0; i < 7; i++) W.box(-b + 0.19, -a - 0.25, 8.50 + i * 0.088, 8.522 + i * 0.088, z + 0.07, z + 0.15, [0.14, 0.11, 0.08], { light: () => [0.7, 0] }); for (const s of [-7.25, -6.85]) W.box(-s - 0.02, -s + 0.02, 8.47, Y - 0.17, z + 0.1, z + 0.14, [0.12, 0.09, 0.065], { light: () => [0.7, 0] });
    const h = [0, 1, 2, 3, 4, 5, 6].map((i) => [0, 1, 2, 3, 4].map((j) => { const t = i / 6, u = j / 4; return { p: at(a - 0.07 + (b - a + 0.14) * t, Y + 0.02 + 0.13 * Math.sqrt(Math.max(0, Math.sin(Math.PI * t) * Math.sin(Math.PI * u))), z - 0.08 + (Z - z + 0.16) * u), u: [t, u], c: mud }; })); F.grid(h, () => true, null); P.box(-b - 0.06, -a + 0.06, Y - 0.02, Y + 0.03, z - 0.07, Z + 0.07, [0.56, 0.49, 0.37], {}); }
  // the hatch over the landing: a low hood of mud and gypsum, its lid of boards shut, falling to the back
  { const { s0, s1, d0, d1 } = HATCH, y = EAVE + 0.05, Y = EAVE + 0.60, Z = EAVE + 0.42, c = [0.60, 0.535, 0.415], R = [[0, 0], [0.02, 0.8], [0.05, 0.95], [0.10, 1], [0.2, 1.01]], ring = (e) => [[s0 + e, d0 + e], [s1 - e, d0 + e], [s1 - e, d1 - e], [s0 + e, d1 - e], [s0 + e, d0 + e]].flatMap((p, i, A) => (i < 4 ? [0, 0.04, 0.35, 0.65, 0.96].map((t) => [p[0] + (A[i + 1][0] - p[0]) * t, p[1] + (A[i + 1][1] - p[1]) * t]) : [p])), hi = (d) => Y + (Z - Y) * (d - d0) / (d1 - d0); P.grid(ring(0).map((_, i) => R.map(([e, v]) => { const [s, d] = ring(e)[i]; return { p: at(s, y + (hi(d) - y) * v + 0.01 * Math.sin(i * 2.3), d), u: [i * 0.25, v * 0.55], c }; })), () => true, (p, m) => [0.92, 0]);
    for (let i = 0; i < 6; i++) { const a = s0 + 0.17 + (s1 - s0 - 0.34) * i / 6, b = a + (s1 - s0 - 0.34) / 6 - 0.008; W.box(-b, -a, 0, 0.035, d0 + 0.17, d1 - 0.17, [0.2, 0.15, 0.1].map((v) => v * (0.85 + 0.3 * Math.sin(i * 2.7) ** 2)), { light: () => [0.9, 0], T: ([x, h, d]) => [x, hi(d) + 0.0 + h, d] }); } for (const e of [0.3, 0.7]) W.box(-s1 + 0.17, -s0 - 0.17, 0.035, 0.06, d0 + e - 0.04, d0 + e + 0.04, [0.16, 0.12, 0.08], { light: () => [0.9, 0], T: ([x, h, d]) => [x, hi(d) + h, d] }); }
  return { mud: F, pale: P, wood: W };
}
export function build(ctx) { const M = stuff(shared(ctx)), r = roof(true), g = r.mud.mesh(M.roof); g.add(r.pale.mesh(M.out), r.wood.mesh(M.wood)); return g; }
