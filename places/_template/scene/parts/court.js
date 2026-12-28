// The court: three walls with blind arches between piers, and the door into the hall. What the opening view shows.
import { Group } from 'three';
import { COURT as C, DOOR } from './plan.js';
import { boxes } from './box.js';
export const meta = { id: 'PLACE_ID/court', name: { fa: 'حیاط', en: 'Court' }, kind: 'building', place: 'PLACE_ID', made: 'code', size: { w: 25, d: 19, h: 5.6 }, sources: ['places/PLACE_ID/NOTES.md#court'], budget: { tris: 4000 } };
export function* build(S) {
  const g = new Group(), L = [], x = C.w / 2, z = C.d / 2, side = (C.w - DOOR.w) / 2; g.name = 'court';
  L.push([-(DOOR.w + side) / 2, 0, -z, side, C.wall, 0.8], [(DOOR.w + side) / 2, 0, -z, side, C.wall, 0.8], [0, DOOR.h, -z, DOOR.w, C.wall - DOOR.h, 0.8], [-x, 0, 0, 0.8, C.wall, C.d], [x, 0, 0, 0.8, C.wall, C.d]); yield;
  for (let i = 0; i <= C.bays; i++) { const u = -x + i * C.w / C.bays; if (Math.abs(u) > DOOR.w / 2 + 0.3) L.push([u, 0, -z + 0.55, 0.5, C.wall, 0.4, 0xcdb88f]); const v = -z + i * C.d / C.bays; L.push([-x + 0.55, 0, v, 0.4, C.wall, 0.5, 0xcdb88f], [x - 0.55, 0, v, 0.4, C.wall, 0.5, 0xcdb88f]); } yield;
  for (const [a, b, w, d] of [[0, -z, C.w + 1, 1.1], [-x, 0, 1.1, C.d], [x, 0, 1.1, C.d]]) L.push([a, C.wall, b, w, 0.35, d, 0xb79a6b]);
  g.add(boxes(L, S.near, 'court')); return g;
}
