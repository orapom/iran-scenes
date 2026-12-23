// Qal'eh Dokhtar, the fortress on the rock at the mouth of Tang-e Chogan: its plan and the shape of its hill, in the scene's metres.
// The plan is the published survey (P1, fig. 13, 1.068 px a metre) laid on the satellite picture with the palace's middle as the fixed point, unturned: its
// walls fall within 1-3 m on the ones the picture shows. The two long walls down the NW slope (S1, S2) are on the satellite picture only. Points below are
// written as they were read off the plan, five times enlarged; P() brings them into the scene. Heights: NOTES.md "The fortress".
// No imports, so that site.js can use it.
export const P = (px, py) => [742.85 + px * 0.18727, -346.9 + py * 0.18727];
const L = (...a) => a.map(([x, y]) => P(x, y));

// Walls: line; w thick; now: height today, one number or one for each point, over the ground outside (or, abs, over the scene's zero); then: in 270 (assumed).
// slits: arrow slits (q02); merl: a parapet in 270 on the side s (-1 left of the line's way, 1 right); holes: arched openings left of vaults [metres along, width, height] (q01, f248)
export const WALLS = [
  // the keep's SE front to the mountain: the strongest of all, some 15 m high outside (f002, P1 fig. 8)
  { id: 'keep-front', pts: L([1240, 905], [1172, 985], [1115, 1058], [1072, 1110], [1015, 1142]), w: 6, abs: true, now: [66, 69, 72, 69.5, 66.5], then: [72, 72, 72, 72, 72], slits: 1, merl: 1 },
  { id: 'keep-inner', pts: L([1020, 898], [1056, 960], [1098, 1030]), w: [4.6, 3.6, 3], abs: true, now: [65.5, 68, 73], then: [71, 71, 72], slits: 1 },
  { id: 'keep-hook', pts: L([1010, 925], [1032, 906]), w: 2.4, now: 3.2, then: 6 },
  // the W wall of the upper ward, with its tower
  { id: 'ward-w-n', pts: L([776, 796], [812, 860], [850, 930]), w: [3.4, 4.4, 4.4], now: [3, 5, 7], then: 9, slits: 1, merl: 1 },
  { id: 'ward-w-hook', pts: L([782, 812], [764, 826], [780, 852]), w: 1.5, now: 1.8, then: 5 },
  { id: 'ward-w-s', pts: L([884, 978], [905, 1025], [935, 1070], [975, 1115]), w: 2.4, now: [7, 7, 8, 10], then: 10, slits: 1, merl: 1 },
  // the terrace's edge over the gorge: a retaining wall on the rock
  { id: 'terrace-ne', pts: L([1112, 688], [1158, 742], [1196, 792], [1234, 842], [1240, 872]), w: 1.9, abs: true, now: [61.6, 61.2, 61.4, 61, 61.2], then: 65, slits: 1, merl: -1 },
  { id: 'terrace-e', pts: L([1239, 864], [1242, 945]), w: 3, abs: true, now: [61.5, 65], then: 68, merl: -1 },
  // the thick walls of the N side and the lower ward on the rock over the road
  { id: 'n-spine', pts: L([1040, 505], [1092, 575], [1140, 645]), w: 6.6, now: [4.5, 3.6, 3.2], then: 9, merl: -1 },
  { id: 'n-spur', pts: L([1034, 478], [1078, 420], [1120, 396], [1152, 368]), w: [5, 7.5, 7, 6], now: [3.6, 2.8, 2.2, 1.6], then: 8, merl: 1 },
  { id: 'low-se', pts: L([1096, 690], [1150, 650], [1220, 600], [1290, 548]), w: 2.8, now: [2, 3, 3.6, 4], then: 8, merl: 1 },
  { id: 'low-end', pts: L([1262, 496], [1312, 552]), w: 5.6, now: [3.4, 4.6], then: 9, merl: -1 },
  // the two walls that climb from the road's bend (on the plan from the T on; W of it off the satellite picture)
  { id: 'climb-1', pts: L([848, 200], [862, 240], [888, 298], [950, 334], [1012, 356], [1070, 372], [1143, 360]), w: [2.4, 4, 4, 2.2, 2, 2, 2], now: [2.4, 2.4, 2, 1.6, 1.8, 1.6, 2.4], then: 7, merl: -1 },
  { id: 'climb-1-t', pts: L([812, 250], [856, 176]), w: 2.2, now: [1.2, 2], then: 7 },
  { id: 'climb-1-w', pts: [[812, -329.5], [826, -324], [838, -319.5], [846, -313.5], [860, -309.5], [874, -306], [888, -302], [896, -300]], w: 2.1, now: [1.1, 1.7, 1.3, 2.2, 1.5, 2, 1.4, 1.8], then: 6.5, merl: -1 },
  { id: 'climb-2', pts: L([858, 344], [882, 388], [934, 430], [988, 490]), w: 2.5, now: [1.4, 2, 2.4, 4], then: 7, merl: -1 },
  { id: 'climb-2-w', pts: [[807, -299], [818, -295], [832, -291], [844, -286.5], [856, -281], [868, -275.5], [880, -272.5], [890, -270.5]], w: 2.3, now: [1.7, 2.1, 1.7, 1.3, 1.7, 1.1, 1.4, 0.9], then: 6.5, merl: -1 },
];
// Towers and blocks: outline as [radius] round its middle, or a polygon; heights as above
export const TOWERS = [
  { id: 't-e', at: P(1246, 948), r: 3.7, abs: true, now: 67, then: 74.5, slits: 1, merl: 1 },
  { id: 't-se1', at: P(1204, 1002), r: 5.4, abs: true, now: 69.5, then: 75, slits: 1, merl: 1 },
  { id: 't-se2', at: P(1119, 1098), r: 5, abs: true, now: 67.5, then: 74.5, slits: 1, merl: 1 },
  { id: 't-sw', at: P(1002, 1146), poly: L([944, 1136], [968, 1172], [988, 1202], [1024, 1186], [1022, 1168], [1060, 1140], [1048, 1100], [1022, 1112], [1000, 1102]), abs: true, now: 64.5, then: 74, slits: 1, merl: 1 },
  { id: 'keep-top', at: P(1097, 1042), poly: L([1054, 1046], [1078, 1002], [1108, 1000], [1140, 1032], [1122, 1084], [1084, 1090]), abs: true, now: 76.5, then: 77, merl: 1, stump: 1 },
  { id: 't-w', at: P(872, 948), poly: L([832, 958], [862, 928], [880, 898], [890, 912], [906, 948], [886, 958], [890, 982], [846, 988]), now: 8, then: 12, slits: 1, merl: 1 },
  { id: 't-n', at: P(1022, 500), poly: L([964, 516], [1022, 462], [1052, 490], [1038, 512], [1020, 560], [1006, 530]), now: 5, then: 10, merl: 1 },
  { id: 't-low', at: P(1190, 592), poly: L([1168, 602], [1164, 584], [1196, 566], [1216, 592], [1188, 614]), now: 4, then: 9.5, merl: 1 },
  { id: 't-ne', at: P(1196, 784), poly: L([1184, 786], [1198, 768], [1208, 780], [1196, 796]), abs: true, now: 62.4, then: 67 },
];
// Houses: thin rubble walls. rooms: closed outlines (roofed in 270, door in the side given); lines: single walls. h: what stands today
export const ROOMS = [
  // in the upper ward, by the keep
  { p: L([1126, 884], [1156, 860], [1190, 905], [1160, 926]), h: 1.7, door: 0 }, { p: L([1096, 910], [1116, 890], [1146, 930], [1130, 950]), h: 1.4, door: 3 }, { p: L([1070, 880], [1096, 860], [1114, 888], [1094, 912]), h: 1.2, door: 0 },
  // on the N crest
  { p: L([905, 533], [926, 514], [955, 550], [936, 571]), h: 1.1, door: 3 }, { p: L([836, 560], [862, 545], [876, 578], [850, 594]), h: 0.9, door: 1 }, { p: L([846, 600], [878, 578], [898, 604], [870, 626]), h: 1.5, door: 2 }, { p: L([856, 676], [880, 655], [896, 680], [871, 700]), h: 1.2, door: 1 },
  // down the W slope
  { p: L([710, 660], [736, 650], [762, 714], [741, 732]), h: 2, door: 0, hole: 1 }, { p: L([556, 710], [584, 694], [592, 734], [576, 746]), h: 1, door: 2, hole: 3 }, { p: L([675, 760], [696, 750], [705, 770], [686, 782]), h: 1, door: 0, hole: 3 },
  { p: L([592, 716], [630, 697], [662, 762], [648, 776]), h: 1.7, door: 1, hole: 3 }, { p: L([616, 850], [668, 824], [702, 878], [640, 901]), h: 2.3, door: 0, hole: 3, big: 1 }, { p: L([616, 904], [640, 900], [664, 922], [640, 938]), h: 1.6, door: 2, hole: 3 }, { p: L([652, 921], [690, 906], [710, 944], [686, 964]), h: 1.8, door: 2, hole: 3 },
  { p: L([520, 880], [580, 846], [588, 856], [532, 893]), h: 1, door: 3, hole: 2 }, { p: L([411, 722], [435, 710], [446, 735], [421, 750]), h: 0.9, door: 2, hole: 3 }, { p: L([415, 893], [440, 878], [452, 900], [432, 912]), h: 0.8, door: 0, hole: 3 },
  // below the W wall
  { p: L([706, 1126], [745, 1106], [764, 1138], [725, 1160]), h: 1.6, door: 0, hole: 3 }, { p: L([856, 1234], [895, 1196], [921, 1224], [889, 1262]), h: 1.7, door: 0 },
];
export const LINES = [
  ...[[[1030, 760], [1074, 820]], [[1104, 806], [1180, 896]], [[1130, 962], [1166, 1000]], [[1182, 914], [1240, 880]], [[1140, 945], [1130, 965]]].map((l) => [l, 1.1, 1.3]), [[[1052, 846], [1080, 824]], 2.6, 2.2],
  ...[[[906, 506], [1040, 652]], [[1040, 652], [1016, 670], [976, 614]], [[801, 602], [860, 670], [892, 736]], [[812, 556], [836, 586]], [[1036, 690], [1056, 675], [1072, 692], [1050, 712], [1036, 690]]].map((l) => [l, 0.9, 1.1]),
  ...[[[676, 536], [706, 570], [690, 580], [714, 614]], [[762, 715], [775, 712], [800, 748]], [[531, 710], [518, 681], [538, 666]], [[704, 900], [716, 860]], [[554, 826], [582, 850]], [[540, 834], [580, 815], [586, 778], [606, 816]], [[474, 872], [516, 854]], [[438, 740], [452, 780]], [[360, 856], [357, 910], [414, 894]], [[606, 882], [634, 874]]].map((l) => [l, 0.8, 1]),
  [[[678, 626], [714, 692]], 1.3, 2.4], [[[480, 540], [538, 666]], 1, 2.6],   // (the dug wall whose shadow lies long on the satellite picture)
  [[[640, 1004], [668, 1060], [692, 1120], [712, 1122]], 0.9, 1.7], [[[764, 1158], [812, 1194], [856, 1234]], 0.9, 1.5],
].map(([l, w, h]) => ({ pts: l.map(([x, y]) => P(x, y)), w, h }));
// single trees and shrubs, each where the satellite picture has it: x, z, half width, height
export const SHRUBS = [[852.5, -260, 2, 3.2], [825, -233, 2.3, 3.4], [887.5, -231, 2.3, 3.6], [875, -184.5, 2.4, 3.6], [783, -151, 1.6, 2.4], [801, -296, 1.3, 1.9], [889, -256, 1.5, 1.6], [883, -258, 1.6, 1.5], [851, -216, 1.2, 1.6], [927, -146, 1.5, 2.6], [919, -248, 1.2, 1.7], [905, -245, 1.2, 1.5], [843, -315, 1.7, 2.3], [850, -317, 1.9, 2.8], [858, -317, 1.7, 2.4], [865, -314, 1.4, 2], [875, -326, 1.8, 2.4], [882, -314, 1.5, 2.2], [913, -285, 1.7, 2.8], [921, -276, 2, 3.4], [932, -271, 2, 3.2], [938, -262, 1.6, 2.6], [944, -281, 1.4, 2], [960, -262, 1.3, 2], [955, -238, 1.9, 3.2], [965, -249, 2.2, 3.8], [1000, -222, 1.8, 3], [868, -121, 1.2, 1.4], [812, -170, 1, 1.2], [840, -142, 1.1, 1.2], [906, -121, 1.2, 1.5]];

// ------------------------------------------------------------------ the hill
export const HILL = [792, 1016, -340, -92];   // where the elevation data's smooth swell is brought to the hill's real shape
export const inHill = (x, z) => x > HILL[0] && x < HILL[1] && z > HILL[2] && z < HILL[3];
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const seg = (Q, x, z, closed) => { let b = 1e18, k = 0, t = 0; for (let i = 0; i < Q.length - (closed ? 0 : 1); i++) { const p = Q[i], q = Q[(i + 1) % Q.length], dx = q[0] - p[0], dz = q[1] - p[1]; const u = sat(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)), e = (x - p[0] - dx * u) ** 2 + (z - p[1] - dz * u) ** 2; if (e < b) { b = e; k = i; t = u; } } return { d: Math.sqrt(b), k, t }; };
const inside = (Q, x, z) => { let c = false; for (let a = 0, b = Q.length - 1; a < Q.length; b = a++) if ((Q[a][1] > z) !== (Q[b][1] > z) && x < Q[b][0] + (Q[a][0] - Q[b][0]) * (z - Q[b][1]) / (Q[a][1] - Q[b][1])) c = !c; return c; };
export { seg, inside };
// the level terrace NE of the keep (P1 fig. 8), its edge the retaining wall's; the slope of the upper ward down to the SW tower
export const TERRACE = [...L([1100, 700], [1158, 744], [1196, 794], [1233, 842], [1238, 940]), ...L([1180, 975], [1120, 1040], [1060, 958], [1020, 890], [985, 800], [1010, 720])], LEVEL = 60.3;
// the cut between the hill and the mountain, "deepened by hand" (P1): its bottom line, x z height
const CUT = [[905, -84, 26], [928, -101, 37], [948, -121, 47], [966, -139, 53], [982, -156, 54.5], [995, -172, 48], [1006, -190, 36], [1012, -206, 20]];
export const SINK = [[934.5, -222.5], 4.6, 1.7];   // the hollow in the terrace's N end with blocks round it (P1 fig. 8)
// the beds of the river face: [which bed, how far up in it 0-1, how strongly it stands out there]
export function bedAt(x, y, z, fbm) { const b = (y - 0.2 * (x * 0.883 + z * 0.469)) / 6.8 + (fbm(x * 0.03, z * 0.03, 2) - 0.5) * 1.1, i = Math.floor(b); return [i, b - i, sm(0.28, 0.46, fbm(x * 0.028 + i * 3.7, z * 0.028, 2))]; }
// dS: how far behind the foot of the cliffs (metres; gorge/plan.js rockS), whole: the year 270 (no fallen stone against the walls)
export function hillY(x, z, y0, dS, fbm, whole) {
  const e = Math.min(x - HILL[0], HILL[1] - x, z - HILL[2], HILL[3] - z), w = sm(0, 14, e) * sm(3, 13, dS); if (w <= 0) return y0; let y = y0;
  // the shoulder that carries the SW tower and the W wall: the 30 m data has the cut smeared over it
  y += 9 * Math.exp(-(((x - 924) / 13) ** 2 + ((z + 138) / 11) ** 2)) + 3.5 * Math.exp(-(((x - 903) / 10) ** 2 + ((z + 172) / 16) ** 2));
  const c = seg(CUT, x, z); y = Math.min(y, mix(CUT[c.k][2], CUT[c.k + 1][2], c.t) + Math.max(0, c.d - 2.5) * (x + z * -0.55 > 1060 ? 0.95 : 1.25));
  const T = seg(TERRACE, x, z, true), t = inside(TERRACE, x, z) ? 1 : (T.k < 4 ? sm(1.3, 0.2, T.d) : sm(9, 0, T.d)); y = mix(y, LEVEL + (fbm(x * 0.12, z * 0.12, 2) - 0.5) * 0.9, t);
  // the river side: beds of rock dipping to the NW, each a step with rubble lying on it (q03, P1 fig. 8)
  const fw = sm(60, 40, dS) * sm(880, 905, x) * (1 - t) * sm(62, 56, y); if (fw > 0) { const [i, f, on] = bedAt(x, y, z, fbm); y += (sm(0.52, 0.8, f) - f) * 6.8 * 0.92 * on * fw; }
  // the slopes: old terraces and heaps of fallen wall
  y += ((fbm(x * 0.07, z * 0.07 + 9, 3) - 0.5) * 2.2 + (fbm(x * 0.33, z * 0.33, 2) - 0.5) * 0.55) * (1 - t) * (whole ? 0.5 : 1);
  const k = Math.hypot(x - SINK[0][0], z - SINK[0][1]) / SINK[1]; if (k < 1.4) y -= SINK[2] * sm(1.3, 0.5, k);
  return mix(y0, y, w);
}
// how thick loose stone lies on the hill, 0-1; `near` a wall more
export const SKIRT = [708, 1004, -336, -100];   // the hill with its foot, down to the Kazerun road
export const onSkirt = (x, z) => x > SKIRT[0] && x < SKIRT[1] && z > SKIRT[2] && z < SKIRT[3];
export function rubbleAt(x, z, fbm) { return sat(0.35 + (fbm(x * 0.045 + 2, z * 0.045, 3) - 0.45) * 2.6) * (0.35 + 0.65 * sm(SKIRT[0], SKIRT[0] + 130, x)) * sm(SKIRT[3] + 6, SKIRT[3] - 10, z); }
