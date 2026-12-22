// What the parts of Shazdeh Garden share, made once per scene context: the noise sheet, the light of the moment (sun or
// moon, haze, lamps) and the materials of the garden's stonework with their night lighting (r26-r28, r32, r34): small
// warm lamps set along the side walls every ~3 m washing the walks, lamps in the water at the foot of each cascade.
import { Color, Vector3, MeshStandardMaterial, Vector2, MathUtils } from 'three';
import { noiseTexture, pavingTextures, PAVE_M, rubbleTextures, stoneTextures, soilTexture, brickTreadTextures, hedgeTexture } from './tex.js';
import { WALLS, WALL_H, NB, COURT } from './layout.js';

const STORE = new WeakMap();
export function shared(ctx) {
  const key = ctx.scene || ctx; let S = STORE.get(key); if (S) return S;
  S = { noise: noiseTexture(256),
    U: { uLamp: { value: 0 }, uDay: { value: 1 }, uLampCol: { value: new Color(1.0, 0.7, 0.38) }, uWalls: { value: WALLS } },
    env: { night: 0, lamp: 0, sunDir: new Vector3(0.34, 0.9, 0.26).normalize(), sunCol: new Color('#fff1dc'), haze: new Color('#cfd6dc'), hazeK: 0.0012, sky1: new Color('#5f93d3'), sky3: new Color('#dbe6ee') } };
  S.uSunDir = { value: S.env.sunDir }; S.uSunCol = { value: S.env.sunCol };
  STORE.set(key, S); return S;
}
const C = { sunDay: new Color('#fff1dc'), moon: new Color('#8ea6d6'), hazeDay: new Color('#cfd6dc'), hazeNight: new Color('#141a28') };
// the light of the moment, from the engine's palette (the scene, or a part shown alone, calls it before the parts' hooks)
export function setEnv(S, col, night) {
  const e = S.env; e.night = night; e.lamp = MathUtils.smoothstep(night, 0.35, 0.95);
  e.sunCol.copy(C.sunDay).lerp(C.moon, night); e.sky1.copy(col.sky1); e.sky3.copy(col.sky3);
  e.haze.copy(col.sky3).lerp(C.hazeDay, 0.45 * (1 - night)).lerp(C.hazeNight, night);
  e.hazeK = MathUtils.lerp(0.0012, 0.0016, night); S.U.uLamp.value = e.lamp; S.U.uDay.value = 1 - night; return e;
}

// the night's lamps on the stonework, from the world position; kind: 'ground' | 'wall' | 'leaf'
export function nightGlow(mat, U, key, strength = 1, kind = 'ground') {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = U.uLamp; sh.uniforms.uLampCol = U.uLampCol; sh.uniforms.uWalls = U.uWalls;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPg;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wpg = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wpg = instanceMatrix * wpg;
        #endif
        vWPg = (modelMatrix * wpg).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWPg; uniform float uLamp; uniform vec3 uLampCol; uniform float uWalls[${NB}];`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (uLamp > 0.001) {
        float g = 0.0, ax = abs(vWPg.x), z = vWPg.z;
        // the lamps along the side walls
        float wide = max(step(z, ${WALLS[0].toFixed(1)}) * step(${WALLS[1].toFixed(1)}, z), step(z, ${WALLS[NB - 1].toFixed(1)}));
        float ex = mix(10.9, 17.7, wide), dz = mod(z, 3.0) - 1.5, dx = ax - ex;
        float along = step(${(COURT.z + 1).toFixed(1)}, z) * step(z, 1.0);
        g += along * (1.5 / (1.0 + (dx * dx + dz * dz) * 1.7) + 0.22 * exp(-abs(dx) * 0.4));
        // the lamps at the foot of each cascade
        for (int i = 0; i < ${NB}; i++) {
          float d = z - uWalls[i];
          float near = exp(-abs(d - 0.5) * ${kind === 'wall' ? '1.1' : '0.6'}) * step(-0.8, d);
          float up = ${kind === 'wall' ? `clamp(1.15 - (vWPg.y - float(i) * ${WALL_H.toFixed(2)}) / 1.7, 0.2, 1.0)` : '1.0'};
          g += near * up * (exp(-pow(ax / 3.4, 1.5)) * 1.1 + exp(-pow((ax - 7.85) / 1.7, 2.0)) * 0.8);
        }
        totalEmissiveRadiance += uLamp * uLampCol * diffuseColor.rgb * (g * ${(strength * 0.8).toFixed(2)} + 0.015);
      }`);
  };
  mat.customProgramCacheKey = () => 'shz-glow2-' + key; return mat;
}

export function stonework(S) {
  if (S.mats) return S.mats;
  const pv = pavingTextures(77), rb = rubbleTextures(), st = stoneTextures(512), br = brickTreadTextures(), soil = soilTexture();
  const M = (o, key, k, kind) => nightGlow(new MeshStandardMaterial({ roughness: 1, metalness: 0, ...o }), S.U, key, k, kind);
  return S.mats = {
    pave: M({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, color: 0xf6e6d6, normalScale: new Vector2(0.7, 0.7) }, 'pave', 0.9),
    rubble: M({ map: rb.map, normalMap: rb.normalMap, roughness: 0.92, normalScale: new Vector2(1, 1) }, 'rub', 1.25, 'wall'),
    cope: M({ map: st.map, normalMap: st.normalMap, color: 0xe2d3bf, roughness: 0.85 }, 'cope', 0.9, 'wall'),
    wet: M({ map: br.map, normalMap: br.normalMap, color: 0x8f7452, roughness: 0.4 }, 'wet', 1.2, 'wall'),
    tread: M({ map: br.map, normalMap: br.normalMap, color: 0xffeeda, roughness: 0.92 }, 'tread', 1.1, 'wall'),
    soil: M({ map: soil, color: 0xcfc3ae }, 'soil', 0.35), bed: M({ map: soil, color: 0x83725a }, 'bed', 0.6),
    hedge: M({ map: hedgeTexture(), color: 0xffffff, roughness: 0.9 }, 'hedge', 0.5, 'leaf'),
  };
}
void PAVE_M;
