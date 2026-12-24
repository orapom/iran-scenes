// The wing SW of the mosaic court, after the heritage base's measured plan of 2017 (u-map-50) and its sections (u-map-51, 52): the hall with half-round niches (9.22 x 17.48 m, a shallow arm at its SE end), the long room
// (7.20 x 14.89), the pillared yard N of it, the rooms that open on the court, the row along the NW. The first excavator knew only the doors to it ("private apartments", report II p. 78). That it stood in 270 is taken from its
// niches, which are those of the cruciform hall (C); its vaults and heights then are assumed (D).
// Numbers: points of the plan picture (28.27 to the metre), turned into the palace's frame by M. Walls that lean by a degree or two are drawn straight, by up to 0.4 m in the long room and the wedge W of the hall.
import { fbm } from '../site.js';

const M = 0.035374, mx = (X) => +(X * M - 71.26).toFixed(3), mz = (Y) => +(Y * M - 46.05).toFixed(3);
const S = (X0, Y0, X1, Y1) => ({ r: [mx(X0), mz(Y0), mx(X1), mz(Y1)], s: 1 });
const O = (X0, Y0, X1, Y1, o = {}) => ({ r: [mx(X0), mz(Y0), mx(X1), mz(Y1)], s: 0, ...o });
const vault = (u, sp, rise) => ({ arch: { u, sp, rise }, dark: 0.55 }), door = (u) => ({ arch: { u, sp: 2.3, rise: 0.6 }, dark: 0.5 });
export const WNICHE = { w: 0.78, d: 0.4, sill: 1.0, sp: 2.75, rise: 0.39 };
// the half-round niches: [axis the wall runs along, its line, middle, direction into the wall] in metres
export function westNiches() {
  const N = [], add = (axis, line, list, dir) => list.forEach((u) => N.push({ axis, c: axis === 'z' ? mx(line) : mz(line), u: axis === 'z' ? mz(u) : mx(u), dir }));
  const long = [1318, 1368, 1420, 1470, 1522, 1573, 1625]; add('z', 250, long, -1); add('z', 510, long, 1); add('x', 1278, [274, 322, 437, 483], -1); add('x', 1665, [275, 484], 1); add('z', 317, [1703], -1); add('z', 443, [1703], 1);
  add('x', 865, [584, 618, 654, 690], -1); add('z', 567, [881, 919, 957], -1); add('x', 812, [587, 637, 690], 1); add('z', 712, [931, 1031], 1); return N;
}
const NW = WNICHE, nicheOp = (n) => { const a = n.c, b = n.c + n.dir * NW.d, lo = Math.min(a, b), hi = Math.max(a, b), h = NW.w / 2; return { r: n.axis === 'z' ? [lo, n.u - h, hi, n.u + h] : [n.u - h, lo, n.u + h, hi], s: 0, sill: NW.sill, arch: { u: n.axis, sp: NW.sp, rise: NW.rise, keep: true }, niche: true, open: -n.dir, dark: 0.45 }; };

export const WROOMS = () => [
  // the masonry the rooms are cut from
  S(135, 125, 530, 345), S(530, 125, 597, 160), S(592, 125, 625, 345), S(530, 283, 763, 345), S(210, 405, 763, 470), S(60, 440, 763, 700), S(138, 690, 763, 1140), S(92, 1130, 763, 1920), S(208, 330, 270, 450), { ...S(722, 405, 763, 1920), neat: true },   // (squared blocks in courses towards the court: f190)
  // the row along the NW, and the passage behind it
  O(155, 160, 250, 297, vault('x', 2.4, 1.2)), O(388, 176, 432, 265), O(430, 155, 592, 283, vault('z', 2.6, 1.6)), O(530, 100, 565, 156, door('x')), O(613, 125, 770, 288, vault('z', 2.6, 1.7)), O(625, 105, 718, 126), O(648, 288, 700, 322, { sill: 0.5 }), O(740, 288, 770, 345, door('x')),
  O(268, 345, 830, 405, vault('z', 2.7, 0.9)), O(232, 380, 270, 425), O(302, 404, 328, 456, door('x')), S(512, 388, 565, 405), O(346, 317, 373, 345, { sill: 0.7 }), O(405, 320, 437, 345, { sill: 0.7 }), O(477, 313, 512, 345, { sill: 0.7 }),
  // the rooms down the outer side
  O(85, 466, 195, 545, vault('z', 2.4, 1.1)), O(82, 567, 190, 650, vault('z', 2.4, 1.1)), O(215, 456, 365, 678, vault('x', 2.8, 2.0)), O(166, 700, 368, 1120, vault('x', 3.1, 2.6)), S(160, 698, 186, 742), S(160, 742, 177, 788),   // (its SW wall bends in towards the N)
  O(425, 925, 513, 1027, vault('x', 2.4, 1.2)), O(397, 1043, 510, 1110, vault('z', 2.4, 1.0)),
  // the pillared yard, open to the sky, with the steps up from the court
  O(402, 430, 512, 530), O(481, 447, 718, 700), O(405, 548, 510, 887), O(566, 418, 668, 448, { sill: 0.5 }), O(680, 690, 709, 737), S(512, 410, 566, 472), S(637, 535, 763, 573), S(518, 597, 566, 645), S(498, 675, 568, 725), S(566, 697, 680, 735),
  O(716, 487, 763, 535, door('z')), O(706, 662, 763, 697, door('z')), O(706, 573, 720, 612),
  // the two rooms with niches and the small one that open on the court
  O(565, 735, 723, 812, vault('z', 2.7, 1.2)), O(567, 865, 712, 993, vault('z', 2.9, 1.8)), O(711, 865, 763, 900, door('z')), O(711, 962, 763, 995, door('z')), O(567, 1010, 712, 1092, vault('z', 2.6, 1.1)), O(711, 1062, 763, 1095, door('z')),
  // the passage N of the great niched hall, the hall, its arm; the wedge W of it and the room at its S corner
  O(130, 1158, 668, 1220, vault('z', 2.8, 0.9)), O(610, 1204, 660, 1290, door('x')), O(130, 1160, 215, 1492, vault('x', 2.6, 1.2)), S(512, 1155, 566, 1169), S(512, 1203, 566, 1290), O(250, 1278, 510, 1665, vault('x', 4.3, 4.2)), O(317, 1664, 443, 1768, vault('x', 3.7, 1.9)), O(352, 1219, 406, 1279, door('x')),
  O(128, 1550, 183, 1662, vault('x', 2.4, 0.9)), O(128, 1660, 212, 1795, vault('x', 2.4, 1.2)), O(212, 1700, 250, 1795), O(115, 1794, 290, 1858, vault('z', 2.4, 1.0)), O(328, 1793, 496, 1877, vault('z', 2.5, 1.2)),
  // the pillared room between hall and court, its two doors, and the way out to the SE
  O(535, 1296, 707, 1820, vault('x', 3.2, 2.2)), O(563, 1278, 707, 1297, vault('x', 3.2, 2.2)), O(706, 1322, 763, 1352, door('z')), O(706, 1682, 763, 1705, door('z')), O(513, 1712, 536, 1822), O(513, 1845, 592, 1965, vault('x', 2.4, 1.1)), O(538, 1818, 562, 1846, door('x')), O(597, 1818, 703, 1920), S(560, 1535, 627, 1605), S(560, 1695, 620, 1766), S(642, 1715, 710, 1766),
  // shallow bays in the court's side of the wall
  ...[[560, 605], [760, 806], [1156, 1196], [1505, 1533]].map(([a, b]) => O(746, a, 763, b, { sill: 0.05, arch: { u: 'z', sp: 2.6, rise: 0.5 }, dark: 0.7 })),
  ...westNiches().map(nicheOp),
];
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// today (sections A-A, B-B over a floor taken as level): pillars 1.1, the wall between hall and pillared room 1.4 to 1.9, the hall's SE end 2.4, the court's side about 2, the outer walls 1.3
export const westToday = (x, z) => { const pillar = x > -51.5 && x < -48.9 && z > 8, h = pillar ? 1.15 : 1.75 + 0.7 * ss(9, 13, z) * ss(-47, -51, x) + 0.35 * ss(-47, -46, x) - 0.45 * ss(-64, -67, x) + 0.3 * ss(-28, -36, z); return Math.max(0.3, h + (fbm(x * 0.33 + 49, z * 0.33 - 23, 3) - 0.5) * 0.9 + (fbm(x * 1.9 + 7, z * 1.9, 2) - 0.5) * 0.5); };
// 270: flat earth roofs; over the hall its vault's back between level walls
export const westWhole = (x, z) => { const a = mx(250), b = mx(510); if (z > mz(1240) && z < mz(1700) && x > a - 1.3 && x < b + 0.9) { const t = Math.min(1, Math.abs(x - (a + b) / 2) / ((b - a) / 2 + 0.8)); return Math.max(6.2, 4.9 + 4.3 * Math.sqrt(1 - t * t)); } return x < mx(380) && z > mz(690) && z < mz(1135) ? 6.4 : z > mz(1270) && x > mx(525) ? 6.0 : 5.4; };
export const WEST_FLOOR = [-66.7, -42.4, -46.1, 21.6];
export const WEST = Object.fromEntries(Object.entries({ hall: [250, 1278, 510, 1665], arm: [317, 1665, 443, 1768], long: [165, 700, 370, 1120], yard: [402, 430, 718, 887], niched: [567, 865, 712, 993], pillared: [535, 1278, 707, 1820], passage: [130, 1158, 668, 1220] }).map(([k, [a, b, c, d]]) => [k, [mx(a), mz(b), mx(c), mz(d)]]));
// 270: how the light lies in the niched hall, 0.5 to 1.3: it comes in by the door in the NW end and what the pale floor throws back; the corners, the vault and the arm lie dimmer (D)
const HB = [mx(250), mz(1278), mx(510), mz(1768)];
export function hallLight(x, y, z, n) {
  if (x < HB[0] - 0.5 || x > HB[2] + 0.5 || z < HB[1] - 0.5 || z > HB[3] + 0.3) return 1; const mid = (HB[0] + HB[2]) / 2, end = z - HB[1], cx = Math.min(x - HB[0], HB[2] - x), cz = Math.abs(n[0]) > 0.5 ? Math.min(Math.abs(end), 4) : 4, corner = 0.72 + 0.28 * ss(0, 1.6, Math.abs(n[2]) > 0.5 ? cx : cz);
  const reach = Math.hypot(x - mid, (end - 5) * 0.8, y * 0.9), glow = 1.42 - 0.075 * reach; return Math.max(0.5, Math.min(1.35, glow)) * corner * (0.86 + 0.14 * ss(0, 0.5, y));
}
