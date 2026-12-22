// The two rooms on the roof at the north end of the Nasir al-Mulk courtyard (p02's elevation, isometric and photo; r21, r28): one over
// the entrance bay, one over the portico's last bay («اتاق آینه» in p02's list), each with a broad lattice window to the court, an
// arched door onto the prayer hall's roof beside it and a door to the passage from its stair. Inside: plaster over a brick foot,
// a runner rug (assumed). The north front's own upper rooms are ./upper-gallery.js.
import { Group } from 'three';
import { doorWall, box, Parts } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as plaster from './mat/plaster.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import * as lattice from './mat/lattice.js';
import * as gallery from './upper-gallery.js';
import * as things from './room-things.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/upper-rooms', name: { fa: 'بالاخانه‌های شمالی', en: 'Upper rooms' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 4.1, d: 5.4, h: 3.1 }, sources: ['SOURCES.md r21 r28 p02', 'NOTES.md#stairs'], budget: { tris: 900 },
};
export function build(ctx = {}) {
  const C = SITE.CY, g = new Group(), P = new Parts(), floors = { west: new Parts(), east: new Parts() }, mB = brick.build(), mI = brickIn.build(), mG = plaster.build(), mS = stone.build(), x0 = C.x0, x1 = -14.5, y = SITE.RANGE_H + 0.35, h = 2.9, xc = (x0 + x1) / 2, w = x1 - x0, d = 5.4;
  for (const [z, s] of [[C.z1, 1], [C.z0, -1]]) {   // s: away from the court
    const west = s > 0, G = floors[west ? 'west' : 'east'], side = (a, dx) => doorWall(0, d, y, y + h, 0.2, a).map((q) => q.rotateY(-Math.PI / 2).translate(dx, 0, s > 0 ? z : z - d));
    P.add(mB, box(w + 0.04, h, 0.2, xc, y, z + s * (d - 0.06))); P.add(mB, box(w + 0.04, h, 0.03, xc, y, z + s * (d + 0.05))); P.add(mG, box(w - 0.1, h, 0.2, xc, y, z + s * (d - 0.3))); P.add(mI, box(w - 0.7, 0.8, 0.04, xc, y + 0.06, z + s * (d - 0.41)));
    // the outer side wall with the door to the stair's passage; the inner one with the door to the roof
    const pd = { u: west ? 0.76 : d - 0.76, w: 0.95, spring: y + 2.05, crown: y + 2.45 }, rd = { u: d / 2, w: 1.0, spring: y + 2.05, crown: y + 2.45 };
    P.add(mB, ...side(pd, x0 + 0.2), ...side(rd, x1)); P.add(mG, ...side(pd, x0 + 0.4), ...side(rd, x1 - 0.2));
    P.add(woodDoorMat(), box(0.9, 2.1, 0.06, x1 - 0.62, y + 0.05, z + s * (d / 2 + 0.56))); G.add(mS, box(w - 0.1, 0.12, d, xc, y - 0.06, z + s * d / 2)); G.add(gallery.rug(), gallery.rugGeo(1.96, 3.1, xc - 0.1, y + 0.075, z + s * d / 2));
    P.add(lattice.build(), box(w - 1.1, 2.1, 0.08, xc, y + 0.2, z + s * 0.12));
    P.add(mB, box(w, 0.2, 0.3, xc, y, z + s * 0.15), box(w, h - 2.3, 0.3, xc, y + 2.3, z + s * 0.15)); for (const e of [x0 + 0.27, x1 - 0.27]) P.add(mB, box(0.54, h, 0.3, e, y, z + s * 0.15));
    P.add(mG, box(w - 0.3, 0.05, d - 0.2, xc, y + h - 0.05, z + s * d / 2)); P.add(roof.build(), box(w + 0.3, 0.12, d + 0.3, xc, y + h, z + s * d / 2)); P.add(mB, box(w + 0.4, 0.1, 0.3, xc, y + h + 0.1, z));
  }
  // the east room's passage from its stair's head (as the west stair has one, stair.js): floor, outer walls, roof
  { const px = x0 - 2.9, z0 = C.z0 - 1.42, zq = C.z0 + 0.1, y1 = SITE.NI.up + 0.015, t = 8.45, fx = (x0 + 0.35 + px) / 2, fw = x0 + 0.35 - px;
    floors.east.add(mS, box(fw, 0.14, zq - z0, fx, y1 - 0.14, (zq + z0) / 2)); P.add(mG, box(fw, t - y1, 0.16, fx, y1, z0 - 0.08), box(0.16, t - y1, zq - z0, px - 0.08, y1, (zq + z0) / 2)); P.add(mB, box(fw + 0.3, t - 4.9, 0.1, fx, 4.9, z0 - 0.21), box(0.1, t - 4.9, zq - z0 + 0.3, px - 0.21, 4.9, (zq + z0) / 2)); P.add(mG, box(fw, 0.06, zq - z0, fx, t - 0.06, (zq + z0) / 2)); P.add(roof.build(), box(fw + 0.4, 0.14, zq - z0 + 0.4, fx, t, (zq + z0) / 2)); }
  { const f = y + 0.06, up = SITE.NI.up + 0.015, W = Math.PI / 2;   // what stands in them (./room-things.js)
    g.add(things.build(ctx, { at: [['cushions', xc + 0.1, f, C.z1 + d - 0.46, Math.PI], ['stand', xc - 0.5, f + 0.015, C.z1 + 3.9, 0.3], ['lamp', xc, y + h + 0.12, C.z1 + 2.4], ['ewer', xc - 1.45, f, C.z1 + 4.4], ['chest', xc + 0.1, f, C.z0 - d + 0.42, 0], ['rugs', xc - 1.3, f, C.z0 - d + 0.42, 0], ['lamp', xc, y + h + 0.12, C.z0 - 2.4],
      ['cushions', x0 - 1.5 - SITE.NI.roomD - 0.02, up, C.z1 - 1.9, W], ['ewer', x0 - 5.6, up, C.z1 - 3.1], ['stand', x0 - 3.3, up + 0.015, C.z1 - 2.7, 0.4], ['lamp', x0 - 3.6, 9.5, C.z1 - 1.9], ['rugs', x0 - 6.4, up, C.z0 + 1.2, W], ['stand', x0 - 3.7, up, C.z0 + 1.0, 0.8], ['lamp', x0 - 3.0, 9.5, C.z0 + 1.9]] })); }
  const gw = gallery.build(ctx, { west: true }), ge = gallery.build(ctx), fw = floors.west.build('upper-floor-entrance'), fe = floors.east.build('upper-floor-east'); g.add(P.build('upper-rooms'), fw, fe, gw, ge);
  g.userData.ground = [fw, ...gw.userData.ground]; g.userData.groundEast = [fe, ...ge.userData.ground]; g.name = 'upper-rooms'; return g;
}
