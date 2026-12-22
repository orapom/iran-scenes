// Small mesh builder for the palace: boxes, quads and prisms gathered into one geometry per material.
// The material projects its texture from world space (materials.js), so there are no UVs here; `tint` is a vertex colour.
import { BufferGeometry, BufferAttribute } from 'three';

export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.t = [1, 1, 1]; }
  tint(r, g = r, b = r) { this.t = [r, g, b]; return this; }
  v(x, y, z, nx, ny, nz) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(...this.t); return this.p.length / 3 - 1; }
  /** a quad, its corners anticlockwise seen from outside */
  quad(a, b, c, d) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = this.v(...a, nx, ny, nz); this.v(...b, nx, ny, nz); this.v(...c, nx, ny, nz); this.v(...d, nx, ny, nz); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); return this;
  }
  /** a box; `skip`: faces left out, of 'x-','x+','y-','y+','z-','z+' */
  box(x0, y0, z0, x1, y1, z1, skip = 'y-') {
    if (!skip.includes('x+')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (!skip.includes('x-')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (!skip.includes('y+')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (!skip.includes('y-')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!skip.includes('z+')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (!skip.includes('z-')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    return this;
  }
  /** a box whose top is drawn in by `b` (battered or bevelled) */
  taper(x0, y0, z0, x1, y1, z1, b, top = true) {
    const A = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], B = [[x0 + b, y1, z0 + b], [x1 - b, y1, z0 + b], [x1 - b, y1, z1 - b], [x0 + b, y1, z1 - b]];
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; this.quad(A[j], A[k], B[k], B[j]); }
    if (top) this.quad(B[3], B[2], B[1], B[0]);
    return this;
  }
  /** a turned solid about a vertical axis: pr = [[r, y], ...] bottom to top; rf(angle, k) scales the radius (flutes) */
  lathe(cx, cz, pr, seg = 24, rf = null, y0 = 0, a0 = 0, a1 = Math.PI * 2) {
    const base = this.p.length / 3, R = pr.length;
    for (let k = 0; k < R; k++) {
      const [r, y] = pr[k], p = pr[Math.max(0, k - 1)], q = pr[Math.min(R - 1, k + 1)], dr = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1;
      for (let s = 0; s <= seg; s++) {
        const a = a0 + (a1 - a0) * s / seg, f = rf ? rf(a, k) : 1, c = Math.cos(a), t = Math.sin(a); let nx = c * dy / l, nz = t * dy / l;
        if (rf) { const e = 0.01, g = (rf(a + e, k) - rf(a - e, k)) / (2 * e); nx += t * g * dy / l; nz -= c * g * dy / l; }
        const m = Math.hypot(nx, dr / l, nz) || 1; this.v(cx + r * f * c, y0 + y, cz + r * f * t, nx / m, -dr / l / m, nz / m);
      }
    }
    for (let k = 0; k < R - 1; k++) for (let s = 0; s < seg; s++) { const a = base + k * (seg + 1) + s, b = a + seg + 1; this.i.push(a, b, a + 1, b, b + 1, a + 1); }
    return this;
  }
  disc(cx, cz, r, y, seg = 24) { const k = this.v(cx, y, cz, 0, 1, 0); for (let s = 0; s <= seg; s++) { const a = s / seg * Math.PI * 2; this.v(cx + r * Math.cos(a), y, cz + r * Math.sin(a), 0, 1, 0); } for (let s = 0; s < seg; s++) this.i.push(k, k + 2 + s, k + 1 + s); return this; }
  /** a cylinder between two points (beams, pipes, ropes) */
  rod(a, b, r, seg = 6) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l;
    const u0 = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = [u0[1] * d[2] - u0[2] * d[1], u0[2] * d[0] - u0[0] * d[2], u0[0] * d[1] - u0[1] * d[0]], m = Math.hypot(...u); u[0] /= m; u[1] /= m; u[2] /= m;
    const w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], base = this.p.length / 3;
    for (const q of [a, b]) for (let s = 0; s <= seg; s++) { const t = s / seg * Math.PI * 2, c = Math.cos(t), e = Math.sin(t), n = [u[0] * c + w[0] * e, u[1] * c + w[1] * e, u[2] * c + w[2] * e]; this.v(q[0] + n[0] * r, q[1] + n[1] * r, q[2] + n[2] * r, ...n); }
    for (let s = 0; s < seg; s++) { const k = base + s, j = k + seg + 1; this.i.push(k, k + 1, j, j, k + 1, j + 1); }
    return this;
  }
  get empty() { return !this.i.length; }
  build() {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.c), 3)); g.setIndex(this.p.length / 3 > 65535 ? new BufferAttribute(new Uint32Array(this.i), 1) : new BufferAttribute(new Uint16Array(this.i), 1)); return g;
  }
}
