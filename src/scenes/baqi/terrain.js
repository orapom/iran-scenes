// The ground inside the wall: levels from plan.js on a 2.5 m grid cut to the outline, and the plain ground outside it.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, PlaneGeometry, MeshStandardMaterial } from 'three';
import { height, inside, nearestEdge } from './plan.js';
import { shared } from './soil.js';
export const meta = {
  id: 'baqi/terrain', name: { fa: 'زمین گورستان', en: 'The ground' }, kind: 'terrain', place: 'baqi', made: 'code', size: { w: 2600, d: 2600, h: 5.8 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 60000 },
};
export function build(ctx) {
  const S = 2.5, x0 = 237.5, z0 = -157.5, nx = 234, nz = 174, V = [], I = [], E = [], id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), inn = new Uint8Array((nx + 1) * (nz + 1));
  const at = (i, j) => j * (nx + 1) + i;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) inn[at(i, j)] = inside(x0 + i * S, z0 + j * S) ? 1 : 0;
  const vert = (i, j) => { const k = at(i, j); if (id[k] < 0) { let x = x0 + i * S, z = z0 + j * S; if (!inn[k]) [x, z] = nearestEdge(x, z).p; E.push(nearestEdge(x, z).d); id[k] = V.length / 3; V.push(x, height(x, z), z); } return id[k]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (inn[at(i, j)] + inn[at(i + 1, j)] + inn[at(i, j + 1)] + inn[at(i + 1, j + 1)]) { const a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1); I.push(a, c, b, b, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('aEdge', new Float32BufferAttribute(E, 1)); g.setIndex(I); g.computeVertexNormals();
  const land = new Mesh(g, shared(ctx).land); land.receiveShadow = true; land.name = 'land';
  const out = new Mesh(new PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: '#8f8475', roughness: 0.95 })); out.position.set(300, -0.12, 0);
  const G = new Group(); G.add(land, out); G.userData.land = land; return G;
}
