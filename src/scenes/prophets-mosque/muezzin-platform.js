// The muezzins' platform (mukabbiriyya) of the old hall: a marble floor on eight slender columns with a gilded rail, 3.5 m
// square, just north of the Rawdah; the plan p2-pln01 marks it and a second one at the edge of the court.
import { MOVE } from './plan.js';
import { Mesh } from 'three';
import { I, surfaceIn } from './surface-in.js';
import { at, box, lathe, merge } from './kit.js';
export const meta = {
  id: 'prophets-mosque/muezzin-platform', name: { fa: 'مکبّریه', en: "The muezzins' platform" }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 3.5, d: 3.5, h: 4.1 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 2500 },
};
export const PLATFORMS = [[7.5 + MOVE[0], -44.2 + MOVE[1]], [7.5 + MOVE[0], -69.6 + MOVE[1]]];
export function platform(x, z) {
  const G = [box(3.5, 0.3, 3.5, 0, 2.95, 0, I.MARBLE), box(3.62, 0.08, 3.62, 0, 2.8, 0, I.GOLD), box(3.62, 0.08, 3.62, 0, 3.12, 0, I.GOLD)];
  for (const a of [-1.6, 0, 1.6]) for (const b of [-1.6, 0, 1.6]) if (a || b) G.push(at(lathe([[0.16, 0], [0.16, 0.15], [0.1, 0.24], [0.095, 2.45], [0.17, 2.7], [0.17, 2.8]], 10, I.MARBLE), a, 0, b));
  for (const s of [-1, 1]) G.push(box(3.4, 0.75, 0.06, 0, 3.5, s * 1.68, I.LATT), box(0.06, 0.75, 3.4, s * 1.68, 3.5, 0, I.LATT), box(3.5, 0.07, 0.12, 0, 3.9, s * 1.68, I.GOLD), box(0.12, 0.07, 3.5, s * 1.68, 3.9, 0, I.GOLD));
  return at(merge(G), x, 0, z);
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(platform(0, 0), surfaceIn(U))); }
