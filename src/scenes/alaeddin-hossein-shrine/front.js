// The front: 28 m between the two minarets, the great iwan in the middle and two bays of arches either side in two
// storeys, the three inscription panels, the wide tin eave, and what stands behind the arches: the great iwan's recess
// with its marble doorway and gold doors, the porch on the ground floor, the galleries over it. Photos c2017-1 (every
// field), c2015-masjed, bl09, bl20, nd25 (by night), ts03 (the doors); sizes in PLAN.md#the-front.
import { shaped } from './shapes.js';
import { CylinderGeometry, Group } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { FRONT, PORTICO } from './plan.js';
import { shared } from './context.js';
import { tiers } from './iwan-cells.js';
import { dadoTop } from './dado.js';
import { Bag, arch, at, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { edge, eave, gate, hline, line, rail } from './facade.js';
import { galleries, galleryFloor } from './galleries.js';
import { mouth } from './porch-mouth.js';
import { STAIR } from './rooms-plan.js';
import { BANDS, NUR_IN } from './sheets.js';
import { vault } from './inner-kit.js';
import { fit } from './porticos-kit.js';
import { iwanChandelier } from './chandelier.js';
import { build as verse } from './verse-of-light.js';
import { medallions } from './medallions.js';
import { pierSigns } from './pier-signs.js';
import { permissionFrame } from './permission-sheet.js';
import { porchDoors } from './porch-door.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/front', name: { fa: 'نمای جنوبی و ایوان', en: 'The front and its iwan' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 28, d: 7.5, h: 12.7 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-front', 'places/alaeddin-hossein-shrine/NOTES.md#front'],
  budget: { tris: 90000 },
};

function half(M) {   // the right half, face at z = 0
  const B = new Bag('front-half'), F = FRONT, T = F.wall, I = F.iwan, t = F.tile0, uv = { su: 13.05, sv: 12 };
  const iw = arch({ x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex }, 16), n = iw.length, right = iw.slice((n - 1) / 2);   // apex → right jamb → foot
  const ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up, rail: F.rail })), lows = F.bays.map((x) => ({ x, w: F.bw, ...F.low, y0: 0.02 }));
  // the stone foot's coping and the course of bricks on end over it (dado.js): from a to b along a wall whose plane is zw and whose slabs stand out to zf
  const top = (S, a, b, zw, zf, f, add = (m, g) => B.add(m, g)) => { for (const [k, g] of dadoTop(a, b, t, zw, zf, f)) add(k === 'stone' ? S : M.pBrick, g); }, away = (g) => g.rotateY(Math.PI);
  const cut = (L, y0, y1) => L.map((o) => arch(o));
  B.add(M.front, face([[0, F.top], ...right, [13.05, 0], [13.05, F.top]], [...cut(ups), ...cut(lows)], uv));
  B.add(M.brick, box(13.05, 14, 0, F.top, -T, 0));
  for (const o of [...ups, ...lows]) { B.add(M.brick, reveal(arch(o), 0, -0.15, o.y0 > 1)); B.add(o.y0 > 1 ? (o === ups[0] ? M.gal_bands : M.gal_pale) : M.soffitStar, reveal(arch(o), -0.15, -T, o.y0 > 1)); edge(B, M, o); }
  // the plinth of pale marble, a hand proud of the tile, going round the jambs to the wall's back
  for (const [a, b] of [[I.hw - 0.015, F.bays[0] - 1.305], [F.bays[0] + 1.305, F.bays[1] - 1.305], [F.bays[1] + 1.305, 13.4]]) { const e = Math.min(b, PORTICO.x1); B.add(M.pStone, box(a, e, 0, t, -T - 0.05, -T + 0.01)); top(M.pStone, -e, -a, T, T + 0.05, away); B.add(M.plinth, box(a, b, 0, t, -T, 0.09)); for (const [k, g] of dadoTop(a, b, t, 0, 0.09)) B.add(k === 'stone' ? M.plinth : M.mold, g); }
  // raised brick lines: beside every strip, over and under the panels
  for (const x of [2.5, 3.34, 6.15, 7.28, 10.1, 11.04, 12.22]) line(B, M, x, x + 0.1, t, 10.12);
  hline(B, M, 0, 13.1, 10.14, 10.28, 0.09); hline(B, M, 0, 13.1, 11.25, 11.34, 0.09);
  for (const o of ups) { const a = o.x - 1.36, b = o.x + 1.36; hline(B, M, a, b, 6.06, 6.18, 0.1); hline(B, M, a, b, 5.34, 5.44, 0.07); B.add(M.plinth, box(a, b, 6.14, 6.2, -T, 0.1)); }
  hline(B, M, 11.14, 12.22, 9.0, 9.08); hline(B, M, 11.14, 12.22, 6.06, 6.18); hline(B, M, 11.14, 12.22, 5.36, 5.46); hline(B, M, 11.14, 12.22, 4.16, 4.26);
  // a thin white tie rod across every pier strip at the storeys' line (dh-front-low, c2017-1)
  for (const [a, b] of [[2.52, 3.44], [6.2, 7.36], [10.14, 11.12]]) { B.add(M.railWhite, new CylinderGeometry(0.013, 0.013, b - a, 6).rotateZ(Math.PI / 2).translate((a + b) / 2, 5.76, 0.13)); for (const x of [a, b]) B.add(M.railWhite, box(x - 0.02, x + 0.02, 5.73, 5.79, 0.05, 0.145)); }
  // the galleries upstairs, lit green by night
  galleries(B, M, ups, T, STAIR.z1 - F.z);
  // the porch (mh-04, bl09, bl14): two vaulted bays in small rosette mosaic between ribs of yellow brick, a blind arch round the small door at the
  // back of the inner one; the outer one's back opens into the side portico (porch-mouth.js, porticos.js)
  const zb = PORTICO.z0 - F.z, xe = PORTICO.x1, XW = 0.4, dw = { x: F.bays[0], w: STAIR.door.w, y0: 0.02, spring: 2.05, apex: 2.65 }, xm = 6.75, D5 = -T - zb, SP = 4.35, AP = 5.5;
  const rib = (o, z, w = 0.13, d = 0.07, f = (g) => g, bead = false) => { B.add(M.pBrick, f(moulding(arch({ ...o, y0: Math.max(o.y0 ?? 0, t) }, 14), w, d).translate(0, 0, z))); B.add(bead ? M.pBead : M.edging, f(moulding(arch({ ...o, y0: Math.max(o.y0 ?? 0, t), w: o.w + 2 * w, apex: o.apex + w * 1.15 }, 14), bead ? 0.07 : 0.05, 0.012).translate(0, 0, z))); };   // brick, and round it a thin line of pale dots (bl09)
  B.add(M.pGrid, face([[I.hw, 0], [xm - XW, 0], [xm - XW, 5.5], [I.hw, 5.5]], [arch(dw)]).translate(0, 0, zb));
  { const blind = { x: dw.x, w: 2.3, y0: t, spring: 3.3, apex: 4.75 }; rib(blind, zb, 0.13, 0.09, undefined, true); rib({ ...dw, y0: t }, zb, 0.1, 0.05, undefined, true); B.add(M.pCourse, reveal(arch(dw), zb, zb - 0.15, false)); }   // the door itself: porch-door.js
  B.add(M.pStone, box(I.hw, dw.x - 0.66, 0, t, zb, zb + 0.06)); B.add(M.pStone, box(dw.x + 0.66, xm, 0, t, zb, zb + 0.06)); top(M.pStone, I.hw, dw.x - 0.66, zb, zb + 0.06); top(M.pStone, dw.x + 0.66, xm, zb, zb + 0.06);
  { const turn = (g) => g.rotateY(-Math.PI / 2).translate(xe, 0, zb); B.add(M.pUnder, turn(face([[0, t], [0, AP], [D5, AP], [D5, t]]))); rib({ x: D5 / 2, w: D5 - 0.7, y0: t, spring: 3.0, apex: 4.15 }, 0, 0.13, 0.08, turn); B.add(M.pStone, box(xe - 0.05, xe, 0, t, zb, -T)); top(M.pStone, 0, D5, 0, 0.05, turn); }
  B.add(M.pMix, face([[I.hw, 0], [xe, 0], [xe, 5.5], [I.hw, 5.5]], lows.map((o) => arch({ ...o, x: I.hw + xe - o.x }))).rotateY(Math.PI).translate(I.hw + xe, 0, -T));   // the back of the front wall
  // each bay's vault runs from the front arch back to the wall, a rib of brick at both ends, so that arches stand one behind another as one looks in (mh-04)
  for (const [a, b] of [[I.hw, xm - XW], [xm + XW, xe]]) { const c = (a + b) / 2, bw = b - a, o = { x: c, w: bw - 0.26, y0: SP, spring: SP + 0.001, apex: AP - 0.08 }; B.add(M.pNet, crown(vault({ w: bw, spring: SP, apex: AP, d: D5, n: 12 })).translate(c, 0, -T)); for (const [z, e] of [[zb, 1], [-T, -1]]) B.add(M.pBrick, (e > 0 ? moulding(arch(o, 14), 0.13, 0.12) : moulding(arch({ ...o, x: 0 }, 14), 0.13, 0.12).rotateY(Math.PI).translate(c, 0, 0)).translate(0, 0, z)); }
  // the wall between the two bays with its arch
  // the wall between the two bays, 0.8 m thick (dh-porch-tile, dh-porch-night): its arch of brick on end, over it navy, wine and grey rosettes, a narrow panel of beads on either jamb between
  // stretchers in courses; the underside a strip of ringed stars between two edges of brick
  { const o = { x: 0, w: 2.3, y0: 0.001, spring: 3.05, apex: 4.3 }, S = new Bag(), hw = D5 / 2, j = (o.w / 2 + 0.13 + hw) / 2; for (const q of [0, 1]) { const F2 = new Bag(); F2.add(M.pMix, face([[-hw, 0], [-hw, SP + 0.4], [hw, SP + 0.4], [hw, 0]], [arch(o, 14)])); F2.add(M.pBrick, moulding(arch({ ...o, y0: t }, 14), 0.13, 0.07));
      for (const e of [-1, 1]) { const m = e * j, a = (hw - o.w / 2 - 0.13) / 2; for (const [p, r] of [[m - a, m - 0.14], [m + 0.14, m + a]]) F2.add(M.pCourse, box(p, r, t, 3.3, 0, 0.055)); F2.add(M.pCourse, box(m - a, m + a, 3.18, 3.3, 0, 0.055)); F2.add(M.pBeads, face([[m - 0.14, t + 0.12], [m + 0.14, t + 0.12], [m + 0.14, 3.18], [m - 0.14, 3.18]], [], { u0: m - 0.14 }).translate(0, 0, 0.012)); { const p = e > 0 ? o.w / 2 - 0.02 : -hw, r = e > 0 ? hw : -o.w / 2 + 0.02; F2.add(M.pStone, box(p, r, 0, t, 0, 0.075)); for (const [k, g] of dadoTop(p, r, t, 0.03, 0.075)) F2.add(k === 'stone' ? M.pStone : M.pBrick, g); } }
      for (const [m, L] of F2.m) for (const g of L) S.add(m, g.rotateY(q * Math.PI).translate(0, 0, q ? -2 * XW : 0)); }
    for (const [m, a, b] of [[M.pCourse, 0, -0.17], [M.pUnder, -0.17, -2 * XW + 0.17], [M.pCourse, -2 * XW + 0.17, -2 * XW]]) S.add(m, reveal(arch({ ...o, y0: t }, 14), a, b, false)); for (const e of [-1, 1]) S.add(M.pStone, box(e > 0 ? o.w / 2 - 0.03 : -o.w / 2, e > 0 ? o.w / 2 : -o.w / 2 + 0.03, 0, t, -2 * XW, 0));
    for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(-Math.PI / 2).translate(xm - XW, 0, (zb - T) / 2)); }
  // a tent of crystal in either bay (dh-porch-night, dh-porch-tile), smaller than the great iwan's
  for (const x of [(I.hw + xm - XW) / 2, (xm + XW + xe) / 2 - 0.4]) { const L = new Bag(); iwanChandelier(L, M, 0, 0, 0, 3.7); for (const [m, Q] of L.m) for (const g of Q) B.add(m, g.scale(0.62, 0.62, 0.62).translate(x, 3.22, (zb - T) / 2)); }
  // the iwan's side wall: a low arch into the porch, a small gallery over it
  const D = F.z - I.back, w = { x: 3.74, w: 3.0, y0: 0.02, spring: 2.95, apex: 4.42 }, u = { x: 3.74, w: 3.0, y0: 5.5, spring: 6.55, apex: 7.48 };   // two broad openings one over the other, nearly as wide as the wall (mhr-48, mh-04)
  const turn = at(I.hw, 0, 0, -Math.PI / 2);   // local x runs back into the iwan (-z), its +z looks to -x
  const back = (g) => { g.rotateY(-Math.PI / 2); g.translate(I.hw, 0, -D); return g; };
  B.add(M.iwanSide, back(face([[0, 0], [D, 0], [D, 7.7], [0, 7.7]], [arch(w), arch(u)]))); for (const o of [w, u]) { B.add(M.pBrick, back(moulding(arch({ ...o, y0: Math.max(o.y0, t) }, 14), 0.13, 0.09))); }
  B.add(M.pCourse, back(reveal(arch(w), 0, -0.35, false))); const N = nicheGeometry({ w: u.w, spring: u.spring, apex: u.apex, y0: u.y0, d: 1.05 }); N.translate(u.x, 0, 0); B.add(M.iwanSide, back(N));
  B.add(M.iwanAmber, back(face([[2.2, 4.8], [2.2, 5.36], [5.28, 5.36], [5.28, 4.8]]).translate(0, 0, 0.02))); for (const y of [4.68, 5.36]) B.add(M.pBrick, back(box(2.06, 5.42, y, y + 0.12, 0, 0.08)));
  // the frame of brick that parts the wall into its storeys: a post at either end, pale dots beside it, a second narrow field toward the back wall
  for (const x of [1.98, 5.36]) { B.add(M.pBrick, back(box(x, x + 0.13, t, 7.7, 0, 0.1))); B.add(M.edging, back(box(x < 3 ? x - 0.06 : x - 0.06, x, t, 7.55, 0, 0.014))); } B.add(M.pBrick, back(box(0.42, 1.98, 4.68, 4.8, 0, 0.08))); B.add(M.pBrick, back(box(0.42, 1.98, 5.36, 5.48, 0, 0.08))); B.add(M.iwanAmber, back(face([[0.42, 4.8], [0.42, 5.36], [1.92, 5.36], [1.92, 4.8]]).translate(0, 0, 0.02)));   // a yellow panel under the rail (bl09)
  { const R = new Bag(); rail(R, M, u.x, u.w, u.y0, u.y0 + 0.85, -0.08); for (const [m, L] of R.m) for (const g of L) B.add(m, back(g)); }
  B.add(M.iwanDado, back(box(0, w.x - w.w / 2 + 0.01, 0, t, -0.03, 0.05))); B.add(M.iwanDado, back(box(w.x + w.w / 2 - 0.01, D, 0, t, -0.03, 0.05))); top(M.iwanDado, 0, w.x - w.w / 2 + 0.01, 0, 0.05, back); top(M.iwanDado, w.x + w.w / 2 - 0.01, D, 0, 0.05, back);
  // the reveal of the iwan's own arch
  edge(B, M, { x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex });
  void turn; return B;
}
// the drawn net lies once over a whole vault, its star at the crown: u along the arc, v along the depth
const crown = (g) => fit(g);
const edgeAt = (o, z) => { const q = new Bag(); edge(q, { mold: 'm' }, o); return q.m.get('m')[0].translate(0, 0, z); };

// a twisted roll of marble laid along a line of points
function rope(pts, r) { const L = []; let pq = 0; let s = 0, prev = null; const S = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / 0.03)); for (let q = 0; q < n; q++) { const t = q / n; S.push([a + (c - a) * t, b + (d - b) * t, -(d - b) / l, (c - a) / l, s + l * t]); } s += l; }
  for (const [x, y, nx, ny, q] of S) { const ring = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2, k = r; return [[x + nx * Math.cos(a) * k, y + ny * Math.cos(a) * k, Math.sin(a) * k], [nx * Math.cos(a), ny * Math.cos(a), Math.sin(a)]]; }); const f = (i, z) => [i / 12 * 5, z * 110 / 6.2832]; if (prev) for (let i = 0; i < 12; i++) L.push([prev[i][0], ring[i][0], ring[i + 1][0], prev[i + 1][0], ring[i][1], [f(i, pq), f(i, q), f(i + 1, q), f(i + 1, pq)]]); prev = ring; pq = q; } return quads(L); }
// the marble doorway and the gold doors (ts03, bl11, dh-gold-door)
function doorway(B, M, z) {   // bl11, ts03: pale greenish marble with rusty veins, a sunk pointed arch on slim twisted columns over urns, a frame of blue enamel between beads of gold, the tympanum
  const W = 1.26, H = 3.67, hw = 0.78, y1 = 2.32, o = { x: 0, w: 1.8, y0: 0.18, spring: 2.49, apex: 3.32 }, r = { x: 0, w: 2.0, y0: 0.18, spring: 2.52, apex: 3.46 }, K = M.doorMarble, zf = z + 0.26, zi = z + 0.12;
  B.add(K, box(-W, W, 0, 0.18, z, z + 0.42)); B.add(M.carvedMarble, face([[-W, 0.18], [W, 0.18], [W, H], [-W, H]], [arch(r)], { u0: -W, su: 2 * W, sv: H }).translate(0, 0, zf)); B.add(K, reveal(arch(r), zf, zi, false)); B.add(K, face(arch(r), [arch({ ...o, y0: 0.181 })]).translate(0, 0, zi)); { const m = moulding(arch(r), 0.035, 0.03); B.add(K, m.translate(0, 0, zf)); B.add(K, moulding(arch({ ...r, w: 2.13, apex: 3.54 }), 0.018, 0.016).translate(0, 0, zf)); B.add(M.ropeMarble, rope(arch({ x: 0, w: 1.94, y0: 2.52, spring: 2.525, apex: 3.41 }, 24), 0.034).translate(0, 0, zi + 0.045)); }
  for (const s of [-1, 1]) { const x = s * 1.0, q = new CylinderGeometry(0.05, 0.05, 1.53, 22, 1, true); { const t = q.attributes.uv, n = q.attributes.position; for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) * 6, s * n.getY(i) * 110 / 6.2832); } B.add(M.ropeMarble, q.translate(x, 1.76, zf + 0.012));
    for (const [a, b, y, h] of [[0.052, 0.052, 2.545, 0.05], [0.06, 0.045, 1.0, 0.04], [0.035, 0.055, 0.945, 0.07], [0.058, 0.034, 0.84, 0.14], [0.034, 0.056, 0.7, 0.1], [0.056, 0.036, 0.57, 0.16], [0.036, 0.062, 0.44, 0.1], [0.062, 0.062, 0.375, 0.03]]) B.add(K, new CylinderGeometry(a, b, h, 14).translate(x, y, zf + 0.012));
    B.add(K, box(x - 0.075, x + 0.075, 0.18, 0.36, zi, zf + 0.06)); B.add(M.gold, box(s > 0 ? hw - 0.012 : -hw - 0.02, s > 0 ? hw + 0.02 : -hw + 0.012, 0.18, y1, z - 0.28, z + 0.15)); }
  // gold bead, enamel, gold bead round the whole; the lintel in the same order; the tympanum of enamel over it
  const f = { ...o, w: 1.8 }; B.add(M.gold, moulding(arch({ ...f, y0: 0.18 }), 0.03, 0.035).translate(0, 0, zi)); B.add(M.enamel, moulding(arch({ ...o, w: 1.58, spring: 2.47, apex: 3.18 }), 0.12, 0.02).translate(0, 0, zi - 0.01));
  for (const [a, b] of [[y1 - 0.02, y1 + 0.03], [y1 + 0.13, y1 + 0.17]]) B.add(M.gold, box(-hw, hw, a, b, z - 0.02, zi + 0.02)); B.add(M.enamel, face([[0, -hw], [0.1, -hw], [0.1, hw], [0, hw]]).rotateZ(Math.PI / 2).translate(0, y1 + 0.03, zi)); B.add(M.gold, moulding(arch({ x: 0, w: 1.52, y0: 2.49, spring: 2.491, apex: 3.15 }), 0.03, 0.02).translate(0, 0, zi));
  B.add(M.doorTile, face(arch({ x: 0, w: 1.58, y0: 2.48, spring: 2.485, apex: 3.18 }), [], { u0: -0.79, v0: 2.48, su: 1.58, sv: 0.7 }).translate(0, 0, zi - 0.004)); B.add(K, box(-1.08, 1.08, y1, 3.0, z - 0.3, z - 0.02));
  // the leaves stand open inward (bl11), folded back beside the passage; the woven curtain hangs behind them (kilim.js)
  for (const s of [-1, 1]) { B.add(K, box(s > 0 ? hw + 0.02 : -1.08, s > 0 ? 1.08 : -hw - 0.02, 0, 3.0, z - 0.3, z)); const g = face([[0, 0.05], [0.76, 0.05], [0.76, 2.3], [0, 2.3]], [], { v0: 0.05, su: 0.76, sv: 2.25 }); for (const q0 of [0, 1]) { const q = g.clone(); if (q0) q.rotateY(Math.PI).translate(0.76, 0, -0.05); B.add(M.doorLeaf, q.rotateY(s * (Math.PI / 2 - 0.0)).translate(s * (hw - 0.02) + (s > 0 ? -0.05 : 0.05) * (q0 ? 0 : 1), 0, z - 0.26)); } B.add(M.gold, box(s * (hw - 0.045) - 0.03, s * (hw - 0.045) + 0.03, 0.05, 2.32, z - 1.05, z - 1.02)); }
}
// all but the words and the porch's doors: numbers alone (shapes.js)
export function shape(M) {
  const F = FRONT, I = F.iwan;
  const H = half(M), B = new Bag('front');
  for (const [m, L] of H.m) for (const g of L) { B.add(m, mirrorX(g).translate(0, 0, F.z)); B.add(m, g.translate(0, 0, F.z)); }
  for (const e of [false, true]) { const S = new Bag(); mouth(S, M, e); for (const [m, L] of S.m) for (const g of L) B.add(m, (e ? g : mirrorX(g)).translate(0, 0, F.z)); }
  // the three inscription panels
  const [y0, y1] = F.band, bm = F.bandMid, panel = (a, b, row, z = F.z + 0.03) => { const [u0, u1, v0, v1] = BANDS[row], su = (b - a) / (u1 - u0), sv = (y1 - y0) / (v1 - v0); B.add(M.band, face([[a, y0], [b, y0], [b, y1], [a, y1]], [], { u0: a - u0 * su, su, v0: y0 - v0 * sv, sv }).translate(0, 0, z)); };
  panel(-bm, bm, 'nur'); panel(-12.85, -bm - 0.2, 'fil'); panel(bm + 0.2, 12.85, 'fajr');
  for (const [x, w] of [[-bm - 0.2, 0.2 + NUR_IN], [bm - NUR_IN, 0.2 + NUR_IN], [-13.0, 0.2], [12.85, 0.2]]) B.add(M.mold, box(x, x + w, y0 - 0.04, y1 + 0.04, F.z, F.z + 0.09));
  { const E = new Bag(); eave(E, M, -13.4, 13.4, F.top, 0.95, 1.6, 0.46); E.add(M.soffit, box(-13.4, 13.4, 11.33, F.top + 0.08, 0, 0.1));   // the eave's height: bl07 and court2007 solved together (NOTES.md P29-8); it runs back up to the roof
    for (const [m, L] of E.m) for (const g of L) B.add(m, g.translate(0, 0, F.z)); }
  medallions(B, M.names, F.z + 0.012); pierSigns(B, M, F.z + 0.012);
  // the iwan: vault, hood, back wall with the pierced window, doorway
  const D = F.z - I.back, niche = nicheGeometry({ w: I.hw * 2, spring: I.spring, apex: I.apex, y0: I.spring - 0.3, d: D - 0.9, n: 14 }); B.add(M.pCrown, niche.translate(0, 0.3, F.z - 0.9));
  { const q = arch({ x: 0, w: I.hw * 2, y0: I.spring, spring: I.spring + 0.001, apex: I.apex }, 16); B.add(M.brick, reveal(q, F.z, F.z - 0.18, false)); B.add(M.soffitStar, reveal(q, F.z - 0.18, F.z - F.wall, false)); }
  // the back wall is flat and goes up to its own pointed arch, a rib of brick with a strip of stars inside it standing before it; over the marble a broad low window in pierced tile (mh-04, bl09)
  // sizes by mh-04, 54 px a metre at the back wall, and by the standing figures of ts03: the marble 2.52 m wide and 3.67 high (dh-gold-door, straight on), the opening 1.56 by 2.2
  const back = I.back + 0.02, win = { x: 0, w: 1.17, y0: 3.82, spring: 5.5, apex: 6.12 }, A2 = { x: 0, w: 4.2, y0: 0, spring: 7.1, apex: 9.5, pow: 1.9 }, zr = back + 0.42, big = arch({ x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex }, 16);
  B.add(M.iwan, face([[-I.hw, 0], [-1.08, 0], [-1.08, 3.05], [1.08, 3.05], [1.08, 0], [I.hw, 0], ...big.slice(1, -1).reverse()], [arch(win)]).translate(0, 0, back));
  { const sill = 5.12, w = win.w / 2; B.add(M.zigzag, moulding([[-w + 0.075, sill - 0.03], [w - 0.075, sill - 0.03], [w - 0.075, win.y0 + 0.075], [-w + 0.075, win.y0 + 0.075]], 0.075, 0.004, true).translate(0, 0, back - 0.098)); B.add(M.winStar, face(arch({ ...win, y0: sill }), [], { v0: sill }).translate(0, 0, back - 0.1)); B.add(M.winMoss, face([[-w, win.y0], [w, win.y0], [w, sill], [-w, sill]], [], { v0: sill }).translate(0, 0, back - 0.1)); B.add(M.edging, box(-w, w, sill - 0.03, sill + 0.03, back - 0.1, back - 0.085)); B.add(M.pBrick, moulding(arch(win), 0.13, 0.07).translate(0, 0, back)); B.add(M.edging, moulding(arch({ ...win, w: win.w + 0.26, apex: win.apex + 0.14 }), 0.1, 0.012).translate(0, 0, back)); B.add(M.brick, reveal(arch(win), back, back - 0.12)); }
  { B.add(M.iwan, face(big, [arch({ ...A2, y0: 0.001 }, 16)]).translate(0, 0, zr)); B.add(M.pBrick, moulding(arch({ ...A2, y0: F.tile0 }, 16), 0.13, 0.1).translate(0, 0, zr)); B.add(M.blueRope, moulding(arch({ ...A2, w: A2.w + 0.26, apex: A2.apex + 0.15, y0: F.tile0 }, 16), 0.035, 0.12).translate(0, 0, zr)); { const A3 = { ...A2, w: A2.w - 0.36, apex: A2.apex - 0.28 }, zm = (zr + back) / 2; B.add(M.iwan, reveal(arch(A2, 16), zr, zm, false)); B.add(M.iwan, face(arch(A2, 16), [arch({ ...A3, y0: 0.002 }, 16)]).translate(0, 0, zm)); B.add(M.pBrick, moulding(arch({ ...A3, y0: F.tile0 }, 16), 0.12, 0.07).translate(0, 0, zm)); B.add(M.iwan, reveal(arch(A3, 16), zm, back, false)); } for (const s of [-1, 1]) { B.add(M.iwanDado, box(s > 0 ? A2.w / 2 - 0.02 : -I.hw, s > 0 ? I.hw : -A2.w / 2 + 0.02, 0, F.tile0, back, zr + 0.04)); B.add(M.iwanDado, box(s > 0 ? 1.37 : -A2.w / 2, s > 0 ? A2.w / 2 : -1.37, 0, F.tile0, back, back + 0.05)); B.add(M.iwanDado, box(s > 0 ? A2.w / 2 - 0.2 : -A2.w / 2 - 0.01, s > 0 ? A2.w / 2 + 0.01 : -A2.w / 2 + 0.2, 0, F.tile0, back, (zr + back) / 2 + 0.05));
      const zm = (zr + back) / 2, foot = (p, r, zw, zf) => { for (const [k, g] of dadoTop(Math.min(s * p, s * r), Math.max(s * p, s * r), F.tile0, zw, zf)) B.add(k === 'stone' ? M.iwanDado : M.pBrick, g); }; foot(A2.w / 2 - 0.02, I.hw, zr, zr + 0.04); foot(A2.w / 2 - 0.2, A2.w / 2, zm, zm + 0.05); foot(1.37, A2.w / 2 - 0.2, back, back + 0.05); }
    // the vault: level tiers of green cells along either side, the same pointed section from the front arch to the rib of the back wall (worked out from mh-04's own perspective; until pass 18 it came down to the rear, wrongly)
    const z0 = F.z - F.wall, y0 = 6.5, top = I.apex - 0.03, high = (v) => y0 + (top - y0) * (1 - Math.pow(1 - v, 1.45));
    for (const s of [-1, 1]) B.add(M.hood, tiers((u, v) => { const y = high(v), t = Math.min(1, Math.max(0, (y - I.spring) / (top - I.spring))); return [s * ((I.hw - 0.02) * (1 - Math.pow(t, 1.9)) + 0.06 * Math.max(0, 1 - t * 25)), y, z0 + (zr - 0.05 - z0) * u]; }, 10, 10, 0.25, [0, 5.5, (F.z + back) / 2], (u, v) => high(v) < I.spring + 0.03)); }
  // strips of star tile and small framed texts beside the doors, a marble dado (ts03; the texts are not read: plain sheets)
  for (const s of [-1, 1]) { const c = s * 1.64; B.add(M.stripStar, box(c - 0.17, c + 0.17, 1.62, 1.64, back, back + 0.012)); const f = (a, y0, y1, d) => { for (const [x0, x1, p, q] of [[-a - 0.06, -a, y0 - 0.06, y1 + 0.06], [a, a + 0.06, y0 - 0.06, y1 + 0.06], [-a, a, y1, y1 + 0.06], [-a, a, y0 - 0.06, y0]]) B.add(M.inlaid, box(c + x0, c + x1, p, q, back, back + d)); }; f(0.115, 1.74, 2.2, 0.05); B.add(M.gold, box(c - 0.115, c + 0.115, 1.74, 2.2, back, back + 0.03)); B.add(M.sheetWhite, face([[c - 0.105, 1.75], [c + 0.105, 1.75], [c + 0.105, 2.19], [c - 0.105, 2.19]]).translate(0, 0, back + 0.034)); }
  // the frame of brick round the marble, a pale strip outside it (mh-04)
  { const f = [[-1.26, 0.02], [-1.26, 3.67], [1.26, 3.67], [1.26, 0.02]]; B.add(M.pBrick, moulding(f, 0.11, 0.1).translate(0, 0, back)); const V = (x, y0, y1) => B.add(M.iwanEdge, face([[x, y0], [x + 0.11, y0], [x + 0.11, y1], [x, y1]], [], { u0: x }).translate(0, 0, back + 0.012)), L = (x0, x1, y) => B.add(M.iwanEdge, quads([[[x0, y, back + 0.012], [x1, y, back + 0.012], [x1, y + 0.11, back + 0.012], [x0, y + 0.11, back + 0.012], [0, 0, 1], [[0, x0], [0, x1], [0.11, x1], [0.11, x0]]]]));
    for (const s of [-1, 1]) { V(s > 0 ? 1.38 : -1.49, F.tile0, 3.9); V(s > 0 ? 0.73 : -0.84, 3.79, 5.6); V(s > 0 ? 1.74 : -1.85, F.tile0, 6.3); L(s > 0 ? 0.84 : -1.38, s > 0 ? 1.38 : -0.84, 3.79); } }
  doorway(B, M, back);
  iwanChandelier(B, M, 0, 4.35, F.z - 1.15, 9.7);
  // the gates of the iwan and the inner bays; the outer bays stand open, as in c2017-1
  gate(B, M, -I.hw, I.hw, 1.75, F.z - 0.45, 2); for (const s of [-1, 1]) gate(B, M, s * F.bays[0] - 1.3, s * F.bays[0] + 1.3, 1.6, F.z - 0.45, 1);
  // lines of small lamps along the arches and the pilasters, lit by night (bl15)
  const led = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b); if (l < 0.01) continue; const nx = -(d - b) / l * 0.018, ny = (c - a) / l * 0.018; B.add(M.led, quads([[[a - nx, b - ny, z], [c - nx, d - ny, z], [c + nx, d + ny, z], [a + nx, b + ny, z], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]])); } };
  for (const x of [0, ...F.bays, ...F.bays.map((v) => -v)]) { const o = x ? { x, w: F.bw + 0.2 } : { x, w: I.hw * 2 + 0.2 }; if (x) { led(arch({ ...o, ...F.up, apex: F.up.apex + 0.1 }), F.z + 0.08); led(arch({ ...o, ...F.low, y0: 1.7, apex: F.low.apex + 0.1 }), F.z + 0.08); } else led(arch({ ...o, y0: 1.7, spring: I.spring, apex: I.apex + 0.1 }), F.z + 0.08); }
  led([[-13.0, 1.7], [-13.0, 11.27], [13.0, 11.27], [13.0, 1.7]], F.z + 0.1);
  // the floor of the porch and the iwan
  const floor = new Bag('front-floor'); floor.add(M.pFloor, box(-PORTICO.x1, PORTICO.x1, -0.06, PORTICO.y + 0.003, PORTICO.z0 - 0.4, F.z + 0.015)); floor.add(M.pFloor, box(-I.hw, I.hw, -0.06, PORTICO.y, I.back - 0.1, PORTICO.z0));
  const W = new Bag('gallery-floor'), ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up })); for (const s of [-1, 1]) galleryFloor(W, M.plinth, ups, F.wall, s, F.z, STAIR.z1);
  return [B.group((m) => ![M.led, M.globe, M.strands, M.band, M.names, M.brass].includes(m)), floor.group(false), W.group(false)];
}
export function build(ctx) {
  const { M, U } = shared(ctx), F = FRONT, G = new Group(), [b, fl, g] = shaped('front', shape, M); G.name = 'front'; G.add(b, fl); G.userData.floors = [fl];
  { const Q = new Bag(); for (const [m, g] of permissionFrame(3.05, 2.72, PORTICO.z0 + 0.12, { frame: 'brown', w: 0.76, phone: M.phone })) Q.add(m, g); b.add(...Q.group().children); }   // the framed permission to enter hangs left of the pointed door in the inner bay east of the iwan (os0571)
  G.add(porchDoors(ctx, [-F.bays[0], F.bays[0]], { w: STAIR.door.w, y0: 0.02, spring: 2.05, apex: 2.65 }, PORTICO.z0 - 0.09));
  G.add(g); G.userData.upper = [g];
  { const V = verse(ctx); G.add(V); const on = V.userData.applyColors; G.userData.applyColors = (...q) => { shared(ctx).setLamps(U.uLamp.value); on?.(...q); }; }
  return G;
}
