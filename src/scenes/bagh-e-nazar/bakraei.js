// Bakraei, the local citrus of Kazerun's plots: lower and wider than the bitter orange, lighter green, its short trunk forking low and
// leaning, the crown looser and lower to the ground (commons-20, -48; the journal paper, p. 606).
import { citrus } from './orange.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/bakraei', name: { fa: 'درخت بکرایی', en: 'Bakraei citrus tree' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.4, d: 4.4, h: 3.6 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 145000 },
};
export const kinds = () => [citrus(205, { h: 3.7, w: 2.15, bare: 0.95, stems: 2, thick: 0.09, warm: 1.5, dark: 1.25, leaf: 0.095, fruit: 26 }), citrus(219, { h: 3.3, w: 1.95, bare: 0.8, stems: 3, thick: 0.07, warm: 1.7, dark: 1.35, leaf: 0.09, fruit: 22 })];
export const looks = { leaf: { gloss: 0.11, through: 0.42, under: 0.4 }, bark: 'orange', sway: 0.06, flutter: 0.009, dist: [6.8, 16, 38, 60] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
