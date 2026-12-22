// Mirror mosaic (aine-kari), as on the walls, vaults and domes inside the shrines: thousands of small pieces of
// mirror glass set in white plaster in geometric patterns, each piece at its own small tilt, so the surface breaks
// into glints that shift as one walks; between them the white (or pale) plaster lines of the pattern. Made in the
// shader from world position: facets of `facet` metres on a diamond lattice, the plaster lines every `cell` metres.
//
//   const m = mirrorMaterial(S, { facet: 0.035, cell: 0.42, tint: '#dfe6ee' });
import { MeshStandardMaterial, Color } from 'three';
import { shrineShared } from './context.js';

export const meta = {
  id: 'shared/mirror-mosaic', name: { fa: 'آینه‌کاری', en: 'Mirror mosaic' },
  kind: 'material', place: 'shared', made: 'code',
  sources: ['src/lib/shrine/README.md', 'places/imam-ali-shrine/NOTES.md#materials'],
};

export function mirrorMaterial(S, o = {}) {
  const m = new MeshStandardMaterial({ color: new Color(o.tint ?? '#e4e9ef'), metalness: 1, roughness: o.rough ?? 0.08, envMap: o.outdoor ? S.env.night : S.env.room, envMapIntensity: o.env ?? 1.15 });
  m.userData.shrineEnv = !!o.outdoor; m.userData.envDay = o.env ?? 1.3; m.userData.envNight = o.envNight ?? 1.3;   // indoors it keeps the room's own light, day and night
  const F = (o.facet ?? 0.035).toFixed(4), C = (o.cell ?? 0.42).toFixed(3), line = (o.line ?? 0.022).toFixed(3);
  const plaster = new Color(o.plaster ?? '#c9c6bd'), gold = o.gold ? new Color(o.gold) : null;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPlaster = { value: plaster }; sh.uniforms.uGlow = S.U.uGlow; sh.uniforms.uLamp = S.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\nvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\nvWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 uPlaster, uGlow; uniform float uLamp; varying vec3 vWp; varying vec3 vWn; vec3 mFac = vec3(0.5); float mLine = 0.0;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 aw = abs(normalize(vWn));
          vec2 p = (aw.x > aw.y && aw.x > aw.z) ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy);
          // the plaster lines of the pattern: squares turned 45 degrees with an eight-point star at each crossing
          vec2 c = p / ${C}; vec2 q = fract(c) - 0.5; vec2 r = vec2(q.x + q.y, q.x - q.y) * 0.7071;
          float dl = min(abs(abs(r.x) - 0.25), abs(abs(r.y) - 0.25));
          float ds = abs(max(abs(q.x), abs(q.y)) - 0.36);
          float px = length(fwidth(p)) / ${C};
          mLine = 1.0 - smoothstep(${line} * 0.5, ${line} * 0.5 + px * 1.5, min(dl, ds));
          mLine *= 1.0 - smoothstep(0.05, 0.2, px);
          // the facets
          vec2 fc = p / ${F}; vec2 fid = floor(vec2(fc.x + fc.y, fc.x - fc.y));
          mFac = fract(sin(vec3(dot(fid, vec2(12.99, 78.23)), dot(fid, vec2(39.35, 11.13)), dot(fid, vec2(73.1, 27.9)))) * 43758.55);
          float fk = 1.0 - smoothstep(0.25, 0.6, length(fwidth(p)) / ${F});
          mFac = mix(vec3(0.5), mFac, fk);
          diffuseColor.rgb *= 0.62 + 0.62 * mFac.z;
          ${gold ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${gold.r.toFixed(3)}, ${gold.g.toFixed(3)}, ${gold.b.toFixed(3)}), step(0.86, mFac.y) * 0.8);` : ''}
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 pw = (mFac - 0.5) * ${(o.tilt ?? 0.55).toFixed(2)}; vec3 pv = mat3(viewMatrix) * pw; normal = normalize(normal + pv - dot(pv, normal) * normal); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, 0.85, mLine);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(metalness, 0.0, mLine);')
      .replace('#include <opaque_fragment>', `diffuseColor.rgb = mix(diffuseColor.rgb, uPlaster, mLine);
        outgoingLight = mix(outgoingLight, uPlaster * (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + 0.18 * vec3(0.9)) , mLine * 0.85);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `shrine-mirror-${F}-${C}-${!!gold}`;
  return m;
}

export function build(ctx) { return mirrorMaterial(shrineShared(ctx)); }
