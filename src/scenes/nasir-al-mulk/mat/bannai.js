// Banna'i glazed brick (Nasir al-Mulk): glazed brick ends in lozenges and square-kufic knots (arch frames, arcade vaults, turret shafts)
import { triMat } from './tri.js';
import { bannaiTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-bannai', name: { fa: 'معقلی (بنایی)', en: 'Banna\'i glazed brick' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r24 r25 r26 r32'], budget: { textures: '1 canvas 1024' },
};
let one = null;
export function build(ctx = {}) { return one ||= triMat(bannaiTexture(), 1.6, { key: 'bannai', roughness: 0.5, sky: ctx.sky ?? 1 }); }
