// The light inside the cave. Daylight comes in through one opening and bounces: that is not something lamps in a scene can do, so it was
// worked out once in Blender (gen/bake.py) and is read here: per point for the rock and the floors, and from a grid of six-sided probes for
// all that stands inside (statue, posts, people). The hour of the day scales it; the sun's own beam through the mouth is worked out live.
import today from './data/probes-today.js';
import complete from './data/probes-complete.js';
import { ClampToEdgeWrapping, Color, Data3DTexture, LinearFilter, Matrix4, RGBAFormat, UnsignedByteType, Vector3 } from 'three';
export const bytes = (b64) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };


export function makeLight() {
  const tiny = new Data3DTexture(new Uint8Array([196, 196, 196, 255]), 1, 1, 1);      // (until a probe grid is loaded: an even light)
  tiny.needsUpdate = true;
  const U = {
    cDay: { value: new Color(1, 1, 1) }, cLamp: { value: new Color(0, 0, 0) }, cSun: { value: new Color(0, 0, 0) }, cSunDir: { value: new Vector3(0, 1, 0) },
    cTorch: { value: 0 }, cEx: { value: 1 }, cEye: { value: new Vector3() }, cToCave: { value: new Matrix4() },
    cDP: { value: tiny }, cDN: { value: tiny }, cLP: { value: tiny }, cLN: { value: tiny }, cLo: { value: new Vector3() }, cSize: { value: new Vector3(1, 1, 1) },
  };
  const light = { U, load(era) {
    const d = era === 'complete' ? complete : today;
    const tex = (b) => { const t = new Data3DTexture(bytes(b), ...d.n); t.format = RGBAFormat; t.type = UnsignedByteType; t.minFilter = t.magFilter = LinearFilter; t.wrapS = t.wrapT = t.wrapR = ClampToEdgeWrapping; t.needsUpdate = true; return t; };
    U.cDP.value = tex(d.dayP); U.cDN.value = tex(d.dayN); U.cLP.value = tex(d.lampP); U.cLN.value = tex(d.lampN);
    U.cLo.value.set(d.lo[0] - d.step[0] / 2, d.lo[1] - d.step[1] / 2, d.lo[2] - d.step[2] / 2); U.cSize.value.set(d.n[0] * d.step[0], d.n[1] * d.step[1], d.n[2] * d.step[2]);
  } };
  return light;
}
export const LIGHT_GLSL = /* glsl */`
  uniform vec3 cDay, cLamp, cSun, cSunDir, cEye, cLo, cSize; uniform float cTorch, cEx; uniform mat4 cToCave; uniform mediump sampler3D cDP, cDN, cLP, cLN;
  const float cL0 = ${Math.log(5e-5).toFixed(5)}, cL1 = ${(Math.log(5) - Math.log(5e-5)).toFixed(5)};
  vec3 cUnlog(vec3 v){ return exp(v * cL1 + cL0); }
  float cUnlog(float v){ return exp(v * cL1 + cL0); }
  // the eye takes the glare of the mouth's surroundings down a little while it looks into the dark
  vec3 cSoft(vec3 e){ e = pow(max(e, vec3(1e-6)), vec3(0.80)) * 0.86; return e / (1.0 + 0.16 * cEx * e); }
  float cPool(float l){ return 1.5 * l * smoothstep(0.0, 0.34, l + 0.05); }      // by night the eye stays with the bright pool
  vec3 cProbe(vec3 p, vec3 n){
    vec3 q = (p - cLo) / cSize, w = n * n, s = step(0.0, n);
    vec3 d = mix(cUnlog(texture(cDN, q).rgb), cUnlog(texture(cDP, q).rgb), s), l = mix(cUnlog(texture(cLN, q).rgb), cUnlog(texture(cLP, q).rgb), s);
    return cSoft(cDay * dot(w, d)) + cLamp * cPool(dot(w, l) + 0.05 * (l.x + l.y + l.z));
  }
  // the sun's beam: does the way from p to the sun leave the hill through the mouth? (the mouth's arch, 38 m wide, in its own slanting line)
  float cBeam(vec3 p){
    float a = cSunDir.z + 0.16 * cSunDir.x; float front = p.z + 5.0 + 0.16 * (p.x - 9.0);
    if (front > 0.0) return 1.0; if (a < 0.02) return 0.0;
    float t = -front / a; vec3 h = p + cSunDir * t; float u = abs(h.x - 8.6) / 19.0, top = 11.6 * pow(max(0.0, 1.0 - pow(u, 2.5)), 0.55), soft = 0.03 + 0.012 * t;
    return smoothstep(-soft, soft, top - h.y) * step(u, 1.0) * smoothstep(-soft, soft, h.y + 0.1);
  }
  vec3 cTorchAt(vec3 p, vec3 n){ vec3 d = cEye + vec3(0.0, -0.15, 0.0) - p; float r = dot(d, d); return cTorch * vec3(1.0, 0.86, 0.66) * (0.35 + 0.65 * max(0.0, dot(n, d) / sqrt(r))) * 16.0 / (r + 16.0) * smoothstep(2400.0, 200.0, r); }`;

// for a lit material of any kind: what the scene's lamps and sun gave it is thrown away and the cave's own light put in its place
export function caveLit(m, light, { ao = 1 } = {}) {
  if (m.userData.caveLit === light) return m;
  m.userData.caveLit = light; const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = function (sh, r) {
    prev?.call(this, sh, r); Object.assign(sh.uniforms, light.U);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LIGHT_GLSL).replace('#include <lights_fragment_end>', /* glsl */`#include <lights_fragment_end>
      { vec3 cP = (cToCave * vec4(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, 1.0)).xyz, cN = mat3(cToCave) * (vec4(normal, 0.0) * viewMatrix).xyz;
        vec3 cE = cProbe(cP + cN * 0.25, cN) * ${ao.toFixed(2)} + cTorchAt(cP, cN) + cSun * max(0.0, dot(cN, cSunDir)) * cBeam(cP);
        reflectedLight.directDiffuse = vec3(0.0); reflectedLight.directSpecular *= 0.0; reflectedLight.indirectSpecular *= 0.0; reflectedLight.indirectDiffuse = diffuseColor.rgb * cE; }`);
  };
  m.customProgramCacheKey = () => key + '|cave' + ao; m.needsUpdate = true; return m;
}
// caveLit for finely carved or tooled stone: its small slopes turn to or from where the light comes in (by day the mouth, by night the lamps at the statue's feet), which the soft probes alone hardly show
export function carvedLit(m, light, k = 0.9) {
  caveLit(m, light); if (m.userData.caveCut) return m; m.userData.caveCut = true; const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = function (sh, r) { was.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('reflectedLight.indirectDiffuse = diffuseColor.rgb * cE; }', `vec3 cF = mat3(cToCave) * (vec4(nonPerturbedNormal, 0.0) * viewMatrix).xyz, cW = normalize(mix(normalize(vec3(clamp(cP.x + 5.0, -6.0, 18.0), 5.5, 6.0) - cP), normalize(vec3(0.4, -3.2, -28.0) - cP), clamp(cLamp.x * 1.5, 0.0, 1.0)));
        cE *= mix(1.0, clamp((0.22 + max(0.0, 0.12 + dot(cN, cW))) / (0.22 + max(0.0, 0.12 + dot(cF, cW))), 0.2, 2.1), ${k.toFixed(2)}); reflectedLight.indirectDiffuse = diffuseColor.rgb * cE; }`); };
  m.customProgramCacheKey = () => key + '|cut' + k; m.needsUpdate = true; return m;
}
// caveLit for the statue, which is mesh through and through: the light falls on it from before and above (the bright mouth and the lit vault; on st-hk6 and st-hk7 a little from his right), so what turns up and
// out is lit and what turns down or away falls off, which the coarse probes (2 m apart) blur; by night the lamps stand at its feet and light it from below
export function statueLit(m, light) {
  caveLit(m, light); if (m.userData.caveCut) return m; m.userData.caveCut = true; const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = function (sh, r) { was.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('reflectedLight.indirectDiffuse = diffuseColor.rgb * cE; }', `float cNi = clamp(cLamp.x * 1.5, 0.0, 1.0); vec3 cW = normalize(mix(vec3(-0.34, 0.56, 0.755), normalize(vec3(0.9, -4.0, -28.6) - cP), cNi)); float cQ = dot(cN, cW);
        cE *= mix(0.30 + 1.05 * max(0.0, cQ) + 0.16 * max(0.0, cN.y) + 0.75 * smoothstep(-0.05, -0.8, cQ), 0.10 + 0.92 * max(0.0, cQ), cNi * 0.9); reflectedLight.indirectDiffuse = diffuseColor.rgb * cE; }`); };
  m.customProgramCacheKey = () => key + '|statue'; m.needsUpdate = true; return m;
}
export const litAll = (root, light, o) => { root.traverse((q) => { if (q.material) for (const m of [].concat(q.material)) if (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) m.userData.skin ? statueLit(m, light) : caveLit(m, light, o); }); return root; };
