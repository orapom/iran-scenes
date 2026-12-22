// Shapes shared by the two arcades: pointed arches with a true opening, their voussoir rings, small boxes with uvs in
// metres. All in one bay's frame: x along the arcade, y up, z outward (away from the Kaaba).
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, LatheGeometry, Shape, ShapeGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function merge(list) {
  const g = mergeGeometries(list.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); n.clearGroups?.(); return n; }));
  return g;
}

// the pointed arch: half width w, springing at y0, apex at y1; two arcs whose centres lie inside the opening
export function archCurve(w, y0, y1, n = 12) {
  const h = y1 - y0, c = (h * h - w * w) / (2 * w), R = w + c, a1 = Math.atan2(h, c), pts = [];   // centre at x = +-c
  for (let i = 0; i <= n; i++) { const a = a1 * i / n; pts.push([-(R * Math.cos(a) - c), y0 + R * Math.sin(a)]); }
  for (let i = n - 1; i >= 0; i--) { const [x, y] = pts[i]; pts.push([-x, y]); }
  return pts;
}

// flat faces of a wall W wide from foot to top with the arch cut out, at z = za (seen from the court) and zb (from behind)
export function archFaces(W, foot, top, curve, za, zb) {
  const s = new Shape(), a = curve[0], b = curve[curve.length - 1];
  s.moveTo(-W / 2, foot); s.lineTo(a[0], foot); for (const p of curve) s.lineTo(p[0], p[1]); s.lineTo(b[0], foot); s.lineTo(W / 2, foot); s.lineTo(W / 2, top); s.lineTo(-W / 2, top);
  const f = new ShapeGeometry(s), front = f.clone().rotateY(Math.PI).translate(0, 0, za), list = [front];
  { const u = front.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, -u.getX(i)); }
  if (zb !== undefined) list.push(f.translate(0, 0, zb));
  return merge(list);
}

// the underside of the arch and its jambs, from za to zb; uv: along the curve, across the depth
export function archSoffit(curve, foot, za, zb) {
  const P = [[curve[0][0], foot], ...curve, [curve[curve.length - 1][0], foot]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  return strip(P, (q) => [q[0], q[1], za], (q) => [q[0], q[1], zb], (nx, ny) => [nx, ny, 0], zb - za);
}

// the ring of voussoirs round the arch, `t` wide, standing `o` proud of the face at z = za (and of the back at zb)
export function archRing(curve, t, za, o, zb) {
  const N = curve.length, out = curve.map((p, i) => { const a = curve[Math.max(0, i - 1)], b = curve[Math.min(N - 1, i + 1)]; let nx = a[1] - b[1], ny = b[0] - a[0]; const l = Math.hypot(nx, ny); return i === (N - 1) / 2 ? [p[0], p[1] + t * 1.12] : [p[0] + nx / l * t, p[1] + ny / l * t]; });
  const L = [strip(curve.map((p, i) => [...p, i]), (q) => [q[0], q[1], za - o], (q) => [...out[q[2]], za - o], () => [0, 0, -1], t),
    strip(curve.map((p, i) => [...p, i]), (q) => [...out[q[2]], za - o], (q) => [...out[q[2]], za], (nx, ny) => [-nx, -ny, 0], o)];
  if (zb !== undefined) L.push(strip(curve.map((p, i) => [...p, i]), (q) => [...out[q[2]], zb + o], (q) => [q[0], q[1], zb + o], () => [0, 0, 1], t));
  return merge(L);
}
function strip(P, A, B, N, width) {
  const pos = [], nor = [], uv = []; let u = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const p = P[i], r = P[i + 1], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy), n = N(dy / l, -dx / l), a = A(p), b = A(r), c = B(r), d = B(p);
    // wind the quad so that it faces its normal
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    const Q = [[a, u, 0], [b, u + l, 0], [c, u + l, width], [d, u, width]], o = x[0] * n[0] + x[1] * n[1] + x[2] * n[2] > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
    for (const k of o) { pos.push(...Q[k][0]); nor.push(...n); uv.push(Q[k][1], Q[k][2]); } u += l;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// a box from its limits, uvs in metres (u = the horizontal run, v = height)
export function block(x0, x1, y0, y1, z0, z1) {
  const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u.setXY(i, ax > 0.5 ? p.getZ(i) : p.getX(i), ay > 0.5 ? p.getZ(i) : p.getY(i)); }
  return g;
}
export const turned = (pts, seg = 12) => { const g = new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.6, p.getY(i)); return g; };
