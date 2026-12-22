// The alleys' surface (Nasir al-Mulk): grey-buff paving blocks
import { triMat } from './tri.js';
import { alleyTexture } from '../tex/stone.js';

export const meta = {
  id: 'nasir-al-mulk/mat-alley', name: { fa: 'کف کوچه', en: 'Alley paving' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['NOTES.md#site'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build() { return one ||= triMat(alleyTexture(), 2.4, { key: 'alley', roughness: 0.95, sky: 0.9 }); }
