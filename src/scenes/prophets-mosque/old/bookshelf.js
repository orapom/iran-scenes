// Shelves of the hall: the long wooden case under the tiles of the qibla wall, doors below, two shelves of books above (p2-ott03), and the low stand of books at the foot of a column (p2-ott02).
import { O, oldSurface, dress } from './surface.js';
import { box, merge } from '../kit.js';
import { quad } from './pieces.js';
export const meta = {
  id: 'prophets-mosque/old-bookshelf', name: { fa: 'قفسهٔ کتاب', en: 'Bookshelves' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 2.1, d: 0.45, h: 2 },
  sources: ['places/prophets-mosque/NOTES.md#qibla-courses'], budget: { tris: 200 },
};
export const CASE = 2.02;
// from x0 to x1, its back at z = 0, facing +z
export function bookcase(x0, x1) {
  const G = [], L = x1 - x0, c = (x0 + x1) / 2, n = Math.max(1, Math.round(L / 1.3)), w = L / n, d = 0.42;
  G.push(box(L, 1.10, d, c, 0.55, d / 2, O.WOOD), box(L, 0.10, d + 0.06, c, 0.05, d / 2 + 0.03, O.WOOD), box(L, 0.05, d + 0.05, c, 1.12, d / 2 + 0.02, O.WOOD), box(L, 0.03, d - 0.02, c, 1.50, d / 2, O.WOOD), box(L, 0.17, d, c, 1.89, d / 2, O.WOOD), box(L, 0.05, d + 0.08, c, CASE - 0.03, d / 2 + 0.04, O.WOOD), box(L, 0.9, 0.02, c, 1.5, 0.01, O.WOOD + 0.6));
  for (let i = 0; i <= n; i++) G.push(box(0.055, 1.90, d + 0.02, x0 + i * w, 0.95, d / 2, O.WOOD)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * w; for (const [y, h] of [[1.29, 0.30], [1.66, 0.30]]) G.push(quad(w - 0.07, h, O.BOOKS, x, y, d - 0.13, [x - w / 2, 0, x + w / 2, 1])); for (const s of [-1, 1]) G.push(box(w / 2 - 0.09, 0.86, 0.02, x + s * w / 4, 0.60, d + 0.01, O.WOOD + 0.14)); }
  return merge(G);
}
export function stand() { const G = [box(0.95, 0.05, 0.36, 0, 0.06, 0, O.WOOD), box(0.95, 0.03, 0.34, 0, 0.44, 0, O.WOOD), box(0.99, 0.04, 0.38, 0, 0.86, 0, O.WOOD)]; for (const s of [-1, 1]) G.push(box(0.04, 0.88, 0.36, s * 0.47, 0.44, 0, O.WOOD)); for (const y of [0.23, 0.61]) for (const s of [-1, 1]) { const q = quad(0.9, 0.30, O.BOOKS, 0, y, 0.10, [0, 0, 0.9, 1]); if (s < 0) q.rotateY(Math.PI); G.push(q); } return merge(G); }
// alone
import { Mesh } from 'three';
import { partU, partRoot } from '../surface.js';
import { at } from '../kit.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([bookcase(-2, 2), at(stand(), 0, 0, 1.6)]), dress(oldSurface(U)))); }
