// The tiger skin on the resting room's carpet (white-palace-087, 097, 164, 199): the flat hide with legs and tail spread, striped, a dark felt edge showing round it, the
// head raised at one end.
import { solo } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-tiger-skin', name: { fa: 'پوست ببر', en: 'White Palace: tiger skin' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.5, d: 2.7, h: 0.22 },
  sources: ['places/saadabad-palace/refs/white-palace (087, 097, 164, 199)'], budget: { tris: 6000 },
};
// (its flat pieces are wound downwards: the light turns the normal of a back face)
// half its width along the length: s = 0 the neck ... 1 the root of the tail (metres)
const W = [[0, 0.13], [0.08, 0.2], [0.2, 0.3], [0.35, 0.3], [0.5, 0.31], [0.66, 0.33], [0.82, 0.31], [0.93, 0.2], [1, 0.07]], half = (s) => { for (let i = 1; i < W.length; i++) if (s <= W[i][0]) { const [a, p] = W[i - 1], [b, q] = W[i], t = (s - a) / (b - a), e = t * t * (3 - 2 * t); return p + (q - p) * e; } return 0.05; };
const mix = (a, b, t) => [16, 8, 0].reduce((o, k) => o | (Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k), 0);
function tone(x, z, e) { const st = Math.sin(z * 62 + 1.6 * Math.sin(Math.abs(x) * 9 + z * 5) + Math.abs(x) * 7), cut = 0.62 + 0.3 * Math.sin(Math.abs(x) * 21 + Math.floor(z * 9.87) * 2.1), base = mix(0xa58458, 0xbcab88, Math.min(1, e * e * 1.1)); return st > cut ? 0x241710 : base; }
export function tigerSkin(B) {
  const S = B.fabric, D = B.cloth, L = 1.5, z0 = -0.72, y = 0.03, N = 150, K = 26, line = (pts, w0, w1, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const P = (a, b, o = 0) => { const t = a / n, k = t * (pts.length - 1), q = Math.min(pts.length - 2, Math.floor(k)), f = k - q, p = pts[q].map((v, c) => v + (pts[q + 1][c] - v) * f), dx = pts[q + 1][0] - pts[q][0], dz = pts[q + 1][1] - pts[q][1], l = Math.hypot(dx, dz), w = w0 + (w1 - w0) * t + o, u = (b / 6) * 2 - 1; return [p[0] - (dz / l) * w * u, y + 0.004 - (o ? 0.008 : 0), p[1] + (dx / l) * w * u]; }; const g = i / n; S.paint(Math.sin(g * n * 1.25 + Math.abs(j - 2.5) * 0.4) > 0.62 ? 0x241710 : mix(0xa58458, 0xbcab88, 0.25 + 0.6 * Math.abs(j - 2.5) / 2.5)); S.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), undefined, [0, -1, 0]); if (!j) { D.paint(0x15110f); D.quad(P(i, 0, 0.035), P(i + 1, 0, 0.035), P(i + 1, 6, 0.035), P(i, 6, 0.035), undefined, [0, -1, 0]); } } };
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, h0 = half(a), h1 = half(b); for (let j = 0; j < K; j++) { const u = (j / K) * 2 - 1, v = ((j + 1) / K) * 2 - 1, P = (h, w, s) => [h * w, y + 0.012 * (1 - w * w), z0 + L * s]; S.paint(tone(h0 * (u + v) / 2, z0 + L * a, Math.abs(u + v) / 2)); S.quad(P(h0, u, a), P(h0, v, a), P(h1, v, b), P(h1, u, b), undefined, [0, -1, 0]); } D.paint(0x15110f).quad([-h0 - 0.035, y - 0.006, z0 + L * a], [h0 + 0.035, y - 0.006, z0 + L * a], [h1 + 0.035, y - 0.006, z0 + L * b], [-h1 - 0.035, y - 0.006, z0 + L * b], undefined, [0, -1, 0]); }
  for (const s of [-1, 1]) { line([[s * 0.2, -0.46], [s * 0.48, -0.6], [s * 0.74, -0.72]], 0.13, 0.075, 22); line([[s * 0.2, 0.5], [s * 0.5, 0.66], [s * 0.76, 0.86]], 0.14, 0.07, 24); } line([[0, 0.76], [0.04, 1.1], [-0.05, 1.45], [0.06, 1.72]], 0.055, 0.03, 34);
  // the head: a rounded block, muzzle, ears
  const H = (cx, cy, cz, rx, ry, rz, hex) => { S.paint(hex); const n = 12; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const P = (a, b) => { const t = (a / n) * 6.2832, f = (b / 7) * 3.1416; return [cx + Math.sin(f) * Math.cos(t) * rx, cy + Math.cos(f) * ry, cz + Math.sin(f) * Math.sin(t) * rz]; }; if (hex === 0xa58458) S.paint((i + j * 2) % 5 ? 0xa58458 : 0x241710); S.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)); } };
  H(0, 0.12, -0.8, 0.145, 0.105, 0.15, 0xa58458); H(0, 0.085, -0.93, 0.08, 0.06, 0.075, 0xe6dac2); H(0, 0.108, -0.995, 0.022, 0.016, 0.016, 0x3a2420); for (const s of [-1, 1]) { H(s * 0.1, 0.215, -0.75, 0.034, 0.036, 0.016, 0x2a1c14); H(s * 0.062, 0.155, -0.92, 0.015, 0.013, 0.012, 0x17120a); }
}
export function build() { return solo(tigerSkin, 1.2); }
