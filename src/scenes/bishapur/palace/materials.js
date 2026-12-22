// The palace walls' core today: from afar the city's coursed-rubble texture; near by, where stones.js lays real
// stones on it, the texture fades to the gypsum mortar between them: grey, gritty, lumpy (f003, f029).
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
  const bounce = m.userData.bounce = { value: new Color(0, 0, 0) };   // the light off the ground, as on the stones (mats.js)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBounce = bounce;
    sh.uniforms.uGrit = { value: detail.map };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGrit; uniform vec3 uBounce; float palNear;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * 0.62;')
      .replace('#include <map_fragment>', `
        palNear = 1.0 - smoothstep(84.0, 100.0, length(vViewPosition));
        vec3 far = texture2D(map, vMapUv).rgb, g1 = texture2D(uGrit, vMapUv * 1.9).rgb, g2 = texture2D(uGrit, vMapUv * 0.37 + 0.3).rgb;
        diffuseColor.rgb *= mix(far, vec3(0.55, 0.5, 0.435) * (0.42 + 0.85 * g1 * g1) * (0.62 + 0.62 * g2) * mix(1.0, mix(0.4, 0.8, smoothstep(0.8, 0.97, (vec4(vNormal, 0.0) * viewMatrix).y)), smoothstep(0.2, 0.55, (vec4(vNormal, 0.0) * viewMatrix).y)), palNear);   // (between loose stones: dark gaps, f110)`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, palNear * 0.6));\n{ float mh = texture2D(uGrit, vMapUv * 1.9).g * 0.045 + texture2D(uGrit, vMapUv * 0.8 + 0.2).g * 0.07; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 gr = sign(dt) * (dFdx(mh) * r1 + dFdy(mh) * r2); normal = normalize(mix(normal, normalize(abs(dt) * normal - gr), palNear * (1.0 - smoothstep(8.0, 30.0, length(vViewPosition))))); }');
  };
  m.customProgramCacheKey = () => 'bsp-palace-rubble';
  return m;
}
export function build(ctx = {}) { return ctx.detail ? rubbleMat(ctx.detail) : new MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.96 }); }
