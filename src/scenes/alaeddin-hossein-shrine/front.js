// The front: 28 m between the two minarets, the great iwan in the middle and two bays of arches either side in two
// storeys, the three inscription panels, the wide tin eave, and what stands behind the arches: the great iwan's recess
// with its marble doorway and gold doors, the porch on the ground floor, the galleries over it. Photos c2017-1 (every
// field), c2015-masjed, bl09, bl20, nd25 (by night), ts03 (the doors); sizes in PLAN.md#the-front.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, SphereGeometry } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { FRONT, PORTICO } from './plan.js';
import { shared } from './context.js';
import { cells } from './iwan-cells.js';
import { Bag, arch, at, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { edge, eave, gate, hline, line, rail } from './facade.js';
import { galleries, galleryFloor } from './galleries.js';
import { STAIR } from './rooms-plan.js';
import { BANDS } from './sheets.js';
import { vault } from './inner-kit.js';
import { iwanChandelier } from './chandelier.js';
import { medallions } from './medallions.js';
import { pierSigns } from './pier-signs.js';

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
  const cut = (L, y0, y1) => L.map((o) => arch(o));
  B.add(M.front, face([[0, F.top], ...right, [13.05, 0], [13.05, F.top]], [...cut(ups), ...cut(lows)], uv));
  B.add(M.brick, box(13.05, 14, 0, F.top, -T, 0));
  for (const o of [...ups, ...lows]) { B.add(M.brick, reveal(arch(o), 0, -0.15, o.y0 > 1)); B.add(M.underArch, reveal(arch(o), -0.15, -T, o.y0 > 1)); edge(B, M, o); }
  // the plinth of pale marble, a hand proud of the tile
  for (const [a, b] of [[I.hw + 0.02, F.bays[0] - 1.34], [F.bays[0] + 1.34, F.bays[1] - 1.34], [F.bays[1] + 1.34, 13.4]]) { B.add(M.plinth, box(a, b, 0, t - 0.06, -T, 0.09)); B.add(M.plinth, box(a - 0.02, b + 0.02, t - 0.06, t, -0.1, 0.12)); }
  // raised brick lines: beside every strip, over and under the panels
  for (const x of [2.5, 3.34, 6.15, 7.28, 10.1, 11.04, 12.22]) line(B, M, x, x + 0.1, t, 10.12);
  hline(B, M, 0, 13.1, 10.08, 10.22, 0.09); hline(B, M, 0, 13.1, 11.2, 11.36, 0.09);
  for (const o of ups) { const a = o.x - 1.36, b = o.x + 1.36; hline(B, M, a, b, 6.06, 6.18, 0.1); hline(B, M, a, b, 5.34, 5.44, 0.07); B.add(M.plinth, box(a, b, 6.14, 6.2, -T, 0.1)); }
  hline(B, M, 11.14, 12.22, 9.0, 9.08); hline(B, M, 11.14, 12.22, 6.06, 6.18); hline(B, M, 11.14, 12.22, 5.36, 5.46); hline(B, M, 11.14, 12.22, 4.16, 4.26);
  // the galleries upstairs, lit green by night
  galleries(B, M, ups, T, STAIR.z1 - F.z);
  // globes in the lower arches
  for (const o of lows) { B.add(M.globe, new SphereGeometry(0.13, 12, 8).translate(o.x, 4.35, -0.45)); B.add(M.dark, new CylinderGeometry(0.008, 0.008, 0.5, 4).translate(o.x, 4.75, -0.45)); }
  // the porch (mh-04, bl09, bl14): two vaulted bays in small rosette mosaic between ribs of yellow brick, a blind arch round the small door at the
  // back of the inner one; the way into the side portico (porticos.js) in a broad frame of brick with a strip of blue ten-petalled stars
  const zb = PORTICO.z0 - F.z, xe = PORTICO.x1, dw = { x: F.bays[0], w: STAIR.door.w, y0: 0.02, spring: 2.05, apex: 2.65 }, dw2 = { x: 11.0, w: 2.3, y0: 0.02, spring: 3.0, apex: 4.5 }, xm = 6.75, D5 = -T - zb, SP = 4.35, AP = 5.5;
  const rib = (o, z, w = 0.13, d = 0.07, f = (g) => g) => B.add(M.pBrick, f(moulding(arch({ ...o, y0: Math.max(o.y0 ?? 0, t) }, 14), w, d).translate(0, 0, z)));
  B.add(M.pWall, face([[I.hw, 0], [xe, 0], [xe, 5.5], [I.hw, 5.5]], [arch(dw), arch(dw2)]).translate(0, 0, zb));
  { const blind = { x: dw.x, w: 2.3, y0: t, spring: 3.3, apex: 4.75 }; rib(blind, zb, 0.13, 0.09); rib({ ...dw, y0: t }, zb, 0.1, 0.05); B.add(M.pCourse, reveal(arch(dw), zb, zb - 0.15, false));
    const x = dw.x - dw.w / 2 + 0.03; B.add(M.wood, box(x - 0.025, x + 0.025, 0.03, 2.0, zb - 1.2, zb - 0.16)); for (const [a, b] of [[0.25, 0.8], [0.95, 1.7]]) B.add(M.soffit, box(x - 0.032, x + 0.032, a, b, zb - 1.1, zb - 0.28)); }   // its leaf standing open on the stair (stairs.js)
  { B.add(M.pCourse, reveal(arch(dw2), zb + 0.05, zb - 0.32, false)); const e = dw2.w / 2, y1 = dw2.spring + 0.35; for (const s of [-1, 1]) { const a = dw2.x + s * e, c = s < 0 ? a - 0.62 : xe, m = a + s * 0.27; B.add(M.pCourse, box(Math.min(a, c), Math.max(a, c), t, y1, zb, zb + 0.05)); B.add(M.pStar, face([[m - 0.15, t], [m - 0.15, y1], [m + 0.15, y1], [m + 0.15, t]], [], { u0: m - 0.15 }).translate(0, 0, zb + 0.056)); } rib({ ...dw2, y0: t }, zb, 0.13, 0.09); }
  B.add(M.pStone, box(I.hw, dw.x - 0.66, 0, t, zb, zb + 0.06)); B.add(M.pStone, box(dw.x + 0.66, dw2.x - dw2.w / 2, 0, t, zb, zb + 0.06)); B.add(M.pStone, box(dw2.x + dw2.w / 2, xe, 0, t, zb, zb + 0.06));
  { const turn = (g) => g.rotateY(-Math.PI / 2).translate(xe, 0, zb); B.add(M.pWall, turn(face([[0, t], [0, AP], [D5, AP], [D5, t]]))); rib({ x: D5 / 2, w: D5 - 0.7, y0: t, spring: 3.0, apex: 4.15 }, 0, 0.13, 0.08, turn); B.add(M.pStone, box(xe - 0.05, xe, 0, t, zb, -T)); }
  B.add(M.pWall, face([[I.hw, 0], [xe, 0], [xe, 5.5], [I.hw, 5.5]], lows.map((o) => arch({ ...o, x: I.hw + xe - o.x }))).rotateY(Math.PI).translate(I.hw + xe, 0, -T));   // the back of the front wall
  // each bay's vault runs from the front arch back to the wall, a rib of brick at both ends, so that arches stand one behind another as one looks in (mh-04)
  for (const [a, b] of [[I.hw, xm - 0.17], [xm + 0.17, xe]]) { const c = (a + b) / 2, bw = b - a, o = { x: c, w: bw - 0.26, y0: SP, spring: SP + 0.001, apex: AP - 0.08 }; B.add(M.pWall, vault({ w: bw, spring: SP, apex: AP, d: D5, n: 12 }).translate(c, 0, -T)); for (const [z, e] of [[zb, 1], [-T, -1]]) B.add(M.pBrick, (e > 0 ? moulding(arch(o, 14), 0.13, 0.12) : moulding(arch({ ...o, x: 0 }, 14), 0.13, 0.12).rotateY(Math.PI).translate(c, 0, 0)).translate(0, 0, z)); }
  // the wall between the two bays with its arch
  { const o = { x: 0, w: 2.4, y0: 0.001, spring: 2.9, apex: 4.05 }, S = new Bag(); for (const q of [0, 1]) { const F2 = new Bag(); F2.add(M.pWall, face([[-D5 / 2, 0], [-D5 / 2, SP], [D5 / 2, SP], [D5 / 2, 0]], [arch(o, 14)])); F2.add(M.pBrick, moulding(arch({ ...o, y0: t }, 14), 0.13, 0.07)); for (const e of [-1, 1]) F2.add(M.pStone, box(e > 0 ? o.w / 2 : -D5 / 2, e > 0 ? D5 / 2 : -o.w / 2, 0, t, 0, 0.03)); for (const [m, L] of F2.m) for (const g of L) S.add(m, g.rotateY(q * Math.PI).translate(0, 0, q ? -0.34 : 0)); } S.add(M.pCourse, reveal(arch(o, 14), 0, -0.34, false)); for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(-Math.PI / 2).translate(xm - 0.17, 0, (zb - T) / 2)); }
  { const q = quads([[[5.55 + 0.9, 0.032, zb + 0.9], [5.55 + 0.9, 0.032, -T - 0.5], [I.hw + 0.4, 0.032, -T - 0.5], [I.hw + 0.4, 0.032, zb + 0.9], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]], [[xe - 3.0, 0.032, zb + 0.9], [xe - 3.0, 0.032, -T - 0.5], [xe - 0.2, 0.032, -T - 0.5], [xe - 0.2, 0.032, zb + 0.9], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]]]); B.add(M.pRug, q); }
  // the iwan's side wall: a low arch into the porch, a small gallery over it
  const D = F.z - I.back, w = { x: D / 2, w: 2.0, y0: 0.02, spring: 3.0, apex: 4.3 }, u = { x: D / 2, w: 2.0, y0: 5.75, spring: 6.7, apex: 7.4 };
  const turn = at(I.hw, 0, 0, -Math.PI / 2);   // local x runs back into the iwan (-z), its +z looks to -x
  const back = (g) => { g.rotateY(-Math.PI / 2); g.translate(I.hw, 0, -D); return g; };
  B.add(M.iwan, back(face([[0, 0], [D, 0], [D, I.spring], [0, I.spring]], [arch(w), arch(u)]))); for (const o of [w, u]) { B.add(M.pBrick, back(moulding(arch({ ...o, y0: Math.max(o.y0, t) }, 14), 0.13, 0.09))); }
  B.add(M.pCourse, back(reveal(arch(w), 0, -0.35, false))); const N = nicheGeometry({ w: u.w, spring: u.spring, apex: u.apex, y0: u.y0, d: 1.05 }); N.translate(u.x, 0, 0); B.add(M.iwan, back(N));
  B.add(M.iwanYellow, back(face([[u.x - 1.0, 5.05], [u.x - 1.0, 5.62], [u.x + 1.0, 5.62], [u.x + 1.0, 5.05]]).translate(0, 0, 0.02))); for (const y of [4.95, 5.62]) B.add(M.pBrick, back(box(u.x - 1.1, u.x + 1.1, y, y + 0.1, 0, 0.07)));   // a yellow panel under the rail (bl09)
  { const R = new Bag(); rail(R, M, u.x, u.w, u.y0, u.y0 + 0.85, -0.08); for (const [m, L] of R.m) for (const g of L) B.add(m, back(g)); }
  B.add(M.pStone, back(box(0, D / 2 - 1.02, 0, t, 0, 0.05))); B.add(M.pStone, back(box(D / 2 + 1.02, D, 0, t, 0, 0.05)));
  // the reveal of the iwan's own arch
  edge(B, M, { x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex });
  void turn; return B;
}
const edgeAt = (o, z) => { const q = new Bag(); edge(q, { mold: 'm' }, o); return q.m.get('m')[0].translate(0, 0, z); };

// the marble doorway and the gold doors (ts03, bl11)
function doorway(B, M, z) {   // bl11, v-xpq8k2c-177: pale rose-veined marble, a rounded arch moulding on slim turned columns, a band of blue and gold enamel, the tympanum
  const o = { x: 0, w: 2.16, y0: 0.18, spring: 3.05, apex: 4.0 }, r = { x: 0, w: 2.62, y0: 0.18, spring: 3.15, apex: 4.42 }, K = M.rose2;
  B.add(K, box(-1.75, 1.75, 0, 0.18, z, z + 0.5)); B.add(K, face([[-1.75, 0.18], [1.75, 0.18], [1.75, 5.0], [-1.75, 5.0]], [arch(r)]).translate(0, 0, z + 0.36)); B.add(K, reveal(arch(r), z + 0.36, z + 0.2, false)); B.add(K, face(arch(r), [arch({ ...o, y0: 0.181 })]).translate(0, 0, z + 0.2)); B.add(M.enamel, moulding(arch({ ...o, w: 2.16 }), 0.14, 0.035).translate(0, 0, z + 0.2)); B.add(K, reveal(arch(o), z + 0.2, z + 0.02, false)); { const m = moulding(arch({ ...r, w: 2.62 }), 0.1, 0.07); B.add(K, m.translate(0, 0, z + 0.36)); }
  for (const s of [-1, 1]) { B.add(K, box(s > 0 ? 1.75 : -1.77, s > 0 ? 1.77 : -1.75, 0.18, 5, z, z + 0.36)); const x = s * 1.31, q = new CylinderGeometry(0.062, 0.062, 2.0, 24, 40, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), y = p.getY(i), k = 1 + 0.16 * Math.cos(a * 4 + y * 11); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } q.computeVertexNormals(); B.add(K, q.translate(x, 2.05, z + 0.28)); for (const [a, b, y, h] of [[0.075, 0.1, 0.42, 0.48], [0.105, 0.07, 0.75, 0.12], [0.06, 0.1, 0.98, 0.14], [0.1, 0.065, 3.12, 0.16]]) B.add(K, new CylinderGeometry(a, b, h, 14).translate(x, y, z + 0.28)); }
  B.add(K, box(-1.8, 1.8, 5.0, 5.12, z, z + 0.42));
  // tympanum, architrave
  B.add(M.doorTile, face(arch({ ...o, y0: 3.08 }), [], { u0: -1.08, v0: 3.0, su: 2.16, sv: 1.0 }).translate(0, 0, z + 0.06)); B.add(M.enamel, box(-1.08, 1.08, 2.95, 3.09, z + 0.02, z + 0.12)); for (const s of [-1, 1]) B.add(M.gold, box(s > 0 ? 1.0 : -1.08, s > 0 ? 1.08 : -1.0, 0.18, 3.0, z + 0.02, z + 0.12));
  // the leaves stand open inward (bl11), folded back beside the passage; the woven curtain hangs behind them (kilim.js)
  for (const s of [-1, 1]) { const g = face([[0, 0.05], [0.99, 0.05], [0.99, 2.92], [0, 2.92]], [], { v0: 0.05, su: 0.99, sv: 2.87 }); for (const f of [0, 1]) { const q = g.clone(); if (f) q.rotateY(Math.PI).translate(0.99, 0, -0.05); B.add(M.doorLeaf, q.rotateY(s * (Math.PI / 2 - 0.0)).translate(s * 1.06 + (s > 0 ? -0.05 : 0.05) * (f ? 0 : 1), 0, z + 0.02)); } B.add(M.gold, box(s * 1.035 - 0.03, s * 1.035 + 0.03, 0.05, 2.95, z - 0.98, z - 0.95)); }
}
export function build(ctx) {
  const { M, U } = shared(ctx), F = FRONT, I = F.iwan, G = new Group(); G.name = 'front';
  const H = half(M), B = new Bag('front');
  for (const [m, L] of H.m) for (const g of L) { B.add(m, mirrorX(g).translate(0, 0, F.z)); B.add(m, g.translate(0, 0, F.z)); }
  // the three inscription panels
  const [y0, y1] = F.band, bm = F.bandMid, panel = (a, b, row, z = F.z + 0.03) => { const [v0, v1] = BANDS[row]; B.add(M.band, face([[a, y0], [b, y0], [b, y1], [a, y1]], [], { u0: a, su: b - a, v0: y0 - v0 / (v1 - v0) * (y1 - y0), sv: (y1 - y0) / (v1 - v0) }).translate(0, 0, z)); };
  panel(-bm, bm, 'nur'); panel(-12.85, -bm - 0.2, 'fil'); panel(bm + 0.2, 12.85, 'fajr');
  for (const x of [-bm - 0.2, bm, -13.0, 12.85]) B.add(M.mold, box(x, x + 0.2, y0 - 0.04, y1 + 0.04, F.z, F.z + 0.09));
  { const E = new Bag(); eave(E, M, -13.4, 13.4, 11.9, 0.85); for (const [m, L] of E.m) for (const g of L) B.add(m, g.translate(0, 0, F.z)); }
  medallions(B, M.names, F.z + 0.012); pierSigns(B, M, F.z + 0.012);
  // the iwan: vault, hood, back wall with the pierced window, doorway
  const D = F.z - I.back, niche = nicheGeometry({ w: I.hw * 2, spring: I.spring, apex: I.apex, y0: I.spring - 0.3, d: D - 0.9, n: 14 }); B.add(M.hood, niche.translate(0, 0.3, F.z - 0.9));
  { const q = arch({ x: 0, w: I.hw * 2, y0: I.spring, spring: I.spring + 0.001, apex: I.apex }, 16); B.add(M.brick, reveal(q, F.z, F.z - 0.18, false)); B.add(M.underArch, reveal(q, F.z - 0.18, F.z - F.wall, false)); }
  // the back wall is flat and goes up to its own pointed arch, a rib of brick with a strip of stars inside it standing before it; over the marble a broad low window in pierced tile (mh-04, bl09)
  const back = I.back + 0.02, win = { x: 0, w: 2.1, y0: 5.15, spring: 6.25, apex: 7.35 }, A2 = { x: 0, w: I.hw * 2 - 0.62, y0: 0, spring: I.spring - 0.15, apex: I.apex - 0.5 }, zr = back + 0.42, big = arch({ x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex }, 16);
  B.add(M.iwan, face([[-I.hw, 0], [-1.08, 0], [-1.08, 3.05], [1.08, 3.05], [1.08, 0], [I.hw, 0], ...big.slice(1, -1).reverse()], [arch(win)]).translate(0, 0, back)); B.add(M.lattice, face(arch(win), [], { su: 0.9, sv: 0.9 }).translate(0, 0, back - 0.12)); B.add(M.mold, edgeAt(win, back)); B.add(M.brick, reveal(arch(win), back, back - 0.14));
  { B.add(M.iwan, face(big, [arch({ ...A2, y0: 0.001 }, 16)]).translate(0, 0, zr)); B.add(M.pBrick, moulding(arch({ ...A2, y0: F.tile0 }, 16), 0.13, 0.1).translate(0, 0, zr)); { const A3 = { ...A2, w: A2.w - 0.36, apex: A2.apex - 0.24 }, zm = (zr + back) / 2; B.add(M.iwan, reveal(arch(A2, 16), zr, zm, false)); B.add(M.iwan, face(arch(A2, 16), [arch({ ...A3, y0: 0.002 }, 16)]).translate(0, 0, zm)); B.add(M.pBrick, moulding(arch({ ...A3, y0: F.tile0 }, 16), 0.12, 0.07).translate(0, 0, zm)); B.add(M.iwan, reveal(arch(A3, 16), zm, back, false)); } for (const s of [-1, 1]) B.add(M.pStone, box(s > 0 ? A2.w / 2 - 0.02 : -I.hw, s > 0 ? I.hw : -A2.w / 2 + 0.02, 0, F.tile0, back, zr + 0.04));
    // the vault, from the front arch back to that rib: rows of shallow green cells
    const y0 = I.spring, surf = (u, v) => { const k = u * 2 - 1; return [k * (I.hw - 0.02), y0 + (I.apex - 0.03 - y0) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 1.9)), 0.8), F.z - F.wall + (zr - F.z + F.wall) * v]; }; B.add(M.hood, cells(surf, 13, 11, 0.2, [0, 6.5, (F.z + back) / 2])); }
  // strips of star tile and small framed texts beside the doors, a marble dado (ts03; the texts are not read: plain sheets)
  for (const s of [-1, 1]) { B.add(M.stripStar, box(s * 2.02 - 0.2, s * 2.02 + 0.2, 1.62, 5.2, back, back + 0.03)); B.add(M.mold, box(s * 2.02 - 0.27, s * 2.02 - 0.2, 1.62, 5.27, back, back + 0.06)); B.add(M.wood, box(s * 2.02 - 0.17, s * 2.02 + 0.17, 1.75, 2.35, back + 0.03, back + 0.07)); B.add(M.white, box(s * 2.02 - 0.12, s * 2.02 + 0.12, 1.81, 2.29, back + 0.07, back + 0.075)); }
  // the stepped frame of brick round the marble (mh-04)
  { const f = [[-1.66, 1.62], [-1.66, 5.22], [1.66, 5.22], [1.66, 1.62]]; B.add(M.mold, moulding(f, 0.12, 0.1).translate(0, 0, back)); B.add(M.stripStar, moulding(f.map(([x, y]) => [x * 1.075, y > 2 ? y + 0.125 : y]), 0.1, 0.02).translate(0, 0, back)); }
  doorway(B, M, back);
  iwanChandelier(B, M, 0, 4.35, F.z - 1.15, 9.7);
  // the gates of the iwan and the inner bays; the outer bays stand open, as in c2017-1
  gate(B, M, -I.hw, I.hw, 1.75, F.z - 0.45, 3); for (const s of [-1, 1]) gate(B, M, s * F.bays[0] - 1.3, s * F.bays[0] + 1.3, 1.6, F.z - 0.45, 2);
  // lines of small lamps along the arches and the pilasters, lit by night (bl15)
  const led = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b); if (l < 0.01) continue; const nx = -(d - b) / l * 0.018, ny = (c - a) / l * 0.018; B.add(M.led, quads([[[a - nx, b - ny, z], [c - nx, d - ny, z], [c + nx, d + ny, z], [a + nx, b + ny, z], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]])); } };
  for (const x of [0, ...F.bays, ...F.bays.map((v) => -v)]) { const o = x ? { x, w: F.bw + 0.2 } : { x, w: I.hw * 2 + 0.2 }; if (x) { led(arch({ ...o, ...F.up, apex: F.up.apex + 0.1 }), F.z + 0.08); led(arch({ ...o, ...F.low, y0: 1.7, apex: F.low.apex + 0.1 }), F.z + 0.08); } else led(arch({ ...o, y0: 1.7, spring: I.spring, apex: I.apex + 0.1 }), F.z + 0.08); }
  led([[-13.0, 1.7], [-13.0, 11.6], [13.0, 11.6], [13.0, 1.7]], F.z + 0.1);
  // the floor of the porch and the iwan
  const floor = new Bag('front-floor'); floor.add(M.paving, box(-PORTICO.x1, PORTICO.x1, -0.06, PORTICO.y + 0.003, PORTICO.z0 - 0.4, F.z + 0.015)); floor.add(M.paving, box(-I.hw, I.hw, -0.06, PORTICO.y, I.back - 0.1, PORTICO.z0));
  const fl = floor.group(false); G.add(B.group((m) => ![M.led, M.globe, M.strands, M.band, M.names].includes(m)), fl); G.userData.floors = [fl]; void U;
  { const W = new Bag('gallery-floor'), ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up })); for (const s of [-1, 1]) galleryFloor(W, M.plinth, ups, F.wall, s, F.z, STAIR.z1); const g = W.group(false); G.add(g); G.userData.upper = [g]; }
  G.userData.applyColors = () => shared(ctx).setLamps(U.uLamp.value);
  return G;
}
