// Clothes are open shells: one sees into a sleeve, under a hem, behind a chador's edge. Drawn two-sided in one go, a figure's far inside is often shaded before the near
// outside covers it, and close to a crowd that was a third of the frame. split(mesh) draws the outsides first and the insides after everything solid, where only what
// can still be seen of them is shaded: the same picture for much less. Works for a Mesh or InstancedMesh with a two-sided material (shared materials too).
import { BackSide, DoubleSide, FrontSide, InstancedMesh, Mesh } from 'three';

const BACKS = new WeakMap(), OWN = new Set(['_listeners']);
// the same material seen from behind: it follows every change made to the other, and changes made to it (by whoever walks the scene's materials) are passed over, being made there already
function backOf(m) {
  let b = BACKS.get(m); if (b) return b; const own = { _listeners: undefined };
  b = new Proxy(m, { get: (t, k) => (k === 'side' ? BackSide : OWN.has(k) ? own[k] : Reflect.get(t, k, t)), set: (t, k, v) => { if (OWN.has(k)) own[k] = v; return true; } });
  BACKS.set(m, b); m.addEventListener('dispose', () => { b.dispatchEvent({ type: 'dispose' }); BACKS.delete(m); }); return b;
}
const follow = (o, k, get) => Object.defineProperty(o, k, { get, set() {}, configurable: true, enumerable: true });
export function split(mesh) {
  if (mesh.material.side === DoubleSide) { mesh.material.side = FrontSide; mesh.material.shadowSide ??= DoubleSide; mesh.material.needsUpdate = true; }
  const b = mesh.isInstancedMesh ? new InstancedMesh(mesh.geometry, mesh.material, 0) : new Mesh(mesh.geometry, mesh.material);
  b.name = 'insides'; b.raycast = () => {};
  follow(b, 'geometry', () => mesh.geometry); follow(b, 'material', () => backOf(mesh.material)); follow(b, 'userData', () => mesh.userData);
  follow(b, 'visible', () => mesh.material.side === FrontSide);   // (a scene that gives the mesh a two-sided material of its own has the insides already)
  follow(b, 'renderOrder', () => mesh.renderOrder + 1e-3); follow(b, 'frustumCulled', () => mesh.frustumCulled); follow(b, 'castShadow', () => false); follow(b, 'receiveShadow', () => mesh.receiveShadow);
  if (mesh.isInstancedMesh) { follow(b, 'count', () => mesh.count); follow(b, 'instanceMatrix', () => mesh.instanceMatrix); }
  mesh.add(b); return b;
}
