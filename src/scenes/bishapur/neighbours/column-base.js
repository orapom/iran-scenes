// The madrasa's round stone bases (f113, f033, f099): a flattened globe as wide as the square plinth under it, both cut from one block, 0.6 m. On the
// globe broad upright panels, a line cut low, two lines under the top; what was written there is worn past reading, so no letter is shown. On the
// plinth's sides a row of small blind arches.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../site.js';
import { cl, ss } from './plan.js';

export const meta = {
  id: 'bishapur/madrasa-column-base', name: { fa: 'پایه‌ستون گوی‌شکل مدرسه', en: 'Bulbous column base of the madrasa' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 0.63, d: 0.63, h: 0.6 },
  sources: ['f113', 'f033', 'f099', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 27000 },
};

// w: the plinth's side, wear 0 (sharp) to 1 (a lump)
export function columnBase(o) { const it = steps(o); let q; while (!(q = it.next()).done); return q.value; }
// (in steps, for who builds while somebody looks on)
export function* steps({ w = 0.63, wear = 0.15, seed = 1 } = {}) {
  const P = [], C = [], I = [], k = w / 0.88, H = 0.3 * k * (wear > 0.2 ? 0.74 : 1), v = (x, y, z, c) => { P.push(x, y, z); C.push(c, c * 0.95, c * 0.85); return P.length / 3 - 1; };
  const grid = function* (n, m, f, flip) { const b = P.length / 3; for (let i = 0; i <= n; i++) { for (let j = 0; j <= m; j++) v(...f(i / n, j / m)); if (i % 10 === 9) yield; } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = b + i * (m + 1) + j, c = a + m + 1; flip ? I.push(a, a + 1, c, c, a + 1, c + 1) : I.push(a, c, a + 1, c, c + 1, a + 1); } };
  const chip = (x, y, z) => (fbm(x * 9 + seed, z * 9 + y * 7, 3) - 0.5) * (0.018 + 0.07 * wear);
  // ---- the plinth: four sides with their arches, the top
  const h = w / 2, N = 5, corner = (t) => ss(0.035 + 0.1 * wear, 0, Math.min(t, 1 - t) * w) * (0.012 + 0.07 * wear * (0.5 + fbm(seed * 3, 2, 2)));
  for (let s = 0; s < 4; s++) { const c = [1, 0, -1, 0][s], q = [0, 1, 0, -1][s]; yield* grid(50, 14, (t, y) => {
    const a = (t * (N + 0.4) - 0.2), f = a - Math.floor(a) - 0.5, in_ = a > 0 && a < N, gone = cl(wear * 0.9 + (fbm(Math.floor(a) * 7.3 + s * 11 + seed, 3, 2) - 0.42) * 1.5), yy = y * H, r = 0.34, top = 0.62 + Math.sqrt(Math.max(0, 1 - (f / r) ** 2)) * 0.18, hit = in_ && Math.abs(f) < r && y > 0.2 && y < top, e = h - corner(t) - ss(0.93, 1, y) * 0.014 - (hit ? 0.019 * (1 - gone) : 0) + chip(t * w * c, yy, t * w * q + s) * ss(0, 0.08, Math.min(t, 1 - t)), x = (t - 0.5) * w * (1 - 2 * corner(t) / w);
    return [e * c - x * q, yy - 0.12 * (y === 0), e * q + x * c, (hit ? 0.66 + 0.3 * gone : 0.98) * (0.72 + 0.28 * ss(0, 0.35, y)) * (0.86 + fbm(x * 6 + s * 5, yy * 9 + seed, 2) * 0.28)]; }, true); }
  yield* grid(16, 16, (a, b) => { const x = (a - 0.5) * w * 0.985, z = (b - 0.5) * w * 0.985, d = Math.hypot(x, z) / (0.38 * k); return [x, H + chip(x, 0, z) * 0.6 - corner(a) * 0.5 - corner(b) * 0.5, z, 0.55 + 0.45 * ss(0.9, 1.5, d)]; }, true);
  // ---- the globe
  const pr = [[0.262, 0], [0.275, 0.02], [0.262, 0.035], [0.3, 0.085], [0.322, 0.13], [0.316, 0.137], [0.325, 0.146], [0.335, 0.2], [0.335, 0.24], [0.322, 0.29], [0.292, 0.335], [0.255, 0.372], [0.228, 0.39], [0.219, 0.4], [0.22, 0.408], [0.214, 0.424], [0.196, 0.434], [0.16, 0.438], [0.0, 0.43]], M = 180;
  const at = (q) => { const g = q * (pr.length - 1), i = Math.min(pr.length - 2, Math.floor(g)), f = g - i; return [pr[i][0] + (pr[i + 1][0] - pr[i][0]) * f, pr[i][1] + (pr[i + 1][1] - pr[i][1]) * f]; };
  yield* grid(M, 60, (a, q) => {
    // (f113: some ten broad upright panels with worn arches in them between shallow grooves, a cut line low down with short deep slots, two lines under the rim; black crust on the weather side)
    // (its roughness by angle and height: laid on by x and z + y it ran round the globe in slanting bands)
    const t = a * 6.28318, [r0, y0] = at(q), c = Math.cos(t), s = Math.sin(t), up = ss(0.15, 0.2, y0) * ss(0.4, 0.37, y0), pn = t / 6.28318 * 10, fr = pn - Math.floor(pn) - 0.5, id = Math.floor(pn) * 3.7 + seed, soft = fbm(id, y0 * 9, 2), groove = ss(0.4, 0.5, Math.abs(fr)) * up * (0.45 + soft), nich = Math.abs(fr) < 0.27 ? 0.27 + 0.055 * Math.sqrt(1 - (fr / 0.27) ** 2) : 0, arch = ss(0.27, 0.23, Math.abs(fr)) * ss(0.2, 0.215, y0) * ss(nich, nich - 0.014, y0) * ss(0.25, 0.5, soft) * 0.9;
    const low = ss(0.012, 0.004, Math.abs(y0 - 0.172)) * ss(0.33, 0.27, Math.abs(fr)) * (soft > 0.36 ? 1 : 0.25), rim = ss(0.006, 0.002, Math.abs(y0 - 0.352)) + ss(0.006, 0.002, Math.abs(y0 - 0.372)), dent = Math.max(0, fbm(c * 1.6 + seed * 2, s * 1.6 + y0 * 4, 3) - 0.5) * wear * 0.36, k1 = 1 - wear;
    const r = r0 * (1 - (groove * 0.05 + arch * 0.03 + low * 0.045 + rim * 0.018) * k1) - dent * r0 + (fbm(t * 3.2 + seed, y0 * 13, 3) - 0.5) * (0.016 + 0.06 * wear) * (r0 > 0.1 ? 1 : 0), crust = ss(0.5, 0.62, fbm(c * 1.5 + seed, s * 1.5 + y0 * 3, 4) + 0.14 * c) * ss(0.12, 0.24, y0) * (0.4 + 0.6 * ss(0.4, 0.55, fbm(t * 9, y0 * 34, 2)));
    return [c * r * k * 1.33, H + y0 * k * 1.2 * (1 - dent * 0.4), s * r * k * 1.33, (0.97 - (groove * 0.28 + arch * 0.16 + low * 0.45 + rim * 0.2) * k1) * (1 - crust * 0.5) * (0.6 + 0.4 * ss(0, 0.1, y0)) * (0.82 + fbm(t * 2.1 + seed, y0 * 8, 3) * 0.36)];
  }, true);
  yield; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C.map((x) => cl(x, 0, 1.3)), 3)); g.setIndex(I); const o = mergeVertices(g, 1e-4); o.computeVertexNormals(); return o;
}
export function build(ctx = {}) { return new Mesh(columnBase(), ctx.mat); }
