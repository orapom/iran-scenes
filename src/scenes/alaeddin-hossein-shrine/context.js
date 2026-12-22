// What the shrine's parts share, made once per scene context: the shrine library's uniforms and environments, and the
// place's own materials (glazed tile sheets, yellow brick, pale stone, gilded metal, roof tin, wood, ironwork). By night
// the lamps' light on a surface is a glow of its own picture: `glow` says how much and in which colour.
import { AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, SpriteMaterial, Vector3 } from 'three';
import { shrineShared } from '../../lib/shrine/context.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { marblePaving, marbleMaterial } from '../../lib/shrine/marble.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { frontSheet } from './sheet-front.js';
import { sideSheet } from './sheet-side.js';
import { wingSheet, baySheet } from './sheet-brick.js';
import { bandSheet, brickSheet, cellSheet, domeSheet, greeting, insideSheet, doorSheet, moldSheet, shaftSheet, smallSheet, woodSheet } from './sheets.js';

export const SUN_DIR = new Vector3(-0.42, 0.62, 0.66).normalize();   // the front looks south-south-west: an afternoon sun
const CACHE = new WeakMap();

export function shared(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const S = shrineShared(ctx, { sunDir: SUN_DIR, wallTop: 0.16, tile: '#7d8488', frame: '#cdb27c', floor: '#c4b096', gold: '#c99a3c', flood: '#ffd38a' });
  if (ctx.standalone && ctx.col?.sky1) Object.defineProperty(S.U.uLamp, 'value', { get: () => Math.min(1, Math.max(0, 1.05 - ctx.col.sky1.b / 0.6)), set() {} });
  const phone = typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 600, k = phone ? 0.6 : 1, M = {}, made = [];
  const lazy = (name, make) => Object.defineProperty(M, name, { get() { const v = make(); v.name = name; Object.defineProperty(M, name, { value: v }); made.push(v); return v; }, configurable: true, enumerable: true });
  // the floodlights stand low: their light is strongest near `y0`, falls to `lo` at `y1`, and lies a little uneven
  const pool = (m, y0, y1, lo) => { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float fh = clamp((vFl.y - ${y0.toFixed(1)}) / ${(y1 - y0).toFixed(1)}, 0.0, 1.0); vec3 fv = normalize(vViewPosition); totalEmissiveRadiance *= mix(1.15, ${lo.toFixed(2)}, pow(fh, 0.8)) * (0.86 + 0.14 * sin(vFl.x * 1.05 + 0.6) * (1.0 - fh)) * (0.45 + 0.6 * clamp(dot(normal, fv), 0.0, 1.0)); }`); }; m.customProgramCacheKey = () => `alaeddin-pool-${y0}-${y1}-${lo}`; return m; };
  const lit = (m, glow, col = '#fff0d8') => { m.emissive = new Color(col); m.emissiveMap = m.map; m.emissiveIntensity = 0; m.userData.glow = glow; return m; };
  const tile = (name, make, glow, o = {}) => lazy(name, () => { const t = make(); if (o.per) t.repeat.set(1 / o.per, 1 / o.per); const m = lit(tileMaterial(S, t, null, { rough: o.rough ?? 0.34, env: o.env ?? 0.3, envNight: 0.25 }), glow, o.col); if (o.two) m.side = DoubleSide; return o.pool ? pool(m, ...o.pool) : m; });
  tile('front', () => frontSheet(k).P.texture(), 0.72, { col: '#f2f4ff', pool: [2, 12, 0.45] }); tile('side', () => sideSheet(k).P.texture(), 0.34, { pool: [1, 12, 0.35] }); tile('band', () => bandSheet(k), 0.6, { col: '#f2f4ff' });
  tile('wing', () => wingSheet(k).P.texture(), 0.2, { rough: 0.7, env: 0.12, pool: [1, 12, 0.3] }); tile('bay', () => baySheet(k).P.texture(true), 0.1, { rough: 0.7, env: 0.12 });
  tile('dome', () => domeSheet(k), 1.15, { rough: 0.28, env: 0.22, col: '#ff9c3c', pool: [16, 31, 0.5] }); tile('shaft', () => shaftSheet(phone ? 160 : 256), 0.55, { rough: 0.26, env: 0.25, col: '#d8e4ff', pool: [2, 22, 0.4] });
  tile('porch', () => insideSheet('porch', 384), 0.95, { per: 1.2, col: '#f4fff2', two: true, env: 0.06 }); tile('iwan', () => insideSheet('porch', 384), 1.15, { per: 1.2, two: true, env: 0.06 }); tile('green', () => insideSheet('porch', 384), 1.0, { per: 1.2, col: '#58ff8e', two: true, env: 0.06 });
  tile('deep', () => insideSheet('deep', 384), 0.35, { per: 1.2, two: true, env: 0.1 }); tile('vault', () => insideSheet('vault', 512), 0.9, { per: 3.6, two: true }); tile('girih', () => insideSheet('girih', 384), 0.6, { per: 1.2, col: '#ffb45a' });
  tile('brick', () => brickSheet(), 0.2, { rough: 0.75, env: 0.1 }); tile('mold', () => moldSheet(), 0.45, { rough: 0.45, env: 0.22 }); M.mold.map.repeat.set(1, 1 / 1.04);
  const stone = (name, o, glow) => lazy(name, () => { const p = marblePaving(ctx.renderer, o), m = new MeshStandardMaterial({ map: p.map, roughness: 0.55 }); m.map = p.map.clone(); m.map.repeat.set(1 / p.metres, 1 / p.metres); return lit(m, glow); });
  stone('plinth', { size: 512, panel: 4, slab: [1.0, 0.8], strip: 0.012, base: [0.83, 0.72, 0.58], dark: [0.6, 0.5, 0.4], seed: 61 }, 0.4);
  stone('white', { size: 512, panel: 4, slab: [2.0, 1.0], strip: 0.01, base: [0.95, 0.92, 0.84], dark: [0.75, 0.72, 0.64], seed: 62 }, 0.6);
  stone('render', { size: 512, panel: 4, slab: [1.33, 0.8], strip: 0.01, base: [0.95, 0.92, 0.86], dark: [0.8, 0.76, 0.7], seed: 63 }, 0.12);
  stone('basalt', { size: 512, panel: 2, slab: [0.4, 0.2], strip: 0.012, base: [0.2, 0.21, 0.22], dark: [0.1, 0.1, 0.1], seed: 64 }, 0.05);
  // the paving: travertine slabs, honey and pink, polished by feet (bl05, bl07, nd22); the outer square's are bigger
  lazy('paving', () => marbleMaterial(S, marblePaving(ctx.renderer, { size: phone ? 512 : 1024, panel: 9.6, slab: [1.2, 0.6], strip: 0.4, base: [0.80, 0.69, 0.56], dark: [0.86, 0.78, 0.67], seed: 71 }), { rough: 0.62, env: 0.32, envNight: 0.7 }));
  const flat = (name, col, rough = 0.6, o = {}) => lazy(name, () => new MeshStandardMaterial({ color: new Color(col), roughness: rough, ...o }));
  flat('tin', '#4a322a', 0.55, { metalness: 0.25, side: DoubleSide }); flat('soffit', '#5a4030', 0.8); flat('roof', '#8b8579', 0.95); flat('wood', '#7c4326', 0.5); flat('dark', '#1d1f22', 0.25); flat('glass', '#27333a', 0.12, { metalness: 0.4 });
  flat('iron', '#c4c8c6', 0.45, { metalness: 0.35, side: DoubleSide }); flat('pot', '#7d8078', 0.85); flat('urn', '#c9a873', 0.8); flat('cabin', '#e9ebea', 0.6); flat('blue', '#24468c', 0.5); flat('concrete', '#a79d8c', 0.95); flat('asphalt', '#8a857b', 0.98); flat('green2', '#2f7a4c', 0.6);
  lazy('gold', () => goldMaterial(S, null, { color: 0xb9855a, rough: 0.5, env: 0.85, envNight: 0.6, flood: 0.34, sheen: 0.9, floodY: new Vector3(22, 8, 0.2), upMin: 0.5, key: 'cap' })); M.gold.side = DoubleSide;
  lazy('cupIn', () => { const m = new MeshStandardMaterial({ color: new Color('#a9763a'), roughness: 0.6, side: DoubleSide, emissive: new Color('#ffb64a'), emissiveIntensity: 0 }); m.userData.glow = 1.05; return m; });
  lazy('neon', () => { const t = greeting(k), m = new MeshBasicMaterial({ map: t, alphaMap: null, alphaTest: 0.5, color: '#b01f2c', side: DoubleSide, toneMapped: false }); m.userData.basic = [new Color('#a81d2a'), new Color('#ff4a3a')]; return m; });
  // the gold doors: blue and gold enamel leaves with three lobed medallions; the tympanum over them; a pierced window
  tile('doorLeaf', () => doorSheet('leaf'), 0.7, { rough: 0.3, env: 0.6 }); tile('doorTile', () => doorSheet('top'), 0.7); tile('lattice', () => doorSheet('lattice'), 0.8, { col: '#c8f0dc' });
  tile('cells', () => cellSheet(), 0.5, { two: true, col: '#d8e4ff' }); tile('check', () => smallSheet('check'), 0.5); tile('drum', () => smallSheet('drum'), 0.8, { col: '#ffb45a' });
  lazy('brass', () => new MeshStandardMaterial({ color: '#b08d4c', metalness: 0.9, roughness: 0.35, envMap: S.env.day, envMapIntensity: 1 }));
  tile('screen', () => woodSheet('screen'), 0.12, { rough: 0.6, env: 0.05 }); tile('fence', () => woodSheet('fence'), 0.05, { rough: 0.5, two: true }); M.fence.alphaTest = 0.5; tile('side2', () => insideSheet('drumlet', 384), 0.3, { per: 1.2 }); tile('clockFace', () => woodSheet('clock'), 0.9);
  flat('rose', '#b98a78', 0.8);
  // the red letters' glow in the air round them, only by night
  lazy('halo', () => new MeshBasicMaterial({ map: greeting(k, true), color: '#ff2a18', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false, side: DoubleSide })); lazy('tipGlow', () => new SpriteMaterial({ map: S.glow, color: '#3cff86', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  const bulb = (name, day, night) => lazy(name, () => { const m = new MeshBasicMaterial({ color: day, toneMapped: false }); m.userData.basic = [new Color(day), new Color(night)]; return m; });
  bulb('globe', '#e9e6de', '#fff6e2'); bulb('bulb', '#d9d6c8', '#fff3d0'); bulb('crystal', '#8f897a', '#fff1cf'); bulb('led', '#c9c4b4', '#f4f8ff'); bulb('greenLamp', '#3a5a40', '#5cff9a');
  C = { S, M, U: S.U, phone, k,
    setLamps(l) { for (const m of made) { if (m.userData.glow != null) m.emissiveIntensity = m.userData.glow * l; const b = m.userData.basic; if (b) m.color.copy(b[0]).lerp(b[1], l); if (m.name === 'halo') m.opacity = 0.75 * l; if (m.name === 'tipGlow') m.opacity = 0.5 * l; } } };
  CACHE.set(ctx, C); return C;
}
