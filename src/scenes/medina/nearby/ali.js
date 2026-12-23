// The mosque of Ali, at the north edge of the same plaza: a long narrow hall, 31 m by 10, under a row of seven white domes, the middle one
// larger, a flat strip before them on the north. Plan and domes from the satellite picture; walls, openings and heights are a guess (its shadow gives about 6 m).
import { Mesh } from 'three';
import { K } from '../../prophets-mosque/surface.js';
import { at, box, panel, frame, merge } from '../../prophets-mosque/kit.js';
import { dome, parapet } from './parts.js';
export const meta = {
  id: 'medina/ali', name: { fa: 'مسجد علی', en: 'Ali mosque' }, kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 31, d: 10.4, h: 10 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 12000 },
};
export const AT = [-478.2, 23.2];
export function ali() {
  const H = 6, G = [box(31, H, 10.4, 0, H / 2, 0, K.BASALT), ...parapet(-15.5, 15.5, -5.2, 5.2, H)]; for (let i = -3; i <= 3; i++) G.push(...dome(i * 4.15 + (Math.sign(i) * 0.4), H - 0.05, 1.7, i ? 1.95 : 2.7, i ? 0.35 : 0.8, i ? 0 : 16, 0.7));
  for (const s of [0, Math.PI]) for (let i = -3; i <= 3; i++) { const door = s && i === 0, w = door ? 2 : 1.4, sp = door ? 2.4 : 1.8, y = door ? 0 : 1.3; for (const g of [at(frame(w, sp, 0.3, 0.12, K.WHITE, 0.3), i * 4.15, y, 5.2), at(panel(w, sp, 0.05, door ? K.WOOD : K.GLASS, 0.3), i * 4.15, y, 5.2)]) G.push(at(g, 0, 0, 0, s)); }
  return at(merge(G), AT[0], 0, AT[1]);
}
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(), m = new Mesh(ali(), U.mat); m.position.set(-AT[0], 0, -AT[1]); return partRoot(U, m); }
