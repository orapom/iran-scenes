// Small geometry helpers the halls share: flat shapes and slabs from plan outlines, merging, and instanced pools whose
// members are chosen again as the visitor moves (no allocation per frame).
import { Shape, Path, ShapeGeometry, ExtrudeGeometry, BoxGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ring = (P, C) => { const s = new C(); P.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); return s; };
const shape = (P, holes = []) => { const s = ring(P, Shape); for (const h of holes) s.holes.push(ring(h, Path)); return s; };
// a flat surface over the outline P (minus holes) at height y, facing up (or down)
export function flat(P, holes, y, down = false) {
  const g = new ShapeGeometry(shape(P, holes)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  if (down) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } const n = g.attributes.normal.array; for (let k = 1; k < n.length; k += 3) n[k] = -1; }
  return g;
}
export function slab(P, holes, y0, y1) {
  const g = new ExtrudeGeometry(shape(P, holes), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g;
}
export const rect = ({ x0, x1, z0, z1 }) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function box(w, h, d, x = 0, y = 0, z = 0) { const g = new BoxGeometry(w, h, d); g.translate(x, y, z); return g; }
export function merge(list) { const a = list.some((g) => !g.index) ? list.map((g) => (g.index ? g.toNonIndexed() : g)) : list; const g = mergeGeometries(a); for (const x of list) x.dispose(); return g; }

const m4 = new Matrix4();
export function setAt(im, i, x, y, z, ry, sx = 1, sy = 1, sz = 1) {
  const c = Math.cos(ry), s = Math.sin(ry);
  m4.set(c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, 0, 0, 0, 1); im.setMatrixAt(i, m4);
}
// an instanced pool of at most `max`: begin(), push(...), end()
export function pool(geo, mat, max, name) {
  const im = new InstancedMesh(geo, mat, max); im.count = 0; im.frustumCulled = false; im.name = name; im.castShadow = im.receiveShadow = false;
  let n = 0;
  return { im, begin() { n = 0; }, push(...a) { if (n < max) setAt(im, n++, ...a); }, end() { im.count = n; im.visible = n > 0; im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.addUpdateRange(0, n * 16); im.instanceMatrix.needsUpdate = true; }, get n() { return n; } };
}
// invisible boxes for explore mode only: [x, y0, z, w, h, d, ry]
const hidden = new MeshBasicMaterial({ visible: false });
export function colliders(list, name) {
  const im = new InstancedMesh(new BoxGeometry(1, 1, 1), hidden, Math.max(1, list.length)); im.name = name; im.count = list.length; im.frustumCulled = false;
  list.forEach(([x, y, z, w, h, d, ry = 0], i) => setAt(im, i, x, y + h / 2, z, ry, w, h, d));
  return im;
}
export const mesh = (g, m, name, shadow = false) => { const o = new Mesh(g, m); o.name = name; o.castShadow = shadow; o.receiveShadow = true; return o; };
