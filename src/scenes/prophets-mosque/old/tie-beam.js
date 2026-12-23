// What runs between the capitals (p2-raw06, p2-raw07): the polished brass box beams, 1 m long here and drawn out to the span; under those that run east-west the pair of strip lights,
// two white diffusers side by side and two in a row, on a round metal housing.
import { O, tag, oldSurface, dress } from './surface.js';
import { CylinderGeometry } from 'three';
import { at, box, merge } from '../kit.js';
export const meta = {
  id: 'prophets-mosque/old-tie-beam', name: { fa: 'تیر برنجی و چراغ خطی', en: 'Tie beam and strip lights' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 4.4, d: 0.5, h: 0.4 },
  sources: ['places/prophets-mosque/NOTES.md#old-lamps'], budget: { tris: 300 },
};
export const BEAM = 5.52;
export const beam = () => merge([box(1, 0.17, 0.20, 0, BEAM, 0, O.GOLD), box(1, 0.018, 0.235, 0, BEAM + 0.085, 0, O.GOLD), box(1, 0.018, 0.235, 0, BEAM - 0.085, 0, O.GOLD)]);
// 3.1 m of light, whatever the span
export function strip(fine) {
  const G = [], c = new CylinderGeometry(0.075, 0.075, 3.3, fine ? 12 : 6); c.rotateZ(Math.PI / 2); G.push(tag(at(c, 0, 5.36, 0), O.SILVER));
  for (const x of [-0.79, 0.79]) for (const s of [-1, 1]) { G.push(at(box(1.46, 0.05, 0.155, 0, 0, 0, O.LIGHT), x, 5.27, s * 0.115)); if (fine) G.push(box(1.50, 0.03, 0.18, x, 5.305, s * 0.115, O.CREAM)); }
  if (fine) for (const x of [-1.5, 0, 1.5]) G.push(box(0.05, 0.2, 0.05, x, 5.43, 0, O.GOLD), box(0.04, 0.05, 0.42, x, 5.32, 0, O.CREAM)); return merge(G);
}
// alone
import { Mesh } from 'three';
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(), b = beam(); b.scale(4.4, 1, 1); return partRoot(U, new Mesh(at(merge([b, strip(true)]), 0, -4.5, 0), dress(oldSurface(U)))); }
