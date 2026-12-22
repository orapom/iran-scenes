// The way in to the Nasir al-Mulk Mosque (r30, r31, r32; plan p02): from the alley on the north-west the tiled portal, set
// askew to the mosque, 7 m wide and 7 m high, a muqarnas hood over a doorway in a carved stone frame, a stone bench on
// each side; behind the open wooden door the six-sided vestibule under a brick dome; a turn, and the vaulted bay beside
// the west hall opens on the courtyard through the eighth arch of the hall's front. All at the court's level. This file
// builds the bay and sets the other parts in place.
import { Group } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import { Y0 } from './front.js';
import * as bayVault from './bay-vault.js';
import * as brickIn from './mat/brick-in.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as vestibule from './vestibule.js';
import * as portal from './portal.js';
import * as portalDoor from './portal-door.js';
import * as fittings from './street-fittings.js';
import { ST } from './stair.js';
import { HOODS, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/entrance', name: { fa: 'سردر، هشتی و دهانهٔ ورودی', en: 'Entrance portal, vestibule and bay' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 7, d: 12, h: 7.2 }, sources: ['NOTES.md#entrance', 'SOURCES.md r30 r31 r32 p02'],
  budget: { tris: 16000 },
};
export function build(ctx = {}) {
  const E = SITE.ENTRY, g = new Group(), P = new Parts(), F = Y0 + 0.02, H = SITE.RANGE_H, A = HOODS.portal;
  const mI = brickIn.build(), mS = stone.build();
  // ---- the bay beside the hall: its front pier (1.6 m), side and back walls, dado, floor, vault
  const xc = (E.x0 + E.x1) / 2, W = E.x1 - E.x0, zf = SITE.FRONT, za = zf + 1.6, zb = E.z1, dz = zb - za, [hx, hz] = E.hashti;
  P.add(mI, bayGeo(-W / 2, W / 2, F, H, 1.58, { u: 0, w: 3.12, spring: 2.74, crown: 4.36 }).translate(xc, 0, zf + 0.01));
  P.add(mI, box(0.1, H - F, dz + 0.4, E.x1 - 0.05, F, (za + zb) / 2), ...doorWall(0, dz + 1.8, F, H, 0.5, { u: ST.doorZ - zf, w: 0.98, spring: F + 2.05, crown: F + 2.45 }).map((q) => q.rotateY(-Math.PI / 2).translate(E.x0 + 0.05, 0, zf)));   // the stair's low door in it
  const d0 = ST.doorZ - 0.49, d1 = ST.doorZ + 0.49; P.add(mS, box(0.05, 1.0, dz, E.x1 - 0.12, F, (za + zb) / 2), box(0.05, 1.0, d0 - za, E.x0 + 0.06, F, (za + d0) / 2), box(0.05, 1.0, zb - d1, E.x0 + 0.06, F, (d1 + zb) / 2));
  P.add(paving.build(), box(W, 0.2, 5.6 + 1.2, xc, F - 0.2, (zf + zb) / 2 + 0.5));
  g.add(bayVault.build(ctx, { at: [[xc, (za + zb) / 2]], su: W - 0.15, sv: dz, spring: 2.8, crown: 5.0 }));
  // ---- the vestibule (./vestibule.js), the portal askew on the alley (./portal.js), its door standing open (./portal-door.js)
  const ap = E.R * Math.cos(Math.PI / 6), nx = -Math.cos(Math.PI / 6), nz = 0.5, px = hx + nx * ap + E.n[0] * (A.d + 0.42), pz = hz + nz * ap + E.n[1] * (A.d + 0.42);
  const M = frameMatrix(px, pz, [-E.n[0], -E.n[1]]);
  g.add(P.build('entrance-rooms'), vestibule.build(ctx), portal.build(ctx, { M }), fittings.build(ctx, { M }), portalDoor.build(ctx, { M, v: A.d + 0.33, o2: portal.DOOR.w / 2, y: F }));
  g.userData = { portal: [px, pz], inside: [hx, hz] }; g.name = 'entrance'; return g;
}
