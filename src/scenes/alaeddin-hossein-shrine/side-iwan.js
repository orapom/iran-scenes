// The iwan in the middle of each side face, from inside (photos c2017-4, bl18; sizes PLAN.md#the-side-faces): a banded jamb, the ribbed dark
// vault, the tiled back wall with its pierced window over the gilt door (iwan-wall.js, iwan-gold-door.js; each iwan its own), a green panel with an oval sun high on each side wall (iwan-vault.js), and
// below it the wide arches by which the tiled portico runs through. Local frame as in sides.js: x along the wall, the face at z = 0.
import { shaped } from './shapes.js';
import { BACK, FRONT, KINDS, LEDGE, PEAK, SPRING, place, underOf, vault, wallHigh } from './iwan-net.js';
import { niche } from './iwan-niche.js';
import { shield } from './iwan-shield.js';
import { CylinderGeometry } from 'three';
import { shared } from './context.js';
import { sideChandelier } from './chandelier.js';
import { barLeaf, gate, sideGallery } from './facade.js';
import { Bag, arch, box, face, mirrorX, moulding } from './kit.js';
import { JAMB, feet, jamb, words } from './iwan-jamb.js';
import { SIDE } from './plan.js';
import { WORDS, WORDSW } from './tile-fields-inside.js';
import { DOOR, goldDoor } from './iwan-gold-door.js';
import { EAST, WALL, WEST } from './iwan-wall.js';
import { inside } from './inside.js';
import { ikhlas, prayer } from './iwan-roundels.js';
import { basmala } from './iwan-basmala.js';
import { permissionFrame } from './permission-sheet.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-iwan', name: { fa: 'ایوان‌های کناری و غرفه‌هایشان', en: 'The side iwans and their galleries' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 27.8, d: 15.2, h: 10.2 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-side-faces', 'reference photos c2017-4, bl18 (SOURCES.md)'],
  budget: { tris: 50000 },
};
export function sideIwan(B, M, I, T = JAMB.deep) {
  const S = SIDE, d = S.iwan.d, y5 = LEDGE, hw = I.w / 2, back = -d; B.add(M.jamb, jamb(I, T).g); for (const g of feet(I, S.tile0)) B.add(M.jambFoot, g); for (const s of [-1, 1]) B.add(M.plinth, box(I.x + s * (hw - 0.012) - 0.012, I.x + s * (hw - 0.012) + 0.012, 0, S.tile0, -T - 0.02, 0.09));
  // both side walls open below in wide arches, set in a dull yellow field (bl18): the tiled portico runs through the iwan (porticos.js)
  for (const s of [-1, 1]) { const sd = { x: s < 0 ? d - 1.7 : 1.7, w: 2.7, y0: 0, spring: 2.95, apex: 4.12 }; for (const [mt, q] of [[M.iwanYellow, face([[s < 0 ? T : 0, 0], [s < 0 ? d : d - T, 0], [s < 0 ? d : d - T, y5], [s < 0 ? T : 0, y5]], [arch({ ...sd, y0: 0.001 })])], [M.stripe, moulding(arch({ ...sd, y0: 1.62 }), 0.11, 0.06)], [M.plinth, box(sd.x - 1.45, sd.x - 1.35, 0, 1.62, 0, 0.04)], [M.plinth, box(sd.x + 1.35, sd.x + 1.45, 0, 1.62, 0, 0.04)], [M.plinth, s < 0 ? box(d - 0.36, d, 0, 1.62, 0, 0.03) : box(0, 0.36, 0, 1.62, 0, 0.03)], [M.stripe, box(s < 0 ? T : 0, s < 0 ? d : d - T, y5 - 0.05, y5 + 0.03, 0, 0.02)]]) { if (s < 0) { q.rotateY(Math.PI / 2).translate(I.x - hw, 0, 0); } else { q.translate(-d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + hw, 0, 0); } B.add(mt, q); }
    // a navy roundel in each upper corner over the arch (bl14, ls27; hel-52450721102: 5.15 m up)
    for (const D of [T + 0.33, d - 0.4]) { const c = s < 0 ? D : d - D, q = face([[c - 0.24, 4.91], [c - 0.24, 5.39], [c + 0.24, 5.39], [c + 0.24, 4.91]], [], { u0: c - 0.24, su: 0.48, v0: 4.91, sv: 0.48 }).translate(0, 0, 0.012); B.add(M.roundelOut, s < 0 ? q.rotateY(Math.PI / 2).translate(I.x - hw, 0, 0) : q.translate(-d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + hw, 0, 0)); } }
  sideChandelier(B, M, I.x, 3.8, place([0, 0, 0])[2], 10.68, -T - 0.12); B.add(M.paving, box(I.x - hw, I.x + hw, -0.06, 0.023, -d, 0.015));
}
// what hangs on that wall and is a drawn sheet: only the page can make it
function drawn(I, east, phone) {
  const L = [], put = (q) => L.push(q), hw = I.w / 2, z = -SIDE.iwan.d, { dado, brick } = WALL, e = (east ? EAST : WEST).e;
  for (const s of [-1, 1]) put(basmala(I.x + s * (hw - e / 2), WALL.cloud, z + 0.012, phone ? 0.6 : 1));
  // the writing in the west one's left disc (its lower half behind the frame) and in the east one's right medallion (iwan-roundels.js); what the other two bear is not known
  if (east) put(prayer(I.x + 1.31, 3.88, z + 0.012, phone ? 0.6 : 1)); else put(ikhlas(I.x - hw + e / 2, WALL.disc, z + 0.012, phone ? 0.6 : 1));
  // west: the framed permission to enter on the left strip, before the lower half of the disc (336-1). East: a brown board of its breadth on either strip, what it bears is not to be made out (c2017-4, v-jKi5c)
  if (!east) for (const q of permissionFrame(I.x - hw + e / 2, dado + brick + 0.92, z + 0.012, { frame: 'silver', w: 1.24, phone })) put(q);
  if (!east) for (const q of permissionFrame(I.x + hw - e / 2, dado + brick + 0.92, z + 0.012, { frame: 'silver', w: 1.24, phone })) if (q[0].name !== 'permission-sheet') put(q);
  return L;
}
// the back wall, its door, dado, window and what hangs on it; east: true, else the west one; `I.x` its middle in the face's own frame
function backWall(M, N, I, east) {
  const B = new Bag(), hw = I.w / 2, z = -SIDE.iwan.d, { win, dado, brick } = WALL, e = (east ? EAST : WEST).e, T = (g, d) => g.translate(0, 0, z + d), o = { x: I.x, ...win }, j = DOOR.w / 2 + 0.12;
  B.add(east ? M.iwanBackE : M.iwanBackW, T(face([[I.x - hw, 0], [I.x - hw, LEDGE], ...[...arch({ x: I.x, w: KINDS[east ? 'east' : 'west'].d * 2, y0: LEDGE, spring: SPRING, apex: PEAK }, 20)], [I.x + hw, LEDGE], [I.x + hw, 0]], [], { u0: I.x - hw, su: WALL.w, v0: 0, sv: WALL.h }), 0.004)); for (const s of [-1, 1]) { const a = I.x + s * j, b = I.x + s * hw; B.add(M.plinth, box(Math.min(a, b), Math.max(a, b), 0, dado, z, z + 0.05)); }
  // over the ledge: the net vault, the muqarnas in the corners, the shields on the side walls; turquoise posts, the ledge and the arches that frame them (hel-52450721102 solved)
  { const kind = east ? 'east' : 'west', K = KINDS[kind], at = (g) => g.translate(I.x, 0, 0), top = wallHigh(K), rim = (f, z0) => { const P = []; for (let i = 0; i <= 40; i++) { const q = z0 + (K.d - z0) * i / 40; P.push([f(q), top(q)]); } return P; }, side = (g, s) => (s < 0 ? g.rotateY(Math.PI / 2).translate(I.x - hw, 0, 0) : g.translate(-SIDE.iwan.d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + hw, 0, 0)), deep = (q) => -place([0, q, 0])[2];
    B.add(east ? M.iwanNetE : M.iwanNetW, at(vault(kind, underOf({ ...SIDE.iwan, w: I.w })))); B.add(M.iwanNiche, at(niche(kind))); B.add(M.iwanShield, at(shield(kind)));
    B.add(M.iwanPost, moulding(arch({ x: I.x, w: K.d * 2, y0: WALL.band[1] + 0.02, spring: SPRING, apex: PEAK }, 20), 0.07, 0.06).translate(0, 0, z)); for (const y of WALL.band) B.add(M.iwanPost, box(I.x - K.d, I.x + K.d, y - 0.02, y + 0.03, z, z + 0.03));
    for (const s of [-1, 1]) { B.add(M.iwanPost, box(Math.min(I.x + s * K.d, I.x + s * hw), Math.max(I.x + s * K.d, I.x + s * hw), LEDGE - 0.05, LEDGE + 0.05, z, z + 0.07)); const f = (q) => (s < 0 ? deep(q) : SIDE.iwan.d - deep(q)), p = f(K.d); B.add(M.iwanPost, side(moulding(rim(f, -FRONT), 0.07, 0.05), s)); B.add(M.iwanPost, side(box(p - 0.05, p + 0.05, LEDGE, SPRING, 0, 0.06), s)); } }
  B.add(M.shade, T(face(arch(o)), 0.012)); B.add(M.iwanLattice, T(face(arch(o), [], { u0: o.x - o.w / 2, su: o.w, v0: o.y0, sv: o.apex - o.y0 }), 0.07)); goldDoor(B, M, N, I.x, z, east);
  if (!east) {   // today (2777348, Aug 2025): a second frame like it on the right strip, its lines not legible: a blank sheet; and before the door's left leaf a brass stand with a dark tablet
    const y = dado + brick + 0.92, fx = I.x + hw - e / 2; B.add(M.framePaper, box(fx - 0.5, fx + 0.5, y - 0.74, y + 0.74, z, z + 0.03));
    const x = I.x - 0.82, zs = z + 0.62; B.add(M.brass, new CylinderGeometry(0.14, 0.16, 0.025, 20).translate(x, 0.035, zs)); B.add(M.brass, new CylinderGeometry(0.014, 0.014, 0.96, 8).translate(x, 0.52, zs)); for (const [q, w, h, m] of [[0, 0.44, 0.6, M.brass], [0.012, 0.38, 0.54, M.shade]]) B.add(m, box(-w / 2, w / 2, -h / 2, h / 2, q - 0.02, q + 0.004).rotateX(-0.32).translate(x, 1.24, zs + 0.03)); }
  else for (const s of [-1, 1]) { const x = I.x + s * (hw - e / 2); B.add(N.teakD, box(x - 0.42, x + 0.42, dado + brick + 0.04, dado + brick + 1.24, z, z + 0.045)); for (const [a, b, c, d] of [[-0.42, 0.42, 0.04, 0.1], [-0.42, 0.42, 1.18, 1.24], [-0.42, -0.36, 0.04, 1.24], [0.36, 0.42, 0.04, 1.24]]) B.add(N.boardA, box(x + a, x + b, dado + brick + c, dado + brick + d, z, z + 0.07)); }
  return B;
}
// both faces' iwans and galleries, a part of its own: nothing of it is seen from the opening view, so it is made after the first frames
const u = (z) => 11.5 - z;
export function shape(M, N) {   // numbers alone (shapes.js)
  const S = SIDE, W = new Bag(), B = new Bag('side-iwans'); sideIwan(W, M, { x: u(S.iwan.z), w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex }); for (const z of S.bays) sideGallery(W, M, { x: u(z), w: S.bw, ...S.up, rail: S.rail }, 0.9);
  // the gates: west four plain leaves of white bars, two folded together on each side, the way in open (2777348, Aug 2025); east the three scrolled leaves of c2017-4 (2017, no newer picture of that side)
  { const hw = S.iwan.hw, put = (s, f) => { const g = new Bag(); f(g, s * u(S.iwan.z)); for (const [m, L] of g.m) for (const q of L) B.add(m, q.rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); };
    put(1, (g, x) => gate(g, M, x - hw, x + hw, 1.8, -0.4, 3)); put(-1, (g, x) => { for (const s of [-1, 1]) for (const [z, e] of [[-0.16, 0.05], [-0.27, 0.1]]) barLeaf(g, M, s < 0 ? x - hw + e : x + hw - 1.42 - e, 1.42, z); }); }
  // the back walls, each its own (iwan-wall.js); the greeting over the door: east and west each its own
  for (const s of [-1, 1]) for (const [m, L] of backWall(M, N, { x: s * u(S.iwan.z), w: S.iwan.hw * 2 }, s > 0).m) for (const g of L) B.add(m, g.rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5));
  for (const [m, [w, h], s] of [[M.iwanWords, WORDS, 1], [M.iwanWordsW, WORDSW, -1]]) { const x0 = s * u(S.iwan.z) - w / 2, y0 = 4.47 - h / 2, z = -S.iwan.d + 0.02; B.add(m, face([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], [], { u0: x0, su: w, v0: y0, sv: h }).translate(0, 0, z).rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); }
  // the lower walls: yellow on both sides (bl14, mh-04: west; bl18, v-jKi5c-126.4: east); the white field of ls27 (2018 or before) is seen on no newer picture
  for (const [m, L] of W.m) for (const g of L) for (const s of [-1, 1]) B.add(m, (s < 0 ? mirrorX(g) : g.clone()).rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); return [B.halves((m) => m !== M.strandsClear && m !== M.globe && m !== M.greenGlobe)];
}
export function build(ctx) {
  const { M } = shared(ctx), S = SIDE, [G] = shaped('side-iwans', shape, M, inside(ctx).M);
  { const Q = new Bag('side-iwans'); for (const s of [-1, 1]) for (const [m, g] of drawn({ x: s * u(S.iwan.z), w: S.iwan.hw * 2 }, s > 0, M.phone)) Q.add(m, g.rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); Q.halves().children.forEach((h, i) => G.children[i].add(...h.children)); }
  const o = { w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex }; for (const s of [-1, 1]) { const E = words(ctx, { ...o, x: s * u(S.iwan.z) }); E.rotation.y = s * Math.PI / 2; E.position.set(s * S.x, 0, 11.5); G.add(E); } return G;   // the same words on both sides: the west one's left foot is seen near on 2381-5, letter for letter as the east one's
}
