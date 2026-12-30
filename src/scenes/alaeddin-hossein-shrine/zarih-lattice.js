// The zarih's lattice, measured on bl00 (170 px a cell) and bl17: thick level bars turned in close rings, slimmer uprights with a cone at each end and three beads, a ball of half the pitch where they cross (bl17 at 4000 px: 65 of 123), oval openings, twelve to a panel (0.0725 m). The sheet is reckoned, not painted: every pixel's height comes from the turned outlines, so its normals are those of round metal.
//   latticeSheet() -> { map, normal }   one cell, a crossing at each corner; alpha: metal or opening
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zarih-lattice', name: { fa: 'شبکهٔ گوی و ماسورهٔ ضریح', en: "The zarih's turned lattice" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.0725, d: 0.02, h: 0.0725 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#zarih-pass-23', 'reference photos bl00, bl17 (SOURCES.md)'], budget: { tris: 2, textures: 2 },
};
export const CELL = 0.0725;
const bead = (t, c, w, r) => { const d = (t - c) / w; return Math.abs(d) < 1 ? r * Math.sqrt(1 - d * d * 0.75) : 0; };
// half thickness along a bar, t from one crossing to the next
const level = (t) => { const q = Math.min(t, 1 - t); let r = 0.08; for (const c of [0.285, 0.335]) r = Math.max(r, bead(q, c, 0.026, 0.13 - (c - 0.285) * 0.3)); return Math.max(r, bead(q, 0.41, 0.05, 0.1), bead(q, 0.5, 0.04, 0.112)); };
const upright = (t) => { const q = Math.min(t, 1 - t); let r = 0.052; if (q < 0.38) r = 0.055 + 0.075 * Math.pow(Math.max(0, 1 - Math.max(0, q - 0.24) / 0.14), 1.4); return Math.max(r, bead(q, 0.5, 0.05, 0.098), bead(q, 0.41, 0.022, 0.092), bead(q, 0.265, 0.03, 0.135)); };
let KEPT = null;
export function latticeSheet() {
  if (KEPT) return KEPT; const N = 256, h = new Float32Array(N * N), a = new Float32Array(N * N), near = (v) => Math.min(v, 1 - v);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) / N, y = (j + 0.5) / N, dx = near(x), dy = near(y), rh = level(x), rv = upright(y), rb = 0.262, q = Math.hypot(dx, dy); let z = 0;
    if (dy < rh) z = Math.max(z, Math.sqrt(rh * rh - dy * dy)); if (dx < rv) z = Math.max(z, Math.sqrt(rv * rv - dx * dx)); if (q < rb) z = Math.max(z, Math.sqrt(rb * rb - q * q)); h[j * N + i] = z; a[j * N + i] = z > 0.004 ? 1 : 0; }
  const [c, g] = canvas(N, N), [c2, g2] = canvas(N, N), A = g.createImageData(N, N), B = g2.createImageData(N, N), at = (i, j) => h[((j + N) % N) * N + (i + N) % N];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, z = at(i, j), sx = (at(i + 1, j) - at(i - 1, j)) * N / 2, sy = (at(i, j + 1) - at(i, j - 1)) * N / 2, l = 1 / Math.hypot(Math.max(-4, Math.min(4, sx)), Math.max(-4, Math.min(4, sy)), 1);
    let low = 0; for (const [u, v] of [[7, 0], [-7, 0], [0, 7], [0, -7], [13, 0], [-13, 0], [0, 13], [0, -13]]) low += Math.max(0, at(i + u, j + v) - z); const o = Math.max(0.3, 1 - low * 2.4) * (0.55 + 0.45 * Math.min(1, z / 0.09));   // tarnish and shade in the grooves
    const up = 0.72 + 0.28 * Math.max(-1, Math.min(1, -sy * l * 1.3)); A.data[k] = 208 * o * up; A.data[k + 1] = 200 * o * up; A.data[k + 2] = 188 * o * up; A.data[k + 3] = a[j * N + i] * 255; B.data[k] = (0.5 - 0.5 * Math.max(-4, Math.min(4, sx)) * l) * 255; B.data[k + 1] = (0.5 + 0.5 * Math.max(-4, Math.min(4, sy)) * l) * 255; B.data[k + 2] = (0.5 + 0.5 * l) * 255; B.data[k + 3] = 255; }
  // the openings keep the metal's colour under their clear alpha, so that far off no pale or dark rim creeps in
  for (let k = 0; k < N * N * 4; k += 4) if (!A.data[k + 3]) { A.data[k] = 120; A.data[k + 1] = 118; A.data[k + 2] = 110; A.data[k + 3] = 1; }
  g.putImageData(A, 0, 0); g2.putImageData(B, 0, 0); const normal = tex(c2); normal.colorSpace = ''; return (KEPT = { map: tex(c), normal });
}
