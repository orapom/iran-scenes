// Dark round bitter-orange trees in rows by the entrance walk and the pool.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-citrus', name: { fa: 'نارنج', en: 'Bitter orange' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 3.6, d: 3.6, h: 3.6 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'taleghani-park-of-kazerun-2.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 3.5, r0: 0.11, lean: 0.06, trunk: 0.4, trunkLen: 0.62, limbs: 9, limbLen: 0.62, spread: 0.95, gnarl: 0.12, droop: 0.1, levels: 2, cell: 'citrus', card: [0.72, 0.72], cards: 620, bark: [0.17, 0.14, 0.11], colors: [[0.10, 0.17, 0.05], [0.13, 0.21, 0.06], [0.08, 0.14, 0.045], [0.16, 0.24, 0.07]] };
export const SEEDS = [13, 31];
export const build = (ctx) => alone(ctx, 'tree-citrus', SPEC, SEEDS[0]);
