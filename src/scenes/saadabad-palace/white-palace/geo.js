// A small mesh builder for the White Palace's parts: triangles collected in the building's frame with metre UVs
// (u along the face, v = height), a baked occlusion value (`ao`, 1 = open sky) and a floodlight value (`wash`, 0-1),
// which the stone materials read (stone.js). Faces are given as seen from outside, counter-clockwise.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';

export class Soup {
  constructor() { this.p = []; this.n = []; this.t = []; this.l = []; this.ao = 1; this.wash = 1; }
  tri(a, b, c, ua, ub, uc, n) {
    let p = n, q = n, r = n;   // written out without spreading: this runs a million times (a fifth of the time it took)
    if (!n) { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], u = y1 * z2 - z1 * y2, v = z1 * x2 - x1 * z2, w = x1 * y2 - y1 * x2, L = Math.sqrt(u * u + v * v + w * w) || 1; p = q = r = [u / L, v / L, w / L]; }
    else if (typeof n[0] !== 'number') { p = n[0]; q = n[1]; r = n[2]; }
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.n.push(p[0], p[1], p[2], q[0], q[1], q[2], r[0], r[1], r[2]);
    this.t.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); const o = this.ao, w = this.wash; this.l.push(o, w, o, w, o, w);
    return this;
  }
  quad(a, b, c, d, uv, n) { uv ||= autoUV([a, b, c, d]); this.tri(a, b, c, uv[0], uv[1], uv[2], n && (Array.isArray(n[0]) ? [n[0], n[1], n[2]] : n)); return this.tri(a, c, d, uv[0], uv[2], uv[3], n && (Array.isArray(n[0]) ? [n[0], n[2], n[3]] : n)); }
  // an axis-aligned box; skip: letters of the faces left out (x X y Y z Z; capital = the + side)
  box(x0, y0, z0, x1, y1, z1, skip = '') {
    const f = (k, ...q) => { if (!skip.includes(k)) this.quad(...q); };
    f('X', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); f('x', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    f('Z', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); f('z', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    f('Y', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); f('y', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    return this;
  }
  // a vertical wall face from A to B (seen from outside, A on the left), y0..y1, with rectangular holes
  // [{ u0, u1, v0, v1, reveal }] (u from A); each hole gets its reveal (head, sill and sides going in)
  wall(A, B, y0, y1, holes = []) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, n = [-dz, 0, dx];
    const at = (u, y, d = 0) => [A[0] + dx * u - n[0] * d, y, A[1] + dz * u - n[2] * d];
    const us = [...new Set([0, L, ...holes.flatMap((h) => [h.u0, h.u1])])].filter((u) => u >= 0 && u <= L).sort((a, b) => a - b);
    for (let i = 0; i < us.length - 1; i++) {
      const a = us[i], b = us[i + 1], m = (a + b) / 2; if (b - a < 1e-6) continue;
      const cut = holes.filter((h) => m > h.u0 && m < h.u1).sort((p, q) => p.v0 - q.v0); let y = y0;
      for (const h of [...cut, { v0: y1, v1: y1 }]) { if (h.v0 > y + 1e-6) this.quad(at(a, y), at(b, y), at(b, h.v0), at(a, h.v0), [[a, y], [b, y], [b, h.v0], [a, h.v0]], n); y = h.v1; }
    }
    for (const h of holes) if (h.reveal) this.reveal(at, h);
    return this;
  }
  reveal(at, { u0, u1, v0, v1, reveal: r }) {
    const ao = this.ao; this.ao = ao * 0.8;
    this.quad(at(u0, v0), at(u0, v0, r), at(u0, v1, r), at(u0, v1), [[0, v0], [r, v0], [r, v1], [0, v1]]);
    this.quad(at(u1, v0, r), at(u1, v0), at(u1, v1), at(u1, v1, r), [[r, v0], [0, v0], [0, v1], [r, v1]]);
    this.quad(at(u0, v0), at(u1, v0), at(u1, v0, r), at(u0, v0, r)); this.ao = ao * 0.6; this.quad(at(u0, v1, r), at(u1, v1, r), at(u1, v1), at(u0, v1)); this.ao = ao;
  }
  // a box in a wall's own frame: at(u, v, d) gives the point u along (to the right, seen from outside), v up, d outward
  slab(at, u0, u1, v0, v1, d0, d1) {
    const R = (a, b, c, d) => this.quad(at(...a), at(...b), at(...c), at(...d), [a, b, c, d].map(([u, v, w]) => [u + w, v]));
    R([u0, v0, d1], [u1, v0, d1], [u1, v1, d1], [u0, v1, d1]); R([u0, v0, d0], [u0, v0, d1], [u0, v1, d1], [u0, v1, d0]); R([u1, v0, d1], [u1, v0, d0], [u1, v1, d0], [u1, v1, d1]);
    R([u0, v1, d1], [u1, v1, d1], [u1, v1, d0], [u0, v1, d0]); return R([u0, v0, d0], [u1, v0, d0], [u1, v0, d1], [u0, v0, d1]);
  }
  pane(at, u0, u1, v0, v1, d) { return this.quad(at(u0, v0, d), at(u1, v0, d), at(u1, v1, d), at(u0, v1, d), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
  // a thin square bar along a polyline of [u, v] in a wall's frame (iron scrolls)
  wire(at, pts, w, d0, d1) {
    for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / L) * w / 2, y = ((b[0] - a[0]) / L) * w / 2;
      const q = (d) => [at(a[0] - x, a[1] - y, d), at(b[0] - x, b[1] - y, d), at(b[0] + x, b[1] + y, d), at(a[0] + x, a[1] + y, d)], F = q(d1), B = q(d0);
      this.quad(F[0], F[1], F[2], F[3]); this.quad(B[1], B[0], B[3], B[2]); this.quad(B[0], B[1], F[1], F[0]); this.quad(F[3], F[2], B[2], B[3]); }
    return this;
  }
  // a profile [[out, y], ...] (listed so that the face is on its left when walking up/out: bottom to top for a plain
  // face) swept along a closed or open path of corners, mitred; `out` is measured along the path's outward normal
  // (the path runs so that outside is on its right seen from above: the same sense as OUTLINE)
  sweep(path, prof, closed = true, ends = false) {
    const N = path.length, nrm = []; const seg = (i) => { const a = path[(i + N) % N], b = path[(i + 1 + N) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L * this.side, -(b[0] - a[0]) / L * this.side]; };
    for (let i = 0; i < N; i++) { const p = closed || i > 0 ? seg(i - 1) : seg(i), q = closed || i < N - 1 ? seg(i) : seg(i - 1), k = 1 + p[0] * q[0] + p[1] * q[1]; nrm.push([(p[0] + q[0]) / k, (p[1] + q[1]) / k]); }
    let run = 0;
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const a = path[i], b = path[(i + 1) % N], na = nrm[i], nb = nrm[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let v = 0;
      for (let k = 0; k < prof.length - 1; k++) {
        const [o0, y0] = prof[k], [o1, y1] = prof[k + 1], d = Math.hypot(o1 - o0, y1 - y0); if (d < 1e-6) continue;
        const P = (c, m, o, y) => [c[0] + m[0] * o, y, c[1] + m[1] * o], vy = Math.abs(y1 - y0) > Math.abs(o1 - o0) ? [y0, y1] : [v, v + d];
        const q = [P(a, na, o0, y0), P(b, nb, o0, y0), P(b, nb, o1, y1), P(a, na, o1, y1)], uv = [[run, vy[0]], [run + L, vy[0]], [run + L, vy[1]], [run, vy[1]]];
        if (this.side > 0) this.quad(q[1], q[0], q[3], q[2], [uv[1], uv[0], uv[3], uv[2]]); else this.quad(...q, uv); v += d;
      }
      run += L;
    }
    if (ends && !closed) for (const [i, f] of [[0, 1], [N - 1, -1]]) { const c = path[i], m = nrm[i], pts = prof.map(([o, y]) => [c[0] + m[0] * o, y, c[1] + m[1] * o]); for (let k = 1; k < pts.length - 1; k++) { const w = f * this.side > 0 ? [pts[0], pts[k], pts[k + 1]] : [pts[0], pts[k + 1], pts[k]]; const u = autoUV(w); this.tri(...w, ...u); } }
    return this;
  }
  // a turned profile [[r, y], ...] about a vertical axis at (x, z); smooth unless `flat`
  lathe(x, z, prof, seg = 24, a0 = 0, a1 = Math.PI * 2) {
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1], dy = y1 - y0, dr = r0 - r1, L = Math.hypot(dy, dr) || 1; if (L < 1e-6) continue;
      for (let i = 0; i < seg; i++) {
        const A = a0 + ((a1 - a0) * i) / seg, B = a0 + ((a1 - a0) * (i + 1)) / seg, cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
        const nA = [(cA * dy) / L, dr / L, (sA * dy) / L], nB = [(cB * dy) / L, dr / L, (sB * dy) / L], R = Math.max(r0, r1);
        this.quad([x + cB * r0, y0, z + sB * r0], [x + cA * r0, y0, z + sA * r0], [x + cA * r1, y1, z + sA * r1], [x + cB * r1, y1, z + sB * r1], [[B * R, y0], [A * R, y0], [A * R, y1], [B * R, y1]], [nB, nA, nA, nB]);
      }
    }
    return this;
  }
  get tris() { return this.p.length / 9; }
  geometry() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new Float32BufferAttribute(this.t, 2)); g.setAttribute('aLit', new Float32BufferAttribute(this.l, 2)); g.computeBoundingSphere(); return g;
  }
  mesh(mat, name, shadow = true) { const m = new Mesh(this.geometry(), mat); m.name = name; m.castShadow = m.receiveShadow = shadow; return m; }
}
Soup.prototype.side = 1;
// the frame of a wall for slab() and wire(): origin [x, z] on the face, outward normal [nx, nz]
export const wallAt = ([x, z], [nx, nz]) => (u, v, d) => [x + nz * u + nx * d, v, z - nx * u + nz * d];
function autoUV(q) {
  const [a, b, c] = q, x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
  const nx = Math.abs(y1 * z2 - z1 * y2), ny = Math.abs(z1 * x2 - x1 * z2), nz = Math.abs(x1 * y2 - y1 * x2);
  return q.map((p) => (ny > nx && ny > nz ? [p[0], p[2]] : nx > nz ? [p[2], p[1]] : [p[0], p[1]]));
}
// a convex prism: the outline [[a, y], ...] in the plane of axis a, swept from b0 to b1 along the other axis;
// at(a, y, b) gives the point. Faces are turned outward by themselves.
Soup.prototype.prism = function prism(at, pts, b0, b1, skip = () => false) {
  const N = pts.length, ca = pts.reduce((s, p) => s + p[0], 0) / N, cy = pts.reduce((s, p) => s + p[1], 0) / N, C = at(ca, cy, (b0 + b1) / 2);
  const face = (q, uv) => { const [p0, p1, p2] = q, n = cross(p0, p1, p2), m = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length, s[2] + p[2] / q.length], [0, 0, 0]);
    if (n[0] * (m[0] - C[0]) + n[1] * (m[1] - C[1]) + n[2] * (m[2] - C[2]) < 0) { q = [...q].reverse(); uv = [...uv].reverse(); }
    for (let i = 1; i < q.length - 1; i++) this.tri(q[0], q[i], q[i + 1], uv[0], uv[i], uv[i + 1]); };
  for (const b of [b0, b1]) face(pts.map(([a, y]) => at(a, y, b)), pts.map(([a, y]) => [a, y]));
  for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; if (skip(i)) continue; const flat = Math.abs(q[1] - p[1]) < Math.abs(q[0] - p[0]);
    face([at(p[0], p[1], b0), at(q[0], q[1], b0), at(q[0], q[1], b1), at(p[0], p[1], b1)], flat ? [[p[0], b0], [q[0], b0], [q[0], b1], [p[0], b1]] : [[b0, p[1]], [b0, q[1]], [b1, q[1]], [b1, p[1]]]); }
  return this;
};
function cross(a, b, c) { const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; return [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; }
