// The modern steel handrails on some of the door-bay steps (r0157, r0132, r0395): two slim rails per flight, each on three
// posts, with one thinner rail below. The stone steps themselves are floor blocks in sculta/interiors.mjs.
import { Group, CylinderGeometry, MeshStandardMaterial, Vector3, Quaternion } from 'three';
import { DOOR, FLOOR } from '../wing-layout.js';
import { merge, bayPlaces, instances } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/step-rail', name: { fa: 'نردهٔ پله', en: 'Step handrails' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 2.5, d: 1.7, h: 2 },
  sources: ['inventory #22: r0395 (the bay south of the west talar), r0157 and r0132 (one flight of the north front), r0103'],
};
function tube(a, b, r) {
  const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), g = new CylinderGeometry(r, r, d.length(), 8);
  return g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize())).translate(...A.add(B).multiplyScalar(.5).toArray()).toNonIndexed();
}
export function build(ctx, wings = null) {
  const root = new Group(); root.name = 'Step handrails';
  const steel = new MeshStandardMaterial({ color: 0x8d8f8e, roughness: .4, metalness: .35 }), list = [], x = DOOR.w / 2 - .28;
  const at = (z) => FLOOR * Math.max(0, Math.min(1, (.5 - z) / 1.25));
  for (const s of [-1, 1]) {
    const P = [.5, -.1, -.75].map((z) => [s * x, z]);
    for (const [px, z] of P) list.push(tube([px, at(z) - .02, z], [px, at(z) + .92, z], .018));
    for (const h of [.92, .5]) for (let i = 0; i < 2; i++) list.push(tube([P[i][0], at(P[i][1]) + h, P[i][1]], [P[i + 1][0], at(P[i + 1][1]) + h, P[i + 1][1]], h > .6 ? .022 : .012));
  }
  // one flight in the west (south of the talar), one near its other end, one each in the north and south
  const where = (b, k) => b.kind === 'door' && (k === 'west' ? (b.s < 0 && b.j === 0) || (b.s > 0 && b.j === 2) : k === 'north' ? b.s > 0 && b.j === 4 : b.s < 0 && b.j === 4);
  instances(root, wings ? bayPlaces(wings, where) : bayPlaces({ west: { bays: [{ u: 0, k: 1 }] } }, () => true), [['handrails', merge(list), steel, true]]);
  return root;
}
