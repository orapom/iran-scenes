// Geometry helpers for the garden: a growing buffer of triangles (`Mould`) with colours and texture coordinates in metres,
// boxes, prisms on a plan, lathed and swept forms, tubes for wood, and flat strips and polygons for the paving.
import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute, Int8BufferAttribute, ShapeUtils, Vector2, Vector3, Mesh, Color } from 'three';

const hexes = new Map();
export const rgb = (c) => { if (Array.isArray(c)) return c; if (!hexes.has(c)) { const k = new Color(c); hexes.set(c, [k.r, k.g, k.b]); } return hexes.get(c); };
export class Mould {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  vert(p, n, u, c) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.c.push(...c); return this.p.length / 3 - 1; }
  // a flat quad a b c d (anticlockwise seen from its front), its texture in metres
  quad(a, b, c, d, col = '#ffffff', uv) {
    const A = new Vector3(...a), n = new Vector3().subVectors(new Vector3(...b), A).cross(new Vector3().subVectors(new Vector3(...d), A)).normalize().toArray(), k = rgb(col);
    const f = Math.abs(n[1]) > 0.7 ? (q) => [q[0], q[2]] : Math.abs(n[0]) > 0.7 ? (q) => [q[2], q[1]] : (q) => [q[0], q[1]];
    const v = [a, b, c, d].map((q, i) => this.vert(q, n, uv ? uv[i] : f(q), k)); this.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); return this;
  }
  box(x0, x1, y0, y1, z0, z1, col, { bottom = false, top = true } = {}) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col).quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col).quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col);
    if (top) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col); if (bottom) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col); return this;
  }
  // a box standing round (x, z), its long side along the plan angle rot (atan2 of dz, dx)
  turned(x, z, rot, w, d, y0, y1, col, { bottom = false } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot), q = (a, b, y) => [x + a * c - b * s, y, z + a * s + b * c], X = w / 2, Z = d / 2;
    const P = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]];
    for (let i = 0; i < 4; i++) { const [a, b] = [P[i], P[(i + 1) % 4]], l = Math.hypot(a[0] - b[0], a[1] - b[1]); this.quad(q(...a, y0), q(...b, y0), q(...b, y1), q(...a, y1), col, [[0, y0], [l, y0], [l, y1], [0, y1]]); }
    if (bottom) this.quad(q(...P[3], y0), q(...P[2], y0), q(...P[1], y0), q(...P[0], y0), col);
    return this.quad(q(...P[0], y1), q(...P[1], y1), q(...P[2], y1), q(...P[3], y1), col);
  }
  // a wall of thickness w following a closed plan (offsets inwards when w > 0), from y0 to y1
  rim(poly, w, y0, y1, colSide, colTop = colSide, colIn = colSide) {
    const A = signed(poly) < 0 ? poly : poly.slice().reverse(), B = offset(A, w); let l = 0;
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length, [a, b, c, d] = [A[i], A[j], B[j], B[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], colSide, [[l, y0], [l + L, y0], [l + L, y1], [l, y1]]);
      this.quad([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], colTop, [[l, 0], [l + L, 0], [l + L, w], [l, w]]);
      this.quad([c[0], y0, c[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], colIn, [[l + L, y0], [l, y0], [l, y1], [l + L, y1]]); l += L;
    }
    return this;
  }
  poly(pts, y, col, uv = (x, z) => [x, z]) {
    const P = signed(pts) < 0 ? pts : pts.slice().reverse(), T = ShapeUtils.triangulateShape(P.map(([x, z]) => new Vector2(x, z)), []), k = rgb(col), b = this.p.length / 3;
    for (const [x, z] of P) this.vert([x, y, z], [0, 1, 0], uv(x, z), k);
    for (const [a, d, c] of T) { const f = (P[d][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[d][1] - P[a][1]) * (P[c][0] - P[a][0]) > 0; this.i.push(b + a, b + (f ? c : d), b + (f ? d : c)); } return this;
  }
  // a flat strip along a line; u across it from its middle (metres), v along
  strip(line, w, y, col, { wob = null, seg = 0 } = {}) {
    const P = seg ? resample(line, seg) : line, k = rgb(col); let l = 0, prev = null;
    P.forEach((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
      if (i) l += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]);
      const h0 = w / 2 + (wob ? wob(l, 0) : 0), h1 = w / 2 + (wob ? wob(l, 1) : 0);
      const v0 = this.vert([p[0] - nx * h0, y, p[1] - nz * h0], [0, 1, 0], [-h0, l], k), v1 = this.vert([p[0] + nx * h1, y, p[1] + nz * h1], [0, 1, 0], [h1, l], k);
      if (prev) this.i.push(prev[0], prev[1], v1, prev[0], v1, v0); prev = [v0, v1];
    });
    return this;
  }
  // a turned form: [[r, y], ...] from the bottom up, round (x, z)
  lathe(x, z, prof, col, n = 12, { flute = 0, y = 0, sx = 1, sz = 1 } = {}) {
    const k = rgb(col), b = this.p.length / 3;
    prof.forEach(([r, h], j) => { const [r0, h0] = prof[Math.max(0, j - 1)], [r1, h1] = prof[Math.min(prof.length - 1, j + 1)], L = Math.hypot(r1 - r0, h1 - h0) || 1;
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, f = 1 + flute * Math.cos(a * n / 2); this.vert([x + Math.sin(a) * r * f * sx, y + h, z + Math.cos(a) * r * f * sz], [Math.sin(a) * (h1 - h0) / L, -(r1 - r0) / L, Math.cos(a) * (h1 - h0) / L], [a * Math.max(r, 0.05), h], k); } });
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const q = b + j * (n + 1) + i; this.i.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } return this;
  }
  // a tube through points [x, y, z, r]; k(t) may colour it along its length
  tube(pts, n = 6, col = '#ffffff', { flat = 1, end = false } = {}) {
    const k = rgb(col), b = this.p.length / 3, P = pts.map((q) => new Vector3(q[0], q[1], q[2])); let l = 0; const T = new Vector3(), X = new Vector3(), Z = new Vector3();
    P.forEach((q, j) => {
      T.subVectors(P[Math.min(P.length - 1, j + 1)], P[Math.max(0, j - 1)]).normalize(); X.set(Math.abs(T.y) > 0.9 ? 1 : 0, Math.abs(T.y) > 0.9 ? 0 : 1, 0).cross(T).normalize(); if (Math.abs(T.y) > 0.9) X.set(1, 0, 0).addScaledVector(T, -T.x).normalize(); Z.crossVectors(X, T);
      if (j) l += q.distanceTo(P[j - 1]);
      for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a) * flat, r = pts[j][3]; this.vert([q.x + (X.x * c + Z.x * s) * r, q.y + (X.y * c + Z.y * s) * r, q.z + (X.z * c + Z.z * s) * r], [X.x * c + Z.x * s, X.y * c + Z.y * s, X.z * c + Z.z * s], [i / n * Math.max(1, Math.round(r * 6)), l], k); }
    });
    for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < n; i++) { const q = b + j * (n + 1) + i; this.i.push(q, q + n + 1, q + n + 2, q, q + n + 2, q + 1); }
    if (end) { const m = P.length - 1, c = this.vert(P[m].toArray(), T.toArray(), [0, l], k); for (let i = 0; i < n; i++) this.i.push(c, b + m * (n + 1) + i + 1, b + m * (n + 1) + i); } return this;
  }
  geometry() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new Int8BufferAttribute(new Int8Array(this.n.map((v) => Math.round(v * 127))), 3, true)); g.setAttribute('uv', new Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new Uint8BufferAttribute(new Uint8Array(this.c.map((v) => Math.round(Math.min(1, v) * 255))), 3, true)); g.setIndex(this.i); return g;
  }
  mesh(mat, { cast = true, receive = true, name = '' } = {}) { const m = new Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; m.name = name; return m; }
}
export function signed(P) { let s = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, d] = P[(i + 1) % P.length]; s += a * d - c * b; } return s / 2; }
// a closed plan (signed < 0) moved inwards by w, corners mitred
export function offset(P, w) {
  return P.map((p, i) => {
    const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], n = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; };
    const m = n(a, p), k = n(p, b), d = 1 + m[0] * k[0] + m[1] * k[1]; return [p[0] + (m[0] + k[0]) / d * w, p[1] + (m[1] + k[1]) / d * w];
  });
}
export function resample(line, step) {
  const out = [line[0]];
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  return out;
}
export const arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) / 57.2958; return [Math.sin(a) * r, Math.cos(a) * r]; });
