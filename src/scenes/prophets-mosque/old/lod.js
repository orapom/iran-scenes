// Many of one thing, each drawn in the form that suits its distance, and only those in view: InstancedMeshes filled anew when the eye has moved.
import { InstancedMesh, Group, Matrix4, Frustum, Sphere, Object3D, Mesh, BoxGeometry, MeshStandardMaterial } from 'three';
export const meta = {
  id: 'prophets-mosque/old-lod', name: { fa: 'تکثیر با جزئیات بسته به فاصله', en: 'Copies with detail by distance' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 0, d: 0, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 1000 },
};
export function lod(mat) {
  const g = new Group(), sets = [], F = new Frustum(), PV = new Matrix4(), S = new Sphere(), o = new Object3D(), last = new Matrix4(); let was = false;
  return {
    group: g,
    // geos: from the fullest to the lightest, near: up to which distance each but the last; items: [x, y, z, turn, sx, sy, sz]; r, cy: the sphere round one (unscaled)
    add(geos, near, items, { r = 3, cy = 3, max = 1e9 } = {}) { const L = items.map(([x, y, z, a = 0, sx = 1, sy = 1, sz = 1]) => { o.position.set(x, y, z); o.rotation.y = a; o.scale.set(sx, sy, sz); o.updateMatrix(); return { m: o.matrix.clone(), x, y: y + cy * sy, z, r: r * Math.max(sx, sy, sz) }; });
      const im = geos.map((q) => { const i = new InstancedMesh(q, mat, Math.max(1, L.length)); i.count = 0; i.frustumCulled = false; g.add(i); return i; }); sets.push({ L, im, near, max }); was = false; return im; },
    update(cam) {
      PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); if (was && last.equals(PV)) return; last.copy(PV); was = true; F.setFromProjectionMatrix(PV); const P = cam.position;
      for (const s of sets) { for (const i of s.im) i.count = 0; for (const q of s.L) q.d = Math.hypot(q.x - P.x, q.z - P.z, (q.y - P.y) * 0.7); s.L.sort((a, b) => a.d - b.d);   // the nearest first: they hide the rest
        for (const q of s.L) { S.center.set(q.x, q.y, q.z); S.radius = q.r; if (!F.intersectsSphere(S)) continue; const d = q.d; if (d > s.max) break; let k = 0; while (k < s.near.length && d > s.near[k]) k++; const im = s.im[k]; im.setMatrixAt(im.count++, q.m); } for (const i of s.im) i.instanceMatrix.needsUpdate = true; }
    },
  };
}
// alone: a row of boxes
export function build() { const l = lod(new MeshStandardMaterial({ color: 0xb08a5c })); l.add([new BoxGeometry(1, 1, 1)], [], [0, 1, 2, 3].map((i) => [i * 2 - 3, 0.5, 0])); for (const m of l.group.children) m.count = 4; void Mesh; return l.group; }
