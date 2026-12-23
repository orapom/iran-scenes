// A growing set of real leaves, needles and stalks, for the models of twigs (twigs.js): triangles with normal, colour, place on the leaf
// (across, along) and two shades baked in: how open to the sky a spot is, and how much light a leaf lets through.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three';

const V = () => new Vector3(), d = V(), s = V(), n = V(), c = V(), q = V(), m = V(), X = new Vector3(1, 0, 0);
export class Blades {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.a = []; this.i = []; }
  vert(p, n, u, v, col, open, thin) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); this.c.push(col[0], col[1], col[2]); this.a.push(open, thin); return this.p.length / 3 - 1; }
  // a leaf from p along dir, its upper face towards `up`; shape(t): half width 0..1 along it; fold: how far its halves stand up; curl: how far its tip hangs back
  leaf(p, dir, up, len, wid, { rows = 5, fold = 0.35, curl = 0.2, wave = 0, col, open = 1, thin = 1, shape, twist = 0 }) {
    d.copy(dir).normalize(); s.crossVectors(d, up); if (s.lengthSq() < 1e-5) s.crossVectors(d, X); s.normalize(); n.crossVectors(s, d).normalize();
    if (twist) { s.multiplyScalar(Math.cos(twist)).addScaledVector(n, Math.sin(twist)); n.crossVectors(s, d).normalize(); }
    const b = this.p.length / 3;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, w = shape(t) * wid / 2, k = curl * len; c.copy(p).addScaledVector(d, t * len * (1 - 0.12 * Math.abs(curl) * t)).addScaledVector(n, -k * t * t);
      q.copy(n).addScaledVector(d, 2 * curl * t).normalize();
      for (const h of [-1, 0, 1]) { const lift = Math.abs(h) * w * fold + (h ? wave * wid * Math.sin(t * 9 + h) : 0); m.copy(q).addScaledVector(s, -h * fold * 1.25).normalize(); const o = c.clone().addScaledVector(s, h * w).addScaledVector(n, lift); this.vert(o, m, h, t, col, open * (0.8 + 0.2 * t), thin); }
    }
    for (let j = 0; j < rows; j++) for (const h of [0, 1]) { const a = b + j * 3 + h, e = a + 3; if (j) this.i.push(a, a + 1, e); if (j < rows - 1) this.i.push(a + 1, e + 1, e); if (!j) this.i.push(b + 1, e + 1, e); if (j === rows - 1) this.i.push(a, a + 1, b + rows * 3 + 1); }
  }
  // a thin strip, for a needle or a scale spray, tapering to its tip; bend: a vector its tip is pulled by
  strip(p, dir, len, wid, col, { bend = null, open = 1, thin = 0.7, up = X, steps = 1, tip = 0.15 } = {}) {
    d.copy(dir).normalize(); s.crossVectors(d, up); if (s.lengthSq() < 1e-5) s.crossVectors(d, Math.abs(d.y) < 0.9 ? new Vector3(0, 1, 0) : X); s.normalize(); n.crossVectors(s, d).normalize(); const b = this.p.length / 3;
    for (let j = 0; j <= steps; j++) { const t = j / steps, w = wid / 2 * (1 - (1 - tip) * t * t); c.copy(p).addScaledVector(d, t * len); if (bend) c.addScaledVector(bend, t * t * len); for (const h of [-1, 1]) { m.copy(n).addScaledVector(s, h * 0.7).normalize(); this.vert(q.copy(c).addScaledVector(s, h * w), m, h * 0.6, t, col, open * (0.6 + 0.4 * t), thin); } if (j) { const a = b + j * 2; this.i.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
  }
  stem(pts, r0, r1, col, sides = 3) {
    const b = this.p.length / 3; pts.forEach((p, j) => { d.subVectors(pts[Math.min(pts.length - 1, j + 1)], pts[Math.max(0, j - 1)]).normalize(); s.crossVectors(d, Math.abs(d.x) < 0.8 ? X : new Vector3(0, 0, 1)).normalize(); n.crossVectors(s, d); const r = r0 + (r1 - r0) * j / (pts.length - 1); for (let i = 0; i < sides; i++) { const a = i / sides * 6.2832; m.copy(s).multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a)); this.vert(q.copy(p).addScaledVector(m, r), m, 3, 0, col, 0.6, 0); } });
    for (let j = 0; j + 1 < pts.length; j++) for (let i = 0; i < sides; i++) { const a = b + j * sides + i, e = b + j * sides + (i + 1) % sides; this.i.push(a, e, a + sides, e, e + sides, a + sides); }
  }
  // another set of blades, moved into place; shade: how open its place is
  add(o, M, shade = 1, tint = 1) {
    const b = this.p.length / 3, N = new Matrix4().extractRotation(M); for (let i = 0; i < o.p.length / 3; i++) { q.fromArray(o.p, i * 3).applyMatrix4(M); m.fromArray(o.n, i * 3).applyMatrix4(N); this.vert(q, m, o.u[i * 2], o.u[i * 2 + 1], [o.c[i * 3] * tint, o.c[i * 3 + 1] * tint, o.c[i * 3 + 2] * tint], o.a[i * 2] * shade, o.a[i * 2 + 1]); } for (const k of o.i) this.i.push(k + b); return this;
  }
  geometry() { const g = new BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('color', this.c, 3); f('aShade', this.a, 2); g.setIndex(this.i); return g; }
  // the leaves' mean colour, for what lies between them in the picture
  mean() { const k = [0, 0, 0], N = this.c.length / 3; for (let i = 0; i < this.c.length; i++) k[i % 3] += this.c[i] / N; return k; }
}
