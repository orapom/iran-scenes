// Spices, herbs, nuts and dried limes: heaps in trays stepping up from the lane, jars on the shelves, bunches hung over the door.
import { viewer, box, turned, shelves, tray, pick, cols, at, attic, scale } from './kit.js';
export const meta = {
  id: 'kazerun-bazaar/spices', name: { fa: 'ادویه و خشکبار', en: 'Spices and dried fruit' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 5, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#trades'], budget: { tris: 14000 },
};
const F = cols('#c8791c', '#8f2316', '#5b6b2c', '#d8b04a', '#6a4322', '#a8532a', '#e3cf96', '#39421f', '#b38a52', '#2d1c12', '#c9a83a', '#7a5a34');
export function stock(B, r, old = false) {
  const wood = old ? [0.36, 0.24, 0.15] : [0.62, 0.45, 0.28];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { if (i === 2 || i === 3) if (j === 2) continue; tray(B, -1.0 + i * 0.4, 0.05 + j * 0.24, 0.78 - j * 0.34, 0.37, 0.31, 0.16, wood, pick(r, F), 0.09); }
  for (const s of [-1, 1, 0]) shelves(B, s, 5, (x, y, z) => { const h = 0.17 + r() * 0.1, c = pick(r, F); turned(B, 'paint', x, y, z, [[0.01, 0], [0.09, 0], [0.1, 0.03], [0.1, h], [0.07, h + 0.03]], c, 12); turned(B, 'paint', x, y + h + 0.03, z, [[0.075, 0], [0.08, 0.04], [0.004, 0.045]], old ? wood : [0.55, 0.08, 0.06], 12); }, { col: wood, step: 0.26 });
  for (let i = 0; i < 9; i++) { const x = -1.1 + i * 0.275; for (let k = 0; k < 20; k++) B.of('leaf').bar([x + (r() - 0.5) * 0.03, 2.44, -0.03], [x + (r() - 0.5) * 0.17, 2.02 - r() * 0.16, -0.03 + (r() - 0.5) * 0.14], 0.006 + r() * 0.006, { col: pick(r, cols('#6d7440', '#8a7a4a', '#a33a22', '#c9b27a')), ...at(0) }); }
  if (!old) attic(B, r, { y: 2.56 });
  if (!old) { box(B, 'paint', 0.6, 0.16, -1.2, 1, 0.85, 0.5, [0.72, 0.7, 0.66]); box(B, 'metal', 0.6, 1.01, -1.2, 1.04, 0.02, 0.54, [0.62, 0.62, 0.61]); scale(B, 0.75, 1.03, -1.2); }
}
export const build = viewer(stock);
