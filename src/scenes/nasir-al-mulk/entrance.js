// The way in to the Nasir al-Mulk Mosque from the street on the north (Lotf Ali Khan Zand street; the door faces
// north, NOTES.md#entrance): the entrance portal, a tiled pishtaq with a muqarnas hood over a stone-framed doorway
// (r30, r31), the wooden door standing open (r32); the octagonal vestibule (hashti) behind it under a star-ribbed
// dome (r33); and the vaulted passage (dalan) running south from it into the courtyard's north-east corner. (The
// inscriptions over the door and in the vestibule are known only by description, not by text: plain bands here.)
import { Group, Mesh, Shape, ExtrudeGeometry, LatheGeometry, Vector2, CylinderGeometry, MathUtils } from 'three';
import * as iwan from './iwan.js';
import { bayGeo, vaultGeo, box, Parts, frameMatrix } from './arch.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as bannai from './mat/bannai.js';
import * as haft from './mat/haft-rangi.js';
import * as pink from './mat/pink-tile.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/entrance', name: { fa: 'سردر، هشتی و دالان ورودی', en: 'Entrance portal, vestibule and passage' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 8, d: 19, h: 10 }, sources: ['NOTES.md#entrance', 'SOURCES.md p01 r30 r31 r32 r33'],
  budget: { tris: 25000 },
};

export function build(ctx = {}) {
  const E = SITE.ENTRY, g = new Group(); g.name = 'entrance';
  // the portal on the street: a pishtaq 7.4 m wide, 10 m high, its recess under a blue-and-yellow muqarnas hood
  const portal = iwan.build(ctx, { x: E.x, z: E.zc, dd: [-1, 0], w: 7.4, h: 10, ow: 3.6, spring: 4.4, crown: 6.6, depth: 0.6, T: 1.0, face: 'haft',
    backDoor: true, doorOpen: true, muq: { tiers: 6, cell: 0.42, palette: 'blue' } });
  portal.name = 'entrance-portal'; g.add(portal);
  const P = new Parts(), mI = brickIn.build(), mB = brick.build(), mK = bannai.build(), mH = haft.build(), mP = pink.build(), mS = stone.build(), mR = roof.build();
  // ---- the hashti: an octagon (3.1 m to each face inside), walls 0.9 m, 7.5 m high, an arched doorway north (from the
  // portal) and south (to the passage), a tiled niche in each of the other six faces
  const cx = E.hashtiX, cz = E.zc, Ri = E.hashtiR, Hh = 7.5, F = 2 * Ri * Math.tan(Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, door = k === 0 || k === 4;   // k = 0 faces +x (the portal), 4 faces -x (the passage)
    const arch = door ? { u: 0, w: 2.0, spring: 2.6, crown: 3.7 } : { u: 0, w: 1.5, spring: 2.2, crown: 3.1 };
    const face = bayGeo(-F / 2 - 0.4, F / 2 + 0.4, 0, Hh, door ? 0.9 : 0.35, arch);
    const back = door ? null : bayGeo(-F / 2 - 0.4, F / 2 + 0.4, 0, Hh, 0.55).translate(0, 0, 0.35);
    const M = frameMatrix(cx + Math.cos(a) * Ri, cz - Math.sin(a) * Ri, [Math.cos(a), -Math.sin(a)]);
    face.translate(0, 0, 0).applyMatrix4(M); P.add(k % 2 ? mI : mI, face);
    if (back) { back.applyMatrix4(M); P.add(mH, back); }
    P.add(mS, box(F + 0.7, 0.85, 0.04, 0, 0, -0.02).applyMatrix4(M));
    if (door) P.add(mK, vaultGeo(arch.w, arch.spring, arch.crown, 0.9, 0.05).applyMatrix4(M));
  }
  // the dome: an octagon-to-circle zone, then a shallow ribbed dome (star ribs and rose-pink fields, r33); an
  // outer drum and cap above the roof
  const prof = [[Ri + 0.25, 0], [Ri + 0.1, 0.7], [Ri * 0.9, 1.5], [Ri * 0.72, 2.2], [Ri * 0.45, 2.75], [Ri * 0.2, 3.0], [0.001, 3.05]];
  P.add(mP, new LatheGeometry(prof.reverse().map(([r, y]) => new Vector2(r, y)), 32).translate(cx, 4.4, cz));   // reversed: faces inward, seen from below
  P.add(mS, new CylinderGeometry(Ri + 0.6, Ri + 0.6, 0.35, 8).rotateY(Math.PI / 8).translate(cx, -0.175, cz));   // the floor
  P.add(mR, new CylinderGeometry(Ri + 1.2, Ri + 1.2, 0.1, 8).rotateY(Math.PI / 8).translate(cx, Hh, cz));
  P.add(mR, new LatheGeometry([[Ri + 0.6, 0], [Ri + 0.5, 0.5], [Ri * 0.8, 1.3], [Ri * 0.4, 1.8], [0.001, 1.95]].map(([r, y]) => new Vector2(r, y)), 24).translate(cx, Hh + 0.05, cz));
  // ---- the passage: from the hashti's south doorway to the courtyard's north-east corner cell, 2.1 m wide, a pointed
  // barrel vault 4.2 m high, brick walls with a tiled dado band, a stone floor
  const xa = SITE.CY.x1 + 0.7 + 3.2, xb = cx - Ri - 0.85, W = E.corrW, len = xb - xa;
  const pass = new Parts();
  pass.add(mI, box(len, 2.9, 0.6, (xa + xb) / 2, 0, E.corrZ - W / 2 - 0.3), box(len, 2.9, 0.6, (xa + xb) / 2, 0, E.corrZ + W / 2 + 0.3));
  pass.add(mK, vaultGeo(W, 2.9, 4.2, len, 0.35).rotateY(Math.PI / 2).translate(xa, 0, E.corrZ));
  pass.add(mH, box(len, 0.9, 0.03, (xa + xb) / 2, 0.1, E.corrZ - W / 2 + 0.015), box(len, 0.9, 0.03, (xa + xb) / 2, 0.1, E.corrZ + W / 2 - 0.015));
  pass.add(mS, box(len + 0.2, 0.35, W + 1.2, (xa + xb) / 2, -0.35, E.corrZ));
  pass.add(mR, box(len, 0.08, W + 1.4, (xa + xb) / 2, 4.6, E.corrZ));
  const hashti = P.build('hashti'), passage = pass.build('passage');
  g.add(hashti, passage);
  g.userData = { floorMat: mS };
  return g;
}
