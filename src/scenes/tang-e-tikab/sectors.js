// A large sheet or a wide scatter drawn piece by piece: the same points and the same material, but only the pieces that lie in the picture are sent
// through the card. The far ridges, the town and the hills stand all round the visitor, who sees a quarter of them at a time.
import { Mesh, InstancedMesh, BufferGeometry, BufferAttribute, Sphere, Vector3, Matrix4, Color } from 'three';
// key(x, z) of a triangle's middle -> name of its piece; the pieces share the mesh's points. Returns the list of pieces (the mesh itself is not used any more)
export function pieces(mesh, key) {
  const g = mesh.geometry, P = g.attributes.position.array, I = g.index.array, by = new Map(), out = [], v = new Vector3();
  for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = key((P[a] + P[b] + P[c]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3); let L = by.get(k); if (!L) by.set(k, L = []); L.push(I[i], I[i + 1], I[i + 2]); }
  for (const L of by.values()) {
    const q = new BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new BufferAttribute(P.length / 3 < 65536 ? new Uint16Array(L) : new Uint32Array(L), 1));
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const i of L) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i * 3 + k]); hi[k] = Math.max(hi[k], P[i * 3 + k]); }
    const c = new Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2); let r = 0; for (const i of L) r = Math.max(r, v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).distanceToSquared(c)); q.boundingSphere = new Sphere(c, Math.sqrt(r) + 0.5);
    const m = new Mesh(q, mesh.material); m.castShadow = mesh.castShadow; m.receiveShadow = mesh.receiveShadow; m.renderOrder = mesh.renderOrder; m.name = mesh.name; m.userData = { ...mesh.userData }; out.push(m);
  }
  return out;
}
// the same for many like things: key(x, z) of each one's place
export function flocks(im, key) {
  const by = new Map(), M = new Matrix4(), C = new Color(), out = []; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const k = key(M.elements[12], M.elements[14]); let L = by.get(k); if (!L) by.set(k, L = []); L.push(i); }
  for (const L of by.values()) { const m = new InstancedMesh(im.geometry, im.material, L.length); L.forEach((i, j) => { im.getMatrixAt(i, M); m.setMatrixAt(j, M); if (im.instanceColor) { im.getColorAt(i, C); m.setColorAt(j, C); } }); m.computeBoundingSphere(); m.boundingSphere.radius += 0.5; m.castShadow = im.castShadow; m.receiveShadow = im.receiveShadow; m.renderOrder = im.renderOrder; m.name = im.name; out.push(m); }
  im.dispose(); return out;
}
export const bearing = (n) => (x, z) => Math.floor((Math.atan2(z, x) / (2 * Math.PI) + 1) * n) % n;
export const squares = (s) => (x, z) => `${Math.floor(x / s)},${Math.floor(z / s)}`;
