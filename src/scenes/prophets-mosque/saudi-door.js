// A single doorway in the Saudi walls, between the gate houses (doors 6, 8, 10, 11, 13, 15, 17, 19, 23, 25, 27, 29, 31, 32, 34, 36): one 6 m bay of the
// wall with a round arch under black and white voussoirs, two wooden leaves standing open and a plain green band where the real one has its
// text. Its place is from the visitors' map; its looks follow the gate houses' own side doors (gate01, p2-sah05), not a photograph of each.
import { Shape, Mesh } from 'three';
import { K } from './surface.js';
import { at, box, extrude, archShape, frame, panel, merge } from './kit.js';
import { SAUDI_H } from './plan.js';
import { ablaq } from './saudi-walls.js';
export const meta = {
  id: 'prophets-mosque/saudi-door', name: { fa: 'در یک‌دهنهٔ دیوار سعودی', en: 'Single doorway of the Saudi walls' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 6, d: 1.4, h: 13.6 }, sources: ['places/prophets-mosque/NOTES.md#doors'], budget: { tris: 1500 },
};
export function saudiDoor() {
  const G = [], w = 3, sp = 3.9, sh = new Shape([[-3, 0], [3, 0], [3, 12.3], [-3, 12.3]].map(([x, y]) => ({ x, y })));
  sh.holes.push(archShape(w, sp, 0, Shape)); G.push(at(extrude(sh, 1.3, K.SAUDI, 12), 0, 0, -0.95));
  G.push(at(ablaq(w / 2, w / 2 + 0.6, 9), 0, sp, 0.37), at(frame(4.4, 4.0, 0.16, 0.12, K.CREAM, 0, 12), 0, 0.02, 0.35), box(4.3, 0.75, 0.1, 0, 7.35, 0.4, K.GREENTILE), box(4.5, 0.1, 0.16, 0, 6.92, 0.4, K.OCHRE), box(4.5, 0.1, 0.16, 0, 7.78, 0.4, K.OCHRE));
  for (const s of [-1, 1]) G.push(box(1.4, 0.9, 0.14, s * 2.28, 0.45, 0.4, K.GRANITE), box(0.1, sp, 1.45, s * (w / 2 + 0.06), sp / 2, -1.7, K.WOOD), box(0.14, sp - 0.5, 0.1, s * (w / 2 + 0.06), sp / 2, -1.7, K.GOLD), at(panel(0.9, 1.5, 0.05, K.LATTICE, 0, 7), s * 0.85, 8.5, 0.36), at(ablaq(0.45, 0.7, 5), s * 0.85, 10.0, 0.42));
  G.push(at(extrude(archShape(w, 0.1), 0.05, K.LATT2, 12), 0, sp - 0.1, -0.5));   // the fanlight over the leaves
  G.push(box(6, 0.2, 0.5, 0, 11.7, 0.2, K.CREAM), box(6, 0.24, 0.76, 0, 12.3, 0.2, K.CREAM)); for (let i = 0; i < 8; i++) G.push(box(0.3, 0.42, 0.3, -2.62 + i * 0.75, 11.98, 0.32, K.CREAM));
  for (let i = 0; i < 4; i++) G.push(box(1.42, SAUDI_H - 12.5, 0.16, -2.25 + i * 1.5, (SAUDI_H + 12.4) / 2, 0.1, K.PIERCE), box(0.16, SAUDI_H - 12.2, 0.26, -3 + i * 1.5, (SAUDI_H + 12.5) / 2, 0.1, K.CREAM)); G.push(box(6, 0.12, 0.3, 0, SAUDI_H, 0.1, K.CREAM));
  return merge(G);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(saudiDoor(), U.mat)); }
