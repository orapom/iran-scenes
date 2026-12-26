// Many small things (grass, grit) laid out as instances in square cells of ground, each cell drawn only from near by.
import { Group, InstancedMesh, Vector3 } from 'three';

// list: things with x at [0], z at [2]; set(thing, i, mesh) writes its matrix and colour
export function scatter(...a) { const it = scatterSteps(...a); let q; while (!(q = it.next()).done); return q.value; }
// (the same with a rest after every thousand or so)
export function* scatterSteps(list, geo, mat, set, { cell = 12, range = 48, name = '', shadow = false } = {}) {
  const G = new Group(), cells = new Map(), p = new Vector3(); G.name = name;
  for (const q of list) { const k = Math.floor(q[0] / cell) + ',' + Math.floor(q[2] / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  let n = 0; for (const L of cells.values()) {
    if ((n += L.length) > 1500) { n = 0; yield; }
    const m = new InstancedMesh(geo, mat, L.length); L.forEach((q, i) => set(q, i, m)); m.castShadow = shadow; m.receiveShadow = true; m.userData.noCollide = true; m.name = name; m.computeBoundingSphere(); G.add(m);
  }
  G.userData.near = (cam) => { G.updateWorldMatrix(true, false); G.worldToLocal(p.copy(cam.position)); for (const m of G.children) m.visible = p.distanceTo(m.boundingSphere.center) < range + cell * 0.75; };
  return G;
}
