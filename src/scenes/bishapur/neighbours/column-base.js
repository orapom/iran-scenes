// The madrasa's round stone bases (f113, f033, f099): a flattened globe on a square plinth cut from one block, 0.88 m the best kept. On the
// globe upright ribs, a line cut low, a moulding round the top; a band once written on, now worn past reading, so it stays a plain band. On the
// plinth's sides a row of small blind arches.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../site.js';
import { cl, ss } from './plan.js';

export const meta = {
  id: 'bishapur/madrasa-column-base', name: { fa: 'پایه‌ستون گوی‌شکل مدرسه', en: 'Bulbous column base of the madrasa' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 0.88, d: 0.88, h: 0.74 },
  sources: ['f113', 'f033', 'f099', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 9000 },
};

// w: the plinth's side, wear 0 (sharp) to 1 (a lump)
export function columnBase({ w = 0.88, wear = 0.15, seed = 1 } = {}) {
  const P = [], C = [], I = [], k = w / 0.88, H = 0.3 * k, v = (x, y, z, c) => { P.push(x, y, z); C.push(c, c * 0.95, c * 0.85); return P.length / 3 - 1; };
  const grid = (n, m, f, flip) => { const b = P.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) v(...f(i / n, j / m)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j, c = a + m + 1; flip ? I.push(a, a + 1, c, c, a + 1, c + 1) : I.push(a, c, a + 1, c, c + 1, a + 1); } };
  const chip = (x, y, z) => (fbm(x * 9 + seed, z * 9 + y * 7, 3) - 0.5) * (0.018 + 0.07 * wear);
  // ---- the plinth: four sides with their arches, the top
  const h = w / 2, N = 5, corner = (t) => ss(0.035 + 0.1 * wear, 0, Math.min(t, 1 - t) * w) * (0.012 + 0.07 * wear * (0.5 + fbm(seed * 3 + t * 4, 2, 2)));
  for (let s = 0; s < 4; s++) { const c = [1, 0, -1, 0][s], q = [0, 1, 0, -1][s]; grid(50, 14, (t, y) => {
    const a = (t * (N + 0.4) - 0.2), f = a - Math.floor(a) - 0.5, in_ = a > 0 && a < N, yy = y * H, r = 0.34, top = 0.62 + Math.sqrt(Math.max(0, 1 - (f / r) ** 2)) * 0.18, hit = in_ && Math.abs(f) < r && y > 0.2 && y < top, e = h - corner(t) - ss(0.93, 1, y) * 0.014 - (hit ? 0.024 * (1 - wear * 0.9) : 0) + chip(t * w * c, yy, t * w * q + s), x = (t - 0.5) * w * (1 - 2 * corner(t) / w);
    return [e * c - x * q, yy - 0.12 * (y === 0), e * q + x * c, (hit ? 0.55 + 0.35 * wear : 0.98) * (0.72 + 0.28 * ss(0, 0.35, y)) * (0.86 + fbm(x * 6 + s * 5, yy * 9 + seed, 2) * 0.28)]; }, true); }
  grid(16, 16, (a, b) => { const x = (a - 0.5) * w * 0.985, z = (b - 0.5) * w * 0.985, d = Math.hypot(x, z) / (0.29 * k); return [x, H + chip(x, 0, z) * 0.6 - corner(a) * 0.5 - corner(b) * 0.5, z, 0.55 + 0.45 * ss(0.9, 1.5, d)]; }, true);
  // ---- the globe
  const pr = [[0.262, 0], [0.275, 0.02], [0.262, 0.035], [0.3, 0.085], [0.322, 0.13], [0.316, 0.137], [0.325, 0.146], [0.335, 0.2], [0.335, 0.24], [0.322, 0.29], [0.292, 0.335], [0.25, 0.372], [0.212, 0.392], [0.206, 0.4], [0.222, 0.408], [0.222, 0.428], [0.204, 0.438], [0.165, 0.441], [0.0, 0.43]], M = 96;
  const at = (q) => { const g = q * (pr.length - 1), i = Math.min(pr.length - 2, Math.floor(g)), f = g - i; return [pr[i][0] + (pr[i + 1][0] - pr[i][0]) * f, pr[i][1] + (pr[i + 1][1] - pr[i][1]) * f]; };
  grid(M, 34, (a, q) => {
    const t = a * 6.28318, [r0, y0] = at(q), c = Math.cos(t), s = Math.sin(t), body = ss(0.146, 0.17, y0) * ss(0.385, 0.35, y0), rib = Math.pow(Math.abs(Math.cos(t * 14)), 5) * body * (1 - ss(0.27, 0.3, y0)), band = ss(0.292, 0.297, y0) * ss(0.345, 0.34, y0), dent = Math.max(0, fbm(c * 1.6 + seed * 2, s * 1.6 + y0 * 4, 3) - 0.5) * wear * 0.36;
    const r = r0 * (1 - (rib * 0.045 + band * 0.02) * (1 - wear)) - dent * r0 + chip(c * 0.33, y0 * 1.4, s * 0.33) * (r0 > 0.1 ? 0.7 : 0);
    return [c * r * k, H + y0 * k * (1 - dent * 0.4), s * r * k, (0.93 - rib * 0.42 * (1 - wear) - band * 0.12) * (0.6 + 0.4 * ss(0, 0.1, y0)) * (0.8 + fbm(c * 3 + seed, s * 3 + y0 * 5, 3) * 0.4)];
  }, true);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C.map((x) => cl(x, 0, 1.3)), 3)); g.setIndex(I); const o = mergeVertices(g, 1e-4); o.computeVertexNormals(); return o;
}
export function build(ctx = {}) { return new Mesh(columnBase(), ctx.mat); }
