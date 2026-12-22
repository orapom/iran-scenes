// Buff brick, inside rooms (Nasir al-Mulk): the same brick in rooms and passages (less sky light)
import { triMat } from './tri.js';
import { brickTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-brick-in', name: { fa: 'آجر نخودی، درون', en: 'Buff brick, inside rooms' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r24 r30 r32'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(brickTexture(), 2.2, { key: 'brickin', roughness: 0.9, sky: 0.46 }); }
