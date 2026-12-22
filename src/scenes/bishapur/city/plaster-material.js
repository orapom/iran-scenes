// The complete city's plaster: gypsum and earth trowelled over rubble, kept up but lived with: splashed and worn at the
// foot, grey runs under the parapets, here and there a patch fallen off and the rubble showing (the rubble is the city's own,
// ../city-tex.js). Needs the attribute aH, a point's height over its own floor (geo.js).
import { stoneMat } from '../mats.js';
import { rubbleTex, RUBBLE_TILE } from '../city-tex.js';
import { stoneDetail, noiseTex } from '../tex.js';
export const meta = {
  id: 'bishapur/city-plaster', name: { fa: 'اندود گچ و خاک شهر', en: 'City plaster over rubble' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 4, d: 0, h: 4 }, sources: ['b049', 'b057', 'places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 2 },
};
export function townPlaster(detail, noise) {
  const m = stoneMat(detail, '#ece2cf', { scale: 0.7, roughness: 0.95, amp: 0.5, bump: 0.35, vertexColors: true, bounce: true }), base = m.onBeforeCompile, rt = rubbleTex(512);
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uRub = { value: rt.map }; sh.uniforms.uNse = { value: noise };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aH;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRub, uNse; varying float vH; float bare;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float along = vTP.x * 0.8192 - vTP.z * 0.5736, acr = vTP.x * 0.5736 + vTP.z * 0.8192; float s = abs(dot(vTN.xz, vec2(0.8192, -0.5736))) > 0.7 ? acr : along, wl = 1.0 - smoothstep(0.3, 0.6, abs(vTN.y));
        vec4 n1 = texture2D(uNse, vec2(s, vH) * 0.11 + floor(along * 0.05) * 0.13), n2 = texture2D(uNse, vec2(s, vH) * 0.6), n3 = texture2D(uNse, vec2(s * 0.55, vH * 0.05));
        float k = n1.r * 0.75 + n2.g * 0.3 + 0.16 * (1.0 - smoothstep(0.1, 1.1, vH));
        bare = smoothstep(0.735, 0.755, k) * wl * step(-0.5, vH);
        vec3 rub = texture2D(uRub, vec2(s, vH) / ${RUBBLE_TILE.toFixed(2)}).rgb; rub = mix(rub, vec3(dot(rub, vec3(0.34))), 0.55);
        float foot = (1.0 - smoothstep(0.0, 0.75, vH - n2.r * 0.35)) * wl, run = smoothstep(0.5, 0.8, n3.b) * smoothstep(1.2, 3.4, vH) * wl;
        diffuseColor.rgb *= (0.9 + 0.2 * n1.g) * (1.0 - 0.24 * foot) * (1.0 - 0.2 * run);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.0, 0.94, 0.85) * (0.45 + 0.75 * rub), bare);
        diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.70, 0.735, k) * (1.0 - bare) * wl * 0.6; }`);
  };
  m.customProgramCacheKey = () => 'bsp-town-plaster-3';
  return m;
}
export function build() { return townPlaster(stoneDetail(512), noiseTex(512)); }
