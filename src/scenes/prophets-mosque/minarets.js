// The ten minarets, set out on their OSM places (plan.js): the two old ones by the Ottoman hall, each its own part
// (minaret-raisiyya.js, minaret-salam.js), and the eight Saudi ones, one drawing instanced (minaret-saudi.js), the
// 70 m pair at 0.67 scale.
import { Mesh, InstancedMesh, Object3D, Group } from 'three';
import { raisiyya } from './minaret-raisiyya.js';
import { salam } from './minaret-salam.js';
import { saudi } from './minaret-saudi.js';
import { MINARETS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/minarets', name: { fa: 'مناره‌ها', en: 'The ten minarets' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 394, d: 278, h: 104 }, sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 280000 },
};

export function minarets(mat) {
  const out = [], S = MINARETS.filter((m) => m.kind === 'saudi'), o = new Object3D();
  for (const [kind, f] of [['raisiyya', raisiyya], ['salam', salam]]) { const m = MINARETS.find((q) => q.kind === kind), mesh = new Mesh(f(), mat); mesh.position.set(m.x, 0, m.z); out.push(mesh); }
  const im = new InstancedMesh(saudi(), mat, S.length);
  S.forEach((m, i) => { o.position.set(m.x, 0, m.z); o.scale.setScalar(m.h / 104); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  out.push(im);
  for (const m of out) { m.castShadow = true; m.receiveShadow = true; }
  return out;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = new Group(); g.add(...minarets(U.mat)); return partRoot(U, g); }
