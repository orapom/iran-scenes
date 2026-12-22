// The light on the land through the day, for every scene without rewriting any: one colour multiplies every lit
// material's output just before tone mapping (warm and low at golden hour, cool in the blue hour, a little dimmer on a
// moonless night or under overcast; white at noon and at a moonlit night, so the scene's own two looks stay as made).
// It is added by wrapping each material's onBeforeCompile (the scene's own one still runs first) and keeping its
// program cache key apart. Unlit materials (basic, sprites, points, lamps' glows) are left alone.
export function makeGrade(uniform) {
  const seen = new WeakSet();
  const lit = (m) => !m.isRawShaderMaterial && (m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshToonMaterial || (m.isShaderMaterial && m.lights));
  function patch(m) {
    if (seen.has(m)) return; seen.add(m);
    if (!lit(m)) return;
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) {
      prev.call(this, sh, r);
      if (!sh.fragmentShader.includes('#include <tonemapping_fragment>')) return;
      sh.uniforms.uSkyGrade = uniform;
      if (sh.fragmentShader.includes('uSkyGrade')) return;   // a material kept from another view (the other era), or cloned: patched already
      sh.fragmentShader = 'uniform vec3 uSkyGrade;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= uSkyGrade;\n#include <tonemapping_fragment>');
    };
    m.customProgramCacheKey = () => key + '|skygrade';
    m.needsUpdate = true;
  }
  return (root) => root.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) patch(m); });
}
