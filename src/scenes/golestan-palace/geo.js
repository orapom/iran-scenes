// Small geometry helpers shared by the palace's parts: shapes from point lists, slabs with holes, plates, boxes, quads
// with their own UVs, and the mirror image of a geometry about x = 0 (the front is symmetrical).
import { Shape, Path, ExtrudeGeometry, ShapeGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute } from 'three';

export const shapeOf = (pts) => { const s = new Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; };
export const pathOf = (pts) => { const h = new Path(); h.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) h.lineTo(pts[i][0], pts[i][1]); h.closePath(); return h; };
export const rect = (xa, xb, ya, yb) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];
export function slab(outer, holes, zFront, depth) {
  const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h));
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, zFront - depth); return g.toNonIndexed();
}
export function plate(outer, holes, z) { const s = shapeOf(outer); for (const h of holes) s.holes.push(pathOf(h)); const g = new ShapeGeometry(s); g.translate(0, 0, z); return g.toNonIndexed(); }
export const box = (xa, xb, ya, yb, za, zb) => { const g = new BoxGeometry(xb - xa, yb - ya, zb - za); g.translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2); return g.toNonIndexed(); };
export const quad = (pts, uvs) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...pts[0], ...pts[1], ...pts[2], ...pts[0], ...pts[2], ...pts[3]], 3)); g.setAttribute('uv', new Float32BufferAttribute([...uvs[0], ...uvs[1], ...uvs[2], ...uvs[0], ...uvs[2], ...uvs[3]], 2)); g.computeVertexNormals(); return g; };
export function mirrorX(g0) {   // non-indexed in, non-indexed out; the triangles turned so that they still face outwards
  const g = g0.clone(), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); }
  for (let i = 0; i < p.count; i += 3) for (const a of [p, n, uv]) { if (!a) continue; const s = a.itemSize; for (let k = 0; k < s; k++) { const t = a.array[(i + 1) * s + k]; a.array[(i + 1) * s + k] = a.array[(i + 2) * s + k]; a.array[(i + 2) * s + k] = t; } }
  return g;
}
// a wall xa..xb, ya..yb with an arched opening (points as archPts gives them), as separate pieces: beside, over and
// under it. A walker is stopped by a triangle's whole footprint, so no triangle may reach across a door
export function pierce(xa, xb, ya, yb, hole) {
  const a = hole[0][0], b = hole[hole.length - 1][0], y = hole[0][1], L = [];
  if (a > xa) L.push(rect(xa, a, ya, yb)); if (b < xb) L.push(rect(b, xb, ya, yb)); if (y > ya + 0.01) L.push(rect(a, b, ya, y));
  L.push([[a, yb], ...hole.slice(1, -1), [b, yb]].filter((p, i, q) => !i || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 1e-4)); return L;
}
