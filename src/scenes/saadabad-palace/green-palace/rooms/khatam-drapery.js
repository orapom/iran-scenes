// The khatam room's window dressing (green-palace-051, 100, 105, 147, 160): a straight pelmet of khatam with toothed edges, a crown-like plaque and two flat scrolls on it, a thin waved rail under
// it; two swags, a flat damask valance in five waves, a tail at each side, gold fringe; blue velvet curtains to the floor, drawn (side windows) or tied back to knobs (garden window, doors).
import { solo } from '../../white-palace/rooms/props/kit.js';
import { kbox, kbar, kuv, khatam } from './khatam-inlay.js';
import { env } from './materials.js';
import { KH } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-khatam-drapery', name: { fa: 'پرده‌های آبی اتاق خاتم', en: 'Green Palace: the khatam room\'s blue drapery' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.86, d: 0.3, h: 4.05 }, sources: ['places/saadabad-palace/refs/green-palace (051, 100, 105, 147, 160)'], budget: { tris: 7000 },
};
// at the wall's face under the opening's middle, looking along +z; w: half the pelmet; gap: half the slit between drawn curtains; tied: drawn back
export function drapery(B, { w = KH.pel, tied = false, gap = 0.03, top = KH.head, plain = null } = {}) {   // plain: { cloth, damask, fringe }: the same cut in another stuff, without the khatam pelmet (the dining room)
  const [BLUE, DAM, FR, SW] = plain ? [plain.cloth, plain.damask, plain.fringe, [plain.cloth, plain.damask]] : [0x5c707e, 0x627785, 0x80694a, [0x566a78, 0x687e8c]];
  const C = B.curtain, V = B.silk, T = B.cloth, K = plain ? B.wood.paint(0x5a3220) : B.khatam.paint(0xffffff), D = 0.2, y0 = top - 0.17;
  if (!plain) { kbox(K, -w, y0, 0, w, top - 0.03, D, { f: kuv('band', 0, 0.999) }, 0.014); kbox(K, -w - 0.03, top - 0.035, 0, w + 0.03, top, D + 0.03, {}, 0.013); kbox(K, -w - 0.012, y0 - 0.02, 0, w + 0.012, y0, D + 0.012, {}, 0.01);
  // the plaque: a crown-like shield; the flat scrolls to both sides
  { const P = [[-0.045, y0 - 0.02], [-0.085, top + 0.02], [-0.1, top + 0.12], [-0.05, top + 0.155], [0, top + 0.17], [0.05, top + 0.155], [0.1, top + 0.12], [0.085, top + 0.02], [0.045, y0 - 0.02]], u = kuv('plain'), z = D + 0.05; for (let i = 0; i < P.length - 1; i++) K.tri([0, top - 0.02, z + 0.02], [...P[i + 1], z], [...P[i], z], u[0], u[1], u[2]); K.quad([-0.045, y0 - 0.02, z], [0.045, y0 - 0.02, z], [0.045, y0, z + 0.01], [-0.045, y0, z + 0.01], u); B.paint.paint(0xcdbf9c).tube(P.map(([a, b]) => [a, b, z + 0.004]), 0.007, 4); }
  for (const s of [-1, 1]) { const q = (P) => P.map(([a, b]) => [s * a, top + b, D + 0.005]); kbar(K, q([[0.11, 0.02], [0.2, 0.075], [0.3, 0.05], [0.4, 0.02], [0.47, 0.05], [0.45, 0.085], [0.41, 0.065]]), [0.017, 0.02, 0.02, 0.018, 0.017, 0.014, 0.008], 6); kbar(K, q([[0.02, -0.2], [0.12, -0.235], [0.3, -0.2], [w * 0.6, -0.17], [w * 0.8, -0.205], [w, -0.21]]).map((p) => [p[0], p[1], D + 0.045]), 0.013, 5); }
  } else K.box(-w, top - 0.1, 0, w, top, D + 0.01);
  // the valance: five waves, the middle one deepest
  const W = w - 0.17, vz = D - 0.03, low = (t) => { const a = Math.abs(t), m = a < 0.27 ? 0.2 * Math.cos((a / 0.27) * 1.5708) : a < 0.62 ? 0.085 * Math.sin(((a - 0.27) / 0.35) * 3.1416) : 0.07 * Math.sin(((a - 0.62) / 0.38) * 3.1416); return top - 0.92 + 0.14 * (a > 0.27 ? a - 0.27 : 0) * -0.6 + 0.04 * (1 - a) - m; }, n = 48, line = [];
  V.paint(DAM); for (let i = 0; i < n; i++) { const a = (i / n) * 2 - 1, b = ((i + 1) / n) * 2 - 1, z = (t) => vz + 0.008 * Math.sin(t * 19); V.quad([a * W, low(a), z(a)], [b * W, low(b), z(b)], [b * W, y0, vz], [a * W, y0, vz], [[a * W, low(a)], [b * W, low(b)], [b * W, y0], [a * W, y0]]); line.push([a * W, low(a), z(a) + 0.008]); if (i === n - 1) line.push([W, low(1), z(1) + 0.008]); } T.paint(FR).tube(line, 0.013, 5);
  for (const s of [-1, 1]) {
    // a swag from the plaque to the tail, its folds gathered at both ends
    const nu = 14, nv = 12, Q = (i, j) => { const t = i / nu, k = j / nv, dip = Math.sin(t * Math.PI) ** 0.75, u = s * (0.04 + (W - 0.04) * t); return { p: [u, y0 - 0.0 - k * (0.04 + 0.23 * dip + 0.15 * t), D + 0.012 + 0.045 * Math.sin(k * 3.14) * dip + 0.013 * Math.sin(k * 30 + t * 2) * dip], t: [k * 0.42, t + 3] }; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j), Q(i, j)]; if (s < 0) q.reverse(); V.paint(SW[j % 2 ? 0 : 1]).quad(...q.map((e) => e.p), q.map((e) => e.t)); } T.paint(FR).tube(Array.from({ length: nu + 1 }, (_, i) => { const p = Q(i, nv).p; return [p[0], p[1], p[2] + 0.008]; }), 0.012, 5);
    // the tail: pleats, its foot cut on a slant
    const nt = 14, P = (t) => ({ u: s * (w - 0.015 - 0.27 * t), lo: KH.tail + (top - KH.head) + 0.55 * t ** 1.3, z: D + 0.012 + 0.018 * Math.sin(t * 25) }); for (let i = 0; i < nt; i++) { const a = P(i / nt), b = P((i + 1) / nt), q = [[b.u, b.lo, b.z], [a.u, a.lo, a.z], [a.u, y0, a.z], [b.u, y0, b.z]], uv = [[b.u, b.lo], [a.u, a.lo], [a.u, y0], [b.u, y0]]; if (s < 0) { q.reverse(); uv.reverse(); } V.paint(DAM).quad(...q, uv); T.paint(FR).tube([[a.u, a.lo, a.z + 0.006], [b.u, b.lo, b.z + 0.006]], 0.012, 5); } const e = P(1); T.tube([[e.u, e.lo, e.z + 0.006], [e.u, y0, e.z + 0.006]], 0.009, 4); const o = P(0); V.quad([o.u, o.lo, 0.02], [o.u, o.lo, o.z], [o.u, y0, o.z], [o.u, y0, 0.02], [[0, o.lo], [0.2, o.lo], [0.2, y0], [0, y0]]);
    // the curtain
    const tie = 0.98, e0 = w - 0.07, inner = (v) => (!tied ? gap + 0.05 * Math.max(0, 1 - v / 1.4) * (s > 0 ? 1 : 0.4) : v < tie ? e0 - 0.24 - 0.08 * (1 - v / tie) : 0.04 + (e0 - 0.28) * (1 - Math.min(1, (v - tie) / 2.0)) ** 1.35), NU = 34, NV = 16, hi = y0 - 0.05;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const F = (a, q) => { const t = a / NU, v = 0.03 + (hi - 0.03) * (q / NV), k = inner(v), near = tied ? Math.exp(-(((v - tie) / 0.35) ** 2)) : 0; return { p: [s * (e0 - (e0 - k) * t), v, 0.085 + 0.03 * (1 - 0.6 * near) * Math.sin(t * 40 + s + 0.3 * Math.sin(v * 1.7)) + 0.03 * near], t: [t * 0.9 + (s > 0 ? 0 : 5.3), v] }; }, q = [F(i, j), F(i + 1, j), F(i + 1, j + 1), F(i, j + 1)]; if (s > 0) q.reverse(); C.paint(BLUE).quad(...q.map((e) => e.p), q.map((e) => e.t)); }
    { const L = [], nn = 20; for (let i = 0; i <= nn; i++) { const t = i / nn, k = inner(0.13); L.push([s * (e0 - (e0 - k) * t), 0.13, 0.095 + 0.03 * Math.sin(t * 40 + s)]); } T.paint(FR).tube(L, 0.008, 4); }
    // knob, cord and tassels
    kbar(K, [[s * (w + 0.03), 1.08, 0.0], [s * (w + 0.03), 1.08, 0.1]], [0.028, 0.034], 8); B.paint.paint(0xb9aa86).lathe(s * (w + 0.03), 0.12, [[0, 1.04], [0.034, 1.06], [0.042, 1.08], [0.034, 1.1], [0, 1.12]], 10); if (tied) T.paint(0x86704a).tube([[s * (w + 0.02), 1.08, 0.1], [s * (e0 - 0.08), 1.0, 0.17], [s * (e0 - 0.26), 0.97, 0.15], [s * (e0 - 0.28), 1.0, 0.05]], 0.012, 5); T.paint(0x86704a).tube([[s * (w + 0.03), 1.07, 0.11], [s * (w + 0.045), 0.8, 0.08], [s * (w + 0.035), 0.55, 0.07]], 0.006, 4); for (const dy of [0, 0.09]) T.lathe(s * (w + 0.035 + dy * 0.2), 0.07, [[0.022, 0.38 + dy], [0.026, 0.42 + dy], [0.016, 0.5 + dy], [0.024, 0.53 + dy], [0.006, 0.57 + dy]], 8);
  }
}
export function build() { const g = solo((B) => { drapery(B, { tied: true }); }, 1.8); g.traverse((o) => { if (/khatam/.test(o.name)) o.material = khatam(env({ box: [-3, 0, -3, 3, 5, 3], ambK: 0.5, lamps: [[1, 3, 3, 8]] })); }); return g; }
