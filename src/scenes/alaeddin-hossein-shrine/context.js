// What the shrine's parts share, made once per scene context: the shrine library's uniforms and environments, and the
// place's own materials (glazed tile sheets, yellow brick, pale stone, gilded metal, roof tin, wood, ironwork). By night
// the lamps' light on a surface is a glow of its own picture: `glow` says how much and in which colour.
import { AdditiveBlending, Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, SpriteMaterial, Vector2, Vector3 } from 'three';
import { shrineShared } from '../../lib/shrine/context.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { marblePaving, marbleMaterial } from '../../lib/shrine/marble.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';
import { frontSheet } from './sheet-front.js';
import { sideSheet } from './sheet-side.js';
import { sideBandSheet, wingBandSheet } from './side-band.js';
import { pierSignSheet } from './pier-signs.js';
import { wingSheet, baySheet } from './sheet-brick.js';
import { beads, mural, redRug, rope, scrollTile, starTile, sunVault } from './portico-sheets.js';
import { bandSheet, brickSheet, greeting, insideSheet, doorSheet, moldSheet, qadrSheet, shaftSheet, smallSheet, woodSheet } from './sheets.js';
import { printSheet, signSheet } from './cabin-sheets.js';
import { towerSheet } from './clock-tower.js';
import { pools, yardPools } from './night-pools.js';
import { strandSheet } from './chandelier.js';
import { domeSheet, glaze } from './dome-sheet.js';
import { octSheet } from './octagon-sheet.js';
import { cellTile, enamel, roseMarble, starWall } from './iwan-cells.js';
import { medallionSheet } from './medallions.js';
import { muqSheet } from './muqarnas.js';
import { boardSheet } from './board.js';
import { bandBrick, fanGlass, fretTile, knotTile, netPlaster } from './seminary-sheets.js';
import { fanPanel, leafPanel, mosqueTile } from './mosque-sheets.js';
import { cornerSheet } from './seminary-corner.js';
import { obsSheet } from './observatory.js';
import { galleryBack, galleryVault, iwanBack, iwanLattice, iwanVault, iwanWords, jambSheet } from './tile-fields-inside.js';
import { fasciaSheet } from './canopy.js';
import { flagSheet } from './flags.js';
import { carvedSheet, wordsSheet } from './gate.js';
import { settsSheet, wornPaving } from './setts-sheet.js';
import { plasticSheet } from './canopy-curtains.js';
import { pavingSheet, PAVE_PX } from './paving-sheet.js';
import { groundSheet } from './ground-sheets.js';
import { heartSheet } from './yard-kit.js';

export const SUN_DIR = new Vector3(-0.42, 0.62, 0.66).normalize();   // the front looks south-south-west: an afternoon sun
const CACHE = new WeakMap();

export function shared(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const S = shrineShared(ctx, { sunDir: SUN_DIR, wallTop: 0.16, tile: '#7d8488', frame: '#cdb27c', floor: '#c4b096', gold: '#c99a3c', flood: '#ffd38a' });
  if (ctx.standalone && ctx.col?.sky1) Object.defineProperty(S.U.uLamp, 'value', { get: () => Math.min(1, Math.max(0, 1.05 - ctx.col.sky1.b / 0.6)), set() {} });
  const phone = typeof innerWidth === 'number' && Math.min(innerWidth, innerHeight) < 600, k = phone ? 0.6 : 1, M = {}, made = [], plainOf = new Map();   // plainOf: each material's own shader patch, before the sky adds its grading
  const lazy = (name, make) => Object.defineProperty(M, name, { get() { const v = make(); v.name = name; plainOf.set(name, [v.onBeforeCompile, v.customProgramCacheKey]); Object.defineProperty(M, name, { value: v }); made.push(v); return v; }, configurable: true, enumerable: true });
  // the floodlights stand low: their light is strongest near `y0`, falls to `lo` at `y1`, and lies a little uneven
  const pool = (m, y0, y1, lo, foot = 1.15) => { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float fh = clamp((vFl.y - ${y0.toFixed(1)}) / ${(y1 - y0).toFixed(1)}, 0.0, 1.0); vec3 fv = normalize(vViewPosition); totalEmissiveRadiance *= mix(${foot.toFixed(2)}, 1.0, smoothstep(${(y0 - 1.2).toFixed(1)}, ${(y0 + 0.4).toFixed(1)}, vFl.y)) * mix(1.15, ${lo.toFixed(2)}, pow(fh, 0.8)) * (0.86 + 0.14 * sin(vFl.x * 1.05 + 0.6) * (1.0 - fh)) * (0.45 + 0.6 * clamp(dot(normal, fv), 0.0, 1.0)); }`); }; m.customProgramCacheKey = () => `alaeddin-pool-${y0}-${y1}-${lo}-${foot}`; return m; };
  const uGal = { value: new Vector2(0, 0) };
  // the upper galleries: one lamp hangs in each arch near the front; its green light is hot round it and dies into the bay
  const bayLight = (m) => { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl; uniform vec2 uGal;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float ax = abs(vFl.x), bx = ax - (ax > 6.75 ? 8.72 : 4.78); vec3 r = vec3(bx, vFl.y - 9.23, vFl.z - 11.7); float d2 = dot(r, r), f = clamp(dot(normalize(-r * vec3(ax > 0.0 ? sign(vFl.x) : 1.0, 1.0, 1.0)), normalize(inverseTransformDirection(normal, viewMatrix))), 0.0, 1.0); totalEmissiveRadiance *= (0.16 + 1.5 * (0.35 + 0.65 * f) / (1.0 + d2 * 0.55)); totalEmissiveRadiance += vec3(0.5, 1.0, 0.6) * 0.5 * emissive * exp(-d2 * 3.5);
    // for an eye inside the bay (uGal): by day the light thrown back by floor and walls, by night the lamp's true, softer falloff
    float gz = clamp((11.9 - vFl.z) / 2.8, 0.0, 1.0), gy = clamp((vFl.y - 6.2) / 3.0, 0.0, 1.0); totalEmissiveRadiance += diffuseColor.rgb * uGal.x * (1.0 - uGal.y) * vec3(1.0, 0.94, 0.84) * mix(1.2, 0.8, gz) * mix(1.0, 0.72, gy);
    totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.34, 1.0, 0.45) * diffuseColor.rgb * (0.16 + 4.6* (0.25 + 0.75 * f) / (1.0 + d2 * 0.85)), uGal.x * uGal.y); }`); sh.uniforms.uGal = uGal; }; m.customProgramCacheKey = () => 'alaeddin-bay'; return m; };
  // daylight dies away toward the back of a recess: from z = a (its mouth) to z = b (its back) down to `lo` (c2017-1, bl09)
  // `bounce`: by day the light the court's bright paving throws back into it
  const depth = (m, [a, b, lo], bounce = 0) => { const f = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); if (!sh.vertexShader.includes('vFl')) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl = (modelMatrix * vec4(position, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFl;'); }
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, ${lo.toFixed(2)}, smoothstep(0.0, 1.0, (${a.toFixed(1)} - vFl.z) / ${(a - b).toFixed(1)}));`); if (bounce) { sh.uniforms.uDark = S.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDark;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.96, 0.88) * ${bounce.toFixed(2)} * (1.0 - uDark) * mix(1.0, 0.7, clamp(vFl.y / 10.0, 0.0, 1.0));`); } }; m.customProgramCacheKey = () => `${key}-depth-${a}-${b}-${lo}-${bounce}`; return m; };
  const lit = (m, glow, col = '#fff0d8') => { m.emissive = new Color(col); m.emissiveMap = m.map; m.emissiveIntensity = 0; m.userData.glow = glow; return m; };
  // the glazes seen from the court are greyer and a little darker than their pigments (c2017-1, nd22, bl08): `mute` [how grey, how dark]
  const mute = (t, [q, d = 0]) => { const c = t.image, g = c?.getContext?.('2d'); if (!g) return t; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = q; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); if (d) { g.globalAlpha = d; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5a5f66'; g.fillRect(0, 0, c.width, c.height); } g.restore(); t.needsUpdate = true; return t; };
  const tile = (name, make, glow, o = {}) => lazy(name, () => { const t = o.mute ? mute(make(), o.mute) : make(); if (o.per) t.repeat.set(1 / o.per, 1 / o.per); const m = lit(tileMaterial(S, t, null, { rough: o.rough ?? 0.34, env: o.env ?? 0.3, envNight: 0.25 }), glow, o.col); if (o.two) m.side = DoubleSide; let p = o.bay ? bayLight(m) : o.pool ? pool(m, ...o.pool) : m; if (o.depth) p = depth(p, o.depth, o.bounce); return o.glaze ? glaze(p) : p; });
  tile('front', () => frontSheet(k).P.texture(), 0.24, { col: '#dbe4ff', pool: [2, 12, 0.6], mute: [0.5, 0.2] }); tile('side', () => sideSheet(k).P.texture(), 0.16, { col: '#e8ecff', pool: [1, 12, 0.4], mute: [0.3, 0.14] }); tile('band', () => bandSheet(k), 0.24, { col: '#e4eaff', mute: [0.5, 0.14] });
  tile('sideBand', () => sideBandSheet(k), 0.18, { col: '#e8ecff', pool: [1, 12, 0.4], mute: [0.3, 0.1] }); tile('wingBand', () => wingBandSheet(k), 0.16, { col: '#e8ecff', pool: [1, 12, 0.4], mute: [0.3, 0.1] }); tile('qadr', () => qadrSheet(k), 0.26, { col: '#f2f4ff', mute: [0.35, 0.1] }); tile('wing', () => wingSheet(k).P.texture(), 0.14, { rough: 0.7, env: 0.12, pool: [1, 12, 0.3], mute: [0.12, 0.1] }); tile('bay', () => baySheet(k).P.texture(true), 0.1, { rough: 0.7, env: 0.12 });
  tile('dome', () => domeSheet(k), 1.6, { rough: 0.42, env: 0.3, col: '#ffac48', pool: [16, 31, 0.62], glaze: true }); tile('shaft', () => shaftSheet(phone ? 160 : 256), 0.62, { rough: 0.26, env: 0.25, col: '#ffcfa0', pool: [12.2, 23.5, 0.4, 0.5], mute: [0.28, 0.12] });
  tile('porch', () => insideSheet('porch', 384), 0.95, { per: 1.2, col: '#f4fff2', two: true, env: 0.06 }); tile('stripStar', () => starWall('strip'), 0.9, { per: 0.8, two: true, env: 0.12, mute: [0.1] }); tile('rose2', () => roseMarble(), 0.85, { per: 2.4, rough: 0.3, env: 0.25, two: true, col: '#fff4e4' }); tile('enamel', () => { const t = enamel(); t.repeat.set(1 / 0.14, 1 / 0.42); return t; }, 0.7, { rough: 0.3, env: 0.4 }); tile('underArch', () => starWall('under'), 0.3, { per: 0.72, two: true, env: 0.1, col: '#eef2ff', mute: [0.12] }); tile('iwan', () => starWall('wall'), 1.35, { per: 0.72, two: true, env: 0.12, col: '#eaf6ff', pool: [7, 0, 0.55], depth: [11.6, 6.5, 0.6], bounce: 0.26, mute: [0.1, 0.06] }); tile('hood', () => cellTile(), 1.7, {  two: true, env: 0.08, col: '#e8f0ff', pool: [6.8, 10.4, 0.8], depth: [11.6, 7, 0.55], bounce: 0.2, mute: [0.42] }); tile('green', () => starWall('gallery'), 2.6, { per: 0.72, col: '#48ff6a', two: true, env: 0.06, bay: true, depth: [11.9, 9.4, 0.46] });
  tile('deep', () => insideSheet('deep', 384), 0.35, { per: 1.2, two: true, env: 0.1 }); tile('vault', () => insideSheet('vault', 512), 0.9, { per: 3.6, two: true }); tile('girih', () => insideSheet('girih', 384), 0.6, { per: 1.2, col: '#ffb45a' });
  // the front porch (bl14, ls27): the same tile as in the side porticos, white-lit by night
  const porch = { env: 0.08, two: true, col: '#fff8ea', depth: [12.2, 8.4, 0.3], mute: [0.42, 0.1] }; tile('pSun', () => sunVault(k * 0.7), 0.85, porch); tile('pMural', () => mural(k * 0.7), 0.85, porch); tile('pGrey', () => scrollTile('#77829a', '#e6e2d6', ['#c9a03a', '#8d4a5c', '#2f6f94']), 0.85, { ...porch, per: 1.0 }); tile('pYellow', () => scrollTile('#c9a03a', '#f0e6c8', ['#2f8f9c', '#8d4a38', '#efe9da']), 0.85, { ...porch, per: 1.1 }); tile('pRug', () => redRug(k * 0.7), 0.5, { rough: 0.95 }); tile('pRope', () => rope(), 0.8, { two: true }); tile('pStar', () => starTile(), 0.8, { per: 0.42 });
  tile('crystal', () => { const t = beads(0.5, '#f2ead8'); t.repeat.set(9, 7); return t; }, 1.0, { rough: 0.2, env: 0.5, two: true, col: '#fff1cf' }); M.crystal.alphaTest = 0.5; tile('strands', () => strandSheet(), 3.6, { rough: 0.2, env: 0.5, two: true, col: '#fff4dc' }); M.strands.alphaTest = 0.26;
  tile('brick', () => brickSheet(), 0.2, { rough: 0.75, env: 0.1 }); tile('mold', () => moldSheet(), 0.45, { rough: 0.45, env: 0.22 }); M.mold.map.repeat.set(1, 1 / 1.04);
  const stone = (name, o, glow) => lazy(name, () => { const p = marblePaving(ctx.renderer, o), m = new MeshStandardMaterial({ map: p.map, roughness: 0.55 }); m.map = p.map.clone(); m.map.repeat.set(1 / p.metres, 1 / p.metres); return lit(m, glow); });
  stone('plinth', { size: 512, panel: 4, slab: [1.0, 0.8], strip: 0.012, base: [0.83, 0.72, 0.58], dark: [0.6, 0.5, 0.4], seed: 61 }, 0.4);
  stone('white', { size: 512, panel: 4, slab: [2.0, 1.0], strip: 0.01, base: [0.95, 0.92, 0.84], dark: [0.75, 0.72, 0.64], seed: 62 }, 0.6);
  stone('render', { size: 512, panel: 4, slab: [1.33, 0.8], strip: 0.01, base: [0.95, 0.92, 0.86], dark: [0.8, 0.76, 0.7], seed: 63 }, 0.12);
  stone('basalt', { size: 512, panel: 2, slab: [0.4, 0.2], strip: 0.012, base: [0.2, 0.21, 0.22], dark: [0.1, 0.1, 0.1], seed: 64 }, 0.05);
  // the paving: travertine slabs, honey and pink, polished by feet (bl05, bl07, nd22); the outer square's are bigger
  lazy('paving', () => wornPaving(pools(marbleMaterial(S, pavingSheet(phone ? PAVE_PX[1] : PAVE_PX[0]), { rough: 0.8, env: 0.28, envNight: 0.4 }), S), S));
  stone('strip', { size: 256, panel: 4, slab: [1.33, 0.8], strip: 0.01, base: [0.93, 0.89, 0.81], dark: [0.84, 0.79, 0.71], seed: 63 }, 0); M.strip.color.setScalar(1.12); pools(M.strip, S);
  // every plain colour of a part is drawn in one go (Bag.group): colour, roughness and metal are read from the points
  const plainAll = (name, side) => lazy(name, () => { const m = new MeshStandardMaterial({ vertexColors: true, side }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aRM; varying vec2 vRM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRM = aRM;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRM;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;'); }; m.customProgramCacheKey = () => 'alaeddin-plain'; return m; }); plainAll('plainAll', 0); plainAll('plainAll2', DoubleSide);
  const flat = (name, col, rough = 0.6, o = {}) => lazy(name, () => { const m = new MeshStandardMaterial({ color: new Color(col), roughness: rough, ...o }); m.userData.flat = () => (o.side ? M.plainAll2 : M.plainAll); return m; });
  const glowing = (name, col, rough, light, glow) => lazy(name, () => { const m = new MeshStandardMaterial({ color: new Color(col), roughness: rough, emissive: new Color(light), emissiveIntensity: 0 }); m.userData.glow = glow; return m; });   // near a lamp by night
  flat('tin', '#4a322a', 0.55, { metalness: 0.25, side: DoubleSide }); flat('soffit', '#5a4030', 0.8); flat('roof', '#8b8579', 0.95); flat('wood', '#7c4326', 0.5); flat('dark', '#1d1f22', 0.25); flat('glass', '#27333a', 0.12, { metalness: 0.4 });
  flat('iron', '#c4c8c6', 0.45, { metalness: 0.35, side: DoubleSide }); glowing('pot', '#8b918d', 0.85, '#8a8478', 0.1); flat('stub', '#7a5a3a', 0.9); flat('urn', '#c9a873', 0.8); glowing('cabin', '#e9ebea', 0.6, '#ffe4c0', 0.2); flat('blue', '#24468c', 0.5); flat('concrete', '#a79d8c', 0.95); flat('asphalt', '#8a857b', 0.98); flat('green2', '#2f7a4c', 0.6);
  lazy('gold', () => goldMaterial(S, null, { color: 0xb9855a, rough: 0.5, env: 0.85, envNight: 0.6, flood: 0.34, sheen: 0.9, floodY: new Vector3(22, 8, 0.2), upMin: 0.5, key: 'cap' })); M.gold.side = DoubleSide;
  lazy('cupIn', () => { const m = pool(new MeshStandardMaterial({ color: new Color('#a9763a'), roughness: 0.6, side: DoubleSide, emissive: new Color('#ff3412'), emissiveIntensity: 0 }), 25.3, 23.0, 0.12); m.userData.glow = 1.5; return m; });
  lazy('neon', () => { const t = greeting(k), m = new MeshBasicMaterial({ map: t, alphaMap: null, transparent: true, color: '#b01f2c', side: DoubleSide, toneMapped: false }); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= smoothstep(0.12, 0.6, texture2D(map, vMapUv).a); if (diffuseColor.a < 0.02) discard;'); }; m.customProgramCacheKey = () => 'greeting-letters'; m.userData.basic = [new Color('#a81d2a'), new Color('#ff3a22')]; return m; });
  // the gold doors: blue and gold enamel leaves with three lobed medallions; the tympanum over them; a pierced window
  tile('doorLeaf', () => doorSheet('leaf'), 0.7, { rough: 0.3, env: 0.6 }); tile('doorTile', () => doorSheet('top'), 0.7); tile('lattice', () => doorSheet('lattice'), 0.8, { col: '#c8f0dc' });
  tile('muq', () => muqSheet(k), 0.3, { two: true, col: '#ffe2bc', rough: 0.55, env: 0.1 }); tile('names', () => medallionSheet(k), 0.24, { col: '#e4eaff', pool: [2, 12, 0.6], mute: [0.4, 0.08] }); M.names.alphaTest = 0.5; tile('board', () => boardSheet(k), 0.35, { rough: 0.5, env: 0.08 }); tile('check', () => smallSheet('check'), 0.5); tile('drum', () => smallSheet('drum'), 1.05, { col: '#ffb45a', pool: [17.8, 15.2, 0.4] });
  // the eight-sided base under the dome: the drum's light falls off down it, so the red greeting reads before it (c2018)
  const oct = { col: '#ff9e48', pool: [17.2, 14.4, 0.12] }; tile('octLong', () => octSheet('long', k), 0.5, oct); tile('octShort', () => octSheet('short', k), 0.5, oct); tile('octMold', () => M.mold.map, 0.35, { ...oct, rough: 0.45, env: 0.22 });
  lazy('brass', () => new MeshStandardMaterial({ color: '#b08d4c', metalness: 0.9, roughness: 0.35, envMap: S.env.day, envMapIntensity: 1 }));
  tile('screen', () => woodSheet('screen'), 0.12, { rough: 0.6, env: 0.05 }); tile('fence', () => woodSheet('fence'), 0.05, { rough: 0.5, two: true }); M.fence.alphaTest = 0.5; tile('side2', () => insideSheet('drumlet', 384), 0.3, { per: 1.2 });
  flat('rose', '#b98a78', 0.8); flat('signBox', '#1d3f78', 0.45); lazy('redTube', () => { const m = new MeshBasicMaterial({ color: '#8a7a6c' }); m.userData.basic = [new Color('#8a7a6c'), new Color('#ff5a30')]; return m; });
  // the clock tower: smooth, nearly white render, the south face's window pairs framed in dark patterned tile (bl07)
  tile('cream', () => towerSheet('render'), 0.16, { per: 4, rough: 0.9, env: 0.03 }); tile('towerBase', () => M.cream.map.clone(), 0.12, { rough: 0.9, env: 0.03 }); tile('starTile2', () => towerSheet('stars'), 0.24, { per: 0.4 }); tile('hexTile', () => towerSheet('hex'), 0.24, { per: 0.4 }); tile('clockBand', () => scrollTile('#4d9aa6', '#e9efe6', ['#d8a640', '#efe9da', '#2b469c']), 0.24, { per: 0.62 }); glowing('towerIn', '#0d1210', 0.9, '#37e08a', 1.5); tile('dial', () => towerSheet('dial'), 1.5, { rough: 0.9, env: 0.02 });
  tile('pierced', () => towerSheet('pierced'), 0.3, { rough: 0.55, env: 0.08, two: true, col: '#7dffb8' }); M.pierced.alphaTest = 0.5; flat('shade', '#0c0f0f', 0.95); flat('louvre', '#84543f', 0.7);
  // the entrance: signs and printed panels, the canopy's underside, warm under its lamps by night
  tile('sign', () => signSheet(), 0.6, { rough: 0.4, env: 0.12 }); tile('print', () => printSheet(), 0.4, { rough: 0.5, env: 0.08, two: true }); lazy('under', () => { const m = new MeshStandardMaterial({ color: '#6a5a4c', roughness: 0.8, side: DoubleSide, emissive: new Color('#ffc27a'), emissiveIntensity: 0 }); m.userData.glow = 0.5; return m; });
  // the mosque's doors, the seminary and the library
  flat('oak', '#99643a', 0.6); flat('honey', '#c39b70', 0.6); tile('mosqueNavy', () => mosqueTile('navy', k), 0.3); tile('mosqueNet', () => mosqueTile('net', k), 0.3); tile('mosqueLeaf', () => leafPanel(k), 0.12, { rough: 0.62, env: 0.05 }); tile('mosqueFan', () => fanPanel(k), 0.12, { rough: 0.62, env: 0.05 });
  tile('redBrick', () => brickSheet(256), 0.1, { rough: 0.7, env: 0.05 }); M.redBrick.color.set('#c07a68'); flat('semDoor', '#3b2419', 0.5); flat('paneDark', '#1c2226', 0.25); flat('curtainBlue', '#4c5a66', 0.95); flat('poolFloor', '#7fc4d8', 0.7); tile('fretTile', () => fretTile(), 0.14, { per: 0.42 }); tile('knotTile', () => knotTile(), 0.14); tile('netPlaster', () => netPlaster(), 0.14, { per: 1.5, two: true, rough: 0.9, env: 0.03 }); tile('bandBrick', () => bandBrick(), 0.14, { per: 0.8, rough: 0.85, env: 0.03 });
  // coloured panes: by day bright from within and dull from the court, by night the other way round; `both`: between two lit rooms
  const pane = (name, map, col, both) => lazy(name, () => { const m = new MeshBasicMaterial({ map: map ? map() : null, color: col, side: DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uDark = S.U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDark;').replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= ${both ? 'mix(vec3(0.85), vec3(0.72, 0.62, 0.48), uDark)' : 'gl_FrontFacing ? mix(vec3(0.42, 0.44, 0.46), vec3(1.0, 0.84, 0.6), uDark) : mix(vec3(1.0), vec3(0.17, 0.15, 0.13), uDark)'};`); }; m.customProgramCacheKey = () => `alaeddin-pane-${both ? 1 : 0}`; return m; });
  let fan = null; const fanMap = () => (fan ||= fanGlass()); pane('fanGlass', fanMap, '#f2f4f4'); pane('fanIn', fanMap, '#f2f4f4', true); pane('amber', null, '#e0a030'); pane('amberIn', null, '#e0a030', true);
  // the metal doors of the side faces' lower bays, the signs on the piers
  flat('louvreGrey', '#a9a8ae', 0.7); flat('doorCream', '#c4b49c', 0.55); flat('doorGreen', '#a4bcae', 0.5); tile('pierSign', () => pierSignSheet(k), 0.35, { rough: 0.35, env: 0.12 });
  // the cut corner of the seminary; the observatory and the roofs
  tile('semTile', () => cornerSheet(k), 0.14); tile('obsBrick', () => obsSheet('drum'), 0.04, { rough: 0.85, env: 0.03 }); tile('obsSlab', () => obsSheet('slab'), 0.04, { per: 2.8, rough: 0.85, env: 0.03 }); flat('steel', '#c3c6c2', 0.42, { metalness: 0.35, side: DoubleSide }); flat('obsBlue', '#3f8fb4', 0.55); flat('obsGrey', '#8f9a9c', 0.6, { side: DoubleSide }); flat('obsDark', '#2a2c2e', 0.8, { side: DoubleSide }); flat('sail', '#e6e8ea', 0.8, { side: DoubleSide });
  // the square: motorcycles, barriers, flags; the stone portals to the street
  flat('tyre', '#1a1b1d', 0.55); flat('bikeRed', '#7a1c1e', 0.35); flat('bikeBlue', '#26365c', 0.35); flat('sign2', '#d8d8d0', 0.5); flat('brown', '#5a3d30', 0.55); flat('cream2', '#cfc09c', 0.6); glowing('railWhite', '#e4e6e6', 0.5, '#ffe0b0', 0.1); glowing('coreGreen', '#16240f', 0.95, '#4c5a2c', 0.16); flat('gateBlue', '#2f6f86', 0.5);
  tile('flag', () => flagSheet(), 0.12, { rough: 0.9, env: 0.02, two: true }); M.flag.userData.time = { value: 1.5 }; tile('carved', () => carvedSheet(), 0.42, { per: 0.8, rough: 0.85, env: 0.03 });
  stone('gateStone', { size: 512, panel: 4, slab: [1.0, 0.8], strip: 0.006, base: [0.86, 0.8, 0.7], dark: [0.66, 0.6, 0.52], seed: 71 }, 0.3);
  lazy('gateWords', () => { const m = new MeshBasicMaterial({ map: wordsSheet(), color: '#000000', transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }); m.userData.basic = [new Color('#000000'), new Color('#38f29a')]; return m; });
  tile('setts', () => settsSheet(), 0.03, { per: 2.4, rough: 0.9, env: 0.04 }); pools(M.setts, S);
  // the surroundings (ground-sheets.js): courts, streets, car parks, their walls and roofs
  for (const [n, k2, per, rough] of [['asph', 'asphalt', 8, 0.95], ['screed', 'screed', 8, 0.93], ['sand', 'sand', 5, 1], ['herring', 'herring', 1.7, 0.92], ['pavers', 'pavers', 2.4, 0.93], ['leaves', 'leaves', 2.4, 0.95], ['sheetPale', 'sheet', 3.2, 0.6], ['plasterWall', 'plasterWall', 3.2, 0.95], ['oldBrick', 'oldBrick', 2.2, 0.95]]) { tile(n, () => groundSheet(k2), 0.05, { per, rough, env: 0.03, two: n === 'sheetPale', col: '#ffdcae' }); if (per === 8 || n === 'pavers' || n === 'leaves' || n === 'herring') yardPools(M[n], S); }
  tile('sheetBlue', () => M.sheetPale.map.clone(), 0.04, { per: 3.2, rough: 0.55, env: 0.06, two: true }); M.sheetBlue.color.set('#4f86c4'); tile('sheetRed', () => M.sheetPale.map.clone(), 0.04, { per: 3.2, rough: 0.6, env: 0.05, two: true }); M.sheetRed.color.set('#b4553c'); tile('sheetGrey', () => M.sheetPale.map.clone(), 0.03, { per: 3.2, rough: 0.6, env: 0.06, two: true }); M.sheetGrey.color.set('#6c7078');
  tile('gateBrick', () => M.plasterWall.map.clone(), 0.09, { per: 3.2, rough: 0.92, env: 0.03, col: '#ffe0b4' }); M.gateBrick.color.set('#f4ead2'); M.gateBrick.color.multiplyScalar(1.18); tile('heartFence', () => heartSheet(), 0.05, { rough: 0.5, env: 0.05, two: true, col: '#ffd8a0' }); M.heartFence.alphaTest = 0.4; flat('kerbY', '#d8b23c', 0.8); glowing('kerbW', '#d9d4c6', 0.85, '#ffcf98', 0.12); flat('lineWhite', '#dcdad2', 0.9); flat('soil', '#7a6248', 1); flat('hoarding', '#5b87a6', 0.6);
  // inside the side iwans and their galleries
  { const o = { env: 0.14, col: '#f4f6ff', mute: [0.38] }; tile('iwanBack', () => iwanBack(k), 0.8, o); tile('iwanWords', () => iwanWords(k), 0.8, o); M.iwanWords.alphaTest = 0.4; tile('jamb', () => { const t = jambSheet(k); t.repeat.set(1 / 0.9, 1 / 1.8); return t; }, 0.6, { ...o, two: true }); tile('iwanVault', () => iwanVault(k), 0.8, { ...o, per: 2.4, two: true }); tile('iwanLattice', () => iwanLattice(k), 0.6, { ...o, two: true }); M.iwanLattice.alphaTest = 0.5; tile('iwanYellow', () => scrollTile('#a88c4c', '#d8c890', ['#4a6a78', '#7a4a38', '#e0dcc8']), 0.7, { ...o, per: 1.0 }); flat('stripe', '#4c7680', 0.4);
    tile('galBack', () => galleryBack(k), 0.7, o); tile('galVault', () => galleryVault(k), 0.7, { ...o, per: 1.2, two: true }); }
  tile('fascia', () => fasciaSheet(k), 0.55, { rough: 0.5, env: 0.1 });
  flat('poolBlue', '#2f86bc', 0.5);
  // the canopy's clear plastic curtains, lit through by the warm lamp behind them (nd15), and that lamp
  lazy('plastic', () => pool(lit(new MeshStandardMaterial({ map: plasticSheet(), roughness: 0.3, transparent: true, depthWrite: false, side: DoubleSide }), 1.5, '#ffb964'), 2.9, 0.2, 0.5)); flat('hem', '#4b4741', 0.7, { side: DoubleSide });
  lazy('lampGlow', () => new SpriteMaterial({ map: S.glow, color: '#ffb45c', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  // the red letters' glow in the air round them, only by night
  lazy('halo', () => new MeshBasicMaterial({ map: greeting(k, true), color: '#ff2a18', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false, side: DoubleSide })); lazy('tipGlow', () => new SpriteMaterial({ map: S.glow, color: '#3cff86', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  const bulb = (name, day, night) => lazy(name, () => { const m = new MeshBasicMaterial({ color: day, toneMapped: false }); m.userData.basic = [new Color(day), new Color(night)]; return m; });
  bulb('warmLamp', '#d8d0bc', '#ffe2ae'); bulb('globe', '#e9e6de', '#fff6e2'); bulb('bulb', '#d9d6c8', '#fff3d0'); bulb('bulbC', '#9b9d97', '#fff3d0');  bulb('led', '#c9c4b4', '#f4f8ff'); bulb('doorway', '#22272b', '#ffe3b4'); bulb('greenLamp', '#3a5a40', '#5cff9a');
  C = { S, M, plainOf, U: S.U, uGal, phone, k,
    setLamps(l) { uGal.value.y = l; for (const m of made) { if (m.userData.glow != null) m.emissiveIntensity = m.userData.glow * l; const b = m.userData.basic; if (b) m.color.copy(b[0]).lerp(b[1], l); if (m.name === 'halo') m.opacity = 0.16 * l; if (m.name === 'lampGlow') m.opacity = 0.42 * l; if (m.name === 'tipGlow') m.opacity = 0.5 * l; } } };
  CACHE.set(ctx, C); return C;
}
