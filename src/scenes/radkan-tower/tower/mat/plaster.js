// Old plaster: the pale coat left on the lost dome's foot (photos c24, c49), and the smooth buff cornice (c32).
import { brickMaps, wallMaterial, once, stainsOut, stainsIn } from './shared.js';
export const meta = {
  id: 'radkan-tower/plaster', name: { fa: 'گچ کهنه', en: 'Old plaster' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c24, c49, c32'],
};
const maps = (ctx) => once(ctx, 'plasterMaps', () => brickMaps({ w: 1.6, h: 1.6, px: 512, seed: 71, mortar: [188, 178, 166], relief: 0.005, worn: 0.5, grain: 0.14, fill: 1, stain: 0.5 }, (brick, r) => {
  // the courses show faintly through; a few flakes are gone
  for (let j = 0; j < 25; j++) for (let i = 0; i < 7; i++) if (r() < 0.8) { const v = 0.94 + r() * 0.1; brick((i + (j % 2) / 2) * 0.2286 + 0.006, j * 0.064 + 0.006, 0.216, 0.052, r() < 0.06 ? [150, 118, 94] : [196 * v, 186 * v, 174 * v], 0.3 + r() * 0.2); }
}));
export const build = (ctx) => once(ctx, 'plasterIn', () => wallMaterial(maps(ctx), stainsIn(ctx)));
const smooth = (ctx) => once(ctx, 'smoothMaps', () => brickMaps({ w: 1.6, h: 1.6, px: 256, seed: 72, mortar: [206, 174, 134], relief: 0.006, worn: 0.6, grain: 0.16, fill: 1, stain: 0.35 }, () => {}));
export const cornice = (ctx) => once(ctx, 'corniceClay', () => wallMaterial(smooth(ctx), stainsOut(ctx)));
