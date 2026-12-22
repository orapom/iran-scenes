// Tall eucalyptus with a pale bare trunk and a thin crown, named by the broadcaster's report of 2018.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-eucalyptus', name: { fa: 'اکالیپتوس', en: 'Eucalyptus' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 8, d: 8, h: 15 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'taleghani-park-of-kazerun-4.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 14, r0: 0.27, lean: 0.1, trunk: 0.45, trunkLen: 0.78, limbs: 8, limbLen: 0.36, spread: 0.6, gnarl: 0.1, droop: 0.35, levels: 2, cell: 'euca', card: [1.15, 1.45], cards: 620, hang: true, bark: [0.55, 0.47, 0.37], colors: [[0.42, 0.50, 0.28], [0.50, 0.57, 0.32], [0.36, 0.44, 0.26]] };
export const SEEDS = [41, 59];
export const build = (ctx) => alone(ctx, 'tree-eucalyptus', SPEC, SEEDS[0]);
