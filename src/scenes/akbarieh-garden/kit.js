// What the parts of the garden share, made once for a scene context: the outdoor materials, and the materials of the
// rooms, whose light (daylight from the garden windows, a chandelier after dark) is worked out in the shader so that
// the rooms cost no real lights.
import { through } from '../../through.js';
import { Color, DoubleSide, MeshStandardMaterial, Vector3 } from 'three';
import { materialsSteps } from './materials.js';
import { FRONT, K } from './plan.js';
import { shrineShared } from '../../lib/shrine/context.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';

const KITS = new WeakMap();
export function kit(...a) { return through(kitSteps(...a)); }
export function* kitSteps(ctx) {
  let k = KITS.get(ctx);
  if (!k) {
    const m = yield* materialsSteps(ctx);
    m.fixture = m.solid('Chandelier glass', 0x7b694a, { emissive: 0xffb447, emissiveIntensity: 0 });
    m.eaveLight = m.solid('Cool roof floodlight glass', 0xb9bbba, { emissive: 0xc7e9ff, emissiveIntensity: 0 });
    m.gateSteel = m.solid('White gate steel', 0xe8e6e0, { roughness: 0.5 });
    m.channel = m.solid('Slow water in the channels', 0x2e3a2c, { roughness: 0.12, metalness: 0.1 });
    // sun-bleached mud brick and beaten earth: the clay, paler and greyer (itto-09)
    m.mud = m.clay.clone(); m.mud.name = 'Mud-brick garden walls'; m.mud.color.setRGB(1.6, 2.1, 2.95);
    m.earth = m.soil.clone(); m.earth.name = 'Dusty orchard soil'; m.earth.color.setRGB(1.5, 1.75, 2.1);
    KITS.set(ctx, k = { m, S: null });
    Object.defineProperty(k, 'mirrors', { get() { return shrineShared(ctx, { tile: '#4b5148', floor: '#8c7a66' }); } });
  }
  return k;
}

// One room's light. `lamp`: the chandelier; `win`: the middle of the windows, `dir`: the way their light falls.
export function roomLight({ lamp, win, dir = [0, 0, -1], day = 1, glow = 0.24 }) {
  const at = ([x, y, z]) => new Vector3(x * K, y * K, FRONT + (z - FRONT) * K);   // the rooms are given in house units
  const u = {
    rLamp: { value: at(lamp) }, rWin: { value: at(win) }, rDir: { value: new Vector3(...dir).normalize() },
    rLampI: { value: 0.35 }, rDay: { value: day }, rGlow: { value: glow }, rLampCol: { value: new Color(0xffd9a0) },
  };
  return {
    u, day, glow,
    // daylight goes with the sun, the lamps stay lit, brighter after dark
    set(night) { u.rDay.value = day * (1 - night); u.rLampI.value = 0.28 + 0.62 * night; u.rGlow.value = glow * (1 - 0.45 * night); },
  };
}

// Dress a material for a room: the outdoor lights hardly reach it; the room's own light falls on it instead.
export function indoor(material, room) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? '';
  material.onBeforeCompile = (sh, r) => {
    before?.call(material, sh, r);
    Object.assign(sh.uniforms, room.u);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rLamp, rWin, rDir, rLampCol; uniform float rLampI, rDay, rGlow;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse *= 0.03; reflectedLight.directSpecular *= 0.05; reflectedLight.indirectDiffuse *= 0.12;
        {
          vec3 e = vViewPosition;                                  // from the surface to the eye, view space
          vec3 toLamp = (viewMatrix * vec4(rLamp, 1.0)).xyz + e, toWin = (viewMatrix * vec4(rWin, 1.0)).xyz + e;
          vec3 dw = (viewMatrix * vec4(rDir, 0.0)).xyz;
          float dl = length(toLamp), dn = length(toWin);
          float lamp = (0.3 + 0.7 * max(dot(normal, toLamp / dl), 0.0)) * 5.2 / (2.2 + dl * dl);
          float sky = (0.35 + 0.65 * max(dot(normal, toWin / dn), 0.0)) * (0.5 + 0.5 * max(dot(-dw, toWin / dn), 0.0)) * 7.5 / (6.0 + dn * dn);
          vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
          vec3 amb = vec3(rGlow) * (0.82 + 0.18 * dot(normal, up));
          vec3 light = amb + rLampCol * lamp * rLampI + vec3(0.93, 0.98, 1.05) * sky * rDay;
          reflectedLight.indirectDiffuse += diffuseColor.rgb * light;
          reflectedLight.indirectSpecular += vec3(0.05) * pow(max(dot(reflect(-normalize(e), normal), toLamp / dl), 0.0), 40.0) * (1.0 - roughnessFactor) * rLampI * 6.0;
        }`);
  };
  material.customProgramCacheKey = () => key + '|akb-indoor';
  return material;
}

// The finishes of one room, all under its own light.
export function roomMaterials(ctx, room) {
  const { m, mirrors } = kit(ctx);
  const own = (o) => indoor(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, ...o }), room);
  const plaster = own({ name: 'Limewashed gypsum', color: 0xf3efe7, normalMap: m.plaster.normalMap });
  plaster.normalScale.set(0.22, 0.22);
  return {
    plaster,
    fine: own({ name: 'Carved gypsum', color: 0xf6f2ea, roughness: 0.82, side: DoubleSide }),
    wood: own({ name: 'Varnished door wood', color: 0x7a3f24, map: m.wood.map, normalMap: m.wood.normalMap, roughness: 0.42 }),
    lath: own({ name: 'Ceiling lattice', color: 0xb0763f, roughness: 0.6 }),
    brick: own({ name: 'Stairwell brick', map: m.brick.map, normalMap: m.brick.normalMap, roughness: 0.92 }),
    stone: own({ name: 'Worn stone treads', color: 0xb9b2a6, map: m.stone.map, normalMap: m.stone.normalMap }),
    floor: own({ name: 'Square brick paving', color: 0xc9b195, map: m.stone.map, roughness: 0.72 }),
    dark: own({ name: 'Black painted chest', color: 0x1b1a19, roughness: 0.45 }),
    gold: own({ name: 'Gilt brass', color: 0xc9922e, roughness: 0.3 }),
    pane: own({ name: 'Window glass, daylight', color: 0xdfe9ec, roughness: 0.15 }),
    glass: new MeshStandardMaterial({ name: 'Door glass', color: 0xdfe9ea, roughness: 0.06, transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide }),
    candle: new MeshStandardMaterial({ name: 'Candle bulbs', color: 0xfff4dc, emissive: 0xffdf9e, emissiveIntensity: 1.6, vertexColors: true }),
    get mirror() { return this._m ||= mirrorMaterial(mirrors, { facet: 0.16, cell: 0.9, line: 0.012, tint: '#cfd9d2', tilt: 0.07, env: 1.05 }); },
    get green() { return this._g ||= mirrorMaterial(mirrors, { facet: 0.3, cell: 0.6, line: 0.03, tint: '#93a89b', tilt: 0.05, env: 0.85, plaster: '#d8d6cb' }); },
    get dim() { return this._d ||= mirrorMaterial(mirrors, { facet: 0.22, cell: 0.75, line: 0.02, tint: '#6f8286', tilt: 0.16, env: 0.75 }); },
  };
}

// A paving of square tiles with fine joints, in world metres (a shader pattern over the floor's own material).
export function tiled(material, size = 0.3, tone = 0.1) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey?.() ?? '';
  material.onBeforeCompile = (sh, r) => {
    before?.call(material, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTile;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTile = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTile;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 t = vTile.xz / ${size.toFixed(3)}; vec2 f = abs(fract(t) - 0.5); vec2 w = fwidth(t) + 0.012;
          float j = max(smoothstep(0.488 - w.x, 0.5, f.x), smoothstep(0.488 - w.y, 0.5, f.y));
          float h = fract(sin(dot(floor(t), vec2(12.99, 78.23))) * 43758.5);
          diffuseColor.rgb *= (1.0 - ${tone.toFixed(2)} + ${(2 * tone).toFixed(2)} * h) * mix(1.0, 0.72, j * (1.0 - smoothstep(0.2, 0.7, w.x))); }`);
  };
  material.customProgramCacheKey = () => key + '|akb-tiled' + size;
  return material;
}
