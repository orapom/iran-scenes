// The weeping tree with feathery leaves that stands everywhere in the park; read from photos as the pepper tree, probable.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-pepper', name: { fa: 'درخت فلفلی (به احتمال زیاد)', en: 'Pepper tree, Schinus molle (probable)' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 6, d: 6, h: 6 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'mount-tange-tikab-of-kazerun-6.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 6, r0: 0.17, lean: 0.16, trunk: 0.3, trunkLen: 0.74, limbs: 11, limbLen: 0.55, spread: 0.8, gnarl: 0.24, droop: 0.3, levels: 2, cell: 'pepper', card: [0.5, 0.74], cards: 1150, hang: true, also: { share: 0.62, cell: 'frond', card: [0.78, 0.8], hang: false }, bark: [0.17, 0.125, 0.09], colors: [[0.60, 0.68, 0.44], [0.68, 0.74, 0.48], [0.53, 0.60, 0.40], [0.80, 0.84, 0.42]] };
export const SEEDS = [11, 23, 37, 53, 71];
export const build = (ctx) => alone(ctx, 'tree-pepper', SPEC, SEEDS[0]);
