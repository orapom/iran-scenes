// Plain running bond, flush pale mortar: the strips between the columns, the band where it was made good, and the walls inside
// (photos c27, c49, o06, c32).
import { brickMaps, wallMaterial, once, stainsOut, stainsIn } from './shared.js';
export const meta = {
  id: 'radkan-tower/plain-brick', name: { fa: 'آجرچینی ساده', en: 'Plain brickwork' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c27, c49, o06, c32'],
};
export const TILE = { w: 1.84, h: 0.912 };   // eight bricks, sixteen courses of 5.7 cm
const maps = (ctx) => once(ctx, 'plainMaps', () => brickMaps({ ...TILE, px: 1024, py: 1024, seed: 41, mortar: [206, 182, 150], relief: 0.012, jit: 0.004, bevel: 0.005, worn: 0.3, grain: 0.1, fill: 0.35, stain: 0.35 }, (brick, r) => {
  for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) {
    const v = 0.9 + r() * 0.2, k = r(), col = k < 0.16 ? [196 * v, 150 * v, 110 * v] : k < 0.4 ? [218 * v, 182 * v, 140 * v] : [208 * v, 166 * v, 125 * v];
    brick((i + (j % 2) / 2) * 0.23 + 0.006, j * 0.057 + 0.006, 0.218, 0.045, col, 0.78 + r() * 0.22);
  }
}));
export const build = (ctx) => once(ctx, 'plainBrick', () => wallMaterial(maps(ctx), stainsOut(ctx)));
export const inside = (ctx) => once(ctx, 'insideBrick', () => wallMaterial(maps(ctx), stainsIn(ctx), { color: 0xf2e6da }));
