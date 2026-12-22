// The upper rooms at the north end of the Nasir al-Mulk courtyard (p02's elevation, isometric and photo; r21, r28). West, walkable:
// the room over the entrance bay (a broad lattice window to the court, an arched door to the prayer hall's roof) and the
// north front's upper room with the open gallery beside it. East: the mirror room over the portico's last bay, its outside only.
import { Group } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import * as lattice from './mat/lattice.js';
import { triMat } from './mat/tri.js';
import { runnerTexture } from './tex.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/upper-rooms', name: { fa: 'بالاخانه‌های شمالی', en: 'Upper rooms' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 4.1, d: 5.4, h: 3.1 }, sources: ['SOURCES.md r21 r28 p02', 'NOTES.md#stairs'], budget: { tris: 900 },
};
let rugM = null;
export function build(ctx = {}) {
  const C = SITE.CY, N = SITE.NI, g = new Group(), P = new Parts(), G = new Parts(), mB = brick.build(), mI = brickIn.build(), mS = stone.build(), x0 = C.x0, x1 = -14.5, y = SITE.RANGE_H + 0.35, h = 2.9, xc = (x0 + x1) / 2, w = x1 - x0, d = 5.4; rugM ||= triMat(runnerTexture(), 1.05, { key: 'uprug', roughness: 0.95, sky: 0.8 });
  for (const [z, s] of [[C.z1, 1], [C.z0, -1]]) {   // s: away from the court
    const west = s > 0, side = (a, dz) => (a ? doorWall(0, d, y, y + h, 0.2, a) : [bayGeo(0, d, y, y + h, 0.2, a)]).map((q) => q.rotateY(-Math.PI / 2).translate(dz, 0, s > 0 ? z : z - d));
    P.add(mB, box(w, h, 0.2, xc, y, z + s * (d - 0.1))); P.add(mI, box(w, h, 0.2, xc, y, z + s * (d - 0.3)));
    // the outer side wall, to the passage from the stair a doorway (west); the inner one, the door to the roof
    const pd = west ? { u: 0.76, w: 0.95, spring: y + 2.05, crown: y + 2.45 } : null, rd = { u: d / 2, w: west ? 1.0 : 0.8, spring: y + (west ? 2.05 : 1.5), crown: y + (west ? 2.45 : 2.0) };
    P.add(mB, ...side(pd, x0 + 0.2), ...side(rd, x1)); P.add(mI, ...side(pd, x0 + 0.4), ...side(rd, x1 - 0.2));
    if (west) { P.add(woodDoorMat(), box(0.9, 2.1, 0.06, x1 - 0.62, y + 0.05, z + s * (d / 2 + 0.56))); G.add(mS, box(w - 0.1, 0.12, d, xc, y - 0.06, z + d / 2)); G.add(rugM, box(2.1, 0.015, 3.1, xc - 0.1, y + 0.06, z + d / 2)); }
    else P.add(lattice.build(), box(0.05, 1.9, 0.9, x1 - 0.25, y + 0.1, z + s * d / 2));
    P.add(lattice.build(), box(w - 1.1, 2.1, 0.08, xc, y + 0.2, z + s * 0.12));
    P.add(mB, box(w, 0.2, 0.3, xc, y, z + s * 0.15), box(w, h - 2.3, 0.3, xc, y + 2.3, z + s * 0.15)); for (const e of [x0 + 0.27, x1 - 0.27]) P.add(mB, box(0.54, h, 0.3, e, y, z + s * 0.15));
    P.add(roof.build(), box(w + 0.3, 0.12, d + 0.3, xc, y + h, z + s * d / 2)); P.add(mB, box(w + 0.4, 0.1, 0.3, xc, y + h + 0.1, z));
  }
  // ---- the north front's upper room (west) and its gallery, in the front's frame (u along it, v into the building)
  const Q = new Parts(), K = new Parts(), L = C.z1 - C.z0, T = N.T, D = N.roomD + 0.3, Y = N.up, m = L / 2, e0 = m - N.ow / 2 - 0.45, r = L - 3.73, top = 9.92, M = frameMatrix(C.x0, C.z0, [-1, 0]);
  K.add(mS, box(3.9, 0.14, T + D - 0.4, r + 1.92, Y - 0.14, 0.45 + (T + D - 0.45) / 2), box(4.4, 0.14, T - 0.1, L - (3.73 + e0) / 2, Y - 0.14, 0.1 + (T - 0.1) / 2)); K.add(rugM, box(2.1, 0.015, 3.1, r + 1.85, Y, T + 2.6));
  // the side wall with the passage's door, the ceilings, the gallery's back wall and its far end, a shelf niche row
  Q.add(mI, ...doorWall(0, T + D, Y - 0.02, 10.75, 0.2, { u: 2.35, w: 1.0, spring: Y + 2.05, crown: Y + 2.5 }).map((q) => q.rotateY(-Math.PI / 2).translate(L + 0.14, 0, 0)));
  Q.add(mI, box(3.9, 0.2, D, r + 1.85, 9.4, T + D / 2), box(3.73 + e0, 0.2, T, L - (3.73 + e0) / 2 + 1.8, top, T / 2), box(e0 - 3.73 + 0.2, top - Y, 0.12, L - (3.73 + e0) / 2, Y, T + 0.04), box(0.12, top - Y, T - 0.1, L - e0 + 0.04, Y, T / 2 + 0.05));
  for (const k of [0, 1, 2]) { Q.add(mI, bayGeo(-0.62, 0.62, 0, 2.2, 0.22, { u: 0, w: 0.8, spring: 1.35, crown: 1.75 }).translate(0, Y + 0.9, 0).rotateY(Math.PI / 2).translate(r + 0.01, 0, T + 1.0 + k * 1.6)); }
  Q.add(mI, box(0.25, 0.9, 4.8, r + 0.12, Y, T + 2.6));
  for (const [A, n] of [[Q, 'upper-north-west'], [K, 'upper-floor-north']]) { const q = A.build(n); q.children.forEach((c) => c.geometry.applyMatrix4(M)); g.add(q); }
  const fl = G.build('upper-floor-entrance'); g.add(P.build('upper-rooms'), fl); g.userData.ground = [fl, g.getObjectByName('upper-floor-north')]; g.name = 'upper-rooms'; return g;
}
