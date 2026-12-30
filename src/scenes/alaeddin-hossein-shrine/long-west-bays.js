// The west long wall between the middle entrance and the southern joint, after two photos of 17 Sept 2022 laid flat on the solved band (52450736187, 52451525574; NOTES.md, P29-58): from the entrance outward a glazed door of brown
// timber under a pointed head of coloured lozenges, a field of star tile in a blind arch over it; a pilaster; a blind bay of lozenge brickwork with a small pierced window of cut tile below; a pilaster; a narrow strip of brick key; the
// joint, a recess with brick on both sides. Here no windows stand in threes. The tile: long-west-tiles.js, the door: long-west-door.js.
import { Bag, arch, box, face, moulding, post, quads, reveal } from './kit.js';
import { shared } from './context.js';
import { HP } from './hall-portal-jamb.js';
import { DOOR, door } from './long-west-door.js';
import { PIECE } from './long-west-band.js';
import { LATT, WIN } from './long-west-tiles.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-west-bays', name: { fa: 'دو دهانهٔ دیوار بلند غربی کنار درگاه میانی', en: 'Two bays of the long west wall beside the middle entrance' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 11.7, d: 0.6, h: 12.5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-long-walls-bays-beside-the-middle-entrance-pass-29', 'reference photos hel2022 (SOURCES.md)'], budget: { tris: 14000, textures: 0 },
};
// metres from the entrance's axis and over the ground (photo: x from the panel's edge / 1.105 + 2.84, NOTES.md, P29-80; y from the panel's top, 11.80, down). The doors inside stand 4.36 m apart: the door bay's middle and the blind bay's
const OVER = { x: 4.36, w: 2.9, y0: 6.55, spring: 8.9, apex: 9.95 }, BLIND = { x: 8.72, w: 2.99 }, UP = { ...BLIND, y0: 6.55, spring: 8.85, apex: 10.0 }, LOW = { ...BLIND, y0: 1.7, spring: 3.8, apex: 4.95 };
const PIL = [[6.05, 7.03], [10.44, 11.42]], SLIM = [11.62, 11.92], JOINT = [12.02, 12.2], BELT = [5.75, 6.4], NET = { x: 8.72, w: WIN.w, y0: 2.72, spring: 2.72 + WIN.spring, apex: 2.72 + WIN.h }, E = 0.14, ED = 0.07, C = 0.065;
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], grow = (o, d) => ({ ...o, w: o.w + 2 * d, apex: o.apex + d * 1.12 });
const post_ = (S, M, x0, x1, y0, y1, d = ED) => S.add(M.lwEdge, post(x0, x1, y0, y1, d));
const ledge = (S, M, x0, x1, y0, y1, d) => { const g = box(x0, x1, y0, y1, 0, d), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) - y0 + p.getZ(i), p.getX(i)); S.add(M.lwEdge, g); };
// piece: the band with its words, as far as the joint; joint: false where the band runs on (north of the west entrance)
export function westBays(M, { piece = false, joint = true, W = 14 } = {}) {
  const S = new Bag(), a = HP.half, A = [DOOR, OVER, UP, LOW], ring = (m, pts, w, z, closed = false) => S.add(m, moulding(pts, w, 0.004, closed).translate(0, 0, z)); S.add(M.lwBrick, face(rect(a, W, 0, 12.5), [...A.map((o) => arch(o)), ...(joint ? [rect(...JOINT, 1.6, 12.0)] : [])]));
  // the dado, a hand proud, open at the door
  for (const [p, q] of [[a, DOOR.x - DOOR.w / 2 - 0.15], [DOOR.x + DOOR.w / 2 + 0.15, W]]) { S.add(M.lwStone, box(p, q, 0, 1.6, 0, 0.09)); S.add(M.lwStone, box(p, q, 1.52, 1.6, 0, 0.12)); }
  for (const o of A) { S.add(M.lwEdge, moulding(arch({ ...o, y0: Math.max(o.y0, 0.02) }, 16), E, ED)); S.add(M.lwEdge, reveal(arch(o, 16), 0, o === DOOR ? -0.48 : -0.14)); }
  // the fields: ten-fold star tile over the door, stepped lozenges of brick in the blind bay, its great lozenges on the arch's axis
  { const n = grow(OVER, -C); S.add(M.lwStarA, face(arch(OVER, 16), [], { u0: OVER.x, v0: OVER.y0 }).translate(0, 0, -0.14)); ring(M.lwCheck, [...arch({ ...n, y0: OVER.y0 + C }, 16)], C, -0.139, true); }
  for (const [o, m, v] of [[UP, M.lwLatU, 8.87], [LOW, M.lwLatL, 4.13]]) S.add(m, face(arch(o, 16), o === LOW ? [arch(NET, 14)] : [], { u0: o.x - LATT / 2, v0: v - LATT / 2 + 0.028 }).translate(0, 0, -0.14)); door(S, M);
  S.add(M.lwWin, face(arch(NET, 14), [], { u0: NET.x - NET.w / 2, su: WIN.w, v0: NET.y0, sv: WIN.h }).translate(0, 0, -0.17)); S.add(M.lwEdge, reveal(arch(NET, 14), -0.14, -0.17)); S.add(M.lwEdge, moulding(arch(NET, 14), 0.13, 0.03, true).translate(0, 0, -0.14));
  // star tile in the corners over every arch, up to the band or the belt, each in its border; the belts with their ledges
  const hw = 1.5; for (const o of A) { const up = o.y0 > 5, top = up ? 10.5 : 5.55, low = o.spring - 0.1, m = o === UP ? M.lwStarD : o === DOOR ? M.lwStarC : M.lwStarB, bd = up ? M.lwCheck : M.lwRim, bw = up ? C : 0.045, P = arch(grow(o, E), 16), n = (P.length - 1) / 2;
    for (const e of [-1, 1]) { const L = (e > 0 ? P.slice(n) : P.slice(0, n + 1)).filter((p) => p[1] >= low && Math.abs(p[0] - o.x) <= hw), X = o.x + e * hw; if (L.length > 1) S.add(m, face(e > 0 ? [[o.x, top], ...L, [X, L[L.length - 1][1]], [X, top]] : [[X, top], [X, L[0][1]], ...L, [o.x, top]], [], { u0: o.x, v0: top - bw }).translate(0, 0, 0.014)); ring(bd, L, bw, 0.016); S.add(bd, face([[X - e * bw, low], [X, low], [X, top], [X - e * bw, top]], [], { u0: Math.min(X, X - e * bw) }).translate(0, 0, 0.017)); post_(S, M, Math.min(X, X + e * 0.14), Math.max(X, X + e * 0.14), up ? BELT[1] : 1.6, top + (up ? 0.1 : 0.1)); }
    { const g = face(rect(o.x - hw, o.x + hw, top - bw, top)), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getY(i) - top + bw, p.getX(i)); S.add(bd, g.translate(0, 0, 0.018)); }
    if (up) { S.add(M.lwBeltW, face(rect(o.x - hw, o.x + hw, ...BELT), [], { u0: o.x, v0: BELT[0] }).translate(0, 0, 0.02)); ledge(S, M, o.x - hw - 0.14, o.x + hw + 0.14, BELT[0] - 0.16, BELT[0], 0.08); ledge(S, M, o.x - hw - 0.14, o.x + hw + 0.14, BELT[1], BELT[1] + 0.14, 0.09); ledge(S, M, o.x - hw - 0.14, o.x + hw + 0.14, 10.5, 10.66, 0.09); } }
  for (const [p, q] of PIL) { S.add(M.lwChain, face(rect(p, q, 1.7, 10.66), [], { u0: p, su: q - p, v0: 1.7, sv: 9.1 }).translate(0, 0, 0.05)); S.add(M.lwBrick, quads([[[p, 1.7, 0], [p, 1.7, 0.05], [p, 10.66, 0.05], [p, 10.66, 0], [-1, 0, 0], [[0, 0], [0.05, 0], [0.05, 9], [0, 9]]], [[q, 1.7, 0], [q, 1.7, 0.05], [q, 10.66, 0.05], [q, 10.66, 0], [1, 0, 0], [[0, 0], [0.05, 0], [0.05, 9], [0, 9]]]])); }
  // the slim strip, the joint: a recess a hand and a half deep, brick on its three sides; the southern part's own strip
  post_(S, M, SLIM[0] - 0.11, SLIM[0], 1.6, 10.66); S.add(M.lwSlim, face(rect(...SLIM, 1.6, 10.66), [], { u0: SLIM[0] + 0.16, v0: 1.7 }).translate(0, 0, 0.012)); post_(S, M, SLIM[1], JOINT[0], 1.6, joint ? 12.0 : 10.66); post_(S, M, JOINT[1], JOINT[1] + 0.12, 1.6, joint ? 12.0 : 10.66); if (joint) { S.add(M.lwEdge, reveal(rect(...JOINT, 1.6, 12.0), ED, -0.16)); S.add(M.lwEdge, face(rect(...JOINT, 1.6, 12.0), [], { u0: JOINT[0] }).translate(0, 0, -0.16)); } else S.add(M.lwEdge, face(rect(JOINT[0], JOINT[1], 1.6, 10.66), [], { u0: JOINT[0] }).translate(0, 0, 0.01));
  // south of the joint a strip of nested lozenges and the slim panels, one over the other under pointed heads (52451783083, 52451261436)
  S.add(M.lwNestS, face(rect(12.36, 12.82, 1.7, 10.6), [], { u0: 12.36, su: 0.46, v0: 1.7, sv: 0.64 }).translate(0, 0, 0.012)); post_(S, M, 12.82, 12.94, 1.6, 10.66); for (const [y0, y1, m] of [[1.7, 5.75, M.lwWheelN], [6.0, 10.5, M.lwWheelT]]) { const o = arch({ x: 13.36, w: 0.7, y0, spring: y1 - 0.62, apex: y1 - 0.08 }); S.add(m, face(o).translate(0, 0, 0.012)); S.add(M.lwEdge, moulding(o, 0.05, 0.04)); } post_(S, M, 13.78, 13.9, 1.6, 10.66);
  const e0 = a + 0.06, end = joint ? JOINT[0] - 0.06 : W - 0.06, y0 = PIECE.y0, y1 = y0 + PIECE.h; S.add(piece ? M.lwPiece : M.lwBand, face(rect(e0, end, y0, y1), [], { u0: e0, su: end - e0, v0: y0, sv: PIECE.h }).translate(0, 0, 0.014)); for (const x of [end, a]) post_(S, M, x, x + 0.06, y0, y1);
  for (const [p, q] of joint ? [[a, JOINT[0]], [JOINT[1], W]] : [[a, W]]) { ledge(S, M, p, q, y0 - 0.12, y0, 0.09); ledge(S, M, p, q, y1, 11.92, 0.09); } return S;
}
export function build(ctx) { return westBays(shared(ctx).M, { piece: true }).group(); }
