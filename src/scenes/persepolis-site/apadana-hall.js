// The Apadana's building as built (the complete state; today it is gone but for the columns, the bases and the low
// lines of its walls: apadana-platform.js). Apadana frame (u east, v south, origin the hall's centre; apadana-plan.js),
// handed back in the site frame. Every choice and how sure it is: PLAN.md, "Complete Apadana".
//  - the hall's mud-brick walls 5.32 m thick (A) round the 60.5 m square, on the floor, plastered: lime-white
//    outside, red ochre inside (as the gate's room: painted plaster from the site, white then red; low);
//  - the doorways where today's beds leave their gaps (two north 4.6 m, one east and one west 5.3 m, two south
//    2.6 m into the storerooms; A: the north ones with stone jambs and sills, the east and west 5.25 / 5.37 m): the
//    jambs, lintel and sill of fresh grey limestone, a cavetto cornice over the lintel on the portico side; two timber
//    leaves to each on pivots at the hall's side, standing open into it (as the gate; A);
//  - the four corner towers (≈ 20 m square, A: the plan), solid here (their stairs inside not modelled), standing
//    3 m over the roof (A, low: as most published reconstructions); the storerooms' block between the south towers;
//  - the roof: cedar main beams in the units' saddles (north-south over the hall and the north portico, east-west
//    over the east and west porticoes), joists across every 0.6 m, planks, then a metre of rammed earth (A: as the
//    gate's; the report: roofs of timber and earth), the porticoes' fronts on the outer row's beams' ends;
//  - a parapet of stepped merlons over every roof edge (A: the merlons of the stairs' parapets), a glazed frieze of
//    rosettes under it on the towers and the south block (A, low: the gate's, by analogy with Susa);
//  - no windows: the plan shows none; the hall's light comes through its doorways and the porticoes (A, low).
import { Group, Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { GB, merlon } from './geo.js';
import { gateGroundMaterial } from './gate-ground.js';
import { freshMats } from './complete-parapet.js';
import { APA, LINES, APA_FLOOR, floorY } from './apadana-plan.js';
import { apaComplete } from './apadana-stone.js';
import { UNIT_Y } from './apadana-column.js';
import { SADDLE } from './apadana-capital.js';

const HI = APA.half, HO = APA.outer, RE = 55.2, F = APA_FLOOR;
// heights (site y): the beams' top = the joists' foot, the roof's top, the parapet, the towers
const saddle = (kind, u) => floorY(u) - 0.1 + UNIT_Y(kind) + SADDLE;
export const HALL = (() => {
  const bt = Math.max(...LINES.map((u) => saddle('hall', u))) + 1.0;   // the main beams 1.0 m deep over the hall
  const rt = bt + 0.4 + 0.1 + 1.0;                                     // joists, planks, earth
  return { bt, rt, para: rt + 0.85, tower: rt + 3.0, door: F + 10.6, doorS: F + 6.0, frieze: [rt - 1.35, rt - 0.65] };
})();
// the doorways: [side, centre along the wall, clear width, top]
export const DOORS = [['n', -8.65, 4.6, HALL.door], ['n', 8.65, 4.6, HALL.door], ['e', 0, 5.3, HALL.door], ['w', 0, 5.3, HALL.door], ['s', -8.65, 2.6, HALL.doorS], ['s', 8.65, 2.6, HALL.doorS]];
const JAMB = 1.1, LINT = 1.2;
// the walls in plan (u0, u1, v0, v1) and their height, for the walk's solids (apadana-ground.js) and the build below
export function hallBlocks() {
  const B = [];
  const span = (a0, a1, gaps) => { const out = []; let s = a0; for (const [c, w] of gaps) { out.push([s, c - w / 2 - JAMB]); s = c + w / 2 + JAMB; } out.push([s, a1]); return out; };
  const gapsOf = (side) => DOORS.filter((d) => d[0] === side).map((d) => [d[1], d[2]]).sort((a, b) => a[0] - b[0]);
  for (const [a, b] of span(-HO, HO, gapsOf('n'))) B.push([a, b, -HO, -HI, HALL.rt]);
  for (const [a, b] of span(-HO, HO, gapsOf('s'))) B.push([a, b, HI, HO, HALL.rt]);
  for (const [a, b] of span(-HI, HI, gapsOf('e'))) B.push([HI, HO, a, b, HALL.rt]);
  for (const [a, b] of span(-HI, HI, gapsOf('w'))) B.push([-HO, -HI, a, b, HALL.rt]);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) B.push([su < 0 ? -RE : HO, su < 0 ? -HO : RE, sv < 0 ? -RE : HO, sv < 0 ? -HO : RE, HALL.tower]);   // the towers
  B.push([-HO, HO, HO, RE, HALL.rt]);   // the storerooms' block
  return B;
}
// a doorway's frame in plan: its jambs (u0, u1, v0, v1 each) and the opening; along: the wall's direction
export function doorFrames() {
  return DOORS.map(([side, c, w, top]) => {
    const alongU = side === 'n' || side === 's', s = side === 'n' || side === 'w' ? -1 : 1;
    const t0 = s < 0 ? -HO : HI, t1 = s < 0 ? -HI : HO;
    const box = (a0, a1) => (alongU ? [a0, a1, t0, t1] : [t0, t1, a0, a1]);
    return { side, c, w, top, alongU, s, t0, t1, jambs: [box(c - w / 2 - JAMB, c - w / 2), box(c + w / 2, c + w / 2 + JAMB)], open: box(c - w / 2, c + w / 2), over: box(c - w / 2 - JAMB, c + w / 2 + JAMB) };
  });
}

export function apadanaHall(era = 'today') {
  const site = terraceGroup('apadana-hall');
  if (era !== 'complete') return site;   // today: nothing stands (the walls' lines are the platform's beds)
  const g = new Group(); g.position.set(APA.cx, 0, APA.cz); site.add(g);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const mPlaster = apaComplete(gateGroundMaterial('plaster', { top: HALL.rt, foot: F }), { inner: true });
  const mBeam = apaComplete(gateGroundMaterial('beam')), mDoor = apaComplete(gateGroundMaterial('door'));
  const mGlaze = apaComplete(gateGroundMaterial('glaze', { y0: HALL.frieze[0], h: HALL.frieze[1] - HALL.frieze[0] }));
  const stone = freshMats(), mStone = apaComplete(stone.wall, { light: false });
  const wall = new GB(), wood = new GB(), sto = new GB(), door = new GB(), glaze = new GB();
  const bx = (gb, u0, u1, y0, y1, v0, v1, skip) => gb.box(Math.min(u0, u1), Math.max(u0, u1), y0, y1, Math.min(v0, v1), Math.max(v0, v1), skip);

  // ---------------------------------------------------------------- the walls, towers and the storerooms' block
  for (const [u0, u1, v0, v1, top] of hallBlocks()) bx(wall, u0, u1, F - 0.05, top, v0, v1, 'ny');
  // ---------------------------------------------------------------- the doorways: stone jambs, lintel, sill, cornice; the wall over
  for (const d of doorFrames()) {
    for (const [a0, a1, b0, b1] of d.jambs) bx(sto, a0, a1, F - 0.05, d.top, b0, b1, 'ny');
    const [a0, a1, b0, b1] = d.over;
    bx(sto, a0 - 0.1 * +d.alongU, a1 + 0.1 * +d.alongU, d.top, d.top + LINT, b0 - 0.1 * +!d.alongU, b1 + 0.1 * +!d.alongU);   // the lintel
    bx(wall, a0, a1, d.top + LINT, HALL.rt, b0, b1);                                            // the mud brick over it
    const [o0, o1, p0, p1] = d.open; bx(sto, o0, o1, F - 0.05, F + 0.04, p0, p1, 'ny');        // the sill
    // the cornice on the portico's side (not into the storerooms): torus, three cavetto steps, the top slab
    if (d.side !== 's') {
      const face = d.s < 0 ? d.t0 : d.t1, out = d.s;
      let y = d.top + LINT;
      for (const [h, p] of [[0.22, 0.08], [0.2, 0.16], [0.2, 0.26], [0.2, 0.38], [0.3, 0.46]]) {
        if (d.alongU) bx(sto, a0 - p, a1 + p, y, y + h, face, face + out * p); else bx(sto, face, face + out * p, y, y + h, b0 - p, b1 + p);
        y += h;
      }
    }
    // two timber leaves, pivoting at the hall's side of the jambs, open 72° into the hall (edge-on to the doorway)
    const inner = d.s < 0 ? d.t1 : d.t0, into = -d.s, lw = d.w / 2, th = 0.14, ang = 72 * Math.PI / 180;
    for (const k of [-1, 1]) {
      const piv = d.c + k * d.w / 2, ca = Math.cos(ang), sa = Math.sin(ang);
      // the leaf as a box from the pivot: along the wall toward the middle (cos) and into the hall (sin)
      const P = (al, dep, y) => (d.alongU ? [piv - k * al * ca + dep * 0, y, inner + into * al * sa] : [inner + into * al * sa, y, piv - k * al * ca]);
      const n0 = P(0, 0, F), n1 = P(lw, 0, F), y1 = d.top - 0.05;
      const off = d.alongU ? [th * sa * k * 0.5, 0, th * ca * 0.5] : [th * ca * 0.5, 0, th * sa * k * 0.5];
      const q = (p, s) => [p[0] + off[0] * s, p[1], p[2] + off[2] * s];
      const A = q(n0, 1), B = q(n1, 1), C = q(n1, -1), D = q(n0, -1), up = (p) => [p[0], y1, p[2]];
      for (const [a, b] of [[A, B], [B, C], [C, D], [D, A]]) { door.quad(a, b, up(b), up(a)); door.quad(b, a, up(a), up(b)); }
      door.quad(up(A), up(B), up(C), up(D)); door.quad(up(D), up(C), up(B), up(A));
    }
  }

  // ---------------------------------------------------------------- the ceiling: main beams, joists, planks
  const bw = 0.45;   // half the beams' width (0.9 m)
  for (const u of LINES) bx(wood, u - bw, u + bw, saddle('hall', u), HALL.bt, -HO, HO);   // the hall, north-south
  for (const u of LINES) bx(wood, u - bw, u + bw, saddle('north', u), HALL.bt, -RE - 0.25, -HO);                         // the north portico, out past the front
  for (const v of LINES) { bx(wood, HO, RE + 0.25, saddle('east', APA.rowsP[1]), HALL.bt, v - bw, v + bw); bx(wood, -RE - 0.25, -HO, saddle('west', -APA.rowsP[1]), HALL.bt, v - bw, v + bw); }
  const jy0 = HALL.bt, jy1 = HALL.bt + 0.4;
  for (let v = -HI + 0.3; v < HI; v += 0.6) bx(wood, -HI, HI, jy0, jy1, v - 0.16, v + 0.16, 'px nx');
  for (let u = -HO + 0.3; u < HO; u += 0.6) bx(wood, u - 0.16, u + 0.16, jy0, jy1, -RE, -HO, 'pz nz');
  for (let v = -HO + 0.3; v < HO; v += 0.6) { bx(wood, HO, RE, jy0, jy1, v - 0.16, v + 0.16, 'px nx'); bx(wood, -RE, -HO, jy0, jy1, v - 0.16, v + 0.16, 'px nx'); }
  // the planks' underside over the hall and the porticoes (seen between the joists)
  for (const [u0, u1, v0, v1] of [[-HI, HI, -HI, HI], [-HO, HO, -RE, -HO], [HO, RE, -HO, HO], [-RE, -HO, -HO, HO]]) wood.quad([u0, jy1, v0], [u1, jy1, v0], [u1, jy1, v1], [u0, jy1, v1], [0, -1, 0]);
  // ---------------------------------------------------------------- the roof: earth over the planks, its edges plastered
  for (const [u0, u1, v0, v1] of [[-HO, HO, -RE, HO], [HO, RE, -HO, HO], [-RE, -HO, -HO, HO]]) bx(wall, u0, u1, jy1 + 0.1, HALL.rt, v0, v1, 'ny');
  // the portico fronts: a plastered band over the beams' ends, from the joists' foot to the roof
  bx(wall, -HO, HO, jy0, jy1 + 0.1, -RE - 0.3, -RE, ''); bx(wall, RE, RE + 0.3, jy0, jy1 + 0.1, -HO, HO, ''); bx(wall, -RE - 0.3, -RE, jy0, jy1 + 0.1, -HO, HO, '');

  // ---------------------------------------------------------------- parapets: a coping wall and stepped merlons
  const pm = new GB(), PT = 0.7;
  const runU = (u0, u1, v, out, y) => { bx(wall, u0, u1, y, y + 0.85, v, v - out * PT); for (let n = Math.round((u1 - u0) / 0.95), i = 0; i < n; i++) { const u = u0 + (i + 0.5) * (u1 - u0) / n; merlonZ(pm, u, y + 0.85, v - out * PT / 2); } };
  const runV = (v0, v1, u, out, y) => { bx(wall, u, u - out * PT, y, y + 0.85, v0, v1); for (let n = Math.round((v1 - v0) / 0.95), i = 0; i < n; i++) merlon(pm, u - out * PT / 2, y + 0.85, v0 + (i + 0.5) * (v1 - v0) / n, 0.74, 1.35, 0.52); };
  const merlonZ = (gb, x, y, z) => { const hs = [0.46, 0.18, 0.18, 0.18]; for (let k = 0, y0 = y; k < 4; k++) { const ww = 0.74 * (1 - k * 0.2) / 2, y1 = y0 + 1.35 * hs[k]; gb.box(x - ww, x + ww, y0, y1, z - 0.26, z + 0.26, 'ny'); y0 = y1; } };
  runU(-HO, HO, -RE - 0.3, -1, HALL.rt); runV(-HO, HO, RE + 0.3, 1, HALL.rt); runV(-HO, HO, -RE - 0.3, -1, HALL.rt); runU(-HO, HO, RE, 1, HALL.rt);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {   // round each tower's top
    const ua = su < 0 ? -RE : HO, ub = su < 0 ? -HO : RE, va = sv < 0 ? -RE : HO, vb = sv < 0 ? -HO : RE;
    runU(ua, ub, va, -1, HALL.tower); runU(ua, ub, vb, 1, HALL.tower); runV(va + PT, vb - PT, ua, -1, HALL.tower); runV(va + PT, vb - PT, ub, 1, HALL.tower);
  }
  // ---------------------------------------------------------------- the glazed frieze: the towers' outer faces and the south block
  const [f0, f1] = HALL.frieze, e = 0.012, ft0 = f0 + 3.0, ft1 = f1 + 3.0;
  const gq = (p0, p1, y0, y1, n) => glaze.quadAuto([p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]], n, n, n, n);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    const uo = su * (RE + e), vo = sv * (RE + e);
    gq([uo, sv * HO], [uo, sv * RE], ft0, ft1, [su, 0, 0]); gq([su * HO, vo], [su * RE, vo], ft0, ft1, [0, 0, sv]);
  }
  glaze.quad([-HO, f0, RE + e], [HO, f0, RE + e], [HO, f1, RE + e], [-HO, f1, RE + e], [0, 0, 1]);

  const mk = (gb, m, name) => { const o = shadowy(new Mesh(gb.build(), m)); o.name = name; g.add(o); return o; };
  mk(wall, mPlaster, 'apadana-hall-walls'); mk(pm, mPlaster, 'apadana-hall-merlons'); mk(sto, mStone, 'apadana-hall-doorways');
  mk(wood, mBeam, 'apadana-hall-ceiling'); mk(door, mDoor, 'apadana-hall-doors');
  const gl = mk(glaze, mGlaze, 'apadana-hall-frieze'); gl.castShadow = false;
  site.userData = { complete: true, HALL };
  return site;
}
