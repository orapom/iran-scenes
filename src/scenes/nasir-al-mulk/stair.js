// The stair beside the entrance bay (Nasir al-Mulk; its place from the plan p02, its steps an estimate): a low door in the bay's
// side wall, two steep brick flights round a wall with stone treads, 24 steps up to a lit passage at the upper floor, from which
// doors lead to the north-west upper room and to the room over the entrance.
import { Group } from 'three';
import { box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/stair-entrance', name: { fa: 'پلکان کنار ورودی', en: 'Stair by the entrance' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 2.9, d: 5.5, h: 8.8 }, sources: ['SOURCES.md p02', 'NOTES.md#stairs'], budget: { tris: 900 },
};
export const ST = { x0: -21.55, x1: -18.9, xm: -20.25, z0: -6.0, z1: -1.85, y1: 5.94, doorZ: -5.2 };
export function build() {
  const F = SITE.CY.y + 0.02, { x0, x1, xm, z0, z1, y1 } = ST, n = 24, r = (y1 - F) / n, g = new Group(), P = new Parts(), T = new Parts(), mI = brickIn.build(), mB = brick.build(), mS = stone.build(), top = 8.45, zN = SITE.FRONT;
  const wa = x1 - xm - 0.1, wb = xm - 0.1 - x0, ca = (x1 + xm + 0.1) / 2, cb = (x0 + xm - 0.1) / 2, lz = -4.7, ez = z1 - 0.84;
  const step = (cx, w, za, zb, y) => { T.add(mS, box(w, 0.05, Math.abs(zb - za) + 0.03, cx, y - 0.05, (za + zb) / 2)); P.add(mI, box(w, y - 0.05 - F + 0.3, Math.abs(zb - za), cx, F - 0.3, (za + zb) / 2)); };
  step(ca, wa, z0, lz, F + 0.001);                                                              // the foot, behind the door
  for (let i = 1; i <= 8; i++) step(ca, wa, lz + (i - 1) * (ez - lz) / 8, lz + i * (ez - lz) / 8, F + i * r);
  step((x0 + x1) / 2, x1 - x0, ez, z1, F + 9 * r);                                             // the landing
  for (let i = 1; i <= 14; i++) step(cb, wb, ez - (i - 1) * (ez - z0) / 14, ez - i * (ez - z0) / 14, F + (9 + i) * r);
  T.add(mS, box(x1 + 0.35 - x0, 0.14, z0 - zN, (x0 + x1 + 0.35) / 2, y1 - 0.14, (z0 + zN) / 2));   // the passage's floor
  // the wall between the flights, breast-high over the upper one; the walls round, the breast wall over the foot
  P.add(mI, box(0.2, 5.0, ez - z0 - 0.1, xm, F, (z0 + ez) / 2 - 0.05), box(wa + 0.1, 0.95, 0.14, ca, y1, z0 + 0.07), box(0.2, 1.9, ez - z0 - 0.1, xm, F + 5.0, (z0 + ez) / 2 - 0.05));
  P.add(mI, box(0.2, top - F, z1 - zN + 0.2, x0 - 0.1, F, (z1 + zN) / 2 + 0.1), box(x1 - x0 + 0.4, top - F, 0.2, (x0 + x1) / 2, F, z1 + 0.1), box(0.3, top - 5.4, z1 - z0 + 0.5, x1 + 0.17, 5.4, (z1 + z0) / 2 + 0.25), box(x1 - x0 + 0.3, y1 - 0.14 - F, 0.2, (x0 + x1) / 2, F, z0 - 0.1));
  P.add(mB, box(0.12, top - F, z1 - zN + 0.4, x0 - 0.26, F, (z1 + zN) / 2 + 0.1), box(x1 - x0 + 0.9, top - F, 0.12, (x0 + x1) / 2 + 0.1, F, z1 + 0.26));
  P.add(roof.build(), box(x1 - x0 + 1.0, 0.16, z1 - zN + 0.5, (x0 + x1) / 2 + 0.05, top, (z1 + zN) / 2 + 0.1));
  const t = T.build('stair-treads'); g.add(P.build('stair-walls'), t); g.userData.ground = t; g.name = 'stair-entrance'; return g;
}
