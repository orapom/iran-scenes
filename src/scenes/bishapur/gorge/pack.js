// A group of plain meshes as numbers and back, to send it from a worker to the page: no copy is made on the way (their buffers are handed over).
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
export const pack = (G) => ({ name: G.name, data: { tris: G.userData.tris }, meshes: G.children.map((m) => ({ name: m.name, mat: m.material, cast: m.castShadow, take: m.receiveShadow, cull: m.frustumCulled, I: m.geometry.index.array, A: Object.entries(m.geometry.attributes).map(([k, a]) => [k, a.array, a.itemSize]) })) });
export function unpack({ name, data, meshes }, mats) {
  const G = new Group(); G.name = name; Object.assign(G.userData, data);
  for (const q of meshes) {
    const g = new BufferGeometry(), had = new Map(); for (const [k, a, n] of q.A) { if (!had.has(a)) had.set(a, new BufferAttribute(a, n)); g.setAttribute(k, had.get(a)); } g.setIndex(new BufferAttribute(q.I, 1));
    const m = new Mesh(g, mats[q.mat]); m.name = q.name; m.castShadow = q.cast; m.receiveShadow = q.take; m.frustumCulled = q.cull; G.add(m);
  }
  return G;
}
