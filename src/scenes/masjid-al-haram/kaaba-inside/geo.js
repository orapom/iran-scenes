// Small geometry helpers for the Kaaba: a wall or cloth face as a grid with rectangular openings, a profile swept round
// a rectangle with mitred corners, a coloured merge, and instances from a list of matrices.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function geom(pos, uv, idx) {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  if (idx) g.setIndex(idx); g.computeVertexNormals(); return g;
}
// x0..x1 by y0..y1 in cells of about `step`, cells inside any of holes [x0, y0, x1, y1] left out; z = zf(x, y); uv = metres
export function gridFace([x0, x1], [y0, y1], step, holes = [], zf = () => 0) {
  const cuts = (a, b, k, l) => {
    const s = [a, b]; for (const h of holes) for (const v of [h[k], h[l]]) if (v > a + 1e-4 && v < b - 1e-4) s.push(v);
    s.sort((p, q) => p - q); const out = [a];
    for (let i = 1; i < s.length; i++) { const d = s[i] - s[i - 1]; if (d < 1e-4) continue; const n = Math.max(1, Math.round(d / step)); for (let j = 1; j <= n; j++) out.push(s[i - 1] + d * j / n); }
    return out;
  };
  const X = cuts(x0, x1, 0, 2), Y = cuts(y0, y1, 1, 3), pos = [], uv = [], idx = [], nx = X.length;
  for (const y of Y) for (const x of X) { pos.push(x, y, zf(x, y)); uv.push(x, y); }
  for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const cx = (X[i] + X[i + 1]) / 2, cy = (Y[j] + Y[j + 1]) / 2;
    if (holes.some((h) => cx > h[0] && cx < h[2] && cy > h[1] && cy < h[3])) continue;
    const a = j * nx + i; idx.push(a, a + 1, a + nx + 1, a, a + nx + 1, a + nx);
  }
  return geom(pos, uv, idx);
}
// a profile [[out, y], ...] swept round the rectangle hx by hz (out grows away from the centre; use inward: true for
// rooms). Flat shaded along the profile, mitred at the corners; sides: which of 0 +x, 1 +z, 2 -x, 3 -z to make
export function sweepRect(profile, hx, hz, { sides = [0, 1, 2, 3], smooth = false, inward = false } = {}) {
  const parts = [];
  const C = (o, k) => { const X = hx + o, Z = hz + o; return [[X, -Z], [X, Z], [-X, Z], [-X, -Z]][k % 4]; };
  for (const s of sides) {
    const pos = [], uv = [], idx = []; let v = 0;
    for (let i = 0; i < profile.length; i++) {
      const [o, y] = profile[i], a = C(inward ? -o : o, s), b = C(inward ? -o : o, s + 1);
      if (i) v += Math.hypot(o - profile[i - 1][0], y - profile[i - 1][1]);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      pos.push(a[0], y, a[1], b[0], y, b[1]); uv.push(-L / 2, v, L / 2, v);
      if (i) { const q = (i - 1) * 2; if (inward) idx.push(q, q + 3, q + 1, q, q + 2, q + 3); else idx.push(q, q + 1, q + 3, q, q + 3, q + 2); }
    }
    let g = geom(pos, uv, idx); if (!smooth) { g = g.toNonIndexed(); g.computeVertexNormals(); } parts.push(g);
  }
  // triangles run (a, b) along the side with y rising: facing out needs a flip on this handedness
  const g = parts.length > 1 ? mergeGeometries(parts) : parts[0]; return flip(g);
}
export function flip(g) {
  const i = g.index;
  if (i) { for (let k = 0; k < i.count; k += 3) { const a = i.getX(k + 1); i.setX(k + 1, i.getX(k + 2)); i.setX(k + 2, a); } } else {
    for (const at of Object.values(g.attributes)) for (let k = 0; k < at.count; k += 3) for (let c = 0; c < at.itemSize; c++) { const a = at.array[(k + 1) * at.itemSize + c]; at.array[(k + 1) * at.itemSize + c] = at.array[(k + 2) * at.itemSize + c]; at.array[(k + 2) * at.itemSize + c] = a; }
  }
  g.computeVertexNormals(); return g;
}
export const box = (w, h, d, x = 0, y = 0, z = 0) => new BoxGeometry(w, h, d).translate(x, y, z);
export const merge = (list) => mergeGeometries(list.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
const M4 = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), S = new Vector3();
export const mat = (x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => new Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), Array.isArray(s) ? S.set(...s) : S.setScalar(s));
export function instances(g, m, list) {
  const o = new InstancedMesh(g, m, list.length); list.forEach((x, i) => o.setMatrixAt(i, x)); o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere(); return o;
}
