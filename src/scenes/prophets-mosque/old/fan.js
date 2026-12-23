// What moves the air (p2-raw06, p2-raw07, p2-ott03): the white ceiling fan with three blades on a gilt rod under a beam, and the cooling box, pierced brass with a white grille below.
import { SphereGeometry } from 'three';
import { O, tag, oldSurface, dress } from './surface.js';
import { at, box, lathe, merge } from '../kit.js';
import { gbox } from './pieces.js';
export const meta = {
  id: 'prophets-mosque/old-fan', name: { fa: 'پنکهٔ سقفی و جعبهٔ خنک‌کننده', en: 'Ceiling fan and cooling box' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 1.9, d: 1.9, h: 0.9 },
  sources: ['places/prophets-mosque/NOTES.md#old-lamps'], budget: { tris: 700 },
};
export function fan(fine) { const G = [lathe([[0.05, 5.44], [0.07, 5.38], [0.02, 5.33], [0.018, 4.98]], fine ? 12 : 6, O.GOLD), lathe([[0.03, 5.0], [0.13, 4.96], [0.16, 4.90], [0.13, 4.84], [0.02, 4.82]], fine ? 18 : 8, O.CREAM), tag(at(new SphereGeometry(0.03, 6, 5), 0, 4.81, 0), O.GOLD)]; for (let i = 0; i < 3; i++) { const b = box(0.78, 0.012, 0.15, 0.56, 0, 0, O.CREAM); b.rotateX(0.16); G.push(at(b, 0, 4.90, 0, 0.4 + i * 2.094)); } return merge(G); }
export function cooler(fine) { const G = [gbox(0.92, 0.34, 0.92, 0, 5.24, 0, O.GOLDR, 2.2), box(0.96, 0.05, 0.96, 0, 5.05, 0, O.CREAM)]; if (fine) { G.push(box(0.42, 0.012, 0.42, 0, 5.02, 0, O.DARK)); for (let i = -4; i <= 4; i++) G.push(box(0.42, 0.012, 0.016, 0, 5.012, i * 0.046, O.CREAM)); for (let s = 0; s < 4; s++) G.push(at(box(0.62, 0.012, 0.045, 0, 5.02, 0.36, O.DARK), 0, 0, 0, s * Math.PI / 2)); } return merge(G); }
// alone
import { Mesh } from 'three';
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([at(fan(true), -1, -4, 0), at(cooler(true), 1, -4, 0)]), dress(oldSurface(U)))); }
