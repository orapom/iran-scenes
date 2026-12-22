// The seats of the family's hall, all in one blue and green chintz (white-palace-086, 089, 172): two buttoned sofas and two small armchairs with backs that sweep round into the
// arms, two low slipper chairs with rolled backs; corded edges, a deep fringe to the floor. Sizes from the solved cameras (+-10 %).
import { solo, shade } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-chintz-seats', name: { fa: 'مبل‌های گلدار نشیمن خانواده', en: 'White Palace: chintz seats of the family hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.2, d: 0.95, h: 0.95 }, sources: ['places/saadabad-palace/refs/white-palace (086, 089, 172)'], budget: { tris: 5200 },
};
const FR = 0x39453a, CORD = 0x4a5846;
const fringe = (B, pts, h = 0.2) => { const F = B.drape; F.paint(FR); let L = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); F.quad([a[0], 0.012, a[1]], [b[0], 0.012, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], [[L, 0], [L + l, 0], [L + l, h], [L, h]]); L += l; } };
// n seats; the back is one padded shell on a superellipse, buttoned
export function tubSofa(B, n = 3) {
  const a = n * 0.31 + 0.15, d = 0.42, C = B.blueflat, y0 = 0.2, N = 18 + n * 8, V = 8; shade(B, a + 0.22, 0.66, 0.95, 0.024);
  const at = (t, v, k) => { const q = t * 1.95, s = Math.sin(q), e = Math.cos(q), X = Math.sign(s) * Math.abs(s) ** 0.5, Z = e > 0 ? -(Math.abs(e) ** 0.5) * d : Math.abs(e) ** 0.8 * d * 1.7, top = 0.9 + 0.05 * Math.cos(t * 3) - 0.27 * Math.max(0, Math.abs(t) - 0.35) ** 1.1, th = 0.15 * Math.max(0.12, Math.sin(Math.min(0.96, 0.35 + v * 0.75) * 3.1416)) ** 0.6, m = k ? 1 : 1 - th / a, mz = k ? 1 : 1 - th / d, but = k ? 0 : 0.016 * Math.cos(t * N * 0.9) * Math.sin(v * 12); return [X * (a * m + 0.05 * v) + 0, y0 + (top - y0) * v + (v === 1 ? 0.02 : 0), Z * mz - 0.07 * v + but]; };
  C.paint(0xffffff); for (const k of [0, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < V; j++) { const t0 = -1 + (2 * i) / N, t1 = -1 + (2 * (i + 1)) / N, q = [at(t0, j / V, k), at(t1, j / V, k), at(t1, (j + 1) / V, k), at(t0, (j + 1) / V, k)], L = a * 1.9, uv = [[t0 * L, q[0][1]], [t1 * L, q[1][1]], [t1 * L, q[2][1]], [t0 * L, q[3][1]]]; if (k) { q.reverse(); uv.reverse(); } C.ao = k ? 0.85 : 0.8 + 0.2 * (j / V); C.quad(...q, uv); }
  C.ao = 1; for (const s of [-1, 1]) for (let j = 0; j < V; j++) { const q = [at(s, j / V, 1), at(s, j / V, 0), at(s, (j + 1) / V, 0), at(s, (j + 1) / V, 1)]; if (s < 0) q.reverse(); C.quad(...q, q.map((p) => [p[2], p[1]])); }
  const W = B.cloth; W.paint(CORD); for (const k of [0, 1]) W.tube(Array.from({ length: N + 1 }, (_, i) => at(-1 + (2 * i) / N, 1, k)), 0.012, 5); for (const s of [-1, 1]) W.tube(Array.from({ length: 6 }, (_, j) => at(s, j / 5, 1)), 0.012, 5);
  const f = d + 0.05, w = (2 * a - 0.22) / n; C.paint(0xf2f2ee); C.box(-a + 0.06, 0.16, -d + 0.05, a - 0.06, 0.33, f, 'y'); for (let i = 0; i < n; i++) C.cushion(-a + 0.11 + i * w, 0.31, -d + 0.1, -a + 0.1 + (i + 1) * w, 0.46, f + 0.01, 0.05); W.tube([[-a + 0.05, 0.33, f + 0.005], [a - 0.05, 0.33, f + 0.005]], 0.01, 5);
  const back = Array.from({ length: 13 }, (_, i) => { const p = at(1 - (2 * i) / 12, 0, 1); return [p[0] * 1.005, p[2] - 0.005]; }); fringe(B, [[-a + 0.04, f + 0.01], [a - 0.04, f + 0.01], ...back, [-a + 0.04, f + 0.01]]);
}
export const tubArm = (B) => tubSofa(B, 1);
export function slipper(B) {
  const a = 0.31, C = B.blueflat, W = B.cloth; shade(B, 0.46, 0.48, 0.95, 0.024); C.paint(0xffffff); C.box(-a, 0.17, -0.3, a, 0.34, 0.33, 'y'); C.cushion(-a, 0.32, -0.3, a, 0.46, 0.34, 0.05);
  // the back: a slab that leans and rolls over at the top
  const prof = [[0.36, -0.2], [0.55, -0.23], [0.75, -0.27], [0.9, -0.31], [0.98, -0.36], [1.0, -0.42], [0.96, -0.47], [0.89, -0.465], [0.8, -0.42], [0.6, -0.375], [0.3, -0.34], [0.17, -0.33]]; let L = 0; for (let i = 1; i < prof.length; i++) { const [p, q] = [prof[i - 1], prof[i]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); C.quad([-a, p[0], p[1]], [a, p[0], p[1]], [a, q[0], q[1]], [-a, q[0], q[1]], [[-a, L], [a, L], [a, L + l], [-a, L + l]]); L += l; } for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const j = prof.length - 1 - i, q = [prof[i], prof[j], prof[j - 1], prof[i + 1]].map(([y, z]) => [s * a, y, z]); if (s > 0) C.quad(...q, q.map((p) => [p[2], p[1]])); else C.quad(q[3], q[2], q[1], q[0], [q[3], q[2], q[1], q[0]].map((p) => [p[2], p[1]])); W.paint(CORD); }
  for (const s of [-1, 1]) W.tube(prof.map(([y, z]) => [s * a, y, z]), 0.009, 5); fringe(B, [[-a, 0.34], [a, 0.34], [a, -0.335], [-a, -0.335], [-a, 0.34]]);
}
export function build() { return solo((B) => { B.blueflat = B.chintzflat; tubSofa(B, 3); }, 1.4); }
