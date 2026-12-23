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
export const OTT = { x0: -44.3, x1: 50.6, zS: -14.7, zN: -73.0, zNE: -66.1 };
export const BAY = (OTT.x1 - OTT.x0) / 25;   // 3.80 m: 25 arches along the south portico (day02: 113 px a bay at 29.7 px/m)
export const ARC = { h: 6.9, top: 7.45, depth: 5.2 };   // the portico: cornice 6.9 m, crenellation top 7.45 m, 5.2 m deep
export const UPPER = { z: OTT.zS - ARC.depth, h: 13.1 };   // the upper wall stands behind the portico, 13.1 m to the parapet

// The two domes (OSM): the Green Dome over the chamber, the White (silver) Dome west of it
export const GREEN = { x: 35.1, z: -40.5, r0: 8.35, base: 13.1, drumTop: 18.55, r: 5.95, top: 31.0, finial: 34.3 };
export const WHITE = { x: 13.0, z: -29.5, r0: 6.2, base: 13.1, drumTop: 17.3, r: 4.95, top: 23.0 };

// The ten minarets (OSM centres). The two old ones on the south wall (the main minaret by the Green Dome and the one by
// Bab as-Salam), two of the first Saudi enlargement to the north (70 m) and six of the second (104 m).
export const MINARETS = [
  { kind: 'raisiyya', x: 45.5, z: -25.0, h: 54.6 },
  { kind: 'salam', x: -34.5, z: -23.5, h: 53 },
  { kind: 'saudi', x: -40.0, z: -190.0, h: 70 },
  { kind: 'saudi', x: 49.0, z: -190.0, h: 70 },
  { kind: 'saudi', x: -187.5, z: -86.5, h: 104 },
  { kind: 'saudi', x: 199.5, z: -84.0, h: 104 },
  { kind: 'saudi', x: -186.5, z: -280.0, h: 104 },
  { kind: 'saudi', x: 199.5, z: -281.0, h: 104 },
  { kind: 'saudi', x: 38.0, z: -291.0, h: 104 },
  { kind: 'saudi', x: -26.5, z: -292.0, h: 104 },
];

// The Saudi enlargement (OSM outline, 1985-1994 and 1951-1955), its south fronts set back to z -61..-73 either side of
// the Ottoman projection. Kept as the outline polygon; the Ottoman part is drawn by facade.js.
export const SAUDI = [
  [164.5, -305.3], [96.8, -305.0], [96.8, -294.8], [32.2, -294.6], [32.2, -305.5], [-15.0, -304.4], [-25.0, -295.1],
  [-85.7, -291.5], [-85.7, -300.5], [-155.0, -303.9], [-150.8, -293.7], [-186.4, -293.4], [-199.3, -286.0],
  [-199.2, -269.4], [-196.5, -252.2], [-200.2, -235.1], [-200.1, -214.2], [-201.2, -194.0], [-201.1, -172.0],
  [-201.5, -155.6], [-197.5, -135.9], [-197.3, -96.2], [-201.1, -96.2], [-201.0, -77.1], [-189.4, -77.1],
  [-189.4, -71.4], [-139.5, -71.6], [-139.4, -61.3], [-101.0, -61.4], [-101.0, -72.9],
  [-44.4, -73.0], [50.5, -66.1], [45.1, -66.1], [45.1, -71.1], [122.2, -71.3], [122.2, -62.9], [157.1, -62.9],
  [157.1, -70.3], [194.9, -70.4], [204.0, -67.7], [203.9, -91.8], [215.4, -91.8], [215.3, -99.3], [212.6, -119.0],
  [216.1, -139.3], [216.0, -151.8], [201.9, -151.7], [201.8, -171.7], [213.4, -171.8], [213.3, -197.9],
  [201.6, -197.8], [201.5, -215.3], [212.2, -215.3], [209.1, -223.7], [208.8, -270.6], [211.3, -270.6],
  [211.2, -281.7], [204.8, -281.7], [197.8, -286.5], [197.8, -295.3],
];
export const SAUDI_H = 13.6;

// The classic view: standing in the southern courtyard ~95 m from the qibla wall, eye height 1.6 m, looking north
// (heading 0) a little up, the portico square on, the White Dome, the Green Dome and the main minaret on the right
// half, the Bab as-Salam minaret on the left (day02, day10, night06).
export const CAM = { pos: [6, 1.6, 82], look: [6, 17.5, -30], fov: 46 };
export const HEADING = 0;

// The courtyard: white marble, the paving of the whole precinct (x, z bounds), and where things stand on it
export const YARD = { x0: -340, x1: 360, z0: -420, z1: 230 };
// Lamp columns of the south plaza (p2-aer02, day02, day09): one row along the front panels' south edge and two across
// the great hexagon panels, 24.5 m apart (from day02 and day09 against the 3.8 m bays; which way the rows are shifted is
// only good to a few metres, NOTES.md#lamps)
export const LAMPS = (() => {
  const L = [];
  for (const z of [10, 50, 64]) for (let x = -53; x <= 46; x += 24.5) L.push([x, z]);
  return L;
})();
// The umbrellas, all 244 the satellite picture of 26 Sept 2025 shows (250 are published): each hub found by matching one pattern over
// the picture, then moved back by its lean (0.49 m east, 0.065 m north a metre of height, from the ten minarets; the hub at 12.9 m), good to
// about 1.5 m. [court, x of the columns, z of the rows]; hubs 23.5 m apart, so the 25.5 m membranes overlap: two heights by turns.
// The west and east courts' columns are drawn together by up to 2.5 and 5 m, clear of our Saudi walls, whose east side seems to stand
// about 7 m too far east (NOTES.md#umbrellas).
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
  ['e', [225.5, 249.2, 271.3, 294.4, 317.5], [-288.2]],
  ['e', [225.5, 248.5, 271.5, 294.2, 317.0], [-260.9, -237.5]],
  ['e', [225.5, 247.8, 271.2, 293.5, 315.9], [-209.8, -185.1, -161.0]],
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
export const UMBRELLAS = FIELDS.flatMap(([court, xs, zs]) => xs.flatMap((x, i) => zs.map((z, j) => Object.assign([x, z, 0.965, (i + j) % 2 ? 1.0625 : 1], { court }))));   // [x, z, scale across, scale up]: rims at 14.4 and 15.3 m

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
  slab(SAUDI, 0.3, 0xd9cfbd); slab([[OTT.x0, OTT.zS], [OTT.x1, OTT.zS], [OTT.x1, OTT.zNE], [OTT.x0, OTT.zN]], 0.6, 0xc9a782);
  for (const d of [GREEN, WHITE]) { const m = new Mesh(new CylinderGeometry(d.r0, d.r0, 1, 24), new MeshStandardMaterial({ color: d === GREEN ? 0x2f6a3a : 0xdddddd })); m.position.set(d.x, 0.8, d.z); g.add(m); }
  for (const mm of MINARETS) { const m = new Mesh(new CylinderGeometry(2.5, 2.5, 2, 8), new MeshStandardMaterial({ color: 0x886644 })); m.position.set(mm.x, 1, mm.z); g.add(m); }
  return g;
}

// The old hall inside, from the measured plan (p2-pln01, 11.44 px to the metre; its two minarets and the dome fall on the
// OSM ones within a metre): px -> x east, z south
export const PX = (px, py) => [45.5 - (px - 175) / 11.44, -25 - (py - 163) / 11.44];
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
export const HALL = { x0: -36.4, x1: 48.6, z0: -22.4, z1: -73.0 };
// the gates in the old hall's side walls (the plan; p2-sal01, p2-sal02): Bab as-Salam and Bab ar-Rahma west, Bab al-Baqi,
// Bab Jibril and Bab an-Nisa east
export const GATES = [
  { id: 'salam', side: 'w', z: -31.7, w: 3.6, h: 6.4, name: { fa: 'باب‌السلام', en: 'Bab as-Salam' } },
  { id: 'rahma', side: 'w', z: -70.0, w: 3.2, h: 6.0, name: { fa: 'باب‌الرحمه', en: 'Bab ar-Rahma' } },
  { id: 'baqi', side: 'e', z: -31.0, w: 3.0, h: 5.4, name: { fa: 'باب‌البقیع', en: 'Bab al-Baqi' } },
  { id: 'jibril', side: 'e', z: -58.0, w: 3.0, h: 5.4, name: { fa: 'باب جبرئیل', en: 'Bab Jibril' } },
];
