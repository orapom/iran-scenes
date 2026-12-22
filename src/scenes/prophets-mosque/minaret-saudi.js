// The minarets of the Saudi enlargements (104 m, 1985-94; the 70 m pair of 1951-55 is the same design, smaller), from
// umbd01, dome01, day02 and night01: a square shaft with a tall recessed arch in each face, a square balcony, an
// octagon with two rows of windows, an octagonal balcony, a round shaft of pale zigzag courses under a grey band, a
// round balcony, an open lantern stage of paired columns, a third balcony, a fluted drum lit green at night, a tapering
// neck, the egg-shaped cap and a bronze finial with its crescent.
import { Mesh } from 'three';
import { K } from './surface.js';
import { at, slab, drum, lathe, panel, frame, muqarnas, parapet, fluted, windows, finial, ring, merge, lit } from './kit.js';

export const meta = {
  id: 'prophets-mosque/minaret-saudi', name: { fa: 'مناره‌های توسعهٔ سعودی', en: 'The minarets of the Saudi enlargements' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 9.6, d: 9.6, h: 104 }, sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 30000 },
};

export function saudi() {
  const G = [], C = K.CREAM, r = 3.35;
  G.push(slab(r * 2, r * 2, 0, 32.6, C), slab(r * 2 + 0.5, r * 2 + 0.5, 0, 1.2, K.GRANITE), slab(r * 2 + 0.3, r * 2 + 0.3, 13.4, 13.8, C), slab(r * 2 + 0.25, r * 2 + 0.25, 31.4, 31.7, C));
  for (const [x, z, a] of ring(4, r, 4)) {
    G.push(at(panel(3.6, 12.2, 0.04, K.SHADE, 0.25), x, 15.6, z, a), at(frame(3.6, 12.2, 0.45, 0.22, C, 0.25), x, 15.6, z, a));
    G.push(at(panel(1.3, 4.4, 0.1, K.GLASS, 0.3), x, 17.2, z, a), at(frame(1.3, 4.4, 0.2, 0.18, C, 0.3), x, 17.2, z, a), at(panel(0.9, 1.6, 0.1, K.GLASS, 0.3), x, 25, z, a));
  }
  G.push(muqarnas(r, 4.6, 32.6, 36.0, 28, 4, C, 3), parapet(4.6, 36.0, 1.7, 20, 4, C));
  const o = Math.cos(Math.PI / 8);
  G.push(drum(3.0 / o, 2.95 / o, 36.1, 53.0, 8, C, Math.PI / 8), drum(3.12 / o, 3.12 / o, 46.0, 46.4, 8, C, Math.PI / 8), windows(8, 2.98, 38.6, 1.1, 4.4, K.GLASS, 0, 0.3, 0.2, 8), windows(8, 2.96, 48.2, 0.9, 1.3, K.GLASS, 0, 0.3, 0.16, 8));
  G.push(muqarnas(2.95, 4.2, 53.0, 56.0, 32, 8, C, 3), parapet(4.2, 56.0, 1.4, 24, 8, C));
  G.push(drum(2.75, 2.7, 56.1, 58.2, 32, C), drum(2.7, 2.62, 58.2, 67.6, 32, K.STRIPE), drum(2.72, 2.72, 58.1, 58.3, 32, C), drum(2.64, 2.64, 67.6, 69.4, 32, K.GREY), drum(2.7, 2.7, 69.4, 69.7, 32, C));
  G.push(muqarnas(2.62, 3.5, 69.7, 72.6, 26, 0, C, 3), parapet(3.5, 72.6, 1.3, 20, 0, C));
  // the open lantern: a slim dark core behind eight pairs of columns carrying arches
  G.push(drum(1.3, 1.3, 72.8, 81.6, 16, K.HOLE));
  for (const [x, z, a] of ring(8, 2.2)) { for (const s of [-0.24, 0.24]) G.push(at(drum(0.19, 0.17, 72.8, 78.6, 8, C), x + Math.cos(a) * s, 0, z - Math.sin(a) * s), at(drum(0.18, 0.34, 78.2, 79.0, 8, C), x + Math.cos(a) * s, 0, z - Math.sin(a) * s)); }
  for (const [x, z, a] of ring(8, 2.18, 0, Math.PI / 8)) G.push(at(frame(1.0, 6.0, 0.34, 0.3, C, 0.35), x * 0.97, 72.8, z * 0.97, a));
  G.push(drum(2.32, 2.36, 80.2, 81.6, 24, C), muqarnas(2.36, 3.05, 81.6, 83.6, 24, 0, C, 2), parapet(3.05, 83.6, 1.2, 18, 0, C));
  G.push(fluted([[1.95, 83.7], [1.95, 88.2], [2.0, 88.4]], 26, 0.07, K.GREENLIT), muqarnas(1.95, 2.3, 88.2, 89.2, 24, 0, C, 1));
  G.push(lathe([[1.72, 89.2], [1.3, 91.2], [0.95, 92.6], [0.85, 93.2], [1.0, 93.35], [0.92, 93.6], [1.2, 94.4], [1.38, 95.6], [1.38, 96.6], [1.2, 98], [0.8, 99.3], [0.4, 100], [0, 100.1]], 24, C));
  G.push(at(finial(4.4, K.BRONZE), 0, 99.7, 0));
  return lit(merge(G), [[0, 0.5], [14, 0.36], [31.5, 0.27], [32.6, 0.34], [35.95, 0.1], [36.05, 0.66], [45, 0.3], [53, 0.24], [55.9, 0.09], [56.05, 0.84], [64, 0.36], [69.6, 0.3], [72.5, 0.09], [72.7, 0.88], [79, 0.5], [81.6, 0.36], [83.5, 0.1], [83.7, 0.75], [88.3, 0.5], [89.2, 0.55], [92, 0.3], [100, 0.12], [104, 0.08]]);
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(saudi(), U.mat)); }
