// The open ground of the quarter, between the houses, along the streets and round the car parks (drone frames v-vwb408k-105.2, -108.8; v-209IE-102): one material for all of it, made by place in the shader, so it never repeats.
import { MeshStandardMaterial } from 'three';
import { NOISE } from './houses.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/town-ground', name: { fa: 'زمین کوچه‌ها', en: 'The ground of the lanes' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1, d: 1, h: 0 },
  sources: ['drone frames v-vwb408k-105.2, v-vwb408k-108.8 (SOURCES.md)'], budget: { tris: 0, textures: 0 },
};
// the ground between the houses: trodden earth, dust, patches of old asphalt and concrete, oil and damp by the walls; no two square metres alike, from 0.1 to 30 m
export function townGround(o = {}) {
  const m = new MeshStandardMaterial({ color: '#8f8677', roughness: 1, ...o }); m.name = 'town-ground'; m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTg = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vTg; ${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vTg; float px = length(fwidth(p)), big = hn(p * 0.045) * 0.6 + hn(p * 0.13 + 7.0) * 0.4, as = smoothstep(0.5, 0.56, big + 0.09 * (hn(p * 0.9) - 0.5)); vec3 c = mix(diffuseColor.rgb, vec3(0.17, 0.165, 0.16), as * 0.55); c *= 0.74 + 0.5 * hn(p * 0.33 + 3.0);
        float n1 = 1.0 - smoothstep(0.15, 0.7, px), n2 = 1.0 - smoothstep(0.02, 0.09, px); c *= mix(1.0, 0.82 + 0.36 * hn(p * 2.1), n1); c *= mix(1.0, 0.78 + 0.44 * hh(floor(p * 22.0)), n2 * 0.55); c *= mix(1.0, 0.86 + 0.28 * hn(p * 11.0), n2);
        float cr = abs(hn(p * 0.55 + 20.0) - 0.5); c *= 1.0 - 0.4 * n2 * as * (1.0 - smoothstep(0.004, 0.012 + px, cr)); diffuseColor.rgb = c; }`); };
  m.customProgramCacheKey = () => 'alaeddin-town-ground'; return m;
}
export function build() { return townGround(); }
