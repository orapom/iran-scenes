// The materials every part shares, made once: the polished mataf marble, the cream stone of the arcades, the white
// plaster of the small domes, the gold (brass with gilding) of the door, the Maqam, the lamps and the finials, and
// the two small environments that polished marble and gold reflect (day: the Mecca sky over pale stone arcades and
// a white floor; night: a black sky, the floodlit arcades as a bright band round the horizon, the lit floor below).
// `U` carries uLamp (0 by day, 1 at night, as the lamps come on) to every material that glows.
import { Scene, Mesh, SphereGeometry, ShaderMaterial, BackSide, PMREMGenerator, MeshStandardMaterial, Color, Vector3 } from 'three';
import { marbleTexturesSteps, stoneTextures, MARBLE_M, STONE_M } from './tex.js';
import { through } from '../../through.js';


function environments(renderer, sunDir) {
  const pm = new PMREMGenerator(renderer);
  const make = (night) => {
    const sc = new Scene();
    const mat = new ShaderMaterial({
      side: BackSide, depthWrite: false, uniforms: { uSun: { value: sunDir.clone() }, uNight: { value: night } },
      vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uSun; uniform float uNight; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD); float y = d.y, az = atan(d.z, d.x); vec3 c;
          if (uNight < 0.5) {
            c = mix(vec3(1.25, 1.27, 1.3), vec3(0.3, 0.5, 1.0), pow(clamp(y, 0.0, 1.0), 0.55));
            // the arcades and the expansion round the mataf rise ~20 degrees: pale cream stone with dark arch openings
            float top = 0.32 + 0.02 * sin(az * 6.0);
            float wall = 1.0 - smoothstep(top - 0.02, top + 0.02, y);
            vec3 st = vec3(0.92, 0.86, 0.76) * (0.75 + 0.25 * smoothstep(0.55, 0.95, sin(az * 70.0)));
            st = mix(st, vec3(0.25, 0.22, 0.2), smoothstep(0.3, 0.9, sin(az * 70.0 + 1.6)) * smoothstep(0.02, 0.08, y) * (1.0 - smoothstep(0.14, 0.2, y)));
            c = mix(c, st, wall * step(0.0, y));
            if (y < 0.0) c = mix(vec3(0.95, 0.95, 0.95), vec3(0.85, 0.85, 0.86), clamp(-y * 2.0, 0.0, 1.0));
            float s = max(dot(d, uSun), 0.0);
            c += vec3(1.0, 0.95, 0.85) * (pow(s, 600.0) * 50.0 + pow(s, 12.0) * 1.0);
          } else {
            c = mix(vec3(0.03, 0.035, 0.06), vec3(0.008, 0.01, 0.02), clamp(y, 0.0, 1.0));
            float band = smoothstep(-0.01, 0.03, y) * (1.0 - smoothstep(0.25, 0.34, y));
            vec3 arc = mix(vec3(1.0, 0.72, 0.4) * 1.4, vec3(0.9, 0.92, 1.0) * 0.8, smoothstep(0.12, 0.2, y));
            c += band * arc * (0.55 + 0.45 * smoothstep(0.2, 0.9, sin(az * 70.0)));
            // the white floodlights on the masts above the roofs
            c += vec3(1.0, 0.98, 0.95) * pow(max(0.0, sin(az * 18.0)), 80.0) * smoothstep(0.3, 0.36, y) * (1.0 - smoothstep(0.38, 0.44, y)) * 14.0;
            if (y < 0.0) c = mix(vec3(0.85, 0.8, 0.7), vec3(0.55, 0.5, 0.44), clamp(-y * 1.5, 0.0, 1.0));
          }
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    sc.add(new Mesh(new SphereGeometry(10, 64, 32), mat));
    const t = pm.fromScene(sc, 0, 0.1, 100).texture; mat.dispose(); return t;
  };
  const env = { day: make(0), night: make(1) }; pm.dispose(); return env;
}

// a world-space uv so big surfaces need no uvs of their own: top faces use x/z, walls their horizontal run and y
function worldUV(m, metres, key) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWM = { value: 1 / metres };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWM; varying vec2 vWU;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        { vec3 wp = worldPosition.xyz; vec3 on = objectNormal;
          #ifdef USE_INSTANCING
            on = mat3(instanceMatrix) * on;
          #endif
          vec3 wn = abs(normalize(mat3(modelMatrix) * on));
          vWU = (wn.y > 0.7 ? wp.xz : (wn.x > wn.z ? vec2(wp.z, wp.y) : vec2(wp.x, wp.y))) * uWM; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWU;')
      .replace('#include <map_fragment>', 'vec4 sT = texture2D(map, vWU); diffuseColor.rgb *= sT.rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * (0.4 + 1.2 * sT.a);')
      .replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D(normalMap, vWU).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN);');
  };
  m.customProgramCacheKey = () => 'mah-world-uv';   // (one shader for all: the text is the same)
  return m;
}

export function materials(...a) { return through(materialsSteps(...a)); }
export function* materialsSteps(renderer, sunDir) {
  const env = environments(renderer, sunDir); yield;
  const marble = yield* marbleTexturesSteps(1024); yield; const stone = stoneTextures(512, 7); yield;
  const U = { uLamp: { value: 0 }, uNight: { value: 0 } }; yield;
  const M = {
    env, U, marbleTex: marble,
    // the mataf floor itself is made in mataf.js (it reflects); this is the marble of the Hijr wall and plinths
    marble: worldUV(new MeshStandardMaterial({ color: 0xf2f1ee, roughness: 0.32, map: marble.map, normalMap: marble.normalMap, envMap: env.day, envMapIntensity: 0.8 }), MARBLE_M * 0.5, 'marble'),
    stone: worldUV(new MeshStandardMaterial({ color: 0xe2d6c0, roughness: 0.75, map: stone.map, normalMap: stone.normalMap, envMap: env.day, envMapIntensity: 0.35 }), STONE_M, 'stone'),
    stoneW: worldUV(new MeshStandardMaterial({ color: 0xece6da, roughness: 0.6, map: stone.map, normalMap: stone.normalMap, envMap: env.day, envMapIntensity: 0.45 }), STONE_M, 'stonew'),
    stoneDark: worldUV(new MeshStandardMaterial({ color: 0x8d8478, roughness: 0.6, map: stone.map, normalMap: stone.normalMap, envMap: env.day, envMapIntensity: 0.4 }), STONE_M, 'stoned'),
    plaster: new MeshStandardMaterial({ color: 0xfbf9f4, roughness: 0.8 }),
    gold: new MeshStandardMaterial({ color: 0xe3b45e, metalness: 1, roughness: 0.28, envMap: env.day, envMapIntensity: 1.2 }),
    brass: new MeshStandardMaterial({ color: 0xc9a058, metalness: 1, roughness: 0.38, envMap: env.day, envMapIntensity: 1.0 }),
    silver: new MeshStandardMaterial({ color: 0xd8d8d8, metalness: 1, roughness: 0.3, envMap: env.day, envMapIntensity: 1.0 }),
    dark: new MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.9 }),
    glass: new MeshStandardMaterial({ color: 0x2a2a28, roughness: 0.1, metalness: 0.2, envMap: env.day, emissive: new Color(1.0, 0.8, 0.5), emissiveIntensity: 0 }),
    lampGlow: new MeshStandardMaterial({ color: 0xfff2d8, roughness: 0.5, emissive: new Color(1.0, 0.86, 0.6), emissiveIntensity: 0 }),
    // the openings of the arcades: by day deep shade, at night lit warm from inside
    opening: new MeshStandardMaterial({ color: 0x2a2520, roughness: 0.95, emissive: new Color(1.0, 0.74, 0.42), emissiveIntensity: 0 }),
    openingW: new MeshStandardMaterial({ color: 0x8a8378, roughness: 0.95, emissive: new Color(0.95, 0.9, 0.8), emissiveIntensity: 0 }),
  }; yield;
  M.envMats = [M.marble, M.stone, M.stoneW, M.stoneDark, M.gold, M.brass, M.silver, M.glass]; yield;
  M.setNight = (lamp, night) => {
    U.uLamp.value = lamp; U.uNight.value = night;
    const e = night > 0.5 ? env.night : env.day;
    for (const m of M.envMats) m.envMap = e;
    M.glass.emissiveIntensity = 1.6 * lamp; M.lampGlow.emissiveIntensity = 2.2 * lamp;
    M.opening.emissiveIntensity = 0.95 * lamp; M.openingW.emissiveIntensity = 0.7 * lamp;
    // the stone is floodlit at night: a warm wash on the arcades, a cooler one on the white expansion
    M.stone.emissive = M.stone.emissive || new Color(); M.stone.emissive.setRGB(0.36, 0.27, 0.16).multiplyScalar(lamp);
    M.stoneW.emissive.setRGB(0.3, 0.29, 0.27).multiplyScalar(lamp);
    M.plaster.emissive.setRGB(0.3, 0.28, 0.24).multiplyScalar(lamp);
    M.gold.emissive.setRGB(0.32, 0.2, 0.06).multiplyScalar(lamp); M.brass.emissive.setRGB(0.24, 0.15, 0.05).multiplyScalar(lamp);
    M.marble.emissive.setRGB(0.3, 0.29, 0.27).multiplyScalar(lamp);
  }; yield;
  return M;
}
