// The great prayer halls behind the shrine (50 x 80 m, built from 1999 on; photos c2017-4, bl18, nd17, satellite):
// yellow brick with glazed lozenge chains, two rows of small arched windows, the short south faces beside the shrine,
// the long walls with three broad buttresses whose tall tiled niches rise over the eave, the flat roofs, the tall slab at
// the north-east corner. The north face is not on any photo found: plain bays (grade D). Inside: south-hall.js.
import { CylinderGeometry, Group } from 'three';
import { HALL, ROOF, SIDE, FRONT, HALL_RIM } from './plan.js';
import { field } from './yard-kit.js';
import { SHAFTS } from './precinct-plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { edge, eave, hline, line } from './facade.js';
import { BAY, WING } from './sheet-brick.js';
import { STAIR } from './rooms-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall', name: { fa: 'شبستان‌های پشت حرم (بیرون)', en: 'The great halls behind (outside)' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 54, d: 81.5, h: 26.3 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-halls', 'places/alaeddin-hossein-shrine/NOTES.md#halls'],
  budget: { tris: 140000 },
};
const T = 0.35, RD = 0.42;
function windows(B, M, wins, hi = [6.45, 7.85, 8.45], lo = [1.8, 3.3, 4.0]) {
  const L = []; for (const [x, w] of wins) for (const [y0, sp, ap] of [hi, lo]) { const s = w / 1.5, o = { x, w, y0: w < 1 ? y0 + 0.35 : y0, spring: w < 1 ? ap - 0.45 : ap - 0.55 * s, apex: ap, pow: 2.2 }; L.push(o); void sp;
    B.add(M.brick, reveal(arch(o), 0, -T)); B.add(M.dark, face(arch(o)).translate(0, 0, -T + 0.02)); edge(B, M, o);
    B.add(M.wood, box(x - w / 2, x + w / 2, o.spring - 0.03, o.spring + 0.03, -T, -T + 0.07)); for (let k = 1; k < Math.round(w / 0.32); k++) { const q = x - w / 2 + w * k / Math.round(w / 0.32); B.add(M.wood, box(q - 0.018, q + 0.018, o.y0, o.apex - 0.06 - Math.pow(Math.abs(q - x) / (w / 2), 1.6) * (o.apex - o.spring), -T, -T + 0.05)); } }
  return L;
}
function wing(M, west = false) {   // a short south face: x from the inner corner outward
  const B = new Bag(), { W, H, wins } = WING, L = windows(B, M, wins); B.add(M.wing, face([[0, 0], [W, 0], [W, H], [0, H]], L.map((o) => arch(o)), { su: W, sv: H }));
  B.add(M.plinth, box(0, W, 0, 1.6, 0, 0.09)); for (const x of [3.0, 4.05, 7.95, 9.0, 10.22, 11.2]) line(B, M, x, x + 0.1, 1.6, 10.8); hline(B, M, 0, W, 10.74, 10.86, 0.09); hline(B, M, 0, W, 11.78, 11.92, 0.09);
  for (const [x, y] of west ? [[0.78, 1.75], [1.86, 1.75]] : [[0.78, 1.8], [1.82, 1.8], [2.86, 1.8], [3.95, 1.95]]) {   // (the west side has two: dh-west-day)   // four air coolers side by side on thin stands, white louvred faces in blue frames (c2017-4)
    const h = 1.15, a = x - 0.48, b = x + 0.48, z0 = 0.12, z1 = 0.98; B.add(M.blue, box(a, b, y, y + h, z0, z1)); B.add(M.cabin, box(a + 0.05, b - 0.05, y + 0.07, y + h - 0.08, z1, z1 + 0.012)); for (let i = 0; i < 4; i++) B.add(M.louvreGrey, box(a + 0.085 + i * 0.205, a + 0.085 + i * 0.205 + 0.165, y + 0.2, y + h - 0.12, z1 + 0.012, z1 + 0.016));
    for (const [e, s] of [[a, -1], [b, 1]]) B.add(M.cabin, box(s < 0 ? e - 0.012 : e, s < 0 ? e : e + 0.012, y + 0.07, y + h - 0.08, z0 + 0.06, z1 - 0.06)); for (const s of [-0.42, 0.42]) for (const z of [z0 + 0.05, z1 - 0.05]) B.add(M.iron, box(x + s - 0.016, x + s + 0.016, 0, y, z - 0.016, z + 0.016)); B.add(M.iron, box(a, b, 0.55, 0.58, z1 - 0.065, z1 - 0.035)); }
  eave(B, M, -0.6, W, 12.1, 0.85, 0.6, 0.5, false, true); return B;
}
// where the long walls have windows: world z of the middle, width, sill, springing, tip (z1: where the wall ends, ze for the east one); rooms.js sets them inside
export function longWindows(z1 = HALL.zw) {
  const z0 = HALL.z0, W = z0 - z1, spans = [], O = []; let a = 0; for (const b of HALL.butt) { spans.push([a, z0 - b - HALL.buttW / 2]); a = z0 - b + HALL.buttW / 2; } spans.push([a, W]);
  for (const [p, q] of spans) { const n = Math.max(1, Math.round((q - p) / BAY.W)), bw = (q - p) / n; for (let i = 0; i < n; i++) for (const [x, w0] of BAY.wins) for (const [y0, , ap] of [[6.45, 7.85, 8.45], [1.8, 3.3, 4.0]]) { const w = w0 * bw / BAY.W; O.push({ z: z0 - (p + i * bw + x * bw / BAY.W), w, y0: w < 1 ? y0 + 0.35 : y0, spring: w < 1 ? ap - 0.45 : ap - 0.55 * w / 1.5, apex: ap }); } }
  return O;
}
function buttress(M) {   // 3 m wide, 1.5 m proud, a tall niche of blue tile in two storeys (bl18, right)
  const B = new Bag(), w = HALL.buttW / 2, d = HALL.buttD, h = HALL.h2 - 0.5, up = { x: 0, w: 1.7, y0: 6.6, spring: 9.6, apex: 11.2 }, lo = { x: 0, w: 1.7, y0: 1.7, spring: 4.4, apex: 5.7 };
  B.add(M.brick, face([[-w, 0], [w, 0], [w, h], [-w, h]], [arch(up), arch(lo)]).translate(0, 0, d)); for (const o of [up, lo]) { const q = new Bag(); edge(q, M, o); for (const [m, L] of q.m) for (const g of L) B.add(m, g.translate(0, 0, d)); B.add(M.brick, reveal(arch(o), d, d - 0.5)); B.add(M.deep, face(arch(o)).translate(0, 0, d - 0.48)); }
  for (const s of [-1, 1]) { const x = s * w; B.add(M.brick, quads([[[x, 0, 0], [x, 0, d], [x, h, d], [x, h, 0], [s, 0, 0], [[0, 0], [d, 0], [d, h], [0, h]]]])); B.add(M.girih, box(s > 0 ? x : x - 0.03, s > 0 ? x + 0.03 : x, 1.7, 11.6, d * 0.25, d * 0.75)); }
  B.add(M.qadrPlain, face([[-w, 11.7], [w, 11.7], [w, 12.6], [-w, 12.6]], [], { u0: 0, su: 9.7, v0: 11.7, sv: 0.9 }).translate(0, 0, d + 0.02)); B.add(M.plinth, box(-w - 0.08, w + 0.08, 0, 1.6, 0, d + 0.09)); eave(B, M, -w, w, h, d + 0.6, 2.0, 0.6); return B;
}
function long(M, z0, z1) {   // a long wall, local x = z0 - z
  const B = new Bag(), W = z0 - z1, { H } = BAY, spans = []; let a = 0; for (const b of HALL.butt) { spans.push([a, z0 - b - HALL.buttW / 2]); a = z0 - b + HALL.buttW / 2; } spans.push([a, W]);
  for (const [p, q] of spans) { const n = Math.max(1, Math.round((q - p) / BAY.W)), bw = (q - p) / n; for (let i = 0; i < n; i++) { const S = new Bag(), L = windows(S, M, BAY.wins.map(([x, w]) => [x * bw / BAY.W, w * bw / BAY.W])); const cx = 2.45 * bw / BAY.W, rw = 3.1 * bw / BAY.W, big = [{ x: cx, w: rw, y0: 6.25, spring: 8.75, apex: 10.35 }, { x: cx, w: rw, y0: 1.62, spring: 4.0, apex: 5.55 }];
      // each storey of a bay is a deep pointed recess with the windows at its back (bl18)
      for (const L2 of S.m.values()) for (const g of L2) g.translate(0, 0, -RD); for (const o of big) S.add(M.brick, face(arch(o), L.filter((q) => (q.y0 > 5) === (o.y0 > 5)).map((q) => arch(q))).translate(0, 0, -RD)); S.add(M.bay, face([[0, 0], [bw, 0], [bw, H], [0, H]], big.map((o) => arch(o)), { su: bw, sv: H })); for (const o of big) { S.add(M.brick, reveal(arch(o), 0, -RD)); edge(S, M, o); } for (const x of [0.78, 4.1]) line(S, M, x * bw / BAY.W, x * bw / BAY.W + 0.1, 1.6, 10.8); for (const [m, G] of S.m) for (const g of G) B.add(m, g.translate(p + i * bw, 0, 0)); }
    B.add(M.plinth, box(p, q, 0, 1.6, 0, 0.09)); hline(B, M, p, q, 10.74, 10.86, 0.09); hline(B, M, p, q, 11.78, 11.92, 0.09); eave(B, M, p, q, 12.1, 0.85, 0.6, 0.5, p === 0, q === W); }
  const bt = HALL.butt.map((b) => z0 - b); for (const x of bt) for (const [m, L] of buttress(M).m) for (const g of L) B.add(m, g.translate(x, 0, 0)); return B;
}
export function build(ctx) {
  const { M } = shared(ctx), H = HALL, B = new Bag('hall'), W = wing(M), Ww = wing(M, true), k = (H.xe - SIDE.x) / WING.W, kw = (-H.xw - SIDE.x) / WING.W;
  for (const [m, L] of Ww.m) for (const g of L) B.add(m, mirrorX(g).scale(kw, 1, 1).translate(-SIDE.x, 0, H.z0)); for (const [m, L] of W.m) for (const g of L) B.add(m, g.scale(k, 1, 1).translate(SIDE.x, 0, H.z0));
  // the words of its band, on the east only (side-band.js); a rounded edge of brick ribs at the outer corner, a moulding round the two blind niches
  B.add(M.wingBand, face([[SIDE.x + 0.12, 10.98], [H.xe - 0.1, 10.98], [H.xe - 0.1, 11.64], [SIDE.x + 0.12, 11.64]], [], { u0: SIDE.x + 0.12, su: H.xe - SIDE.x - 0.22, v0: 10.98, sv: 0.66 }).translate(0, 0, H.z0 + 0.014));
  for (const [s, x] of [[1, H.xe], [-1, H.xw]]) { for (const e of [0.02, 0.17]) B.add(M.brick, new CylinderGeometry(0.085, 0.085, 9.1, 10).translate(x - s * e, 6.15, H.z0 + (e > 0.1 ? 0.0 : -0.06))); for (const [y0, sp, ap] of [[6.55, 9.64, 10.12], [1.8, 4.94, 5.42]]) { const c = SIDE.x * s + s * 9.65 * (s > 0 ? k : kw); B.add(M.mold, moulding(arch({ x: c, w: 0.94, y0, spring: sp, apex: ap, pow: 2.2 }), 0.075, 0.07).translate(0, 0, H.z0)); } }
  const LW = new Bag('hall-long'); for (const [m, L] of long(M, H.z0, H.zw).m) for (const g of L) LW.add(m, mirrorX(g).rotateY(-Math.PI / 2).translate(H.xw, 0, H.z0)); for (const [m, L] of long(M, H.z0, H.ze).m) for (const g of L) LW.add(m, g.rotateY(Math.PI / 2).translate(H.xe, 0, H.z0));
  // the north face and the cut corner beside it: plain bays, a foot of stone, the eave (its windows, if any, are on no photo)
  for (const [[ax, az], [bx, bz], n] of [[HALL_RIM[1], HALL_RIM[2], 2], [HALL_RIM[2], HALL_RIM[3], 8]]) { const L = Math.hypot(bx - ax, bz - az), bw = L / n, t = Math.atan2(-(bz - az), bx - ax), S = new Bag(); for (let i = 0; i < n; i++) S.add(M.bay, face([[0, 0], [bw, 0], [bw, BAY.H], [0, BAY.H]], [], { su: bw, sv: BAY.H }).translate(i * bw, 0, 0)); S.add(M.plinth, box(0, L, 0, 1.6, 0, 0.09)); hline(S, M, 0, L, 10.74, 10.86, 0.09); hline(S, M, 0, L, 11.78, 11.92, 0.09); eave(S, M, 0, L, 12.1, 0.85, 0.6, 0.5); for (const [m, G] of S.m) for (const g of G) B.add(m, g.rotateY(t).translate(ax, 0, az)); }
  // roofs: over the shrine, over the halls (a second, paler sheet on the newer part), low parapets, the slab
  // (the roof over the shrine has the hatch of the east stair, stairs.js, with a low curb round it)
  const O = new Bag('roof'), hx = [STAIR.a, STAIR.x1], hz = [STAIR.z0, STAIR.zm[0]], zf = FRONT.z - 0.3; for (const [a, b, c, d] of [[-SIDE.x, hx[0], H.z0 - 1, zf], [hx[1], SIDE.x, H.z0 - 1, zf], [hx[0], hx[1], H.z0 - 1, hz[0]], [hx[0], hx[1], hz[1], zf]]) O.add(M.roof, box(a, b, ROOF - 0.2, ROOF, c, d)); for (const [a, b, c, d] of [[hx[0], hx[1], hz[0] - 0.12, hz[0]], [hx[0], hx[1], hz[1], hz[1] + 0.12], [hx[1], hx[1] + 0.12, hz[0] - 0.12, hz[1] + 0.12]]) B.add(M.concrete, box(a, b, ROOF, ROOF + 0.55, c, d));
  O.add(M.roof, box(H.xw, H.xe, 12.0, 12.35, H.ze, H.z0)); O.add(M.roof, field([[H.xw, H.ze], [H.xe, H.ze], [H.cut, H.zn], [H.xw, H.zw]], 12.35)); O.add(M.screed, box(H.xw + 2.5, H.xe - 4, 12.35, 12.6, -81.4, -33));
  // two unfinished shafts of bare brick at the north corners, eight-sided, narrowing upward, broken off at a slant (bl18, v-f808m1q-161, v-r66wz0z-32.6)
  for (const [x, z] of SHAFTS) { const h = 26.3, L = []; for (let i = 0; i < 8; i++) { const P = (k, y) => { const a = (k + 0.5) * Math.PI / 4, r = 1.36 - 0.26 * y / h; return [x + Math.sin(a) * r, y + (y > 1 ? Math.sin(a) * 0.28 : 0), z + Math.cos(a) * r]; }, a = (i + 1) * Math.PI / 4; L.push([P(i, 0), P(i + 1, 0), P(i + 1, h), P(i, h), [Math.sin(a), 0, Math.cos(a)], [[i, 0], [i + 1, 0], [i + 1, h], [i, h]]]); } const top = Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4; return [x + Math.sin(a) * 1.1, h + Math.sin(a) * 0.28 - 0.02, z + Math.cos(a) * 1.1]; }); for (let i = 1; i < 7; i++) L.push([top[0], top[i], top[i + 1], top[0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]); B.add(M.oldBrick, quads(L)); }
  const G = new Group(); G.name = 'hall'; const rf = O.group((m) => m !== M.render); G.add(B.group((m) => m !== M.render), LW.group((m) => m !== M.render), rf);   // the long walls apart: from the square they are not seen, so not drawn
  G.userData.roof = [rf]; return G;
}
