// The inner courts' umbrella columns (p2-sah06): slimmer than those outside, a white marble shaft on an octagonal foot, a
// gilded capital, the blue-grey block with a small gilded lantern on each side, then a thin white shaft with gold rings.
import { Group, Mesh } from 'three';
import { K } from './surface.js';
import { box, drum, lathe, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/court-mast', name: { fa: 'ستون چتر صحن درونی', en: "The inner court's umbrella column" }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 2.0, d: 2.0, h: 8 }, sources: ['places/prophets-mosque/NOTES.md#inner-court'], budget: { tris: 1500 },
};
const O = Math.PI / 8;
export function courtMast() {   // true metres; the membrane's neck is at 7.1 m
  const G = [drum(0.85, 0.85, 0, 0.35, 8, K.PANEL, O), drum(0.72, 0.52, 0.35, 0.6, 8, K.PANEL, O), lathe([[0.42, 0.6], [0.42, 0.75], [0.36, 0.85], [0.34, 3.7]], 18, K.PANEL), lathe([[0.36, 3.5], [0.42, 3.55], [0.36, 3.62]], 18, K.GOLD),
    drum(0.36, 0.74, 3.7, 4.25, 8, K.GOLD, O), drum(0.78, 0.78, 4.25, 4.75, 8, K.SLATE, O), drum(0.82, 0.82, 4.75, 4.83, 8, K.GOLD, O), drum(0.5, 0.3, 4.83, 5.5, 8, K.GOLD, O), lathe([[0.26, 5.4], [0.24, 6.7]], 14, K.PANEL), lathe([[0.27, 6.2], [0.33, 6.26], [0.27, 6.32]], 14, K.GOLD), lathe([[0.26, 6.7], [0.4, 6.8], [0.4, 7.0], [0.34, 7.3]], 14, K.GOLD)];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = Math.sin(a) * 0.86, z = Math.cos(a) * 0.86; G.push(box(0.4, 0.55, 0.3, x, 5.15, z, K.LANTERN, a), box(0.48, 0.07, 0.38, x, 4.85, z, K.GOLD, a), box(0.48, 0.07, 0.38, x, 5.46, z, K.GOLD, a), box(0.3, 0.1, 0.24, x, 5.54, z, K.GOLD, a)); }
  return merge(G);
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), g = new Group(); g.add(new Mesh(courtMast(), U.mat)); return partRoot(U, g); }
