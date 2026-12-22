// Still water in the park's pools: green-brown over a dark floor, small ripples that move, the sky's colour at a low
// angle, a little of the lamps' light by night.
import { MeshStandardMaterial, Color } from 'three';

export const meta = { id: 'pishkuh/pool-water', name: { fa: 'آب حوض‌ها', en: 'Pool water' }, kind: 'material', place: 'pishkuh', made: 'code', sources: ['places/pishkuh/NOTES.md#water-garden'] };
export function waterMaterial(U, color = '#5f7a70') {
  const m = new MeshStandardMaterial({ color, roughness: 0.16, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uSky = U.uSky ||= { value: new Color('#c3d0d8') };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform float uTime; uniform vec3 uSky;')
      .replace('#include <normal_fragment_begin>', `vec2 p = vWp.xz; float t = uTime; float fade = 1.0 / (1.0 + length(cameraPosition - vWp) * 0.03);
        vec2 s = vec2(cos(p.x * 5.1 + p.y * 2.3 + t * 1.7) + cos(p.x * 2.2 - p.y * 6.4 - t * 1.3) + 0.6 * cos(p.x * 11.0 + p.y * 9.0 + t * 2.6), cos(p.y * 5.7 - p.x * 1.9 + t * 1.5) + cos(p.y * 2.6 + p.x * 5.8 - t * 1.9) + 0.6 * cos(p.y * 12.0 - p.x * 8.0 + t * 2.2)) * 0.05 * fade;
        vec3 wn = normalize(vec3(s.x, 1.0, s.y)); vec3 normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr = pow(1.0 - clamp(dot(normalize(cameraPosition - vWp), wn), 0.0, 1.0), 4.0); diffuseColor.rgb *= 1.0 - fr * 0.7; totalEmissiveRadiance += uSky * (0.03 + 0.5 * fr);`);
  };
  return m;
}
export const build = () => waterMaterial({ uTime: { value: 0 } });
