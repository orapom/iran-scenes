// The light of the parts round the palaces, east and north (the garrison, the hall of thirty-two columns, the fortifications): the shared stone, mud and plaster of the Hall of a Hundred Columns under
// their own sun shadow, lamps and the sky under their own roofs (hundred-stone.js, makeLight). Five pictures of the sun's depth: EAST (the garrison and the rooms north of it), NORTH (the north
// fortification), FORT (the eastern fortification behind the Treasury), WEST (the Apadana's
// footings and the courts), SOUTH (the houses on the southern plain).
import { HC } from './hundred-plan.js';
import { makeLight } from './hundred-stone.js';
import { roomDoors } from './door-light.js';

const f = (x) => Number(x).toFixed(2), IN = (a, b, c, d, h, k) => `if (p.x > ${f(a - HC.cx)} && p.x < ${f(b - HC.cx)} && p.z > ${f(c - HC.cz)} && p.z < ${f(d - HC.cz)} && p.y < ${f(h)} && p.y > -0.2) return ${k};`;
// under the roofs as built (terrace metres): the open front of the portico lighter than the halls, the rooms dimmer; the eye used to the room, not absolute light
// the outer doorways, through which the day comes in: [x, z, the way in] terrace metres
const L = (q) => q.map(([x, z, a, b]) => [x - HC.cx, z - HC.cz, a, b]), DE = L([[235.3, 115.0, 1, 0], [235.4, 153.4, 1, 0], [235.4, 178.2, 1, 0], [229.6, 101.0, 1, 0], [236.2, 100.8, 1, 0], [231.0, 72.7, 1, 0], [221.5, 18.5, 1, 0], [230.8, 19.0, -1, 0], [231.0, 28.6, -1, 0], [231.0, 39.7, -1, 0], [226.9, 53.0, 0, -1]]), DF = L([[260.0, 281.6, 1, 0], [260.0, 303.6, 1, 0], [260.0, 324.6, 1, 0]]);
export const EAST = makeLight('ge', { centre: [236, 2, 102], half: 116, size: 2048, nightSky: 0.07, doors: roomDoors(DE, 0.27), torches: 0.1, sky: `
      ${IN(230.95, 251.7, 55.0, 89.7, 6.45, '0.62 + 0.3 * smoothstep(16.0, 0.0, abs(p.x - 45.5)) * (0.7 + 0.3 * smoothstep(0.0, 1.6, p.y))')}
      ${IN(219.4, 228.95, 55.4, 90.0, 5.2, 'mix(1.02, 0.86, smoothstep(34.0, 43.0, p.x))')}
      ${IN(221.4, 232.8, 8.0, 53.1, 4.85, '0.62')} ${IN(234.6, 252.3, 14.0, 35.0, 3.6, '0.62')}
      ${IN(251.6, 256.1, 55.0, 89.5, 4.85, '0.6')} ${IN(235.0, 256.4, 99.1, 196.5, 4.6, '0.66')} ${IN(229.5, 251.0, 99.1, 102.8, 4.6, '0.6')} ${IN(229.7, 256.4, 193.8, 196.5, 4.6, '0.6')}` });
export const NORTH = makeLight('gn', { centre: [190, 4, -35], half: 82, size: 2048, nightSky: 0.07, doors: roomDoors(L([[244.36, -23.34, 0.152, -0.988], [239.61, -24.06, 0.152, -0.988], [136.01, -30.64, 0.152, -0.988], [218.94, -25.82, -0.152, 0.988]]), 0.27, 5.2), torches: 5.25, sky: 'float v9 = (p.x + 42.7) * -0.1515 + (p.z + 203.1) * 0.9885; if (p.y > 3.0 && p.y < 11.4 && p.x > 34.0 && p.z < -164.0 && v9 > -12.9) return 0.6; if (p.y > 3.0 && p.y < 9.35 && p.x < 38.0 && p.z < -170.0 && v9 > 0.5) return 0.66;'   /* v9: how far inside the fort's outer face */ });
export const FORT = makeLight('gf', { centre: [275, 1, 262], half: 100, size: 2048, nightSky: 0.07, doors: roomDoors(DF, 0.3, -2.3), torches: -2.27, sky: 'if (p.x > 74.4 && p.x < 85.3 && p.z > 121.0 && p.z < 156.0 && p.y < 1.9 && p.y > -3.4) return 0.62;' });
export const WEST = makeLight('gw', { centre: [58, 4, 108], half: 108, size: 2048, sky: '' });   // the Apadana's footings, the courts before it, the griffin capital
export const SOUTH = makeLight('gs', { centre: [40, -8, 540], half: 172, size: 2048, sky: '' });   // the houses of the southern plain
export const meta = {
  id: 'persepolis-site/edge-light', name: { fa: 'نور بخش‌های شرقی و شمالی صفه', en: 'The light of the terrace\'s eastern and northern parts' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'],
};
export function build(ctx = {}) { return EAST.ground(ctx.era === 'complete' ? 'plaster' : 'mud', ctx.era === 'complete' ? { foot: 0, top: 5 } : {}); }
