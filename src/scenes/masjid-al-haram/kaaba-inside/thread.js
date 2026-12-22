// Gold and silver thread on black silk: what is bright on the picture is metal and stands proud. The threads are couched
// over cotton padding, so the letters are round in section: the relief is read from the picture itself, softened (its own
// smaller mip levels), and bent into the normal; close by, the diagonal stitches catch the light one by one.
// By day the sun and the sky make the sheen; at night the glints of the lamps on the roof's edge, which move with the eye.
import { MeshStandardMaterial, Color, Mesh, PlaneGeometry } from 'three';
import { asM } from './context.js';
import { embroidery } from './belt-tex.js';

export const meta = {
  id: 'masjid-al-haram/thread', name: { fa: 'گلابتون زر و سیم', en: 'Raised gold and silver thread' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 2, d: 0.01, h: 2 }, sources: ['places/masjid-al-haram/notes/kiswa.md'], budget: { tris: 2 },
};

export function thread(M, tex, o = {}) {
  const m = new MeshStandardMaterial({ map: tex, roughness: 0.34, metalness: 1, envMap: M.env.day, envMapIntensity: 1.1, alphaTest: 0.5, ...o });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = M.U.uLamp; sh.uniforms.uPx = { value: [tex.image.width, tex.image.height] };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uLamp; uniform vec2 uPx;
      float kIn(vec2 p, float l) { vec3 c = textureLod(map, p, l).rgb; return smoothstep(0.01, 0.42, max(c.r, c.b)); }
      float kMetal(vec2 p, float l) { vec3 c = textureLod(map, p, l).rgb; return min(1.0, max(c.r, c.b) * 1.35); }
      float kPad(vec2 p, float l) { return kMetal(p, max(l, 1.2)) * 0.35 + kMetal(p, max(l, 3.1)) * 0.65; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 kDx = dFdx(vMapUv), kDy = dFdy(vMapUv); vec2 kPx = vMapUv * uPx; float kTex = max(length(kDx * uPx), length(kDy * uPx)), kL = max(0.0, log2(kTex));
        float kM = smoothstep(0.04, 0.2, max(diffuseColor.r, diffuseColor.b)), kShine = 0.34;
        float kNear = 1.0 - smoothstep(0.25, 0.8, kTex), kSt = sin((kPx.x + kPx.y * 0.8) * 1.25) * kNear;          // the stitches
        diffuseColor.rgb *= mix(1.0, mix((0.36 + 0.78 * smoothstep(0.2, 0.86, kIn(vMapUv, max(kL, 0.9)))) * (1.0 + 0.24 * kSt), 1.65, smoothstep(0.7, 2.6, kTex)), kM);   // far off only the gold as a whole counts`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.95, roughness + 0.1 * kSt, kM);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kM * 0.8;')
      .replace('#include <normal_fragment_maps>', `
        { float kA = 1.0 - smoothstep(1.5, 5.0, kTex);
          if (kA > 0.0) { vec2 s = vec2(1.2) / uPx * exp2(max(kL, 0.0));
            vec2 kG = vec2(kPad(vMapUv + vec2(s.x, 0.0), kL) - kPad(vMapUv - vec2(s.x, 0.0), kL), kPad(vMapUv + vec2(0.0, s.y), kL) - kPad(vMapUv - vec2(0.0, s.y), kL)) * 3.4 * kA;
            diffuseColor.rgb *= 1.0 + clamp(-kG.y * 0.8 - kG.x * 0.3, -0.6, 0.6) * kM; diffuseColor.rgb *= mix(1.0, 0.42 + 0.9 * smoothstep(0.34, 0.86, kPad(vMapUv, kL)), kA * kM);     // the light of the sky from above, the shade under each thread
            vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); float kD = kDx.x * kDy.y - kDx.y * kDy.x;
            if (abs(kD) > 1e-14) { vec3 kT = normalize((q0 * kDy.y - q1 * kDx.y) / kD), kB = normalize((q1 * kDx.x - q0 * kDy.x) / kD);
              vec3 kN = normal; normal = normalize(normal - kT * kG.x - kB * kG.y + (kT * 0.7 + kB * 0.5) * kSt * 0.17 * kM);
              // under the lamps on the roof's edge, high before the face at both sides: each thread throws back its own glint
              vec3 kV = normalize(vViewPosition), kU = normalize(vec3(viewMatrix[1].xyz)), kR = cross(kU, kN);
              float kH = pow(max(dot(normal, normalize(normalize(kN + kR * 0.8 + kU * 0.5) + kV)), 0.0), 26.0) + pow(max(dot(normal, normalize(normalize(kN - kR * 0.8 + kU * 0.5) + kV)), 0.0), 26.0);
              kShine = mix(0.34, 0.15 + 0.75 * kH, kA); } } }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * kM * diffuseColor.rgb * kShine;');
    // the picture is sampled in a function above main(): its declaration has to come first
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_pars_fragment>', '').replace('#include <common>', '#include <common>\n#include <map_pars_fragment>');
  };
  m.customProgramCacheKey = () => 'mah-thread5'; M.envMats.push(m); return m;
}
// alone: a sample of the sheet
export function build(x) { const m = new Mesh(new PlaneGeometry(2.56, 2.08), thread(asM(x), embroidery(0.5))); m.position.y = 1.1; m.material.color = new Color(1, 1, 1); return m; }
