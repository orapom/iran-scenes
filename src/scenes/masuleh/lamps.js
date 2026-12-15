// The street lamps of Masuleh at night: warm sodium-orange lamps on poles along the roof-streets and the stairs.
// Their light falls on the walls and roofs near them (a pool of orange on the plaster, as in the night photos): the
// lamps are a uniform list, and every lit material adds each lamp's light by distance and facing.
import { Vector4 } from 'three';

export const MAX_LAMPS = 80;

export function lampSystem() {
  const U = { uLamps: { value: Array.from({ length: MAX_LAMPS }, () => new Vector4(0, -1e4, 0, 0)) }, uLampN: { value: 0 }, uLampOn: { value: 0 } };
  function set(list) { // [[x, y, z, strength]]
    list.slice(0, MAX_LAMPS).forEach((l, i) => U.uLamps.value[i].set(l[0], l[1], l[2], l[3] ?? 1));
    U.uLampN.value = Math.min(MAX_LAMPS, list.length);
  }
  function patch(material) {
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLampW;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLampW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vLampW; uniform vec4 uLamps[${MAX_LAMPS}]; uniform int uLampN; uniform float uLampOn;`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          if (uLampOn > 0.01) {
            vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
            vec3 acc = vec3(0.0);
            for (int i = 0; i < ${MAX_LAMPS}; i++) {
              if (i >= uLampN) break;
              vec3 d = uLamps[i].xyz - vLampW; float d2 = dot(d, d);
              if (d2 > 400.0) continue;
              float f = max(0.0, dot(nW, d * inversesqrt(d2)) * 0.8 + 0.2);
              acc += uLamps[i].w * f * (1.0 - d2 / 400.0) / (1.0 + d2 * 0.12);
            }
            reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.55, 0.22) * acc * 9.0 * uLampOn;
          }`);
    };
    return material;
  }
  return { U, set, patch };
}
