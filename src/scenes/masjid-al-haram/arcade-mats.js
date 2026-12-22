// The materials of the two arcades. Each takes uvs in metres and carries its own night light (M.U.uLamp): the photos show
// the expansion's front lit in scallops from the floodlights under the roof's edge, fading downward, the Ottoman arcade
// golden, the white vaults inside warm from their lamps (arcades-05, -06, -09, f01-327266). In the shader `vS` is the metres
// along the ring, `vH` the height, `vN0` the normal in the bay's own frame (z outward), `vK` a number from 0 to 1 per bay.
import { Color, MeshStandardMaterial, RepeatWrapping } from 'three';
import { RING } from './plan.js';
import { MARBLE_M } from './tex.js';
import { brickTextures, voussoirTexture, carvedTextures, roundelTexture, fretTexture, BRICK_M, CARVED_M } from './arcade-tex.js';

export const meta = {
  id: 'masjid-al-haram/arcade-materials', name: { fa: 'سنگ‌های رواق‌ها', en: 'Stone of the arcades' }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 6, d: 6, h: 0 }, sources: ['places/masjid-al-haram/notes/arcades.md#materials'], budget: { textures: 7 },
};

// `night`: GLSL for the light falling on the stone at night (a vec3); `day`: GLSL for a shade by day (a float)
export function litStone(M, key, { night = 'vec3(0.3)', day = '1.0', tile = 0, map, normalMap, tileV, normal = 1, env = 0.4, ...p }) {
  const rep = (t) => { if (!t || !tile) return t; const c = t.clone(); c.wrapS = c.wrapT = RepeatWrapping; c.repeat.set(1 / tile, 1 / (tileV || tile)); c.needsUpdate = true; return c; };
  const m = new MeshStandardMaterial({ roughness: 0.75, envMap: M.env.day, envMapIntensity: env, ...p, map: rep(map) || null, normalMap: rep(normalMap) || null });
  m.normalScale.setScalar(normal); if (tile) m.defines.SLIDE = 1;   // each bay takes another stretch of the sheet
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLamp = M.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vS, vH, vK; varying vec3 vN0;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vN0 = normal; vS = uv.x; vH = position.y; vK = 0.5;
        #ifdef USE_INSTANCING
          vH = (instanceMatrix * vec4(position, 1.0)).y; vK = fract(sin(float(gl_InstanceID) * 12.99 + instanceMatrix[3].x) * 437.5);
          #if defined(USE_MAP) && defined(SLIDE)
            vMapUv.x += vK * 7.0;
          #endif
          #if defined(USE_NORMALMAP) && defined(SLIDE)
            vNormalMapUv.x += vK * 7.0;
          #endif
        #else
          vN0 = vec3(0.0, normal.y, dot(normal.xz, normalize(position.xz)));
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying float vS, vH, vK; varying vec3 vN0;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n vec3 stoneC = diffuseColor.rgb; float dayS = ${day}; diffuseColor.rgb *= dayS;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += uLamp * stoneC * (${night});`);
  };
  m.customProgramCacheKey = () => 'mah-arc-' + key + !!tile;
  M.envMats.push(m); return m;
}

export function build(M) {
  if (M.arcade) return M.arcade;
  const T = RING.bay.toFixed(3), brick = brickTextures(), vou = voussoirTexture(), carve = carvedTextures(), mar = M.marbleTex;
  // scallops under the floodlights (they hang by the piers), then a slow fade toward the ground
  const flood = `(vec3(0.95, 0.98, 1.0) * (0.16 + 0.2 * smoothstep(8.0, 20.0, vH) + 0.95 * exp(-max(0.0, 22.4 - vH) / 3.0) * (0.35 + 0.65 * pow(0.5 + 0.5 * cos(vS * 6.28318 / ${T}), 2.0))) * (0.75 + 0.35 * max(0.0, -vN0.z)))`;
  const eave = '(mix(0.62, 1.0, smoothstep(22.7, 20.6, vH)) * mix(0.8, 1.0, smoothstep(0.0, 9.0, vH)))';
  const gold = '(vec3(1.0, 0.86, 0.6) * (0.34 + 0.3 * smoothstep(1.0, 8.5, vH) + 0.14 * vK) * (0.62 + 0.38 * abs(vN0.z)))';
  const A = M.arcade = {
    white: litStone(M, 'white', { env: 0.75, color: 0xeee8dd, map: mar.map, normalMap: mar.normalMap, tile: MARBLE_M, normal: 0.5, roughness: 0.6, night: flood, day: eave }),
    carved: litStone(M, 'carved', { env: 0.75, color: 0xf3ece0, map: carve.map, normalMap: carve.normalMap, tile: CARVED_M, normal: 0.9, roughness: 0.7, night: flood, day: eave }),
    fret: litStone(M, 'fret', { env: 0.75, color: 0xece6da, map: fretTexture(), tile: 1.6, tileV: 0.4, night: 'vec3(0.5, 0.51, 0.52)' }),
    rail: litStone(M, 'rail', { color: 0xe9eaea, roughness: 0.45, metalness: 0.25, env: 0.7, night: 'vec3(0.42, 0.43, 0.44)' }),
    brick: litStone(M, 'brick', { env: 0.6, color: 0xffffff, map: brick.map, normalMap: brick.normalMap, tile: BRICK_M, normal: 0.8, roughness: 0.85, night: gold }),
    voussoir: litStone(M, 'voussoir', { env: 0.6, color: 0xffffff, map: vou, tile: 6, tileV: 0.42, roughness: 0.85, night: gold }),
    crest: litStone(M, 'crest', { env: 0.6, color: 0xf6e3c4, map: brick.map, tile: BRICK_M * 3, roughness: 0.85, night: 'vec3(0.6, 0.55, 0.42) * (0.75 + 0.4 * abs(vN0.z))' }),
    column: litStone(M, 'column', { color: 0xffffff, map: mar.map, tile: MARBLE_M * 1.7, roughness: 0.4, env: 0.6, night: 'vec3(0.62, 0.57, 0.47) * (0.55 + 0.1 * vH)' }),
    granite: litStone(M, 'granite', { color: 0x74726f, map: mar.map, tile: MARBLE_M * 0.8, roughness: 0.35, env: 0.6, night: 'vec3(0.42, 0.41, 0.38)' }),
    dome: litStone(M, 'dome', { env: 0.7, color: 0xf5e5cb, roughness: 0.85, day: '(0.9 + 0.1 * vK)', night: 'vec3(0.62, 0.62, 0.56) * (0.33 + 0.5 * max(0.0, dot(normalize(vN0), vec3(0.0, 0.55, 0.83))))' }),
    vault: litStone(M, 'vault', { color: 0xf0ebdf, roughness: 0.9, env: 0.2, day: '0.82', night: 'vec3(1.0, 0.86, 0.62) * (0.42 + 0.35 * vK)' }),
    tie: litStone(M, 'tie', { color: 0x9b968c, roughness: 0.5, metalness: 0.4, night: 'vec3(0.4, 0.36, 0.28)' }),
    hijr: litStone(M, 'hijr', { color: 0xeae6de, map: mar.map, tile: MARBLE_M * 2, roughness: 0.3, env: 0.7, night: 'vec3(0.6, 0.62, 0.6) * (0.62 + 0.4 * max(0.0, vN0.y))' }),
    glass: new MeshStandardMaterial({ color: 0xa9c0c4, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.3, envMap: M.env.day, envMapIntensity: 1, depthWrite: false }),
    roundelO: litStone(M, 'ro', { map: roundelTexture(['#3c2a26', '#c9a27c', '#8a4b3c', '#ecdcc0']), night: 'vec3(0.75, 0.66, 0.5)' }),
    roundelR: litStone(M, 'rr', { map: roundelTexture(['#2f8f80', '#e6d9b8', '#ece7da', '#c99a4a']), night: 'vec3(0.8)' }),
    lamp: new MeshStandardMaterial({ color: 0xfaf4e4, roughness: 0.4, emissive: new Color(1, 0.86, 0.6), emissiveIntensity: 0.35 }),
    floodHead: litStone(M, 'floodhead', { color: 0xc9cdd0, roughness: 0.4, metalness: 0.3, night: 'vec3(6.0) * step(0.5, -vN0.y) + 0.2' }),
  };
  M.envMats.push(A.glass);
  A.lamp.onBeforeCompile = (sh) => { sh.uniforms.uLamp = M.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= 1.0 + uLamp * 8.0;'); };
  return A;
}
