// What the shrine's parts share, made once per scene context (or once per part shown alone in the part viewer): the
// shrine library's uniforms and environments (src/lib/shrine), and the place's own materials: the painted arcade
// tile, the niche tile, the gilding of the iwan, dome and minarets, the courtyard marble, plaster, wood, brick.
import { MeshStandardMaterial, Color, DoubleSide, Vector3, CanvasTexture, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
import { shrineShared } from '../../lib/shrine/context.js';
import { goldPlates, goldMaterial } from '../../lib/shrine/gold.js';
import { marblePaving, marbleMaterial } from '../../lib/shrine/marble.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { sharedFor } from './arcade-sheet.js';
import { umbrellaSpots } from './umbrella-spots.js';
import { interior, stone } from './interior-sheet.js';

const CACHE = new WeakMap();

// the camera looks west at the gold iwan; the morning sun stands behind it over the courtyard's east side
export const SUN_DIR = new Vector3(0.55, 0.62, 0.3).normalize();

export function shared(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const S = shrineShared(ctx, { sunDir: SUN_DIR, wallTop: 0.24, tile: '#2a2a3c', frame: '#b49250', floor: '#a49c8e', gold: '#c99a3c', flood: '#ffe6a6', sky: [[0.92, 1.02, 1.2], [0.2, 0.36, 0.86]], floorVary: 0.6 });
  // a part shown alone (the part viewer) has no scene to set the lamps: read day or night from the palette it is given
  if (ctx.standalone && ctx.col?.sky1) Object.defineProperty(S.U.uLamp, 'value', { get: () => Math.min(1, Math.max(0, 1.05 - ctx.col.sky1.b / 0.6)), set() {} });
  const key = ctx.renderer;
  const M = {};
  const lazy = (name, make) => Object.defineProperty(M, name, { get() { const v = make(); Object.defineProperty(M, name, { value: v }); return v; }, configurable: true, enumerable: true });
  const sheet = () => sharedFor(ctx);
  // the courtyard tile: by night the lamps' light on it is carried as a glow of its own picture (glow: how much)
  const tiled = (name, sheetOf, glow, o = {}) => lazy(name, () => {
    const P = sheet()[sheetOf](), t = P.texture(true), m = tileMaterial(S, t, P.normalTexture(1.6, true), { rough: o.rough ?? 0.42, env: o.env ?? 0.35 });
    if (o.per) { t.repeat.set(1 / o.per, 1 / o.per); m.normalMap.repeat.copy(t.repeat); }
    m.emissive = new Color('#ffe0ae'); m.emissiveMap = t; m.emissiveIntensity = 0; m.userData.glow = glow;
    return m;
  });
  tiled('bay', 'bay', 0.22); tiled('block', 'block', 0.3); tiled('fatimah', 'fatimah', 0.3); tiled('panel', 'panel', 0.3); tiled('panelLow', 'panelLow', 0.3); tiled('upBack', 'upBack', 0.8); tiled('lowBack', 'lowBack', 0.7, { rough: 0.6, env: 0.2 });
  tiled('niche', 'niche', 0.75, { per: 2 }); lazy('nicheAO', () => { const m = M.niche.clone(); m.vertexColors = true; m.side = DoubleSide; m.userData.glow = 0.75; return m; });
  tiled('low', 'plaster', 0.7, { per: 1.9, rough: 0.6, env: 0.2 });
  // the gold: plates on the dome and minaret shafts (courses of gilded tiles, the "bricks" of the photos b05)
  const plates = goldPlates(key, { rows: 18, cols: 11, seed: 1401, seam: 0.3, vary: 0.3, jit: 0.01, nails: false }), net = goldPlates(key, { rows: 14, cols: 14, seed: 1403, seam: 0.4, vary: 0.22, net: true, jit: 0.012 });
  const square = () => goldPlates(key, { rows: 10, cols: 10, seed: 1405, bond: false, seam: 0.2, vary: 0.12, jit: 0.006, nails: false });   // the flat front: square sheets 0.42 m a side (a13)
  lazy('goldDome', () => goldMaterial(S, plates, { rep: [1, 1], color: 0xf6c26e, rough: 0.17, env: 1.35, flood: 1.0, envNight: 0.8, sheen: 0.8, floodY: new Vector3(14.5, 13, 0.4), upMin: 0.2, fade: 0.6, spots: [12, 16.5, 1.5, 7.5], key: 'dome' }));
  lazy('goldWall', () => goldMaterial(S, square(), { world: 4.2, color: 0xf6c67c, rough: 0.12, env: 1.3, normal: 1, flood: 1.05, envNight: 0.9, sheen: 1.0, pools: 4.2, floodY: new Vector3(1, 15, 0.5), upMin: 0.28, fade: 0.8, key: 'wall' }));
  lazy('goldShaft', () => goldMaterial(S, net, { rep: [1, 1], color: 0xf3cc7c, rough: 0.13, env: 1.45, normal: 0.8, flood: 0.95, envNight: 0.8, sheen: 1.0, floodY: new Vector3(2, 22, 0.3), upMin: 0.22, fade: 0.7, spots: [3, 3.0, 6, 5.5], key: 'shaft' }));
  lazy('goldHood', () => { const m = goldMaterial(S, null, { color: 0xeeb24c, rough: 0.1, env: 1.5, envNight: 1.1, flood: 0.55, sheen: 1.0, floodY: new Vector3(7, 9, 0.2), key: 'hood' }); m.vertexColors = true; m.side = DoubleSide; return m; });
  lazy('goldTrim', () => goldMaterial(S, null, { color: 0xe9bf74, rough: 0.26, env: 1.15, flood: 0.55, envNight: 0.9, sheen: 1.0, key: 'trim' }));
  // gold inside the rooms: lit by their own lamps, the same by day and night
  lazy('goldIn', () => new MeshStandardMaterial({ color: new Color('#eec25c'), metalness: 1, roughness: 0.22, envMap: S.env.room, envMapIntensity: 1.5 }));
  lazy('marble', () => marbleMaterial(S, marblePaving(key, { size: 768, panel: 7.2, slab: [1.2, 0.6], strip: 0.3, base: [0.88, 0.87, 0.84], dark: [0.38, 0.36, 0.36] }), { rough: 0.4, env: 0.6, envNight: 1.2, lamps: { at: umbrellaSpots(), color: '#eaf2ff', k: 0.5, base: 0.24, reach: 11 } }));
  lazy('plaster', () => { const m = new MeshStandardMaterial({ color: new Color('#e2dccd'), roughness: 0.85, emissive: new Color('#ffdca6'), emissiveIntensity: 0, side: DoubleSide }); m.userData.glow = 0.3; return m; });
// the roofs: square tan paving bricks, stained and mended; the courtyard's stonework: pale marble slabs with grey veins;
  // the platform's wall: green-grey marble slabs (a08, n13)
  const slabs = (n, m, cols, rust, joint, seed, o) => { const t = stone(512, n, seed, cols, rust, joint, o); t.repeat.set(1 / m, 1 / m); return t; };
  lazy('roof', () => new MeshStandardMaterial({ map: slabs(12, 6, ['#a3947b', '#b3a48a', '#beb097'], '#8d7b60', '#857760', 621), roughness: 0.95 }));
  lazy('outer', () => { const P = sheet().outer(), t = P.texture(true); return new MeshStandardMaterial({ map: t, roughness: 0.9 }); });
  tiled('portal', 'portal', 0.35); tiled('passage', 'passage', 0.55);
  lazy('brick', () => new MeshStandardMaterial({ color: new Color('#a98260'), roughness: 0.95 }));
  const glowing = (map, glow, rough) => { const m = new MeshStandardMaterial({ map, roughness: rough, emissive: new Color('#ffdca6'), emissiveMap: map, emissiveIntensity: 0 }); m.userData.glow = glow; return m; };
  lazy('stone', () => glowing(slabs(4, 3.2, ['#c4bfb2', '#d6d1c5', '#e2ded4'], '#a49c8c', '#a9a294', 622), 0.3, 0.5));
  lazy('greenStone', () => glowing(slabs(4, 4.4, ['#8f9880', '#a5ac90', '#bdc0a4', '#d2d0b8'], '#93683c', '#7c8268', 623, { flow: 1.6, freq: 1.8, vein: 0.8 }), 0.45, 0.22));
  lazy('darkStone', () => new MeshStandardMaterial({ color: new Color('#3d3a38'), roughness: 0.35 }));
  // varnished honey-brown timber with its grain (c10, c08)
  lazy('wood', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), R = rng(640); g.fillStyle = '#9c5d2e'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { const x = R() * 256, w = 0.6 + R() * 2.6; g.strokeStyle = R() < 0.6 ? `rgba(84,42,16,${0.1 + R() * 0.25})` : `rgba(206,146,84,${0.08 + R() * 0.2})`; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 512; y += 64) g.lineTo(x + Math.sin(y * 6.283 / 512 + x) * 3, y); g.stroke(); } for (const x of [0, 128]) { g.fillStyle = 'rgba(50,24,8,0.5)'; g.fillRect(x, 0, 2, 512); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return new MeshStandardMaterial({ map: t, roughness: 0.4 }); });
  lazy('glass', () => new MeshStandardMaterial({ color: new Color('#26313a'), roughness: 0.15, metalness: 0.4 }));
  lazy('silver', () => { const m = new MeshStandardMaterial({ color: new Color('#d8dade'), metalness: 1, roughness: 0.24, envMap: S.env.room, envMapIntensity: 1.1 }); return m; });
  // mirror work: small triangles of silvered glass that flash by turns, under a net of painted cames (d02, d08, d11); the tomb
  // chamber's has none, only glass; `mirrorMuq` carries baked occlusion for cornices
  const silver = { tint: '#f3f3f1', tilt: 0.6, env: 2.1, low: 0.6, glow: 0.07 };
  lazy('mirror', () => mirrorMaterial(S, { ...silver, glass: 0.075, frame: 0.82, frameW: 0.009, frameCol: '#7b8496', glint: 0.8 }));
  lazy('mirrorBlue', () => mirrorMaterial(S, { ...silver, tint: '#f1ebdc', glass: 0.07, glow: 0.12, frame: 0.7, frameW: 0.01, frameCol: '#c3cad8', env: 2.3, glint: 1.1, flash: 1.2 }));
  lazy('mirrorGold', () => mirrorMaterial(S, { ...silver, glass: 0.085, frame: 1.05, frameW: 0.012, frameCol: '#b58f48', glint: 0.9 }));
  lazy('mirrorMuq', () => { const m = mirrorMaterial(S, { ...silver, glass: 0.05, env: 2.4, glint: 1.2 }); m.vertexColors = true; m.side = DoubleSide; return m; });
  // bright chased silver of the zarih, polished
  lazy('silverIn', () => new MeshStandardMaterial({ color: new Color('#e9e4d6'), metalness: 1, roughness: 0.17, envMap: S.env.room, envMapIntensity: 1.9 }));
  // walls and roofs are single sheets here: let both their faces cast, so no sun leaks into the rooms behind them
  for (const n of ['roof', 'bay', 'block', 'brick', 'goldWall', 'plaster', 'niche', 'low', 'stone']) M[n].shadowSide = DoubleSide;
  // night: every courtyard material with a glow follows the lamps
  const lampUp = (k) => { for (const n of ['bay', 'block', 'fatimah', 'panel', 'panelLow', 'upBack', 'lowBack', 'niche', 'nicheAO', 'low', 'plaster', 'stone', 'greenStone', 'portal', 'passage']) { const d = Object.getOwnPropertyDescriptor(M, n); if (d && 'value' in d && d.value.userData.glow) d.value.emissiveIntensity = Math.max(n === 'plaster' ? 0.14 : 0, d.value.userData.glow * k); } };
  // the inside is lit by lamps, the court by the sun: seen from outside by day the rooms must look dark, as to the eye or
  // a camera set for daylight; `adapt(k)`: 1 for an eye inside (or by night), down to 0.25 for one in the sun
  const base = new Map(), adapt = (k) => { const list = [...Object.getOwnPropertyNames(C.I).map((n) => Object.getOwnPropertyDescriptor(C.I, n)), ...['mirror', 'mirrorGold', 'mirrorBlue', 'mirrorMuq', 'silverIn', 'goldIn'].map((n) => Object.getOwnPropertyDescriptor(M, n))]; for (const d of list) { const m = d && d.value; if (!m || !m.isMaterial) continue; if (!base.has(m)) base.set(m, [m.emissiveIntensity, m.envMapIntensity]); const [e, v] = base.get(m); m.emissiveIntensity = e * k; m.envMapIntensity = v * k; } };
  C = { adapt, S, M, U: S.U, I: interior(S, Math.min(innerWidth, innerHeight) < 600), lampUp };
  CACHE.set(ctx, C);
  return C;
}
