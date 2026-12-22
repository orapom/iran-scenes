// Night light for the runtime parts of the court: a faint sodium wash like the scene's site finish, and an optional
// warm uplight that fades with height above `y0` (the small floodlights at the column and pier feet, r0168).
// The part calls setNight() from its applyColors hook.
// `lamps`: also the pools of the floodlights at the pier feet (COURT_LAMPS).
// COURT_LAMPS: light of the small yellow floods at the foot of every pier of the three wing fronts, at a world point:
// strong on the dado and dying out about three metres up (r0168). The piers' places are those of wing-layout.js.
export const COURT_LAMPS = `
  float courtLamps(vec3 p) {
    float ns = abs(p.x) - 36.4, w = -p.z - 46.8;
    bool side = ns > w;
    float d = side ? ns : w, a = abs(side ? p.z : p.x);
    if (d < -.6 || d > .4 || (!side && p.z > 0.)) return 0.;
    float k = side ? 1. : .957, first = side ? 8.96 : 9.31, pitch = side ? 4.67 : 4.45, last = side ? 5.5 : 4.5;
    float n = clamp(floor((a - first) / pitch + .5), 0., last), o = min(abs(a - first - n * pitch), abs(a - first + 2. * 2.004 * k));
    return exp(-o * o / (.075 + .02 * max(p.y, 0.))) * exp(-max(p.y, 0.) * .72);
  }`;
export function nightGlow(material, { wash = .14, up = 0, y0 = 0, fade = .6, lamps = false } = {}) {
  const argNight = { value: 0 }, prev = material.onBeforeCompile;
  material.onBeforeCompile = (s, r) => {
    prev?.call(material, s, r);
    s.uniforms.argNight = argNight;
    s.vertexShader = 'varying vec3 vGlow;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 glowAt = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        glowAt = instanceMatrix * glowAt;
      #endif
      vGlow = (modelMatrix * glowAt).xyz;`);
    s.fragmentShader = 'varying vec3 vGlow; uniform float argNight;\n' + (lamps ? COURT_LAMPS + '\n' : '') + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if (argNight > 0.) reflectedLight.directDiffuse += argNight * diffuseColor.rgb * vec3(1., .56, .26) * (${wash.toFixed(3)} + ${up.toFixed(3)} * exp(-max(0., vGlow.y - ${y0.toFixed(3)}) * ${fade.toFixed(3)}))${lamps ? ' + argNight * diffuseColor.rgb * vec3(1., .7, .2) * 2.6 * courtLamps(vGlow)' : ''};`);
  };
  material.customProgramCacheKey = () => `arg glow ${wash} ${up} ${y0} ${fade} ${lamps}`;
  material.userData.setNight = (n) => { argNight.value = n; };
  return material;
}
