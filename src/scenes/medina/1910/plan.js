// The numbers of Al-Baqi about 1910, in the world's metres (x east, z south): evidence and grades in ../PLAN-1910.md and
// ../../baqi/PLAN.md section 3. Bearings are compass degrees. Levels: nearly flat, read from old-commons-before (the feet of the tombs of the wives, Halimah and Uthman lie within a metre of one level).
import { Mesh, PlaneGeometry, MeshLambertMaterial } from 'three';
import { MOVE } from '../../prophets-mosque/plan.js';
export const meta = {
  id: 'baqi/old-plan', name: { fa: 'نقشهٔ بقیع در حدود ۱۹۱۰', en: 'Plan about 1910' }, kind: 'terrain', place: 'baqi', made: 'code', size: { w: 314, d: 176, h: 0.1 },
  sources: ['src/scenes/medina/PLAN-1910.md'], budget: { tris: 2 },
};
export const rad = (d) => d * Math.PI / 180;
// The Imams' tomb: `door` is the bearing its main door faces, found from two photographs together (NOTES.md, about 1910)
export const IMAMS = { x: 290, z: 27, flats: 17.5, door: 317, floor: 0.35 };
export const UTHMAN = { x: 546, z: -39, w: 11.4, door: 270 };
// [id, x, z, width, depth, bearing of the door, body height, shoulder top, dome radius, crown, windows a side, status]
export const TOMBS = [   // heights from old-commons-before (its horizon and the tombs' depths, NOTES.md); Isma'il's is left out: its place is not known, and where it was guessed old-commons-khalili shows open ground
  ['daughters', 274.4, -1.9, 5, 5, 330, 3.4, 5.1, 1.95, 7.2, 3, 'doc'], ['wives', 284, -12.6, 7, 7, 200, 3.7, 5.6, 2.5, 8.1, 3, 'doc'],
  ['aqil', 285, -19.4, 7, 6.4, 20, 3.6, 5.2, 2.3, 7.4, 2, 'doc'], ['malik', 299, -33.4, 5, 5, 180, 2.8, 4.2, 1.85, 6.1, 2, 'doc; place inferred'],
  ['nafi', 306.6, -33.8, 4.2, 4.2, 180, 2.6, 3.9, 1.55, 5.5, 1, 'text; form and place inferred'], ['ibrahim', 322, -33.4, 6, 6, 180, 3.7, 5.8, 2.35, 8.4, 3, 'doc; place inferred'],
  ['halimah', 539, -90, 5, 5, 200, 3.3, 5, 1.9, 7.2, 1, 'doc'], ['fatima', 541, -108, 5, 5, 180, 3.1, 4.7, 1.8, 6.9, 1, 'doc; distance unknown'],
  ['sorrow', 310, 48, 6.6, 6.6, 330, 4.1, 6.4, 2.5, 9.4, 1, 'doc; place a guess'], ['aunts', 233, -34, 5, 5, 120, 3.1, 4.7, 1.85, 6.7, 1, 'text; form and place inferred'],
];
// the flat-roofed hall with pointed merlons beside the west gate (old-madain-377, its camera solved; what it was for is not known)
export const HALL = { x: 237, z: -16.4, w: 16, d: 9.6, h: 4.3 };
// the wall: north side by the old panorama, west by the place of the close photograph, south and east lines unknown (guess)
export const WALL = [[243, -36], [296, -38.6], [318, -39.4], [331, -38.4], [372, -50], [420, -64.5], [480, -83], [532, -98], [548, -92], [557, -62], [558, -20], [553, 30], [540, 70], [470, 77], [400, 79], [320, 77], [243, 74]];
export const GATES = [{ x: 243, z: -8, w: 2.6 }, { x: 396, z: -57.3, w: 1.8 }, { x: 556, z: 0, w: 1.8 }, { x: 360, z: 78, w: 1.8 }];   // four by the texts; only the western is placed by evidence
// trodden ways: [half width, points]
export const WAYS = [[1.9, [[243, -8], [254.5, -4.4], [265.5, 2.8], [275, 11.5], [283.5, 19.4]]], [1.5, [[277, 13.5], [277, 30], [284, 42], [303, 43]]], [1.3, [[261, 0], [267, -8], [277, -9], [280, -24], [292, -29], [322, -28.5]]],
  [1.7, [[303, 14], [320, 4], [346, 19], [372, 8], [430, 2], [490, -14], [537, -38]]], [1.2, [[322, -28.5], [345, -24], [396, -50], [396, -57]]], [1.1, [[430, 2], [500, -50], [537, -84]]], [3.2, [[236, -140], [236, -36], [236, 0], [234, 60], [230, 150]]], [2.8, [[236, -44], [320, -46], [420, -72], [540, -106], [760, -170]]]];
// The town's wall: near the cemetery by the panorama's place and an old sketch (+/-20 m), the rest a guess that closes the circuit at
// the 2304 m a visitor of 1901-08 gives; 11 m high; the Friday Gate on the way out to the cemetery (+/-25 m).
export const TOWN = [[215, -20], [219, 55], [203, 118], [120, 166], [22, 178], [-90, 180], [-215, 168], [-330, 112], [-396, 10], [-410, -130], [-372, -262], [-262, -338], [-110, -346], [30, -300], [122, -226], [186, -146], [211, -76]];
export const TOWN_GATE = { x: 214.6, z: -27, w: 3.4, bearing: 86 };
// the Ottoman mosque's outer walls, its court and its five minarets (plan p2-pln01, B)
// as the plan draws it (MOSQUE_PLAN), and where it stands (moved with today's old mosque: MOVE in prophets-mosque/plan.js)
export const MOSQUE_PLAN = { out: [[50.6, -22.1], [48.4, -73], [42.2, -73], [36.7, -142.7], [34.1, -161], [-31.2, -161], [-32.2, -142.7], [-34.6, -85.6], [-36.7, -73], [-37.2, -22.1]], court: [[24.2, -73.9], [22.7, -132.7], [-12.2, -132.7], [-13.7, -73.9]], roof: 11, north: -146.2,
  minarets: { raisiyya: [45.5, -25], salam: [-34.5, -23.5], rahma: [-43.6, -66.2], sulaymaniyya: [33.1, -145.1], majidiyya: [-29.1, -144.9] } };
const put = ([x, z]) => [x + MOVE[0], z + MOVE[1]];
export const MOSQUE = { ...MOSQUE_PLAN, out: MOSQUE_PLAN.out.map(put), court: MOSQUE_PLAN.court.map(put), north: MOSQUE_PLAN.north + MOVE[1], minarets: Object.fromEntries(Object.entries(MOSQUE_PLAN.minarets).map(([k, p]) => [k, put(p)])) };
const seg = (x, z, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t); };
export const lineDist = (x, z, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) m = Math.min(m, seg(x, z, l[i - 1], l[i])); return m; };
export const wayDist = (x, z) => { let m = 1e9; for (const [w, l] of WAYS) m = Math.min(m, lineDist(x, z, l) - w); return m; };   // metres to the nearest trodden edge
export const within = (WALL, x, z) => { let c = false; for (let i = 0, j = WALL.length - 1; i < WALL.length; j = i++) { const [a, b] = WALL[i], [p, q] = WALL[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
export const inside = (x, z) => within(WALL, x, z);
// metres to the nearest building (negative within)
export const tombDist = (x, z) => { let m = Math.hypot(x - IMAMS.x, z - IMAMS.z) - 10.4; m = Math.min(m, Math.max(Math.abs(x - UTHMAN.x), Math.abs(z - UTHMAN.z)) - 6.6); for (const [, a, b, w, d, f] of TOMBS) { const c = Math.cos(rad(f)), s = Math.sin(rad(f)), u = x - a, v = z - b; m = Math.min(m, Math.max(Math.abs(u * c + v * s) - w / 2, Math.abs(u * s - v * c) - d / 2)); } m = Math.min(m, Math.max(Math.abs(x - HALL.x) - HALL.w / 2, Math.abs(z - HALL.z) - HALL.d / 2)); return m; };
const LV = [[245, 0], [282, 0.2], [300, 0.45], [330, 0.6], [550, 0.3], [900, 0.4]], sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export function height(x, z) {
  let y = x <= 245 ? 0 : 0.4; for (let i = 1; i < LV.length; i++) if (x > LV[i - 1][0] && x <= LV[i][0]) y = LV[i - 1][1] + (LV[i][1] - LV[i - 1][1]) * sm((x - LV[i - 1][0]) / (LV[i][0] - LV[i - 1][0]));
  const k = sm((x - 250) / 40) * sm(wayDist(x, z) / 5 + 0.25);
  y += k * (0.24 * (Math.sin(x * 0.071 + z * 0.043) + Math.sin(z * 0.093 - x * 0.031)) + 0.16 * (Math.sin(x * 0.31 + Math.sin(z * 0.23)) * Math.sin(z * 0.27 + 1.3) + 0.6 * Math.sin(x * 0.63 - z * 0.41)));
  if (x < 270 && x > 246) y += 0.75 * sm((wayDist(x, z) - 0.3) / 2.2) * sm((x - 246) / 5) * sm((270 - x) / 6) * sm((9 - Math.abs(z + 5)) / 4);   // the bank left of the way in (old-commons-khalili)
  const r = Math.hypot(x - IMAMS.x, z - IMAMS.z); y = IMAMS.floor + (y - IMAMS.floor) * sm((r - 11) / 8);
  const far = Math.hypot(x - 380, z); return y + (-0.7 - y) * sm((far - 420) / 700);
}
export function build() { const m = new Mesh(new PlaneGeometry(314, 176).rotateX(-Math.PI / 2), new MeshLambertMaterial({ color: 0x8d7257 })); return m; }
// the dark ploughed field north of the wall, before the palm gardens (old-commons-before)
export const FIELD = [[243, -52], [330, -51], [352, -58], [350, -84], [300, -92], [246, -90]];
// the suburbs outside the wall, west and south, by a sketch of 1815 larger than the town itself: outlines a GUESS; the southern one touches the cemetery
export const SUBURBS = [[[-455, -240], [-450, 40], [-385, 160], [-420, 330], [-760, 330], [-830, 60], [-760, -270]], [[-330, 205], [-90, 232], [40, 228], [178, 182], [246, 128], [250, 97], [376, 97], [392, 150], [300, 232], [140, 300], [-60, 335], [-330, 330]]];
