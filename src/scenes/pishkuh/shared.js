// What Pishkuh's parts share: the uniforms (night, lamps) and one material for each real material, made once per
// scene context (or per part shown alone). Uvs are in metres, so every texture's repeat is a true size.
import { through } from '../../through.js';
import { MeshStandardMaterial, Color, DoubleSide } from 'three';
import { soilDetail, rockDetail, asphaltDetail, wallDetail, cobbleDetail, brickPaving, roofSheet, fineDetail } from './tex.js';

const S = new WeakMap();
// the plain's dry haze: it thickens quickly over the first kilometres, then levels off, so the city pales with
// distance while the ranges 20-50 km off still show, as in the photographs (three's linear fog can do only one)
export function hazy(m, depth = 6500, cap = 0.8) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { prev?.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', `#ifdef USE_FOG
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ${cap.toFixed(3)} * (1.0 - exp(-vFogDepth / ${depth.toFixed(1)})));
  #endif`); };
  m.customProgramCacheKey = () => 'hazy' + depth + cap + (prev ? prev.toString().length : ''); return m;
}
export function shared(...a) { return through(sharedSteps(...a)); }
export function* sharedSteps(ctx) {
  let v = S.get(ctx); if (v) return v;
  const U = { uNight: { value: 0 }, uLamps: { value: 0 }, uPx: { value: Math.min(2, ctx.renderer?.getPixelRatio?.() ?? 1) }, uHaze: { value: 0.00009 }, uTime: { value: 0 } };
  const rep = (t, m) => { const o = {}; for (const k of ['map', 'normalMap']) { const c = t[k].clone(); c.repeat.set(1 / m, 1 / m); c.needsUpdate = true; o[k] = c; } return o; };
  const std = (o) => new MeshStandardMaterial({ roughness: 0.9, metalness: 0, vertexColors: true, ...o });
  const tex = { soil: (yield, soilDetail(512)), rock: (yield, rockDetail(512)), asphalt: (yield, asphaltDetail(256)), wall: (yield, wallDetail(256)), cobble: (yield, cobbleDetail(512)), brick: (yield, brickPaving(512)), roof: (yield, roofSheet(128)), fine: (yield, fineDetail(256)) };
  const M = {
    // the memorial
    pier: std({ color: '#b1b0ab', roughness: 0.62, ...rep(tex.fine, 5) }), shell: std({ color: '#eeeeea', roughness: 0.38, side: DoubleSide }), line: std({ color: '#2f3032', roughness: 0.5, side: DoubleSide }),
    gold: std({ color: '#dcbd66', roughness: 0.34, metalness: 0.12 }), goldDark: std({ color: '#b8984a', roughness: 0.4, metalness: 0.12 }), marble: std({ color: '#dcdad4', roughness: 0.4 }), dark: std({ color: '#26282b', roughness: 0.35 }),
    boardBlue: std({ color: '#5f86a8', roughness: 0.6 }), boardWhite: std({ color: '#d9dcd9', roughness: 0.6 }), boardGreen: std({ color: '#a9c86a', roughness: 0.6 }),
    // stone, concrete, paving
    terrace: std({ color: '#e2dcd1', ...rep(tex.brick, 3) }), rubble: std({ color: '#b3aca3', ...rep(tex.wall, 1.15) }), coping: std({ color: '#d5d0c6', ...rep(tex.fine, 4) }), cobble: std({ color: '#d6ccc4', ...rep(tex.cobble, 2.4) }),
    pinkStone: std({ color: '#d3c3b9', ...rep(tex.cobble, 3.2) }), brickPave: std({ color: '#cdbfb3', ...rep(tex.brick, 2.6) }), concrete: std({ color: '#c4bfb4', ...rep(tex.fine, 6) }), brick: std({ color: '#b7a48c', ...rep(tex.brick, 1.3) }),
    asphalt: std({ color: '#acaba8', ...rep(tex.asphalt, 3), roughness: 0.95 }), paleRoad: std({ color: '#d2c9b8', ...rep(tex.asphalt, 5), roughness: 0.97 }),
    kerbWhite: std({ color: '#e6e3da' }), kerbYellow: std({ color: '#d99a2b' }), poolBlue: std({ color: '#4f9fc4', roughness: 0.6 }), basinDark: std({ color: '#5b5a4e', ...rep(tex.fine, 3) }),
    // metal, roofs, walls of the park's houses
    metal: std({ color: '#c9ccca', roughness: 0.5, metalness: 0.2 }), black: std({ color: '#25272a', roughness: 0.5 }), blue: std({ color: '#2f6fae', roughness: 0.5 }), yellow: std({ color: '#d8b52c', roughness: 0.6 }), sheet: std({ color: '#dfe1de', ...rep(tex.roof, 2), roughness: 0.55, side: DoubleSide }),
    red: std({ color: '#a8665f', ...rep(tex.roof, 4), roughness: 0.6 }), roofBlue: std({ color: '#3d5468', ...rep(tex.roof, 6), roughness: 0.5 }), roofSky: std({ color: '#5583b4', ...rep(tex.roof, 6), roughness: 0.5 }), plaster: std({ color: '#d9cdb8', ...rep(tex.fine, 7) }), roofPale: std({ color: '#e3ddd0', ...rep(tex.fine, 7) }), glass: std({ color: '#39444c', roughness: 0.25 }), teal: std({ color: '#2f8f86', roughness: 0.6 }),
    // plants and soil
    lawn: std({ color: '#7b8c52', ...rep(tex.soil, 5), roughness: 1 }), hedge: std({ color: '#5c7038', ...rep(tex.soil, 1.6), roughness: 1 }), topiary: std({ color: '#4a6a35', ...rep(tex.soil, 1.2), roughness: 1 }), rock: std({ color: '#a7a498', ...rep(tex.rock, 5), roughness: 0.95 }), agave: std({ color: '#7d9a5e', roughness: 0.8, side: DoubleSide }),
    bronze: std({ color: '#7d6745', roughness: 0.4, metalness: 0.25 }), wood: std({ color: '#8a6b48' }), lampHead: std({ color: '#e8e8e2', roughness: 0.4, emissive: new Color('#ffe2b4'), emissiveIntensity: 0 }), lampHeadW: std({ color: '#f0f0ec', roughness: 0.4, emissive: new Color('#eaf2ff'), emissiveIntensity: 0 }),
    flagG: std({ color: '#1f8a48', side: DoubleSide }), flagW: std({ color: '#eeeeec', side: DoubleSide }), flagR: std({ color: '#c62f36', side: DoubleSide }),
  };
  for (const [k, c, r] of [['carWhite', '#e9eae8', 0.3], ['carGrey', '#8f979c', 0.3], ['carDark', '#39424b', 0.3], ['carBlue', '#2d66a5', 0.35], ['carGlass', '#2b3439', 0.12]]) M[k] = std({ color: c, roughness: r, side: DoubleSide });
  M.stone = std({ color: '#a09c8f', roughness: 0.95, flatShading: true });
  M.farWhite = std({ color: '#e3e2dc' }); M.farPlaster = std({ color: '#cdbfa8' }); M.farRoof = std({ color: '#d6d5cf' }); M.farBlue = std({ color: '#5b8cc0' }); M.farGlass = std({ color: '#5d6468', roughness: 0.6 });
  for (const k of ['farWhite', 'farPlaster', 'farRoof', 'farBlue', 'farGlass']) hazy(M[k]);
  M.rock.flatShading = true;
  // by night: what the lamps light, in its own glow (night photo: the terrace orange, the arches violet-white, the dome lit)
  const G = [[M.terrace, '#ff9a3c', 0.2], [M.pier, '#f0e4ff', 0.08], [M.shell, '#f2e6ff', 0.26], [M.gold, '#ffb850', 0.55], [M.goldDark, '#ffb850', 0.35], [M.marble, '#ffc080', 0.22], [M.brickPave, '#ffd2a0', 0.05], [M.cobble, '#ffd8b0', 0.05], [M.boardWhite, '#fff0dd', 0.25], [M.boardBlue, '#cfe4ff', 0.2]].map(([m, c, k]) => { m.emissive = new Color(c).multiply(new Color(m.color)); m.emissiveIntensity = 0; return [m, k]; });
  v = { U, M, tex, night(n, lamps) { U.uNight.value = n; U.uLamps.value = lamps; for (const [m, k] of G) m.emissiveIntensity = k * lamps * n; M.lampHead.emissiveIntensity = 3 * lamps; M.lampHeadW.emissiveIntensity = 3 * lamps; } };
  S.set(ctx, v); return v;
}
