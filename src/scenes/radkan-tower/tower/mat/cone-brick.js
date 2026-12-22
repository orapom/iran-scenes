// The cone's brickwork: flat courses, weathered, with deep dark joints and bricks worn back (photos c32, c05, c04).
import { brickMaps, wallMaterial, once, stainsOut } from './shared.js';
export const meta = {
  id: 'radkan-tower/cone-brick', name: { fa: 'آجرچینی گنبد رک', en: 'Cone brickwork' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c32, c05, c04'],
};
export const TILE = { w: 1.96, h: 0.96 };   // eight bricks, sixteen courses of 6 cm
export function build(ctx) {
  return once(ctx, 'coneBrick', () => wallMaterial(brickMaps({ ...TILE, px: 1024, py: 512, seed: 31, mortar: [150, 124, 94], relief: 0.02, jit: 0.006, bevel: 0.006, worn: 0.5, grain: 0.14, fill: 0.1, cav: 0.4, stain: 0.5 }, (brick, r) => {
    for (let j = 0; j < 16; j++) { let x = (j % 2) * 0.1225 + r() * 0.05; const x0 = x; while (x < x0 + TILE.w - 0.02) {
      let w = Math.min(0.245, x0 + TILE.w - x); if (r() < 0.2 && w > 0.2) w = 0.125; const v = 0.88 + r() * 0.22, k = r();
      const col = k < 0.2 ? [198 * v, 152 * v, 112 * v] : k < 0.45 ? [212 * v, 178 * v, 136 * v] : [206 * v, 168 * v, 126 * v];
      brick(x + 0.006, j * 0.06 + 0.008, w - 0.012, 0.046 - r() * 0.006, col, r() < 0.09 ? 0.25 + r() * 0.3 : 0.72 + r() * 0.28); x += w;
    } }
  }), stainsOut(ctx), { bump: 1.3 }));
}
