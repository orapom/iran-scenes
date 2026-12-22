// Spandrel tiles (Nasir al-Mulk): blue and rose scrolls on pale gold, over the arches of every front (r14)
import { triMat } from './tri.js';
import { spandrelTexture } from '../tex/facade.js';

export const meta = {
  id: 'nasir-al-mulk/mat-spandrel', name: { fa: 'کاشی لچکی', en: 'Spandrel tiles' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r22 r38'], budget: { textures: '1 canvas' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(spandrelTexture(), 1.6, { key: 'spandrel', roughness: 0.38, sky: ctx.sky ?? 1 }); }
