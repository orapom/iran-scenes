// The reception room's window dressing (green-palace-104, 106, 146, 159; white-palace-030): a carved head of scrolls with a crown in the middle, painted the silk's own sea green; under it two
// swags, a flat valance with a waved, fringed edge, a tail at each side; two curtains drawn back to cords. `only`: the head and valance without curtains (over the landing's door, 199).
import { solo } from '../../white-palace/rooms/props/kit.js';
import { REC_WIN as R } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-reception-drapery', name: { fa: 'پرده‌های سبز اتاق پذیرایی', en: 'Green Palace: the reception room\'s sea-green drapery' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.45, d: 0.35, h: 4.45 }, sources: ['places/saadabad-palace/refs/green-palace (104, 106, 146, 159)', 'places/saadabad-palace/refs/white-palace (030)'], budget: { tris: 5200 },
};
const TEAL = 0x3a585a, HEAD = 0x4b6b68, FRINGE = 0x7d7056;
// at the wall's face under the window's middle, looking along +z; y = 0 the floor
export function drapery(B, { w = R.pel, top = R.head, only = false } = {}) {
  const C = B.curtain, H = B.paint, T = B.cloth, D = 0.24, spiral = (u, v, r0, dir, t0, r) => { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, a = t0 + dir * t * 6.4, q = r0 * (1 - t * 0.78); return [u + Math.cos(a) * q, v + Math.sin(a) * q, D + 0.03]; }); H.tube(P, P.map((_, i) => r * (1 - i * 0.055)), 6); };
  // the head: end blocks, two rising scrolls a side, the crown
  H.paint(HEAD); for (const s of [-1, 1]) { H.box(Math.min(s * w, s * (w - 0.2)), top - 0.1, 0, Math.max(s * w, s * (w - 0.2)), top - 0.02, D + 0.05); H.box(Math.min(s * (w + 0.03), s * (w - 0.22)), top - 0.02, 0, Math.max(s * (w + 0.03), s * (w - 0.22)), top + 0.02, D + 0.08);
    H.tube([[s * (w - 0.2), top - 0.03, D + 0.02], [s * w * 0.68, top - 0.13, D + 0.02], [s * w * 0.45, top - 0.1, D + 0.02], [s * w * 0.28, top + 0.02, D + 0.02], [s * 0.12, top + 0.1, D + 0.02]], [0.045, 0.05, 0.05, 0.045, 0.04], 7); spiral(s * (w - 0.3), top + 0.03, 0.08, s, s > 0 ? 3.4 : -0.3, 0.032); spiral(s * w * 0.4, top + 0.0, 0.09, -s, s > 0 ? 0.6 : 2.5, 0.032); H.box(Math.min(s * 0.1, s * (w - 0.1)), top - 0.2, 0, Math.max(s * 0.1, s * (w - 0.1)), top - 0.08, D - 0.02); }
  for (let i = -2; i <= 2; i++) H.tube([[i * 0.03, top + 0.03, D + 0.03], [i * 0.065, top + 0.13, D + 0.05], [i * 0.075, top + 0.24 - Math.abs(i) * 0.025, D + 0.04]], [0.03, 0.036, 0.012], 6); H.box(-0.15, top - 0.03, 0, 0.15, top + 0.05, D + 0.04);
  // the flat valance and its waved edge
  const low = (t) => { const a = Math.abs(t); return top - 0.86 - (a < 0.2 ? 0.13 * Math.cos((a / 0.2) * 1.5708) : 0.05 * Math.abs(Math.sin(((a - 0.2) / 0.3) * 3.1416))); }, W = w - 0.16, n = 40, line = []; C.paint(TEAL);
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 - 1, b = ((i + 1) / n) * 2 - 1; C.ao = 0.95; C.quad([a * W, low(a), D - 0.02], [b * W, low(b), D - 0.02], [b * W, top - 0.1, D - 0.02], [a * W, top - 0.1, D - 0.02], [[0.3, low(a)], [0.3, low(b)], [0.3, top], [0.3, top]]); line.push([a * W, low(a), D - 0.01]); if (i === n - 1) line.push([W, low(1), D - 0.01]); } T.paint(FRINGE).tube(line, 0.02, 4);
  // two swags from the ends to the crown
  for (const s of [-1, 1]) { const nu = 12, nv = 7, Q = (i, j) => { const t = i / nu, k = j / nv, dip = Math.sin(t * Math.PI) ** 0.8, u = s * (0.06 + (W - 0.08) * t); return { p: [u, top - 0.08 + 0.05 * (1 - t) - k * (0.05 + 0.3 * dip + 0.16 * t), D + 0.05 * Math.sin(k * 3.14) * dip + 0.02 * Math.sin(k * 26) * dip], t: [k * 0.5, t * 1.2 + 3] }; }; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = [Q(i, j + 1), Q(i + 1, j + 1), Q(i + 1, j), Q(i, j)]; if (s < 0) q.reverse(); C.paint(0x426264).quad(...q.map((e) => e.p), q.map((e) => e.t), [0, 0.25, 1]); } T.paint(FRINGE).tube(Array.from({ length: nu + 1 }, (_, i) => { const p = Q(i, nv).p; return [p[0], p[1], p[2] + 0.01]; }), 0.018, 4); }
  // the tails, their inner edge cut on a slant
  for (const s of [-1, 1]) { const n2 = 7, tail = only ? top - 1.0 : R.tail, P = (t) => ({ u: s * (w - 0.34 * t), lo: tail + 0.75 * t ** 1.4, z: D + 0.02 + 0.03 * Math.sin(t * 21) }); for (let i = 0; i < n2; i++) { const a = P(i / n2), b = P((i + 1) / n2), q = [[b.u, b.lo, b.z], [a.u, a.lo, a.z], [a.u, top - 0.1, a.z], [b.u, top - 0.1, b.z]], uv = [[((i + 1) / n2) * 0.5, b.lo], [(i / n2) * 0.5, a.lo], [(i / n2) * 0.5, top], [((i + 1) / n2) * 0.5, top]]; if (s < 0) { q.reverse(); uv.reverse(); } C.paint(TEAL).quad(...q, uv, [0, 0, 1]); T.paint(FRINGE).tube([[a.u, a.lo, a.z + 0.01], [b.u, b.lo, b.z + 0.01]], 0.018, 4); } C.quad([s * w, tail, s > 0 ? D + 0.02 : 0], [s * w, tail, s > 0 ? 0 : D + 0.02], [s * w, top - 0.1, s > 0 ? 0 : D + 0.02], [s * w, top - 0.1, s > 0 ? D + 0.02 : 0]); }
  if (only) return;
  // the curtains
  const tie = 0.92, e0 = w - 0.1, inner = (v) => (v < tie ? e0 - 0.36 - 0.1 * (1 - v / tie) : 0.05 + (e0 - 0.41) * (1 - Math.min(1, (v - tie) / 2.5)) ** 1.3), NU = 14, NV = 18, hi = top - 0.3;
  for (const s of [-1, 1]) { for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const P = (a, q) => { const t = a / NU, v = 0.02 + (hi - 0.02) * (q / NV), e = inner(v), near = Math.exp(-(((v - tie) / 0.35) ** 2)); return { p: [s * (e0 - (e0 - e) * t), v, 0.11 + 0.045 * (1 - 0.6 * near) * Math.sin(t * 32 + s) + 0.04 * near], t: [t * 0.95 + (s > 0 ? 0 : 5.3), v] }; }; const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; if (s > 0) q.reverse(); C.paint(TEAL).quad(...q.map((x) => x.p), q.map((x) => x.t), [0, 0, 1]); }
    T.paint(0x7a6a4a).tube([[s * (w + 0.02), 1.3, 0.04], [s * (e0 - 0.16), tie + 0.06, 0.2], [s * (e0 - 0.4), tie + 0.02, 0.2], [s * (e0 - 0.44), tie + 0.08, 0.08]], 0.014, 5); T.lathe(s * (e0 - 0.3), 0.23, [[0.02, tie - 0.42], [0.034, tie - 0.36], [0.026, tie - 0.18], [0.03, tie - 0.12], [0.01, tie]], 7); B.wood.paint(0x4a2a1a).lathe(s * (w + 0.03), 0.03, [[0, 1.26], [0.045, 1.3], [0, 1.34]], 9); }
}
export function build() { return solo((B) => drapery(B), 2.0); }
