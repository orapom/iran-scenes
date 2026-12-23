// The mosque of Dhu al-Nurayn by the ring road in the south: a plain pale hall, 27 m by 16, with merlons and one dome in the middle. Plan and dome
// from the satellite picture, the height (about 9 m) from its shadow; the windows are a guess.
import { Mesh } from 'three';
import { K } from '../../prophets-mosque/surface.js';
import { at, box, panel, frame, merge } from '../../prophets-mosque/kit.js';
import { dome, parapet } from './parts.js';
export const meta = {
  id: 'medina/dhu-al-nurayn', name: { fa: 'مسجد ذوالنورین', en: 'Dhu al-Nurayn mosque' }, kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 27, d: 16.4, h: 14 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 7000 },
};
export const AT = [-163.8, 399.8];
export function dhuAlNurayn() {
  const H = 8.6, G = [box(27, H, 16.4, 0, H / 2, 0, K.CREAM), box(27.3, 0.8, 16.7, 0, 0.4, 0, K.GRANITE), ...parapet(-13.5, 13.5, -8.2, 8.2, H, K.CREAM), ...dome(1.6, H - 0.1, 0.3, 4.5, 1.0, 0, 0.8)];
  for (const [a, d, n, p] of [[0, 8.2, 6, 4.3], [Math.PI, 8.2, 6, 4.3], [Math.PI / 2, 13.5, 3, 4.8], [-Math.PI / 2, 13.5, 3, 4.8]]) for (let i = 0; i < n; i++) for (const g of [at(frame(1.5, 3.6, 0.25, 0.12, K.WHITE, 0.2), (i - (n - 1) / 2) * p, 1.8, d), at(panel(1.5, 3.6, 0.05, K.GLASS, 0.2), (i - (n - 1) / 2) * p, 1.8, d)]) G.push(at(g, 0, 0, 0, a));
  return at(merge(G), AT[0], 0, AT[1]);
}
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(), m = new Mesh(dhuAlNurayn(), U.mat); m.position.set(-AT[0], 0, -AT[1]); return partRoot(U, m); }
