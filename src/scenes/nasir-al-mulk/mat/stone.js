// Dado and plinth stone (Nasir al-Mulk): pale limestone and marble of the dados, plinths, door frames and columns
import { triMat } from './tri.js';
import { stoneTexture } from '../tex.js';

export const meta = {
  id: 'nasir-al-mulk/mat-stone', name: { fa: 'سنگ ازاره', en: 'Dado and plinth stone' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r30 r38'], budget: { textures: '1 canvas 1024' },
};
// weathered: rain and hands have darkened it unevenly, damp rises at the foot, thin runs under the ledges (r30, r38)
const WORN = `{ vec2 q = vec2(tw + vWp.x * step(w.x, w.z), vWp.y); float a = texture2D(map, q * vec2(0.13, 0.09) + 0.31).g, b = texture2D(map, vec2(q.x * 0.9, q.y * 0.05)).g, d = texture2D(map, q * 0.37 + 0.6).r;
  float g = smoothstep(0.0, 0.42, vWp.y + 0.35 + (a - 0.72) * 1.6); c *= mix(vec3(0.72, 0.68, 0.63), vec3(1.0), g); c *= mix(vec3(0.88, 0.85, 0.80), vec3(1.07), smoothstep(0.66, 0.84, a * 0.6 + d * 0.4)); c *= 1.0 - 0.12 * smoothstep(0.80, 0.70, b) * step(w.y, 0.5); }`;
let one = null, floor = null;
// the same stone underfoot (steps, floors): its own material, as the scene lets one walk on whatever wears it
export function underfoot() { return floor ||= triMat(stoneTexture(), 1.5, { key: 'stone', roughness: 0.7, color: 0xf0e2cb, sky: 0.9 }); }
export function build(ctx = {}) { return one ||= triMat(stoneTexture(), 1.5, { key: 'stoneworn', roughness: 0.78, color: 0xf0e2cb, sky: ctx.sky ?? 1, tint: WORN }); }
