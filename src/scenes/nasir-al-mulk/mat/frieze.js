// The band along the top of the fronts (Nasir al-Mulk): small roses on cobalt between gold borders, without the
// writing it has on the building: laid where the text has not been read (./../tex/facade.js; the read ones: ../panel.js inscription())
import { triMat } from './tri.js';
import { friezeTexture } from '../tex/facade.js';

export const meta = {
  id: 'nasir-al-mulk/mat-frieze', name: { fa: 'نوار بالای نما', en: 'Frieze band' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r38', 'NOTES.md#inscriptions'], budget: { textures: '1 canvas' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(friezeTexture(), 1.6, { key: 'frieze', roughness: 0.38, sky: ctx.sky ?? 1, sy: 0.66 }); }
