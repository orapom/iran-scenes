// Rusty iron: the tie rods, hinges and bolts (photo o06).
import { brickMaps, wallMaterial, once, stainsIn } from './shared.js';
export const meta = {
  id: 'radkan-tower/iron', name: { fa: 'آهن زنگ‌زده', en: 'Rusty iron' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photo o06'],
};
export function build(ctx) {
  return once(ctx, 'iron', () => { const m = wallMaterial(brickMaps({ w: 0.4, h: 0.4, px: 64, seed: 91, mortar: [78, 52, 38], relief: 0.002, worn: 0.5, grain: 0.3, fill: 1, stain: 0.6 }, () => {}), stainsIn(ctx), { rough: 0.7 }); m.metalness = 0.35; return m; });
}
