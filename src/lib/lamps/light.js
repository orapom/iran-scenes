// Lets a material take the lamps' light out of a LampMap: litBy(uniforms, object or material). Works on three's lit materials (Lambert, Phong, Standard,
// Physical), keeps the material's own onBeforeCompile, sees its bumps, and gives polished floors a glint. By day it costs one comparison.
export const lampUniforms = () => ({ uLmA: { value: null }, uLmB: { value: null }, uLmAt: { value: null }, uLmOn: { value: 0 }, uLmFill: { value: 0.12 } });
const HEAD = `uniform sampler2D uLmA, uLmB; uniform vec4 uLmAt; uniform float uLmOn, uLmFill; varying vec3 vLmP;`;
const LIGHT = `
if (uLmOn > 0.002) {
  vec2 lu = (vLmP.xz - uLmAt.xy) * uLmAt.zw;
  if (lu.x > 0.0 && lu.y > 0.0 && lu.x < 1.0 && lu.y < 1.0) {
    vec3 lp = texture2D(uLmA, lu).rgb; vec4 lb = texture2D(uLmB, lu); float dy = lb.z - vLmP.y, d2 = lb.w + dy * dy + 0.12;
    vec3 ld = vec3(lb.x, dy, lb.y) / sqrt(d2), ln = inverseTransformDirection(normal, viewMatrix);
    float nl = max(0.0, dot(ln, ld)); vec3 le = lp * uLmOn / d2;
    // what the lit ground throws back up, and the haze of light round a lamp: shadows are never black near one
    reflectedLight.directDiffuse += diffuseColor.rgb * le * (nl + uLmFill * (0.6 + 0.4 * ln.y) + 0.05);
    #ifdef STANDARD
      float lr = max(0.05, roughnessFactor); vec3 lv = inverseTransformDirection(normalize(vViewPosition), viewMatrix), lh = normalize(normalize(ld + 1e-4) + lv); float ls = 2.0 / (lr * lr * lr * lr) ;
      reflectedLight.directSpecular += le * pow(max(0.0, dot(ln, lh)), min(ls, 900.0)) * min(ls, 900.0) * 0.012 * (1.0 - lr) * mix(vec3(1.0), diffuseColor.rgb * 3.0, metalnessFactor);
    #endif
  }
}`;
export function litBy(U, what) {
  if (what.isMaterial) return patch(U, what);
  what.traverse((o) => { const M = o.material; if (!M || o.isPoints || o.isSprite || o.isLine) return; for (const m of Array.isArray(M) ? M : [M]) patch(U, m); }); return what;
}
function patch(U, m) {
  if (!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) || m.userData.lamps) return m; m.userData.lamps = true;
  const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    was?.call(m, sh, r); if (!sh.fragmentShader.includes('#include <lights_fragment_end>') || !sh.vertexShader.includes('#include <project_vertex>')) return;
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLmP;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 lq = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        lq = instanceMatrix * lq;
      #endif
      vLmP = (modelMatrix * lq).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${LIGHT}`);
  };
  m.customProgramCacheKey = () => key + '-lamps1'; m.needsUpdate = true; return m;
}
