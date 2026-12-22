// A small builder: many simple solids (boxes, prisms, walls, cylinders, flat paving) gathered into one mesh per
// material, with uvs in metres, so a whole part costs a few draws.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, ShapeUtils, Vector2 } from 'three';

export class Kit {
  constructor() { this.b = {}; }
  bucket(m) { return this.b[m] ||= { p: [], n: [], t: [], i: [], c: [] }; }
  // a flat face from points in order (anticlockwise seen from its front); n its normal; uv from the two in-plane axes
  face(m, P, tint = 1) {
    const B = this.bucket(m), k = B.p.length / 3, [a, b, c] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], q = P[P.length - 1], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const up = Math.abs(ny) > 0.7, hl = Math.hypot(nx, nz) || 1;
    for (const p of P) { B.p.push(...p); B.n.push(nx, ny, nz); if (up) B.t.push(p[0], p[2]); else B.t.push((p[0] * -nz + p[2] * nx) / hl, p[1]); B.c.push(tint, tint, tint); }
    for (let j = 1; j < P.length - 1; j++) B.i.push(k, k + j, k + j + 1);
  }
  // a box standing at y0, turned by rot about y; open: leave out its underside
  box(m, x, y0, z, w, h, d, rot = 0, tint = 1) {
    const c = Math.cos(rot), s = Math.sin(rot), q = (u, y, v) => [x + u * c + v * s, y0 + y, z - u * s + v * c], a = w / 2, b = d / 2;
    this.face(m, [q(-a, 0, b), q(a, 0, b), q(a, h, b), q(-a, h, b)], tint); this.face(m, [q(a, 0, -b), q(-a, 0, -b), q(-a, h, -b), q(a, h, -b)], tint);
    this.face(m, [q(a, 0, b), q(a, 0, -b), q(a, h, -b), q(a, h, b)], tint); this.face(m, [q(-a, 0, -b), q(-a, 0, b), q(-a, h, b), q(-a, h, -b)], tint);
    this.face(m, [q(-a, h, b), q(a, h, b), q(a, h, -b), q(-a, h, -b)], tint); this.face(m, [q(-a, 0, -b), q(a, 0, -b), q(a, 0, b), q(-a, 0, b)], tint);
  }
  // paving: a polygon (x, z) at height y (a number or a function), facing up
  flat(m, poly, y, tint = 1) {
    const f = typeof y === 'function' ? y : () => y, B = this.bucket(m), k = B.p.length / 3;
    for (const [x, z] of poly) { B.p.push(x, f(x, z), z); B.n.push(0, 1, 0); B.t.push(x, z); B.c.push(tint, tint, tint); }
    for (const [a, b, c] of ShapeUtils.triangulateShape(poly.map(([x, z]) => new Vector2(x, z)), [])) {
      const [xa, za] = poly[a], [xb, zb] = poly[b], [xc, zc] = poly[c], up = (zb - za) * (xc - xa) - (xb - xa) * (zc - za) > 0; B.i.push(k + a, k + (up ? b : c), k + (up ? c : b));
    }
  }
  // a wall along points: thick t, from bot to top (numbers or functions of x, z); closed joins the ends
  wall(m, pts, t, top, bot, closed = false, tint = 1) {
    const T = typeof top === 'function' ? top : () => top, Bt = typeof bot === 'function' ? bot : () => bot, P = closed ? [...pts, pts[0]] : pts, n = P.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = i ? P[i - 1] : closed ? P[n - 2] : P[0], b = i < n - 1 ? P[i + 1] : closed ? P[1] : P[n - 1], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l * t / 2, nz = tx / l * t / 2;
      L.push([P[i][0] - nx, P[i][1] - nz]); R.push([P[i][0] + nx, P[i][1] + nz]);
    }
    let u = 0; const Bk = this.bucket(m);
    for (let i = 0; i < n - 1; i++) {
      const y0 = T(...P[i]), y1 = T(...P[i + 1]), b0 = Bt(...P[i]), b1 = Bt(...P[i + 1]), l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
      const quad = (A, B, C, D, uv) => { const k = Bk.t.length; this.face(m, [A, B, C, D], tint); uv.forEach((v, j) => { Bk.t[k + j] = v; }); };
      quad([R[i][0], b0, R[i][1]], [R[i + 1][0], b1, R[i + 1][1]], [R[i + 1][0], y1, R[i + 1][1]], [R[i][0], y0, R[i][1]], [u, b0, u + l, b1, u + l, y1, u, y0]);
      quad([L[i + 1][0], b1, L[i + 1][1]], [L[i][0], b0, L[i][1]], [L[i][0], y0, L[i][1]], [L[i + 1][0], y1, L[i + 1][1]], [u + l, b1, u, b0, u, y0, u + l, y1]);
      this.face(m, [[L[i][0], y0, L[i][1]], [R[i][0], y0, R[i][1]], [R[i + 1][0], y1, R[i + 1][1]], [L[i + 1][0], y1, L[i + 1][1]]], tint); u += l;
    }
    if (!closed) for (const [i, s] of [[0, 1], [n - 1, 0]]) { const a = s ? L[i] : R[i], b = s ? R[i] : L[i], y = T(...P[i]), q = Bt(...P[i]); this.face(m, [[a[0], q, a[1]], [b[0], q, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], tint); }
  }
  // an upright cylinder or cone, n-sided; smooth: rounded shading; cap: its top
  cyl(m, x, y0, z, r0, r1, h, n = 10, { rot = 0, cap = true, smooth = true, tint = 1 } = {}) {
    const B = this.bucket(m);
    if (!smooth) { for (let i = 0; i < n; i++) { const a = rot + i / n * 6.28319, b = rot + (i + 1) / n * 6.28319, p = (t, r, y) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r]; if (r1 > 1e-3) this.face(m, [p(a, r0, y0), p(b, r0, y0), p(b, r1, y0 + h), p(a, r1, y0 + h)], tint); else this.face(m, [p(a, r0, y0), p(b, r0, y0), p(b, r1, y0 + h)], tint); } }
    else { const k = B.p.length / 3, sl = (r0 - r1) / h, l = Math.hypot(1, sl); for (let i = 0; i <= n; i++) { const a = rot + i / n * 6.28319, s = Math.sin(a), c = Math.cos(a); for (const [r, y] of [[r0, y0], [r1, y0 + h]]) { B.p.push(x + s * r, y, z + c * r); B.n.push(s / l, sl / l, c / l); B.t.push(a * Math.max(r0, 0.1), y); B.c.push(tint, tint, tint); } if (i) { const j = k + i * 2; B.i.push(j - 2, j, j + 1, j - 2, j + 1, j - 1); } } }
    if (cap && r1 > 1e-3) { const P = []; for (let i = 0; i < n; i++) { const a = rot + i / n * 6.28319; P.push([x + Math.sin(a) * r1, y0 + h, z + Math.cos(a) * r1]); } this.face(m, P, tint); }
  }
  // a round bar between two points
  bar(m, A, B, r = 0.03, n = 6, tint = 1) {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(...d) || 1, w = d.map((v) => v / l), e = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let u = [e[1] * w[2] - e[2] * w[1], e[2] * w[0] - e[0] * w[2], e[0] * w[1] - e[1] * w[0]]; const ul = Math.hypot(...u); u = u.map((v) => v / ul); const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const K = this.bucket(m), k = K.p.length / 3;
    for (let i = 0; i <= n; i++) { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a), nn = [0, 1, 2].map((j) => u[j] * c + v[j] * s); for (const P of [A, B]) { K.p.push(P[0] + nn[0] * r, P[1] + nn[1] * r, P[2] + nn[2] * r); K.n.push(...nn); K.t.push(a * r, P === A ? 0 : l); K.c.push(tint, tint, tint); } if (i) { const j = k + i * 2; K.i.push(j - 2, j, j + 1, j - 2, j + 1, j - 1); } }
  }
  // raw triangles: positions, indices (normals computed)
  mesh(m, P, I, uv) { const B = this.bucket(m), k = B.p.length / 3, g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); for (const v of P) B.p.push(v); for (const v of g.attributes.normal.array) B.n.push(v); for (let i = 0; i < P.length / 3; i++) { B.t.push(uv ? uv[i * 2] : P[i * 3], uv ? uv[i * 2 + 1] : P[i * 3 + 2]); B.c.push(1, 1, 1); } for (const v of I) B.i.push(v + k); }
  // one mesh per material; M: the materials by name; opts.shadow
  group(M, { cast = true, receive = true } = {}) {
    const g = new Group();
    for (const [k, B] of Object.entries(this.b)) {
      if (!B.i.length) continue; const G = new BufferGeometry();
      G.setAttribute('position', new Float32BufferAttribute(B.p, 3)); G.setAttribute('normal', new Float32BufferAttribute(B.n, 3)); G.setAttribute('uv', new Float32BufferAttribute(B.t, 2)); G.setAttribute('color', new Float32BufferAttribute(B.c, 3)); G.setIndex(B.i);
      const m = new Mesh(G, M[k]); if (!M[k]) throw new Error('kit: no material ' + k); m.castShadow = cast; m.receiveShadow = receive; m.name = k; g.add(m);
    }
    return g;
  }
}
// an instanced copy of a kit's group at many places: list of { x, y, z, rot, s }
export { Kit as default };
