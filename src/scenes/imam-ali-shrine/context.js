// What the shrine's parts share, made once per scene context (or once per part shown alone in the part viewer): the
// shrine library's uniforms and environments (src/lib/shrine), and the place's own materials: the painted arcade
// tile, the niche tile, the gilding of the iwan, dome and minarets, the courtyard marble, plaster, wood, brick.
import { MeshStandardMaterial, Color, DoubleSide, Vector3, CanvasTexture, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
import { shrineShared } from '../../lib/shrine/context.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { marblePaving, marbleMaterial } from '../../lib/shrine/marble.js';
import { tileMaterial, tilePainter } from '../../lib/shrine/tiles.js';
import { arab } from '../../lib/shrine/ornament.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { sharedFor } from './arcade-sheet.js';
import { umbrellaSpots } from './umbrella-spots.js';
import { interior, stone } from './interior-sheet.js';
import { verseBands } from './verse-bands.js';

const CACHE = new WeakMap();

// the gilding's own light, laid over the library's gold. By night: a ring of `n` floodlights at height `y` (n02, a08), over
// each a pool of yellow-white that dies away over `reach` metres, taken up more by one plate than the next. By day: the
// dome and the shafts stand clear of the arcades, so what they mirror at eye level is pale roofs and haze and no dark
// wall (b10, a14): `lift` fills in the level belt which the courtyard's environment would draw there.
export function gilt(m, { n = 12, y = 0, reach = 3, k = 1, sharp = 3, lift = 0, turn = 0, y2 = 0, key }) {
  const f = (v) => v.toFixed(3), was = m.onBeforeCompile, id = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { float ly = (vWp.y - ${f(y)}) / ${f(reach)}, lj = smoothstep(0.28, 0.4, gT.a), lp = mix(clamp((gT.a - 0.12) / 0.16, 0.0, 1.0), -0.6, lj);
      float ls = pow(max(0.5 + 0.5 * cos((atan(vWn.z, vWn.x) + ${f(turn)}) * ${f(n)}), 1e-4), ${f(sharp)} * (1.0 - 0.6 * clamp(ly, 0.0, 1.0)));
      totalEmissiveRadiance += uLamp * ${f(k)} * vec3(1.0, 0.64, 0.17) * gT.rgb * ls * exp(-ly * ly * (ly < 0.0 ? 5.0 : 1.0)) * (0.86 + 0.28 * lp);
      ${y2 ? `{ float l2 = max(vWp.y - ${f(y2)}, 0.0); totalEmissiveRadiance += uLamp * ${f(k * 0.8)} * vec3(1.0, 0.64, 0.17) * gT.rgb * step(${f(y2)}, vWp.y) * exp(-l2 * l2 * 0.35) * (0.3 + 0.7 * pow(max(0.5 + 0.5 * cos(atan(vWn.z, vWn.x) * 6.0 - 1.9), 1e-4), 2.0)); }` : ''}
      vec3 lr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      totalEmissiveRadiance += (1.0 - uLamp) * ${f(lift)} * diffuseColor.rgb * vec3(0.95, 0.93, 0.88) * smoothstep(-0.16, 0.06, lr.y) * (1.0 - smoothstep(0.14, 0.36, lr.y)) * (0.9 + 0.2 * lp); }`); };
  m.customProgramCacheKey = () => id + '-gilt2-' + [n, y, reach, k, sharp, lift, turn, y2, key].join();
  return m;
}

// Gold that mirrors gold: light thrown from sheet to sheet is coloured again each time, so the hollows go deep red-brown, the
// middle amber, and only the direct glints stay pale and bright (a13). `k`: how much, `deep`: contrast, `gain`: brightness, `night`: how
// much of it is left under the floodlights; `pale`: a shader name (0..1) for sheets that mirror the open sky instead: blue-grey.
export function burnish(m, { k = 1, deep = 1.5, gain = 1, night = 0.6, red = 0, pale = '' } = {}) {
  const f = (v) => v.toFixed(3), was = m.onBeforeCompile, id = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float bl = max(dot(outgoingLight, vec3(0.3, 0.59, 0.11)), 0.0), bc = ${f(gain)} * 0.45 * pow(bl / 0.45, ${f(deep)});
      vec3 bt = mix(vec3(1.62, ${f(0.8 - 0.32 * red)}, 0.04), vec3(1.42, 0.92, 0.17), smoothstep(0.03, 0.5, bc)); bt = mix(bt, vec3(1.12, 1.0, 0.62), smoothstep(0.7, 2.2, bc));
      vec3 bo = bt * bc; ${pale ? `bo = mix(bo, vec3(0.86, 1.03, 1.12) * mix(bl * 0.6, 0.3, 0.6), ${pale});` : ''}
      outgoingLight = mix(outgoingLight, bo, ${f(k)} * mix(1.0, ${f(night)}, uLamp)); }
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => id() + '-burn-' + [k, deep, gain, night, red, pale].join();
  return m;
}

// Polished metal under the lamps of the rooms: what it mirrors is taken with more contrast, so hollows go dark and edges shine (d13, e23).
// gold: warmer and deeper in the hollows; silver: neutral, a little blue in the dark
export function polish(m, { deep = 1.6, gain = 1.05, at = 0.42, silver = false } = {}) {
  const f = (v) => v.toFixed(3), was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float pl = max(dot(outgoingLight, vec3(0.3, 0.59, 0.11)), 1e-4), pc = ${f(gain)} * ${f(at)} * pow(pl / ${f(at)}, ${f(deep)});
      ${silver ? 'vec3 pt = mix(vec3(0.86, 0.97, 1.16), vec3(1.02, 1.0, 0.96), smoothstep(0.05, 0.6, pc)); outgoingLight = mix(outgoingLight * pc / pl, pt * pc, 0.75);' : 'vec3 pt = mix(vec3(1.7, 0.78, 0.06), vec3(1.4, 0.93, 0.22), smoothstep(0.03, 0.45, pc)); outgoingLight = mix(pt, vec3(1.12, 1.0, 0.66), smoothstep(0.7, 2.0, pc)) * pc;'} }
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => key + '-polish' + [deep, gain, at, silver].join(); return m;
}

// By night the iwan's hood is lit by its chandelier (hung near the mouth, front.js): it falls off with distance, and the lips and
// ribs that mirror it flash (n13, e12).
export function byChandelier(m) {
  const was = m.onBeforeCompile, id = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    { vec3 cl = vec3(21.4, 10.6, 0.0) - vWp; float cd = length(cl); cl /= cd; vec3 cr = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix), cn = inverseTransformDirection(normal, viewMatrix);
      totalEmissiveRadiance += uLamp * vec3(1.0, 0.8, 0.5) * diffuseColor.rgb * (1.0 * max(dot(cn, cl), 0.0) + 5.0 * pow(max(dot(cr, cl), 0.0), 14.0)) / (1.0 + 0.12 * cd * cd); }`); };
  m.customProgramCacheKey = () => id() + '-chand'; return m;
}

// The tomb chamber's light by place (d11, d08): the great chandelier hangs at 6-12 m, so the walls are brilliant above and die away
// down to the dado and into the corners. Only within the chamber: the same stone elsewhere keeps its own light.
export function chamberShade(m, low = 0.45) {
  if (!m || m.userData.chamber) return m; m.userData.chamber = true;
  const was = m.onBeforeCompile, id = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTw;').replace('#include <project_vertex>', '#include <project_vertex>\nvTw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTw;').replace('#include <opaque_fragment>', `{ float tr = length(vTw.xz), ta = max(abs(vTw.x), abs(vTw.z)), th = smoothstep(1.2, 7.6, vTw.y), tk = mix(${low.toFixed(2)}, 1.08, th);
        tk *= 1.0 - (0.5 - 0.3 * th) * smoothstep(7.1, 9.0, tr) * step(ta, 6.7);
        tk = mix(1.0, tk, smoothstep(4.6, 5.6, tr) * step(ta, 8.6)); outgoingLight *= tk; }
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => id + '-chamber' + low; return m;
}

// the camera looks west at the gold iwan; the morning sun stands behind it over the courtyard's east side
export const SUN_DIR = new Vector3(0.55, 0.62, 0.3).normalize();

// the shafts' gold: plates laid as a net; satin rather than mirror, for a sharper polish draws the arcades of the reflected
// court as fine upright stripes
// By day the front's deep gold (a13): silver-grey where the plates mirror the open sky, amber toward the foot and the front beside them.
const SKYWARD = '(0.38 * smoothstep(0.12, 0.6, inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix).y) * smoothstep(5.0, 15.0, vWp.y) * smoothstep(-0.35, 0.45, vWn.x) * (1.0 - 0.75 * smoothstep(0.35, 0.95, -vWn.z * sign(vWp.z)) * smoothstep(19.0, 13.0, vWp.y)))';
// Seen from afar by day the plates run together, and the shaft takes the dome's paler gold (b05, a14); from near it stays as it is.
const fromAfar = (m) => {
  const was = m.onBeforeCompile, id = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (sh, r) => { was(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ float fa = smoothstep(25.5, 30.0, length(vViewPosition)) * (1.0 - uLamp) * (1.0 - smoothstep(0.25, 0.7, dot(outgoingLight, vec3(0.3, 0.59, 0.11)))); outgoingLight = mix(outgoingLight, outgoingLight * mix(vec3(2.5, 2.62, 3.05), vec3(1.52, 1.57, 1.95), smoothstep(12.0, 23.0, vWp.y)) + vec3(0.0, 0.0, 0.01), fa); }
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => id() + '-afar'; return m;
};
export const shaftGold = (S, tilt = 0.0025) => fromAfar(burnish(gilt(goldMaterial(S, null, { sheets: { w: 0.42, h: 0.42, per: 4.2, net: true, tilt, pillow: 0.004, tone: 0.03, joint: 0.003, seam: 0.32 }, color: 0xffd386, rough: 0.34, env: 1.05, flood: 0.34, envNight: 0.5, sheen: 1.0, floodY: new Vector3(2, 22, 0.3), upMin: 0.35, fade: 0.7, key: 'shaft' }), { n: 3, y: 3.4, reach: 5.5, k: 3.8, sharp: 6, lift: 0.3, y2: 22.8 }), { k: 0.92, deep: 1.55, gain: 0.7, night: 0, red: 0.3, pale: SKYWARD }));

export function shared(ctx) {
  let C = CACHE.get(ctx); if (C) return C;
  const S = shrineShared(ctx, { sunDir: SUN_DIR, wallTop: 0.24, tile: '#2a2a3c', frame: '#b49250', floor: '#a49c8e', gold: '#c99a3c', flood: '#ffe8b4', sky: [[1.0, 1.0, 1.08], [0.31, 0.39, 0.72]], floorVary: 0.6 });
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
    m.emissive = new Color('#f4ecdc'); m.emissiveMap = t; m.emissiveIntensity = 0; m.userData.glow = glow;
    return m;
  });
  tiled('bay', 'bay', 0.14); tiled('block', 'block', 0.3); tiled('faces', 'faces', 0.3); tiled('corner', 'corner', 0.3); tiled('panelPale', 'panelPale', 0.3); tiled('fatimah', 'fatimah', 0.3); tiled('panel', 'panel', 0.3); tiled('panelLow', 'panelLow', 0.3); tiled('upBack', 'upBack', 0.5); tiled('lowBack', 'lowBack', 0.45, { rough: 0.6, env: 0.2 });
  tiled('niche', 'niche', 0.45, { per: 2 }); lazy('nicheAO', () => { const m = M.niche.clone(); m.vertexColors = true; m.side = DoubleSide; m.userData.glow = 0.45; return m; });
  tiled('low', 'plaster', 0.7, { per: 1.9, rough: 0.6, env: 0.2 });
  // the gold: plates on the dome and minaret shafts (courses of gilded tiles, the "bricks" of the photos b05)
  // (sheets drawn one by one in the shader, no two alike, joints hair-thin: e15, e20, a13)
  lazy('goldDome', () => burnish(gilt(goldMaterial(S, null, { sheets: { w: 0.55, h: 0.33, per: 5.9, bond: true, tilt: 0.008, pillow: 0.006, tone: 0.07, joint: 0.004, seam: 0.4 }, color: 0xffc66e, rough: 0.2, env: 1.08, flood: 0.32, envNight: 0.5, sheen: 0.8, floodY: new Vector3(14.5, 13, 0.4), upMin: 0.3, fade: 0.6, key: 'dome' }), { n: 12, y: 16.3, reach: 2.8, k: 5.0, sharp: 4.5, lift: 0.62 }), { k: 0.6, deep: 1.3, gain: 1, night: 0, red: 0.25 }));
  lazy('goldWall', () => goldMaterial(S, null, { world: 1, sheets: { w: 0.52, h: 0.36, tilt: 0.008, pillow: 0.007, tone: 0.06, joint: 0.003, seam: 0.28 }, color: 0xffd282, rough: 0.16, env: 1.0, flood: 1.05, envNight: 0.9, sheen: 1.0, pools: 4.2, floodY: new Vector3(1, 15, 0.5), upMin: 0.28, fade: 0.8, key: 'wall' }));
  lazy('goldShaft', () => shaftGold(S));
  lazy('goldHood', () => { const m = goldMaterial(S, null, { color: 0xfcb850, rough: 0.13, env: 1.35, envNight: 0.6, flood: 0.26, sheen: 1.0, floodY: new Vector3(7, 9, 0.2), key: 'hood' }); burnish(byChandelier(m), { deep: 1.5, gain: 1.12, night: 0.45, red: 0.4 }); m.vertexColors = true; m.side = DoubleSide; return m; });
  // the cups and plates under the minarets' galleries: the hood's polish, over the roofs instead of down in the iwan (e15, e20)
  lazy('goldCorbel', () => { const m = gilt(goldMaterial(S, null, { color: 0xffc866, rough: 0.2, env: 1.2, envNight: 0.6, flood: 0.3, sheen: 1.0, key: 'corbel' }), { k: 0, lift: 0.32, key: 'corbel' }); burnish(m, { k: 0.85, deep: 1.5, gain: 1, night: 0 }); m.vertexColors = true; m.side = DoubleSide; return m; });
  lazy('goldTrim', () => burnish(goldMaterial(S, null, { color: 0xfcc872, rough: 0.2, env: 1.05, flood: 0.34, envNight: 0.7, sheen: 1.0, key: 'trim' }), { k: 0.75, deep: 1.25, night: 0.4 }));
  // the rope along the iwan's arch: dark copper gold with sharp glints (a13)
  lazy('goldRope', () => burnish(goldMaterial(S, null, { color: 0xf0a860, rough: 0.12, env: 1.1, flood: 0.3, envNight: 0.7, sheen: 1.2, key: 'rope' }), { deep: 1.9, gain: 0.8, red: 1 }));
  // gold inside the rooms: lit by their own lamps, the same by day and night
  lazy('goldIn', () => polish(new MeshStandardMaterial({ color: new Color('#f0c868'), metalness: 1, roughness: 0.18, envMap: S.env.room, envMapIntensity: 1.6 })));
  lazy('marble', () => marbleMaterial(S, marblePaving(key, { size: 768, panel: 7.2, slab: [1.2, 0.6], strip: 0.3, base: [0.88, 0.87, 0.84], dark: [0.38, 0.36, 0.36] }), { rough: 0.4, env: 0.6, envNight: 1.2, lamps: { at: umbrellaSpots(), color: '#eaf2ff', k: 0.5, base: 0.24, reach: 11 } }));
  lazy('plaster', () => { const m = new MeshStandardMaterial({ color: new Color('#e2dccd'), roughness: 0.85, emissive: new Color('#ffdca6'), emissiveIntensity: 0, side: DoubleSide }); m.userData.glow = 0.3; return m; });
// the roofs: square tan paving bricks, stained and mended; the courtyard's stonework: pale marble slabs with grey veins;
  // the platform's wall: green-grey marble slabs (a08, n13)
  const slabs = (n, m, cols, rust, joint, seed, o) => { const t = stone(512, n, seed, cols, rust, joint, o); t.repeat.set(1 / m, 1 / m); return t; };
  lazy('roof', () => new MeshStandardMaterial({ map: slabs(12, 6, ['#b8ab94', '#c8bca6', '#d6ccb8'], '#9a8d78', '#a09582', 621), roughness: 0.95 }));
  lazy('outer', () => { const P = sheet().outer(), t = P.texture(true); return new MeshStandardMaterial({ map: t, roughness: 0.9 }); });
  tiled('portal', 'portal', 0.35); tiled('passage', 'passage', 0.55);
  lazy('brick', () => new MeshStandardMaterial({ color: new Color('#a98260'), roughness: 0.95 }));
  const glowing = (map, glow, rough) => { const m = new MeshStandardMaterial({ map, roughness: rough, emissive: new Color('#f3ead8'), emissiveMap: map, emissiveIntensity: 0 }); m.userData.glow = glow; return m; };
  lazy('stone', () => glowing(slabs(4, 3.2, ['#c4bfb2', '#d6d1c5', '#e2ded4'], '#a49c8c', '#a9a294', 622), 0.3, 0.5));
  lazy('greenStone', () => glowing(slabs(4, 4.4, ['#a9a586', '#bab596', '#ccc7aa', '#dcd8c2'], '#a07848', '#918c70', 623, { flow: 1.6, freq: 1.8, vein: 0.7 }), 0.3, 0.22));
  lazy('darkStone', () => new MeshStandardMaterial({ color: new Color('#3d3a38'), roughness: 0.35 }));
  // varnished honey-brown timber with its grain (c10, c08)
  lazy('wood', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), R = rng(640); g.fillStyle = '#9c5d2e'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 260; i++) { const x = R() * 256, w = 0.6 + R() * 2.6; g.strokeStyle = R() < 0.6 ? `rgba(84,42,16,${0.1 + R() * 0.25})` : `rgba(206,146,84,${0.08 + R() * 0.2})`; g.lineWidth = w; g.beginPath(); for (let y = 0; y <= 512; y += 64) g.lineTo(x + Math.sin(y * 6.283 / 512 + x) * 3, y); g.stroke(); } for (const x of [0, 128]) { g.fillStyle = 'rgba(50,24,8,0.5)'; g.fillRect(x, 0, 2, 512); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = 1000; t.anisotropy = 4; return new MeshStandardMaterial({ map: t, roughness: 0.4 }); });
  lazy('glass', () => new MeshStandardMaterial({ color: new Color('#26313a'), roughness: 0.15, metalness: 0.4 }));
  lazy('iron', () => new MeshStandardMaterial({ color: new Color('#4a4e55'), roughness: 0.45, metalness: 0.5 }));
  lazy('silver', () => { const m = new MeshStandardMaterial({ color: new Color('#d8dade'), metalness: 1, roughness: 0.24, envMap: S.env.room, envMapIntensity: 1.1 }); return m; });
  // mirror work: small triangles of silvered glass that flash by turns, between strapwork of painted lines: stars, hexagons, triangles
  // (d02); finer and paler in the tomb chamber (d08, d11); `mirrorMuq` carries baked occlusion for cornices
  const silver = { tint: '#f0dcb8', tilt: 0.75, env: 2.0, low: 0.5, glow: 0.05, depth: 0.62 };
  lazy('mirror', () => mirrorMaterial(S, { ...silver, hexTone: 0.7, glass: 0.03, strap: 0.4, frameW: 0.011, frameCol: '#1a2a62', glint: 0.8, flash: 1.3 }));
  lazy('mirrorBlue', () => chamberShade(tombLight(fields(mirrorMaterial(S, { ...silver, tint: '#ebeef4', depth: 0.45, salt: 0.35, glass: 0.055, tilt: 1.0, low: 0.5, env: 2.3, glint: 0.7, flash: 2.0 }))), 0.42));
  // two more cuts of glass (d13): large plates on the squinches' pyramids and the recesses' soffits, small ones between the ribs under the ring
  lazy('mirrorTombLarge', () => chamberShade(tombLight(fields(mirrorMaterial(S, { ...silver, tint: '#ebeef4', depth: 0.5, low: 0.4, salt: 0.5, glass: 0.06, tilt: 1.0, env: 2.3, glint: 0.7, flash: 2.0 }), 0.62)), 0.5));
  lazy('mirrorTombFine', () => chamberShade(tombLight(mirrorMaterial(S, { ...silver, tint: '#ebeef4', depth: 0.5, low: 0.45, glass: 0.04, tilt: 1.0, env: 2.3, glint: 0.8, flash: 2.2 })), 0.5));
  lazy('mirrorGold', () => mirrorMaterial(S, { ...silver, tint: '#f0d5a0', low: 0.4, glass: 0.034, strap: 0.46, frameW: 0.012, frameCol: '#80602c', glint: 0.9, flash: 1.3 }));
  lazy('mirrorFloor', () => mirrorMaterial(S, { ...silver, low: 0.4, glass: 0.06, depth: 0.6, glint: 0.8 }));   // the riwaqs' walls as the floor mirrors them: no strapwork
  lazy('mirrorMuq', () => { const m = mirrorMaterial(S, { ...silver, glass: 0.05, env: 2.4, glint: 1.2 }); m.vertexColors = true; m.side = DoubleSide; return m; });
  // the glass of the walls as d11 and d13 show it from near: rows of eight-rayed stars 0.3 m apart, each ray two long facets that meet in
  // a raised ridge, so one side of it shines and the other is dim; small pieces in straight courses between them. Broad fields differ a little.
  function fields(m, size = 0.3) {
    const lib = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { lib(sh, r); const f0 = sh.fragmentShader; sh.fragmentShader = f0
      .replace('vec2 fp = p / fs, fi', `vec2 sc = p / ${size.toFixed(2)}, si = floor(sc), sq = sc - si - 0.5; float sa = atan(sq.y, sq.x), sk = floor(sa / 0.7853982 + 0.5), sd = sa - sk * 0.7853982, sr = length(sq), long_ = mod(sk, 2.0) < 0.5 ? 0.49 : 0.42,
            sIn = 1.0 - smoothstep(0.0, 0.004 + fw * 3.0, sr - mix(long_, 0.17, abs(sd) / 0.3927)), sNear = 1.0 - smoothstep(0.02, 0.09, fw); float sSide = sd < 0.0 ? -1.0 : 1.0; vec2 sDir = vec2(-sin(sk * 0.7853982), cos(sk * 0.7853982)) * sSide;
            vec3 sh3 = fract(sin(vec3(dot(si, vec2(12.99, 78.23)), dot(si, vec2(39.35, 11.13)) + sk * 3.1 + sSide, dot(si, vec2(73.1, 27.9)) + sk)) * 43758.55);
            vec2 fp = p / fs, fi`)
      .replace('vec3 vw = normalize(cameraPosition', `{ vec3 d3 = (aw.x > aw.y && aw.x > aw.z) ? vec3(0.0, sDir.y, sDir.x) : (aw.y > aw.z ? vec3(sDir.x, 0.0, sDir.y) : vec3(sDir.x, sDir.y, 0.0)); float sm = sIn * sNear;
              mFac = mix(mFac, vec3(0.5) + 0.26 * d3 + 0.3 * (sh3 - 0.5), sm); fTone = mix(1.0, (sSide > 0.0 ? 1.12 : 0.74) * (0.88 + 0.24 * sh3.y) * (1.0 - 0.45 * smoothstep(0.012, 0.0, abs(sr * sin(sd)))), sm) * (0.86 + 0.28 * sin(p.x * 0.9 + 1.7 * sin(p.y * 0.7)) * sin(p.y * 1.1)); }
            vec3 vw = normalize(cameraPosition`)
      .replace('float mLine = 0.0;', 'float mLine = 0.0; float fTone = 1.0;')
      .replace('#include <opaque_fragment>', 'outgoingLight *= fTone;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => key + '-fields3-' + size; return m;
  }
  // the tomb chamber's own light on its glass (d08, d11): cool silver, piece by piece turning to warm gold toward the great
  // chandelier; the lunettes at the back of the recesses bright and white; the recesses' soffits darker
  function tombLight(m) {
    const lib = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { lib(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `float tOut = max(abs(vWp.x), abs(vWp.z)), tRec = step(6.56, tOut) * step(vWp.y, 7.9), tLun = step(8.1, tOut) * smoothstep(3.7, 4.3, vWp.y) * step(vWp.y, 7.9);
        { vec3 tl = vec3(0.0, 9.5, 0.0) - vWp; float tw = (1.0 - tRec) * smoothstep(12.0, 5.5, length(tl)) * (0.45 + 0.55 * abs(dot(normalize(vWn), normalize(tl))));
          diffuseColor.rgb *= mix(vec3(1.22, 1.22, 1.24), vec3(1.42, 1.12, 0.74), smoothstep(0.35, 0.8, tw * 0.9 + (mFac.y - 0.5) * 0.7)) * (1.0 + 0.5 * tw) * mix(1.0, 0.85, tRec * (1.0 - tLun));
          // over the arches the glass is dim and olive-gold between its glints; the corners darkest (d11, d13)
          float tUp = smoothstep(5.6, 8.6, vWp.y) * (1.0 - tRec); diffuseColor.rgb *= mix(vec3(0.92), vec3(0.56, 0.5, 0.36), tUp) * (1.0 - 0.3 * tUp * smoothstep(6.4, 9.0, length(vWp.xz))); }
        #include <normal_fragment_maps>`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += (vec3(0.72, 0.89, 1.16) * tLun * (0.16 + 1.7 * mFac.z * mFac.z * mFac.z + 3.2 * smoothstep(0.88, 0.98, mFac.x)) * (1.0 - 0.2 * mLine) + vec3(0.62, 0.66, 0.72) * tRec * (1.0 - tLun) * step(3.0, vWp.y) * (0.05 + 0.5 * mFac.z * mFac.z * mFac.z) * (1.0 - 0.8 * mLine)) * envMapIntensity * 0.85;'); };
    m.customProgramCacheKey = () => key + '-tomb3'; return m;
  }
  lazy('mirrorTombMuq', () => { const m = tombLight(mirrorMaterial(S, { ...silver, tint: '#ebeef4', depth: 0.35, low: 0.55, glass: 0.055, tilt: 0.9, env: 2.4, glint: 1.0 })); m.vertexColors = true; m.side = DoubleSide; return chamberShade(m, 0.5); });
  // the broad bands round the recesses and over the dado (d08, d11): white on dark cobalt between thin white lines; their verses are not
  // confirmed word for word, so bold close scrolls without letters stand in their place; and the brighter blue of the lunettes' shields
  const lampTile = (w, h, px, draw, glow) => { const P = tilePainter({ W: px, H: Math.round(px * h / w), w, h, seed: 641 }); draw(P); const map = P.texture(true); return new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color('#fff3e0'), emissiveIntensity: glow, roughness: 0.25, envMap: S.env.room, envMapIntensity: 0.36 }); };
  lazy('tombBand', () => lampTile(3.2, 0.98, 1024, (P) => { arab(P, P.rect(0, 0, 3.2, 0.98), { ground: '#18225f', line: '#eef0f6', line2: '#a9b6e0', cols: ['#f4f4f2', '#c3cdec', '#f4f4f2'], heart: '#18225f', rep: 0.52, weight: 1.8, grid: false }); for (const y of [0, 0.93]) { P.fill(P.rect(0, y, 3.2, y + 0.05), '#26337e'); P.fill(P.rect(0, y ? y - 0.016 : 0.05, 3.2, y ? y : 0.066), '#e9ebf2'); } }, 0.55));
  // the same bands with their verses (verse-bands.js)
  lazy('tombVerse', () => { const map = verseBands(ctx).sheet; return new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color('#fff3e0'), emissiveIntensity: 0.55, roughness: 0.25, envMap: S.env.room, envMapIntensity: 0.36 }); });
  lazy('tombRing', () => { const map = verseBands(ctx).ring; return new MeshStandardMaterial({ map, emissiveMap: map, emissive: new Color('#fff3e0'), emissiveIntensity: 0.55, roughness: 0.25, envMap: S.env.room, envMapIntensity: 0.36, side: 1 }); });
  lazy('tombShield', () => lampTile(2, 2, 512, (P) => arab(P, P.rect(0, 0, 2, 2), { ground: '#1b3fd2', line: '#b9c8ff', line2: '#4f70e6', cols: ['#e6ecff', '#6f8cf0', '#d8c48a'], heart: '#1b3fd2', rep: 0.66, weight: 0.8, grid: false }), 0.75));
  // bright chased silver of the zarih, polished
  lazy('silverIn', () => polish(new MeshStandardMaterial({ color: new Color('#e6e6e4'), metalness: 1, roughness: 0.16, envMap: S.env.room, envMapIntensity: 1.8 }), { silver: true, deep: 1.5 }));
  // walls and roofs are single sheets here: let both their faces cast, so no sun leaks into the rooms behind them
  for (const n of ['roof', 'bay', 'block', 'faces', 'corner', 'brick', 'goldWall', 'plaster', 'niche', 'low', 'stone']) M[n].shadowSide = DoubleSide;
  // night: every courtyard material with a glow follows the lamps
  const lampUp = (k) => { for (const n of ['bay', 'block', 'faces', 'corner', 'panelPale', 'fatimah', 'panel', 'panelLow', 'upBack', 'lowBack', 'niche', 'nicheAO', 'low', 'plaster', 'stone', 'greenStone', 'portal', 'passage']) { const d = Object.getOwnPropertyDescriptor(M, n); if (d && 'value' in d && d.value.userData.glow) d.value.emissiveIntensity = Math.max(n === 'plaster' ? 0.14 : 0, d.value.userData.glow * k); } };
  // the inside is lit by lamps, the court by the sun: seen from outside by day the rooms must look dark, as to the eye or
  // a camera set for daylight; `adapt(k)`: 1 for an eye inside (or by night), down to 0.25 for one in the sun
  const base = new Map(), adapt = (k) => { const list = [...Object.getOwnPropertyNames(C.I).map((n) => Object.getOwnPropertyDescriptor(C.I, n)), ...['mirror', 'mirrorGold', 'mirrorBlue', 'mirrorFloor', 'mirrorMuq', 'mirrorTombMuq', 'mirrorTombLarge', 'mirrorTombFine', 'tombBand', 'tombVerse', 'tombRing', 'tombShield', 'silverIn', 'goldIn'].map((n) => Object.getOwnPropertyDescriptor(M, n))]; for (const d of list) { const m = d && d.value; if (!m || !m.isMaterial) continue; if (!base.has(m)) base.set(m, [m.emissiveIntensity, m.envMapIntensity]); const [e, v] = base.get(m); m.emissiveIntensity = e * k; m.envMapIntensity = v * k; } };
  C = { adapt, S, M, U: S.U, I: interior(S, Math.min(innerWidth, innerHeight) < 600), lampUp };
  CACHE.set(ctx, C);
  return C;
}
