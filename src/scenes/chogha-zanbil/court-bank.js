// The worn earth bank that closes the sunken courts on the west today, where no wall stands: the plain has slumped down to the old paving.
// The plan draws no edge here, only thin lines of height (NOTES.md#ravines); its slope and roughness are inferred.
import { HOLLOW, inside } from './plan.js';
import { simplex2 } from './noise.js';
import { Mason, M } from './mason.js';
import { masonry } from './masonry-material.js';
import { solo } from './solo.js';

export const meta = {
  id: 'chogha-zanbil/court-bank', name: { fa: 'شیب خاکی باختر حیاط‌ها', en: 'Earth bank west of the courts' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 32, d: 145, h: 1.6 }, sources: ['NOTES.md#ravines'], budget: { tris: 6000 },
};
const n = simplex2(616);
export function courtBank(m, L) {
  const i0 = HOLLOW.findIndex(([x, z]) => x === -71 && z === 72.6), P = [HOLLOW[i0 - 1], ...HOLLOW.slice(i0)], C = [], q = m.quiet; m.quiet = true;
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 0.8)); for (let j = 0; j < k; j++) C.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } C.push(P[P.length - 1]);
  const T = [-0.35, 0.04, 0.35, 0.6, 0.8, 1], rows = C.map(([x, z], i) => { const a = C[Math.max(0, i - 3)], b = C[Math.min(C.length - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if (!inside(HOLLOW, x + nx, z + nz)) { nx = -nx; nz = -nz; }
    const w = 2.0 + 0.7 * n(x * 0.11, z * 0.11) + 0.35 * n(x * 0.5, z * 0.5), y = L.land(x, z); return T.map((t) => { const X = x + nx * w * t, Z = z + nz * w * t, e = t < 0 ? y + 0.02 : y * (1 - t) ** 1.25; return [X, t < 0.05 ? L.land(X, Z) + 0.03 : t === 1 ? -0.03 : e + 0.13 * n(X * 0.9, Z * 0.9) * (1 - t) - 0.1 * Math.max(0, n(x * 0.45, z * 0.45 + 5)) * t, Z]; }); });
  const N = (i, j) => { const a = rows[Math.max(0, i - 1)][j], b = rows[Math.min(rows.length - 1, i + 1)][j], c = rows[i][Math.max(0, j - 1)], d = rows[i][Math.min(T.length - 1, j + 1)], u = b.map((v, k) => v - a[k]), v = d.map((e, k) => e - c[k]); let k = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...k) || 1, g = k[1] < 0 ? -1 / l : 1 / l; return k.map((e) => e * g); };
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < T.length; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], p = c.map(([a, b]) => rows[a][b]), A = p[1].map((v, k) => v - p[0][k]), B = p[2].map((v, k) => v - p[0][k]), up = A[2] * B[0] - A[0] * B[2]; if (up < 0) { c.reverse(); p.reverse(); } m.quad(p, c.map(([a, b]) => N(a, b)), p.map((v) => [v[0] + v[2], v[1]]), { mat: M.mud, foot: -9, ao: 1 }); }
  m.quiet = q;
}
export function build() { const c = solo('today'), m = new Mason(c.feet, 46); courtBank(m, c.L); return m.mesh(c.brick ?? masonry({ age: 1 }), 'court-bank'); }
