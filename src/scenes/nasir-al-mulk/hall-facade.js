// The west prayer hall seen from the courtyard (Nasir al-Mulk, r14, r22, r27, r28): seven tall pointed bays filled
// with the wooden orosi, on narrow piers; the bays' faces in haft-rangi (spandrel panels over the arches, narrow strips
// on the piers), a banna'i band round each arch, a carved pale stone dado on the piers, a blue frieze along the top
// of the tiling, buff brick above it to the roof's parapet; the stone walk along its foot. (The orosi themselves are
// ./windows.js; the wall behind this skin is the sculta hall, ./hall.js.)
import { Group, Mesh, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bayGeo, archBandGeo, vaultGeo, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as haft from './mat/haft-rangi.js';
import * as bannai from './mat/bannai.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { HALL, WIN, SITE, bayX } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/hall-facade', name: { fa: 'نمای شبستان غربی رو به حیاط', en: 'West hall: courtyard front and roof' }, kind: 'building-part',
  place: 'nasir-al-mulk', made: 'code', size: { w: 27.7, d: 0.2, h: 9.2 }, sources: ['SOURCES.md r14 r22 r27 r28', 'NOTES.md#hall-facade'],
  budget: { tris: 9000 },
};

export function build(ctx = {}) {
  const P = new Parts(), L = 2 * SITE.OUT_X, T = 0.14, H = SITE.HALL_H;
  const mB = brick.build(), mH = haft.build(), mK = bannai.build(), mS = stone.build(), mR = roof.build();
  // the skin stands in front of the sculta wall (its face at z = -OUT_Z); u = 0 at x = -OUT_X
  const M = frameMatrix(-SITE.OUT_X, -SITE.OUT_Z - T, [0, 1]);
  const A = { w: WIN.w + 0.36, spring: WIN.spring + 0.1, crown: WIN.crown + 0.32 };   // the arch round each orosi
  const TILE = 5.75, FR = 0.55;
  const edges = [0, ...bayX.slice(1).map((x) => x - HALL.PITCH / 2 + SITE.OUT_X), L];
  edges.slice(0, -1).forEach((u0, i) => {
    const u1 = edges[i + 1], a = { u: bayX[i] + SITE.OUT_X, ...A };
    P.add(mB, bayGeo(u0, u1, 0, H + 0.6, T, a));
    P.add(mH, bayGeo(u0, u1, 0.75, TILE, 0.03, { ...a, spring: a.spring - 0.75, crown: a.crown - 0.75 }).translate(0, 0, -0.03));
    P.add(mK, archBandGeo(a, 0.2, 0.05, 0).translate(0, 0, -0.05));
    P.add(mK, vaultGeo(a.w, a.spring, a.crown, T + 0.02, 0.04).translate(a.u, 0, -0.01));   // the reveal
    for (const pu of [u0, u1]) if (pu > 0.01 && pu < L - 0.01) P.add(mS, box(0.95, 0.75, 0.06, pu, 0, -0.03));
  });
  P.add(mS, box(1.3, 0.75, 0.06, 0.65, 0, -0.03), box(1.3, 0.75, 0.06, L - 0.65, 0, -0.03));
  P.add(mK, box(L, FR, 0.06, L / 2, TILE, -0.03));                                      // the frieze
  P.add(mB, box(L + 0.1, 0.14, 0.45, L / 2, H + 0.6, 0.1));                             // the parapet's coping
  // the roof over the hall: flat, kahgel, a low dome over each of its 21 bays, the parapet round it
  const R = new Parts();
  R.add(mR, box(L, 0.06, 2 * SITE.OUT_Z, 0, H, 0));
  for (const s of [-1, 1]) R.add(mB, box(L, 0.6, 0.35, 0, H, s * (SITE.OUT_Z - 0.175)), box(0.35, 0.6, 2 * SITE.OUT_Z, s * (SITE.OUT_X - 0.175), H, 0));
  const g = new Group(); g.name = 'hall-facade';
  const face = P.build('hall-front'); face.children.forEach((m) => m.geometry.applyMatrix4(M));
  // the walk along the foot of the front: 0.35 m over the court
  const walk = new Parts(); walk.add(mS, box(L, 0.35, SITE.PLINTH, 0, -0.35, -SITE.OUT_Z - SITE.PLINTH / 2));
  const roofG = R.build('hall-roof'), walkG = walk.build('hall-walk');
  g.add(face, roofG, walkG, domes(mR));
  g.userData.walk = walkG;
  return g;
}

// the low domes on the hall's roof, one per bay, as seen from above (aerial views: rows of shallow humps)
function domes(mat) {
  const list = [];
  for (const x of bayX) for (const [z, r] of [[-3.95, 1.45], [0, 1.5], [3.95, 1.45]]) list.push(new SphereGeometry(r, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.38, 1).translate(x, SITE.HALL_H + 0.04, z).toNonIndexed());
  list.forEach((g) => g.deleteAttribute('uv'));
  const m = new Mesh(mergeGeometries(list), mat); m.castShadow = true; m.receiveShadow = true; m.name = 'hall-roof-domes';
  return m;
}
