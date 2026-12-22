// The dark little trees growing out of the rock above the cave; almond or hawthorn, not certain.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/shrub-almond', name: { fa: 'درختچهٔ سنگلاخ', en: 'Shrub of the rocks (wild almond or hawthorn)' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 3, d: 3, h: 2.6 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'tikab-cave-of-kazerun-2.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 2.4, r0: 0.07, lean: 0.3, stems: 4, trunk: 0.15, trunkLen: 0.7, limbs: 5, limbLen: 0.6, spread: 0.7, gnarl: 0.2, droop: 0.1, levels: 2, cell: 'fine', card: [0.45, 0.5], cards: 420, bark: [0.2, 0.16, 0.13], colors: [[0.25, 0.30, 0.12], [0.31, 0.36, 0.15], [0.20, 0.25, 0.10]] };
export const SEEDS = [3, 47];
export const build = (ctx) => alone(ctx, 'shrub-almond', SPEC, SEEDS[0]);
