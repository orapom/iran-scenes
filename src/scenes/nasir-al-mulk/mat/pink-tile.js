// Rose-pink floral tiles (Nasir al-Mulk): cartouches of rose-pink and yellow flowers (the north iwan, the frieze bands)
import { triMat } from './tri.js';
import { floralTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-pink-tile', name: { fa: 'کاشی گل‌سرخی', en: 'Rose-pink floral tiles' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r19 r35 r37'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(floralTexture(), 1.2, { key: 'pink', roughness: 0.35, sky: ctx.sky ?? 1, tint: 'c = mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2))) * vec3(1.18, 0.86, 0.92), 0.45);' }); }
