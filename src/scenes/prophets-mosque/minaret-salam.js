// The Bab as-Salam minaret at the south-west corner (night01, night04, umbd02): a plain square shaft with slits, a
// square balcony on hanging muqarnas with a pierced parapet, a short round drum flaring in a tall crown of leaf-shaped
// brackets to the round railed balcony, a smooth drum washed green at night, and the tall green lead cone.
import { Mesh } from 'three';
import { K } from './surface.js';
import { at, box, slab, drum, lathe, muqarnas, parapet, rail, windows, finial, ring, merge, lit } from './kit.js';

export const meta = {
  id: 'prophets-mosque/minaret-salam', name: { fa: 'منارهٔ باب‌السلام', en: 'The Bab as-Salam minaret' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 6.2, d: 6.2, h: 53 }, sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 25000 },
};

export function salam() {
  const G = [], w = 4.7, r = w / 2, C = K.CREAM;
  G.push(slab(w, w, 0, 25.2, C), slab(w + 0.12, w + 0.12, 24.9, 25.05, C));
  for (let f = 0; f < 4; f++) for (const [x, y] of [[-0.9, 24.0], [0.55, 24.1], [-0.9, 21.6], [-0.9, 18.3], [-0.9, 15.4]]) { const g = box(0.13, 0.75, 0.04, x, y, r + 0.005, K.HOLE); g.rotateY(f * Math.PI / 2); G.push(g); }
  G.push(muqarnas(r, 2.95, 25.2, 26.9, 32, 4, C, 3), parapet(2.95, 26.9, 1.15, 16, 4, C));
  G.push(drum(2.02, 2.02, 27.0, 31.0, 32, C), windows(1, 2.02, 27.1, 0.7, 1.6, K.WOOD, 0.4));
  // the crown: a bead course, then leaf brackets curving out under the round balcony
  G.push(drum(2.1, 2.1, 30.6, 30.78, 32, C), drum(2.12, 2.12, 31.1, 31.28, 32, C), lathe([[2.02, 31.0], [2.06, 31.8], [2.25, 32.7], [2.6, 33.4], [2.95, 33.75], [3.0, 33.95], [0, 33.95]], 32, C));
  for (const [, , a] of ring(48, 1)) G.push(box(0.09, 0.12, 0.09, Math.sin(a) * 2.13, 30.95, Math.cos(a) * 2.13, C, a));
  for (const [, , a] of ring(22, 1)) for (let i = 0; i < 5; i++) {
    const t = i / 5, rr = 2.1 + 0.95 * Math.pow(t, 1.9), g = box(0.3 + t * 0.14, 0.62, 0.17, 0, 0, 0, C); g.rotateX(0.12 + t * 0.95);
    G.push(at(g, Math.sin(a) * rr, 31.55 + t * 2.4 * (1 - t * 0.12), Math.cos(a) * rr, a));
  }
  G.push(rail(2.9, 33.95, 1.05, 24), drum(1.7, 1.7, 33.95, 39.6, 32, K.GREENLIT), windows(1, 1.7, 34.0, 0.62, 1.5, K.HOLE, 0.6), drum(1.82, 1.86, 39.5, 39.72, 32, K.SPIRE));
  G.push(lathe([[1.84, 39.7], [1.6, 41.2], [1.12, 45], [0.6, 48.6], [0.2, 50.8]], 16, K.SPIRE), at(finial(2.4), 0, 50.7, 0));
  return lit(merge(G), [[0, 0.36], [14, 0.4], [25, 0.46], [26.95, 0.34], [27, 0.9], [31, 0.8], [33.9, 0.5], [34, 0.9], [39.5, 0.55], [39.7, 0.02], [54, 0.0]]);
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(salam(), U.mat)); }
