// The materials, shared by every part of the scene, and how they change at night. The gold is the
// shrine library's; the other colours are read by eye from the photos and, for ground and roofs, the satellite picture.
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, LineBasicMaterial, MeshBasicMaterial, MeshStandardMaterial, PointsMaterial, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';

import { goldMaterial } from '../../lib/shrine/gold.js';
import { night, polished, uplit } from './floor-shader.js';
import { boardTexture, frondTexture, leafTexture, netTexture, wrapTexture } from './plaza-tex.js';
import { tile } from './tiles.js';
import { shrineShared } from '../../lib/shrine/context.js';

const CACHE = new WeakMap();

// a soft round glow for the floodlights at night
function glowDot() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, a] of [[0, 1], [0.08, 0.9], [0.2, 0.32], [0.5, 0.09], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new CanvasTexture(c);
}
// the glow of a mast: a bright core and a wide thin haze in one sprite
function mastGlow() {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  for (const [t, a] of [[0, 1], [0.06, 0.92], [0.15, 0.35], [0.26, 0.19], [0.38, 0.115], [0.55, 0.05], [0.8, 0.014], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`);
  x.fillStyle = g; x.fillRect(0, 0, N, N); return new CanvasTexture(c);
}
// a plain round dot
function disc() { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 15.5, 0, 7); x.fill(); return new CanvasTexture(c); }
const LIT = new Color('#fff3dc').multiplyScalar(1.6);
const BULB = new Color('#cfe4ff').multiplyScalar(1.3);
const LED = new Color('#7dffb0').multiplyScalar(2.4);
const COLD = new Color('#e8f1ff').multiplyScalar(2.2);
// trunks of date palms: rows of old leaf bases, drawn as overlapping scales
function scales() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#4a3d30'; x.fillRect(0, 0, 128, 128);
  for (let r = -1; r < 5; r++) for (let i = -1; i < 5; i++) { const u = i * 32 + (r % 2 ? 16 : 0), v = r * 32, g = x.createLinearGradient(0, v, 0, v + 40); g.addColorStop(0, '#b9a386'); g.addColorStop(0.6, '#8a745a'); g.addColorStop(1, '#5a4a39'); x.fillStyle = g; x.beginPath(); x.moveTo(u + 2, v + 6); x.lineTo(u + 16, v); x.lineTo(u + 30, v + 6); x.lineTo(u + 16, v + 38); x.fill(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.repeat.set(3, 1); return t;
}
export function materials(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const std = (color, o = {}) => new MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
  const pat = (o, rough = 0.42) => { const map = tile(o); return std('#ffffff', { map, emissiveMap: map, roughness: rough }); };
  const S = shrineShared(ctx), FROND = frondTexture(), NET = netTexture(), BOARD = boardTexture(), M = {
    land: std('#a8977b', { roughness: 1, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 40 }), street: std('#6d6a65', { roughness: 0.95 }), plaza: polished(std('#d3d3d1', { roughness: 0.7 })),
    town: std('#b9a88c'), canopy: std('#f1eee6'), post: std('#8d887e'),
    husaynWall: std('#e3d6bc'), husaynGate: std('#bfa77e', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), husaynRoof: std('#ddd8cc'),
    abbasWall: std('#aaa49f', { roughness: 0.6 }), abbasGate: std('#b8a684', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), abbasRoof: std('#cfc8b8'),
    whiteDome: std('#ebe7dc', { roughness: 0.6 }), lamp: new MeshBasicMaterial({ color: '#ffe2ae' }),
    gold: goldMaterial(S, null, { world: 1, sheets: { w: 0.5, h: 0.32, bond: true, tilt: 0.02, pillow: 0.014, tone: 0.13, joint: 0.005, seam: 0.4 }, color: 0xf2c268, rough: 0.24, env: 1.1, envNight: 0.8, flood: 1.0, sheen: 0.8, floodY: new Vector3(10, 24, 0.3), upMin: 0.35, key: 'bh' }),
    // by eye from p01 and p02 (grade D)
    husaynTrim: std('#f0e9da'), husaynArch: pat({ base: '#3d5076', line: '#6f9aa8', a: '#d8c9a4', b: '#b98a6a', fit: true }), husaynBand: pat({ base: '#5d6c92', line: '#8fb0b8', a: '#e3d9c0', b: '#c09a72', size: 1 }),
    abbasTrim: std('#3b7f86', { roughness: 0.45 }), abbasArch: pat({ base: '#77788f', line: '#4f93a0', a: '#dcd3c8', b: '#a08488', fit: true }), abbasBand: pat({ base: '#3f4873', line: '#4f8fa0', a: '#d9d2c0', b: '#b98a5a', size: 1.1 }),
    husaynTile: pat({ base: '#9498a2', line: '#5f8f9c', a: '#e6dcc4', b: '#b08a66', size: 1.4 }), husaynTile2: pat({ base: '#c9b891', line: '#5f8d92', a: '#4a5f94', b: '#a8684e', size: 1.1 }), abbasTile: pat({ base: '#7a819c', line: '#4c9aa2', a: '#ddd6c8', b: '#b58a62', size: 1.4 }), abbasTile2: pat({ base: '#ab9c8a', line: '#417f8e', a: '#3f5290', b: '#e0d3b8', size: 1.1 }),
    drumTile: pat({ base: '#50679c', line: '#7fb0c0', a: '#e2dcd4', b: '#a5768c', size: 1.8 }), roofTile: pat({ base: '#72989f', line: '#4b7384', a: '#d9cfae', b: '#c79a58', size: 1.6 }), roofTile2: pat({ base: '#747a9c', line: '#93a6c0', a: '#d5cfd4', b: '#9a6f86', size: 2.2 }),
    glass: std('#16405a', { roughness: 0.16, metalness: 0.25, side: DoubleSide }), tentEdge: std('#b89a5c', { roughness: 0.5, side: DoubleSide }), panel: std('#141a38', { roughness: 0.35, side: DoubleSide }),
    ornamentIn: polished(std('#ffffff', { roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), true),
    ornament: polished(std('#ffffff', { roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), true), mastLamp: new MeshBasicMaterial({ color: '#d8d8d4' }),
    halo: new PointsMaterial({ map: mastGlow(), color: new Color('#e6f0ff').multiplyScalar(1.7), size: 36, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }), tileTurq: std('#4aa3a6', { roughness: 0.4 }), bandBlue: std('#1b2a63', { roughness: 0.4 }),
    dark: std('#1d1814', { roughness: 0.7 }), ribGold: std('#c4a050', { roughness: 0.45, metalness: 0.12 }), flag: std('#b3121d', { side: DoubleSide }),
    frond: std('#ffffff', { side: DoubleSide, roughness: 0.75, map: FROND, alphaTest: 0.28 }), trunk: std('#cfc0aa', { roughness: 1, map: scales() }), fruit: std('#ffffff', { roughness: 0.6 }), dryFrond: std('#ffffff', { side: DoubleSide, roughness: 0.9, map: FROND, alphaTest: 0.28 }),
    metal: std('#e3e5e4', { roughness: 0.45, metalness: 0.25, side: DoubleSide }), teal: std('#1f6f78', { roughness: 0.5 }), stone: std('#a9a59c'), stoneWhite: std('#dddad2', { roughness: 0.6 }), niche: std('#ffffff', { roughness: 0.5, map: NET, emissiveMap: NET }), soil: std('#6b5a44', { roughness: 1 }),
    iron: std('#2b2c2b', { roughness: 0.5, metalness: 0.4 }), leaf: std('#ffffff', { vertexColors: true, map: leafTexture(), alphaTest: 0.4, side: DoubleSide, roughness: 0.75 }), frameBlue: std('#25447a', { roughness: 0.75 }), ribGrey: std('#beb49c', { roughness: 0.5, metalness: 0.3 }),
    wire: new LineBasicMaterial({ color: '#5a5850', transparent: true, opacity: 0.28 }), bulb: new PointsMaterial({ map: disc(), alphaTest: 0.5, color: '#cfc6aa', size: 0.13 }),
    ledGlow: new PointsMaterial({ map: glowDot(), color: new Color('#48e88c'), size: 1.3, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }), postYellow: std('#cba862', { roughness: 0.6 }),
    cloth: std('#ffffff', { side: DoubleSide, roughness: 0.9 }), goods: std('#ffffff', { vertexColors: true }), panelWhite: std('#ffffff', { roughness: 0.6 }), timber: std('#ab9c90', { roughness: 0.75, map: BOARD, emissiveMap: BOARD }), screenBlue: std('#2fa3b4', { roughness: 0.45 }), screenOff: std('#4c4a46', { roughness: 0.6 }),
    ribWrap: std('#ffffff', { roughness: 0.5, map: wrapTexture(false), emissiveMap: wrapTexture(true) }), grille: std('#9a9a94', { roughness: 0.6 }), signGreen: std('#3c8a72'), signBlue: std('#4a70a8'),
    led: new MeshBasicMaterial({ color: '#c9c8c0' }), tube: new MeshBasicMaterial({ color: '#d8d8d4' }),
    haloWarm: new PointsMaterial({ map: glowDot(), color: '#ffc37a', size: 2.4, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }),
  };
  // floodlit at night: how much of its own colour each surface shows (assumed)
  const glow = { cloth: 0.62, goods: 0.62, panelWhite: 0.42, timber: 0.3, screenBlue: 0.22, screenOff: 0.12, ribWrap: 1.7, grille: 0.2, signGreen: 0.6, signBlue: 0.6, post: 0.5, iron: 0.4, postYellow: 0.4, soil: 0.05, metal: 0.1, teal: 0.35, stone: 0.2, stoneWhite: 0.35, niche: 0.9, leaf: 1, dryFrond: 0.8, fruit: 0.4, frameBlue: 0.22, ribGrey: 0.13, husaynWall: 0.52, husaynGate: 0.42, husaynRoof: 0.12, abbasWall: 0.34, abbasGate: 0.42, abbasRoof: 0.12, canopy: 0.42, husaynTrim: 0.42, husaynArch: 0.5, husaynBand: 0.4, abbasTrim: 0.4, abbasArch: 0.45, abbasBand: 0.45, husaynTile: 0.5, husaynTile2: 0.5, abbasTile: 0.45, abbasTile2: 0.45, tileTurq: 0.45, bandBlue: 0.5, dark: 1, ribGold: 0.34, frond: 1, drumTile: 0.6, roofTile: 0.2, roofTile2: 0.2, glass: 0.7, tentEdge: 0.4, panel: 0.3, trunk: 0.6, flag: 0.5, whiteDome: 0.16, town: 0.05, street: 0.05 };
  for (const k in glow) M[k].emissive = new Color(M[k].color).multiply(new Color('#fff1dc'));
  // ordinary nights: green light from below in the palms and ribs (p12, p39), warm light behind the openings, the shrine fronts washed from the ground
  for (const [k, c] of [['frond', '#54946c'], ['dryFrond', '#5f8562'], ['trunk', '#5c8a68'], ['leaf', '#5a8a62'], ['ribGrey', '#39b060'], ['ribWrap', '#c8ffdc'], ['post', '#8fb3a0'], ['iron', '#1d4a30'], ['niche', '#2fae62'], ['dark', '#ffb45e'], ['metal', '#9fb8a8']]) M[k].emissive.set(c);
  // under the masts: tops brightest, then the faces towards the lamps
  for (const k of ['canopy', 'stoneWhite', 'stone', 'frameBlue', 'panelWhite', 'timber', 'screenBlue', 'grille', 'postYellow', 'metal', 'teal', 'soil', 'fruit']) uplit(M[k], 'mast', '(0.5 + 1.4 * max(0.0, inverseTransformDirection(normal, viewMatrix).y) + 0.55 * abs(inverseTransformDirection(normal, viewMatrix).z)) * vec3(0.92, 1.0, 1.06)');
  for (const k of ['cloth', 'goods']) uplit(M[k], 'cloth', 'diffuseColor.rgb * vec3(1.0, 0.96, 0.86) * (0.7 + 0.5 * exp(-pow((y - 2.2) / 0.9, 2.0)))');
  uplit(M.ribWrap, 'wrap', 'vec3(0.62 + 0.38 * exp(-length(vViewPosition) / 45.0))');      // the light points fade a little with distance: the shrine front stays the brightest
  M.trunk.emissiveMap = M.trunk.map;
  for (const k of ['frond', 'dryFrond']) uplit(M[k], 'leaf', 'diffuseColor.rgb * 1.5 * (vec3(0.12) + vec3(1.0) * exp(-pow((y - 4.8) / 3.0, 2.0)) + vec3(0.6, 0.9, 0.6) * exp(-pow((y - 4.2) / 1.7, 2.0)))');
  uplit(M.leaf, 'bush', '(0.25 + 0.5 * y) * diffuseColor.rgb * 1.8'); uplit(M.post, 'post', '(vec3(0.10, 0.55, 0.22) * exp(-y / 4.0) + vec3(0.75, 0.85, 1.0) * (0.12 + smoothstep(8.0, 13.0, y)))'); uplit(M.ribGold, 'rib', 'mix(vec3(1.0), vec3(0.42, 1.1, 0.5), smoothstep(1.5, 5.0, y))'); uplit(M.trunk, 'trunk', 'vec3(0.15 + 1.3 * exp(-y / 2.6))'); uplit(M.dark, 'door', '(0.25 + 0.9 * exp(-pow((y - 2.4) / 1.5, 2.0))) * vec3(1.0)');
  for (const k of ['husaynWall', 'husaynGate', 'husaynTrim', 'husaynArch', 'husaynBand', 'husaynTile', 'husaynTile2', 'abbasWall', 'abbasGate', 'abbasTrim', 'abbasArch', 'abbasBand', 'abbasTile', 'abbasTile2']) uplit(M[k], k[0] === 'h' ? 'wall-h' : 'wall-a', k[0] === 'h' ? 'mix(vec3(0.62, 0.66, 0.78), vec3(1.75, 1.42, 1.0), exp(-y / 3.4)) * (0.55 + 0.45 * smoothstep(12.0, 4.0, y))' : 'mix(vec3(0.5, 0.95, 0.95), vec3(1.2, 1.35, 1.2), exp(-y / 3.4))');
  const setNight = (lamps) => { for (const k in glow) M[k].emissiveIntensity = glow[k] * lamps; S.setNight(lamps); M.gold.envMap = lamps > 0.5 ? S.env.night : S.env.day; M.gold.envMapIntensity = lamps > 0.5 ? 0.8 : 1.1; M.halo.opacity = lamps; M.haloWarm.opacity = 0.8 * lamps; M.ledGlow.opacity = 0.2 * lamps; for (const k of ['halo', 'haloWarm', 'ledGlow']) M[k].visible = lamps > 0.01; night.value = lamps; M.bulb.color.set('#cfc6aa').lerp(BULB, lamps); M.bulb.size = 0.13; M.led.color.set('#c9c8c0').lerp(LED, lamps); M.tube.color.set('#d8d8d4').lerp(LIT, lamps); M.lamp.color.set('#d8d8d4').lerp(LIT, lamps); M.mastLamp.color.set('#d8d8d4').lerp(COLD, lamps); };
  setNight(0);
  C = { M, setNight }; CACHE.set(ctx, C); return C;
}
