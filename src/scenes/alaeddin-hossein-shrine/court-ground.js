// The paving of the court and the square, slab by slab with the shared ground (src/lib/ground.js, kind `slabs`, which was read off this very court: dh-court-paving-above):
// the material alone, laid on the floors of court.js. Here is what no rule can guess: where walls, ways and drains are, and that the square's stone is rosier than the court's.
import { MeshStandardMaterial } from 'three';
import { field } from '../../lib/ground/field.js';
import { groundMaterial } from '../../lib/ground/material.js';
import { shared } from './context.js';
import { pools } from './night-pools.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/court-ground', name: { fa: 'سنگ‌فرش صحن و میدان، سنگ به سنگ', en: 'The paving of the court and the square, slab by slab' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 86, d: 85, h: 0 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P24, paving)', 'reference photos dh-court-paving-above, bl07, bl08, mh-16, nd22 (SOURCES.md)'],
  budget: { tris: 0, textures: 4 },
};
// feet of walls and kerbs, [x, z] lines after plan.js: the front, mosque, tower's base, cabins and fence, the raised bed, the edge to the setts
const WALLS = [[[-14, 11.6], [-1.9, 11.6]], [[1.9, 11.6], [14.6, 11.6]], [[-14, 11.6], [-14, 5]], [[14.6, 11.6], [14.6, -8]], [[-27, 12], [-27, 34]], [[-28, 34.6], [-19, 34.6]], [[2.6, 34.6], [10.5, 34.6]], [[4.6, 38.9], [14.5, 38.9], [14.5, 45.6], [4.6, 45.6], [4.6, 38.9]], [[-28, 83.2], [34, 83.2]]];
// ways people take: from the street through the canopy to the iwan, across the front, to the mosque and the seminary
const PATHS = [{ line: [[2, 83], [-1, 62], [-5.5, 46], [-7.5, 37], [-5, 26], [-1, 16], [0, 11]], w: 3 }, { line: [[-12, 83], [-10, 60], [-7.5, 37]], w: 2.2, k: 0.8 }, { line: [[-1, 40], [0, 30], [0, 12]], w: 2, k: 0.8 }, { line: [[-22, 18], [-6, 17], [10, 19]], w: 2.4, k: 0.7 }];
const DRAINS = [[-6, 19.5, 1.1], [8.4, 26, 1.1], [-19, 21, 1.0]];   // round the gratings of court-things.js
// one warm buff; every tenth slab rosier, some cream, a few grey (bl08, nd22): [light, red, blue, how often]
const TONES = { tones: [[1, 1, 1, 7], [1.05, 0.995, 1.0, 3], [0.96, 1.0, 1.015, 1.6], [0.97, 1.045, 0.975, 1.8], [0.95, 1.075, 0.95, 0.9], [0.90, 0.985, 1.045, 0.8], [1.05, 1.01, 0.95, 1]] };
export function courtPaving(ctx, S) {
  const m = new MeshStandardMaterial({ envMap: S.env.day, envMapIntensity: 0.5 }); Object.assign(m.userData, { shrineEnv: true, envDay: 0.5, envNight: 0.6 });
  const g = groundMaterial(ctx, 'slabs', { material: m, slabs: TONES, joint: [0.0014, 0.0068], dirt: [0.21, 0.182, 0.152], field: field({ box: [-40, -8, 46, 86], walls: WALLS, paths: PATHS, drains: DRAINS }) }), was = g.onBeforeCompile, key = g.customProgramCacheKey();
  // rubbed to a dull polish in places, by the feet, not by the slab (mh-16); outside the fence the stone is a warmer, rosier buff (bl08 on the square: red to green 1.09, blue to green 0.93; in the court 1.05 and 0.94)
  g.onBeforeCompile = (sh, r) => { was.call(g, sh, r); sh.fragmentShader = sh.fragmentShader.replace('roughnessFactor = gdR;', '{ vec2 gp = texture2D(gdN, vGdW.xz * 0.37).rg; roughnessFactor = gdR * mix(0.66, 1.0, smoothstep(0.2, 0.8, gp.r * 0.6 + gp.g * 0.4)); } diffuseColor.rgb *= mix(vec3(1.0), vec3(1.035, 0.985, 0.955), smoothstep(34.3, 35.0, vGdW.z));'); };
  g.customProgramCacheKey = () => key + '-square'; return pools(g, S);
}
export function build(ctx) { return shared(ctx).M.paving; }
