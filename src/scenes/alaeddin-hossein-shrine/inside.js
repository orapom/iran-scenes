// The materials of the inside, made on first use, apart from those of the outside so that the opening view pays nothing
// for them: mirror mosaic in real patterns (star nets, scrolls, lozenges cut in glass, each piece flashing by its own
// tilt), tile of the porticos, marble, gilding, cloth, carpets, wood, glass. Light inside is the lamps', day and night.
import { Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial, Vector2 } from 'three';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { marblePaving } from '../../lib/shrine/marble.js';
import { shared } from './context.js';
import * as MS from './mirror-sheets.js';
import * as TP from './tomb-panels.js';
import * as IS from './inside-sheets.js';
import * as PS from './portico-sheets.js';
import * as ZB from './zarih-banner.js';
import * as ZS from './zarih-sheets.js';

const CACHE = new WeakMap();
export function inside(ctx) {
  let I = CACHE.get(ctx); if (I) return I;
  const C = shared(ctx), S = C.S, M = {}, lit = [], k = C.phone ? 0.5 : 1;
  const lazy = (name, make) => Object.defineProperty(M, name, { get() { const v = make(); v.name = 'in-' + name; Object.defineProperty(M, name, { value: v }); return v; }, configurable: true, enumerable: true });
  // mirror: a painted pattern (which glass, which came) times the library's flashing glass
  // the light in the rooms, by place: warm round the great chandelier and the rooms' lamps, green round the lamp over the
  // zarih and the green tubes on the cornice; in the hall from the doors and windows, dying away up in the vaults
  const TOMB_L = `{ vec3 q = vWp; float a = length(q - vec3(0.0, 5.2, 0.0)), g = length((q - vec3(0.0, 5.4, -5.4)) * vec3(1.0, 0.8, 0.8)); float gu = smoothstep(2.7, 5.4, q.y); float gp = smoothstep(0.38, 0.72, 0.5 + 0.25 * sin(q.x * 1.9 + q.y * 1.3 + 1.0) + 0.25 * sin(q.z * 2.3 - q.y * 1.7)); vec3 L = mix(vec3(0.3, 0.33, 0.35), mix(vec3(0.17, 0.25, 0.2), vec3(0.08, 0.34, 0.17), gp), gu);
    L += vec3(1.05, 0.95, 0.80) * 0.85 / (1.0 + a * a * 0.12); L += vec3(0.12, 0.9, 0.42) * 1.05 / (1.0 + g * g * 0.8); L += vec3(0.04, 0.3, 0.12) * gu * (0.35 + 0.65 * gp) * (1.0 - smoothstep(9.5, 15.0, q.y)); L += vec3(0.1, 0.2, 0.13) * smoothstep(12.0, 14.5, q.y);
    vec2 c = abs(q.xz); float lz = q.z > 0.0 ? 4.95 : 6.2, r = min(length(vec3(c.x - 4.5, q.y - 3.0, c.y - lz)), length(vec3(c.x - 7.2, q.y - 3.0, c.y - lz))); L += vec3(0.85, 0.9, 0.95) * 0.95 / (1.0 + r * r * 0.7); mL = L; diffuseColor.rgb *= L * (0.3 + 1.15 * pow(mFac.z, 1.6)); }`;
  const HALL_L = `{ vec3 q = vWp; float n = q.z + 32.7, e = 24.2 - abs(q.x), up = smoothstep(3.0, 10.6, q.y); vec3 L = vec3(0.235, 0.23, 0.225) * (1.0 - 0.1 * up); L += vec3(0.95, 0.98, 1.02) * min(0.95, exp(-n * 0.2) * 1.15 + exp(-e * 0.26) * 0.75) * (1.0 - 0.68 * up); L += vec3(0.62, 0.6, 0.54) * smoothstep(-13.2, -11.2, q.z) * (1.0 - smoothstep(6.8, 8.4, q.y)); vec2 k = fract(vec2(q.x / 4.4 + 0.5, (q.z + 10.9) / 4.36)) - 0.5; L += vec3(0.7, 0.63, 0.5) * 0.85 * exp(-dot(k, k) * 12.0) * up; L *= 0.82 + 0.3 * sin(q.x * 0.31 + 1.0) * sin(q.z * 0.44); mL = L; diffuseColor.rgb *= L * (0.66 + 0.62 * mFac.z); }`;
  // the glints of real mirror work (int2015-1, int2015-2): many and small, most of them faint and only a few bright, and they lie on the pale
  // slivers of the pattern, never on its cames and coloured pieces
  const SPARK = `{ float gr = fract(mFac.z * 17.31 + mFac.x * 5.7), gl = dot(texture2D(map, vMapUv).rgb, vec3(0.33)); mGlint *= mix(0.04, 1.25, gr * gr * gr) * smoothstep(0.5, 0.88, gl); }`;
// the sparks: hard white points a pixel or two wide, thick over every mirrored wall whatever the distance, most of them faint, coming and going as one moves
  const POINTS = `{ vec3 aw = abs(normalize(vWn)); vec2 p = (aw.x > aw.y && aw.x > aw.z) ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy); float px = max(0.6 * length(fwidth(p)), 1e-5), lv = max(0.0, log2(px * 4.6 / 0.011)), l0 = floor(lv), fr = lv - l0; vec3 vw = normalize(cameraPosition - vWp), S = vec3(0.0);
    for (int i = 0; i < 2; i++) { float l = l0 + float(i), q = 0.011 * exp2(l); vec2 g = p / q, id = floor(g), f = fract(g) - 0.5; vec3 h = fract(sin(vec3(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9))) + l * 17.0 + floor(vWn.x * 3.0 + vWn.z * 5.0)) * 43758.5453); float d = length(f - (h.xy - 0.5) * 0.7) * q, r = clamp(q * 0.1, px * 0.62, px * 2.2), on = smoothstep(0.7, 1.0, fract(h.z * 7.0 + dot(vw, vec3(3.1, 4.7, 3.7)) * (1.5 + h.x * 2.0)));
      S += mix(vec3(1.0, 0.9, 0.76), vec3(0.84, 0.95, 1.0), h.x) * (1.0 - smoothstep(r * 0.45, r * 1.25, d)) * on * on * (0.16 + 2.6 * pow(h.y, 5.0)) * (i == 0 ? 1.0 - fr : fr); }
    outgoingLight += S * (0.3 * vec3(dot(mL, vec3(0.4))) + 0.85 * mL + 0.1) * SPARKS; }`;
  const PL = 'vec2 p = (aw.x > aw.y && aw.x > aw.z) ? vWp.zy : (aw.y > aw.z ? vWp.xz : vWp.xy);';   // the pieces lie on the wall's plane; on a curved web or rib they follow its own picture (`own`), or they would be drawn out into streaks
  const field = (m, key, glsl, sparks, own) => { const a = m.onBeforeCompile, b = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { a(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvec3 mL = vec3(1.0);').replace('#include <normal_fragment_maps>', SPARK + glsl + '\n#include <normal_fragment_maps>').replace('#include <opaque_fragment>', POINTS.replace('SPARKS', sparks.toFixed(2)) + '\n#include <opaque_fragment>'); if (own) sh.fragmentShader = sh.fragmentShader.replaceAll(PL, `vec2 p = vMapUv * vec2(${own[0].toFixed(3)}, ${own[1].toFixed(3)});`); }; m.customProgramCacheKey = () => b() + key + sparks + (own || ''); return m; };
  const mir = (name, sheet, per, o = {}) => lazy(name, () => { const m = mirrorMaterial(S, { glass: 0.016, tint: '#eef0ec', low: 0.9, glint: 0.34, flash: 1.9, glow: 0.06, tilt: 0.11, salt: 0, env: 1.25, envNight: 1.25, ...o }); const t = sheet(k); if (per) t.repeat.set(1 / per[0], 1 / per[1]); m.map = t; m.side = o.two ? DoubleSide : 0; return name[0] === 'h' ? field(m, 'hall', HALL_L, o.sparks ?? 1.0, o.own && per) : field(m, 'tomb', TOMB_L, o.sparks ?? 1.6, o.own && per); });
  // walls of the lower storey: clear glass, small stars; above the cornice the glass takes the green of the lamps
  // over the cornice everything stands in green light, below it the glass is clear and a little blue (pano2014, int2015-1)
  mir('star', (q) => MS.starSheet(q), [0.9, 0.9], { tint: '#eceff5', low: 0.55 }); mir('starG', (q) => MS.starSheet(q), [1.2, 1.2], { tint: '#dfe6df' });
  mir('scroll', (q) => MS.scrollSheet(q, false), [1.6, 1.6]); mir('scrollG', (q) => MS.scrollSheet(q, true), [1.6, 1.6], { tint: '#e2e8e2' });
  // the pictures of the walls' own panels (tomb-panels.js)
  mir('fine', (q) => TP.fineSheet(q), [0.8, 0.8], { tint: '#eef1f4', low: 0.62, glint: 0.45 }); mir('tooth', (q) => TP.toothSheet(q), [0.075, 0.15], { low: 0.7, two: true }); mir('lozenge', (q) => TP.lozengeSheet(q), null, { tint: '#eef0f2', low: 0.7 }); mir('vine', (q) => TP.vineSheet(q), null, { tint: '#eceff4', low: 0.7 });
  mir('gem', (q) => MS.gemSheet(q), [1.4, 1.4], { own: true, glass: 0.03, tilt: 0.3, tint: '#e2eae4', low: 0.75, glint: 0.3, two: true });       // the big cut pieces of the arms' vaults (bl12, fk2)
  mir('gemC', (q) => MS.gemSheet(q), [1.4, 1.4], { glass: 0.03, tilt: 0.28, tint: '#d5dbdb', low: 0.6, glint: 0.35, two: true });
  mir('net', (q) => MS.netSheet(q), [0.7, 0.7]); mir('netG', (q) => MS.netSheet(q), [0.7, 0.7], { tint: '#e2e8e2' });
  mir('edge', (q) => MS.edgeSheet(q), [0.16, 0.32], { two: true }); mir('plain', (q) => MS.plainSheet(q), [0.5, 0.5], { glass: 0.06, tilt: 0.3, low: 0.5, glint: 0.8, two: true, tint: '#dfe6e6' }); mir('plainG', (q) => MS.plainSheet(q), [0.5, 0.5], { glass: 0.06, tilt: 0.4, low: 0.5, two: true, tint: '#dde6df' });
  mir('hEdge', (q) => MS.edgeSheet(q, true), [0.16, 0.32], { two: true, tint: '#e2e4e4' }); mir('hNet', (q) => MS.netSheet(q), [0.7, 0.7], { tint: '#dcdedd' });
  // the south hall: colder, greyer glass (int2015-2)
  // the broad ribs: large facets, few glints; a gilt edge along them (int2015-2)
  mir('hRib', (q) => MS.starSheet(q, true), [0.56, 0.56], { own: true, glass: 0.03, tilt: 0.16, tint: '#c6c9d0', env: 1.9, envNight: 1.9, low: 0.5, glint: 0.3, flash: 1.7 }); mir('hGilt', (q) => MS.edgeSheet(q, true), [0.16, 0.32], { own: true, two: true, glass: 0.05, tint: '#ddd0b0', low: 0.85, glint: 0.1 });
  // the middle bay of the hall's south side: amber glass (v-3m9J8-63, v-msi8ag9-12)
  mir('hAmber', (q) => MS.starSheet(q, true), [1.1, 1.1], { glass: 0.05, tilt: 0.24, tint: '#d8882a', low: 0.55, glint: 0.4, glow: 0.05 }); mir('hAmberGem', (q) => MS.gemSheet(q), [1.0, 1.0], { glass: 0.03, tilt: 0.3, tint: '#dd8018', low: 0.7, glint: 0.4, glow: 0.09, two: true });
  mir('hStar', (q) => MS.starSheet(q, true), [1.36, 1.36], { tint: '#ece4d6', env: 1.6, envNight: 1.6, low: 0.5, glint: 0.3, flash: 1.6 }); mir('hScroll', (q) => MS.scrollSheet(q, false, true), [2.2, 2.2], { own: true, tint: '#dfe3ea', two: true, env: 1.2, envNight: 1.2 }); mir('hKite', (q) => MS.kiteSheet(q), [1.1, 1.1], { own: true, glass: 0.055, tint: '#e2e8f2', two: true, tilt: 0.16, env: 1.7, envNight: 1.7, low: 0.45, glint: 0.3, flash: 1.7 }); mir('hPlain', (q) => MS.plainSheet(q), [0.5, 0.5], { glass: 0.07, tilt: 0.1, two: true, tint: '#f0f3f3', low: 0.8, glint: 0.3, flash: 1.6, env: 1.8, envNight: 1.8 });
  // everything that is not glass carries a share of the lamplight as its own glow, by day a little less
  const own = (m, day, night, col = '#fff1da') => { m.emissive = new Color(col); m.emissiveMap = m.map; m.userData.in = [day, night]; m.emissiveIntensity = day; lit.push(m); return m; };
  const std = (name, make, o = {}) => lazy(name, () => { const t = make?.(), m = new MeshStandardMaterial({ map: t || null, color: new Color(o.col ?? '#ffffff'), roughness: o.rough ?? 0.7, metalness: o.metal ?? 0 }); if (o.per) t.repeat.set(1 / o.per[0], 1 / o.per[1]); if (o.env) { m.envMap = S.env.room; m.envMapIntensity = o.env; } if (o.two) m.side = DoubleSide; if (o.cut) { m.alphaTest = 0.5; } if (!t) { m.emissive = new Color(o.col); m.userData.in = [o.day ?? 0.3, o.night ?? 0.45]; m.emissiveIntensity = o.day ?? 0.3; lit.push(m); return m; } return own(m, o.day ?? 0.3, o.night ?? 0.45, o.glow); });
  const relief = (m, n = 1.2) => { m.normalMap = IS.bumps(m.map); m.normalScale = new Vector2(n, n); return m; };
  const slab = (o) => () => { const p = marblePaving(ctx.renderer, o), t = p.map.clone(); t.repeat.set(1 / p.metres, 1 / p.metres); return t; };
  std('onyx', slab({ size: 512, panel: 4, slab: [1.33, 1.2], strip: 0.012, base: [0.80, 0.82, 0.72], dark: [0.62, 0.47, 0.28], seed: 81 }), { rough: 0.22, env: 0.35 });      // the greenish veined dado (bl04, fk0)
  std('marble', slab({ size: 512, panel: 4, slab: [1.0, 0.95], strip: 0.012, base: [0.66, 0.68, 0.64], dark: [0.48, 0.49, 0.45], seed: 82 }), { rough: 0.25, env: 0.3 });
  std('floor', slab({ size: 512, panel: 4.8, slab: [0.6, 0.6], strip: 0.012, base: [0.84, 0.80, 0.72], dark: [0.6, 0.55, 0.5], seed: 83 }), { rough: 0.16, env: 0.4 });
  std('carpet', () => IS.carpet(k), { rough: 0.95, day: 0.46, night: 0.6 }); std('carpetT', () => IS.carpet(k, true), { rough: 0.95 }); std('rug', () => PS.redRug(k), { rough: 0.95 }); std('kilim', () => IS.kilim(k), { rough: 0.95, two: true });
  std('gold', null, { col: '#a18a60', rough: 0.36, metal: 1, env: 1.2, day: 0.1, night: 0.12 }); std('silver', null, { col: '#a9abac', rough: 0.32, metal: 1, env: 1.1, day: 0.05, night: 0.07 }); std('brass', null, { col: '#c79a4a', rough: 0.35, metal: 1, env: 1.0, day: 0.06, night: 0.1 });
  std('repousse', () => IS.repousse(k, '#9a8257', '#5a4828', '#d8c8a0'), { rough: 0.34, metal: 0.85, env: 1.0, day: 0.12, night: 0.16 });
  std('grille', () => IS.grille(k), { rough: 0.35, metal: 0.8, env: 1.0, day: 0.12, night: 0.16, cut: true, two: true });
  // the zarih's beaten metal, raised in real relief (zarih-sheets.js)
  const beaten = (name, make, per, o = {}) => lazy(name, () => { const { map, normalMap } = make(k), m = new MeshStandardMaterial({ map, normalMap, metalness: 0.72, roughness: o.rough ?? 0.4, envMap: S.env.room, envMapIntensity: o.env ?? 1.0 }); m.normalScale = new Vector2(1.35, 1.35); m.envMapIntensity *= 0.9; if (per) for (const t of [map, normalMap]) t.repeat.set(1 / per[0], 1 / per[1]); if (o.cut) m.alphaTest = 0.5; return own(m, o.day ?? 0.2, o.night ?? 0.26, '#fff0dc'); });
  beaten('zpost', ZS.postSheet, null, { rough: 0.34, day: 0.15, night: 0.2 }); beaten('zspan', ZS.spandrelSheet, null, { cut: true }); beaten('zcorn', ZS.corniceSheet, [0.31, 0.5]); beaten('zplate', ZS.friezeSheet, [0.62, 0.13]); beaten('zdoor', ZS.doorsSheet, null);
  std('zglass', () => IS.caseGlass(k, false), { rough: 0.08, env: 0.55, day: 0.5, night: 0.62 }); std('zred', () => IS.caseGlass(k, true), { rough: 0.08, env: 0.4, day: 0.62, night: 0.78 });
  std('ztext', () => IS.zarihBand(k), { rough: 0.4, env: 0.3, day: 0.35, night: 0.5 }); std('zcloth', () => IS.cloth(k), { rough: 0.95, day: 0.3, night: 0.45 }); std('zbanner', () => ZB.bannerSheet(3.64, k), { rough: 0.92, day: 0.34, night: 0.5, glow: '#fff4e4' }); std('zmed', () => ZB.flowerSheet(k), { rough: 0.35, metal: 0.6, env: 0.9, day: 0.2, night: 0.26, cut: true, two: true }); std('redglow', null, { col: '#7a1a1c', day: 0.5, night: 0.8 }); std('pierce', () => IS.pierced(k), { rough: 0.5, two: true, day: 0.25, night: 0.35 });
  std('wood', () => IS.wood('#ad7a5c'), { rough: 0.5, per: [1, 1] }); std('panel', () => IS.wood('#bd8468'), { rough: 0.55 }); std('carved', () => IS.carved(k), { rough: 0.5, env: 0.2 }); std('dark', () => IS.wood('#54301f'), { rough: 0.45, env: 0.2 }); std('screen', () => IS.screen(k), { rough: 0.6, day: 0.4, night: 0.5, two: true, cut: true });
  std('white', null, { col: '#e8e6df', day: 0.35, night: 0.5 }); std('black', null, { col: '#16181a', day: 0.2, night: 0.2 }); std('book', () => IS.books(k), { rough: 0.8 });
  // tile of the porticos (bl14, ls27): vaults of turquoise and navy round a yellow sun, yellow and grey scroll walls, great wall medallions
  std('sun', () => PS.sunVault(k), { rough: 0.35, env: 0.12, two: true }); std('mural', () => PS.mural(k), { rough: 0.35, env: 0.12 }); std('yellow', () => PS.scrollTile('#c9a03a', '#f0e6c8', ['#2f8f9c', '#8d4a38', '#efe9da']), { rough: 0.35, env: 0.12, per: [1.1, 1.1] }); std('greyt', () => PS.scrollTile('#77829a', '#e6e2d6', ['#c9a03a', '#8d4a5c', '#2f6f94']), { rough: 0.35, env: 0.12, per: [1.0, 1.0] }); std('rope', () => PS.rope(), { rough: 0.35, env: 0.2, two: true }); std('startile', () => PS.starTile(), { rough: 0.35, per: [0.42, 0.42] }); std('stone', slab({ size: 512, panel: 4, slab: [1.0, 1.7], strip: 0.012, base: [0.86, 0.76, 0.63], dark: [0.65, 0.55, 0.45], seed: 84 }), { rough: 0.3, env: 0.2 });
  // glass and lamps
  const glow = (name, tex, day, night, o = {}) => lazy(name, () => { const m = new MeshBasicMaterial({ map: tex?.() || null, color: day, side: DoubleSide, toneMapped: true, ...o }); m.userData.pair = [new Color(day), new Color(night)]; lit.push(m); return m; });
  glow('fan', () => IS.fanlight(k), '#f3f6f6', '#26303a'); glow('pane', () => IS.panes(k), '#e8eef0', '#2a323c'); glow('lattice', () => IS.lattice(k), '#d4ecff', '#24405a'); glow('stained', () => TP.stainedSheet(k), '#dfe8f4', '#2c3648');
  glow('bulb', null, '#fff8ea', '#fff8ea', { toneMapped: false }); glow('candle', null, '#ffe2a6', '#ffe2a6', { toneMapped: false });
  std('beads', () => PS.beads(k, '#ffeac0'), { rough: 0.15, metal: 0.2, env: 0.9, day: 0.62, night: 0.75, cut: true, two: true, glow: '#ffe2b0' }); std('beadsG', () => PS.beads(k, '#8dffc0'), { rough: 0.15, metal: 0.2, env: 0.5, day: 1.15, night: 1.3, cut: true, two: true, glow: '#6dffae' }); std('beadsW', () => PS.beads(k, '#f4f8ff'), { rough: 0.15, metal: 0.2, env: 0.9, day: 0.9, night: 1.0, cut: true, two: true, glow: '#eef4ff' });
  for (const [n, k2] of [['repousse', 1.6], ['grille', 1.5], ['zmed', 1]]) { const d = Object.getOwnPropertyDescriptor(M, n).get; Object.defineProperty(M, n, { get() { const v = relief(d(), k2); Object.defineProperty(M, n, { value: v }); return v; }, configurable: true }); }
  I = { C, S, M, k, phone: C.phone, light(l) { for (const m of lit) { if (m.userData.in) m.emissiveIntensity = m.userData.in[0] + (m.userData.in[1] - m.userData.in[0]) * l; if (m.userData.pair) m.color.copy(m.userData.pair[0]).lerp(m.userData.pair[1], l); } } };
  CACHE.set(ctx, I); return I;
}
