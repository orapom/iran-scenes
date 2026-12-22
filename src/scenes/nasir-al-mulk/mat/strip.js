// Pier strips (Nasir al-Mulk): a chain of pointed medallions on blue, on the piers between the arches (r14, r30)
import { triMat } from './tri.js';
import { stripTexture } from '../tex/facade.js';

export const meta = {
  id: 'nasir-al-mulk/mat-strip', name: { fa: 'نوار کاشی جرز', en: 'Pier tile strips' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r30 r38'], budget: { textures: '1 canvas' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(stripTexture(), 0.42, { key: 'strip', roughness: 0.38, sky: ctx.sky ?? 1, sy: 1.1 }); }
