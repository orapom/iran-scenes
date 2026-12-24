// The eastern fortification and the garrison's houses by the Treasury's street. Today: the western faces of three towers and the curtains between them, set up again in mud brick and plastered, flat-topped at the
// height the excavators found them (6 m over the street); the houses' low footings before them. As built: the wall whole, its towers over the curtains, arrow slots, stepped merlons; a gate where the way climbs to the
// tombs (A, low: it stands in for a crossing nobody has found); the houses under their roofs. Not built: the moat behind (moat: 14.7 m over the datum, its retaining wall), the rubble-filled chambers.
import { terraceGroup } from './frame.js';
import { SB } from './tachara-geo.js';
import { cells } from './treasury-mass.js';
import { capLook } from './treasury-stone.js';
import { FORT } from './edge-light.js';
import { add, cut, footings, niches, put, ring, roof, whole } from './mudworks.js';
import { FACES, FE, HOUSE, TOWERS, T_HALF, houseCells } from './east-fort-plan.js';

const floor = (x) => (x < 262 ? FE.street + (FE.house - FE.street) * Math.max(0, (x - 258.4) / 3.6) : FE.house);
// the high plastered wall: no ruled runs down it but broad uneven stains, damp at the foot, hand-wide patches of newer coat
const dull = (m) => { const p = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { p(sh, r); const a = sh.fragmentShader, b = a.replace('if (abs(vWn.y) < 0.5) c *= 1.0 - 0.2 * smoothstep(0.5, 0.74,', 'if (abs(vWn.y) < 0.5) c *= 1.0 - 0.05 * smoothstep(0.5, 0.74,').replace('float crk =', '{ vec4 e = NZ(q * vec2(0.11, 0.07) + 0.13), g = NZ(q * vec2(0.7, 0.33) + 0.52); c *= 0.8 + 0.3 * smoothstep(0.3, 0.7, e.r * 0.7 + g.g * 0.3); c = mix(c, vec3(0.5, 0.43, 0.36), 0.45 * smoothstep(0.52, 0.72, e.b * 0.6 + g.r * 0.4)); c = mix(c, vec3(0.68, 0.585, 0.47), 0.35 * smoothstep(0.54, 0.74, NZ(q * 0.09 + 0.77).g * 0.7 + g.b * 0.3)); }\n float crk ='); if (a === b) throw new Error('east-fort: the mud has changed its shape'); sh.fragmentShader = b; }; m.customProgramCacheKey = () => ck.call(m) + '-dull'; return m; };
export function eastFort(era = 'today') {
  const C = era === 'complete', site = terraceGroup('east-fort');
  if (!C) {
    const mat = (FORT.mud ??= dull(capLook(FORT.ground('mud'), FE.house, [0.62, 0.64, 0.68]))), adds = FACES.map(([x, a, b]) => add([x, 281.5, a, b])); void adds;
    footings(site, FORT, mat, cells(FACES.map(([x, a, b]) => add([x, x + 3.2, a, b])), [], { tol: 0.03 }), { name: 'east-fort-faces', y: (x, z) => (z < 200 ? -0.2 : FE.foot), h: 0, seed: 9.1, rise: 0.2, half: 1.0, step: 1.6, top: 6.4, tall: (x, z) => FE.top + 0.12 - (z < 200 ? -0.2 : FE.foot) });
    const [a, c] = houseCells(); footings(site, FORT, mat, cells(a, c, { tol: 0.08 }), { name: 'east-fort-houses', y: floor, h: 0.65, seed: 4.2, step: 1.0 }); return site;
  }
  const w = new SB(), B = { wood: new SB(), earth: w }, S = [], slot = [], z0 = TOWERS[0] - T_HALF, z1 = 352;
  for (const z of [...TOWERS, 344.8]) S.push(add([FE.face, FE.back, z - T_HALF, Math.min(z1, z + T_HALF)], FE.foot, FE.tower)); S.push(add([FE.in, FE.out, z0, z1], FE.foot, FE.wall));
  for (const z of [...TOWERS, 344.8]) for (const k of [-5.5, 0, 5.5]) if (z + k < z1 - 1) for (const [a, b] of [[FE.face - 0.1, FE.face + 0.7], [FE.back - 0.7, FE.back + 0.1]]) slot.push(cut([a, b, z + k - 0.11, z + k + 0.11], 9.4, 10.9)); for (let z = z0 + 3; z < z1; z += 4.1) slot.push(cut([FE.out - 0.7, FE.out + 0.1, z - 0.11, z + 0.11], 7.4, 8.8));
  whole(w, cells(S, [...slot, cut([FE.in - 0.2, FE.out + 0.2, ...FE.gate], -9, 7.2)], { tol: 0.03 }), 6);
  ring(w, [FE.in, FE.out, z0, z1], FE.wall, { p: 1.4, h: 1.1 }, 'we'); for (const z of [...TOWERS, 344.8]) ring(w, [FE.face, FE.back, z - T_HALF, Math.min(z1, z + T_HALF)], FE.tower, { p: 1.4, h: 1.1 });
  // the houses
  const hw = new SB();   // in white plaster: found on the garrison's walls, standing up to 1.5 m (Sami 1960, pp. 224 f.: M)
  { const h = FE.house + HOUSE.h, D = (r) => cut(r, FE.street - 0.2, FE.house + 2.1), g = cells(HOUSE.solid.map((r) => add(r, FE.street - 0.5, h)), [...HOUSE.doors.map(D), ...niches('v', 272, 340, 258.4, 1, { p: 4.6, w: 2.3, d: 0.35, y0: FE.street + 0.6, y1: h - 0.8 })], { tol: 0.05 }); whole(hw, g, FE.street); for (const r of HOUSE.roofed) roof(B, r, h - 0.7, h); ring(hw, [258.4, 265.9, 271.2, 340.5], h, { h: 0.6, p: 0.9 }); }
  put(site, FORT, w, FORT.ground('plaster', { foot: FE.house, top: 14 }), 'east-fort-whole'); put(site, FORT, hw, FORT.ground('plaster', { foot: FE.house, top: 14, coat: 'white' }), 'east-fort-houses-whole'); put(site, FORT, B.wood, FORT.ground('beam', { color: 0xd8cfc6 }), 'east-fort-ceilings'); site.userData.tris = w.tris; return site;
}
export const meta = {
  id: 'persepolis-site/east-fort', name: { fa: 'استحکامات شرقی و خانه‌های پادگان', en: 'The eastern fortification and the garrison\'s houses' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 30, d: 256, h: 18 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return eastFort(ctx.era); }
