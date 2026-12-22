// What is too small to see from the air is not drawn: each mesh's surface is estimated once, and while the visitor is
// high up a mesh that would cover fewer than `px` pixels is left out. The meshes keep their own `visible`: this uses layers.
import { Sphere, Vector3 } from 'three';
export const meta = { id: 'imam-reza-shrine/far-cull', name: { fa: 'حذف ریزه‌ها از دور', en: 'Leaving out what is too small to see' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code' };
const A = new Vector3(), B = new Vector3(), C = new Vector3();
// the surface of a mesh in square metres, from at most 240 of its triangles, all its instances counted
function surface(o) {
  const g = o.geometry, p = g.attributes.position, ix = g.index, n = Math.floor((ix ? ix.count : p.count) / 3), step = Math.max(1, Math.floor(n / 240)); let sum = 0, k = 0;
  for (let i = 0; i < n; i += step, k++) { const at = (j) => (ix ? ix.getX(i * 3 + j) : i * 3 + j); A.fromBufferAttribute(p, at(0)); B.fromBufferAttribute(p, at(1)).sub(A); C.fromBufferAttribute(p, at(2)).sub(A); sum += B.cross(C).length() / 2; }
  let s = 1; if (o.isInstancedMesh) { const m = o.instanceMatrix.array; s = o.count * (Math.hypot(m[0], m[1], m[2]) * Math.hypot(m[4], m[5], m[6]) || 1); }
  return k ? sum * n / k * s / 2 : 0;   // half of it faces away
}
export function farCull(roots, px = 260, focal = 1700) {
  let list = null, off = false; const ball = new Sphere();
  const make = () => { list = []; for (const r of roots) { r.updateWorldMatrix(true, true); r.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.position || o.userData.noCull) return; if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); ball.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); ball.copy(o.geometry.boundingSphere); } ball.applyMatrix4(o.matrixWorld); list.push({ o, area: surface(o), c: ball.center.clone(), r: ball.radius, mask: o.layers.mask }); }); } };
  return (eye, high) => {
    if (!high) { if (off) { for (const q of list) q.o.layers.mask = q.mask; off = false; } return; }
    if (!list) make(); off = true;
    for (const q of list) { const d = Math.max(20, q.c.distanceTo(eye) - q.r * 0.5); q.o.layers.mask = q.area * focal * focal / (d * d) < px ? 0 : q.mask; }
  };
}
export function build() { return null; }
