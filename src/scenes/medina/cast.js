// Shadows for visitors who stand or sit still: plain figures, drawn into the stored shadow map only (never into the picture). Those who
// walk keep just the soft patch at their feet: the map is drawn again only when the sun moves, and their shadows would stay behind.
import { CylinderGeometry, SphereGeometry, InstancedMesh, Matrix4, Quaternion, Vector3, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function standing(crowds) {
  const L = crowds.flatMap((c) => c.people || []).filter((r) => !r.walking), g = mergeGeometries([new CylinderGeometry(0.17, 0.24, 1.42, 7, 1, true).translate(0, 0.73, 0), new SphereGeometry(0.13, 7, 5).translate(0, 1.58, 0)]);
  const o = new InstancedMesh(g, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), Math.max(1, L.length)), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0);
  L.forEach((r, i) => { const low = /sit|sujud/.test(r.pose), s = r.scale || 1; o.setMatrixAt(i, m.compose(new Vector3(r.x, r.y, r.z), q.setFromAxisAngle(up, r.rot), new Vector3(s * (low ? 1.5 : 1.15), s * (low ? 0.55 : 1), s * (low ? 1.6 : 0.8)))); });
  o.count = L.length; o.castShadow = true; o.name = 'standing-shadows'; o.userData.noCollide = o.userData.noReflect = true; return o;
}
