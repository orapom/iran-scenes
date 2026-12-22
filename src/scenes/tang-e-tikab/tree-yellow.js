// The one tall tree with yellow leaves in March 2024, beside the red cabin; its kind is not known.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-yellow', name: { fa: 'درخت زردبرگ کنار کلبه', en: 'Yellow-leaved tall tree by the cabins' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 9, d: 9, h: 16 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'mount-tange-tikab-of-kazerun-3.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 15.5, r0: 0.24, lean: 0.06, trunk: 0.35, trunkLen: 0.8, limbs: 9, limbLen: 0.36, spread: 0.72, gnarl: 0.12, droop: 0.4, levels: 2, cell: 'euca', card: [1.1, 1.35], cards: 1100, hang: true, bark: [0.50, 0.44, 0.36], colors: [[0.72, 0.60, 0.12], [0.80, 0.68, 0.16], [0.60, 0.54, 0.13], [0.52, 0.52, 0.16]] };
export const SEEDS = [73];
export const build = (ctx) => alone(ctx, 'tree-yellow', SPEC, SEEDS[0]);
