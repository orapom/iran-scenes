// Haft-rangi tile panels (Nasir al-Mulk): framed panels of painted glazed tiles, blue, rose-pink and yellow flowers on white (spandrels, pishtaq faces, ghorfeh)
import { triMat } from './tri.js';
import { panelTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-haft-rangi', name: { fa: 'کاشی هفت‌رنگ', en: 'Haft-rangi tile panels' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r17 r22 r23 r35 r37 r38'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(panelTexture(), 1.2, { key: 'haft', roughness: 0.35, sky: ctx.sky ?? 1, tint: 'c = mix(c, c * vec3(1.06, 0.94, 1.0), 0.5);' }); }
