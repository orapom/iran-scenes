// The east side of the Nasir al-Mulk courtyard: the portico (a 6 m deep iwan-gallery opening onto the court through
// eight pointed arches, r17, r24, r25; NOTES.md#east-wing) and behind it the east prayer hall: one row of seven plain
// stone columns down its middle, pointed arches and a shallow dome over each of its 16 bays, brick and banna'i
// (now partly a museum; NOTES.md#east-wing). Its floors 0.35 m over the court.
import { Group, Mesh, InstancedMesh, Matrix4, LatheGeometry, Vector2, SphereGeometry, PlaneGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as range from './range.js';
import { bayGeo, vaultGeo, box, Parts, frameMatrix } from './arch.js';
import * as brickIn from './mat/brick-in.js';
import * as bannai from './mat/bannai.js';
import * as stone from './mat/stone.js';
import * as roof from './mat/roof.js';
import { glassPatch, lightUniforms } from './light.js';
import { rugTextures } from './tex.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/east-wing', name: { fa: 'ایوان و شبستان شرقی', en: 'East portico and east prayer hall' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 27.7, d: 14.4, h: 8.0 },
  sources: ['NOTES.md#east-wing', 'SOURCES.md p01 r17 r24 r25'], budget: { tris: 30000 },
};

export function build(ctx = {}) {
  const E = SITE.EAST, g = new Group(); g.name = 'east-wing';
  const L = 2 * SITE.OUT_X, z0 = SITE.CY.z0;   // the portico's face (z = -26.85)
  const front = 0.8, back = 0.9, depth = E.portico - front - back;
  // the portico: eight arches, u from x = +OUT_X toward -x
  const por = range.build(ctx, { x: SITE.OUT_X, z: z0, dd: [0, -1], bays: Array(E.arches).fill(L / E.arches), pier: 0.95, spring: 3.3, crown: 5.3,
    depth, front, back, portico: true, h: SITE.RANGE_H });
  por.name = 'east-portico'; g.add(por);
  // the east hall behind it: inside from v = E.portico to E.portico + hallIn, x inside the end walls
  const P = new Parts(), mI = brickIn.build(), mK = bannai.build(), mS = stone.build(), mR = roof.build();
  const M = frameMatrix(SITE.OUT_X, z0, [0, -1]);
  const v0 = E.portico, v1 = v0 + E.hallIn, vc = (v0 + v1) / 2, end = 0.9, Li = L - 2 * end, pitch = Li / (E.cols + 1), SPR = 3.3;
  P.add(mI, box(end, SITE.RANGE_H, E.hallIn, end / 2, 0, vc), box(end, SITE.RANGE_H, E.hallIn, L - end / 2, 0, vc));   // end walls
  P.add(mI, box(L, SITE.RANGE_H, E.wall, L / 2, 0, v1 + E.wall / 2));                                                // the outer (east) wall
  for (let k = 0; k <= E.cols; k++) {
    const uc = end + pitch * (k + 0.5);
    // the arches across the hall at each column and the domes over the bays on each side of the row
    for (const [a, b] of [[v0, vc], [vc, v1]]) {
      P.add(mK, sail(uc, (a + b) / 2, pitch - 0.5, b - a - 0.5, SPR, 1.7));
    }
  }
  for (let k = 1; k <= E.cols; k++) {   // ribs across at each column, and along the row between columns
    const u = end + pitch * k;
    P.add(mI, vaultGeo(E.hallIn / 2 - 0.25, SPR, SPR + 1.25, 0.5, 0.35).translate(0, 0, -0.25).rotateY(Math.PI / 2).translate(u, 0, v0 + E.hallIn / 4 + 0.06));
    P.add(mI, vaultGeo(E.hallIn / 2 - 0.25, SPR, SPR + 1.25, 0.5, 0.35).translate(0, 0, -0.25).rotateY(Math.PI / 2).translate(u, 0, v1 - E.hallIn / 4 - 0.06));
  }
  P.add(mI, box(Li, 0.6, 0.5, L / 2, SPR + 1.3, vc));
  P.add(mI, box(L, SITE.RANGE_H - (SPR + 1.9), E.hallIn, L / 2, SPR + 1.9, vc));        // over the vaults
  P.add(mR, box(L, 0.08, E.hallIn + E.wall, L / 2, SITE.RANGE_H - 0.06, vc + E.wall / 2));
  P.add(mS, box(L, 0.35, E.hallIn, L / 2, -0.35, vc));                                   // the floor
  P.add(mI, box(L + 0.2, 0.7, 0.35, L / 2, SITE.RANGE_H, v1 + E.wall - 0.17));           // the parapet over the street side
  const hall = P.build('east-hall');
  // the seven columns: plain round stone shafts on square bases, a simple bell capital and a square abacus (NOTES.md#east-wing)
  const colG = new LatheGeometry([[0, 0], [0.34, 0], [0.34, 0.25], [0.29, 0.3], [0.25, 0.42], [0.23, 2.7], [0.27, 2.85], [0.33, 3.0], [0.36, 3.05], [0.36, 3.3], [0, 3.3]].map(([r, y]) => new Vector2(r, y)), 16);
  const cols = new InstancedMesh(colG, mS, E.cols);
  for (let k = 1; k <= E.cols; k++) cols.setMatrixAt(k - 1, new Matrix4().makeTranslation(end + pitch * k, 0, vc));
  cols.castShadow = cols.receiveShadow = true; cols.name = 'east-columns';
  hall.add(cols);
  // two long rugs down the hall, one each side of the row
  const rt = rugTextures()[1], rug = new Mesh(mergeGeometries([vc - 1.85, vc + 1.85].map((v) => new PlaneGeometry(Li - 1, 2.6).rotateX(-Math.PI / 2).translate(L / 2, 0.012, v))),
    glassPatch(new MeshStandardMaterial({ map: rt, roughness: 0.95 }), lightUniforms(), { key: 'erug', out: true, sky: 0.25 }));
  rug.userData.noCollide = true; rug.receiveShadow = true; hall.add(rug);
  hall.traverse((m) => { if (m.isInstancedMesh) m.applyMatrix4(M); else if (m.isMesh) m.geometry.applyMatrix4(M); });
  g.add(hall);
  g.userData = { floorMat: mS, portico: por, hall };
  return g;
}

// a sail dome over a bay (u, v centre; span su x sv), springing at s, rising r: an ellipsoid cap
function sail(u, v, su, sv, s, r) {
  const R = Math.hypot(su, sv) / 2;
  return new SphereGeometry(R, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(su / 2 / R * 1.2, r / R, sv / 2 / R * 1.2).rotateX(Math.PI).scale(1, -1, 1).translate(u, s, v);
}
