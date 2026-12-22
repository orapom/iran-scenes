// The arcade wall between the north lodging and Shams-ol-Emareh: 22 deep round niches with tiled backs, and over each
// two tall pointed panels of flower vases in glazed tile (refs/x/f67; Map 2-29).
import { slab, plate, rect } from '../geo.js';
import { archPts } from '../paint.js';
import { alone } from '../alone.js';
import { bin, siteMaterials } from './kit.js';
import { put } from './atlas.js';
import { ARCADE } from './plan.js';

export const meta = {
  id: 'golestan-palace/arcade', name: { fa: 'دیوار طاق‌نماها', en: 'Arcade wall' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 90.6, d: 2.6, h: 9 }, sources: ['places/golestan-palace/NOTES.md#site-map', 'refs/x/f67.jpg'], budget: { tris: 14000 },
};
const W = 4.12, N = 22;
export function arcade(U, stone) {
  const M = siteMaterials(U, stone), B = bin(), n = archPts(0.72, 3.4, 0.001, 2.35, 12, 0.06), up = [1.08, 3.04].map((c) => archPts(c - 0.66, c + 0.66, 4.95, 6.9, 10, 0.16));
  const G = [put(slab(rect(0, W, 0, 8.5), [n, ...up], 0, 0.9), 'arcade'), put(plate(n, [], -0.85), 'arcade'), ...up.map((q) => put(plate(q, [], -0.14), 'arcade'))];
  for (let k = 0; k < N; k++) for (const g of G) B.add('tile', g.clone().translate(k * W, 0, 0));
  B.brick(0, N * W, 0, 8.5, -2.2, -0.88); B.box('pale', -0.1, N * W, 8.5, 8.64, -2.3, 0.3); B.box('zinc', -0.1, N * W, 8.64, 8.95, -2.3, 0.2);
  return B.group(M, ARCADE, meta.id);
}
export function build() { return alone((U, stone) => { const g = arcade(U, stone); g.position.set(-N * W / 2, 0, 0); g.rotation.y = 0; return g; }); }
