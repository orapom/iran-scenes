// Small geometry tools the shrine's parts are built with: a bag that merges everything by material, boxes with uvs in
// metres, a wall face with arched openings cut in it, the reveals of those openings, raised brick mouldings.
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, Shape, ShapeGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { archPts } from '../../lib/shrine/arch.js';

const plain = (g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (!q.attributes.normal) q.computeVertexNormals(); if (!q.attributes.uv) metreUV(q); return q; };

// a plain material's colour, roughness and metal written on the points
function paint(g, mat) { const n = g.attributes.position.count, C = new Float32Array(n * 3), R = new Float32Array(n * 2), c = mat.color; for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); R[i * 2] = mat.roughness; R[i * 2 + 1] = mat.metalness; } g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('aRM', new Float32BufferAttribute(R, 2)); }
export class Bag {
  constructor(name) { this.name = name; this.m = new Map(); }
  add(mat, geo, mx) { const g = plain(geo); if (mx) g.applyMatrix4(mx); if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this; }
  // cast: false (none), true (all), or a function of the material
  group(cast = true) {
    const G = new Group(), one = new Map(); G.name = this.name || 'bag'; const put = (g, mat, c) => { const m = new Mesh(g, mat); m.castShadow = c; m.receiveShadow = true; G.add(m); };
    for (const [mat, L] of this.m) { const c = typeof cast === 'function' ? cast(mat) : cast, g = L.length > 1 ? mergeGeometries(L) : L[0], f = mat.userData?.flat?.();
      if (!f) { put(g, mat, c); continue; } const k = `${f.name}${c}`; paint(g, mat); if (!one.has(k)) one.set(k, [f, c, []]); one.get(k)[2].push(g); }
    for (const [f, c, L] of one.values()) put(L.length > 1 ? mergeGeometries(L) : L[0], f, c);   // all plain colours of a part are one mesh (context.js, `plainAll`)
    return G;
  }
}
// uvs in metres from the position, by the face's main direction
export function metreUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ay > ax && ay > az ? [x, z] : ax > az ? [z, y] : [x, y]; uv[i * 2] = u; uv[i * 2 + 1] = v; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export function box(x0, x1, y0, y1, z0, z1) { return metreUV(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).toNonIndexed().translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
export const at = (x, y, z, ry = 0) => new Matrix4().makeRotationY(ry).setPosition(x, y, z);
// the mirror image across x = 0, its faces turned back outward
export function mirrorX(g) {
  const q = plain(g.clone()), p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv;
  for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); }
  for (const [a, k] of [[p, 3], [n, 3], [u, 2]]) for (let i = 0; i < p.count; i += 3) for (let c = 0; c < k; c++) { const t = a.array[(i + 1) * k + c]; a.array[(i + 1) * k + c] = a.array[(i + 2) * k + c]; a.array[(i + 2) * k + c] = t; }
  return q;
}
// round: a half circle over the springing (the doors and windows of the halls of piers)
export const arch = (o, n = 12) => (o.round ? [[o.x - o.w / 2, o.y0 ?? 0], ...Array.from({ length: n * 2 + 1 }, (_, i) => { const a = Math.PI * (1 - i / (n * 2)); return [o.x + Math.cos(a) * o.w / 2, o.spring + Math.sin(a) * o.w / 2]; }), [o.x + o.w / 2, o.y0 ?? 0]] : archPts(o.x - o.w / 2, o.x + o.w / 2, o.y0 ?? 0, o.spring, o.apex, n, o.pow ?? 1.9));

// a flat wall face in the plane z = 0 looking to +z: outline [[x, y], ...], openings as outlines; uv = (x - u0) / su, (y - v0) / sv
export function face(outline, holes = [], uv = {}) {
  const s = new Shape(); outline.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  for (const h of holes) { const q = new Shape(); h.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); s.holes.push(q); }
  const g = new ShapeGeometry(s).toNonIndexed(), p = g.attributes.position, a = g.attributes.uv, u0 = uv.u0 ?? 0, v0 = uv.v0 ?? 0, su = uv.su ?? 1, sv = uv.sv ?? 1;
  for (let i = 0; i < p.count; i++) a.setXY(i, (p.getX(i) - u0) / su, (p.getY(i) - v0) / sv);
  return g;
}
function quads(L) {   // L: [[p0, p1, p2, p3, normal, uv4], ...], wound to face the normal
  const P = [], N = [], U = [], a = new Vector3(), b = new Vector3();
  for (const [p0, p1, p2, p3, n, uv] of L) { a.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]); b.set(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]); a.cross(b);
    const f = a.x * n[0] + a.y * n[1] + a.z * n[2]; for (const k of f < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { P.push(...[p0, p1, p2, p3][k]); N.push(...n); U.push(...uv[k]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
export { quads };
// the inner sides of an opening (jambs and soffit) running back from z0 to z1; open: leave the sill out
export function reveal(pts, z0, z1, sill = true) {
  const L = []; let s = 0; const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  for (let i = 0; i < pts.length - (sill ? 0 : 1); i++) { const p = pts[i], q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1e-6) continue; let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l, 0];
    if (n[0] * (cx - (p[0] + q[0]) / 2) + n[1] * (cy - (p[1] + q[1]) / 2) < 0) n = [-n[0], -n[1], 0];
    L.push([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1], n, [[0, s], [0, s + l], [z0 - z1, s + l], [z0 - z1, s]]]); s += l; }
  return quads(L);
}
// a raised strip w wide standing d proud of the plane z = 0 along a line of points (an arch's brick edge); it lies
// outside the line (away from the middle) and its uv runs across (u) and along (v), in metres
export function moulding(pts, w, d, closed = false) {
  const n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, O = [];
  const seg = (i, j) => { const l = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) || 1; let q = [-(pts[j][1] - pts[i][1]) / l, (pts[j][0] - pts[i][0]) / l]; if (q[0] * ((pts[i][0] + pts[j][0]) / 2 - cx) + q[1] * ((pts[i][1] + pts[j][1]) / 2 - cy) < 0) q = [-q[0], -q[1]]; return q; };
  for (let i = 0; i < n; i++) { const a = i > 0 || closed ? seg((i + n - 1) % n, i) : seg(i, i + 1), b = i < n - 1 || closed ? seg(i, (i + 1) % n) : a, m = [a[0] + b[0], a[1] + b[1]], k = 2 / Math.max(0.6, m[0] * m[0] + m[1] * m[1]); O.push([pts[i][0] + m[0] * k * w, pts[i][1] + m[1] * k * w, seg(Math.min(i, n - 2), Math.min(i, n - 2) + 1)]); }
  const L = []; let s = 0;
  for (let i = 0; i < n - (closed ? 0 : 1); i++) { const j = (i + 1) % n, p = pts[i], q = pts[j], a = O[i], b = O[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]), m = seg(i, j), uv = [[0, s], [0, s + l], [w, s + l], [w, s]];
    L.push([[...p, d], [...q, d], [b[0], b[1], d], [a[0], a[1], d], [0, 0, 1], uv]);
    L.push([[...p, 0], [...q, 0], [...q, d], [...p, d], [-m[0], -m[1], 0], [[0, s], [0, s + l], [d, s + l], [d, s]]], [[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d], [a[0], a[1], d], [m[0], m[1], 0], [[0, s], [0, s + l], [d, s + l], [d, s]]]); s += l; }
  return quads(L);
}
// an upright raised brick strip between x0 and x1
export const post = (x0, x1, y0, y1, d) => { const g = box(x0, x1, y0, y1, 0, d); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) - x0); return g; };
