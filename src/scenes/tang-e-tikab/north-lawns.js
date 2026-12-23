// The lawns between those ways: some mown and green, some dry and trodden to earth under the trees, as the satellite picture shows them apart.
import { Group, BufferAttribute } from 'three';
import { Kit } from './kit.js';
import { drape } from './drape.js';
import { groundMaterial } from './land.js';
import * as N from './north-plan.js';
import { northG, TURF_UP } from './north-field.js';
export const meta = {
  id: 'tang-e-tikab/north-lawns', name: { fa: 'چمن‌های نیمهٔ شمال غربی پارک', en: 'Lawns of the park’s north-west half' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 245, d: 359, h: 20 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 20000 },
};
export const TONE = [[N.LAWN_B, 0.2], [N.LAWN_C, 0.16], [N.LAWN_D, 0.14], [N.LAWN_E, 2], [N.LAWN_F, 2], [N.LAWN_G, 0.16], [N.LAWN_H, 0.1], [N.LAWN_N1, 0.24], [N.LAWN_N2, 2]];
export function build(ctx) {
  const k = new Kit(), R = [], g = new Group(); for (const [P, v] of TONE) { drape(k, P, (x, z) => northG(x, z) + TURF_UP, 4); while (R.length < k.p.length / 3) R.push(-v); }
  const m = k.mesh(groundMaterial(ctx), 'north-lawns'); m.geometry.setAttribute('aRock', new BufferAttribute(new Float32Array(R), 1)); m.castShadow = false; m.renderOrder = 0.6; g.add(m); return g;
}
