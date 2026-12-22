// A broad-leaved tree of the terrace, still bare in late March.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-bare', name: { fa: 'درخت بی‌برگ آخر زمستان', en: 'Broad-leaved tree still bare in March' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 5, d: 5, h: 5.5 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'mount-tange-tikab-of-kazerun-6.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 5, r0: 0.14, lean: 0.12, stems: 2, trunk: 0.25, trunkLen: 0.6, limbs: 7, limbLen: 0.75, spread: 0.8, gnarl: 0.14, droop: 0.0, levels: 2, cell: 'twigs', card: [1.0, 1.3], cards: 240, bark: [0.36, 0.30, 0.23], colors: [[0.58, 0.49, 0.36], [0.66, 0.56, 0.42], [0.50, 0.43, 0.33]] };
export const SEEDS = [19];
export const build = (ctx) => alone(ctx, 'tree-bare', SPEC, SEEDS[0]);
