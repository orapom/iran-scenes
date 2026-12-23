// The Apadana's building as built (the complete state; today it is gone but for the columns, the bases and the low
// lines of its walls: apadana-platform.js). Apadana frame (u east, v south, origin the hall's centre; apadana-plan.js),
// handed back in the site frame. Every choice and how sure it is: PLAN.md, "Complete Apadana".
//  - the hall's mud-brick walls 5.32 m thick (A) round the 60.5 m square, on the floor, plastered: lime-white
//    outside and in with the greenish-grey finish coat the report found on this building's walls and floors (T, high;
//    fix pass 1, in place of white and red);
//  - the doorways where today's beds leave their gaps (two north 4.6 m, one east and one west 5.3 m, two south
//    2.6 m into the storerooms; A: the north ones with stone jambs and sills, the east and west 5.25 / 5.37 m): the
//    jambs, lintel and sill of fresh grey limestone, a cavetto cornice over the lintel on the portico side; two timber
//    leaves to each on pivots at the hall's side, standing open into it (as the gate; A);
//  - the four corner towers (≈ 20 m square, A: the plan), with their rooms on the ground floor (apadana-stores-plan.js; the southern towers' stairs: apadana-tower-stair.js), standing
//    3 m over the roof (A, low: as most published reconstructions); the storerooms' block between the south towers;
//  - the roof: cedar main beams in the units' saddles (north-south over the hall and the north portico, east-west
//    over the east and west porticoes), joists across every 0.6 m, planks, then a metre of rammed earth (A: as the
//    gate's; the report: roofs of timber and earth), the porticoes' fronts on the outer row's beams' ends;
//  - a parapet of stepped merlons over every roof edge (A: the merlons of the stairs' parapets), a glazed frieze of
//    rosettes under it on the towers and the south block (A, low: the gate's, by analogy with Susa);
//  - the windows (five north, six east, six west) and the south wall's five niches in stone frames (T/A, medium: the
//    report's own proposal; WIN_SPEC in apadana-plan.js); the towers' outer faces broken by three groups of three
//    half-round shafts, cut in the brick and plastered (T: found on the south-east tower's east face, the report gives
//    them to every tower's open faces; their size A), and a doorway from the portico into each tower (T: 2.72 m wide).
import { Group, Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { GB, merlon } from './geo.js';
import { gateGroundMaterial } from './gate-ground.js';
import { freshMats } from './complete-parapet.js';
import { APA, LINES, APA_FLOOR, floorY, DOOR_SPEC, WIN_SPEC } from './apadana-plan.js';
import { apaComplete } from './apadana-stone.js';
import { UNIT_Y } from './apadana-column.js';
import { SADDLE } from './apadana-capital.js';
import { TI, whole } from './apadana-stores-plan.js';
import { cells, shell } from './treasury-mass.js';
import { lid } from './treasury-timber.js';
import { SB } from './tachara-geo.js';
import { palaceLeaf, bronzeLook, goldLook } from './hall-doors.js';

const HI = APA.half, HO = APA.outer, RE = 55.2, F = APA_FLOOR;
// heights (site y): the beams' top = the joists' foot, the roof's top, the parapet, the towers
const saddle = (kind, u) => floorY(u) - 0.1 + UNIT_Y(kind) + SADDLE;
export const HALL = (() => {
  const bt = Math.max(...LINES.map((u) => saddle('hall', u))) + 1.0;   // the main beams 1.0 m deep over the hall
  const rt = bt + 0.4 + 0.1 + 1.0;                                     // joists, planks, earth
  return { bt, rt, para: rt + 0.85, tower: rt + 3.0, door: F + 10.6, doorS: F + 6.0, frieze: [rt - 1.35, rt - 0.65] };
})();
// the doorways: [side, centre along the wall, clear width, top]
export const DOORS = DOOR_SPEC.map(([s, c, w, h]) => [s, c, w, F + h]);
const JAMB = 1.1, LINT = 1.2;
// the walls in plan (u0, u1, v0, v1) and their height, for the walk's solids (apadana-ground.js) and the build below
const CE = TI + 0.3;   // the northern and southern walls end in the towers' masses, not in the rooms behind them
export function hallBlocks() {
  const B = [];
  const span = (a0, a1, gaps) => { const out = []; let s = a0; for (const [c, w] of gaps) { out.push([s, c - w / 2 - JAMB]); s = c + w / 2 + JAMB; } out.push([s, a1]); return out; };
  const gapsOf = (side) => DOORS.filter((d) => d[0] === side).map((d) => [d[1], d[2]]).sort((a, b) => a[0] - b[0]);
  for (const [a, b] of span(-CE, CE, gapsOf('n'))) B.push([a, b, -HO, -HI, HALL.rt]);
  for (const [a, b] of span(-CE, CE, gapsOf('s'))) B.push([a, b, HI, HO, HALL.rt]);
  for (const [a, b] of span(-HI, HI, gapsOf('e'))) B.push([HI, HO, a, b, HALL.rt]);
  for (const [a, b] of span(-HI, HI, gapsOf('w'))) B.push([-HO, -HI, a, b, HALL.rt]);
  // (the towers and the storerooms, with their rooms: storeCells())
  return B;
}
// the four towers and the storerooms between the southern two, with every room, corridor, door and stairwell in them (apadana-stores-plan.js), as cells for treasury-mass.js
export const storeCells = () => { const W = whole(F, HALL.tower, HALL.rt); return { ...W, grid: cells(W.adds, W.cuts, { tol: 0.04 }) }; };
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
  const mPlaster = apaComplete(gateGroundMaterial('plaster', { top: HALL.rt, foot: F }), { fill: 0.13, plaster: true });
  const mBeam = apaComplete(gateGroundMaterial('beam')), mDoor = apaComplete(gateGroundMaterial('door', { color: 0xb59a8a }));
  const [mGlaze, mGlazeT] = [0, 3.0].map((up) => apaComplete(gateGroundMaterial('glaze', { y0: HALL.frieze[0] + up, h: HALL.frieze[1] - HALL.frieze[0] })));   // the south block's band, the towers' (3 m higher)
  const stone = freshMats(), mStone = apaComplete(stone.wall, { light: false });
  const wall = new GB(), wood = new GB(), sto = new GB(), door = new SB(), brz = new SB(), gld = new SB(), glaze = new GB(), glazeT = new GB();
  const bx = (gb, u0, u1, y0, y1, v0, v1, skip) => gb.box(Math.min(u0, u1), Math.max(u0, u1), y0, y1, Math.min(v0, v1), Math.max(v0, v1), skip);

  // ---------------------------------------------------------------- the walls, towers and the storerooms' block
  // the hall's four walls in pieces round their windows (an opening through the wall, or on the south a niche 1.1 m
  // deep), each with a frame of grey limestone standing a little proud: jambs, lintel, sill
  for (const [u0, u1, v0, v1, top] of hallBlocks()) {
    const side = v1 === -HI ? 'n' : v0 === HI && v1 === HO ? 's' : u0 === HI && u1 === HO ? 'e' : u1 === -HI && u0 === -HO ? 'w' : null;
    const alongU = side === 'n' || side === 's', a0 = alongU ? u0 : v0, a1 = alongU ? u1 : v1, W = side ? WIN_SPEC.filter((w) => w[0] === side && w[1] > a0 && w[1] < a1).sort((p, q) => p[1] - q[1]) : [];
    if (!W.length) { bx(wall, u0, u1, F - 0.05, top, v0, v1, 'ny'); continue; }
    const s = side === 'n' || side === 'w' ? -1 : 1, ti = s * HI, to = s * HO, nich = side === 's';   // the wall's inner and outer faces
    const put = (gb, p, q, y0, y1, t0, t1, skip) => (alongU ? bx(gb, p, q, y0, y1, t0, t1, skip) : bx(gb, t0, t1, y0, y1, p, q, skip));
    let a = a0; const fr = 0.42, pr = 0.05;
    for (const [, c, w, hTop, sill] of W) {
      const l = c - w / 2 - fr, r = c + w / 2 + fr, y0 = F + sill - 0.3, y1 = F + hTop + 0.5, tb = nich ? ti + s * 1.1 : to;
      put(wall, a, l, F - 0.05, top, ti, to); put(wall, l, r, F - 0.05, y0, ti, to); put(wall, l, r, y1, top, ti, to);
      if (nich) put(wall, l, r, y0, y1, tb, to);
      // the frame: through the whole wall as a lining, proud on both faces; inside it a second step back
      const f0 = ti - s * pr, f1 = nich ? tb : to + s * pr;
      put(sto, l, c - w / 2, y0, y1, f0, f1); put(sto, c + w / 2, r, y0, y1, f0, f1); put(sto, c - w / 2, c + w / 2, y0, F + sill, f0, f1); put(sto, c - w / 2, c + w / 2, F + hTop, y1, f0, f1);
      for (const [t, d] of nich ? [[ti, s]] : [[ti, s], [to, -s]]) {   // the inner step of the frame, and the cavetto over the lintel
        const g0 = t + d * 0.12, g1 = t + d * 0.4, e = 0.1;
        put(sto, c - w / 2, c - w / 2 + e, F + sill, F + hTop, g0, g1); put(sto, c + w / 2 - e, c + w / 2, F + sill, F + hTop, g0, g1); put(sto, c - w / 2, c + w / 2, F + hTop - e, F + hTop, g0, g1);
        for (const [h0, h1, p] of [[0, 0.1, 0.1], [0.1, 0.22, 0.16], [0.22, 0.36, 0.24], [0.36, 0.5, 0.28]]) put(sto, l - p * 0.6, r + p * 0.6, y1 + h0, y1 + h1, t, t - d * p);
      }
      a = r;
    }
    put(wall, a, a1, F - 0.05, top, ti, to);
  }
  // the towers' open faces: three groups of three half-round shafts from a low plinth to under the frieze
  {
    const rr = 0.42, sg = 10, yb = F + 0.9, yt = HALL.frieze[0] + 3.0 - 0.5;
    const shaft = (cu, cv, nu, nv) => { let p = null; for (let k = 0; k <= sg; k++) { const t = -Math.PI / 2 + Math.PI * k / sg, cs = Math.cos(t), sn = Math.sin(t), q = [cu + rr * (cs * nu - sn * nv), cv + rr * (cs * nv + sn * nu), [cs * nu - sn * nv, 0, cs * nv + sn * nu]];
      if (p) wall.quadAuto([p[0], yb, p[1]], [q[0], yb, q[1]], [q[0], yt, q[1]], [p[0], yt, p[1]], p[2], q[2], q[2], p[2]); p = q; }
      const top = []; for (let k = 0; k <= sg; k++) { const t = -Math.PI / 2 + Math.PI * k / sg; top.push([cu + rr * (Math.cos(t) * nu - Math.sin(t) * nv), yt, cv + rr * (Math.cos(t) * nv + Math.sin(t) * nu)]); }
      for (let k = 0; k < sg; k++) wall.quadAuto([cu, yt, cv], top[k], top[k + 1], [cu, yt, cv], [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0]); };
    const mid = (TI + RE) / 2, faces = [[1, 1, 'e'], [1, -1, 'e'], [1, -1, 'n'], [-1, -1, 'n'], [-1, -1, 'w'], [-1, 1, 'w']];
    for (const [su, sv, f] of faces) for (const g0 of [-6.1, 0, 6.1]) {
      for (const o of [-1, 0, 1]) { const q = g0 + o * rr * 2.08; if (f === 'n') shaft(su * mid + q, -RE, 0, -1); else shaft(su * RE, sv * mid + q, su, 0); }
      const h = rr * 3.3; if (f === 'n') bx(wall, su * mid + g0 - h, su * mid + g0 + h, F - 0.05, yb, -RE, -RE - rr - 0.06, 'ny'); else bx(wall, su * RE, su * (RE + rr + 0.06), F - 0.05, yb, sv * mid + g0 - h, sv * mid + g0 + h, 'ny');
    }
  }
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
    const inner = d.s < 0 ? d.t1 : d.t0, into = -d.s, lw = d.w / 2, ang = 72 * Math.PI / 180;
    for (const k of [-1, 1]) {
      const piv = d.c + k * d.w / 2, ca = Math.cos(ang), sa = Math.sin(ang);
      // the leaf from the pivot: a along it toward the middle (cos) and into the hall (sin), t through its thickness
      const M = (a, y, t) => { const x = piv - k * a * ca + t * into * sa, z = inner + into * a * sa + t * k * ca; return d.alongU ? [x, y, z] : [z, y, x]; };
      palaceLeaf(door.at(M), brz.at(M), gld.at(M), lw, F, d.top - 0.05, 0.08);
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
  // a timber plate along every wall under the joists' ends (they would else stand on the plaster as a row of teeth)
  { const h = 0.34, d = 0.42; for (const s of [-1, 1]) {
    bx(wood, -HI, HI, jy0 - h, jy1 - 0.01, s * HI, s * (HI - d)); bx(wood, s * HI, s * (HI - d), jy0 - h, jy1 - 0.01, -HI + d, HI - d);
    bx(wood, s * HO, s * (HO + d), jy0 - h, jy1 - 0.01, -HO, HO); }
    bx(wood, -HO, HO, jy0 - h, jy1 - 0.01, -HO, -HO - d); }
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
  runU(-HO, HO, -RE - 0.3, -1, HALL.rt); runV(-HO, HO, RE + 0.3, 1, HALL.rt); runV(-HO, HO, -RE - 0.3, -1, HALL.rt); runU(-TI, TI, RE, 1, HALL.rt);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {   // round each tower's top
    const ua = su < 0 ? -RE : TI, ub = su < 0 ? -TI : RE, va = sv < 0 ? -RE : TI, vb = sv < 0 ? -TI : RE;
    runU(ua, ub, va, -1, HALL.tower); runU(ua, ub, vb, 1, HALL.tower); runV(va + PT, vb - PT, ua, -1, HALL.tower); runV(va + PT, vb - PT, ub, 1, HALL.tower);
  }
  // ---------------------------------------------------------------- the glazed frieze: the towers' outer faces and the south block
  const [f0, f1] = HALL.frieze, e = 0.012, ft0 = f0 + 3.0, ft1 = f1 + 3.0;
  const gq = (p0, p1, y0, y1, n) => glazeT.quadAuto([p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [p1[0], y1, p1[1]], [p0[0], y1, p0[1]], n, n, n, n);
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    const uo = su * (RE + e), vo = sv * (RE + e);
    gq([uo, sv * TI], [uo, sv * RE], ft0, ft1, [su, 0, 0]); gq([su * TI, vo], [su * RE, vo], ft0, ft1, [0, 0, sv]);
  }
  glaze.quad([-TI, f0, RE + e], [TI, f0, RE + e], [TI, f1, RE + e], [-TI, f1, RE + e], [0, 0, 1]);

  const mk = (gb, m, name) => { const o = shadowy(new Mesh(gb.build(), m)); o.name = name; g.add(o); return o; };
  mk(wall, mPlaster, 'apadana-hall-walls'); mk(pm, mPlaster, 'apadana-hall-merlons'); mk(sto, mStone, 'apadana-hall-doorways');
  // the towers and the storerooms: walls round their rooms, a timber ceiling under the mass over them
  { const W = storeCells(), b = new SB(), t = new SB(); shell(b, W.grid, { skipUnder: F }); for (const r of W.rooms) lid(t, b, r, F + 3.2, F + 3.9, { slab: false, over: 0, p: 0.7 }); for (const r of W.shafts) lid(t, b, r, F + 9.9, F + 10.6, { slab: false, over: 0, p: 0.7 }); mk(b, mPlaster, 'apadana-towers'); mk(t, mBeam, 'apadana-towers-ceilings'); }
  mk(wood, mBeam, 'apadana-hall-ceiling'); mk(door, mDoor, 'apadana-hall-doors'); mk(brz, apaComplete(bronzeLook()), 'apadana-hall-doors-bronze').userData.noCollide = true; mk(gld, apaComplete(goldLook()), 'apadana-hall-doors-gold').userData.noCollide = true;
  const gl = mk(glaze, mGlaze, 'apadana-hall-frieze'); gl.castShadow = false; mk(glazeT, mGlazeT, 'apadana-hall-frieze-towers').castShadow = false;
  site.userData = { complete: true, HALL };
  return site;
}
