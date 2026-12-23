// What stops the visitor, unseen: shop walls, shutters, piers, the walls along alleys and streets come from the drawn meshes
// themselves; here only the goods, as boxes that leave a way in through every open shop's door.
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { Buf } from './geo.js';
import { boxes as grocer } from './goods/grocer.js';
import { boxes as spices } from './goods/spices.js';
import { boxes as cloth } from './goods/cloth.js';
import { boxes as gold } from './goods/gold.js';
const OWN = { grocer, spices, cloth, gold };   // counters and windows of each trade
export function goodsBoxes(shops, old) {
  const b = new Buf(), put = (s, x, z, w, d, h = 1.4) => { const f = s.f, k = Math.min(1.15, s.w / 2.5), e = s.D / 4.4, X = x * k, Z = z * e; b.box(f.x + f.R[0] * X + f.out[0] * Z, 0, f.z + f.R[1] * X + f.out[1] * Z, w * k, h, d * e, { yaw: s.yaw }); };
  for (const s of shops) { for (const [x, z, w, d] of OWN[s.trade || s.f.trade]?.(old) || []) if (s.f.lane !== 'square') put(s, s.f.seed % 3 === 1 ? -x : x, z, w, d); put(s, -1.05, -2.2, 0.42, 3.8); put(s, 1.05, -2.2, 0.42, 3.8); put(s, 0, -4.05, 2.4, 0.4); if (s.f.lane !== 'square') { put(s, -0.98, 0.42, 0.5, 0.75, 0.8); put(s, 0.98, 0.42, 0.5, 0.75, 0.8); } }
  const m = new Mesh(b.geometry(), new MeshBasicMaterial({ visible: false })); m.name = 'goods colliders'; const g = new Group(); g.add(m); return g;
}
