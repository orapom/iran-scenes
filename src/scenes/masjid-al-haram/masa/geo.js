// Small geometry helpers for the Mas'a: boxes and quads merged into one mesh per material, plan slabs with holes,
// repeated bays as instances. All in the gallery's frame (survey.js).
import { BoxGeometry, BufferGeometry, Float32BufferAttribute, Shape, Path, ShapeGeometry, ExtrudeGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function merge(list) { const g = mergeGeometries(list.map((x) => (x.index ? x.toNonIndexed() : x))); for (const x of list) x.dispose(); return g; }
// a box from corner to corner
export function box(s0, s1, y0, y1, t0, t1) { const g = new BoxGeometry(s1 - s0, y1 - y0, t1 - t0); g.translate((s0 + s1) / 2, (y0 + y1) / 2, (t0 + t1) / 2); return g; }
export const mesh = (g, m, name, o = {}) => { const x = new Mesh(g, m); x.name = name; x.castShadow = !!o.cast; x.receiveShadow = !!o.receive; return x; };

// upright quads between plan points: [a, b, y0, y1, u0, u1, v0, v1]; seen from the left of a to b (y up), or `flip`
export function walls(list, flip = false) {
  const p = [], n = [], uv = [], ix = [];
  for (const [a, b, y0, y1, u0, u1, v0 = 0, v1 = 1] of list) {
    const k = p.length / 3, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = flip ? -1 : 1, ns = -(b[1] - a[1]) / l * s, nt = (b[0] - a[0]) / l * s;
    p.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]);
    for (let i = 0; i < 4; i++) n.push(ns, 0, nt);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v1);
    if (flip) ix.push(k, k + 2, k + 1, k, k + 3, k + 2); else ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return g;
}

const ring = (P, C) => { const s = new C(); P.forEach(([a, b], i) => (i ? s.lineTo(a, -b) : s.moveTo(a, -b))); s.closePath(); return s; };
export const shape = (P, holes = []) => { const s = ring(P, Shape); for (const h of holes) s.holes.push(ring(h, Path)); return s; };
export function slab(P, holes, y0, y1) { const g = new ExtrudeGeometry(shape(P, holes), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; }
export function flat(P, holes, y, down) {
  const g = new ShapeGeometry(shape(P, holes)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  if (down) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } const n = g.attributes.normal.array; for (let k = 1; k < n.length; k += 3) n[k] = -1; }
  return g;
}
export const rect = (s0, s1, t0, t1) => [[s0, t0], [s1, t0], [s1, t1], [s0, t1]];
export const circle = (s, t, r, n = 64) => Array.from({ length: n }, (_, i) => [s + Math.cos(i / n * Math.PI * 2) * r, t + Math.sin(i / n * Math.PI * 2) * r]);

// the same module at each [s, y, t] (or [s, y, t, ry]) of `at`
const m4 = new Matrix4();
export function repeat(geo, mat, at, name, o = {}) {
  const im = new InstancedMesh(geo, mat, at.length); im.name = name; im.castShadow = !!o.cast; im.receiveShadow = !!o.receive;
  at.forEach(([s, y, t, ry = 0], i) => { m4.makeRotationY(ry).setPosition(s, y, t); im.setMatrixAt(i, m4); });
  im.computeBoundingSphere(); return im;
}
// unseen boxes for explore mode only: [s, y0, t, along s, height, along t, ry]
const hidden = new MeshBasicMaterial({ visible: false });
export function colliders(list, name) {
  const im = new InstancedMesh(new BoxGeometry(1, 1, 1), hidden, Math.max(1, list.length)); im.name = name; im.count = list.length; im.frustumCulled = false;
  const c = new Matrix4();
  list.forEach(([s, y, t, a, h, b, ry = 0], i) => { m4.makeRotationY(ry); c.makeScale(a, h, b); m4.multiply(c).setPosition(s, y + h / 2, t); im.setMatrixAt(i, m4); });
  return im;
}
