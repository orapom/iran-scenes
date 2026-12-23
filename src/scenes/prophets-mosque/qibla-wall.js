// The qibla (south) wall of the old hall inside (p2-ott02, p2-ott03, p2-raw03, p2-ott04), from the floor up: the long wooden case of books, near the mihrab low white marble with two rows of
// blue-lined arches instead; a course of white marble with dark red plates and roundels; then tiles: a blue border, a green band, border, the crimson band, border, green, border, and
// blue to the vaults, with round-headed windows and gilded consoles under the arches; in it the Ottoman mihrab. The bands are inscriptions in truth; they are
// plain grounds until the lettering is drawn as the original has it. At its east end the foot of the main minaret stands in the room: clad in marble and plaster here.
import { Mesh } from 'three';
import { O, oldSurface, dress } from './old/surface.js';
import { course, gbox } from './old/pieces.js';
import { ROW } from './old/rows.js';
import { bookcase, CASE } from './old/bookshelf.js';
import { HALL, ZQ, QIBLA_MIHRAB, POSTS, WCOL } from './old/layout.js';
import { at, box, merge, frame, panel } from './kit.js';
import { mihrab } from './mihrab.js';
export const meta = {
  id: 'prophets-mosque/qibla-wall', name: { fa: 'دیوار قبله', en: 'The qibla wall' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 85, d: 0.6, h: 9 }, sources: ['places/prophets-mosque/NOTES.md#qibla-courses', 'places/prophets-mosque/NOTES.md#old-hall-texts'], budget: { tris: 14000 },
};
export const WHITE_DADO = [QIBLA_MIHRAB - 7.6, QIBLA_MIHRAB + 7.6];
// the courses over `foot`: [row, height]
export const COURSES = [['marble', ROW.marble.h], ['border', 0.16], ['green', 0.80], ['border', 0.16], ['crimson', 1.05], ['border', 0.16], ['green', 0.72], ['border', 0.16], ['blue', 0.80], ['blue', 0.80], ['blue', 0.80], ['blue', 0.80]];
export function tiles(x0, x1, foot = CASE) { const G = []; let y = foot; for (const [r, h] of COURSES) { G.push(course(r, x0, x1, y, r === 'marble' ? 0.05 : 0, h)); if (r === 'marble') G.push(box(x1 - x0, 0.05, 0.10, (x0 + x1) / 2, y + h, 0.03, O.MARBLE), box(x1 - x0, 0.05, 0.12, (x0 + x1) / 2, y, 0.03, O.MARBLE)); y += h; } return G; }
export function qiblaWall(U) {
  const { x1 } = HALL, xw = HALL.x0, G = [], X1 = x1 - 0.2, m = QIBLA_MIHRAB, w = 1.3;
  // built facing +z with x turned about: X = -x, put in its place at the end
  const F = [], span = (a, b, f) => f(-b, -a); span(xw, m - w, (a, b) => F.push(...tiles(a, b))); span(m + w, X1, (a, b) => F.push(...tiles(a, b))); span(m - w, m + w, (a, b) => { let y = CASE; for (const [r, h] of COURSES) { if (y > 3.6) F.push(course(r, a, b, y, 0, h)); y += h; } });
  span(xw + 0.1, WHITE_DADO[0], (a, b) => F.push(bookcase(a, b))); span(WHITE_DADO[1], X1 - 0.2, (a, b) => F.push(bookcase(a, b)));
  for (const [p, q] of [[WHITE_DADO[0], m - w], [m + w, WHITE_DADO[1]]]) span(p, q, (a, b) => { const L = b - a, c = (a + b) / 2; F.push(box(L, CASE, 0.10, c, CASE / 2, 0.0, O.MARBLE), box(L, 0.18, 0.16, c, 0.09, 0.03, O.MARBLE), box(L, 0.05, 0.16, c, 1.10, 0.02, O.MARBLE)); const n = Math.round(L / 0.72); for (let i = 0; i < n; i++) for (const [y, h] of [[0.26, 0.50], [1.20, 0.42]]) for (const [t, k] of [[0.62, 0.022], [0.53, 0.010]]) F.push(at(frame(t - 0.04, h - (0.62 - t) / 2, k, 0.006, O.BLUE, 0.25, 8), a + (i + 0.5) * L / n, y + (0.62 - t) / 2, 0.05)); });
  // windows over the bands, consoles under the arches
  const C = [...POSTS.filter((q) => q.r === -2).map((q) => q.x), WCOL].sort((a, b) => a - b); for (let i = 0; i < C.length - 1; i++) { if (C[i + 1] - C[i] > 8 || C[i + 1] - C[i] < 2.5 || C[i + 1] > 39) continue; const x = -(C[i] + C[i + 1]) / 2; F.push(at(panel(1.0, 0.75, 0.02, O.DARK, 0, 12), x, 6.72, 0.01), at(frame(1.0, 0.75, 0.13, 0.10, O.BROWN, 0, 14), x, 6.72, 0), at(frame(1.26, 0.75, 0.04, 0.05, O.GOLD, 0, 14), x, 6.72, 0)); for (let j = -2; j <= 2; j++) F.push(box(0.025, 1.18, 0.04, x + j * 0.17, 7.30, 0.03, O.GOLD)); for (let j = 0; j < 6; j++) F.push(box(0.98, 0.02, 0.035, x, 6.86 + j * 0.17, 0.03, O.GOLD)); }
  for (const x of C) if (x > xw + 1 && x < 39) F.push(gbox(0.62, 0.10, 0.44, -x, 5.62, 0.2), gbox(0.50, 0.18, 0.34, -x, 5.48, 0.15), gbox(0.40, 0.20, 0.22, -x, 5.29, 0.1), gbox(0.28, 0.16, 0.12, -x, 5.11, 0.05), box(0.66, 0.06, 0.48, -x, 5.69, 0.2, O.PINK));
  G.push(at(merge(F), 0, 0, ZQ, Math.PI), box(X1 - xw, 9.6, 0.1, (xw + X1) / 2, 4.8, ZQ + 0.06, O.PLASTER)); G.push(mihrab(m, ZQ - 0.30, { d: 0.7, roof: false, struts: false }));
  return new Mesh(merge(G), oldSurface(U));
}
// alone: a piece of it
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), m = dress(oldSurface(U)); return partRoot(U, new Mesh(merge([...tiles(-3, 3), bookcase(-3, 3)]), m)); }
