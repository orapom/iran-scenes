// Two sizes of the same thing round the mataf: the arcades' many columns, merlons, domes and lamps are drawn in full near the
// eye and in a light cut further off (the far side of the court is 150 m away, where a merlon is seven pixels wide). The
// instances are shared out again whenever the eye has moved a few metres; all of them are always drawn, so shadows stay whole.
import { Group, InstancedMesh, Mesh, BoxGeometry, MeshStandardMaterial, Vector3 } from 'three';
import { instances } from './arcade-path.js';
import { CAM_LOCAL } from './plan.js';

export const meta = {
  id: 'masjid-al-haram/arcade-lod', name: { fa: 'دو اندازهٔ رواق', en: 'Two levels of detail for the arcades' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/masjid-al-haram/notes/fronts.md#cost'], budget: { tris: 24 },
};

export function lod(hi, lo, mat, list, { reach = 45, color, ...o } = {}) {
  const G = new Group(), all = instances(hi, mat, list, o), M = all.instanceMatrix.array.slice(), n = list.length, C = color && new Float32Array(n * 3);
  if (C) for (let i = 0; i < n; i++) color(i).toArray(C, i * 3);
  const near = all, far = new InstancedMesh(lo, mat, n), eye = new Vector3(), last = new Vector3(1e9, 0, 0);
  G.name = o.name || ''; far.name = near.name = o.name || ''; far.castShadow = near.castShadow; far.receiveShadow = near.receiveShadow; far.boundingSphere = near.boundingSphere;
  if (C) { const c = color(0); near.setColorAt(0, c); far.setColorAt(0, c); }
  const share = () => {
    let a = 0, b = 0; last.copy(eye);
    for (let i = 0; i < n; i++) {
      const j = i * 16, d = Math.hypot(M[j + 12] - eye.x, M[j + 14] - eye.z, eye.y * 0.7), m = d < reach ? near : far, k = d < reach ? a++ : b++;
      for (let q = 0; q < 16; q++) m.instanceMatrix.array[k * 16 + q] = M[j + q];
      if (C) for (let q = 0; q < 3; q++) m.instanceColor.array[k * 3 + q] = C[i * 3 + q];
    }
    near.count = a; far.count = b; for (const m of [near, far]) { m.instanceMatrix.needsUpdate = true; if (C) m.instanceColor.needsUpdate = true; }
  };
  eye.set(...CAM_LOCAL.pos); share();
  near.onBeforeRender = far.onBeforeRender = (r, s, cam) => { eye.setFromMatrixPosition(cam.matrixWorld); G.worldToLocal(eye); if (eye.distanceToSquared(last) > 16) share(); };
  G.add(near, far); return G;
}
// on its own: a fine and a plain block side by side
export function build() { const m = new MeshStandardMaterial({ color: 0xe8e2d6 }), G = new Group(); G.add(new Mesh(new BoxGeometry(1, 1, 1), m)); return G; }
