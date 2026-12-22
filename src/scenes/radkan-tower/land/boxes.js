// A small builder for things made of boxes, tubes and strips: collects triangles with a colour each, gives one geometry.
import { BufferGeometry, Float32BufferAttribute, Color } from 'three';
export class Boxes {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.k = new Color(); }
  quad(a, b, c, d, n, col) { const q = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) { this.n.push(...n); this.c.push(col.r, col.g, col.b); } 
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], out = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2];
    if (out >= 0) this.i.push(q, q + 1, q + 2, q, q + 2, q + 3); else this.i.push(q, q + 2, q + 1, q, q + 3, q + 2); }
  // a box: middle of its foot, half width along the turned x, height, half depth; turn about y
  box(x, y, z, hw, h, hd, turn, color, top = true) {
    const col = this.k.set(color).clone(), C = Math.cos(turn), S = Math.sin(turn), P = (a, b, c) => [x + a * C + c * S, y + b, z - a * S + c * C], N = (a, c) => [a * C + c * S, 0, -a * S + c * C];
    this.quad(P(-hw, 0, hd), P(hw, 0, hd), P(hw, h, hd), P(-hw, h, hd), N(0, 1), col); this.quad(P(hw, 0, -hd), P(-hw, 0, -hd), P(-hw, h, -hd), P(hw, h, -hd), N(0, -1), col);
    this.quad(P(hw, 0, hd), P(hw, 0, -hd), P(hw, h, -hd), P(hw, h, hd), N(1, 0), col); this.quad(P(-hw, 0, -hd), P(-hw, 0, hd), P(-hw, h, hd), P(-hw, h, -hd), N(-1, 0), col);
    if (top) this.quad(P(-hw, h, hd), P(hw, h, hd), P(hw, h, -hd), P(-hw, h, -hd), [0, 1, 0], col); return this;
  }
  // a tube between two points
  tube(a, b, ra, rb, color, sides = 5) {
    const col = this.k.set(color).clone(), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, t = d.map((v) => v / l), u = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    let e = X(t, u); const m = Math.hypot(...e); e = e.map((v) => v / m); const f = X(t, e), q = this.p.length / 3;
    for (let i = 0; i < sides; i++) { const w = i / sides * 2 * Math.PI, c = Math.cos(w), s = Math.sin(w), n = [0, 1, 2].map((k) => e[k] * c + f[k] * s); for (const [o, r] of [[a, ra], [b, rb]]) { this.p.push(o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r); this.n.push(...n); this.c.push(col.r, col.g, col.b); } const j = (i + 1) % sides; this.i.push(q + i * 2, q + j * 2, q + i * 2 + 1, q + j * 2, q + j * 2 + 1, q + i * 2 + 1); }
    return this;
  }
  geometry() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
