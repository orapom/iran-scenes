// The cemetery about 2500 BC beside its low heaps (ground.js): ten graves open, one of each kind, one burial being made ready.
import { Group, Mesh } from 'three';
import { Mud, Stuff } from '../mesh.js';
import { pits } from './pits.js';
import { burial } from './burial.js';
import { goods } from './goods.js';
export { TEN } from './places.js';
export function cemetery(H, mats) {
  const k = { M: new Mud(), S: new Stuff(), R: new Stuff() }, group = new Group(); group.name = 'cemetery'; const surface = (x, z) => H(x, z); pits(k.M, surface, k.S); goods(k, surface); const b = burial(k, surface); group.add(b.goods);
  for (const [B, m, c] of [[k.M, mats.mud, 1], [k.S, mats.stuff, 1], [k.R, mats.reed, 1], [k.S.shade, mats.shade, 0]]) { const o = new Mesh(B.geometry(), m); o.castShadow = o.receiveShadow = !!c; group.add(o); }
  return { group, folk: b.folk, update(p) { const near = Math.hypot(p.x - b.at[0], p.z - b.at[1]) < 26, was = b.goods.visible; b.goods.visible = near; return was !== near; } };
}
