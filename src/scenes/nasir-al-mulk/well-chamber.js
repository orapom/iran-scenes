// The well chamber («گاوچاه») of the Nasir al-Mulk Mosque, east of the prayer hall (plan p02): a skewed room of two brick bays and a ramp
// end, where an ox once drew water for the pool; a narrow passage beside it leads in from the hall's third recess. The plan
// gives the walls, the domed bay, the square opening and the niches; the heights, the arches, the rope wheel on its beam and the
// dark water are assumed, after the usual gav-chah of Fars (no photo found). In the east side's frame (u from the south, v out).
import { Group, Mesh, CylinderGeometry, TorusGeometry, PlaneGeometry, MeshStandardMaterial, Shape, Path, ExtrudeGeometry } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import { place, Y0 } from './front.js';
import * as bayVault from './bay-vault.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { woodDoorMat } from './door.js';
import { glassPatch, lightUniforms } from './light.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/well-chamber', name: { fa: 'گاوچاه', en: 'Well chamber' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 8.7, d: 4.8, h: 5 }, sources: ['SOURCES.md p02', 'NOTES.md#well-chamber'], budget: { tris: 4200 },
};
// the room's corners (u, v): the hall's side first, then the lane's side
const A = [7.15, 17.75], B = [15.4, 17.4], C = [15.85, 20.5], D = [7.75, 21.5];
export const WELL = { u0: 10.5, u1: 12.5, v0: 19.3, v1: 20.6 };
export function build(ctx = {}, { M = frameMatrix(SITE.CY.x1, SITE.CY.z0, [0, -1]) } = {}) {
  const P = new Parts(), K = new Parts(), mI = brickIn.build(), mB = brick.build(), mS = stone.build(), mD = woodDoorMat(), F = Y0 + 0.02, H = 4.3, out = 4.95, g = new Group(); g.name = 'well-chamber';
  const seg = (mat, p, q, y0, y1, t, a = null) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), r = -Math.atan2(q[1] - p[1], q[0] - p[0]); P.add(mat, ...(a ? doorWall(0, l, y0, y1, t, a) : [bayGeo(0, l, y0, y1, t)]).map((x) => x.rotateY(r).translate(p[0], 0, p[1]))); };   // t to the left of p -> q
  const poly = (pts, y0, y1, hole) => { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); if (hole) { const w = WELL; s.holes.push(new Path().moveTo(w.u0, w.v0).lineTo(w.u0, w.v1).lineTo(w.u1, w.v1).lineTo(w.u1, w.v0).closePath()); } return new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0); };
  // ---- the passage: from the recess's door (u 10.15, v 16.6) along the wall to the chamber's south end
  const v0 = 16.6, v1 = 17.68; P.add(mI, box(0.2, 3.0 - F, 1.2, 10.95, F, v0 + 0.5), box(0.2, 3.0 - F, 1.2, 7.05, F, v0 + 0.42), box(4.0, 0.1, 1.4, 9, 2.9, v0 + 0.5), box(3.0, 3.0 - F, 0.05, 8.2, F, v0 - 0.02));
  // the chamber's wall on that side: the door at the passage's south end, then on to the far corner
  const sl = (B[1] - A[1]) / (B[0] - A[0]), at = (u) => [u, A[1] + (u - A[0]) * sl];
  P.add(mI, ...doorWall(7.0, 10.95, F, H + 0.3, 0.25, { u: 8.35, w: 0.95, spring: 1.95, crown: 2.35 }).map((q) => q.translate(0, 0, v1)), box(5.0, H + 0.3 - F, 0.25, 13.4, F, 17.6));
  // ---- the other walls, the lane's side with two shelf niches and a small shut door, the ends
  seg(mI, [D[0], D[1]], [C[0], C[1]], F, H + 0.3, 0.3); seg(mI, [A[0] - 0.02, A[1] - 0.3], D, F, H + 0.3, -0.3 * -1); seg(mI, C, [B[0], B[1] - 0.2], F, H + 0.3, 0.3);
  for (const u of [9.3, 14.1]) { const v = D[1] + (u - D[0]) * (C[1] - D[1]) / (C[0] - D[0]); P.add(mD, box(0.8, 0.035, 0.24, u, 1.15, v - 0.12), box(0.8, 0.035, 0.24, u, 1.6, v - 0.12)); }
  P.add(mD, box(0.08, 2.0, 0.9, 7.62, F, 20.1));
  // ---- the arches across, on stone feet; a brick vault over each bay, a flat ceiling over the ramp's end
  for (const u of [9.95, 13.0]) { const p = [17.8, 20.95 - (u - 9.95) * 0.12]; P.add(mI, bayGeo(p[0], p[1], 2.3, H + 0.3, 0.5, { u: (p[0] + p[1]) / 2, w: p[1] - p[0] - 0.7, spring: 2.3, crown: 3.65 }).rotateY(-Math.PI / 2).translate(u + 0.25, 0, 0));
    for (const e of [0, 1]) { const v = e ? p[1] - 0.17 : p[0] - 0.02; P.add(mI, box(0.5, 2.32 - F, 0.34, u, F, v)); P.add(mS, box(0.56, 0.8, 0.38, u, F, v)); } }
  P.add(mI, poly([A, B, C, D], H + 0.2, H + 0.3));
  // ---- the well: a stone kerb round the square mouth, the shaft, dark water; the beam with its rope wheel, rope and skin bucket
  const w = WELL, cu = (w.u0 + w.u1) / 2, cv = (w.v0 + w.v1) / 2, wu = w.u1 - w.u0, wv = w.v1 - w.v0;
  for (const s of [-1, 1]) { P.add(mS, box(wu + 0.5, 0.55, 0.25, cu, F, cv + s * (wv / 2 + 0.125)), box(0.25, 0.55, wv, cu + s * (wu / 2 + 0.125), F, cv)); P.add(mI, box(wu + 0.2, 4.2, 0.1, cu, F - 4.2, cv + s * (wv / 2 + 0.05)), box(0.1, 4.2, wv, cu + s * (wu / 2 + 0.05), F - 4.2, cv)); }
  const wood = (r, l, u, y, v, ax) => { const q = new CylinderGeometry(r, r * 1.08, l, 10); if (ax === 'v') q.rotateX(Math.PI / 2); if (ax === 'u') q.rotateZ(Math.PI / 2); return q.translate(u, y, v); };
  for (const s of [-1, 1]) P.add(mD, wood(0.08, 2.3, cu + 0.55 * s, F + 1.15, w.v0 - 0.12), wood(0.08, 2.3, cu + 0.55 * s, F + 1.15, w.v1 + 0.12), wood(0.07, wv + 0.6, cu + 0.55 * s, F + 2.3, cv, 'v')); P.add(mD, wood(0.05, 1.5, cu, F + 2.4, cv, 'u'), wood(0.17, 0.3, cu, F + 2.4, cv, 'u'));
  for (const s of [-1, 1]) P.add(mD, new TorusGeometry(0.34, 0.03, 6, 20).rotateY(Math.PI / 2).translate(cu + s * 0.14, F + 2.4, cv)); for (let k = 0; k < 4; k++) P.add(mD, box(0.26, 0.64, 0.04, 0, -0.32, 0).rotateX(k * Math.PI / 4).translate(cu, F + 2.4, cv));
  P.add(mS, wood(0.012, 3.6, cu, F + 0.6, cv + 0.33)); P.add(mD, new CylinderGeometry(0.2, 0.14, 0.4, 12).translate(cu, F - 1.25, cv + 0.33));
  K.add(stone.underfoot(), poly([[7.1, v0 - 0.6], [11, v0 - 0.6], [11, 17.6], [15.4, 17.4], C, D], F - 0.25, F, true));
  const water = new Mesh(new PlaneGeometry(wu, wv).rotateX(-Math.PI / 2).translate(cu, F - 3.4, cv).applyMatrix4(M), glassPatch(new MeshStandardMaterial({ color: 0x0c1512, roughness: 0.08 }), lightUniforms(), { key: 'wellw', out: true, sky: 0.3 }));
  // ---- outside: brick on the lane, a flat roof with a low cupola's light over the first bay
  seg(mB, [D[0] - 0.45, D[1] + 0.3], [C[0] + 0.45, C[1] + 0.33], Y0, out, 0.12); seg(mB, [A[0] - 0.42, A[1] - 1.6], [D[0] - 0.42, D[1] + 0.4], Y0, out, 0.12); seg(mB, [C[0] + 0.42, C[1] + 0.4], [B[0] + 0.42, B[1] - 0.3], Y0, out, 0.12);
  P.add(roof.build(), poly([[A[0] - 0.45, 16.6], [B[0] + 0.45, 16.6], [C[0] + 0.45, C[1] + 0.35], [D[0] - 0.45, D[1] + 0.35]], out - 0.3, out - 0.2));
  g.add(place(P, 'well-walls', M), place(K, 'well-floor', M), water);
  for (const [u, su] of [[8.6, 2.2], [11.45, 2.55]]) { const q = bayVault.build(ctx, { at: [[SITE.CY.x1 - u, SITE.CY.z0 - 19.25]], su, sv: 3.4, spring: 2.6, crown: 4.15 }); g.add(q); }
  return g;
}
