// The light in cut signs: wraps any of the palaces' stone materials (tachara-stone.js and the like) for the skins of wedges.js. The stone goes on as it is, grain and stain and all;
// each face of a groove leans by aTilt, and the deeper it lies the less sky it sees (aDeep) and the more dust it holds. From afar both fade, so a page of signs is calm at 20 m.
import { MeshStandardMaterial } from 'three';

export function cutStone(m, { dust = [0.5, 0.44, 0.35], dark = 0.8, lean = 2.1, pale = 0.42, near = [0.004, 0.02] } = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTilt; attribute float aDeep; varying vec3 vTilt; varying float vDeep;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTilt = mat3(modelMatrix) * aTilt; vDeep = aDeep;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTilt; varying float vDeep;')
      .replace('#include <lights_physical_fragment>', `
      { float cf = 1.0 - smoothstep(${near[0].toFixed(4)}, ${near[1].toFixed(4)}, length(fwidth(vWp))), cd = clamp(vDeep, 0.0, 1.0);
        normal = normalize(normal + (viewMatrix * vec4(vTilt * ${lean.toFixed(2)} * (0.2 + 0.8 * cf), 0.0)).xyz);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${dust.map((v) => v.toFixed(3)).join(', ')}) * diffuse, 0.22 * cd) * (1.0 - ${dark.toFixed(2)} * cd * (0.5 + 0.5 * cf)) * (1.0 + ${pale.toFixed(2)} * (1.0 - cd) * cf); }   // the edges paler where the stone was cut and is touched
      #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = () => (key ? key.call(m) : '') + '-cut' + dark + near;
  m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; return m;
}
const NOISE = `
      varying vec3 vRest; float rh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float rn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(rh(i), rh(i + vec2(1.0, 0.0)), f.x), mix(rh(i + vec2(0.0, 1.0)), rh(i + 1.0), f.x), f.y); }
      float rm(vec2 p, float w) { float s = 0.0, a = 0.5, t = 0.0; for (int i = 0; i < 5; i++) { float k = a * clamp(1.6 - w * 2.0, 0.0, 1.0); if (k <= 0.0) break; s += k * rn(p); t += k; p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.13 + 11.7; w *= 2.13; a *= 0.62; } return t > 0.0 ? s / t : 0.5; }`;
// thin skins over the stone: crust, polish, stains, mortar. Each is a sheet with aRest (across 0..1, along 0..1, its own number); noise laid in metres on the wall eats its edges.
//   tint, tint2: its colour and what mottles it; size: metres of the noise's largest lumps; share: how much of the sheet is left (0..1); edge: how far from its sides it starts to be eaten
//   (0: not at all); soft: how gradually; bump: metres of relief in the light
export function skinStone(m, { tint, tint2 = null, size = 0.02, share = 0.5, edge = 0, alpha = 0.9, soft = 0.2, bump = 0, rough = 0.85 } = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey, v3 = (c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`, f = (1 / size).toFixed(3);
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRest; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
${NOISE}`)
      .replace('#include <lights_physical_fragment>', `
      { vec3 rN = normalize(vWn), rT = normalize(vec3(rN.z, 0.0, -rN.x) + 1e-5); vec2 q = vec2(dot(vWp, rT), vWp.y) * ${f}; float w = length(fwidth(q)), v = rm(q, w), e = ${edge ? `clamp(min(min(vRest.x, 1.0 - vRest.x) / ${edge.toFixed(3)}, min(vRest.y, 1.0 - vRest.y) / 0.09), 0.0, 1.0)` : '1.0'};
        float a = smoothstep(${(1 - share).toFixed(3)} - ${soft.toFixed(3)} * 0.5, ${(1 - share).toFixed(3)} + ${soft.toFixed(3)} * 0.5, v ${edge ? '- (1.0 - e) * 0.5' : ''}); if (a < 0.02) discard;
        diffuseColor.a = a * ${alpha.toFixed(3)}; float g = rm(q * 5.3 + 3.0, w * 5.3); diffuseColor.rgb = ${tint2 ? `mix(${v3(tint)}, ${v3(tint2)}, smoothstep(0.35, 0.65, g))` : v3(tint)} * diffuse * (0.7 + 0.6 * g); roughnessFactor = ${rough.toFixed(2)};
        ${bump ? `{ vec2 d = vec2(0.0006, 0.0) * ${f}; float h0 = rm(q, w); vec2 gr = vec2(rm(q + d.xy, w) - h0, rm(q + d.yx, w) - h0) * ${(bump / 0.0006).toFixed(3)}; normal = normalize(normal - (viewMatrix * vec4(rT * gr.x + vec3(0.0, gr.y, 0.0), 0.0)).xyz); }` : ''} }
      #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = () => (key ? key.call(m) : '') + '-skin' + [tint, tint2, size, share, edge, alpha, soft, bump, rough]; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; return m;
}
// the weather's whole coat over a text's field in one sheet: worn buff grey, blue grey where the old polish lasts, ochre where water stood, small dark pits; grey, ochre 0..1
export function weatherStone(m, { grey = 0.55, ochre = 0.4, blue = grey } = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey, f = (v) => v.toFixed(3);
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRest; varying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = aRest;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + NOISE).replace('#include <lights_physical_fragment>', `
      { vec3 rN = normalize(vWn), rT = normalize(vec3(rN.z, 0.0, -rN.x) + 1e-5); vec2 q = vec2(dot(vWp, rT), vWp.y); float w = length(fwidth(q)), g = rm(q * 83.0, w * 83.0), b = rm(q * 9.1 + 5.0, w * 9.1), o = rm(q * 20.0 + 9.0, w * 20.0);
        vec3 c = mix(vec3(0.4, 0.385, 0.36), vec3(0.5, 0.475, 0.43), smoothstep(0.3, 0.7, g)); float a = ${f(grey)} * (0.75 + 0.5 * g);
        float k = smoothstep(0.42, 0.58, b) * ${f(blue)} * 1.2; c = mix(c, vec3(0.35, 0.37, 0.395) * (0.8 + 0.4 * g), min(k, 1.0)); a = max(a, min(k, 0.9));
        k = smoothstep(0.47, 0.66, o) * ${f(ochre)}; c = mix(c, mix(vec3(0.4, 0.295, 0.185), vec3(0.5, 0.4, 0.28), g), k);
        float ft = 1.0 - smoothstep(0.0006, 0.0025, w); if (ft > 0.0) { float t = rn(q * 640.0) * 0.6 + rn(q * 1500.0) * 0.4; k = smoothstep(0.62, 0.74, t + (g - 0.5) * 0.3) * ft * 0.6; c = mix(c, vec3(0.17, 0.14, 0.105), k); a = max(a, k); normal = normalize(normal + (viewMatrix * vec4(rT * (rn(q * 900.0 + 3.0) - 0.5) + vec3(0.0, rn(q * 900.0 + 31.0) - 0.5, 0.0), 0.0)).xyz * 0.35 * ft); }
        diffuseColor.rgb = c * diffuse; diffuseColor.a = clamp(a, 0.0, 1.0) * smoothstep(0.0, 0.07, min(min(vRest.x, 1.0 - vRest.x), min(vRest.y, 1.0 - vRest.y)) + (g - 0.5) * 0.05); }
      #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = () => (key ? key.call(m) : '') + '-weather' + [grey, ochre, blue]; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; return m;
}
// what those skins lie on: a bare material that knows its place in the world (vWp, vWn) and nothing else. The skins give it all its colour, so the palaces' own costly stone is not worked out under them again;
// the caller wraps it in its palace's light
export function skinBase() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;');
  };
  m.customProgramCacheKey = () => 'skin-base'; return m;
}
