// Bakraei, the local citrus of Kazerun's plots: lower and wider than the bitter orange, lighter green, its short trunk forking low and
// leaning, the crown looser and lower to the ground (commons-20, -48; the journal paper, p. 606).
import { citrus, looks as base } from './orange.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/bakraei', name: { fa: 'درخت بکرایی', en: 'Bakraei citrus tree' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.4, d: 4.4, h: 3.6 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 145000 },
};
export const kinds = () => [citrus(205, { h: 3.7, w: 2.15, bare: 0.95, stems: 2, thick: 0.09, warm: 1.3, tint: [1.12, 1.12, 1.05], fruit: 26, shoots: 7, boughs: 26, twigs: 1900, size: 1 }), citrus(219, { h: 3.3, w: 1.95, bare: 0.8, stems: 3, thick: 0.07, warm: 1.4, tint: [1.18, 1.16, 1.06], fruit: 22, shoots: 6, boughs: 24, twigs: 1700, size: 1 })];
export const looks = { ...base, dist: [7, 19, 42], card: { ...base.card, name: 'bakraei', gloss: 0.26 } };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
