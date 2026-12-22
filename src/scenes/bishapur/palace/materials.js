// The palace walls' core today: from afar the city's coursed-rubble texture; near by, where stones.js lays real
// stones on it, the texture fades to the gypsum mortar between them: pale grey-buff, rough, pitted (f029, f110).
import { MeshStandardMaterial, Color } from 'three';
import { rubbleTex } from '../city-tex.js';

export const meta = {
  id: 'bishapur/palace-rubble', name: { fa: 'لاشه‌سنگ و گچ دیوارهای کاخ', en: 'Palace: rubble and gypsum mortar' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 2.4, d: 0, h: 2.4 },
  sources: ['f029', 'f110', 'b017', 'b049'],
  budget: { tris: 2 },
};

export function rubbleMat(detail) {
  const rt = rubbleTex(512), m = new MeshStandardMaterial({ color: new Color('#f6eee0'), map: rt.map, normalMap: rt.normalMap, roughness: 0.96, vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGrit = { value: detail.map };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGrit; float palNear;')
      .replace('#include <map_fragment>', `
        palNear = 1.0 - smoothstep(72.0, 90.0, length(vViewPosition));
        vec3 far = texture2D(map, vMapUv).rgb, g1 = texture2D(uGrit, vMapUv * 1.9).rgb, g2 = texture2D(uGrit, vMapUv * 0.37 + 0.3).rgb;
        diffuseColor.rgb *= mix(far, vec3(1.22, 1.12, 0.98) * (0.55 + 0.75 * g1 * g1) * (0.62 + 0.6 * g2), palNear);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, palNear * 0.6));');
  };
  m.customProgramCacheKey = () => 'bsp-palace-rubble';
  return m;
}
export function build(ctx = {}) { return ctx.detail ? rubbleMat(ctx.detail) : new MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.96 }); }
