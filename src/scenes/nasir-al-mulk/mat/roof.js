// Kahgel roofs (Nasir al-Mulk): straw-mud plaster over the vaults and flat roofs
import { triMat } from './tri.js';
import { roofTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-roof', name: { fa: 'بام کاهگلی', en: 'Kahgel roofs' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r20 r23 r26'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(roofTexture(), 4, { key: 'roof', roughness: 0.95, sky: 1 }); }
