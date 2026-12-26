// The materials of the palace: litPatch (warm floodlight at night on any standard material), the tile front (weathering,
// recesses that see less sky, floodlight fans, windows that glow) and the mirror mosaic.
import { MeshStandardMaterial, RGFormat, Vector2 } from 'three';
import { LAMPS } from './site/plan.js';
import { sharedUniforms } from './alone.js';

export const meta = {
  id: 'golestan-palace/materials', name: { fa: 'مصالح کاشی و آینه‌کاری', en: 'Tile and mirror-mosaic materials' }, kind: 'material', place: 'golestan-palace', made: 'code',
  size: { w: 1, d: 1, h: 1 }, sources: ['places/golestan-palace/NOTES.md'],
};
export function build() { return litPatch(new MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.6 }), sharedUniforms(), 'alone'); }

// the lanterns' warm pools of light at night, for the paving, lawns and leaves of the garden: standards along the outer
// edges of both walks every 16 m (./lamps.js) and pairs near the palace. GLSL: vec3 spill(world position) (x lamp colour)
// (east of the front garden: pools of light round the lamps of ./site/plan.js)
export const SPILL = /* glsl */`
  const vec2 LQ[${LAMPS.length}] = vec2[${LAMPS.length}](${LAMPS.map(([x, z]) => `vec2(${x.toFixed(1)}, ${z.toFixed(1)})`).join(', ')});
  float spill(vec3 p) {
    if (p.x > 37.0) { float s = 0.035; for (int i = 0; i < ${LAMPS.length}; i++) { vec2 q = p.xz - LQ[i]; float d = dot(q, q) + (p.y - 1.5) * (p.y - 1.5) * 0.5; s += exp(-d * 0.006) / (1.0 + d * 0.09); } return s; }
    float dz = mod(p.z + 6.0 + (p.x < 0.0 ? -2.5 : 0.0) + 8.0, 16.0) - 8.0, in_ = smoothstep(-66.0, -58.0, p.z) * smoothstep(20.0, 8.0, p.z);
    float dx = abs(p.x) - 10.75, d2 = dx * dx + dz * dz * mix(1.0, 0.0, 1.0 - in_) + (p.y - 1.2) * (p.y - 1.2) * 0.35;
    float a = in_ / (1.0 + d2 * 0.16);
    vec2 q = vec2(abs(p.x) - 5.6, p.z + 67.0); float b = 0.8 / (1.0 + dot(q, q) * 0.09 + p.y * p.y * 0.04);
    return a * exp(-d2 * 0.012) + b;
  }`;
export function spillPatch(m, U, key, k = 0.5) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 wq = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWq = (modelMatrix * wq).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;' + SPILL)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${k.toFixed(3)} * spill(vWq);`);
  };
  m.customProgramCacheKey = () => 'gp-spill-' + key;
  return m;
}

// lights the warm floodlights of the night on any standard material (more near the ground)
export function litPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.55 * k).toFixed(3)} * (0.35 + 0.9 * exp(-max(vWq.y, 0.0) / 5.0));`);
  };
  m.customProgramCacheKey = () => 'gp-lit-' + key;
  return m;
}

// sheets of numbers in the two channels that are read (glow and roughness; a normal's third number three.js works out): half the memory
const two = (...t) => { for (const x of t) if (x) x.format = RGFormat; };
export function facadeMaterial(map, normalMap, dataT, U) {
  two(normalMap, dataT);
  const m = new MeshStandardMaterial({ map, normalMap, roughnessMap: dataT, roughness: 1, metalness: 0, normalScale: new Vector2(1, 1) });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uLampCol: U.uLampCol, uNight: U.uNight, tNoise: { value: U.noise } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData, tNoise; uniform float uLamp, uNight; uniform vec3 uLampCol; varying vec3 vWq; float gAO; vec4 gD;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        gD = texture2D(tData, vMapUv);
        // weathering: broad dull patches and faded glaze
        vec4 nz = texture2D(tNoise, vWq.xy * 0.05);
        diffuseColor.rgb *= 0.86 + 0.24 * nz.r;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))), 0.12 * smoothstep(0.4, 0.8, nz.g));
        // the recesses see less sky
        float dep = clamp((-74.0 - vWq.z) / 0.9, 0.0, 1.0);
        gAO = 1.0 - 0.45 * dep;`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gAO; reflectedLight.indirectSpecular *= gAO;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // night: floodlights at the foot of every pier throw warm fans up the tile; the windows glow from inside
        float px = fract((vWq.x - 1.8) / 3.6) - 0.5;
        float fan = exp(-px * px * 14.0) * exp(-max(vWq.y, 0.0) / 7.5);
        float flood = 0.06 + 0.75 * fan + 0.3 * exp(-max(vWq.y, 0.0) / 2.5) + 0.12 * smoothstep(9.5, 12.4, vWq.y);
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * flood * 0.95;
        totalEmissiveRadiance += gD.r * vec3(1.0, 0.68, 0.36) * uLamp * (0.35 + 0.4 * nz.b);`);
  };
  m.customProgramCacheKey = () => 'gp-facade';
  return m;
}

// The mirror mosaic: thousands of small facets, each tilted its own way, flashing the bright garden and sky (by day)
// or the hall's warm lamps (by night) as the eye moves.
export function mirrorMaterial(map, dataT, U) {
  two(dataT);
  const m = new MeshStandardMaterial({ map, roughness: 0.4, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uNight: U.uNight, uSky: U.uSky, uGround: U.uGround });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData; uniform float uLamp, uNight; uniform vec3 uSky, uGround; varying vec3 vWq;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= 0.28; reflectedLight.directDiffuse *= 0.55;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec4 dd = texture2D(tData, vMapUv);
          float mir = dd.r, ang = dd.g * 6.2831;
          vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix));
          vec3 jit = normalize(nW + vec3(cos(ang), sin(ang * 1.7), sin(ang)) * 0.45);
          vec3 v = normalize(vWq - cameraPosition), rf = reflect(v, jit);
          // what a facet sees: the bright garden and sky out through the iwan (to the south, +z), else the dim hall
          float out_ = smoothstep(0.1, 0.7, rf.z) ;
          vec3 env = mix(uGround * 0.35, mix(uGround * 1.4, uSky * 1.6, smoothstep(-0.05, 0.35, rf.y)), out_);
          float spark = pow(max(0.0, 1.0 - abs(fract(dd.g * 37.0 + rf.x * 3.0 + rf.y * 2.0) - 0.5) * 2.0), 18.0);
          vec3 day = env * (0.18 + 1.5 * spark);
          vec3 lampC = vec3(1.0, 0.72, 0.4);
          vec3 nightC = lampC * (0.35 + 0.65 * smoothstep(-0.2, 0.6, rf.y)) * (0.5 + 3.0 * spark);
          totalEmissiveRadiance += mir * mix(day * (1.0 - uNight), nightC * 1.1, uLamp) * diffuseColor.rgb;
          totalEmissiveRadiance += (1.0 - mir) * diffuseColor.rgb * lampC * uLamp * 0.6;
        }`);
  };
  m.customProgramCacheKey = () => 'gp-mirror';
  return m;
}
// the other buildings of the grounds: one atlas of painted fronts; warm uplight near the ground and in the windows at night
export function siteMaterial(map, normalMap, dataT, U, o = {}) {
  two(normalMap, dataT);
  const m = new MeshStandardMaterial({ map, normalMap, roughnessMap: dataT, roughness: 1, metalness: 0, ...o });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: dataT }, uLamp: U.uLamp, uLampCol: U.uLampCol, uSky: U.uSky });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tData; uniform float uLamp; uniform vec3 uLampCol, uSky; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * (0.1 + 0.5 * exp(-max(vWq.y, 0.0) / 5.0)) + diffuseColor.rgb * mix(uSky, vec3(0.8, 0.72, 0.6), 0.5) * 0.2 * (1.0 - uLamp);   // light thrown back by the paving and the garden
        totalEmissiveRadiance += texture2D(tData, vMapUv).r * vec3(1.0, 0.68, 0.36) * uLamp * 0.4;`);
  };
  m.customProgramCacheKey = () => 'gp-site';
  return m;
}
