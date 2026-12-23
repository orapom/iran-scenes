// A gate house of the Saudi walls (p2-sal01, air03, gate02's left edge): a block with pale ashlar piers at its corners and between them a deep porch of three
// round arches in black and white stones on paired white columns with gilded capitals; over them a table of stone corbels, a long hood of green tiles that
// turns the corners, a band of small windows between gilded panels, and stepped cornices. In the porch's back wall three wooden doors, the middle one open.
// The number of arches is a guess (the photo shows the porch from its end); every big gate takes this one drawing.
import { Mesh, Shape, Path } from 'three';
import { K } from './surface.js';
import { at, box, extrude, archShape, frame, panel, lathe, merge } from './kit.js';
import { ablaq } from './saudi-walls.js';
export const meta = {
  id: 'prophets-mosque/saudi-gate', name: { fa: 'دروازهٔ بزرگ سعودی', en: 'Saudi gate house' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 13.7, d: 6.6, h: 16.2 }, sources: ['places/prophets-mosque/NOTES.md#doors'], budget: { tris: 5200 },
};
const H = 16, F = 1.2, B = -1.6, D = -4;   // height; the porch's front, its back wall, the block's back (0: the wall's line, + outward)
export function saudiGate() {
  const G = [], P = 3.36, w = 2.7, sp = 6.3, inner = 5.04;   // bay, arch, its spring, half the porch's width
  for (const s of [-1, 1]) { G.push(box(1.56, H, F - D + 0.4, s * 5.82, H / 2, (F + D) / 2 + 0.2, K.SAUDI), box(1.7, 2.3, 0.3, s * 5.82, 1.15, F + 0.42, K.GRANITE), box(1.62, 1.0, F - D + 0.5, s * 5.82, 0.5, (F + D) / 2 + 0.2, K.GRANITE)); }
  // the arcade
  const sh = new Shape([[-inner, sp - 0.5], [inner, sp - 0.5], [inner, 9.6], [-inner, 9.6]].map(([x, y]) => ({ x, y })));
  for (const c of [-P, 0, P]) { const p = new Path(); p.moveTo(c - w / 2, sp - 0.49); p.lineTo(c - w / 2, sp); p.absarc(c, sp, w / 2, Math.PI, 0, true); p.lineTo(c + w / 2, sp - 0.49); p.lineTo(c - w / 2, sp - 0.49); sh.holes.push(p); G.push(at(ablaq(w / 2, w / 2 + 0.5, 8, 16), c, sp, F + 0.02)); }
  G.push(at(extrude(sh, 0.8, K.SAUDI, 12), 0, 0, F - 0.8));
  const col = (x, z) => [at(lathe([[0.27, 0], [0.27, 0.16], [0.2, 0.28], [0.19, 4.75], [0.21, 4.8]], 12, K.MARBLE), x, 0.35, z), at(lathe([[0.21, 0], [0.24, 0.12], [0.34, 0.42], [0.36, 0.5]], 8, K.GOLD), x, 5.12, z)];
  for (const c of [-1.5 * P, -0.5 * P, 0.5 * P, 1.5 * P]) { const e = Math.abs(c) > 4, xs = e ? [c - Math.sign(c) * 0.3] : [c]; for (const x of xs) { G.push(box(e ? 0.6 : 0.66, 0.35, 1.0, x, 0.18, F - 0.4, K.MARBLE), box(e ? 0.6 : 0.66, 0.3, 1.0, x, 5.72, F - 0.4, K.CREAM), ...col(x, F - 0.14), ...col(x, F - 0.68)); } }
  // corbels, hood, the band of windows, cornices
  for (let i = 0; i < 3; i++) G.push(box(13.2 + i * 0.3, 0.26, F - D + 0.5 + i * 0.3, 0, 8.95 + i * 0.27, (F + D) / 2 + 0.25 + i * 0.15, K.CREAM)); for (let i = 0; i < 24; i++) G.push(box(0.22, 0.42, 0.5, -6.3 + i * 0.548, 8.62, F + 0.6, K.CREAM));
  const hood = (len, a, x, z) => { const s = new Shape([[0, 0], [1.5, 0], [1.5, 0.14], [0, 1.35]].map(([u, y]) => ({ x: u, y }))), g = extrude(s, len, K.GREENROOF); g.translate(0, 0, -len / 2); g.rotateY(-Math.PI / 2); return at(g, x, 9.75, z, a); };
  G.push(hood(16, 0, 0, F + 0.4), hood(3.4, Math.PI / 2, 6.6, F - 1.1), hood(3.4, -Math.PI / 2, -6.6, F - 1.1));
  G.push(box(13.2, H - 9.6, F - D, 0, (H + 9.6) / 2, (F + D) / 2, K.SAUDI)); for (let i = 0; i < 9; i++) G.push(i % 3 === 1 ? box(1.1, 1.0, 0.1, -4.9 + i * 1.225, 12.4, F + 0.03, K.OCHRE) : box(0.8, 1.0, 0.08, -4.9 + i * 1.225, 12.4, F + 0.02, K.HOLE), box(0.12, 1.3, 0.2, -5.5 + i * 1.225, 12.4, F + 0.06, K.CREAM));
  for (const [y, h, o] of [[11.55, 0.22, 0.24], [13.25, 0.26, 0.3], [13.6, 0.2, 0.5], [15.2, 0.24, 0.24], [H, 0.3, 0.5]]) G.push(box(13.2 + o, h, F - D + o, 0, y, (F + D) / 2 + o * 0.2, K.CREAM));
  // the porch: its back wall with three doors, side walls, ceiling
  const wl = new Shape([[-inner, 0], [inner, 0], [inner, 8.7], [-inner, 8.7]].map(([x, y]) => ({ x, y }))); wl.holes.push(archShape(3.0, 3.9, 0, Path)); G.push(at(extrude(wl, 0.6, K.CREAM, 12), 0, 0, B - 0.6), box(2 * inner, 0.2, F - B, 0, 8.6, (F + B) / 2, K.CREAM), box(0.3, 1.1, 0.3, 0, 7.9, 0, K.GOLD), box(0.6, 0.7, 0.6, 0, 7.1, 0, K.LANTERN));
  G.push(at(frame(3.0, 3.9, 0.3, 0.16, K.CREAM, 0, 14), 0, 0, B), box(3.6, 0.7, 0.1, 0, 6.35, B + 0.06, K.GREENTILE), box(3.8, 0.1, 0.16, 0, 5.95, B + 0.06, K.GOLD), box(3.8, 0.1, 0.16, 0, 6.75, B + 0.06, K.GOLD));
  for (const s of [-1, 1]) { G.push(at(panel(2.2, 3.4, 0.08, K.WOOD, 0, 10), s * P, 0, B), at(frame(2.2, 3.4, 0.24, 0.14, K.CREAM, 0, 12), s * P, 0, B), box(0.05, 4.3, 0.1, s * P, 2.15, B + 0.05, K.HOLE), ...[-0.52, 0.52].flatMap((x) => [0.75, 1.75, 2.75].map((y) => box(0.72, 0.8, 0.12, s * P + x, y, B + 0.05, K.OCHRE))), box(0.1, 3.9, 1.45, s * 1.56, 1.95, B - 1.3, K.WOOD), box(0.14, 3.2, 0.1, s * 1.56, 1.95, B - 1.3, K.GOLD), box(3.5, 9.4, 2.2, s * 3.35, 4.7, B - 1.7, K.SAUDI)); }
  G.push(box(3.3, 3.9, 2.2, 0, 7.4, B - 1.7, K.SAUDI)); return merge(G);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(saudiGate(), U.mat)); }
