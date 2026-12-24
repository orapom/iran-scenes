// The iwan in the middle of each side face, from inside (photos c2017-4, bl18; sizes PLAN.md#the-side-faces): a banded jamb, the ribbed dark
// vault, the painted back wall with its pierced window over the door (tile-fields-inside.js), a dark roundel high on each side wall, and
// below it the wide arches by which the tiled portico runs through. Local frame as in sides.js: x along the wall, the face at z = 0.
import { CylinderGeometry } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { shared } from './context.js';
import { iwanChandelier } from './chandelier.js';
import { gate, sideGallery } from './facade.js';
import { Bag, arch, box, face, mirrorX, moulding } from './kit.js';
import { JAMB, jamb, words } from './iwan-jamb.js';
import { SIDE } from './plan.js';
import { IWAN } from './tile-fields-inside.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-iwan', name: { fa: 'ایوان‌های کناری و غرفه‌هایشان', en: 'The side iwans and their galleries' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 27.8, d: 15.2, h: 10.2 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-side-faces', 'reference photos c2017-4, bl18 (SOURCES.md)'],
  budget: { tris: 50000 },
};
export function sideIwan(B, M, I, T = JAMB.deep) {
  const S = SIDE, d = S.iwan.d, y5 = 5.05, hw = I.w / 2, back = -d; B.add(M.jamb, jamb(I, T).g); for (const s of [-1, 1]) B.add(M.plinth, box(I.x + s * (hw - 0.012) - 0.012, I.x + s * (hw - 0.012) + 0.012, 0, S.tile0, -T - 0.02, 0.09));
  { const g = nicheGeometry({ w: I.w, spring: I.spring, apex: I.apex, y0: y5, d: d - T, n: 14, back: false }); B.add(M.iwanVault, g.translate(I.x, 0, -T)); }
  B.add(M.iwanBack, face(arch({ ...I, y0: 0 }, 16), [], { u0: I.x - hw, su: IWAN.w, v0: 0, sv: IWAN.h }).translate(0, 0, back + 0.004)); B.add(M.plinth, box(I.x - hw, I.x + hw, 0, 1.1, back, back + 0.05));
  const win = { x: I.x, ...IWAN.win }, dr = { x: I.x, ...IWAN.door };
  B.add(M.shade, face(arch(win)).translate(0, 0, back + 0.02)); B.add(M.iwanLattice, face(arch(win), [], { u0: win.x - win.w / 2, su: win.w, v0: win.y0, sv: win.apex - win.y0 }).translate(0, 0, back + 0.09)); B.add(M.stripe, moulding(arch(win), 0.08, 0.12).translate(0, 0, back + 0.01));
  B.add(M.wood, face(arch(dr)).translate(0, 0, back + 0.07)); B.add(M.stripe, moulding(arch(dr), 0.12, 0.1).translate(0, 0, back + 0.02)); for (const s of [-1, 1]) for (const [y0, y1] of [[0.3, 1.1], [1.3, 2.4]]) B.add(M.soffit, box(I.x + s * 0.55 - 0.36, I.x + s * 0.55 + 0.36, y0, y1, back + 0.07, back + 0.095)); B.add(M.gold, box(I.x - 0.05, I.x + 0.05, 1.1, 1.5, back + 0.07, back + 0.13));
  // both side walls open below in wide arches, set in a dull yellow field (bl18): the tiled portico runs through the iwan (porticos.js)
  for (const s of [-1, 1]) { const sd = { x: s < 0 ? (0.9 + d) / 2 : (d - 0.9) / 2, w: 3.05, y0: 0, spring: 3.05, apex: 4.24 }; for (const [mt, q] of [[M.iwanYellow, face([[s < 0 ? T : 0, 0], [s < 0 ? d : d - T, 0], [s < 0 ? d : d - T, y5], [s < 0 ? T : 0, y5]], [arch({ ...sd, y0: 0.001 })])], [M.stripe, moulding(arch({ ...sd, y0: 1.62 }), 0.11, 0.06)], [M.plinth, box(sd.x - 1.85, sd.x - 1.525, 0, 1.62, 0, 0.04)], [M.plinth, box(sd.x + 1.525, sd.x + 1.85, 0, 1.62, 0, 0.04)], [M.stripe, box(s < 0 ? T : 0, s < 0 ? d : d - T, y5 - 0.06, y5 + 0.04, 0, 0.05)]]) { if (s < 0) { q.rotateY(Math.PI / 2).translate(I.x - hw, 0, 0); } else { q.translate(-d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + hw, 0, 0); } B.add(mt, q); }
    // a navy roundel in each upper corner over the arch (bl14, ls27)
    for (const e of [-1, 1]) { const c = sd.x + e * 1.32, q = face([[c - 0.24, 4.24], [c - 0.24, 4.72], [c + 0.24, 4.72], [c + 0.24, 4.24]], [], { u0: c - 0.24, su: 0.48, v0: 4.24, sv: 0.48 }).translate(0, 0, 0.012); B.add(M.roundelOut, s < 0 ? q.rotateY(Math.PI / 2).translate(I.x - hw, 0, 0) : q.translate(-d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + hw, 0, 0)); }
    for (const [r, m, e] of [[0.5, M.stripe, 0.02], [0.43, M.shade, 0.026], [0.2, M.stripe, 0.03], [0.09, M.shade, 0.036]]) B.add(m, new CylinderGeometry(r, r, e, 32).rotateZ(Math.PI / 2).translate(I.x + s * (hw - e / 2), 6.75, -2.55)); }
  iwanChandelier(B, M, I.x, 4.5, -2.2, 9.5); gate(B, M, I.x - hw, I.x + hw, 1.8, -0.4, 3); B.add(M.paving, box(I.x - hw, I.x + hw, -0.06, 0.023, -d, 0.015));
}
// both faces' iwans and galleries, a part of its own: nothing of it is seen from the opening view, so it is made after the first frames
export function build(ctx) {
  const { M } = shared(ctx), S = SIDE, W = new Bag(), B = new Bag('side-iwans'), u = (z) => 11.5 - z; sideIwan(W, M, { x: u(S.iwan.z), w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex }); for (const z of S.bays) sideGallery(W, M, { x: u(z), w: S.bw, ...S.up, rail: S.rail }, 0.9);
  { const x0 = u(S.iwan.z) - S.iwan.hw, z = -S.iwan.d + 0.008; B.add(M.iwanWords, face([[x0, 4.59], [x0 + IWAN.w, 4.59], [x0 + IWAN.w, 4.99], [x0, 4.99]], [], { u0: x0, su: IWAN.w, v0: 4.59, sv: 0.4 }).translate(0, 0, z).rotateY(Math.PI / 2).translate(S.x, 0, 11.5)); }
  // the lower walls: yellow (bl14 and mh-04: west; bl18: east); the white field of ls27 stands on the east arch inside (porticos.js)
  for (const [m, L] of W.m) for (const g of L) for (const s of [-1, 1]) B.add(m, (s < 0 ? mirrorX(g) : g.clone()).rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); const G = B.group((m) => m !== M.strands && m !== M.globe), E = words(ctx, { x: u(S.iwan.z), w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex }); E.rotation.y = Math.PI / 2; E.position.set(S.x, 0, 11.5); G.add(E); return G;   // the words on the east side only: the west one's are seen on no picture
}
