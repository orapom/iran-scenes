// A small mesh kit for the gates' parts: shapes are gathered per material into plain arrays (position, normal, uv in
// metres, colour) and come out as one mesh, or one InstancedMesh, per material. Colours are per vertex, so one white
// "trim" material serves marble trim, black plinth, green tile and voussoirs without extra draw calls.
// Frame of every module: x along the wall, y up, +z out of the wall.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, InstancedMesh, Matrix4, Vector3, Color, Shape, ShapeGeometry, ExtrudeGeometry } from 'three';

const cache = new Map();
const rgb = (c) => { if (Array.isArray(c)) return c; if (!cache.has(c)) { const k = new Color(c); cache.set(c, [k.r, k.g, k.b]); } return cache.get(c); };
const WHITE = [1, 1, 1];
const v = new Vector3(), nv = new Vector3();

export class Kit {
  constructor() { this.b = {}; this.m = null; }
  buf(k) { return this.b[k] || (this.b[k] = { p: [], n: [], u: [], c: [], i: [] }); }
  // everything added afterwards goes through this matrix (null: none)
  at(m) { this.m = m; return this; }
  push(B, x, y, z, nx, ny, nz, u, w, c) {
    if (this.m) { v.set(x, y, z).applyMatrix4(this.m); nv.set(nx, ny, nz).transformDirection(this.m); B.p.push(v.x, v.y, v.z); B.n.push(nv.x, nv.y, nv.z); }
    else { B.p.push(x, y, z); B.n.push(nx, ny, nz); }
    B.u.push(u, w); B.c.push(c[0], c[1], c[2]);
  }
  // a flat quad a b c d (anticlockwise seen from its front); uvs default to its size in metres
  quad(k, a, b, c, d, col = WHITE, uv, ck) {
    const B = this.buf(k), C = rgb(col), K = ck ? ck.map(rgb) : [C, C, C, C], s = B.p.length / 3;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) { const ex = c[0] - b[0], ey = c[1] - b[1], ez = c[2] - b[2]; nx = uy * ez - uz * ey; ny = uz * ex - ux * ez; nz = ux * ey - uy * ex; const q = Math.hypot(nx, ny, nz) || 1; nx /= q; ny /= q; nz /= q; }
    else { nx /= l; ny /= l; nz /= l; }
    const U = uv || (() => { const L = Math.hypot(ux, uy, uz), W = Math.hypot(wx, wy, wz); return [[0, 0], [L, 0], [L, W], [0, W]]; })();
    [a, b, c, d].forEach((p, i) => this.push(B, p[0], p[1], p[2], nx, ny, nz, U[i][0], U[i][1], K[i]));
    B.i.push(s, s + 1, s + 2, s, s + 2, s + 3); return this;
  }
  // a box; `skip` names faces to leave out: b(ack) d(own) t(op) f(ront) l r
  box(k, x0, x1, y0, y1, z0, z1, col = WHITE, skip = 'bd') {
    const q = (f, a, b, c, d, uv) => { if (!skip.includes(f)) this.quad(k, a, b, c, d, col, uv); };
    q('f', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
    q('b', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [[x1, y0], [x0, y0], [x0, y1], [x1, y1]]);
    q('l', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
    q('r', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [[z1, y0], [z0, y0], [z0, y1], [z1, y1]]);
    q('t', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
    q('d', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    return this;
  }
  // any three.js geometry, moved by (x, y, z)
  geo(k, g, col = WHITE, x = 0, y = 0, z = 0) {
    const B = this.buf(k), C = rgb(col), s = B.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) this.push(B, P.getX(i) + x, P.getY(i) + y, P.getZ(i) + z, N.getX(i), N.getY(i), N.getZ(i), U ? U.getX(i) : 0, U ? U.getY(i) : 0, C);
    if (g.index) for (let i = 0; i < g.index.count; i++) B.i.push(s + g.index.getX(i)); else for (let i = 0; i < P.count; i++) B.i.push(s + i);
    g.dispose(); return this;
  }
  // a flat outline [[x, y], ...] with holes, at z, facing +z; thick > 0 gives it sides going back
  plate(k, pts, z, col = WHITE, holes = [], thick = 0) {
    const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    for (const h of holes) { const q = new Shape(); h.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); s.holes.push(q); }
    if (!thick) return this.geo(k, new ShapeGeometry(s), col, 0, 0, z);
    return this.geo(k, new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }), col, 0, 0, z - thick);
  }
  // a horizontal moulding: `prof` [[out, y], ...] from the bottom up, run along `path` [[x, z], ...] whose outside is on
  // (-tz, tx); corners mitred. opts: closed, col (or one per segment), v01 (v from 0 to 1 over the height, u in `tile` m)
  sweep(k, path, prof, { closed = false, col = WHITE, v01 = false } = {}) {
    const n = path.length, E = closed ? n : n - 1, N = [], M = [];
    for (let i = 0; i < E; i++) { const a = path[i], b = path[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; N.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l, l]); }
    for (let i = 0; i < n; i++) {
      const p = closed ? N[(i + E - 1) % E] : N[Math.max(0, i - 1)], q = closed ? N[i % E] : N[Math.min(E - 1, i)];
      let mx = p[0] + q[0], mz = p[1] + q[1]; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; const c = Math.max(0.35, mx * p[0] + mz * p[1]); M.push([mx / c, mz / c]);
    }
    let vh = [0]; for (let j = 1; j < prof.length; j++) vh.push(vh[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
    if (v01) { const T = vh[vh.length - 1]; vh = vh.map((x) => x / T); }
    let s = 0;
    for (let i = 0; i < E; i++) {
      const a = path[i], b = path[(i + 1) % n], ma = M[i], mb = M[(i + 1) % n], L = N[i][2];
      for (let j = 0; j < prof.length - 1; j++) {
        const [o0, y0] = prof[j], [o1, y1] = prof[j + 1], C = Array.isArray(col) && typeof col[0] !== 'number' ? col[j] : col;
        this.quad(k, [a[0] + ma[0] * o0, y0, a[1] + ma[1] * o0], [b[0] + mb[0] * o0, y0, b[1] + mb[1] * o0], [b[0] + mb[0] * o1, y1, b[1] + mb[1] * o1], [a[0] + ma[0] * o1, y1, a[1] + ma[1] * o1],
          C, [[s, vh[j]], [s + L, vh[j]], [s + L, vh[j + 1]], [s, vh[j + 1]]]);
      }
      s += L;
    }
    return this;
  }
  // a turned solid with `seg` flat sides about (cx, cz); prof [[r, y], ...] bottom up; flat: faceted (octagon towers)
  turn(k, prof, seg, { cx = 0, cz = 0, rot = 0, col = WHITE, flat = true } = {}) {
    const B = this.buf(k); let vh = 0;
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], dv = Math.hypot(r1 - r0, y1 - y0), C = Array.isArray(col) && typeof col[0] !== 'number' ? col[j] : col; if (dv < 1e-6) continue;
      if (flat) for (let i = 0; i < seg; i++) {
        const a0 = rot + i / seg * Math.PI * 2, a1 = rot + (i + 1) / seg * Math.PI * 2, L0 = 2 * r0 * Math.sin(Math.PI / seg), L1 = 2 * r1 * Math.sin(Math.PI / seg);
        const p = (r, a, y) => [cx + r * Math.sin(a), y, cz + r * Math.cos(a)], w = i * L0;
        this.quad(k, p(r0, a0, y0), p(r0, a1, y0), p(r1, a1, y1), p(r1, a0, y1), C, [[w, vh], [w + L0, vh], [w + (L0 + L1) / 2, vh + dv], [w + (L0 - L1) / 2, vh + dv]]);
      } else {
        const s = B.p.length / 3, nr = (y1 - y0) / dv, ny = -(r1 - r0) / dv, K = rgb(C);
        for (let i = 0; i <= seg; i++) { const a = rot + i / seg * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a); for (const [r, y, w] of [[r0, y0, vh], [r1, y1, vh + dv]]) this.push(B, cx + r * sa, y, cz + r * ca, sa * nr, ny, ca * nr, i / seg * 6.28 * r0, w, K); }
        for (let i = 0; i < seg; i++) { const q = s + i * 2; B.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
      }
      vh += dv;
    }
    return this;
  }
  geometry(k) {
    const B = this.b[k], g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(B.n, 3));
    g.setAttribute('uv', new Float32BufferAttribute(B.u, 2)); g.setAttribute('color', new Float32BufferAttribute(B.c, 3)); g.setIndex(new Uint32BufferAttribute(B.i, 1)); return g;
  }
  get tris() { return Object.values(this.b).reduce((a, B) => a + B.i.length / 3, 0); }
  // out as meshes in `group`: mats maps the material keys; with `mats4` (Matrix4 list) as instances
  into(group, mats, { list = null, shadow = true, name = '' } = {}) {
    for (const k of Object.keys(this.b)) {
      const g = this.geometry(k), m = list ? new InstancedMesh(g, mats[k], list.length) : new Mesh(g, mats[k]);
      if (list) { list.forEach((x, i) => m.setMatrixAt(i, x)); m.computeBoundingSphere(); }
      m.castShadow = shadow; m.receiveShadow = true; m.name = name + ':' + k; group.add(m);
    }
    this.b = {}; return group;
  }
}

// a module's matrix on a wall: at (x, z), outward normal (nx, nz), scaled sx along the wall and sy up
export function onWall(x, z, nx, nz, sx = 1, sy = 1, y = 0) {
  return new Matrix4().makeBasis(new Vector3(nz * sx, 0, -nx * sx), new Vector3(0, sy, 0), new Vector3(nx, 0, nz)).setPosition(x, y, z);
}
// a wall run cut into cells about `pitch` long: [{ x, z, nx, nz, w }], edges shorter than `min` left plain
export function cells(path, pitch, min = pitch * 0.72, closed = false) {
  const out = [], n = path.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = path[i], b = path[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < min) continue;
    const k = Math.max(1, Math.round(L / pitch)), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    for (let j = 0; j < k; j++) { const s = (j + 0.5) * L / k; out.push({ x: a[0] + tx * s, z: a[1] + tz * s, nx: -tz, nz: tx, w: L / k, edge: i, j, k }); }
  }
  return out;
}
// the outline of a pointed arch opening: from the left foot up over the apex to the right foot. horseshoe > 0 turns the
// arch in a little under the spring, as the mosque's arches do
export function arch(w, y0, spring, apex, n = 9, horseshoe = 0) {
  const h = w / 2, H = apex - spring, R = (h * h + H * H) / (2 * h), cx = -h + R, pts = [[-h + horseshoe, y0], [-h + horseshoe, spring - H * 0.18]];
  const a1 = Math.atan2(H, -cx);   // two-centred: the left arc is about (cx, spring)
  for (let i = 0; i <= n; i++) { const a = Math.PI + (a1 - Math.PI) * i / n; pts.push([cx + R * Math.cos(a), spring + R * Math.sin(a)]); }
  for (let i = pts.length - 2; i >= 0; i--) pts.push([-pts[i][0], pts[i][1]]);
  return pts;
}
// voussoirs: a ring `t` wide round an arch's curve, `d` thick in front of z, its stones by turns of the two colours
export function voussoirs(kit, k, w, spring, apex, t, z, d, cols, n = 9, x = 0, y0 = null) {
  const inn = arch(w, spring, spring, apex, n).slice(2, -2), out = arch(w + 2 * t, spring, spring, apex + t * 1.25, n).slice(2, -2);
  for (let i = 0; i < inn.length - 1; i++) {
    const a = inn[i], b = inn[i + 1], c = out[i + 1], e = out[i], C = cols[i % cols.length], q = (p, zz) => [p[0] + x, p[1], zz];
    kit.quad(k, q(a, z + d), q(b, z + d), q(c, z + d), q(e, z + d), C);          // face (path runs left to right, seen from +z)
    kit.quad(k, q(b, z + d), q(a, z + d), q(a, z), q(b, z), C);                     // soffit
    kit.quad(k, q(e, z + d), q(c, z + d), q(c, z), q(e, z), C);                     // back of the ring
  }
  if (y0 !== null) for (const s of [-1, 1]) { const a = s < 0 ? -w / 2 - t : w / 2; kit.box(k, x + a, x + a + t, y0, spring, z, z + d, cols[1] || cols[0]); }
}
