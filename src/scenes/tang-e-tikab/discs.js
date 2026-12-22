// The round stone discs lying on the lawn before the cabins, places to spread a rug.
import { Group } from 'three';
import { Kit } from './kit.js';
import { stone } from './stone-material.js';
import { DISCS, LAWN_Y } from './site.js';
export const meta = {
  id: 'tang-e-tikab/discs', name: { fa: 'سکوهای گرد چمن', en: 'Round slabs on the lawn' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 24.2, d: 10.1, h: 0.3 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 1500 },
};
export function build(ctx) {
  const k = new Kit(); k.of(5).color('#f0e4cc');
  for (const [x, z, r] of DISCS) { const N = 36, P = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, q = r * (1 + 0.015 * Math.sin(a * 5 + x)); return [x + Math.cos(a) * q, z + Math.sin(a) * q]; }); k.floor(P, LAWN_Y + 0.14, 0.3); }
  const g = new Group(); g.add(k.mesh(stone(ctx), 'discs')); return g;
}
