// The doors' varnished pine, sun-worn at the foot (photos c27, c22, c04).
import { brickMaps, wallMaterial, once, stainsIn, softAt } from './shared.js';
export const meta = {
  id: 'radkan-tower/wood', name: { fa: 'چوب در', en: 'Door wood' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos c27, c22, c04'],
};
export function build(ctx) {
  return once(ctx, 'wood', () => wallMaterial(brickMaps({ w: 0.8, h: 0.8, px: 256, seed: 81, mortar: [158, 98, 52], relief: 0.002, worn: 0.1, grain: 0.05, fill: 1, stain: 0.2, jit: 0.0005, bevel: 0.0005 }, (brick, r) => {
    // the grain runs along v
    for (let i = 0; i < 90; i++) { const x = r() * 0.8, v = 0.82 + r() * 0.3 + softAt(i * 7, 3) * 0.1; brick(x, r() * 0.8, 0.002 + r() * 0.007, 0.3 + r() * 0.5, [166 * v, 104 * v, 56 * v], 0.5 + r() * 0.3); }
  }), stainsIn(ctx), { rough: 0.62 }));
}
