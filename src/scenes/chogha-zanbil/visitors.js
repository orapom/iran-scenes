// The keepers' things in today's ruin: thin iron posts with a slack line along the visitors' path (photo r28) and round the
// altars (w32, r01), and the iron grilles of the stair doors (r08, r18), standing open.
import { Mason, M } from './mason.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/visitors', name: { fa: 'میله‌ها، طناب‌ها و درهای نرده‌ای', en: 'Posts, lines and grilles for visitors' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 1.2, d: 0.1, h: 2.5 }, sources: ['NOTES.md#courts'], budget: { tris: 9000 },
};
// one slack line between two heads: a thin crossed ribbon
function slack(m, a, b, sag) {
  const n = 7, l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, px = -(b[2] - a[2]) / l, pz = (b[0] - a[0]) / l, r = 0.009, P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], T = [[0, 0], [1, 0], [1, 0.1], [0, 0.1]], o = { mat: M.reed };
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n);
    for (const s of [-1, 1]) { const v = [[p[0], p[1] - r, p[2]], [q[0], q[1] - r, q[2]], [q[0], q[1] + r, q[2]], [p[0], p[1] + r, p[2]]], N = [px * s, 0.3, pz * s]; m.quad(s > 0 ? v : v.reverse(), N, T, o); }
    const h = [[p[0] - px * r, p[1], p[2] - pz * r], [q[0] - px * r, q[1], q[2] - pz * r], [q[0] + px * r, q[1], q[2] + pz * r], [p[0] + px * r, p[1], p[2] + pz * r]]; m.quad(h, [0, 1, 0], T, o); m.quad([...h].reverse(), [0, -1, 0], T, o); }
}
// posts along a line of points; `y(x, z)` the ground, `lines` the heights of the ropes; posts lean a little, as they do there
export function roped(m, pts, y, R, lines = [0.78]) {
  const was = [m.quiet, m.dy]; m.quiet = true; m.dy = 0; let last = null;
  for (const [x, z] of pts) { const g = y(x, z), H = 0.86 + R() * 0.06; m.dy = g; m.at(x, z, R() * 90); m.box(-0.016, 0.016, -0.3, H, -0.016, 0.016, { mat: M.bitumen }); m.back(); m.dy = 0; const head = lines.map((k) => [x, g + k, z]); if (last) head.forEach((h, i) => slack(m, last[i], h, 0.05 + R() * 0.12)); last = head; }
  [m.quiet, m.dy] = was;
}
// a grille in a doorway of half-width w, its leaf swung inwards on the left jamb: frame, one bar across the middle, thin uprights
export function grille(m, z, y, w = 1.05, h = 2.5) {
  const q = m.quiet, o = { mat: M.bitumen }; m.quiet = true;
  for (const g of [-1, 1]) m.box(g * w - 0.03, g * w + 0.03, y, y + h, z - 0.03, z + 0.03, o); m.box(-w, w, y + h - 0.06, y + h, z - 0.03, z + 0.03, o);
  m.at(-w + 0.03, z, -82); const L = 2 * w - 0.12; for (const x of [0, L - 0.05]) m.box(x, x + 0.05, y + 0.05, y + h - 0.1, -0.02, 0.02, o); for (const k of [0.05, h * 0.52, h - 0.15]) m.box(0, L, y + k, y + k + 0.05, -0.02, 0.02, o);
  for (let i = 1; i < 9; i++) m.box(i * L / 9 - 0.008, i * L / 9 + 0.008, y + 0.08, y + h - 0.12, -0.008, 0.008, o); m.back(); m.quiet = q;
}
export function build() { const c = solo('today'), m = new Mason(c.feet, 5); grille(m, 0, 0); roped(m, [[1.6, 0.5], [4.6, 0.7], [7.6, 0.4]], () => 0, c.R); return m.mesh(c.brick, 'visitors'); }

// an information panel: a white plate aslant on a grey post with a concrete foot (photos r01, r08, w32); what is written on it is not shown, only its blocks
export function panel(m) {
  const q = m.quiet; m.quiet = true; m.box(-0.3, 0.3, -0.25, 0.09, -0.24, 0.24, { mat: M.stone }); m.box(-0.07, 0.07, 0.09, 1.0, -0.03, 0.03, { mat: M.stone, faces: 'EWSN' });
  const W = 0.44, zs = [0.2, -0.2], ys = [0.94, 1.14], l = Math.hypot(0.4, 0.2), n = [0, 0.4 / l, 0.2 / l], P = (x, t, d) => [x, ys[0] + (ys[1] - ys[0]) * t + n[1] * d, zs[0] + (zs[1] - zs[0]) * t + n[2] * d], plate = (x0, x1, t0, t1, d, mat) => m.quad([P(x0, t0, d), P(x1, t0, d), P(x1, t1, d), P(x0, t1, d)], n, [[x0, t0], [x1, t0], [x1, t1], [x0, t1]], { mat, foot: 0 });
  plate(-W, W, 0, 1, 0.03, M.gypsum); m.quad([P(-W, 1, 0), P(W, 1, 0), P(W, 0, 0), P(-W, 0, 0)], n.map((c) => -c), [[0, 0], [1, 0], [1, 0.4], [0, 0.4]], { mat: M.stone, ao: 0.8 });
  for (const [a, b, c] of [[[-W, 0], [W, 0], [0, -n[2], n[1]]], [[W, 1], [-W, 1], [0, n[2], -n[1]]], [[W, 0], [W, 1], [1, 0, 0]], [[-W, 1], [-W, 0], [-1, 0, 0]]]) m.quad([P(...a, 0), P(...b, 0), P(...b, 0.03), P(...a, 0.03)], c, [[0, 0], [1, 0], [1, 0.03], [0, 0.03]], { mat: M.gypsum });
  plate(-W + 0.05, -0.08, 0.3, 0.78, 0.032, M.stone); for (let i = 0; i < 6; i++) for (const [a, b] of [[-0.02, 0.17], [0.21, 0.39 - (i % 3) * 0.05]]) plate(a, b, 0.74 - i * 0.09, 0.765 - i * 0.09, 0.032, M.bitumen);
  m.quiet = q; m.each((g, f) => g.box(f, -0.3, 0.3, -0.24, 0.24, 0.09));
}
