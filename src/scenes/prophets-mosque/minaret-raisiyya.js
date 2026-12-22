// The main minaret (al-Ra'isiyya) by the Green Dome, built up level by level from day09 (camera solved), tasnim16,
// min03 and dome01: a square shaft whose every face carries a knotted raised frame over a pointed niche, a small
// window on a corbelled balcony between slim corner columns, and a slit; a square balcony on hanging muqarnas with a
// pierced parapet; an octagonal shaft banded with red-brown chevrons; two railed balconies with a round shaft of small
// windows between them; an open lantern stage, a fluted cap, a little kiosk and the crescent.
import { Mesh, TorusGeometry } from 'three';
import { K, tag } from './surface.js';
import { at, box, slab, drum, panel, frame, muqarnas, parapet, rail, fluted, windows, finial, ring, lathe, merge, lit } from './kit.js';

export const meta = {
  id: 'prophets-mosque/minaret-raisiyya', name: { fa: 'منارهٔ رئیسیه', en: "The main minaret (al-Ra'isiyya)" }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 6.4, d: 6.4, h: 54.6 }, sources: ['places/prophets-mosque/NOTES.md#minarets'], budget: { tris: 45000 },
};

export function raisiyya() {
  const G = [], w = 4.94, r = w / 2, C = K.CREAM;
  G.push(slab(w, w, 0, 26.3, C), slab(w + 0.16, w + 0.16, 18.4, 18.6, C), slab(w + 0.14, w + 0.14, 22.95, 23.12, C), slab(w + 0.12, w + 0.12, 25.75, 25.9, C));
  for (let f = 0; f < 4; f++) {
    const face = [], a = f * Math.PI / 2;
    // the upper field: a raised double frame, its bars crossing in a loop over the pointed niche
    for (const s of [-1, 1]) {
      face.push(box(0.1, 2.35, 0.09, s * 1.12, 24.45, r + 0.05, C), box(0.1, 2.35, 0.09, s * 0.94, 24.45, r + 0.05, C));
      const b = box(0.1, 1.45, 0.09, 0, 0, 0, C); b.rotateZ(s * 0.86); b.translate(s * 0.52, 24.6, r + 0.06); face.push(b);
      const b2 = box(0.1, 1.2, 0.09, 0, 0, 0, C); b2.rotateZ(s * 0.86); b2.translate(s * 0.42, 24.98, r + 0.06); face.push(b2);
    }
    const loop = new TorusGeometry(0.22, 0.05, 4, 16); face.push(tag(at(loop, 0, 25.42, r + 0.07), C));
    face.push(box(2.34, 0.1, 0.09, 0, 25.66, r + 0.05, C));
    face.push(at(frame(1.0, 0.75, 0.1, 0.1, C, 0.25), 0, 23.2, r), at(panel(1.0, 0.75, 0.02, K.SHADE, 0.25), 0, 23.2, r + 0.005), at(frame(0.26, 0.26, 0.07, 0.08, C, 0.6, 4), 0, 23.75, r + 0.02));
    // the lower field: slim columns at the edges, the window on its corbelled balcony
    for (const s of [-1, 1]) face.push(at(drum(0.075, 0.075, 18.9, 22.7, 7, C), s * (r - 0.28), 0, r + 0.03), at(drum(0.13, 0.09, 18.62, 18.9, 7, C), s * (r - 0.28), 0, r + 0.03), at(drum(0.09, 0.13, 22.6, 22.9, 7, C), s * (r - 0.28), 0, r + 0.03));
    face.push(box(1.25, 4.2, 0.07, 0, 20.8, r + 0.02, C));
    face.push(at(panel(0.5, 1.15, 0.02, K.HOLE, 0.5, 5), 0, 21.2, r + 0.055), at(frame(0.5, 1.15, 0.1, 0.07, C, 0.5, 5), 0, 21.2, r + 0.05), box(0.46, 0.7, 0.03, 0, 21.5, r + 0.07, K.WOOD));
    for (let t = 0; t < 4; t++) { const bw = 0.35 + t * 0.21, y = 18.95 + t * 0.3; face.push(box(bw, 0.3, 0.14 + t * 0.15, 0, y + 0.15, r + (0.14 + t * 0.15) / 2, C)); for (let i = 0; i < 2 + t; i++) face.push(box(0.09, 0.24, 0.06, (i - (1 + t) / 2) * bw / (2 + t) * 1.02, y + 0.02, r + 0.17 + t * 0.15, C)); }
    face.push(box(1.1, 0.12, 0.74, 0, 20.2, r + 0.37, C), box(0.95, 0.62, 0.07, 0, 20.6, r + 0.68, K.PIERCE), box(1.12, 0.1, 0.12, 0, 20.95, r + 0.68, C));
    for (const s of [-1, 1]) { face.push(box(0.14, 0.95, 0.14, s * 0.5, 20.72, r + 0.66, C), box(0.07, 0.62, 0.6, s * 0.5, 20.6, r + 0.33, K.PIERCE)); face.push(at(lathe([[0.05, 0], [0.1, 0.07], [0.0, 0.24]], 6, C), s * 0.5, 21.18, r + 0.66)); }
    face.push(box(0.17, 0.95, 0.03, 0, 17.55, r + 0.01, K.HOLE));
    for (const g of face) { g.rotateY(a); G.push(g); }
  }
  // the square balcony
  G.push(muqarnas(r + 0.02, 3.05, 26.3, 28.0, 36, 4, C, 3), parapet(3.05, 28.0, 1.35, 16, 4, C));
  // the octagon and its chevrons
  G.push(drum(2.16, 2.16, 28.1, 30.35, 8, C, Math.PI / 8), drum(2.16, 2.12, 30.35, 34.6, 8, K.CHEVRON, Math.PI / 8), drum(2.12, 2.12, 34.6, 35.8, 8, C, Math.PI / 8), drum(2.24, 2.24, 34.62, 34.76, 8, C, Math.PI / 8), drum(2.24, 2.24, 30.2, 30.35, 8, C, Math.PI / 8));
  for (const [x, z, a] of ring(4, 2.0, 4)) G.push(at(panel(0.5, 1.2, 0.05, K.HOLE, 0.5, 5), x, 28.25, z, a), at(frame(0.5, 1.2, 0.1, 0.1, C, 0.5, 5), x, 28.25, z, a));
  // the octagonal second balcony
  G.push(muqarnas(1.98, 2.62, 35.8, 37.9, 32, 8, C, 3), drum(2.72 / 0.924, 2.72 / 0.924, 37.9, 38.05, 8, C, Math.PI / 8), rail(2.62, 38.05, 1.05, 24, 8));
  // the round shaft with doors and slits
  G.push(drum(1.75, 1.75, 38.05, 43.0, 24, C), drum(1.84, 1.84, 41.2, 41.32, 24, C), windows(8, 1.75, 39.8, 0.24, 0.75, K.HOLE, 0, 0.3), windows(4, 1.75, 38.1, 0.62, 1.55, K.WOOD, Math.PI / 8, 0, 0.07));
  G.push(windows(8, 1.79, 41.75, 0.36, 0.3, K.HOLE, Math.PI / 8, 0.6), muqarnas(1.75, 2.28, 42.7, 44.8, 24, 0, C, 3), drum(2.36, 2.36, 44.8, 44.95, 24, C), rail(2.25, 44.95, 1.0, 20));
  // the lantern stage, the ring lit green at night, the fluted cap and the kiosk
  G.push(drum(1.3, 1.3, 44.95, 47.1, 16, K.GREENLIT), windows(8, 1.3, 45.1, 0.42, 1.15, K.HOLE, 0, 0.35, 0.07), muqarnas(1.32, 1.72, 46.6, 47.7, 20, 0, C, 2), drum(1.76, 1.76, 47.7, 47.82, 24, C));
  G.push(fluted([[1.22, 47.82], [1.25, 49.4], [1.2, 50.0], [1.02, 50.5], [0.7, 50.8], [0.55, 50.86]], 24, 0.07, C));
  G.push(drum(0.52, 0.5, 50.8, 51.7, 8, C), windows(4, 0.5, 51.0, 0.3, 0.3, K.HOLE, 0, 0.3, 0), drum(0.62, 0.62, 51.7, 51.78, 8, C), drum(0.55, 0.1, 51.78, 52.2, 8, C));
  G.push(at(finial(2.6, K.BRONZE), 0, 52.1, 0));
  // the floodlights stand on each balcony: each tier is brightest at its foot (night04, night08)
  return lit(merge(G), [[0, 0.34], [14, 0.36], [26, 0.42], [28.05, 0.3], [28.1, 0.85], [31.5, 0.6], [35.8, 0.36], [38, 0.42], [38.06, 0.85], [41, 0.6], [44.8, 0.42], [45, 0.7], [47.8, 0.3], [47.85, 0.22], [55, 0.12]]);
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(raisiyya(), U.mat)); }
