// The west long wall between the middle entrance and the southern joint, after two photos of 17 Sept 2022 laid flat on the solved band (52450736187, 52451525574; NOTES.md, P29-58): from the entrance outward a glazed door of brown
// timber under a pointed head of coloured lozenges, a field of star tile in a blind arch over it; a pilaster; a blind bay of lozenge brickwork with a small pierced window of cut tile below; a pilaster; a narrow strip of brick key; the
// joint, a dark slot from the dado to the band. Here no windows stand in threes.
import { MeshStandardMaterial } from 'three';
import { rng } from '../../tex.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';
import { edge, hline, line } from './facade.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { LW } from './long-wall.js';
import { PIECE } from './long-west-band.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-west-bays', name: { fa: 'دو دهانهٔ دیوار بلند غربی کنار درگاه میانی', en: 'Two bays of the long west wall beside the middle entrance' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 11.7, d: 0.6, h: 12.5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-long-walls-bays-beside-the-middle-entrance-pass-29', 'reference photos hel2022 (SOURCES.md)'], budget: { tris: 9000, textures: 1 },
};
// metres from the entrance's axis and over the ground (photo: x from the panel's edge + 2.3, y from the panel's top, 11.80, down)
const DOOR = { x: 3.98, w: 3.2, y0: 0.001, spring: 3.8, apex: 4.85 }, OVER = { x: 3.98, w: 3.2, y0: 6.55, spring: 8.9, apex: 9.95 }, BLIND = { x: 8.8, w: 3.4 }, UP = { ...BLIND, y0: 6.55, spring: 8.95, apex: 10.05 }, LOW = { ...BLIND, y0: 1.7, spring: 4.0, apex: 5.05 };
const PIL = [[5.85, 6.9], [10.9, 11.95]], KEY = [12.05, 12.42], JOINT = [12.5, 12.62], BELT = [5.75, 6.4], NET = { x: 8.8, w: 1.1, y0: 2.75, spring: 3.45, apex: 4.0 };
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// the pierced window: cream stems and leaves out of a vase, both halves alike, before a dark ground
let NETMAT; const netMat = () => { if (NETMAT) return NETMAT; const [c, g] = canvas(352, 400), R = rng(58); g.setTransform(320, 0, 0, -320, 176, 400); g.fillStyle = '#141a38'; g.fillRect(-1, 0, 2, 2); g.lineCap = 'round'; for (const s of [-1, 1]) for (const [col, w] of [['#5d6a8e', 0.036], ['#e8dfc6', 0.026]]) { g.strokeStyle = col; g.lineWidth = w;
    for (const [x, y, r, a, d] of [[0.2, 0.3, 0.17, 3.3, -1], [0.34, 0.56, 0.15, 4.2, 1], [0.15, 0.68, 0.14, 3.6, -1], [0.3, 0.86, 0.13, 4.2, 1], [0.1, 0.98, 0.09, 3.9, -1], [0.42, 0.24, 0.11, 2.6, 1]]) { g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24, q = r * (1 - 0.72 * t), b = a + d * t * 6.4; g.lineTo(s * (x + Math.cos(b) * q), y + Math.sin(b) * q); } g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(s * (x + 0.02), y, w * 1.5, w, R() * 3, 0, 7); g.fill(); } g.beginPath(); g.moveTo(0, 0.06); g.quadraticCurveTo(s * 0.2, 0.12, s * 0.06, 0.36); g.quadraticCurveTo(s * 0.02, 0.7, 0, 1.12); g.stroke(); }
  g.fillStyle = '#d8b660'; for (const [x, y, r] of [[0, 0.2, 0.05], [0, 0.62, 0.035], [0, 0.86, 0.03]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } return (NETMAT = new MeshStandardMaterial({ name: 'lwNetTile', map: tex(c, false), roughness: 0.45 })); };
const GLASS = {}; const pane = (c) => (GLASS[c] ||= new MeshStandardMaterial({ color: c, roughness: 0.25 }));
function door(S, M) {   // brown posts and beam, side lights, two leaves of dark glass, over them lozenges of coloured glass in a pointed head
  const z = -0.42, { x, w } = DOOR, a = x - w / 2, b = x + w / 2, beam = 3.15; S.add(M.dark, face(arch(DOOR, 14)).translate(0, 0, z - 0.06)); const bar = (x0, x1, y0, y1, d = 0.07) => S.add(M.semDoor, box(x0, x1, y0, y1, z - 0.02, z + d)); S.add(M.semDoor, moulding(arch({ ...DOOR, w: w - 0.3, y0: 0.02, apex: DOOR.apex - 0.17 }, 14), 0.15, 0.1).translate(0, 0, z));
  for (const e of [-1, 1]) { const q = x + e * 1.26; bar(q - 0.05, q + 0.05, 0.02, beam); for (const y of [0.75, 1.4, 2.05, 2.7]) bar(Math.min(q, x + e * 1.5), Math.max(q, x + e * 1.5), y, y + 0.04, 0.03); bar(Math.min(x + e * 0.02, x + e * 1.21), Math.max(x + e * 0.02, x + e * 1.21), 0.04, 0.75, 0.03); for (const v of [0.05, 0.6, 1.17]) bar(x + e * v - 0.03, x + e * v + 0.03, 0.04, beam, 0.05); for (const y of [1.6, 2.45]) bar(Math.min(x + e * 0.05, x + e * 1.2), Math.max(x + e * 0.05, x + e * 1.2), y, y + 0.05, 0.045); S.add(M.gold, box(x + e * 0.1 - 0.015, x + e * 0.1 + 0.015, 1.0, 1.25, z + 0.05, z + 0.09)); }
  bar(a, b, beam, beam + 0.16, 0.1); S.add(M.semDoor, face(arch({ ...DOOR, y0: beam + 0.1 }, 14)).translate(0, 0, z));
  const W = '#dfe6e2', G = '#3f8f4a', hw = 0.33, up = 0.25; for (const [u, v, c] of [[0, 4.2, G], [-1, 3.95, W], [1, 3.95, W], [0, 3.7, '#2f62ae'], [-1, 3.45, G], [1, 3.45, G], [-2.95, 3.45, W], [2.95, 3.45, W]]) S.add(pane(c), face([[x + u * hw, Math.max(v - up + 0.02, beam + 0.18)], [x + u * hw + hw - 0.03, v], [x + u * hw, v + up - 0.02], [x + u * hw - hw + 0.03, v]].map(([p, q]) => [p, Math.max(q, beam + 0.18)])).translate(0, 0, z + 0.02));
  S.add(M.plinth, box(a - 0.02, b + 0.02, 0, 0.05, z - 0.02, 0.12));
}
export function westBays(M, W = 14) {
  const S = new Bag(), a = LW.half, A = [DOOR, OVER, UP, LOW]; S.add(M.lwBrick, face(rect(a, W, 0, 12.5), A.map((o) => arch(o))));
  // the dado, a hand proud, open at the door
  for (const [p, q] of [[a, DOOR.x - DOOR.w / 2 - 0.09], [DOOR.x + DOOR.w / 2 + 0.09, W]]) { S.add(M.plinth, box(p, q, 0, 1.6, 0, 0.09)); S.add(M.plinth, box(p, q, 1.52, 1.6, 0, 0.12)); }
  for (const o of A) { edge(S, M, { ...o, y0: Math.max(o.y0, 0.02) }); S.add(M.lwBrick, reveal(arch(o), 0, o === DOOR ? -0.48 : -0.14)); }
  S.add(M.lwStars, face(arch(OVER), [], { u0: OVER.x, v0: OVER.y0 }).translate(0, 0, -0.14)); S.add(M.lwLozR, face(arch(UP), [], { u0: UP.x - 1.55, v0: UP.y0 }).translate(0, 0, -0.14)); S.add(M.lwLoz, face(arch(LOW), [arch(NET)], { u0: LOW.x - 1.55, v0: LOW.y0 }).translate(0, 0, -0.14)); door(S, M);
  { const q = { x: NET.x - NET.w / 2, w: NET.w }; S.add(netMat(), face(arch(NET), [], { u0: q.x, su: q.w, v0: NET.y0, sv: 1.25 }).translate(0, 0, -0.18)); S.add(M.lwBrick, reveal(arch(NET), -0.14, -0.18)); S.add(M.lwHex, moulding(arch(NET, 14), 0.1, 0.012, true).translate(0, 0, -0.14)); S.add(M.mold, moulding(arch({ ...NET, w: NET.w + 0.2, y0: NET.y0 - 0.1, apex: NET.apex + 0.12 }, 14), 0.05, 0.03, true).translate(0, 0, -0.14)); }
  // star tile in the corners over every arch, up to the band or the belt; the belts with their ledges
  for (const o of A) { const up = o.y0 > 5, hw = 1.72, top = up ? 10.5 : 5.55, low = o.spring - 0.1, P = arch(o, 12), n = (P.length - 1) / 2; for (const e of [-1, 1]) { const L = (e > 0 ? P.slice(n) : P.slice(0, n + 1)).filter((p) => p[1] >= low), X = o.x + e * hw; S.add(M.lwStars, face(e > 0 ? [[o.x, top], ...L, [X, low], [X, top]] : [[X, top], [X, low], ...L, [o.x, top]]).translate(0, 0, 0.014)); line(S, M, X - (e < 0 ? 0.05 : 0), X + (e > 0 ? 0.05 : 0), low, top); }
    if (up) { S.add(M.lwBelt, face(rect(o.x - hw, o.x + hw, ...BELT), [], { u0: o.x, v0: BELT[0], sv: (BELT[1] - BELT[0]) / 0.6 }).translate(0, 0, 0.02)); hline(S, M, o.x - hw - 0.05, o.x + hw + 0.05, BELT[0] - 0.1, BELT[0], 0.05); hline(S, M, o.x - hw - 0.05, o.x + hw + 0.05, BELT[1], BELT[1] + 0.1, 0.08); } }
  for (const [p, q] of PIL) { S.add(M.lwChain, face(rect(p, q, 1.7, 10.6), [], { u0: p, su: q - p, v0: 1.7, sv: 9.1 }).translate(0, 0, 0.05)); S.add(M.lwBrick, quads([[[p, 1.7, 0], [p, 1.7, 0.05], [p, 10.6, 0.05], [p, 10.6, 0], [-1, 0, 0], [[0, 0], [0.05, 0], [0.05, 9], [0, 9]]], [[q, 1.7, 0], [q, 1.7, 0.05], [q, 10.6, 0.05], [q, 10.6, 0], [1, 0, 0], [[0, 0], [0.05, 0], [0.05, 9], [0, 9]]]])); for (const x of [p - 0.08, q]) line(S, M, x, x + 0.08, 1.6, 10.66); }
  S.add(M.lwMaze, face(rect(...KEY, 1.7, 10.6), [], { u0: KEY[0], v0: 1.7 }).translate(0, 0, 0.012)); S.add(M.dark, face(rect(...JOINT, 1.6, 12.0)).translate(0, 0, 0.018)); for (const x of [JOINT[0] - 0.06, JOINT[1]]) line(S, M, x, x + 0.06, 1.6, 12.0); S.add(M.lwMaze, face(rect(12.8, 13.6, 1.7, 10.6), [], { u0: 12.8, v0: 1.7 }).translate(0, 0, 0.012)); for (const x of [12.74, 13.6]) line(S, M, x, x + 0.06, 1.6, 10.66);
  const e0 = a + 0.06, e1 = e0 + PIECE.w, y0 = PIECE.y0, y1 = y0 + PIECE.h; S.add(M.lwPiece, face(rect(e0, e1, y0, y1), [], { u0: e0, su: PIECE.w, v0: y0, sv: PIECE.h }).translate(0, 0, 0.014)); for (const x of [e1, a]) line(S, M, x, x + 0.06, y0, y1); hline(S, M, a, W, y0 - 0.12, y0, 0.09); hline(S, M, a, W, y1, 11.92, 0.09); return S;
}
export function build(ctx) { return westBays(shared(ctx).M).group(); }
