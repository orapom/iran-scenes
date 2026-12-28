// The hall inside: made when somebody comes near (nearPart in the scene), let go when they are long gone. A yield between its steps.
import { Group } from 'three';
import { DOOR, HALL as H } from './plan.js';
import { boxes } from './box.js';
export const meta = { id: 'PLACE_ID/hall', name: { fa: 'تالار', en: 'Hall' }, kind: 'building', place: 'PLACE_ID', made: 'code', size: { w: 16, d: 10, h: 5.4 }, sources: ['places/PLACE_ID/NOTES.md#hall'], budget: { tris: 6000 } };
export function* build(S) {
  const g = new Group(), L = [], x = H.w / 2, z0 = H.z - H.d / 2, z1 = H.z + H.d / 2, s = (H.w - DOOR.w) / 2; g.name = 'hall';
  L.push([0, 0, z0, H.w, H.h, 0.6], [-x, 0, H.z, 0.6, H.h, H.d], [x, 0, H.z, 0.6, H.h, H.d], [-(DOOR.w + s) / 2, 0, z1, s, H.h, 0.4], [(DOOR.w + s) / 2, 0, z1, s, H.h, 0.4], [0, DOOR.h, z1, DOOR.w, H.h - DOOR.h, 0.4]); yield;
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { const u = -6 + i * 4, v = H.z + k * 2; L.push([u, 0, v, 0.7, 0.3, 0.7, 0xb8b0a2], [u, 0.3, v, 0.42, H.h - 0.8, 0.42, 0x8a6a44], [u, H.h - 0.5, v, 0.9, 0.5, 0.9, 0x8a6a44]); } yield;
  for (let i = 0; i < 22; i++) L.push([-x + 0.4 + i * (H.w - 0.8) / 21, H.h, H.z, 0.16, 0.2, H.d, 0x6d5233]); L.push([0, H.h + 0.2, H.z, H.w + 0.6, 0.35, H.d + 0.6, 0xb79a6b]);
  g.add(boxes(L, S.near, 'hall')); return g;
}
