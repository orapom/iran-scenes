// Dado and plinth stone (Nasir al-Mulk): pale limestone and marble of the dados, plinths, door frames and columns
import { triMat } from './tri.js';
import { stoneTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-stone', name: { fa: 'سنگ ازاره', en: 'Dado and plinth stone' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r30 r38'], budget: { textures: '1 canvas 1024' },
};
let one = null, floor = null;
// the same stone underfoot (steps, floors): its own material, as the scene lets one walk on whatever wears it
export function underfoot() { return floor ||= triMat(stoneTexture(), 1.5, { key: 'stone', roughness: 0.7, color: 0xf0e2cb, sky: 0.9 }); }
export function build(ctx = {}) { return one ||= triMat(stoneTexture(), 1.5, { key: 'stone', roughness: 0.7, color: 0xf0e2cb, sky: ctx.sky ?? 1 }); }
