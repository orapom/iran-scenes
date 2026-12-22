// Courtyard paving (Nasir al-Mulk): large pale limestone slabs
import { triMat } from './tri.js';
import { pavingTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-paving', name: { fa: 'سنگفرش حیاط', en: 'Courtyard paving' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r17 r20 r24 r36'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(pavingTexture(), 3.6, { key: 'paving', roughness: 0.75, sky: 1, color: 0xfff0d8 }); }
