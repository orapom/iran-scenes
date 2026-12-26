// Geometry for the Tachara's stones: a builder that keeps each block's number and finish (aS, see tachara-stone.js), turns
// every face the way it should look, and roughens blocks as the photographs show them (pick-dressed sides, broken tops).
import { BufferGeometry, Float32BufferAttribute } from 'three';

const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// smooth noise 0..1 in space
export function vn(x, y, z) {
  // (written out: asked some millions of times while the site is made)
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const a0 = hash(xi, yi, zi), b0 = hash(xi, yi + 1, zi), a1 = hash(xi, yi, zi + 1), b1 = hash(xi, yi + 1, zi + 1);
  const a = a0 + (hash(xi + 1, yi, zi) - a0) * u, b = b0 + (hash(xi + 1, yi + 1, zi) - b0) * u, c = a1 + (hash(xi + 1, yi, zi + 1) - a1) * u, d = b1 + (hash(xi + 1, yi + 1, zi + 1) - b1) * u;
  const e = a + (b - a) * v, f = c + (d - c) * v; return e + (f - e) * w;
}
export const rnd = (seed) => { let s = (Math.floor(seed * 9973) % 2147483646) + 1; for (let i = 0; i < 3; i++) s = (s * 16807) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export class SB {
  // map: local (s, y, d) -> the group's frame (a pure turn)
  constructor(map = (s, y, d) => [s, y, d]) { this.p = []; this.n = []; this.s = []; this.map = map; this.o = map(0, 0, 0); }
  at(map) { this.map = map; this.o = map(0, 0, 0); return this; }
  // the inside of a thick wall is no place to stand: level plates through it, unseen, read by the walk alone (walk-mass.js)
  mass(s0, s1, y0, y1, d0, d1) { const L = (this.fill ??= []); for (let y = Math.max(y0 + 0.55, y1 - 9); y < y1 + 0.2; y += 1.4) { const h = Math.min(y, y1 - 0.02), [a, b, c, d] = [[s0, h, d0], [s1, h, d0], [s1, h, d1], [s0, h, d1]].map((q) => this.map(...q)); L.push(...a, ...b, ...c, ...a, ...c, ...d); } }
  tri(a, b, c, na, nb, nc, id, fin) { this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.n.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]); this.s.push(id, fin, id, fin, id, fin); }
  // a flat four-cornered face looking toward `out` (local), whatever order its corners come in
  q(a, b, c, d, out, id = 0.5, fin = 0) {
    a = this.map(...a); b = this.map(...b); c = this.map(...c); d = this.map(...d); out = sub(this.map(...out), this.o);
    let n = norm(cross(sub(c, a), sub(d, b))); if (dot(n, out) < 0) { [b, d] = [d, b]; n = [-n[0], -n[1], -n[2]]; }
    this.tri(a, b, c, n, n, n, id, fin); this.tri(a, c, d, n, n, n, id, fin);
  }
  // a curved or rough face: f(i / nu, j / nv) -> local point; smooth normals
  grid(f, nu, nv, out, id = 0.5, fin = 0) {
    const P = [], N = [], W = nu + 1; out = sub(this.map(...out), this.o);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(this.map(...f(i / nu, j / nv)));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let n = norm(cross(sub(P[j * W + Math.min(nu, i + 1)], P[j * W + Math.max(0, i - 1)]), sub(P[Math.min(nv, j + 1) * W + i], P[Math.max(0, j - 1) * W + i])));
      if (Math.hypot(n[0], n[1], n[2]) < 0.5) n = norm(out);
      N.push(n);
    }
    let s = 0; for (const n of N) s += Math.sign(dot(n, out)); if (s < 0) for (const n of N) { n[0] *= -1; n[1] *= -1; n[2] *= -1; }
    const F = typeof fin === 'function' ? fin : () => fin;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * W + i, b = a + 1, c = a + W, d = c + 1, fv = F((i + 0.5) / nu, (j + 0.5) / nv);
      if (s >= 0) { this.tri(P[a], P[b], P[d], N[a], N[b], N[d], id, fv); this.tri(P[a], P[d], P[c], N[a], N[d], N[c], id, fv); }
      else { this.tri(P[a], P[d], P[b], N[a], N[d], N[b], id, fv); this.tri(P[a], P[c], P[d], N[a], N[c], N[d], id, fv); }
    }
  }
  // a box; skip: '-s +s -y +y -d +d' of the faces to leave out; fin: the finish, or per face { '+d': 0, ... }
  box(s0, s1, y0, y1, d0, d1, { id = 0.5, fin = 0, skip = '' } = {}) {
    const F = (k) => (typeof fin === 'object' ? fin[k] ?? fin.all ?? 0 : fin); if (Math.min(Math.abs(s1 - s0), Math.abs(d1 - d0)) > 0.95 && y1 - y0 > 1.2) this.mass(s0, s1, y0, y1, d0, d1);
    if (!skip.includes('+s')) this.q([s1, y0, d0], [s1, y1, d0], [s1, y1, d1], [s1, y0, d1], [1, 0, 0], id, F('+s'));
    if (!skip.includes('-s')) this.q([s0, y0, d0], [s0, y1, d0], [s0, y1, d1], [s0, y0, d1], [-1, 0, 0], id, F('-s'));
    if (!skip.includes('+y')) this.q([s0, y1, d0], [s1, y1, d0], [s1, y1, d1], [s0, y1, d1], [0, 1, 0], id, F('+y'));
    if (!skip.includes('-y')) this.q([s0, y0, d0], [s1, y0, d0], [s1, y0, d1], [s0, y0, d1], [0, -1, 0], id, F('-y'));
    if (!skip.includes('+d')) this.q([s0, y0, d1], [s1, y0, d1], [s1, y1, d1], [s0, y1, d1], [0, 0, 1], id, F('+d'));
    if (!skip.includes('-d')) this.q([s0, y0, d0], [s1, y0, d0], [s1, y1, d0], [s0, y1, d0], [0, 0, -1], id, F('-d'));
  }
  // a rough block: its faces swell and dip by `amp`, its edges and corners worn back by `wear`; the same shift for a point
  // whichever face it is on, so the faces meet
  rock(s0, s1, y0, y1, d0, d1, { id = 0.5, fin = 1, amp = 0.05, wear = 0.05, step = 0.3, skip = '-y', seed = 0, fq = 2.1 } = {}) {
    const lo = [s0, y0, d0], hi = [s1, y1, d1], c = [(s0 + s1) / 2, (y0 + y1) / 2, (d0 + d1) / 2];
    const f = (p) => {
      const e = [0, 1, 2].map((k) => Math.min(p[k] - lo[k], hi[k] - p[k])), z = e.map((v) => (v < 1e-6 ? 1 : 0)), on = z[0] + z[1] + z[2];
      const w = on > 1 ? wear * (0.5 + 1.3 * vn(p[0] * 3 + seed, p[1] * 3, p[2] * 3)) * (on - 1) : 0;
      return p.map((v, k) => (k === 1 && p[1] <= y0 + 1e-6 ? v : v + (z[k] ? Math.sign(v - c[k]) * ((vn(p[0] * fq + k * 17 + seed, p[1] * fq + 5, p[2] * fq + seed) - 0.6) * amp * 1.5 + (vn(p[0] * 7.3 + k * 5, p[1] * 8.1 + seed, p[2] * 7.3) - 0.5) * amp * 0.7 - w) : 0)));
    };
    const n = (a, b) => Math.max(2, Math.round(Math.abs(b - a) / step)), F = (k) => (typeof fin === 'object' ? fin[k] ?? fin.all ?? 1 : fin);
    const ns = n(s0, s1) + 2, ny = n(y0, y1) + 2, nd = n(d0, d1) + 2;
    // the grid's first and last strips are narrow (the worn edge), so the block keeps flat faces and does not read as a cushion
    const J = (a, b, m) => (t) => { const i = Math.round(t * m), e = Math.min(0.045, Math.abs(b - a) * 0.2); return i <= 0 ? a : i >= m ? b : a + Math.sign(b - a) * (e + (Math.abs(b - a) - 2 * e) * (i - 1) / (m - 2)); }, gs = J(s0, s1, ns), gy = J(y0, y1, ny), gd = J(d0, d1, nd);
    for (const [k, v] of [['+s', s1], ['-s', s0]]) if (!skip.includes(k)) this.grid((a, b) => f([v, gy(b), gd(a)]), nd, ny, [k === '+s' ? 1 : -1, 0, 0], id, F(k));
    for (const [k, v] of [['+y', y1], ['-y', y0]]) if (!skip.includes(k)) this.grid((a, b) => f([gs(a), v, gd(b)]), ns, nd, [0, k === '+y' ? 1 : -1, 0], id, F(k));
    for (const [k, v] of [['+d', d1], ['-d', d0]]) if (!skip.includes(k)) this.grid((a, b) => f([gs(a), gy(b), v]), ns, ny, [0, 0, k === '+d' ? 1 : -1], id, F(k));
  }
  get tris() { return this.p.length / 9; }
  build() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('aS', new Float32BufferAttribute(this.s, 2));
    if (this.fill) g.userData.mass = new Float32Array(this.fill); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
  }
}
// the stepped merlon of the palace's parapets (measured): s along, d through; four steps, a blind slot on both faces
export function merlonT(b, s, y, d, { th = 0.195, id = 0.5, fin = 0, tiers = 4, scale = 1 } = {}) {
  const w = [0.425, 0.315, 0.205, 0.095], h = 0.125;   // the tiers' widths (half pitch 0.055 each side), their height
  for (let k = 0; k < tiers; k++) b.box(s - w[k] / 2 * scale, s + w[k] / 2 * scale, y + k * h * scale, y + (k + 1) * h * scale, d - th / 2, d + th / 2, { id, fin, skip: '-y' });
}
