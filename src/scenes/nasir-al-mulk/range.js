// A one-storey range round the courtyard of the Nasir al-Mulk Mosque (r17, r20, r22, r24, r25, r36): a row of tall
// pointed arches on brick piers, their faces tiled (haft-rangi panels in the spandrels and on the piers over a stone
// dado, a banna'i band round each arch, a frieze along the top, r14, r22, r23), the parapet over it. Behind the arches
// either deep vaulted bays (each its own cell with a wooden door at the back, r17, r36) or one open portico (a long
// passage under a pointed barrel vault with transverse arches, banna'i in the vault, r24, r25), its back wall with a
// doorway in each bay. The floor 0.35 m above the courtyard, a stone-edged walk in front.
// Built in a local frame (u along the face, y up, v away from the courtyard; see arch.js frameMatrix).
import { Group, Mesh, Matrix4 } from 'three';
import { bayGeo, archBandGeo, vaultGeo, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as haft from './mat/haft-rangi.js';
import * as bannai from './mat/bannai.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/range', name: { fa: 'رواق یک‌طبقهٔ دور حیاط', en: 'One-storey courtyard range' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 27.7, d: 6, h: 7.2 }, sources: ['NOTES.md#ranges', 'SOURCES.md r14 r17 r20 r22 r24 r25 r36'],
  budget: { tris: 12000 },
};

// spec: { x, z (the face's start, world), dd ([x, z] away from the court), bays: [width...] (centre to centre),
//   pier, spring, crown, h, depth (inside, behind the front wall), front (wall thickness), back (back wall), portico,
//   doors (back wall doorways: true), skip: [bay indices left as plain wall], open: [bay indices with no back wall] }
export function build(ctx = {}, spec = {}) {
  const S = { bays: [3.4, 3.4, 3.4], pier: 0.9, spring: 3.4, crown: 5.4, h: SITE.RANGE_H, depth: 3.2, front: 0.7, back: 0.7, portico: false, doors: true, skip: [], open: [], ...spec };
  const P = new Parts(), M = frameMatrix(S.x ?? 0, S.z ?? 0, S.dd ?? [0, 1]);
  const mB = brick.build(), mI = brickIn.build(), mH = haft.build(), mK = bannai.build(), mS = stone.build(), mR = roof.build(), mD = woodDoorMat();
  const L = S.bays.reduce((a, b) => a + b, 0), V = S.front + S.depth + S.back, TILE_TOP = S.crown + 0.95, FRIEZE = 0.6;
  let u = 0;
  S.bays.forEach((bw, i) => {
    const u0 = u, u1 = u + bw, c = (u0 + u1) / 2, a = { u: c, w: bw - S.pier, spring: S.spring, crown: S.crown }; u = u1;
    if (S.skip.includes(i)) { P.add(mB, bayGeo(u0, u1, 0, S.h, S.front)); P.add(mH, bayGeo(u0 + 0.3, u1 - 0.3, 0.75, TILE_TOP, 0.03).translate(0, 0, -0.03)); return; }
    // the front wall with its arch, the tile face over it (spandrels and piers above the dado), the band round the arch
    P.add(mB, bayGeo(u0, u1, 0, S.h, S.front, a));
    P.add(mH, bayGeo(u0, u1, 0.75, TILE_TOP, 0.03, { ...a, spring: a.spring - 0.75, crown: a.crown - 0.75 }).translate(0, 0, -0.03));
    P.add(mK, archBandGeo(a, 0.22, 0.05, 0).translate(0, 0, -0.05));
    for (const pu of [u0, u1]) P.add(mS, box(0.02 + S.pier / 2, 0.75, 0.06, pu + (pu === u0 ? S.pier / 4 : -S.pier / 4), 0, -0.03));
    // the soffit of the arch through the wall (banna'i)
    P.add(mK, vaultGeo(a.w, a.spring, a.crown, S.front - 0.02, 0.05).translate(c, 0, 0.01));
    if (!S.portico) {
      // a deep vaulted cell behind the arch: side walls (the piers carried back), a pointed barrel along v, the back wall
      for (const pu of [u0, u1]) P.add(mI, box(S.pier, S.spring + 0.3, S.depth, pu, 0, S.front + S.depth / 2));
      P.add(mK, vaultGeo(a.w, a.spring, a.crown, S.depth, 0.3).translate(c, 0, S.front));
      if (!S.open.includes(i)) P.add(mI, bayGeo(u0, u1, 0, S.h, S.back, S.doors ? { u: c, w: 1.3, spring: 2.2, crown: 2.85 } : null).translate(0, 0, S.front + S.depth));
      if (S.doors && !S.open.includes(i)) P.add(mD, bayGeo(c - 0.65, c + 0.65, 0, 2.9, 0.08, null).translate(0, 0, S.front + S.depth + S.back * 0.5));
    } else {
      // the portico: transverse arches at the piers (across v), the back wall with a doorway into the hall behind
      for (const pu of [u0, u1]) P.add(mB, box(S.pier, S.spring, 0.6, pu, 0, S.front + S.depth - 0.3));   // the pilaster on the back wall
      if (!S.open.includes(i)) P.add(mI, bayGeo(u0, u1, 0, S.h, S.back, S.doors ? { u: c, w: 1.5, spring: 2.4, crown: 3.1 } : null).translate(0, 0, S.front + S.depth));
    }
  });
  if (S.portico) {
    // the long vault: a pointed barrel spanning the depth, running the whole length (banna'i), and the arches across it
    const vg = vaultGeo(S.depth, S.spring, S.spring + S.depth * 0.62, L, 0.35).applyMatrix4(new Matrix4().makeRotationY(Math.PI / 2)).translate(0, 0, S.front + S.depth / 2);
    P.add(mK, vg);
    S.bays.reduce((u0, bw) => { const uu = u0 + bw; if (uu < L - 0.01) P.add(mB, vaultGeo(S.depth, S.spring - 0.05, S.spring + S.depth * 0.62 - 0.08, 0.5, 0.25).applyMatrix4(new Matrix4().makeRotationY(Math.PI / 2)).translate(uu - 0.25, 0, S.front + S.depth / 2)); return uu; }, 0);
  }
  // fill over the vaults up to the roof, the frieze along the top of the face, the parapet, the roof
  const top = S.portico ? S.spring + S.depth * 0.62 + 0.35 : S.crown + 0.3;
  P.add(mI, box(L, Math.max(0.1, S.h - top), V - S.front, L / 2, top, S.front + (V - S.front) / 2));
  P.add(mK, box(L, FRIEZE, 0.05, L / 2, TILE_TOP + 0.05, -0.025));
  P.add(mB, box(L, 0.7, 0.35, L / 2, S.h, 0.175), box(L, 0.12, 0.5, L / 2, S.h + 0.7, 0.2));
  P.add(mR, box(L, 0.08, V, L / 2, S.h, V / 2));   // on top of the fill (not level with it: no z-fighting)
  // the floor: 0.35 m over the court, inside and the walk in front
  P.add(mS, box(L, 0.35, V + SITE.PLINTH, L / 2, -0.35, (V - SITE.PLINTH) / 2));
  const g = P.build('range');
  g.children.forEach((m) => m.geometry.applyMatrix4(M));
  g.userData.floorMat = mS;
  return g;
}
