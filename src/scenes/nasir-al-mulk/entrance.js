// The way in to the Nasir al-Mulk Mosque (r30, r31, r32; plan p02): from the alley on the north-west the tiled portal, set
// askew to the mosque, 7 m wide and 7 m high, a muqarnas hood over a doorway in a carved stone frame, a stone bench on
// each side; behind the open wooden door the six-sided vestibule under a brick dome; a turn, and the vaulted bay beside
// the west hall opens on the courtyard through the eighth arch of the hall's front. All at the court's level. (The band
// carries the Fatiha, r30; what is written over the door and in the vestibule is not read: plain panels, NOTES.md#inscriptions.)
import { Group, Matrix4 } from 'three';
import { bayGeo, doorWall, archBandGeo, vaultGeo, box, Parts, frameMatrix } from './arch.js';
import { crownBand, place, Y0 } from './front.js';
import * as niche from './niche.js';
import * as bayVault from './bay-vault.js';
import * as muqarnas from './muqarnas.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as bannai from './mat/bannai.js';
import * as panel from './panel.js';
import * as spandrel from './mat/spandrel.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import { woodDoorMat } from './door.js';
import { ST } from './stair.js';
import { HOODS, SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/entrance', name: { fa: 'سردر، هشتی و دهانهٔ ورودی', en: 'Entrance portal, vestibule and bay' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 7, d: 12, h: 7.2 }, sources: ['NOTES.md#entrance', 'SOURCES.md r30 r31 r32 p02'],
  budget: { tris: 16000 },
};
export function build(ctx = {}) {
  const E = SITE.ENTRY, g = new Group(), P = new Parts(), F = Y0 + 0.02, H = SITE.RANGE_H, A = HOODS.portal;
  const mI = brickIn.build(), mB = brick.build(), mK = bannai.build(), mS = stone.build(), mD = woodDoorMat(), mP = spandrel.build(), mH = mP;
  // ---- the bay beside the hall: its front pier (1.6 m), side and back walls, dado, floor, vault
  const xc = (E.x0 + E.x1) / 2, W = E.x1 - E.x0, zf = SITE.FRONT, za = zf + 1.6, zb = E.z1, dz = zb - za, [hx, hz] = E.hashti;
  P.add(mI, bayGeo(-W / 2, W / 2, F, H, 1.58, { u: 0, w: 3.12, spring: 2.74, crown: 4.36 }).translate(xc, 0, zf + 0.01));
  P.add(mI, box(0.1, H - F, dz + 0.4, E.x1 - 0.05, F, (za + zb) / 2), ...doorWall(0, dz + 1.8, F, H, 0.5, { u: ST.doorZ - zf, w: 0.98, spring: F + 2.05, crown: F + 2.45 }).map((q) => q.rotateY(-Math.PI / 2).translate(E.x0 + 0.05, 0, zf)));   // the stair's low door in it
  P.add(mI, bayGeo(E.x0, E.x1, F, H, 0.72, { u: hx, w: 1.7, spring: 2.0, crown: 2.95 }).translate(0, 0, zb));
  P.add(mK, archBandGeo({ u: hx, w: 1.7, spring: 2.0, crown: 2.95 }, 0.3, 0.04, F).translate(0, 0, zb - 0.04));                              // the woven brick frame (r32)
  const d0 = ST.doorZ - 0.49, d1 = ST.doorZ + 0.49; P.add(mS, box(0.05, 1.0, dz, E.x1 - 0.12, F, (za + zb) / 2), box(0.05, 1.0, d0 - za, E.x0 + 0.06, F, (za + d0) / 2), box(0.05, 1.0, zb - d1, E.x0 + 0.06, F, (d1 + zb) / 2));
  P.add(paving.build(), box(W, 0.2, 5.6 + 1.2, xc, F - 0.2, (zf + zb) / 2 + 0.5));
  g.add(bayVault.build(ctx, { at: [[xc, (za + zb) / 2]], su: W - 0.15, sv: dz, spring: 2.8, crown: 5.0 }));
  // ---- the vestibule: six walls, two of them open: toward the bay (-z) and toward the portal
  const ap = E.R * Math.cos(Math.PI / 6), side = E.R;
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 3, n = [Math.cos(a), Math.sin(a)], M = frameMatrix(hx + n[0] * ap, hz + n[1] * ap, n), door = k === 0 || k === 4;
    const q = { u: 0, w: door ? 1.6 : 1.1, spring: door ? 2.05 : 1.7, crown: door ? 2.95 : 2.35 };
    P.add(mI, bayGeo(-side / 2 - 0.2, side / 2 + 0.2, F, H, door ? 0.12 : 0.4, q).applyMatrix4(M));
    if (!door) { P.add(mI, box(1.5, 2.9, 0.15, 0, F, 0.45).applyMatrix4(M)); P.add(mS, box(1.1, 0.5, 0.4, 0, F, 0.2).applyMatrix4(M), box(side, 0.95, 0.03, 0, F, -0.01).applyMatrix4(M)); }
    P.add(mK, archBandGeo(q, 0.1, 0.03, F).translate(0, 0, -0.03).applyMatrix4(M));
  }
  P.add(paving.build(), box(4.6, 0.2, 4.4, hx, F - 0.21, hz));
  g.add(bayVault.build(ctx, { at: [[hx, hz]], su: 4.1, sv: 4.1, spring: 2.6, crown: 4.7 }));
  // ---- the portal
  const nx = -Math.cos(Math.PI / 6), nz = 0.5, px = hx + nx * ap + E.n[0] * (A.d + 0.42), pz = hz + nz * ap + E.n[1] * (A.d + 0.42);
  const M = frameMatrix(px, pz, [-E.n[0], -E.n[1]]), Q = new Parts(), w2 = E.w / 2, o2 = A.w / 2, a = { u: 0, w: A.w, spring: A.spring, crown: A.crown }, top = 5.94, T = A.d;
  for (const s of [-1, 1]) Q.add(mB, box(0.52, top + 0.02 - Y0, T, s * (o2 + 0.36), Y0, T / 2), box(0.1, A.spring - Y0, T, s * (o2 + 0.05), Y0, T / 2));
  Q.add(mB, bayGeo(-o2 - 0.62, o2 + 0.62, Y0, top + 0.02, 0.1, a), archBandGeo(a, 0.1, 0.06, Y0).translate(0, 0, -0.06));
  panel.spandrel(Q, a, o2 + 0.14, A.spring - 0.2, top - 0.12, 'gold');
  for (const s of [-1, 1]) {
    const u0 = s * (o2 + 0.62), u1 = s * w2, c = (u0 + u1) / 2, [l, r] = [u0, u1].sort((x, y) => x - y), low = { u: c, w: 0.95, spring: 1.75, crown: 2.35 };
    Q.add(mB, bayGeo(l, r, Y0, top + 0.02, T, low));
    Q.add(mK, box(1.1, 2.1, 0.06, c, 0.68, 0.3)); Q.add(mB, box(1.1, 1.05, 0.06, c, Y0, 0.3)); Q.add(mS, box(0.95, 0.68 - Y0 - 0.35, 0.35, c, Y0, 0.16));                                   // the low niche in woven brick, its seat
    panel.square(Q, 1.0, 0.95, c, 2.55, 'gold'); panel.wall(Q, 1.0, 2.13, c, 3.62, -0.04, { ground: 'rose', design: 3, sky: 0.95 });
    for (const y of [2.47, 3.54]) Q.add(mB, box(1.14, 0.055, 0.055, c, y, -0.027));
    for (const e of [s * (o2 + 0.38), s * (w2 - 0.2)]) { panel.strip(Q, e, 0.36, 0.7, top - 0.12, 0.045); for (const t of [-1, 1]) Q.add(mB, box(0.045, top - 0.8, 0.06, e + t * 0.2, 0.7, -0.03)); }
    Q.add(mS, box(0.62, 0.7 - Y0, 0.09, s * (o2 + 0.31), Y0, -0.045), box(0.4, 0.7 - Y0, 0.09, s * (w2 - 0.2), Y0, -0.045), box(0.42, 0.45, T - 0.1, s * (o2 - 0.21), Y0, T / 2 + 0.05));   // dado; the benches
    Q.add(mH, box(0.1, A.spring + 0.1 - Y0, T, s * (o2 + 0.02), Y0, T / 2)); panel.wall(Q, T - 0.1, A.spring - 0.75, 0, 0.72, -0.04, { ground: 'rose', design: 4, M: new Matrix4().makeRotationY(s * Math.PI / 2).setPosition(s * (o2 - 0.03), 0, T / 2) });
  }
  crownBand(Q, -w2, w2, top, E.h, 0.6, [{ name: 'portal', u0: -w2 + 0.06, u1: w2 - 0.9 }]);   // the Fatiha (r30); its closing words are not read: plain
  // the recess's back: the stone frame round the pointed doorway, tiles over it, the door's two leaves open inward
  const d = { u: 0, w: 1.62, spring: 1.98, crown: 2.75 };
  Q.add(mS, bayGeo(-1.05, 1.05, Y0, 3.15, 0.3, d).translate(0, 0, T), archBandGeo(d, 0.12, 0.05, Y0).translate(0, 0, T - 0.05)); Q.add(mH, box(A.w, A.spring + 0.3 - 3.15, 0.2, 0, 3.15, T + 0.1)); for (const s of [-1, 1]) Q.add(mS, box(0.42, 3.15 - Y0, 0.2, s * 1.25, Y0, T + 0.1));
  for (const s of [-1, 1]) Q.add(mD, box(0.07, 2.45, 0.8, s * 0.85, F, T + 0.72));
  Q.add(mI, vaultGeo(1.7, 2.0, 2.8, 0.5, 0.15).translate(0, 0, T + 0.28)); Q.add(stone.underfoot(), box(3.0, 0.2, T + 1.2, 0, F - 0.2, (T + 1.2) / 2));
  Q.add(mB, box(E.w, E.h - Y0 - 3.4, 0.3, 0, Y0 + 3.4, T + 0.35));
  g.add(P.build('entrance-rooms'), place(Q, 'portal-body', M), muqarnas.placed(ctx, { hood: 'portal', palette: 'blue' }, M));
  g.userData = { portal: [px, pz], inside: [hx, hz] }; g.name = 'entrance'; return g;
}
