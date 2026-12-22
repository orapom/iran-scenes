// One brick's own surface, without joints: for the bricks that are real blocks (arches, rosettes, lattice, mouldings, rough
// bricks on the cone, steps), and the fired clay round the doors.
import { brickMaps, wallMaterial, once, stainsOut, stainsIn } from './shared.js';
export const meta = {
  id: 'radkan-tower/loose-brick', name: { fa: 'آجر تکی', en: 'Single bricks' }, kind: 'material', place: 'radkan-tower', made: 'code',
  sources: ['places/radkan-tower/NOTES.md#materials-and-details-photos', 'photos a04, o07'],
};
const maps = (ctx) => once(ctx, 'looseMaps', () => brickMaps({ w: 0.5, h: 0.5, px: 256, seed: 61, mortar: [212, 170, 128], relief: 0.006, worn: 0.4, grain: 0.2, fill: 1, stain: 0.4 }, () => {}));
export const build = (ctx) => once(ctx, 'looseBrick', () => wallMaterial(maps(ctx), stainsOut(ctx)));
export const inside = (ctx) => once(ctx, 'looseInside', () => wallMaterial(maps(ctx), stainsIn(ctx)));
