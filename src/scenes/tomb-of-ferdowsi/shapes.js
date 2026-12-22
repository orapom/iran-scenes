// Small geometry helpers shared by the parts of this scene.
import { BoxGeometry, PlaneGeometry, BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(Math.abs(xb - xa), yb - ya, Math.abs(zb - za)); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
export const flat = (xa, xb, za, zb, y = 0, sx = 1, sz = 1) => { const g = new PlaneGeometry(xb - xa, zb - za, sx, sz); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return g.toNonIndexed(); };
// UVs in metres (times s) by each face's main axis
export function planar(g, s = 1, ox = 0, oy = 0) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const top = ay > 0.8, side = ax > az;
    uv[i * 2] = ((top ? p.getX(i) : side ? p.getZ(i) + 0.37 : p.getX(i)) + ox) * s; uv[i * 2 + 1] = ((top ? p.getZ(i) : p.getY(i)) + oy) * s;
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export const keep = (g, names = ['position', 'normal', 'uv']) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!names.includes(k)) q.deleteAttribute(k); return q; };
export const merge = (list, names) => mergeGeometries(list.map((g) => keep(g, names)));
// a convex outline [[u, y], ...] in a vertical plane, pushed from t0 to t1 along the other horizontal axis.
// axis 'z': u runs along z and the thickness along x; axis 'x': the other way round
export function slab(pts, t0, t1, axis = 'z') {
  const pos = [], P = (u, y, t) => (axis === 'z' ? [t, y, u] : [u, y, t]);
  let area = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1]; }
  const L = (area > 0) === (axis === 'z') ? pts.slice().reverse() : pts, lo = Math.min(t0, t1), hi = Math.max(t0, t1);
  const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; const A = P(...a, lo), B = P(...b, lo), C = P(...b, hi), D = P(...a, hi); tri(A, B, C); tri(A, C, D); }
  for (let i = 1; i < L.length - 1; i++) { tri(P(...L[0], lo), P(...L[i + 1], lo), P(...L[i], lo)); tri(P(...L[0], hi), P(...L[i], hi), P(...L[i + 1], hi)); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
// a square ring of wall: outer half width h, thickness t, from y0 to y1 (hollow, so the inside can be entered)
export const ringBox = (hx, y0, y1, t = 0.9) => [box(-hx, hx, y0, y1, hx - t, hx), box(-hx, hx, y0, y1, -hx, -hx + t), box(hx - t, hx, y0, y1, -hx + t, hx - t), box(-hx, -hx + t, y0, y1, -hx + t, hx - t)];
