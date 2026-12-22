// The narrow dark cypress beside the gate.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-cypress', name: { fa: 'سرو', en: 'Cypress' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 2.6, d: 2.6, h: 10 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'tange-tikab-of-kazerun-4.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 9.5, r0: 0.16, lean: 0.0, trunk: 0.04, trunkLen: 0.98, limbs: 26, limbLen: 0.13, spread: 0.55, gnarl: 0.05, droop: 0, levels: 1, cell: 'cypress', card: [0.95, 1.5], cards: 420, bark: [0.2, 0.15, 0.12], colors: [[0.075, 0.115, 0.045], [0.10, 0.145, 0.055], [0.06, 0.095, 0.04]] };
export const SEEDS = [7];
export const build = (ctx) => alone(ctx, 'tree-cypress', SPEC, SEEDS[0]);
