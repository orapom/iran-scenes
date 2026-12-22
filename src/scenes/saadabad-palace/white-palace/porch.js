// The entrance porch: a deep recess (its back wall ~8.4 m behind the piers' faces, solved from white-palace-117 and 167
// together) under the first floor's box, which stands on four square piers with a grey stone dado; beams from the piers to
// the back wall, a flat plaster ceiling, pilaster strips and a red stone dado between the doors (207, 230, 231, 245).
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, XW, XC, ZC, ZC0, ZC1, BOX, PIERS, PIER_D, PORCH_BACK, PORCH_HALF, DADO, EAST_STAIR, PORCH_DOORS } from './plan.js';
import { doorHoles } from './door.js';

export const meta = {
  id: 'saadabad-palace/white-palace-porch', name: { fa: 'ایوان ورودی کاخ سفید', en: 'White Palace: entrance porch' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 9, d: 18.4, h: 6.4 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (117, 167, 207, 230, 231, 245)'], budget: { tris: 2500 },
};
export const PORCH_CEIL = 6.15;
export function build() {
  const M = materials(), g = placed('white-palace-porch'), w = new Soup(), c = new Soup(), d = new Soup(), r = new Soup(), f = new Soup(), a = ZC - PORCH_HALF, b = ZC + PORCH_HALF, B = PORCH_BACK, top = PORCH_CEIL;
  // back wall with its three doors, side walls, the short pieces of the wings' wall face beside the opening
  w.ao = 0.62; w.wash = 0.75; w.wall([B, b], [B, a], 0, top, doorHoles([B, b], [B, a]));
  w.ao = 0.74; w.wall([B, a], [XW, a], 0, top); w.wall([XW, b], [B, b], 0, top); w.ao = 0.85; w.wash = 0.9; w.wall([XW, ZC1], [XW, b], 0, BOX + 0.1); w.wall([XW, a], [XW, ZC0], 0, BOX + 0.1);
  // ceiling: the box's underside in front and at the sides, a raised field behind the front beam, beams and a cove
  c.ao = 0.6; c.wash = 0.85; const u = (x0, x1, z0, z1, y) => c.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
  u(XW, XC, b, ZC1, BOX); u(XW, XC, ZC0, a, BOX); u(XC - PIER_D, XC, a, b, BOX); u(B, XC - PIER_D, a, b, top);
  c.quad([XC - PIER_D, BOX, a], [XC - PIER_D, BOX, b], [XC - PIER_D, top, b], [XC - PIER_D, top, a]);
  for (const z of [a, b]) z === a ? c.quad([XW, BOX, z], [XC - PIER_D, BOX, z], [XC - PIER_D, top, z], [XW, top, z]) : c.quad([XC - PIER_D, BOX, z], [XW, BOX, z], [XW, top, z], [XC - PIER_D, top, z]);
  for (const [p, q] of PIERS) { const m = ZC + (p + q) / 2; c.box(B, BOX + 0.02, m - 0.36, XC - PIER_D, top, m + 0.36, 'xXY'); c.box(B, BOX - 0.12, m - 0.42, B + 0.14, top, m + 0.42, 'xY'); w.ao = 0.62; w.box(B, 0, m - 0.42, B + 0.07, BOX - 0.12, m + 0.42, 'xyY'); }
  // the piers: white above the dado course, grey polished stone below
  w.wash = 1; for (const [p, q] of PIERS) {
    const z0 = ZC + p, z1 = ZC + q; w.ao = 0.95; w.box(XC - PIER_D, DADO, z0, XC, BOX + 0.02, z1, 'yY');
    d.ao = 0.9; d.box(XC - PIER_D - 0.04, 0, z0 - 0.04, XC + 0.04, DADO - 0.09, z1 + 0.04, 'yY'); d.box(XC - PIER_D - 0.075, DADO - 0.09, z0 - 0.075, XC + 0.075, DADO + 0.01, z1 + 0.075);
  }
  // red stone dado between the doors
  r.ao = 0.7; const S = PORCH_DOORS, e = [b, ZC + S.side.off + S.side.w / 2 + 0.09, ZC + S.side.off - S.side.w / 2 - 0.09, ZC + S.centre.w / 2 + 0.5, ZC - S.centre.w / 2 - 0.5, ZC - S.side.off + S.side.w / 2 + 0.09, ZC - S.side.off - S.side.w / 2 - 0.09, a];
  for (let i = 0; i < 8; i += 2) r.box(B, 0, e[i + 1], B + 0.09, 0.82, e[i], 'xy'); r.box(B, 0, b - 0.03, XW, 0.82, b, 'yZ'); r.box(B, 0, a, XW, 0.82, a + 0.03, 'yz');
  // the floor, out to the top step, between the cheek walls
  f.ao = 0.72; const o = EAST_STAIR.o0; f.quad([B, 0, b], [XW, 0, b], [XW, 0, a], [B, 0, a]); f.ao = 0.85; f.quad([XW, 0, ZC1], [o, 0, ZC1], [o, 0, ZC0], [XW, 0, ZC0]);
  g.add(w.mesh(M.plaster, 'wp-porch-walls'), c.mesh(M.plaster, 'wp-porch-ceiling'), d.mesh(M.dado, 'wp-pier-dado'), r.mesh(M.red, 'wp-porch-dado')); const F = f.mesh(M.paving, 'wp-porch-floor'); g.add(F); g.userData.ground = [F]; return g;
}
