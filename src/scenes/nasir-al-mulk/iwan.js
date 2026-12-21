// An iwan of the Nasir al-Mulk Mosque on the courtyard (the shared builder of the north and south iwans): the tall
// pishtaq (a flat tiled screen rising over the ranges, framed by a plain band where an inscription would run, r17,
// r22, r23, r38), its pointed arch opening onto a vaulted chamber roofed by a muqarnas hood, and two storeys of small
// arched niches (ghorfeh) on each side of the arch (four in all, NOTES.md#north-iwan). Built in a local frame (u
// across, centred; y up; v away from the courtyard).
import { Group } from 'three';
import { bayGeo, archBandGeo, vaultGeo, halfDomeGeo, box, Parts, frameMatrix } from './arch.js';
import * as muqarnas from './muqarnas.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as haft from './mat/haft-rangi.js';
import * as pink from './mat/pink-tile.js';
import * as bannai from './mat/bannai.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/iwan', name: { fa: 'ایوان (سازندهٔ مشترک)', en: 'Iwan (shared builder)' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 14, d: 8.2, h: 11.6 }, sources: ['NOTES.md#north-iwan', 'NOTES.md#south-iwan'], budget: { tris: 40000 },
};

// spec: { x, z (centre of the face), dd, w, h, ow, spring, crown, depth, T (pishtaq thickness), face ('haft'|'pink'),
//   muq: { tiers, cell, palette }, niches (half-domed niches in the chamber's side and back walls), backDoor, doorOpen }
export function build(ctx = {}, spec = {}) {
  const S = { w: 10, h: 12, ow: 4.6, spring: 4.4, crown: 7.2, depth: 3.2, T: 1.2, face: 'haft', niches: false, backDoor: true, ...spec };
  const P = new Parts(), M = frameMatrix(S.x ?? 0, S.z ?? 0, S.dd ?? [1, 0]);
  const mB = brick.build(), mI = brickIn.build(), mF = (S.face === 'pink' ? pink : haft).build(), mH = haft.build(), mK = bannai.build(), mS = stone.build(), mR = roof.build(), mD = woodDoorMat();
  const W2 = S.w / 2, o2 = S.ow / 2, a = { u: 0, w: S.ow, spring: S.spring, crown: S.crown };
  const D = S.T + S.depth, side = 1.0;   // the chamber's side walls
  // ---- the pishtaq: the middle (arch) and the two side columns with their ghorfeh, front layer 0.6 deep
  const gu = (o2 + W2) / 2, gw = Math.min(1.6, (W2 - o2) - 1.0);   // the ghorfeh's centre and width
  const g1 = { spring: Math.min(2.2, S.spring * 0.45), crown: Math.min(3.1, S.spring * 0.45 + gw * 0.62) };
  const lv = g1.crown + 0.9, g2 = { spring: lv + (S.crown - lv) * 0.45, crown: lv + (S.crown - lv) * 0.45 + gw * 0.62 };
  P.add(mB, bayGeo(-o2 - 0.4, o2 + 0.4, 0, S.h, S.T, a));
  for (const s of [-1, 1]) {
    const u0 = s < 0 ? -W2 : o2 + 0.4, u1 = s < 0 ? -o2 - 0.4 : W2, c = s * gu;
    P.add(mB, bayGeo(u0, u1, 0, lv, 0.6, { u: c, w: gw, ...g1 }), bayGeo(u0, u1, lv, S.h, 0.6, { u: c, w: gw, ...g2 }));
    P.add(mI, bayGeo(u0, u1, 0, S.h, S.T - 0.6).translate(0, 0, 0.6));                 // behind the niches
    // the niches' tiled backs, soffits and the bands round them
    for (const gg of [{ ...g1, y0: 0 }, { ...g2, y0: lv }]) {
      P.add(mH, bayGeo(c - gw / 2, c + gw / 2, gg.y0, gg.crown + 0.02, 0.02).translate(0, 0, 0.58));
      P.add(mK, vaultGeo(gw, gg.spring, gg.crown, 0.58, 0.04).translate(c, 0, 0));
      P.add(mK, archBandGeo({ u: c, w: gw, spring: gg.spring, crown: gg.crown }, 0.14, 0.04, gg.y0).translate(0, 0, -0.04));
      if (gg.y0 === 0) P.add(mD, bayGeo(c - 0.5, c + 0.5, 0, 2.0, 0.06).translate(0, 0, 0.52));
    }
  }
  // the tiled face over the whole pishtaq above the dado, the band round the arch, the frame (a plain band), the dado
  P.add(mF, bayGeo(-W2, W2, 0.85, S.h - 0.6, 0.03, { ...a, spring: S.spring - 0.85, crown: S.crown - 0.85 }).translate(0, 0, -0.03));
  P.add(mK, archBandGeo(a, 0.3, 0.06, 0).translate(0, 0, -0.06));
  const fr = 0.45;   // the frame: up both sides and across the top (left plain: no sourced text)
  P.add(mK, box(fr, S.h - 0.85 - 0.6, 0.07, -W2 + fr / 2 + 0.1, 0.85, -0.04), box(fr, S.h - 0.85 - 0.6, 0.07, W2 - fr / 2 - 0.1, 0.85, -0.04));
  P.add(mK, box(S.w - 0.2, fr, 0.07, 0, S.crown + 0.45, -0.04), box(S.w, 0.6, 0.08, 0, S.h - 0.6, -0.04));
  P.add(mS, box(S.w, 0.85, 0.05, 0, 0, -0.025));
  P.add(mB, box(S.w + 0.1, 0.15, 0.4, 0, S.h, 0.15));                                   // the coping
  // ---- the chamber: side walls, back wall (with a doorway niche), floor, the muqarnas hood and the roof over it
  for (const s of [-1, 1]) {
    if (S.niches) {
      // a half-domed niche (shah-neshin) in each side wall (r19, r37)
      const nw = Math.min(3.2, S.depth - 1.2), nc = S.T + S.depth / 2, nd = 1.3;
      P.add(mH, box(side, S.spring, (S.depth - nw) / 2, s * (o2 + side / 2), 0, S.T + (S.depth - nw) / 4), box(side, S.spring, (S.depth - nw) / 2, s * (o2 + side / 2), 0, D - (S.depth - nw) / 4));
      P.add(mH, box(nd, S.spring * 0.6, nw, s * (o2 + nd + 0.1), 0, nc), box(side, S.spring * 0.4, nw, s * (o2 + side / 2), S.spring * 0.6, nc));
      P.add(mF, halfDomeGeo(nw / 2, S.spring * 0.25, 16).rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2).translate(s * (o2 + nd), S.spring * 0.6, nc));
      P.add(mI, box(0.4, S.spring, nw + 0.4, s * (o2 + nd + 0.6 + 0.2), 0, nc));
    } else P.add(mH, box(side, S.spring, S.depth, s * (o2 + side / 2), 0, S.T + S.depth / 2));
    P.add(mS, box(0.05, 0.85, S.depth, s * (o2 + 0.02), 0, S.T + S.depth / 2));
  }
  const bd = { u: 0, w: Math.min(2.6, S.ow * 0.42), spring: S.spring * 0.55, crown: S.spring * 0.55 + Math.min(2.6, S.ow * 0.42) * 0.62 };
  P.add(mH, bayGeo(-o2 - side, o2 + side, 0, S.spring + 0.2, 0.8, S.backDoor ? bd : null).translate(0, 0, D));
  if (S.backDoor) { P.add(mK, vaultGeo(bd.w, bd.spring, bd.crown, 0.8, 0.05).translate(0, 0, D)); if (!S.doorOpen) P.add(mD, bayGeo(-bd.w / 2 + 0.25, bd.w / 2 - 0.25, 0, bd.spring + 0.4, 0.08).translate(0, 0, D + 0.7)); }
  P.add(mS, box(S.ow + 2 * side, 0.35, D + 0.8, 0, -0.35, (D + 0.8) / 2));               // the floor, 0.35 m over the court
  P.add(mS, box(S.w, 0.35, SITE.PLINTH, 0, -0.35, -SITE.PLINTH / 2));                  // the walk in front
  // the mass over the hood, up to the roof, and the roof
  P.add(mI, box(S.ow + 2 * side, S.h - S.crown - 0.4, S.depth + 0.8, 0, S.crown + 0.4, S.T + (S.depth + 0.8) / 2));
  for (const s of [-1, 1]) P.add(mI, box(side, S.crown + 0.4 - S.spring, S.depth + 0.8, s * (o2 + side / 2), S.spring, S.T + (S.depth + 0.8) / 2));
  P.add(mR, box(S.ow + 2 * side, 0.08, S.depth + 0.8, 0, S.h - 0.05, S.T + (S.depth + 0.8) / 2));
  const g = new Group(); g.name = 'iwan';
  const body = P.build('iwan-body');
  const hood = muqarnas.build(ctx, { w: S.ow, d: D, spring: S.spring, crown: S.crown, ...(S.muq || {}) });
  g.add(body, hood);
  // move the geometry into place (the cells, instanced, move as a mesh)
  g.traverse((m) => { if (m.isInstancedMesh) m.applyMatrix4(M); else if (m.isMesh) m.geometry.applyMatrix4(M); });
  g.userData.floorMat = mS;
  return g;
}
