// Buff brick (Nasir al-Mulk): buff brick walls, piers and arcades, 22 x 5.5 cm bricks in pale joints
import { triMat } from './tri.js';
import { brickTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-brick', name: { fa: 'آجر نخودی', en: 'Buff brick' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r24 r25 r36'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(brickTexture(), 2.2, { key: 'brickw', wall: true, roughness: 0.9, sky: ctx.sky ?? 1 }); }
