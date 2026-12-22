// The buff kahgel (mud-and-straw plaster) of the pavilion, the windcatcher and the garden's walls, and the warm night
// light other materials take (litPatch).
import { MeshStandardMaterial, Vector2 } from 'three';
import { HB, TOWER, ZF } from './layout.js';
import { shared } from './context.js';

export const meta = {
  id: 'dowlatabad-garden/kahgel', name: { fa: 'کاهگل عمارت و بادگیر', en: 'Kahgel plaster' }, kind: 'material', place: 'dowlatabad-garden', made: 'code',
  size: { w: 3, d: 0, h: 3 }, sources: ['places/dowlatabad-garden/NOTES.md', 'refs w01, c36 (colour sampled), c16 (close)'], budget: { tris: 1 },
};

// The kahgel walls: albedo and relief from the texture, AO from the vertex colour, and in the shader: big soft
// stains and darker repairs at the scale of metres, rain runs under every ledge, a damp, dusty band at the foot;
// by night the floodlights: warm fans thrown up from the ground at each pier, the porches and recesses lit warm from
// inside, the tower washed blue-violet (pink at its foot) as in the night photos.
export function kahgelMaterial(kah, U, noise, key = 'dg-kahgel') {
  const m = new MeshStandardMaterial({ map: kah.map, normalMap: kah.normalMap, normalScale: new Vector2(0.4, 0.4), roughness: 0.92, metalness: 0, vertexColors: true });
  m.color.setRGB(1.04, 1.07, 1.14);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol, uNight: U.uNight, tNoise: { value: noise }, uTower: { value: new Vector2(TOWER.x, TOWER.z) } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow; varying vec3 vWq; varying vec3 vNw;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz; vNw = normalize(mat3(modelMatrix) * objectNormal); vGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tNoise; uniform float uLamp, uNight; uniform vec3 uLampCol; uniform vec2 uTower; varying float vGlow; varying vec3 vWq; varying vec3 vNw; float gAO;')
      .replace('#include <color_fragment>', `
        gAO = vColor.r;
        {
          vec2 q = vec2(vWq.x + vWq.z, vWq.y);
          vec4 nz = texture2D(tNoise, q * 0.045);
          vec4 nf = texture2D(tNoise, q * 0.21);
          // broad tone: patches of older, greyer plaster and newer, pinker repairs
          diffuseColor.rgb *= 0.9 + 0.2 * nz.r;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.05, 0.98, 0.93), smoothstep(0.55, 0.7, nz.g));
          // rain runs: thin vertical streaks hanging from the cornice and the ledges
          float col = texture2D(tNoise, vec2(q.x * 0.9, 0.5)).a;
          float run = smoothstep(0.58, 0.75, col) * (0.5 + 0.5 * nf.b);
          float under = smoothstep(${(HB - 3.5).toFixed(2)}, ${(HB - 0.6).toFixed(2)}, vWq.y) * step(vWq.y, ${(HB - 0.55).toFixed(2)});
          diffuseColor.rgb *= 1.0 - 0.16 * run * under;
          // damp and dust at the foot of the walls
          diffuseColor.rgb *= mix(vec3(0.86, 0.84, 0.82), vec3(1.0), smoothstep(0.2, 1.4 + 0.5 * nz.b, vWq.y));
        }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= gAO; reflectedLight.directDiffuse *= mix(1.0, gAO, 0.5); reflectedLight.indirectSpecular *= gAO;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float dT = length(vWq.xz - uTower);
          float isTower = step(dT, 3.6) * step(${(HB + 0.1).toFixed(2)}, vWq.y);
          // the pavilion: floods at the foot of the piers throw warm fans up the walls; the top edge catches less
          float px = fract((vWq.x + vWq.z * 0.4) / 4.2) - 0.5;
          float fan = exp(-px * px * 10.0) * exp(-max(vWq.y, 0.0) / 6.5);
          float flood = 0.2 + 0.85 * fan + 0.3 * exp(-max(vWq.y, 0.0) / 2.2) - 0.08 * smoothstep(6.0, 8.5, vWq.y);
          float dd = max(abs(vWq.x) - 14.0, 0.0) + max(${(ZF - 14).toFixed(1)} - vWq.z, 0.0);
          vec3 warm = uLampCol * flood * gAO * gAO * mix(0.05, 1.0, exp(-dd / 5.0)) * mix(1.0, 0.3, step(60.0, vWq.z));   // the Sardar: only its lamps' spill
          // inside the porches and recesses: lamps
          warm += vec3(1.0, 0.62, 0.3) * vGlow * 1.3;
          // the windcatcher: pink-violet low, blue-violet up the vent stage, brightest on the side toward the garden
          float hy = clamp((vWq.y - 8.5) / 25.0, 0.0, 1.0);
          vec3 tc = mix(vec3(1.0, 0.42, 1.1), vec3(0.22, 0.4, 1.6), smoothstep(0.15, 0.5, hy));
          float face = 0.55 + 0.45 * max(0.0, vNw.z);
          vec3 tw = tc * (0.55 + 0.5 * smoothstep(0.45, 0.85, hy)) * face * gAO + vec3(0.55, 0.7, 1.6) * vGlow * 1.6;
          // the floodlit kahgel reads pale cream-gold, not orange (w47): the lit colour is the albedo drawn toward its grey
          vec3 alb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2))) * vec3(1.14, 1.0, 0.78), 0.4 * (1.0 - isTower));
          totalEmissiveRadiance += alb * mix(warm, tw, isTower) * uLamp * mix(1.75, 1.3, isTower);
        }`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// warm night light on any standard material (more near the ground)
export function litPatch(m, U, key, k = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uLamp: U.uLamp, uLampCol: U.uLampCol });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; uniform vec3 uLampCol; varying vec3 vWq;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * uLampCol * uLamp * ${(0.55 * k).toFixed(3)} * (0.35 + 0.9 * exp(-max(vWq.y, 0.0) / 5.0));`);
  };
  m.customProgramCacheKey = () => 'dg-lit-' + key;
}
export function build(ctx) { return shared(ctx).mat; }
