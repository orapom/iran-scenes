// The dark pines of the park's north-west half: read from their pointed, ragged shadows on the satellite picture; Tehran pine (Pinus eldarica) is the usual
// park pine here, so the kind is probable, not proved. A straight trunk bare below, short level limbs, tufts of dark needles.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-pine', name: { fa: 'کاج (به احتمال زیاد کاج تهران)', en: 'Pine (probably Pinus eldarica)' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 5.4, d: 5.4, h: 9.5 }, sources: ['places/tang-e-tikab/NOTES.md#north-west-half-and-promenade'], budget: { tris: 12000 },
};
export const SPEC = { h: 9, r0: 0.17, lean: 0.05, trunk: 0.2, trunkLen: 0.96, limbs: 24, limbLen: 0.26, spread: 1.25, gnarl: 0.08, droop: 0.1, levels: 1, cone: 0.72, cell: 'needles', card: [0.95, 0.95], cards: 720, bark: [0.19, 0.14, 0.11], colors: [[0.10, 0.155, 0.065], [0.13, 0.19, 0.075], [0.075, 0.125, 0.055], [0.16, 0.215, 0.085]] };
export const SEEDS = [19, 41, 67];
export const build = (ctx) => alone(ctx, 'tree-pine', SPEC, SEEDS[0]);
