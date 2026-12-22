// The mesh builder of the rooms: geo.js's Soup with a colour per vertex and a movable frame, so a chair or a mirror is
// written at its own origin and set where it stands. All of it ends in the palace's frame (the rooms' light needs that).
import { BufferGeometry, Float32BufferAttribute, Color, Mesh } from 'three';
import { Soup } from '../geo.js';

const cache = new Map();
export const col = (hex) => { let c = cache.get(hex); if (!c) { const k = new Color(hex); cache.set(hex, c = [k.r, k.g, k.b]); } return c; };
export class Room extends Soup {
  constructor() { super(); this.c = []; this.tint = [1, 1, 1]; this.fr = []; this.m = null; }
  paint(hex) { this.tint = col(hex); return this; }
  // draw what fn draws in a frame standing at (x, y, z), turned by ry about y (0: its front looks along +z), scaled by s
  at(x, y, z, ry, fn, s = 1) { const o = this.m, c = Math.cos(ry) * s, n = Math.sin(ry) * s, q = [c, n, x, y, z, s];
    this.m = o ? [o[0] * c - o[1] * n, o[0] * n + o[1] * c, o[0] * x + o[1] * z + o[2], y * o[5] + o[3], -o[1] * x + o[0] * z + o[4], s * o[5]] : q; fn(this); this.m = o; return this; }
  tri(a, b, c, ua = [0, 0], ub = [1, 0], uc = [0, 1], n = undefined) {
    const i = this.p.length; super.tri(a, b, c, ua, ub, uc, n); const [r, g, e] = this.tint; this.c.push(r, g, e, r, g, e, r, g, e);
    const M = this.m; if (M) { const P = this.p, N = this.n, m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5]; for (let k = i; k < i + 9; k += 3) { const x = P[k], z = P[k + 2]; P[k] = m0 * x + m1 * z + m2; P[k + 1] = P[k + 1] * m5 + m3; P[k + 2] = -m1 * x + m0 * z + m4;
      const u = N[k], w = N[k + 2]; N[k] = (m0 * u + m1 * w) / m5; N[k + 2] = (-m1 * u + m0 * w) / m5; } }
    return this;
  }
  // a round bar along a line of points [x, y, z], radius r (a number or one per point)
  tube(pts, r, seg = 6) {
    const N = pts.length, R = (i) => (Array.isArray(r) ? r[i] : r), ring = []; let ref = null;
    for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], d = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
      if (!ref) ref = Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]; const u = nrm(crs(ref, d)), v = crs(d, u); ref = v; const q = [];
      for (let k = 0; k < seg; k++) { const t = (k / seg) * 6.28318, c = Math.cos(t), s = Math.sin(t), n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; q.push([[pts[i][0] + n[0] * R(i), pts[i][1] + n[1] * R(i), pts[i][2] + n[2] * R(i)], n]); } ring.push(q); }
    for (let i = 0; i < N - 1; i++) for (let k = 0; k < seg; k++) { const j = (k + 1) % seg, A = ring[i][k], B = ring[i][j], C = ring[i + 1][j], D = ring[i + 1][k]; this.quad(A[0], B[0], C[0], D[0], [[k * 0.02, i * 0.05], [j * 0.02, i * 0.05], [j * 0.02, i * 0.05 + 0.05], [k * 0.02, i * 0.05 + 0.05]], [A[1], B[1], C[1], D[1]]); }
    return this;
  }
  // a bulging cushion: a box whose faces swell (upholstery); up: how far the top rises in the middle
  cushion(x0, y0, z0, x1, y1, z1, r = 0.05, n = 6) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, hz = (z1 - z0) / 2, S = (v) => Math.sign(v) * (1 - (1 - Math.abs(v)) ** 1.7);
    const pt = (x, y, z) => { const e = 5, L = (Math.abs(x) ** e + Math.abs(y) ** e + Math.abs(z) ** e) ** (1 / e), k = 1 / L; const q = [x * k, y * k, z * k]; const g = nrm([Math.sign(q[0]) * Math.abs(q[0]) ** (e - 1) / hx, Math.sign(q[1]) * Math.abs(q[1]) ** (e - 1) / hy, Math.sign(q[2]) * Math.abs(q[2]) ** (e - 1) / hz]); return [[cx + q[0] * (hx + r * 0.2), cy + q[1] * (hy + r * 0.2), cz + q[2] * (hz + r * 0.2)], g]; };
    const face = (f, U, W) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const g = (a, b) => f(S(-1 + (2 * a) / n), S(-1 + (2 * b) / n)), q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)].map((p) => pt(...p)), uv = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [(a / n) * U, (b / n) * W]); this.quad(q[0][0], q[1][0], q[2][0], q[3][0], uv, q.map((v) => v[1])); } };
    face((a, b) => [1, b, -a], 2 * hz, 2 * hy); face((a, b) => [-1, b, a], 2 * hz, 2 * hy); face((a, b) => [a, 1, -b], 2 * hx, 2 * hz); face((a, b) => [a, -1, b], 2 * hx, 2 * hz); face((a, b) => [a, b, 1], 2 * hx, 2 * hy); face((a, b) => [-a, b, -1], 2 * hx, 2 * hy); return this;
  }
  geometry() { const g = super.geometry(); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); return g; }
  mesh(mat, name) { const m = new Mesh(this.geometry(), mat); m.name = name; m.castShadow = m.receiveShadow = false; m.userData.noCollide = true; return m; }
}
export const nrm = (v) => { const L = Math.hypot(...v) || 1; return [v[0] / L, v[1] / L, v[2] / L]; };
export const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export { BufferGeometry };
