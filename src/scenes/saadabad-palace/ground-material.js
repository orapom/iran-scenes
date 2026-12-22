// The ground's surface (one material for the whole terrain): vertex colours carry the land cover (park floor,
// lawns, the city round the complex, the bare Alborz slopes and their winter snow, set in terrain.js), and the shader
// breaks them up with world-space noise at three scales (patches of leaf litter and worn earth 20-40 m, clumps 3-6 m,
// grain under a metre), darker in hollows. A first look for pass 1: the park's real floor (ivy, leaf litter under the
// plane trees, lawns, bare earth on the paths' edges) comes with the trees in a later pass (PLAN.md).
import { MeshStandardMaterial } from 'three';

export const meta = {
  id: 'saadabad-palace/ground-material', name: { fa: 'سطح زمین', en: 'Ground surface' },
  kind: 'material', place: 'saadabad-palace', made: 'code',
  sources: ['places/saadabad-palace/NOTES.md#ground', 'places/saadabad-palace/refs/trees', 'places/saadabad-palace/refs/site-aerial'],
};

export function build() { return groundMaterial(); }

export function groundMaterial() {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp;
float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec2 p = vWp.xz;
  float big = gn(p / 31.0) * 0.6 + gn(p / 13.0) * 0.4;
  float mid = gn(p / 4.3) * 0.65 + gn(p / 1.9) * 0.35;
  float fine = gn(p * 1.7) * 0.5 + gn(p * 4.1) * 0.5;
  float d = vViewPosition.z;   // fade the small grain with distance (no sparkle far off)
  float k = 1.0 + (big - 0.5) * 0.34 + (mid - 0.5) * 0.22 * (1.0 - smoothstep(60.0, 220.0, -d)) + (fine - 0.5) * 0.14 * (1.0 - smoothstep(8.0, 40.0, -d));
  diffuseColor.rgb *= k;
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.92, 0.88, 0.80), smoothstep(0.55, 0.8, big) * 0.6); }`);
  };
  return m;
}
