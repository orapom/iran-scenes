// The grey-green, narrow-leaved tree of the grove, many-stemmed; not named by any source, so only its look is claimed.
import { alone } from './plant-parts.js';
export const meta = {
  id: 'tang-e-tikab/tree-grey', name: { fa: 'درخت خاکستری‌برگ', en: 'Grey-leaved weeping tree (acacia or olive-like, unnamed)' }, kind: 'tree', place: 'tang-e-tikab', made: 'code',
  size: { w: 5, d: 5, h: 5 }, sources: ['places/tang-e-tikab/research.md#trees-in-the-photos', 'mount-tange-tikab-of-kazerun-2.jpg'], budget: { tris: 12000 },
};
export const SPEC = { h: 5, r0: 0.15, lean: 0.2, stems: 2, trunk: 0.2, trunkLen: 0.6, limbs: 7, limbLen: 0.75, spread: 0.8, gnarl: 0.17, droop: 0.5, levels: 2, cell: 'fine', card: [0.8, 0.95], cards: 900, also: { share: 0.45, cell: 'frond', card: [0.75, 0.8] }, bark: [0.19, 0.15, 0.12], colors: [[0.52, 0.58, 0.46], [0.60, 0.66, 0.52], [0.45, 0.51, 0.40], [0.68, 0.72, 0.55]] };
export const SEEDS = [5, 17, 29, 43];
export const build = (ctx) => alone(ctx, 'tree-grey', SPEC, SEEDS[0]);
