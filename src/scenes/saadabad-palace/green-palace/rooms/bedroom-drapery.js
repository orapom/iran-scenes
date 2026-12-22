// The mirror bedroom's window dressing (green-palace-031, 053, 065, 167): straight curtains of taupe silk on both sides of thin white net, over them a swag hung from the flat arch and stepped
// tails. One piece for the two front windows and for the three lights of the bay. Drawn at the glass, looking into the room along +z.
import { solo } from '../../white-palace/rooms/props/kit.js';

export const meta = {
  id: 'saadabad-palace/green-palace-bedroom-drapery', name: { fa: 'پردهٔ خوابگاه آینه', en: 'Green Palace: the mirror bedroom\'s curtains' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.86, d: 0.25, h: 2.8 }, sources: ['places/saadabad-palace/refs/green-palace (031, 053, 065, 167)'], budget: { tris: 5000 },
};
const TAUPE = 0x8d7a69, DARK = 0x74614f;
// w wide, from the sill to a flat arch springing at `spring` with its crown at `top`; open: the share of the width left free between the curtains; half: a narrow light, its curtain drawn to one side
export function silk(B, { w = 1.86, sill = 0.81, spring = 3.45, top = 3.62, open = 0.5, half = false, tails = true } = {}) {
  const C = B.curtain, a = w / 2, y1 = (u) => spring + (top - spring) * Math.sqrt(Math.max(0, 1 - (u / a) ** 2)), n = 8; B.glow.wash = 1.05;
  for (let i = 0; i < n; i++) { const p = -a + (w * i) / n, q = p + w / n; B.glow.paint(0xdad8d0).quad([p, sill, 0], [q, sill, 0], [q, y1(q), 0], [p, y1(p), 0], [[p, 0], [q, 0], [q, 3], [p, 3]]); } B.glow.wash = 1;
  B.paint.paint(0x8a7a62); B.paint.box(-0.025, sill, -0.01, 0.025, top - 0.02, 0.015); B.paint.box(-a, sill + 1.32, -0.01, a, sill + 1.36, 0.012);
  const cur = (u0, u1, s) => { const nu = Math.max(6, Math.round((u1 - u0) / 0.045)), nv = 10; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const P = (p, q) => { const t = p / nu, k = q / nv, u = u0 + (u1 - u0) * t, v = sill + 0.01 + (y1(u) - 0.02 - sill) * k; return { p: [u, v, 0.07 + 0.026 * Math.sin(t * nu * 1.25 + s) * (1 - 0.3 * k)], t: [t * (u1 - u0) * 2.1 + s, v] }; }, q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; C.quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0, 1]); } };
  C.paint(TAUPE); if (half) cur(-a, a - w * open, 0.4); else { cur(-a, -w * open / 2, 0); cur(w * open / 2, a, 3.1); }
  // the swag: folds falling from both shoulders of the arch
  { const nu = half ? 14 : 24, nv = 10, S = a - 0.02, drop = half ? 0.34 : 0.44, Q = (i, j) => { const t = (i / nu) * 2 - 1, k = j / nv, dip = (1 - t * t) ** 0.8; return { p: [t * S * (1 - 0.05 * k), y1(t * S) - 0.015 - k * (0.12 + drop * dip), 0.13 + 0.06 * Math.sin(k * 3.14) * dip + 0.014 * Math.sin(k * 26) * (0.35 + dip)], t: [k * 0.9 + 3, t * 1.2] }; }; C.paint(0x9a8672); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j), Q(i, j)]; C.quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0.25, 1]); } B.cloth.paint(DARK).tube(Array.from({ length: nu + 1 }, (_, i) => Q(i, nv).p), 0.012, 5); }
  if (tails) for (const s of [-1, 1]) { const m = 9, W = Math.min(0.34, w * 0.2), len = half ? 0.75 : 1.05; for (let i = 0; i < m; i++) { const P = (t) => { const u = a - 0.01 - W * t; return [s * u, y1(u) - 0.02, 0.15 + 0.03 * Math.sin(t * 22), y1(u) - len + 0.72 * len * t ** 1.1]; }, p = P(i / m), q = P((i + 1) / m), Z = [[q[0], q[3], q[2]], [p[0], p[3], p[2]], [p[0], p[1], p[2]], [q[0], q[1], q[2]]], uv = [[(i + 1) * 0.09, q[3]], [i * 0.09, p[3]], [i * 0.09, p[1]], [(i + 1) * 0.09, q[1]]]; if (s < 0) { Z.reverse(); uv.reverse(); } C.paint(0x8a7663).quad(...Z, uv, [0, 0, 1]); B.cloth.paint(DARK).tube([[p[0], p[3], p[2]], [q[0], q[3], q[2]]], 0.01, 4); } }
}
export function build() { return solo((B) => silk(B), 1.8); }
