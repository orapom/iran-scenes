// By night some of the windows and doorways are lit: a material whose darkest vertex colours (the panes) glow warm, each house
// or dome deciding for itself, fewer as the night goes on.
export function lightPanes(mat, U, share = 0.55) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = U.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPane; varying float vHouse;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vPane = step(color.r + color.g + color.b, 0.12); vHouse = 0.0;
        #ifdef USE_INSTANCING
        vHouse = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233)) + floor(position.x * 0.4) * 3.7) * 43758.5453);
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPane; varying float vHouse; uniform float uNight;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += mix(vec3(1.0, 0.62, 0.28), vec3(0.85, 0.9, 1.0), step(0.75, fract(vHouse * 7.3))) * step(0.99, vPane) * step(vHouse, ${share.toFixed(2)}) * uNight * 0.75;`);
  };
  mat.customProgramCacheKey = () => 'hormuz-panes' + share; return mat;
}
