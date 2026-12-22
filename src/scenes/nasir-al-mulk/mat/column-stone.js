// The twelve columns' stone (Nasir al-Mulk): pale cream-grey limestone (r01, r06, r08), warm only where the sun or
// its bounce reaches it.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { stoneTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-column-stone', name: { fa: 'سنگ ستون‌ها', en: 'Column stone' }, kind: 'material', place: 'nasir-al-mulk',
  made: 'code', size: null, sources: ['SOURCES.md r01 r03 r06 r08'], budget: { textures: '1 canvas 512' },
};
let one = null;
export function build(ctx = {}) { return one ||= glassPatch(new MeshStandardMaterial({ map: stoneTexture(), vertexColors: true, roughness: 0.62, color: 0xeceff0 }), ctx.U || lightUniforms(), { key: 'stone' }); }
