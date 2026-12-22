// The twelve columns' stone (Nasir al-Mulk): a coarse-grained cream-grey limestone (r01, r02, r03, r11, r15), matt, its
// arrises a little polished by hands.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { stoneTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-column-stone', name: { fa: 'سنگ ستون‌ها', en: 'Column stone' }, kind: 'material', place: 'nasir-al-mulk',
  made: 'code', size: null, sources: ['SOURCES.md r01 r02 r03 r06 r11 r15'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= glassPatch(new MeshStandardMaterial({ map: stoneTexture(), vertexColors: true, roughness: 0.78, color: 0xf1efeb }), ctx.U || lightUniforms(), { key: 'stone3', soft: 1.1 }); }
