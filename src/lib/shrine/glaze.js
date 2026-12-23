// The surface of glazed square tiles, drawn in the shader so that it stays sharp from half a metre: every tile set by hand, a hair out of
// true (so that the sky's mirror image breaks from tile to tile), its glaze a little paler or deeper, pooled and brushed unevenly; the
// thin joints with their dust, here and there a chipped corner showing the buff body. It thins out with distance, so a far wall is calm.
//   glaze(material, S, { w, h, tile: 0.2, joint: 0.0016, tilt: 0.007, vary: 1, chips: 1, relief: 1, gloss: 0.085 })   w, h: metres that uv 0..1 spans
import { Vector2, Color } from 'three';
export function glaze(m, S, o = {}) {
  const f = (v) => Number(v).toFixed(5), T = o.tile ?? 0.2, id = `glaze-${T}-${o.joint ?? 0}-${o.tilt ?? 0}-${o.vary ?? 1}-${o.chips ?? 1}-${o.w}-${o.h}-${o.relief ?? 1}-${o.gloss ?? 0}`;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uGlN = { value: S.U.noise }; sh.uniforms.uGlS = { value: new Vector2(o.w ?? 1, o.h ?? 1) }; sh.uniforms.uGlJ = { value: new Color(o.jointCol ?? '#8f887a') };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uGlN; uniform vec2 uGlS; uniform vec3 uGlJ; vec3 glT = vec3(0.5); float glJ = 0.0, glK = 1.0, glC = 0.0; vec2 glP, glQ; vec4 glA, glB;`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { glP = vMapUv * uGlS; vec2 c = glP / ${f(T)}, i = floor(c); glQ = c - i; float px = max(length(fwidth(glP)) * 0.7071, 1e-5); glK = 1.0 - smoothstep(0.004, 0.03, px);
          glT = fract(sin(vec3(dot(i, vec2(12.99, 78.23)), dot(i, vec2(39.35, 11.13)), dot(i, vec2(73.1, 27.9)))) * 43758.55);
          glA = texture2D(uGlN, glP * 0.37 + glT.xy * 7.0); glB = texture2D(uGlN, glP * 1.9 + glT.yz * 5.0);
          vec2 e = min(glQ, 1.0 - glQ) * ${f(T)}; float d = min(e.x, e.y) + (glB.b - 0.5) * 0.0007, jw = ${f((o.joint ?? 0.0016) / 2)};
          glJ = (1.0 - smoothstep(jw - px * 0.5, jw + px, d)) * min(1.0, jw * 2.4 / px);
          // a chipped corner or edge on about one tile in nine
          vec2 cp = vec2(glT.x > 0.5 ? 1.0 : 0.0, glT.y > 0.5 ? 1.0 : 0.0); float cr = length((glQ - cp) * ${f(T)}); glC = ${f(o.chips ?? 1)} * step(glT.z, 0.11) * (1.0 - smoothstep(0.0, 0.0012 + px, cr - 0.004 - 0.016 * glB.g * glT.x));
          // the glaze: tile by tile, and pooled and brushed within the tile
          float tone = 1.0 + ${f(o.vary ?? 1)} * ((glT.x - 0.5) * 0.17 + (glA.g - 0.5) * 0.26 * glK + (glB.b - 0.5) * 0.14 * glK);
          diffuseColor.rgb *= tone * mix(vec3(1.0), vec3(1.03, 1.0, 0.95) + (glT.y - 0.5) * vec3(-0.06, 0.02, 0.05), ${f(o.vary ?? 1)});
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.33, 0.24) * (0.8 + 0.5 * glB.b), min(1.0, glC));
          diffuseColor.rgb = mix(diffuseColor.rgb, uGlJ * (0.55 + 0.7 * glA.r), glJ * 0.85); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * (0.7 + 0.75 * glA.b) + 0.5 * glJ + 0.5 * min(1.0, glC), 0.04, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition); vec2 u = dFdx(glP), v = dFdy(glP); float det = u.x * v.y - v.x * u.y; vec3 tx = normalize((a * v.y - b * u.y) * sign(det) + 1e-9), ty = normalize((b * u.x - a * v.x) * sign(det) + 1e-9);
          vec4 n1 = texture2D(uGlN, glP * 1.3 + glT.zx * 3.0), n2 = texture2D(uGlN, glP * 5.0);
          vec2 w = (glT.xy - 0.5) * 2.0 * ${f(o.tilt ?? 0.011)} + (glQ - 0.5) * ${f((o.tilt ?? 0.007) * 0.9)} + (n1.ra - 0.5) * 0.02 * glK + (n2.ga - 0.5) * 0.012 * glK;
          vec2 e2 = glQ - 0.5; w += sign(e2) * step(vec2(0.5 - 0.0035 / ${f(T)}), abs(e2)) * 0.22 * glK;
          // the glaze stands a little proud where one colour meets the next
          if (glK > 0.01) { vec2 ts = 0.0012 / uGlS; vec3 lm = vec3(0.3, 0.59, 0.11); float l0 = dot(texture2D(map, vMapUv).rgb, lm); w += (vec2(dot(texture2D(map, vMapUv + vec2(ts.x, 0.0)).rgb, lm), dot(texture2D(map, vMapUv + vec2(0.0, ts.y)).rgb, lm)) - l0) * ${f(0.16 * (o.relief ?? 1))} * glK; }
          normal = normalize(normal + tx * w.x + ty * w.y); }`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n material.specularColor = vec3(${f(o.gloss ?? 0.085)});`);
  };
  m.customProgramCacheKey = () => id; return m;
}
