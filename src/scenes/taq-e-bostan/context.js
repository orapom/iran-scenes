// What the parts of Taq-e Bostan share, made once per scene context (or per part shown alone) by shared(ctx): the rock's
// tileable grain, the water's noise, the night floods and lamps, the baked cliff (heights and skin), and the stone
// materials cut from them.
import { MeshStandardMaterial, Mesh, Color } from 'three';
import { rockDetail, noiseTexture } from './tex.js';
import { makeLights, addLamps, lightUniforms, patchNight } from './light.js';
import { rockHeights, rockSkin, CLIFF } from './rock.js';

export const LAMPS = [
  { x: -31, y0: 0.75, z: 11, col: [0.62, 1.0, 0.72], I: 2.4, range: 11 }, { x: -52, y0: 0.1, z: 16.5, col: [1.0, 0.9, 0.75], I: 2.6, range: 11 },
  { x: 49, y0: 0.55, z: 12.5, col: [1.0, 0.68, 0.3], I: 3.6, range: 12 }, { x: 66, y0: 3.6, z: -4, col: [1.0, 0.68, 0.3], I: 3.4, range: 12 },
  { x: 78, y0: 0.3, z: 18, col: [0.7, 1.0, 0.86], I: 3.2, range: 12 },
];
export const POLE = 4.3;

// stone seen from any side: the grain laid on from three directions in metres, over the vertex colours
function triplanar(rock, fine = 0.42) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP, vTN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vTP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vTN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
        #else
          vTP = (modelMatrix * vec4(position, 1.0)).xyz; vTN = mat3(modelMatrix) * normal;
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP, vTN;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(normalize(vTN)), vec3(4.0)); bw /= (bw.x + bw.y + bw.z); vec3 tp = vTP * ${fine.toFixed(2)}, tq = vTP * 0.09 + 0.37;
        vec3 dA = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        vec3 dB = texture2D(map, tq.zy).rgb * bw.x + texture2D(map, tq.xz).rgb * bw.y + texture2D(map, tq.xy).rgb * bw.z;
        diffuseColor.rgb *= mix(vec3(0.74), dA, 0.62) * 1.32 * (0.62 + 0.62 * dB);`)
      .replace('#include <normal_fragment_maps>', `
        vec2 nA = (texture2D(normalMap, tp.zy).xy * bw.x + texture2D(normalMap, tp.xz).xy * bw.y + texture2D(normalMap, tp.xy).xy * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz), tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        normal = normalize((viewMatrix * vec4(normalize(nWd + (tgt * nA.x + btg * nA.y) * 0.55), 0.0)).xyz);`);
  };
  return m;
}

// the cliff's own material: tone, colour and fine relief from the baked skin (laid on from the front, and from the side or
// above where the rock turns), with the grain on top close up
function cliffMaterial(rock, skin, R) {
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tSkin = { value: skin };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP, vTN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = (modelMatrix * vec4(position, 1.0)).xyz; vTN = mat3(modelMatrix) * normal;');
    const uv = (e) => `(${e} - vec2(${R[0].toFixed(1)}, ${R[1].toFixed(1)})) / vec2(${R[2].toFixed(1)}, ${R[3].toFixed(1)})`;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP, vTN; uniform sampler2D tSkin;')
      .replace('#include <map_fragment>', `
        vec3 tn = normalize(vTN), bw = pow(abs(tn), vec3(5.0)); bw.z += 0.02; bw /= (bw.x + bw.y + bw.z);
        vec4 kF = texture2D(tSkin, ${uv('vTP.xy')}), kS = texture2D(tSkin, ${uv('vec2(24.0 + vTP.z, vTP.y)')}), kT = texture2D(tSkin, ${uv('vec2(vTP.x, 26.0 - vTP.z)')});
        vec4 sk = kF * bw.z + kS * bw.x + kT * bw.y;
        vec3 tp = vTP * 0.36; vec3 gr = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        float tone = sk.z; vec3 lime = mix(vec3(0.47, 0.435, 0.395), vec3(0.64, 0.525, 0.41), smoothstep(0.15, 0.85, sk.w));
        diffuseColor.rgb = lime * (0.10 + 1.12 * tone) * (0.55 + 0.62 * gr);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec2 s = ((kF.xy * bw.z + kS.xy * bw.x + kT.xy * bw.y) * 2.0 - 1.0) * 2.5, ng = (texture2D(normalMap, tp.zy).xy * bw.x + texture2D(normalMap, tp.xz).xy * bw.y + texture2D(normalMap, tp.xy).xy * bw.z) * 2.0 - 1.0;
        vec3 tx = normalize(vec3(1.0, 0.0, 0.0) * (1.0 - bw.x) + vec3(0.0, 0.0, 1.0) * bw.x + 1e-4), ty = mix(vec3(0.0, 1.0, 0.0), vec3(0.0, 0.0, -1.0), bw.y); tx -= nWd * dot(tx, nWd); ty -= nWd * dot(ty, nWd);
        s *= 0.85; float sl = length(s); s /= 1.0 + 0.35 * sl;
        normal = normalize((viewMatrix * vec4(normalize(nWd - tx * (s.x - ng.x * 0.35) - ty * (s.y - ng.y * 0.35)), 0.0)).xyz);`);
  };
  return m;
}

const SHARED = new WeakMap();
export function shared(ctx) {
  let S = SHARED.get(ctx); if (S) return S;
  const half = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const L = makeLights(); addLamps(L, LAMPS.map((m) => ({ ...m, y: m.y0 + POLE })));
  const U = lightUniforms(L), lazy = {}, once = (k, f) => (lazy[k] ||= f());
  const patch = (m, key, gain) => patchNight(m, U, { key: key || m.uuid, gain });
  S = {
    half, U, patch, renderer: ctx.renderer, bounce: { value: new Color(0.62, 0.52, 0.41) },
    get rock() { return once('rock', () => rockDetail(512)); },
    get noise() { return once('noise', () => noiseTexture(256)); },
    get heights() { return once('heights', () => rockHeights(ctx.renderer, CLIFF, 1000, 500)); },
    get skin() { return once('skin', () => rockSkin(ctx.renderer, CLIFF, half ? 2048 : 4096, half ? 1024 : 2048)); },
    get cliffMat() { return once('cliffMat', () => patch(cliffMaterial(this.rock, this.skin, CLIFF), 'cliff')); },
    get gravel() { return once('gravel', () => patch(triplanar(this.rock, 1.7), 'gravel')); },
    get stone() { return once('stone', () => patch(triplanar(this.rock), 'stone')); },
    mesh(g, m, cast = true) { const o = new Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; },
    night(n) { U.uNight.value = n; this.bounce.value.setRGB(0.36, 0.30, 0.24).multiplyScalar(1 - n); },
  };
  SHARED.set(ctx, S); return S;
}
