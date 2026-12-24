// Shared materials: stone with its fine detail laid on in world space from three sides (triplanar), so boxes,
// lathes and rubble need no UVs and the detail never stretches.
import { MeshStandardMaterial, Color } from 'three';

export function stoneMat(detail, colour, opts = {}) {
  const scale = opts.scale ?? 0.45, rough = opts.roughness ?? 0.92, amp = opts.amp ?? 1.0, bump = opts.bump ?? 0.55;
  const m = new MeshStandardMaterial({ color: new Color(colour), roughness: rough, metalness: 0, map: detail.map, normalMap: detail.normalMap, vertexColors: !!opts.vertexColors });
  // opts.bounce: a warm light thrown back onto the stone by the sunlit dusty ground round it (a uniform, set per
  // day/night by the scene); weighted to faces that look sideways and down, where the ground sees them
  const bounce = opts.bounce ? { value: new Color(0, 0, 0) } : null;
  m.userData.bounce = bounce;
  m.onBeforeCompile = (sh) => {
    if (bounce) {
      sh.uniforms.uBounce = bounce;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uBounce;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (0.55 + 0.45 * clamp(-vTN.y * 0.5 + 0.5 - 0.25 * abs(vTN.y), 0.0, 1.0));`);
    }
    // opts.turn: the building's own angle: the stone's picture is laid on along its walls, not along the compass (or it is drawn out on them)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 tpW = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          tpW = instanceMatrix * tpW;
        #endif
        vTP = (modelMatrix * tpW).xyz; vTN = normalize(mat3(modelMatrix) * normal);${opts.turn ? `
        { mat2 T2 = mat2(${Math.cos(opts.turn).toFixed(5)}, ${Math.sin(opts.turn).toFixed(5)}, ${(-Math.sin(opts.turn)).toFixed(5)}, ${Math.cos(opts.turn).toFixed(5)}); vTP.xz = T2 * vTP.xz; vTN.xz = T2 * vTN.xz; }` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(${opts.turn ? 'normalize(cross(dFdx(vTP), dFdy(vTP)))' : 'vTN'}), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 tp = vTP * ${scale.toFixed(3)}, tq = vTP * ${(scale * 0.19).toFixed(3)};
        vec3 dA = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        vec3 dB = texture2D(map, tq.zy + 0.37).rgb * bw.x + texture2D(map, tq.xz + 0.37).rgb * bw.y + texture2D(map, tq.xy + 0.37).rgb * bw.z;
        diffuseColor.rgb *= mix(vec3(1.0), dA * 1.35 * (0.7 + 0.45 * dB), ${amp.toFixed(2)});`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nA = (texture2D(normalMap, tp.zy).xyz * bw.x + texture2D(normalMap, tp.xz).xyz * bw.y + texture2D(normalMap, tp.xy).xyz * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        normal = normalize((viewMatrix * vec4(normalize(nWd + (tgt * nA.x + btg * nA.y) * ${bump.toFixed(2)}), 0.0)).xyz);`);
  };
  m.customProgramCacheKey = () => 'bsp-stone-' + scale + '-' + amp + '-' + bump + (opts.turn ? 't' : '') + (opts.vertexColors ? 'v' : '') + (bounce ? 'b' : '');
  return m;
}
