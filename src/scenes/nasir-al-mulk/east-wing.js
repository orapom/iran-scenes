// The east side of the Nasir al-Mulk courtyard (r17, r24, r25; plan and views in p02): the portico, eight open pointed
// arches like the hall's front opposite, 5.5 m deep, a brick vault over each bay; behind it the east prayer hall, 33 m
// long and 8.1 m wide, sixteen square bays on one row of seven plain round columns, lit through small round-headed doors
// from the portico. The portico's south bay is walled off as the south door's vestibule. Now partly a museum.
import { Group, InstancedMesh, Matrix4, LatheGeometry, Vector2 } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import { storey, crownBand, place, Y0 } from './front.js';
import * as bayVault from './bay-vault.js';
import * as brickIn from './mat/brick-in.js';
import * as brick from './mat/brick.js';
import * as stone from './mat/stone.js';
import * as paving from './mat/paving.js';
import * as roof from './mat/roof.js';
import { cupolaGeo } from './roof-cupolas.js';
import { woodDoorMat } from './door.js';
import * as recesses from './east-recesses.js';
import * as southPorch from './south-porch.js';
import * as wellChamber from './well-chamber.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/east-wing', name: { fa: 'ایوان و شبستان شرقی', en: 'East portico and east prayer hall' }, kind: 'building',
  place: 'nasir-al-mulk', made: 'code', size: { w: 33, d: 15.4, h: 6.2 },
  sources: ['NOTES.md#east-wing', 'SOURCES.md r17 r24 r25 p02'], budget: { tris: 40000 },
};
export function build(ctx = {}) {
  const C = SITE.CY, E = SITE.EAST, g = new Group(); g.name = 'east-wing';
  const M = frameMatrix(C.x1, C.z0, [0, -1]), L = C.x1 - C.x0, N = 8, pw = L / N, H = SITE.RANGE_H, SPR = 2.76, CR = 4.4, F = Y0 + 0.02;
  const P = new Parts(), mB = brick.build(), mI = brickIn.build(), mS = stone.build(), mR = roof.build(), mD = woodDoorMat();
  storey(P, Array.from({ length: N }, (_, i) => ({ u0: i * pw, u1: (i + 1) * pw, a: { w: 3.2, spring: SPR, crown: CR } })), { y1: SITE.TILE_TOP + 0.02, T: E.pier, t1: SITE.TILE_TOP });
  crownBand(P, 0, L, SITE.TILE_TOP, H + 0.35);
  // ---- a wall across (its own u = v of the front) at u, from v0 to v1, with an arch or a doorway
  const across = (u, v0, v1, t, a, mat, y0 = F, y1 = H) => { const w = bayGeo(v0, v1, y0, y1, t, a).rotateY(-Math.PI / 2).translate(u + t / 2, 0, 0); P.add(mat, w); };
  // the portico: brick arches from each pier to the back wall, dadoes, the back wall with its doors
  const b0 = E.back, b1 = E.back + E.wall, h1 = b1 + E.hallIn, vm = (E.pier + b0) / 2;
  for (let i = 1; i < N; i++) {
    across(i * pw, E.pier, b0, 0.62, i === 1 ? { u: vm, w: 1.3, spring: 1.95, crown: 2.7 } : { u: vm, w: b0 - E.pier - 0.7, spring: SPR, crown: CR }, mI);
    P.add(mS, box(0.92, 1.0, E.pier - 0.02, i * pw, F, E.pier / 2), box(0.68, 1.0, 0.37, i * pw, F, b0 - 0.17), box(0.68, 1.0, 0.37, i * pw, F, E.pier + 0.17));
  }
  // the end walls. South: the south door in the portico's bay stands open to the lane; north: a door from the hall into the room behind (north-east.js)
  const end = (u, v0, v1, a) => P.add(mI, ...doorWall(v0, v1, F, H, 0.5, a).map((q) => q.rotateY(-Math.PI / 2).translate(u + 0.25, 0, 0)));
  end(0.02, 0, b0, { u: vm, w: 1.5, spring: 2.0, crown: 2.6 }); across(L - 0.02, 0, b1 + 0.3, 0.5, null, mI); end(L - 0.02, b1 + 0.3, h1, { u: 8.1, w: 0.96, spring: F + 2.0, crown: F + 2.4 });
  // the south door's vestibule, the portico's first bay (plan): its door, shut, in a stone frame, a bench along the front
  for (const q of [-1, 1]) { P.add(mS, box(0.12, 2.75, 0.24, 0.3, F, vm + q * 0.88)); P.add(mD, box(0.7, 2.25, 0.07, 0.66, F, vm + q * 0.8)); } P.add(mS, box(0.12, 0.3, 2.0, 0.3, F + 2.7, vm)); P.add(mS, box(pw - 1.2, 0.45, 0.42, pw / 2 + 0.1, F, b0 - 0.24)); P.add(mI, box(3.3, 0.95, 0.35, pw / 2, F, E.pier - 0.2), box(3.3, CR + 0.1 - F, 0.12, pw / 2, F, E.pier - 0.1));
  for (let i = 0; i < N; i++) {
    const c = (i + 0.5) * pw, open = i === 3 || i === 5;
    P.add(mI, bayGeo(i * pw, (i + 1) * pw, F, H, E.wall, { u: c, w: 1.25, spring: 1.75, crown: 2.45 }).translate(0, 0, b0));
    P.add(mS, box((pw - 1.35) / 2, 1.0, 0.05, i * pw + (pw - 1.35) / 4, F, b0 - 0.02), box((pw - 1.35) / 2, 1.0, 0.05, (i + 1) * pw - (pw - 1.35) / 4, F, b0 - 0.02));
    if (!open) P.add(mD, bayGeo(c - 0.62, c + 0.62, F, 2.42, 0.07).translate(0, 0, b0 + 0.42));
    else P.add(mD, box(0.06, 2.2, 0.6, c - 0.6, F, b1 + 0.25), box(0.06, 2.2, 0.6, c + 0.6, F, b1 + 0.25));   // the leaves stand open
  }
  // ---- the hall: wall shell, arches along the row and across it, small windows high in the east wall
  const pc = b1 + E.hallIn / 2, hb = E.hallIn / 2;
  // (the outer wall with its recesses and windows: ./east-recesses.js)
  for (let i = 0; i < N; i++) {
    P.add(mI, bayGeo(i * pw, (i + 1) * pw, SPR, H, 0.56, { u: (i + 0.5) * pw, w: pw - 0.6, spring: SPR, crown: CR }).translate(0, 0, pc - 0.28));
  }
  for (let i = 1; i < N; i++) for (const s of [-1, 1]) {
    const m = pc + s * hb / 2;
    across(i * pw, Math.min(pc, pc + s * hb), Math.max(pc, pc + s * hb), 0.56, { u: m, w: hb - 0.62, spring: SPR, crown: CR }, mI, SPR);
    P.add(mI, box(0.56, SPR - F, 0.32, i * pw, F, pc + s * (hb - 0.15)));                 // the pilasters the arches land on
  }
  const col = new LatheGeometry([[0, 0], [0.33, 0], [0.33, 0.12], [0.28, 0.2], [0.25, 0.3], [0.24, 2.25], [0.27, 2.3], [0.25, 2.36], [0.28, 2.5], [0.36, 2.74], [0.36, 2.78], [0, 2.78]].map(([r, y]) => new Vector2(r, y)), 24);
  const cols = new InstancedMesh(col, mS, N - 1);
  for (let i = 1; i < N; i++) { cols.setMatrixAt(i - 1, new Matrix4().makeTranslation(i * pw, F, pc)); P.add(mS, box(0.62, SPR - F - 2.76, 0.62, i * pw, F + 2.76, pc)); }
  cols.applyMatrix4(M); cols.castShadow = cols.receiveShadow = true; cols.name = 'east-columns';
  // ---- floors, the mass over the vaults' edges, the roof
  P.add(paving.build(), box(L, 0.3, h1, L / 2, F - 0.3, h1 / 2));
  P.add(mR, box(L, 0.1, h1 + 0.5, L / 2, H - 0.02, (h1 + 0.5) / 2));
  for (let i = 0; i < N; i++) for (const [v, r] of [...(i < N - 1 ? [[vm, 1.35]] : []), [pc - hb / 2, 1.35], [pc + hb / 2, 1.35]]) P.add(mR, cupolaGeo((i + 0.5) * pw, H + 0.06, v, r, 0.38));
  P.add(mB, box(0.35, 0.35, h1 + 0.9, L - 0.17, H, (h1 + 0.9) / 2));
  g.add(place(P, 'east-body', M), cols);
  const xs = Array.from({ length: N }, (_, i) => C.x1 - (i + 0.5) * pw);
  g.add(bayVault.build(ctx, { at: xs.map((x) => [x, C.z0 - vm]), su: pw - 0.6, sv: b0 - E.pier, spring: SPR + 0.05, crown: 5.05 }));
  g.add(bayVault.build(ctx, { at: xs.flatMap((x) => [-1, 1].map((s) => [x, C.z0 - pc - s * hb / 2])), su: pw - 0.5, sv: hb - 0.3, spring: SPR + 0.05, crown: 5.05 }));
  const rec = recesses.build(ctx, { M }), porch = southPorch.build(ctx, { M }), well = wellChamber.build(ctx, { M }); g.add(rec, porch, well);
  g.userData = { portico: [C.x1 - 5.5 * pw, C.z0 - vm], hall: [-2, C.z0 - pc] };
  return g;
}
