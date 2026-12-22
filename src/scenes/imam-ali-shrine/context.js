// What the shrine's parts share, made once per scene context (or once per part shown alone in the part viewer): the
// shrine library's uniforms and environments (src/lib/shrine), and the place's own materials: the painted arcade
// tile, the niche tile, the gilding of the iwan, dome and minarets, the courtyard marble, plaster, wood, brick.
import { MeshStandardMaterial, Color, DoubleSide, Vector3 } from 'three';
import { shrineShared } from '../../lib/shrine/context.js';
import { goldPlates, goldMaterial } from '../../lib/shrine/gold.js';
import { marblePaving, marbleMaterial } from '../../lib/shrine/marble.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { sharedFor } from './arcade-sheet.js';
import { interior, stone } from './interior-sheet.js';

const CACHE = new WeakMap();

// the camera looks west at the gold iwan; the morning sun stands behind it over the courtyard's east side
export const SUN_DIR = new Vector3(0.55, 0.62, 0.3).normalize();

export function shared(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const S = shrineShared(ctx, { sunDir: SUN_DIR, wallTop: 0.24, tile: '#2a2a3c', frame: '#b49250', floor: '#a49c8e', gold: '#c99a3c', flood: '#ffe9b4' });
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
    m.emissive = new Color('#ffcf8a'); m.emissiveMap = t; m.emissiveIntensity = 0; m.userData.glow = glow;
    return m;
  });
  tiled('bay', 'bay', 0.22); tiled('block', 'block', 0.3); tiled('panel', 'panel', 0.36);
  tiled('niche', 'niche', 0.75, { per: 2 }); tiled('low', 'plaster', 0.7, { per: 1.9, rough: 0.6, env: 0.2 });
  // the gold: plates on the dome and minaret shafts (courses of gilded tiles, the "bricks" of the photos b05)
  const plates = goldPlates(key, { rows: 18, cols: 11, seed: 1401, seam: 0.3, vary: 0.5 }), net = goldPlates(key, { rows: 14, cols: 14, seed: 1403, seam: 0.5, vary: 0.4, net: true });
  lazy('goldDome', () => goldMaterial(S, plates, { rep: [1, 1], color: 0xf0c060, rough: 0.24, env: 1.25, flood: 0.42, envNight: 1.7, sheen: 2.4, floodY: new Vector3(15, 13, 0.4), upMin: 0.3, key: 'dome' }));
  lazy('goldWall', () => goldMaterial(S, plates, { world: 4.2, color: 0xe9b95e, rough: 0.26, env: 1.2, flood: 0.45, envNight: 1.6, sheen: 2.0, pools: 4.2, floodY: new Vector3(1, 17, 0.5), upMin: 0.3, key: 'wall' }));
  lazy('goldShaft', () => goldMaterial(S, net, { rep: [1, 1], color: 0xeec066, rough: 0.22, env: 1.3, flood: 0.5, envNight: 1.7, sheen: 2.4, floodY: new Vector3(2, 26, 0.3), upMin: 0.45, key: 'shaft' }));
  lazy('goldHood', () => { const m = goldMaterial(S, null, { color: 0xf0bd5c, rough: 0.18, env: 1.25, envNight: 1.8, flood: 0.5, sheen: 1.5, floodY: new Vector3(7, 9, 0.2), key: 'hood' }); m.vertexColors = true; m.side = DoubleSide; return m; });
  lazy('goldTrim', () => goldMaterial(S, null, { color: 0xe6b45a, rough: 0.28, env: 1.1, flood: 0.45, envNight: 1.5, sheen: 1.8, key: 'trim' }));
  // gold inside the rooms: lit by their own lamps, the same by day and night
  lazy('goldIn', () => new MeshStandardMaterial({ color: new Color('#e6b04c'), metalness: 1, roughness: 0.27, envMap: S.env.room, envMapIntensity: 1.5 }));
  lazy('marble', () => marbleMaterial(S, marblePaving(key, { size: 768, panel: 7.2, slab: [1.2, 0.6], strip: 0.3, base: [0.88, 0.87, 0.84], dark: [0.38, 0.36, 0.36] }), { rough: 0.45, env: 0.6, envNight: 1.2 }));
  lazy('plaster', () => { const m = new MeshStandardMaterial({ color: new Color('#e2dccd'), roughness: 0.85, emissive: new Color('#ffcf8a'), emissiveIntensity: 0, side: DoubleSide }); m.userData.glow = 0.3; return m; });
// the roofs: square tan paving bricks, stained and mended; the courtyard's stonework: pale marble slabs with grey veins;
  // the platform's wall: green-grey marble slabs (a08, n13)
  const slabs = (n, m, cols, rust, joint, seed) => { const t = stone(512, n, seed, cols, rust, joint); t.repeat.set(1 / m, 1 / m); return t; };
  lazy('roof', () => new MeshStandardMaterial({ map: slabs(12, 6, ['#a3947b', '#b3a48a', '#beb097'], '#8d7b60', '#857760', 621), roughness: 0.95 }));
  lazy('brick', () => new MeshStandardMaterial({ color: new Color('#a98260'), roughness: 0.95 }));
  const glowing = (map, glow, rough) => { const m = new MeshStandardMaterial({ map, roughness: rough, emissive: new Color('#ffcf8a'), emissiveMap: map, emissiveIntensity: 0 }); m.userData.glow = glow; return m; };
  lazy('stone', () => glowing(slabs(4, 3.2, ['#c4bfb2', '#d6d1c5', '#e2ded4'], '#a49c8c', '#a9a294', 622), 0.3, 0.5));
  lazy('greenStone', () => glowing(slabs(4, 4.4, ['#6f7d62', '#8b987a', '#a9b195'], '#8a6a48', '#5c6650', 623), 0.35, 0.3));
  lazy('darkStone', () => new MeshStandardMaterial({ color: new Color('#3d3a38'), roughness: 0.35 }));
  lazy('wood', () => new MeshStandardMaterial({ color: new Color('#a8521c'), roughness: 0.5 }));
  lazy('glass', () => new MeshStandardMaterial({ color: new Color('#26313a'), roughness: 0.15, metalness: 0.4 }));
  lazy('silver', () => { const m = new MeshStandardMaterial({ color: new Color('#d8dade'), metalness: 1, roughness: 0.24, envMap: S.env.room, envMapIntensity: 1.1 }); return m; });
  lazy('mirror', () => mirrorMaterial(S, { facet: 0.045, cell: 0.5, tint: '#eef0f2' }));
  lazy('mirrorGold', () => mirrorMaterial(S, { facet: 0.045, cell: 0.5, tint: '#f3ecdd', gold: '#d9a84e' }));
  // walls and roofs are single sheets here: let both their faces cast, so no sun leaks into the rooms behind them
  for (const n of ['roof', 'bay', 'block', 'brick', 'goldWall', 'plaster', 'niche', 'low', 'stone']) M[n].shadowSide = DoubleSide;
  // night: every courtyard material with a glow follows the lamps
  const lampUp = (k) => { for (const n of ['bay', 'block', 'panel', 'niche', 'low', 'plaster', 'stone', 'greenStone']) { const d = Object.getOwnPropertyDescriptor(M, n); if (d && 'value' in d && d.value.userData.glow) d.value.emissiveIntensity = Math.max(n === 'plaster' ? 0.14 : 0, d.value.userData.glow * k); } };
  C = { S, M, U: S.U, I: interior(S, Math.min(innerWidth, innerHeight) < 600), lampUp };
  CACHE.set(ctx, C);
  return C;
}
