// The great prayer halls behind the shrine (50 x 80 m, built from 1999 on; photos c2017-4, bl18, nd17, satellite):
// yellow brick with glazed lozenge chains, two rows of small arched windows, the short south faces beside the shrine,
// the long walls (long-wall.js) with three broad buttresses whose tall tiled niches rise over the eave, the flat roofs, the tall slab at
// the north-east corner. The north face is not on any photo found: plain bays (grade D). Inside: south-hall.js.
import { shaped } from './shapes.js';
import { CylinderGeometry, Group } from 'three';
import { HALL, ROOF, SIDE, FRONT, HALL_RIM } from './plan.js';
import { field } from './yard-kit.js';
import { SHAFTS } from './precinct-plan.js';
import { shared } from './context.js';
import { Bag, box, face, mirrorX, quads } from './kit.js';
import { eave, hline } from './facade.js';
import { BAY, WING } from './sheet-brick.js';
import { STAIR } from './rooms-plan.js';
import { longWall } from './long-wall.js';
import { portalWords } from './hall-portal.js';
import { buyut, kafirun } from './long-west-band.js';
import { westPanels, westWords, wingFace } from './hall-wing.js';
import { wingBand } from './side-band.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall', name: { fa: 'شبستان‌های پشت حرم (بیرون)', en: 'The great halls behind (outside)' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 54, d: 81.5, h: 26.3 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-halls', 'places/alaeddin-hossein-shrine/NOTES.md#halls'],
  budget: { tris: 140000 },
};
function wing(M, west = false) {   // a short south face: x from the inner corner outward
  const B = new Bag(), { W } = WING; wingFace(B, M, west);
  for (const [x, y] of west ? [[0.78, 1.75], [1.86, 1.75]] : [[0.78, 1.8], [1.82, 1.8], [2.86, 1.8], [3.95, 1.95]]) {   // (the west side has two: dh-west-day)   // four air coolers side by side on thin stands, white louvred faces in blue frames (c2017-4)
    const h = 1.15, a = x - 0.48, b = x + 0.48, z0 = 0.12, z1 = 0.98; B.add(M.blue, box(a, b, y, y + h, z0, z1)); B.add(M.cabin, box(a + 0.05, b - 0.05, y + 0.07, y + h - 0.08, z1, z1 + 0.012)); for (let i = 0; i < 4; i++) { const q = a + 0.085 + i * 0.205; B.add(M.louvreGrey, box(q, q + 0.165, y + 0.2, y + h - 0.12, z1 + 0.012, z1 + 0.014)); for (let j = 0; j < 15; j++) B.add(M.cabin, box(q, q + 0.165, y + 0.215 + j * 0.054, y + 0.24 + j * 0.054, z1 + 0.012, z1 + 0.026)); } B.add(M.blue, box(a, b, y + 0.07, y + 0.1, z1, z1 + 0.02));
    for (const [e, s] of [[a, -1], [b, 1]]) B.add(M.cabin, box(s < 0 ? e - 0.012 : e, s < 0 ? e : e + 0.012, y + 0.07, y + h - 0.08, z0 + 0.06, z1 - 0.06)); for (const s of [-0.42, 0.42]) for (const z of [z0 + 0.05, z1 - 0.05]) B.add(M.iron, box(x + s - 0.016, x + s + 0.016, 0, y, z - 0.016, z + 0.016)); B.add(M.iron, box(a, b, 0.55, 0.58, z1 - 0.065, z1 - 0.035)); }
  eave(B, M, -0.6, W, 12.1, 0.85, 0.6, 0.5, false, true); return B;
}
export { longWindows } from './long-wall.js';
// all but the words: numbers alone (shapes.js)
export function shape(M) {
  const H = HALL, B = new Bag('hall'), W = wing(M), Ww = wing(M, true), k = (H.xe - SIDE.x) / WING.W, kw = (-H.xw - SIDE.x) / WING.W;
  for (const [m, L] of Ww.m) for (const g of L) B.add(m, mirrorX(g).scale(kw, 1, 1).translate(-SIDE.x, 0, H.z0)); for (const [m, L] of W.m) for (const g of L) B.add(m, g.scale(k, 1, 1).translate(SIDE.x, 0, H.z0));
  // the words of its band, on the east only (side-band.js); a rounded edge of brick ribs at the outer corner, a moulding round the two blind niches
  B.add(M.wingBand, face([[SIDE.x + 0.12, 10.98], [H.xe - 0.1, 10.98], [H.xe - 0.1, 11.64], [SIDE.x + 0.12, 11.64]], [], { u0: SIDE.x + 0.12, su: H.xe - SIDE.x - 0.22, v0: 10.98, sv: 0.66 }).translate(0, 0, H.z0 + 0.014));
  for (const [s, x] of [[1, H.xe], [-1, H.xw]]) { for (const e of [0.02, 0.17]) B.add(M.brick, new CylinderGeometry(0.085, 0.085, 9.1, 10).translate(x - s * e, 6.15, H.z0 + (e > 0.1 ? 0.0 : -0.06))); }
  const LW = new Bag('hall-long'); for (const [m, L] of longWall(M, H.z0, H.zw, true).m) for (const g of L) LW.add(m, mirrorX(g).rotateY(-Math.PI / 2).translate(H.xw, 0, H.z0)); for (const [m, L] of longWall(M, H.z0, H.ze).m) for (const g of L) LW.add(m, g.rotateY(Math.PI / 2).translate(H.xe, 0, H.z0));
  // the north face and the cut corner beside it: plain bays, a foot of stone, the eave (its windows, if any, are on no photo)
  for (const [[ax, az], [bx, bz], n] of [[HALL_RIM[1], HALL_RIM[2], 2], [HALL_RIM[2], HALL_RIM[3], 8]]) { const L = Math.hypot(bx - ax, bz - az), bw = L / n, t = Math.atan2(-(bz - az), bx - ax), S = new Bag(); for (let i = 0; i < n; i++) S.add(M.bay, face([[0, 0], [bw, 0], [bw, BAY.H], [0, BAY.H]], [], { su: bw, sv: BAY.H }).translate(i * bw, 0, 0)); S.add(M.plinth, box(0, L, 0, 1.6, 0, 0.09)); hline(S, M, 0, L, 10.74, 10.86, 0.09); hline(S, M, 0, L, 11.78, 11.92, 0.09); eave(S, M, 0, L, 12.1, 0.85, 0.6, 0.5); for (const [m, G] of S.m) for (const g of G) B.add(m, g.rotateY(t).translate(ax, 0, az)); }
  // roofs: over the shrine, over the halls (a second, paler sheet on the newer part), low parapets, the slab
  // (the roof over the shrine has the hatch of the east stair, stairs.js, with a low curb round it)
  const O = new Bag('roof'), hx = [STAIR.a, STAIR.x1], hz = [STAIR.z0, STAIR.zm[0]], zf = FRONT.z - 1.6;   // the tin eave covers the rest (front.js)
  for (const [a, b, c, d] of [[-SIDE.x, hx[0], H.z0 - 1, zf], [hx[1], SIDE.x, H.z0 - 1, zf], [hx[0], hx[1], H.z0 - 1, hz[0]], [hx[0], hx[1], hz[1], zf]]) O.add(M.roof, box(a, b, ROOF - 0.2, ROOF, c, d)); for (const [a, b, c, d] of [[hx[0], hx[1], hz[0] - 0.12, hz[0]], [hx[0], hx[1], hz[1], hz[1] + 0.12], [hx[1], hx[1] + 0.12, hz[0] - 0.12, hz[1] + 0.12]]) B.add(M.concrete, box(a, b, ROOF, ROOF + 0.55, c, d));
  O.add(M.roofPale, box(H.xw, H.xe, 12.0, 12.35, H.ze, H.z0)); O.add(M.roofPale, field([[H.xw, H.ze], [H.xe, H.ze], [H.cut, H.zn], [H.xw, H.zw]], 12.35)); O.add(M.roofPale, box(H.xw + 2.5, H.xe - 4, 12.35, 12.6, -81.4, -33));
  // two unfinished shafts of bare brick at the north corners, eight-sided, narrowing upward, broken off at a slant (bl18, v-f808m1q-161, v-r66wz0z-32.6)
  for (const [x, z] of SHAFTS) { const h = 26.3, L = []; for (let i = 0; i < 8; i++) { const P = (k, y) => { const a = (k + 0.5) * Math.PI / 4, r = 1.36 - 0.26 * y / h; return [x + Math.sin(a) * r, y + (y > 1 ? Math.sin(a) * 0.28 : 0), z + Math.cos(a) * r]; }, a = (i + 1) * Math.PI / 4; L.push([P(i, 0), P(i + 1, 0), P(i + 1, h), P(i, h), [Math.sin(a), 0, Math.cos(a)], [[i, 0], [i + 1, 0], [i + 1, h], [i, h]]]); } const top = Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * Math.PI / 4; return [x + Math.sin(a) * 1.1, h + Math.sin(a) * 0.28 - 0.02, z + Math.cos(a) * 1.1]; }); for (let i = 1; i < 7; i++) L.push([top[0], top[i], top[i + 1], top[0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]); B.add(M.oldBrick, quads(L)); }
  const rf = O.group((m) => m !== M.render); return [B.group((m) => m !== M.render), LW.halves((m) => m !== M.render), rf];
}
export function build(ctx) {
  const H = HALL, kw = (-H.xw - SIDE.x) / WING.W, G = new Group(), [b, lw, rf] = shaped('hall', shape, shared(ctx).M); G.name = 'hall'; G.add(b, lw, rf);   // the long walls apart: from the square they are not seen, so not drawn
  { const m = westWords(ctx, kw); m.position.x -= SIDE.x; m.position.z += H.z0; const q = westPanels(ctx, kw); q.position.set(-SIDE.x, 0, H.z0); G.add(m, q); } G.userData.roof = [rf];
  for (const s of [1, -1]) { const p = portalWords(ctx, s * (H.z0 - H.butt[1]), s > 0); p.rotation.y = s * Math.PI / 2; p.position.set(s > 0 ? H.xe : H.xw, 0, H.z0); G.add(p); if (s < 0) p.add(kafirun(ctx), buyut(ctx)); }   // the words of the tall entrances, never mirrored
  G.add(wingBand(ctx));
  return G;
}
