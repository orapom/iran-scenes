// The light of the parts round the palaces, east and north (the garrison, the hall of thirty-two columns, the fortifications): the shared stone, mud and plaster of the Hall of a Hundred Columns under
// their own sun shadow, lamps and the sky under their own roofs (hundred-stone.js, makeLight). Five pictures of the sun's depth: EAST (the garrison and the rooms north of it), NORTH (the north
// fortification), FORT (the eastern fortification behind the Treasury), WEST (the Apadana's
// footings and the courts), SOUTH (the houses on the southern plain).
import { HC, yF as HCY } from './hundred-plan.js';
import { BAST, NF, STORES, toTer } from './north-fort-plan.js';
import { FE } from './east-fort-plan.js';
import { makeLight } from './hundred-stone.js';
import { roomDoors } from './door-light.js';

const f = (x) => Number(x).toFixed(2), IN = (a, b, c, d, h, k) => `if (p.x > ${f(a - HC.cx)} && p.x < ${f(b - HC.cx)} && p.z > ${f(c - HC.cz)} && p.z < ${f(d - HC.cz)} && p.y < ${f(h)} && p.y > -0.2) return ${k};`;
// under the roofs as built (terrace metres): the open front of the portico lighter than the halls, the rooms dimmer; the eye used to the room, not absolute light
// the outer doorways, through which the day comes in: [x, z, the way in] terrace metres
const L = (q) => q.map(([x, z, a, b]) => [x - HC.cx, z - HC.cz, a, b]), DE = L([[235.3, 115.0, 1, 0], [235.4, 153.4, 1, 0], [235.4, 178.2, 1, 0], [229.6, 101.0, 1, 0], [236.2, 100.8, 1, 0], [231.0, 72.7, 1, 0], [221.5, 18.5, 1, 0], [230.8, 19.0, -1, 0], [231.0, 28.6, -1, 0], [231.0, 39.7, -1, 0], [226.9, 53.0, 0, -1]]), DF = L([[260.0, 281.6, 1, 0], [260.0, 303.6, 1, 0], [260.0, 324.6, 1, 0]]);
// the daylight inside, worked out from the meshes (light-field.js): one box a building, the one the visitor is in or next to is shown
const F_EAST = [{ box: [217, 259.4, -0.95, 8.05, 53, 92.6], floor: 0.05, roof: 6.6, h: 0.5 }, { box: [227, 259, -0.95, 6.55, 96, 148], floor: 0.05, roof: 5, h: 0.5 }, { box: [227, 259, -0.95, 6.55, 146, 200], floor: 0.05, roof: 5, h: 0.5 }, { box: [217.5, 253, -0.95, 6.55, 4, 56], floor: 0.05, roof: 5, h: 0.5 }];
const nBox = (a, b, c, d) => { const q = [[a, c], [b, c], [a, d], [b, d]].map(([u, v]) => toTer(u, v)), x = q.map((e) => e[0]), z = q.map((e) => e[1]); return [Math.min(...x) - 1, Math.max(...x) + 1, NF.y - 1, NF.y + 7.5, Math.min(...z) - 1, Math.max(...z) + 1]; };
const F_NORTH = [[75, 113, -14, 21, 3], [-8, 11, -1, 20.5, 4], [35, 49, 0, 20.5, 4]].map(([a, b, c, d, r]) => ({ box: nBox(a, b, c, d), floor: NF.y, roof: NF.y + r, h: 0.5 })), F_FORT = { box: [257, 272.2, FE.house - 1, FE.house + 5.8, 270.6, 341.4], floor: FE.house, roof: FE.house + 4.6, h: 0.4 };
export const EAST = makeLight('ge', { centre: [236, 2, 102], half: 116, size: 2048, nightSky: 0.07, doors: roomDoors(DE, 0.27), torches: 0.1, field: F_EAST, sky: `
      ${IN(230.95, 251.7, 55.0, 89.7, 6.45, '0.62 + 0.3 * smoothstep(16.0, 0.0, abs(p.x - 45.5)) * (0.7 + 0.3 * smoothstep(0.0, 1.6, p.y))')}
      ${IN(219.4, 228.95, 55.4, 90.0, 5.2, 'mix(1.02, 0.86, smoothstep(34.0, 43.0, p.x))')}
      ${IN(221.4, 232.8, 8.0, 53.1, 4.85, '0.62')} ${IN(234.6, 252.3, 14.0, 35.0, 3.6, '0.62')}
      ${IN(251.6, 256.1, 55.0, 89.5, 4.85, '0.6')} ${IN(235.0, 256.4, 99.1, 196.5, 4.6, '0.66')} ${IN(229.5, 251.0, 99.1, 102.8, 4.6, '0.6')} ${IN(229.7, 256.4, 193.8, 196.5, 4.6, '0.6')}` });
// the north fortification's rooms one by one, in its own frame (u, v): the whole block once counted as indoors, and its outer faces glowed orange at night
const NRS = BAST.open.length + BAST.doors.length + BAST.nooks.length, NR = [...BAST.open, ...BAST.doors, ...BAST.nooks, ...STORES.rooms, ...STORES.doors], NROOMS = `if (p.y > 3.0 && p.y < 11.4 && p.z < -150.0) { vec2 q9 = p.xz + vec2(${f(HC.cx - NF.x)}, ${f(HC.cz - NF.z)}); float u9 = q9.x * ${Math.cos(NF.a).toFixed(5)} + q9.y * ${Math.sin(NF.a).toFixed(5)}, v9 = q9.y * ${Math.cos(NF.a).toFixed(5)} - q9.x * ${Math.sin(NF.a).toFixed(5)};
      const vec4 R9[${NR.length}] = vec4[${NR.length}](${NR.map((r) => `vec4(${r.map(f).join(', ')})`).join(', ')});
      for (int i = 0; i < ${NR.length}; i++) { vec4 R = R9[i]; if (u9 > R.x - 0.12 && u9 < R.y + 0.12 && v9 > R.z - 0.12 && v9 < R.w + 0.12) { float h9 = p.y - ${f(NF.y - HCY)}; if (h9 > (i < ${BAST.open.length} ? 6.3 : i >= ${NRS} && i < ${NRS + STORES.rooms.length} ? 3.46 : 2.21)) continue; return i < ${NRS} ? 0.6 : 0.66; } } }`;
// its outer doors, and how far the fires' light reaches out into them: the passage's mouth has the moonlit sky (it glowed a flat orange in the dark wall)
const ND = L([[244.36, -23.34, 0.152, -0.988], [239.61, -24.06, 0.152, -0.988], [136.01, -30.64, 0.152, -0.988], [218.94, -25.82, -0.152, 0.988]]), MOUTHS = ND.map(([x, z, a, c]) => `(1.0 - smoothstep(-1.4, 0.9, dot(p.xz - vec2(${f(x)}, ${f(z)}), vec2(${f(-a)}, ${f(-c)}))) * step(abs(dot(p.xz - vec2(${f(x)}, ${f(z)}), vec2(${f(-c)}, ${f(a)}))), 1.1) * step(dot(p.xz - vec2(${f(x)}, ${f(z)}), vec2(${f(-a)}, ${f(-c)})), 6.5))`).join(' * ');
export const NORTH = makeLight('gn', { centre: [190, 4, -35], half: 82, size: 2048, nightSky: 0.07, doors: roomDoors(ND, 0.27, 5.2), torches: 5.25, field: F_NORTH, sky: NROOMS, fires: MOUTHS });
export const FORT = makeLight('gf', { centre: [275, 1, 262], half: 100, size: 2048, nightSky: 0.07, doors: roomDoors(DF, 0.3, -2.3), torches: -2.27, field: F_FORT, sky: 'if (p.x > 74.4 && p.x < 85.3 && p.z > 121.0 && p.z < 156.0 && p.y < 1.9 && p.y > -3.4) return 0.62;' });
export const WEST = makeLight('gw', { centre: [58, 4, 108], half: 108, size: 2048, sky: '' });   // the Apadana's footings, the courts before it, the griffin capital
// the great hall on the plain as built (south-great-hall.js): the hall by its three stone doorways, the porticoes by their open fronts, the rooms dim
const GH = [-72.8, 451.8], IG = (a, b, c, d, k) => `if (p.x > ${f(GH[0] + a - HC.cx)} && p.x < ${f(GH[0] + b - HC.cx)} && p.z > ${f(GH[1] + c - HC.cz)} && p.z < ${f(GH[1] + d - HC.cz)}) return ${k};`, DS = L([[-72.3, 442.6, 0, 1], [-72.6, 461.0, 0, -1], [-81.6, 451.8, 1, 0]]);
export const SOUTH = makeLight('gs', { centre: [40, -8, 540], half: 172, size: 2048, doors: roomDoors(DS, 0.2, -12.1 - HCY, { gain: 26, reach: 1500, high: 3.2, moon: 0.8 }), fires: '0.0', field: { box: [-102, -44, -13.1, 3.1, 423, 481], floor: -12.1, roof: 0, h: 0.6 }, sky: `if (p.y > ${f(-12.6 - HCY)} && p.y < ${f(1.2 - HCY)} && p.x < ${f(-49 - HC.cx)} && p.z < ${f(482 - HC.cz)}) { ${IG(-9.3, 9.3, -9.3, 9.3, '0.62')} ${IG(-9.3, 9.3, -25, -12, 'mix(1.08, 0.8, smoothstep(0.0, 9.0, p.z - ' + f(GH[1] - 23 - HC.cz) + '))')} ${IG(-9.3, 9.3, 12, 25, 'mix(0.8, 1.08, smoothstep(0.0, 9.0, p.z - ' + f(GH[1] + 13 - HC.cz) + '))')} ${IG(-25, -12, -9.3, 9.3, 'mix(1.08, 0.8, smoothstep(0.0, 9.0, p.x - ' + f(GH[0] - 23 - HC.cx) + '))')} ${IG(-17.5, 17.5, -21, 21, '0.6')} }` });   // the houses of the southern plain
// today these two stand open to the sky: footings and bases take no room's dimness and no fires (makeLight counts what lies inside the plans' rooms as indoors)
for (const L of [NORTH, SOUTH]) { const { ground, stone } = L, open = (m) => { delete m.defines.TA_ROOF; return m; }; L.ground = (k, o) => (k === 'mud' ? open(ground(k, o)) : ground(k, o)); L.stone = (o = {}) => (o.fresh ? stone(o) : open(stone(o))); }
export const meta = {
  id: 'persepolis-site/edge-light', name: { fa: 'نور بخش‌های شرقی و شمالی صفه', en: 'The light of the terrace\'s eastern and northern parts' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export function build(ctx = {}) { return EAST.ground(ctx.era === 'complete' ? 'plaster' : 'mud', ctx.era === 'complete' ? { foot: 0, top: 5 } : {}); }
