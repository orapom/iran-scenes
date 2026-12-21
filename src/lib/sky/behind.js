// Everything in the sky stays behind everything on the ground: the sun, the moon, their glow, the stars, the Milky Way
// and the clouds are drawn at the far end of the depth range, not where they hang (the sun and moon 700 m off), so a
// tree, a wall, a dome or a ridge any distance away always hides them, at any time, view, zoom and in explore/fly mode.
//
// `dist` is a { value } uniform: 0 = the very back (depth 1.0, as the sky dome); a radius > 0 = the depth of that
// distance along each pixel's own ray, for a scene that draws its own sky sphere with depth (the bodies then sit just
// in front of that sphere and behind everything nearer). The engine sets it (src/engine.js).
//
// GLSL to put right after gl_Position is set, with the view-space position in `mv` (vec4 or vec3):
export const BEHIND_GLSL = (mv) => `{
  vec3 bMv = (${mv}).xyz;
  if (uSkyDist <= 0.0) gl_Position.z = gl_Position.w;
  else { vec4 bQ = projectionMatrix * vec4(bMv * (uSkyDist / max(length(bMv), 1e-3)), 1.0); gl_Position.z = min(bQ.z / bQ.w, 1.0) * gl_Position.w; }
}`;

// a material patched to draw behind everything; its own onBeforeCompile still runs. Built-in materials (sprite, basic,
// standard...) use their view-space `mvPosition`; a ShaderMaterial gets it back from gl_Position at the end of main()
export function behind(m, dist) {
  if (m.userData.skyBehind) return m; m.userData.skyBehind = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = function (sh, r) {
    prev.call(this, sh, r);
    sh.uniforms.uSkyDist = dist;
    const v = sh.vertexShader;
    sh.vertexShader = 'uniform float uSkyDist;\n' + (v.includes('#include <logdepthbuf_vertex>')
      ? v.replace('#include <logdepthbuf_vertex>', BEHIND_GLSL('mvPosition') + '\n#include <logdepthbuf_vertex>')
      : v.replace(/}\s*$/, '  { vec4 bV = inverse(projectionMatrix) * gl_Position; ' + BEHIND_GLSL('bV.xyz / bV.w') + ' }\n}'));
  };
  m.customProgramCacheKey = () => key + '|skybehind';
  m.needsUpdate = true;
  return m;
}

// a scene's own sky sphere: a depth-writing BackSide mesh drawn before the shared bodies (renderOrder < -9);
// returns its smallest radius, or 0 when the scene has none
export function sceneSkyRadius(root) {
  let r = 0;
  root.traverse((o) => {
    const m = o.material;
    if (!o.isMesh || !(o.renderOrder < -9) || !m || Array.isArray(m) || m.transparent || !m.depthWrite || m.side !== 1) return;
    o.geometry.computeBoundingSphere?.(); const R = o.geometry.boundingSphere?.radius || 0;
    if (R > 50 && (!r || R < r)) r = R;
  });
  return r;
}
