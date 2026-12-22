// The windows' dress in the rooms round the hall: a white sheer with the day behind it, two lined curtains drawn to the sides and tied back low
// with cords and tassels, and above them a stiff pelmet with a waved edge (great waiting hall 063, 143; small reception hall 095, 145; office 096,
// 178) or a deep swag with cascading tails (small waiting hall 028, 142). One drawing, each room's own cloth, wave and size.
import { solo } from './kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-curtains', name: { fa: 'پرده‌ها و کتیبه‌ها', en: 'White Palace: curtains and pelmets' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.3, d: 0.4, h: 5.2 },
  sources: ['places/saadabad-palace/refs/white-palace (028, 063, 095, 096, 142, 143, 145, 178)'], budget: { tris: 2600 },
};
// at the wall's face over the window's middle, looking along +z. w: half the dressed width, top: the head, tie: the height of the cords,
// m: the material, hex: its tint, pel: { h, wave: [u 0..1 from the middle -> 0..1 of h2], h2, trim }, swag: true for the draped head; headOnly: the head without curtains (over a mirror)
export function curtain(B, { w = 1.1, top = 5.3, tie = 1.35, m = 'curtain', hex = 0xb9a672, open = 0.02, pel = null, swag = null, trim = 0xa58f55, gather = 0.3, pm = null, cord = true, headOnly = false }) {
  const at = (u, v, d) => [u, v, d], C = B[m]; if (headOnly) cord = false; else {
  B.glow.paint(0xffffff); B.glow.wash = 3.0; B.glow.quad([-w + 0.27, 0.02, 0.09], [w - 0.27, 0.02, 0.09], [w - 0.27, top - 0.05, 0.09], [-w + 0.27, top - 0.05, 0.09], [[-w, 0], [w, 0], [w, top], [-w, top]]);
  C.paint(hex); const NU = 14, NV = 16, inner = (v) => { if (v < tie) return w - gather - 0.10 * (1 - v / tie) ** 0.6 * 1; const t = (v - tie) / (top - tie); return (w - gather) + (open - (w - gather)) * (1 - (1 - t) ** 1.9); };   // the inner edge falls in a long curve to the cord
  for (const s of [-1, 1]) for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const vAt = (q) => { const t = q / NV; return 0.02 + (top - 0.02) * t; }, P = (a, q) => { const v = vAt(q), e = inner(v), t = a / NU, near = Math.exp(-(((v - tie) / 0.35) ** 2)), u = s * (w - (w - e) * t), amp = 0.045 * (1 - 0.55 * near), sag = v > tie ? (1 - (v - tie) / (top - tie)) * 0.35 * t : 0; return { p: at(u, Math.max(0.02, v - sag * 0.0), 0.20 + amp * Math.sin(t * 34 + (s > 0 ? 0 : 1.3)) + 0.03 * near), t: [t * 1.05 + (s > 0 ? 0 : 7.3), v] }; };
    const [a, b, c, d] = s > 0 ? [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)] : [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; C.ao = 0.9; C.quad(a.p, b.p, c.p, d.p, [a.t, b.t, c.t, d.t], [0, 0, 1]); }
  C.ao = 1; }
  // cord and tassel
  const g = B.gilt; for (const s of cord ? [-1, 1] : []) { B.cloth.paint(trim); B.cloth.tube([[s * (w + 0.02), tie + 0.16, 0.05], [s * (w - 0.1), tie + 0.02, 0.27], [s * (w - gather - 0.02), tie + 0.05, 0.28], [s * (w - gather - 0.05), tie + 0.1, 0.16]], 0.016, 5); B.cloth.lathe(s * (w - 0.06), 0.3, [[0.034, tie - 0.42], [0.028, tie - 0.22], [0.012, tie - 0.19], [0.026, tie - 0.15], [0.01, tie - 0.1], [0.008, tie + 0.02]], 7); g.paint(0xa8843c).lathe(s * (w + 0.03), 0.03, [[0, tie + 0.12], [0.03, tie + 0.16], [0, tie + 0.2]], 8); }
  if (pel) { const K = B[pm || m], D = 0.34, W = w + 0.08, n = 48, lo = (u) => top - pel.h - pel.h2 * pel.wave(Math.min(1, Math.abs(u) / W)); K.paint(hex); K.ao = 0.95;
    for (let i = 0; i < n; i++) { const a = -W + (2 * W * i) / n, b = -W + (2 * W * (i + 1)) / n; K.quad([a, lo(a), D], [b, lo(b), D], [b, top, D], [a, top, D], [[a, lo(a)], [b, lo(b)], [b, top], [a, top]], [0, 0, 1]); }
    for (const s of [-1, 1]) K.quad([s * W, lo(W), s > 0 ? D : 0], [s * W, lo(W), s > 0 ? 0 : D], [s * W, top, s > 0 ? 0 : D], [s * W, top, s > 0 ? D : 0], [[0, 0], [D, 0], [D, 1], [0, 1]]); K.quad([-W, top, D], [W, top, D], [W, top, 0], [-W, top, 0]); K.ao = 1;
    B.cloth.paint(trim); const pts = Array.from({ length: n + 1 }, (_, i) => { const u = -W + (2 * W * i) / n; return [u, lo(u), D + 0.005]; }); B.cloth.tube(pts, 0.017, 4); B.cloth.tube([[-W, lo(W), D], [-W, lo(W), 0]], 0.017, 4); B.cloth.tube([[W, lo(W), D], [W, lo(W), 0]], 0.017, 4); if (pel.line) B.cloth.tube(pts.filter((p) => Math.abs(p[0]) < W - pel.line).map(([u, v, d]) => [u, v + pel.line, d]), 0.011, 4); if (pel.fringe) for (let i = 0; i < n; i++) { const [a, b] = [pts[i], pts[i + 1]]; B.cloth.quad([a[0], a[1] - 0.075, D], [b[0], b[1] - 0.075, D], [b[0], b[1], D], [a[0], a[1], D]); } }
  if (swag) { const W = w + 0.1, K = C; K.paint(hex); const nu = 20, nv = 9, Q = (a, b) => { const t = (a / nu) * 2 - 1, k = b / nv, dip = (1 - t * t) ** 0.8, v = top - 0.04 - k * (0.16 + 0.86 * dip * swag), d = 0.26 + 0.12 * Math.sin(k * Math.PI) * dip + 0.022 * Math.sin(k * 24) * dip; return { p: [t * (W - 0.12), v, d], t: [k * 0.75, t * 1.1 + 4] }; };
    for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const q = [Q(a, b + 1), Q(a + 1, b + 1), Q(a + 1, b), Q(a, b)]; K.quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0.2, 1]); }
    B.cloth.paint(trim); B.cloth.tube(Array.from({ length: nu + 1 }, (_, a) => Q(a, nv).p), 0.02, 5);
    for (const s of [-1, 1]) { const n = 7; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, u = (t) => s * (W - 0.44 * t), low = (t) => top - 2.0 + 1.45 * t ** 1.1, z = (t) => 0.31 + 0.05 * Math.sin(t * 22), q = [[u(a), low(a), z(a)], [u(b), low(b), z(b)], [u(b), top, z(b)], [u(a), top, z(a)]], uv = [[a * 0.62, low(a)], [b * 0.62, low(b)], [b * 0.62, top], [a * 0.62, top]]; if (s > 0) { q.reverse(); uv.reverse(); } K.paint(hex); K.quad(...q, uv, [0, 0, 1]); B.cloth.paint(trim); B.cloth.tube([[u(a), low(a), z(a) + 0.01], [u(b), low(b), z(b) + 0.01]], 0.016, 4); } K.paint(hex); K.quad([s * W, top - 2.0, s > 0 ? 0.31 : 0], [s * W, top - 2.0, s > 0 ? 0 : 0.31], [s * W, top, s > 0 ? 0 : 0.31], [s * W, top, s > 0 ? 0.31 : 0]); } K.quad([-W, top, 0.34], [W, top, 0.34], [W, top, 0], [-W, top, 0]); }
}
export const WAVE = {   // the pelmets' lower edges, from the middle (0) to the end (1): how far down
  great: (t) => 0.55 - 0.55 * Math.cos(Math.min(1, t / 0.32) * 1.5708) * (t < 0.32 ? 1 : 0) + (t >= 0.32 ? -0.18 * Math.sin((t - 0.32) / 0.4 * 3.14159) * (t < 0.72 ? 1 : 0) : 0) + (t > 0.72 ? 0.45 * ((t - 0.72) / 0.28) ** 1.3 : 0),
  recep: (t) => { const q = (t * 2.5 + 0.5) % 1, b = 0.35 + 0.4 * Math.sin(q * Math.PI); return t > 0.86 ? 1 : b * (0.75 + 0.25 * t); },
  office: (t) => (t < 0.3 ? 0.12 * (1 - Math.cos((t / 0.3) * 3.14159)) : t < 0.62 ? 0.24 + 0.1 * Math.sin(((t - 0.3) / 0.32) * 3.14159) : t < 0.8 ? 0.24 + 0.5 * ((t - 0.62) / 0.18) ** 1.5 : 0.74 + 0.26 * ((t - 0.8) / 0.2)),
};
export function build() { return solo((B) => curtain(B, { pel: { h: 0.55, h2: 0.4, wave: WAVE.recep, fringe: true } }), 1.4); }
