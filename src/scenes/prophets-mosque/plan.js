// The site plan of the Prophet's Mosque in scene metres: x east, z south, y up, 0 at the courtyard paving. The origin is
// the map pin (24.4672 N, 39.6111 E), just south of the Ottoman mosque's south (qibla) wall. Positions come from the
// OpenStreetMap footprints (Overpass, ODbL; places/prophets-mosque/NOTES.md); heights and the facade's divisions were
// measured from the reference photos taken in the southern courtyard (day02, day09, day10, night06; see NOTES.md).
export const meta = {
  id: 'prophets-mosque/plan', name: { fa: 'نقشهٔ مسجد', en: 'Site plan' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 420, d: 600, h: 104 }, sources: ['places/prophets-mosque/NOTES.md#plan'], budget: { tris: 200 },
};

// The Ottoman mosque (1849-1861) that projects south of the Saudi enlargement: its south front is the facade of the
// classic photo, 94.9 m long, with the Green Dome and the White Dome behind it.
// How far the whole old mosque stands from where OpenStreetMap's domes and minarets had put it: measured on the satellite picture, on air04 and with
// day04's camera solved, NOTES.md#old-block. The measured plan (PX, COLUMNS), both domes, both minarets and the state about 1910 move together.
export const MOVE = [-2.9, -1.4];
// The south front: 21 arches of 3.764 m between plain ends of 3.65 and 3.9 m; `w`: the outer face of the strip of rooms along the west wall, north of zW
export const OTT = { x0: -39.5, x1: 47.1, zS: -14.8, zN: -74.4, w: -47.2, zW: -27 };
export const BAY = 3.764, ENDS = [3.65, 3.9], ARCHES = 21;
export const ARC = { h: 6.9, top: 7.45, depth: 7.8 };   // the portico: cornice 6.9 m, crenellation top 7.45 m, 7.8 m deep (satellite, air03, air04)
// the east wall is not square to the front: it runs in by 0.094 m a metre northward (satellite 0.135, air04 0.21, the measured plan 0.04-0.08)
export const EAST = (z) => 47.8 + 0.094 * Math.min(0, z + 22.6);
export const lean = (x, z) => x + Math.min(0, z + 22.6) * 0.094 * Math.min(1, Math.max(0, (x - 39) / 5));   // the same slant, fading out over 5 m into the hall
export const leaning = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, lean(p.getX(i), p.getZ(i))); return g; };
export const UPPER = { z: OTT.zS - ARC.depth, h: 13.1, x0: -40.4, x1: 47.8 };   // the upper wall stands behind the portico, 13.1 m to the parapet

// The two domes (OSM): the Green Dome over the chamber, the White (silver) Dome west of it
export const GREEN = { x: 35.1 + MOVE[0], z: -40.5 + MOVE[1], r0: 8.35, base: 13.1, drumTop: 18.55, r: 5.95, top: 31.0, finial: 34.3 };
export const WHITE = { x: 13.0 + MOVE[0], z: -29.5 + MOVE[1], r0: 6.2, base: 13.1, drumTop: 17.3, r: 4.95, top: 23.0 };

// The ten minarets. OSM's centres stand 3-6 m too far east (traced from a leaning picture): their feet by the lean of their own balconies in the
// satellite picture and by air04 (NOTES.md#old-block; the four in the north by air04 alone, +/-3 m). The two old ones on the south wall (the main minaret by the Green Dome and the one by
// Bab as-Salam), two of the first Saudi enlargement to the north (70 m) and six of the second (104 m).
export const MINARETS = [
  { kind: 'raisiyya', x: 45.5 + MOVE[0], z: -25.0 + MOVE[1], h: 54.6 },
  { kind: 'salam', x: -34.5 + MOVE[0], z: -23.5 + MOVE[1], h: 53 },
  { kind: 'saudi', x: -44.7, z: -189.8, h: 70 },
  { kind: 'saudi', x: 44.3, z: -189.8, h: 70 },
  { kind: 'saudi', x: -193.4, z: -89.2, h: 104 },
  { kind: 'saudi', x: 193.6, z: -87.0, h: 104 },
  { kind: 'saudi', x: -192.3, z: -280.0, h: 104 },
  { kind: 'saudi', x: 194.0, z: -281.0, h: 104 },
  { kind: 'saudi', x: 32.6, z: -291.0, h: 104 },
  { kind: 'saudi', x: -31.0, z: -292.0, h: 104 },
];

// The Saudi enlargement (OSM outline, 1985-1994 and 1951-1955), its south fronts set back to z -61..-73 either side of
// the Ottoman projection. Kept as the outline polygon; the Ottoman part is drawn by facade.js.
// OpenStreetMap's mapper drew the west side at the wall's foot but the east side and the southern fronts along the roof's edge, in a picture
// that leans east like ours: the east side stands about 9 m further west here (straight, wall x 202, gate houses 205): satellite picture
// of 26 Sept 2025 (lean 0.60 a metre) 203 and 206, the drone photo air04 199 and 202 in the frame of the domes; +/-1.5 m. NOTES.md#saudi-walls.
// The blocks along the west, north and south sides are the gate houses, and between them the wall steps back (by 11 m either side of the
// middle block, west and east): read from the roof's edges in the same picture (+/-1 m, lean taken out); OpenStreetMap has the west side flat.
export const SAUDI = [
  [160.5, -305.6], [147.0, -305.6], [147.0, -303.2], [109.5, -303.2], [109.5, -305.6], [96.0, -305.6], [96.0, -294.8], [34.7, -294.6], [34.7, -305.6], [21.2, -305.6],
  [21.2, -303.0], [-15.5, -303.0], [-15.5, -305.6], [-29.0, -305.6], [-29.0, -294.4], [-88.7, -294.2], [-88.7, -305.6], [-102.2, -305.6], [-102.2, -303.2], [-139.3, -303.2],
  [-139.3, -305.6], [-152.8, -305.6], [-152.8, -293.8], [-187.0, -293.8], [-187.0, -285.0], [-200.2, -285.0], [-200.2, -271.0], [-197.2, -271.0], [-197.2, -234.8],
  [-200.5, -234.8], [-200.5, -216.8], [-189.4, -216.8], [-189.4, -200.5], [-200.9, -200.5], [-200.9, -173.5], [-189.4, -173.5], [-189.4, -155.0], [-200.9, -155.0],
  [-200.9, -140.6], [-197.4, -140.6], [-197.4, -101.0], [-201.0, -101.0], [-201.0, -87.0], [-189.4, -87.0], [-189.4, -73.0], [-136.5, -73.0], [-136.5, -68.0],
  [-131.3, -68.0], [-131.3, -63.6], [-111.0, -63.6], [-111.0, -68.0], [-107.0, -68.0], [-107.0, -73.0],
  [-47.2, -73.0], [43.2, -73.0], [43.2, -72.0], [112.0, -72.0], [112.0, -66.8], [117.0, -66.8], [117.0, -62.4], [138.0, -62.4], [138.0, -66.8], [143.0, -66.8],
  [143.0, -72.0], [195.0, -72.0], [195.0, -86.0], [205.0, -86.0], [205.0, -100.4], [202.0, -100.4], [202.0, -139.3], [205.0, -139.3], [205.0, -151.8], [192.9, -151.8],
  [192.9, -171.7], [205.0, -171.7], [205.0, -197.9], [192.9, -197.9], [192.9, -215.3], [205.0, -215.3], [205.0, -232.5], [202.0, -232.5], [202.0, -269.0], [205.0, -269.0],
  [205.0, -283.0], [189.5, -283.0], [189.5, -294.8], [160.5, -294.8],
];
export const SAUDI_H = 13.6;

// The classic view: standing in the southern courtyard ~97 m from the qibla wall, eye height 1.6 m, looking north a little up, the White Dome,
// the Green Dome and the main minaret on the right half, the Bab as-Salam minaret on the left. x 19 is where day02 was taken from (solved
// again from the lamps: about (20, 110) with a longer lens): so the lamps stand between the domes and under the minaret as in that photo.
export const CAM = { pos: [19, 1.6, 82], look: [14, 17.5, -30], fov: 46 };
export const HEADING = 0;

// The courtyard: white marble, the paving of the whole precinct (x, z bounds), and where things stand on it
export const YARD = { x0: -340, x1: 360, z0: -420, z1: 230 };
// Lamp columns of the south court: their feet in the satellite picture (+/-1 m), on the umbrellas' own 23.5 m rows; day02 has the same rows.
// In the other courts none is seen where the ground is open: there the umbrellas carry the lanterns.
export const LAMPS = [...[-283, -161, -87, -35, -11.5, 12, 36, 64.5, 88.5, 138, 214].map((x) => [x, 16.5]), ...[63.5, 87].flatMap((z) => [-283, -87, -11.5, 12, 88.5, 214].map((x) => [x, z])), [214, 40], [214, 110]];
// The umbrellas, 250 as published: 244 open in the satellite picture of 26 Sept 2025 and six folded (FOLDED). Each hub found by matching one pattern over
// the picture, then moved back by its lean (0.49 m east, 0.065 m north a metre of height; the hub at 12.9 m; LEAN corrects it to 0.60), good to
// about 1.5 m. [court, x of the columns, z of the rows]; hubs 23.5 m apart, so the 25.5 m membranes overlap: two heights by turns.
// The west court's columns are drawn together by up to 2.5 m, clear of the wall.
export const FIELDS = [
  ['n', [-304.4, -281.4, -257.6, -234.6, -211.1], [-401.9, -378.5, -351.3, -327.9]],
  ['n', [-183.0, -159.6], [-401.4, -378.3, -350.8, -327.4]],
  ['n', [-132.6, -109.0], [-400.9, -378.0, -350.8, -326.8]],
  ['n', [-82.4, -58.4, -35.3], [-400.9, -378.0, -350.2, -326.8]],
  ['n', [-8.1, 14.7], [-377.3, -350.0, -326.4]],
  ['n', [42.5, 66.6, 90.1], [-400.3, -377.5, -349.7, -326.3]],
  ['n', [117.3, 140.7], [-400.3, -377.2, -349.7, -326.3]],
  ['n', [168.1, 192.1], [-400.1, -376.9, -349.7, -325.7]],
  ['n', [221.5, 246.0, 269.7, 294.1, 318.3], [-399.8, -376.9, -349.7, -325.7]],
  ['w', [-305.1, -283.1, -260.1, -238.1, -215.1], [-289.7]],
  ['w', [-305.6, -283.1, -260.1, -237.7, -215.1], [-262.9, -239.5]],
  ['w', [-306.1, -282.6, -260.1, -237.0, -215.1], [-211.9, -187.2, -163.1]],
  ['w', [-305.6, -283.0, -260.3, -237.7, -215.1], [-135.1, -111.7]],
  ['w', [-305.6, -283.3, -260.1, -237.8, -215.1], [-85.1]],
  ['e', [220.4, 245.4, 268.7, 293.1, 317.5], [-288.2]],
  ['e', [219.9, 244.3, 268.7, 292.8, 317.0], [-260.9, -237.5]],
  ['e', [219.4, 243.2, 268.2, 292.0, 315.9], [-209.8, -185.1, -161.0]],
  ['belt', [220.2], [-83.0]],
  ['belt', [-305.3, -282.5, -259.1, -235.9, -212.5], [-48.4, -25.0]],
  ['belt', [-183.0, -159.6, -136.4], [-47.9, -24.4]],
  ['belt', [-107.8, -84.5, -61.3], [-47.9, -23.9]],
  ['belt', [66.1, 89.4, 112.9], [-46.9, -23.4]],
  ['belt', [142.0, 166.2, 189.5], [-46.9, -23.4]],
  ['belt', [218.9], [-46.9, -22.9]],
  ['s', [-305.3], [15.9, 39.3, 62.8, 86.3, 109.7]],
  ['s', [-212.3], [15.9, 39.9, 62.8, 86.8, 110.3]],
  ['s', [-135.8], [16.4, 39.9, 63.3, 87.3, 110.8]],
  ['s', [-61.3], [17.0, 40.4, 63.9, 87.3, 110.8]],
  ['s', [113.7], [17.9, 40.8, 64.8, 87.7, 111.7]],
  ['s', [189.2], [17.9, 41.3, 64.8, 88.3, 111.7]],
];
const LEAN = -1.4;   // (0.49 - 0.60) x 12.9 m: with it the columns fall on the lamp columns' own lines (64.5, 88.5, -161), measured on the ground
export const UMBRELLAS = FIELDS.flatMap(([court, xs, zs]) => xs.flatMap((x, i) => zs.map((z, j) => Object.assign([x + LEAN, z, 0.965, (i + j) % 2 ? 1.0625 : 1], { court }))));   // [x, z, scale across, scale up]: rims at 14.4 and 15.3 m
// six that stand folded in the open strips of the south court in that picture, by their long shadows; whether they are ever opened is not known
export const FOLDED = [-185, -110].flatMap((x) => [16.5, 63.5, 87].map((z) => [x, z, 0.965, 1]));

// The courts' edge: the metal fence and its numbered gates (OpenStreetMap way 623592432 and its gate points; two or three numbers at one
// point are openings side by side). x, z along the fence, clockwise from the south-west corner; [numbers, x, z].
export const FENCE = [[-330.7, 124], [-330.2, 37.7], [-329.4, -73.6], [-329, -224], [-328.5, -335.4], [-328.1, -418.6], [-192.1, -417.7], [-18.2, -418.2], [-18.5, -391.6], [34, -391.6], [33.9, -418.8], [328.1, -419], [328, -265.4], [327.9, -119.3], [311.8, -110.3], [240.1, -110.2],
  [221.7, -81.4], [211.2, -66.3], [196.4, -66.7], [197, -6.4], [196.7, 36.5], [197.7, 127.7], [79.1, 126.6], [-46.5, 125.8], [-173.7, 124.6]];
export const COURT_GATES = [[[301], -46.5, 125.8], [[302], -56.7, 125.7], [[303], -66.5, 125.7], [[304], -133.2, 125.3], [[305], -173.7, 124.1], [[307], -212, 124.8], [[308], -262.4, 124.5], [[309], -307.4, 124.2], [[310, 311], -330.5, 84.7], [[312, 313], -330.2, 37.7], [[314, 315, 316], -329.8, -20.8],
  [[317], -329.4, -73.6], [[318], -329.2, -110.5], [[319], -329.1, -141.8], [[320], -329.2, -189.7], [[321], -329, -224], [[322], -328.8, -257.8], [[323], -328.5, -301.5], [[324], -328.5, -335.4], [[325], -328.1, -362.2], [[326, 327], -327.8, -405.6], [[328], -278.4, -417.5], [[329], -192.1, -417.7], [[330], -127.2, -417.9],
  [[331], -73.4, -418.1], [[332], -14.4, -391.6], [[333], -4.4, -391.6], [[334], 6.6, -391.6], [[335], 17.6, -391.6], [[336], 28.4, -391.3], [[337], 68.1, -418.7], [[338], 133.5, -418.8], [[339], 202.2, -418.8], [[340, 341], 252.9, -418.9], [[342, 343], 289.1, -418.9], [[344, 345], 328, -386.2], [[346, 347], 328, -265.4],
  [[348, 349], 327.9, -169], [[350, 351], 327.9, -133.3], [[352, 353, 354], 280, -110.6], [[355, 356], 231.7, -97.1], [[357, 358], 218.5, -76.8], [[359, 360], 197, -6.4], [[361, 362], 196.7, 36.5], [[363, 364], 197.2, 83.9], [[365], 156.9, 127.3], [[366], 106.6, 127.1], [[367], 79.1, 126.6], [[368], 28.5, 126.3], [[369], -3.4, 126.1]];

// alone: the outlines on the ground (the Saudi enlargement, the Ottoman mosque, the domes and minarets) as thin slabs
import { Shape, ExtrudeGeometry, Mesh, MeshStandardMaterial, Group, CylinderGeometry } from 'three';
export function build() {
  const g = new Group(), slab = (pts, h, c) => { const s = new Shape(pts.map(([x, z]) => ({ x, y: -z }))); const e = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); g.add(new Mesh(e, new MeshStandardMaterial({ color: c }))); };
  slab(SAUDI, 0.3, 0xd9cfbd); slab([[OTT.x0, OTT.zS], [OTT.x1, OTT.zS], [EAST(OTT.zN), OTT.zN], [OTT.x0, OTT.zN]], 0.6, 0xc9a782);
  for (const d of [GREEN, WHITE]) { const m = new Mesh(new CylinderGeometry(d.r0, d.r0, 1, 24), new MeshStandardMaterial({ color: d === GREEN ? 0x2f6a3a : 0xdddddd })); m.position.set(d.x, 0.8, d.z); g.add(m); }
  for (const mm of MINARETS) { const m = new Mesh(new CylinderGeometry(2.5, 2.5, 2, 8), new MeshStandardMaterial({ color: 0x886644 })); m.position.set(mm.x, 1, mm.z); g.add(m); }
  return g;
}

// The old hall inside, from the measured plan (p2-pln01, 11.44 px to the metre; its two minarets and the dome fall on the
// OSM ones within a metre): px -> x east, z south
export const PX = (px, py) => [45.5 + MOVE[0] - (px - 175) / 11.44, -25 + MOVE[1] - (py - 163) / 11.44];
const ROWS = [303, 342, 377, 415, 462, 508, 550, 600, 655, 703], COLS = [437, 487, 541, 587, 636, 686, 737, 786, 836, 889, 941, 996, 1048];
const DRIFT = [0, 0, 0, 0, 0, 0, 0, 0, 0, -0.6, -1.0, -1.4, -1.3];
// the columns: ten rows by thirteen, the four western lines leaning with the old west wall; the row on the old qibla
// line (z -33); the row of the qibla aisle; the first line by the chamber
export const COLUMNS = (() => {
  const L = [];
  ROWS.forEach((y, r) => COLS.forEach((x, c) => L.push({ p: PX(x + DRIFT[c] * r, y), r, c })));
  for (const x of [437, 487, 587, 636, 686, 787, 837, 893, 949, 1050]) L.push({ p: PX(x, 254), r: -1, c: COLS.findIndex((q) => Math.abs(q - x) < 9) });
  for (const x of [224, 269, 325, 380, 437, 487, 593, 636, 686, 738, 787, 837, 894, 950, 1005]) L.push({ p: PX(x, 197), r: -2, c: COLS.findIndex((q) => Math.abs(q - x) < 11) });
  for (const y of [600, 703]) L.push({ p: PX(391, y), r: y === 600 ? 7 : 9, c: -1 });
  return L;
})();
export const HALL = { x0: -36.4 + MOVE[0], x1: 48.6 + MOVE[0], z0: -22.4 + MOVE[1], z1: -73.0 + MOVE[1] };
// the gates in the old hall's side walls (the plan; p2-sal01, p2-sal02): Bab as-Salam and Bab ar-Rahma west, Bab al-Baqi,
// Bab Jibril and Bab an-Nisa east; their places today: OpenStreetMap's points and the visitors' map (plan04), 1-5 m apart
export const GATES = [
  { id: 'salam', side: 'w', z: -32.9, w: 3.0, h: 6.4, name: { fa: 'باب‌السلام', en: 'Bab as-Salam' } },
  { id: 'abubakr', side: 'w', z: -49.0, w: 2.8, h: 5.4, name: { fa: 'باب ابوبکر صدیق', en: 'Bab Abu Bakr as-Siddiq' } },
  { id: 'rahma', side: 'w', z: -61.8, w: 3.0, h: 5.8, name: { fa: 'باب‌الرحمه', en: 'Bab ar-Rahma' } },
  { id: 'baqi', side: 'e', z: -30.2, w: 3.0, h: 5.4, name: { fa: 'باب‌البقیع', en: 'Bab al-Baqi' } },
  { id: 'jibril', side: 'e', z: -58.4, w: 3.0, h: 5.4, name: { fa: 'باب جبرئیل', en: 'Bab Jibril' } },
  { id: 'nisa', side: 'e', z: -68.9, w: 2.6, h: 5.2, name: { fa: 'باب‌النساء', en: 'Bab an-Nisa' } },
];
