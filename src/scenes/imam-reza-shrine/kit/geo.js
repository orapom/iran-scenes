// Geometry helpers of the shrine kits: boxes and prisms, merged by material; placing along a side of a courtyard.
import { BoxGeometry, BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, Path, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const box = (x0, x1, y0, y1, z0, z1) => new BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
// a list of geometries per material, merged into one mesh each
export function bins() {
  const B = new Map();
  return {
    add(mat, ...gs) { if (!B.has(mat)) B.set(mat, []); B.get(mat).push(...gs); },
    mesh(name, o = {}) { const G = new Group(); G.name = name; for (const [mat, gs] of B) { const m = new Mesh(merge(gs), mat); m.castShadow = o.cast ?? true; m.receiveShadow = true; G.add(m); } return G; },
  };
}
export function merge(gs) { // same attributes for all: position, normal, uv (aDeep kept when all have it)
  const deep = gs.every((g) => g.attributes.aDeep);
  return mergeGeometries(gs.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k) && !(deep && k === 'aDeep')) q.deleteAttribute(k); if (!q.attributes.uv) q.setAttribute('uv', new Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; }));
}
export function shapeOf(pts, holes = []) { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); for (const h of holes) { const p = new Path(); h.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); } return s; }
// a prism over an [x, z] outline, from y0 to y1, with courts cut out
export function prism(poly, y0, y1, holes = []) {
  const g = new ExtrudeGeometry(shapeOf(poly.map(([x, z]) => [x, -z]), holes.map((h) => h.map(([x, z]) => [x, -z]))), { depth: y1 - y0, bevelEnabled: false }); return g.rotateX(-Math.PI / 2).translate(0, y0, 0);
}
export const plate = (pts, holes, z) => new ShapeGeometry(shapeOf(pts, holes), 8).translate(0, 0, z);
export const deep = (g, v) => { g = g.index ? g.toNonIndexed() : g; g.setAttribute('aDeep', new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1)); return g; };
// the inside of an opening swept back from z0 to z1 (outline from bottom left round to bottom right)
export function reveal(pts, z0, z1, uvOf) {
  const P = [], N = [], U = [], A = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, ny = -(bx - ax) / l;
    for (const [x, y, z, a] of [[ax, ay, z0, 0], [bx, by, z1, 1], [bx, by, z0, 0], [ax, ay, z0, 0], [ax, ay, z1, 1], [bx, by, z1, 1]]) { P.push(x, y, z); N.push(nx, ny, 0); U.push(...(uvOf ? uvOf(x, y, z) : [(x + y) / 2, z / 2])); A.push(a); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('aDeep', new Float32BufferAttribute(A, 1)); return g;
}
export function planarUV(g, x0, w, h, y0 = 0) { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) - x0) / w; u[i * 2 + 1] = (p.getY(i) - y0) / h; } g.setAttribute('uv', new Float32BufferAttribute(u, 2)); return g; }
export function floorPlane(x0, x1, z0, z1, y, period = 1) { const g = new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / period, p.getZ(i) / period); return g; }
// a side of a rect seen from inside: start point, length, turn about y (local +x along it, +z into the court), and the
// coordinate along it of an absolute position
export function side(R, k) {
  if (k === 's') return { x: R.x0, z: R.z0, L: R.x1 - R.x0, rot: 0, s: (a) => a - R.x0 };
  if (k === 'n') return { x: R.x1, z: R.z1, L: R.x1 - R.x0, rot: Math.PI, s: (a) => R.x1 - a };
  if (k === 'e') return { x: R.x1, z: R.z0, L: R.z1 - R.z0, rot: -Math.PI / 2, s: (a) => a - R.z0 };
  return { x: R.x0, z: R.z1, L: R.z1 - R.z0, rot: Math.PI / 2, s: (a) => R.z1 - a };
}
// the still meshes under a group, baked into one mesh per material (fewer draws from the air); instanced meshes stay
export function compact(G) {
  G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), L = new Map(), gone = [];
  G.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.children.length) return; const k = [o.material.uuid, o.castShadow, o.receiveShadow, Object.keys(o.geometry.attributes).sort()].join(); if (!L.has(k)) L.set(k, []); L.get(k).push(o); });
  for (const os of L.values()) { if (os.length < 2) continue; const gs = os.map((o) => { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return g.applyMatrix4(inv.clone().multiply(o.matrixWorld)); }), g = mergeGeometries(gs); if (!g) continue; const m = new Mesh(g, os[0].material); m.castShadow = os[0].castShadow; m.receiveShadow = os[0].receiveShadow; gone.push(...os); G.add(m); }
  for (const o of gone) o.removeFromParent(); return G;
}
