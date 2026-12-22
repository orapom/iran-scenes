// Night light for the runtime parts of the court: a faint sodium wash like the scene's site finish, and an optional
// warm uplight that fades with height above `y0` (the small floodlights at the column and pier feet, r0168).
// The part calls setNight() from its applyColors hook.
export function nightGlow(material, { wash = .14, up = 0, y0 = 0, fade = .6 } = {}) {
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
    s.fragmentShader = 'varying vec3 vGlow; uniform float argNight;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse += argNight * diffuseColor.rgb * vec3(1., .56, .26) * (${wash.toFixed(3)} + ${up.toFixed(3)} * exp(-max(0., vGlow.y - ${y0.toFixed(3)}) * ${fade.toFixed(3)}));`);
  };
  material.customProgramCacheKey = () => `arg glow ${wash} ${up} ${y0} ${fade}`;
  material.userData.setNight = (n) => { argNight.value = n; };
  return material;
}
