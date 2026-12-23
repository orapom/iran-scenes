// The mosque of Abu Bakr, north-west of Ghamamah: one square room of dark stone under one ribbed white dome, a small walled court to the east and a
// minaret at the north-east corner. Place, turn, dome and the minaret's shadow from the satellite picture; the height and the walls' openings are a guess.
import { Mesh } from 'three';
import { K } from '../../prophets-mosque/surface.js';
import { at, box, panel, frame, merge } from '../../prophets-mosque/kit.js';
import { dome, parapet, minaret } from './parts.js';
export const meta = {
  id: 'medina/abu-bakr', name: { fa: 'مسجد ابوبکر', en: 'Abu Bakr mosque' }, kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 19, d: 14, h: 18 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 7000 },
};
export const AT = [-482, 115.6, 0.26];
export function abuBakr() {
  const G = [box(12.6, 7, 12.6, 0, 3.5, 0, K.BASALT), ...parapet(-6.3, 6.3, -6.3, 6.3, 7), ...dome(0, 6.9, 0, 5.2, 1.2, 20)];
  for (let i = 0; i < 4; i++) for (const u of i === 1 ? [0] : [-3, 3]) for (const g of [at(frame(i === 1 ? 2 : 1.3, i === 1 ? 2.6 : 1.9, 0.3, 0.12, K.WHITE, 0.3), u, i === 1 ? 0 : 1.4, 6.3), at(panel(i === 1 ? 2 : 1.3, i === 1 ? 2.6 : 1.9, 0.06, K.WOOD, 0.3), u, i === 1 ? 0 : 1.4, 6.3)]) G.push(at(g, 0, 0, 0, i * Math.PI / 2));
  G.push(box(0.4, 2.6, 9, 9.6, 1.3, 1.0, K.BASALT), box(3.4, 2.6, 0.4, 8, 1.3, 5.4, K.BASALT), box(0.5, 0.16, 9.2, 9.6, 2.66, 1.0, K.WHITE), box(3.5, 0.16, 0.5, 8, 2.66, 5.4, K.WHITE), ...minaret(5.2, -6.6, 17)); return at(merge(G), AT[0], 0, AT[1], AT[2]);
}
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(), m = new Mesh(abuBakr(), U.mat); m.position.set(-AT[0], 0, -AT[1]); return partRoot(U, m); }
