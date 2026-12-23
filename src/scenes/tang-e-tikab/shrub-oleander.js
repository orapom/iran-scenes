// Oleander (Nerium oleander) in the bed of the slot: recorded at Kazerun in 1825, the usual shrub of such stream beds in Fars; not seen in a photo of
// this gorge (inference). In late March it carries leaves only.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/shrub-oleander', name: { fa: 'خرزهره', en: 'Oleander' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 2.4, d: 2.4, h: 2.4 }, sources: ['places/tang-e-tikab/research.md#wild-plants-recorded-near-the-town'], budget: { tris: 12000 },
};
export const SPEC = { h: 2.3, r0: 0.05, lean: 0.35, stems: 7, trunk: 0.12, trunkLen: 0.75, limbs: 4, limbLen: 0.55, spread: 0.45, gnarl: 0.1, droop: 0.02, levels: 2, cell: 'euca', card: [0.42, 0.55], cards: 300, bark: [0.3, 0.27, 0.22], colors: [[0.20, 0.27, 0.13], [0.26, 0.32, 0.16], [0.16, 0.23, 0.11]] };
export const SEEDS = [5, 23];
export const build = (ctx) => alone(ctx, 'shrub-oleander', SPEC, SEEDS[0]);
