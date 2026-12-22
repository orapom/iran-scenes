// Square floor bricks with wide earthy joints (photo c27).
import { brickMaps, wallMaterial, once, stainsIn } from './shared.js';
export const meta = {
  id: 'radkan-tower/floor-brick', name: { fa: 'آجر فرش کف', en: 'Floor bricks' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photo c27'],
};
export const TILE = { w: 1.12, h: 1.12 };
export function build(ctx) {
  return once(ctx, 'floorBrick', () => wallMaterial(brickMaps({ ...TILE, px: 512, seed: 51, mortar: [120, 104, 88], relief: 0.004, jit: 0.008, bevel: 0.009, worn: 0.4, grain: 0.12, fill: 0.2, stain: 0.55 }, (brick, r) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = 0.82 + r() * 0.3; brick((i + (j % 2) / 2) * 0.28 + 0.007, j * 0.28 + 0.007, 0.265, 0.265, [186 * v, 154 * v, 126 * v], 0.75 + r() * 0.25); }
  }), stainsIn(ctx)));
}
