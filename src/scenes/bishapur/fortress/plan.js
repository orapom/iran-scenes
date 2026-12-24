// Qal'eh Dokhtar, the fortress on the rock at the mouth of Tang-e Chogan: its plan and the shape of its hill, in the scene's metres.
// The plan is the survey of March 1962 (g1-plan1, 1:500, with contours; relief in survey.js), laid on the satellite picture with 28 control points, within
// 1.7 m. What that survey does not draw but the later small plan does (P1, fig. 13: the tower on the second terrace's edge, the walls along the cliff's rim, houses on the
// W slope) is kept from it: written as read off the plan, five times enlarged, brought into the scene by P(). Heights: NOTES.md "The fortress".
// No imports but the relief, so that site.js can use it.
import { surveyed } from './survey.js';
export const P = (px, py) => [742.85 + px * 0.18727, -346.9 + py * 0.18727];
const L = (...a) => a.map(([x, y]) => P(x, y));

// Walls: line; w thick; now: height today, one number or one for each point, over the ground outside (or, abs, over the scene's zero); then: in 270 (assumed).
// slits: arrow slits (q02); merl: a parapet in 270 on the side s (-1 left of the line's way, 1 right); holes: arched openings left of vaults [metres along, width, height] (q01, f248)
// ret: a terrace's wall: heights are counted from the ground above it. mouths: vault openings along it [metres along, width, height, side]
export const EDGES = {   // the edges of the three terraces, N to S: line; h: how high the step is at each point; steep: the stretches (from point, to point) where the wall still stands
  t1: { pts: [[889.2, -294.8], [875.4, -278.1], [857.8, -269.3], [848.9, -259.0], [841.6, -253.9], [834.0, -248.5], [841.8, -228.6], [837.9, -226.2], [841.6, -218.8], [849.3, -211.6], [852.7, -205.1], [848.2, -202.1], [850.7, -196.2], [854.8, -198.1], [858.8, -186.4], [862.3, -179.8], [861.6, -169.0], [863.4, -161.1], [869.5, -150.6], [878.7, -138.1], [889.1, -137.2], [897.4, -128.3], [906.1, -120.4], [914.4, -114.8]], h: [0.8, 1, 1.5, 2, 4, 4, 4, 3.2, 3.2, 2.6, 2.6, 3, 3, 3, 2.8, 2.4, 2.4, 2.4, 3, 3, 2, 1.8, 1.4, 0.8], steep: [[4, 8], [11, 14], [18, 19]] },
  t2: { pts: [[865.2, -247.6], [873.5, -227.7], [875.7, -227.6], [877.9, -223.5], [885.3, -210.3], [892.5, -198.4], [902.6, -172.7], [909.8, -158.0], [925.0, -129.2]], h: [2.5, 5, 5, 5, 4.4, 4, 4, 3.4, 3], steep: [[0, 4], [5, 6], [7, 8]] },
  t3: { pts: [[893.7, -241.7], [906.2, -225.6], [921.3, -203.1], [929.0, -189.1], [934.1, -176.1], [930.9, -172.6], [942.2, -153.8], [938.2, -148.6], [940.5, -145.1]], h: [2, 3.4, 4, 4, 4, 4, 4.4, 4.4, 4.4], steep: [[1, 2], [4, 8]] },
};
const run = (id, e, [a, b], k, o) => ({ id: `${id}-${k}`, pts: e.pts.slice(a, b + 1), w: 1.8, ret: true, now: 0.35, then: 1.1, merl: 1, ...o });
const gaps = (e) => { const o = []; let a = 0; for (const [p, q] of e.steep) { if (p > a) o.push([a, p]); a = q; } if (a < e.pts.length - 1) o.push([a, e.pts.length - 1]); return o; };
export const WALLS = [
  ...Object.entries(EDGES).flatMap(([id, e]) => [...e.steep.map((s, k) => run(id, e, s, k, { mouths: id === 't2' && k < 2 ? [[7, 1.7, 2, 1], [16, 1.9, 2.1, 1], [25, 1.6, 1.9, 1]] : id === 't3' && k ? [[8, 1.9, 2.1, 1], [17, 1.7, 2, 1]] : null })), ...gaps(e).map((s, k) => run(id, e, s, 'f' + k, { fallen: true }))]),
  // the citadel: its front to the mountain, the high wall still standing behind it, the wings round its court, the wall that closes it on the NE
  { id: 'keep-front', pts: [[970.7, -168.1], [962.4, -157.6], [954.1, -150.5], [943.6, -139.8]], w: 5.4, abs: true, now: [79, 80, 79.5, 76], then: 83, merl: -1 },
  { id: 'keep-top', pts: [[962.9, -162.0], [958.1, -157.0], [952.9, -151.5], [945.9, -144.1]], w: [2, 2.4, 2.2, 2], abs: true, now: [81.5, 84.5, 82, 78], then: 86 },
  { id: 'keep-nw', pts: [[945.4, -183.1], [952.9, -167.3]], w: [5.4, 6.2], abs: true, now: [77.5, 80], then: 82, slits: 1, merl: 1, mouths: [[6, 1.7, 2, 1], [12, 1.6, 1.9, 1]] },
  { id: 'keep-ward', pts: [[949.3, -163.5], [949.3, -159.2], [950.2, -153.5], [943.6, -145.4]], w: 2.8, abs: true, now: [80, 79.5, 80, 78.5], then: 82 },
  { id: 'keep-ne', pts: [[952.3, -189.7], [960.8, -171.4]], w: 3.4, abs: true, now: [76.5, 79.5], then: 82, merl: -1 },
  { id: 'keep-n', pts: [[961.4, -171.2], [971.3, -174.5]], w: 4, abs: true, now: [79.5, 80], then: 83, merl: -1 },
  // the walls down the slopes: three to the river, one along the rim's foot between them, one down the S side to the old road, one W from the first terrace. Traces and heaps today
  { id: 'wall-ne1', pts: [[958.2, -271.6], [939.4, -259.0], [931.8, -252.0]], w: 3.3, now: [1.6, 2.6, 3], then: 8, merl: 1 },
  { id: 'wall-ne2', pts: [[980.1, -249.0], [951.5, -219.3]], w: 3.1, now: [4, 2.6], then: 8, merl: -1 },
  { id: 'wall-ne3', pts: [[1003.6, -210.4], [974.4, -182.9]], w: 3, now: [0.7, 1.1], then: 7, merl: -1 },
  { id: 'wall-n', pts: [[901.4, -307.9], [938.8, -260.6]], w: 2.8, now: [0.8, 1.2], then: 7, merl: -1 },
  { id: 'wall-s', pts: [[940.2, -143.0], [926.0, -127.7], [915.7, -113.7], [883.5, -71.0], [874.1, -61.8]], w: 3.4, now: [1.8, 1, 0.9, 0.6, 0.5], then: 7.5, merl: -1 },
  { id: 'wall-w', pts: [[850.8, -197.5], [840.0, -190.8], [823.9, -182.7], [799.7, -172.3]], w: 2.7, now: [1.5, 1.9, 1.3, 0.6], then: 7, merl: 1 },
  { id: 'trace-2', pts: [[857.6, -249.7], [893.8, -242.9]], w: 2.6, now: [0.6, 0.8], then: 5 },
  { id: 'trace-3', pts: [[893.9, -244.0], [898.1, -250.2], [905.2, -253.6]], w: 1.8, now: 0.7, then: 4 },
  // along the rim over the river (P1 only; the survey draws the high cliff there): low walls on the rock
  { id: 'terrace-ne', pts: L([1112, 688], [1158, 742], [1196, 792], [1234, 842], [1240, 872]), w: 1.9, abs: true, now: [67.6, 67.2, 67.4, 67, 67.2], then: 70.5, slits: 1, merl: -1 },
  { id: 'n-spine', pts: L([1040, 505], [1092, 575], [1140, 645]), w: 3.4, now: [3, 2.4, 2], then: 7, merl: -1 },
  { id: 'climb-1-t', pts: L([812, 250], [856, 176]), w: 2.2, now: [1.2, 2], then: 7 },
  // natural ribs of rock ("affleurements rocheux"): low in both states
  { id: 'climb-1-w', rock: true, pts: [[812, -329.5], [826, -324], [838, -319.5], [846, -313.5], [860, -309.5], [874, -306], [888, -302], [896, -300]], w: 2.1, now: [1.1, 1.7, 1.3, 2.2, 1.5, 2, 1.4, 1.8], then: 1.7 },
  { id: 'climb-2-w', rock: true, pts: [[807, -299], [818, -295], [832, -291], [844, -286.5], [856, -281], [868, -275.5], [880, -272.5], [887.5, -269.8], [899.3, -261.7], [906.6, -253.3], [918.1, -243.6], [928.5, -234.7], [938.6, -223.5], [946.9, -211.4], [952.9, -200.4]], w: 2.3, now: [1.7, 2.1, 1.7, 1.3, 1.7, 1.1, 1.4, 1.2, 1.4, 1.6, 2, 2.4, 2.2, 2, 1.4], then: [1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.6, 1.4, 1.5, 1.6, 2, 2.2, 2, 1.8, 1.4] },
];
// Towers and blocks: outline as [radius] round its middle, or a polygon; heights as above
export const TOWERS = [
  // the four round towers of the citadel's front: three-quarter round at its ends, half round between
  { id: 't-e', at: [974.9, -172.3], r: 6.5, abs: true, now: 79.5, then: 85.5, slits: 1, merl: 1 },
  { id: 't-se1', at: [968.3, -161.0], r: 4.3, abs: true, now: 79, then: 85, slits: 1, merl: 1 },
  { id: 't-se2', at: [959.3, -151.5], r: 5, abs: true, now: 81, then: 85.5, slits: 1, merl: 1 },
  { id: 't-sw', at: [943.0, -136.5], r: 4.7, abs: true, now: 73.5, then: 84.5, slits: 1, merl: 1 },
  { id: 'keep-top-stump', at: [958.2, -157.3], r: 3.1, abs: true, now: 87, then: 87, merl: 1, stump: 1 },
  { id: 't-w', at: P(872, 948), poly: L([832, 958], [862, 928], [880, 898], [890, 912], [906, 948], [886, 958], [890, 982], [846, 988]), now: 5, then: 9, slits: 1, merl: 1 },
  { id: 't-n', at: P(1022, 500), poly: L([964, 516], [1022, 462], [1052, 490], [1038, 512], [1020, 560], [1006, 530]), now: 3.4, then: 9, merl: 1 },
  { id: 't-low', at: P(1190, 592), poly: L([1168, 602], [1164, 584], [1196, 566], [1216, 592], [1188, 614]), now: 4, then: 9.5, merl: 1 },
  { id: 't-ne', at: P(1196, 784), poly: L([1184, 786], [1198, 768], [1208, 780], [1196, 796]), abs: true, now: 68.2, then: 72.5 },
];
// Houses: thin rubble walls. rooms: closed outlines (roofed in 270, door in the side given); lines: single walls. h: what stands today
export const ROOMS = [
  { p: [[860.1, -207.9], [864.1, -208.4], [866.2, -204.2], [862.3, -203.4]], h: 2, door: 2 },   // the survey's "batiment carre" on the first terrace
  { p: L([836, 560], [862, 545], [876, 578], [850, 594]), h: 0.9, door: 1 },
  { p: L([846, 600], [878, 578], [898, 604], [870, 626]), h: 1.5, door: 2 },
  { p: L([675, 760], [696, 750], [705, 770], [686, 782]), h: 1, door: 0, hole: 3 },
  { p: L([652, 921], [690, 906], [710, 944], [686, 964]), h: 1.8, door: 2, hole: 3 },
  { p: L([520, 880], [580, 846], [588, 856], [532, 893]), h: 1, door: 3, hole: 2 },
  { p: L([411, 722], [435, 710], [446, 735], [421, 750]), h: 0.9, door: 2, hole: 3 },
];
// single walls: [line, thickness, height today]. First the survey's fallen walls on the first terrace, the crest and NW of the citadel, then P1's
export const LINES = [
  [[[865.2, -200.0], [872.0, -189.0], [863.4, -183.5]], 0.95, 1.6],
  [[[922.0, -239.8], [910.1, -232.4], [936.8, -189.6]], 0.95, 0.8],
  [[[925.9, -236.2], [921.8, -233.1], [937.9, -211.5], [943.4, -215.6]], 0.95, 0.8],
  [[[936.7, -206.1], [931.3, -201.1], [939.4, -188.0], [942.8, -180.6]], 0.95, 0.8],
  [[[936.7, -206.1], [944.7, -192.9], [948.0, -185.6]], 0.95, 0.8],
  [[[953.7, -191.2], [950.5, -197.9], [939.4, -188.0]], 0.95, 0.8],
  [[[892.9, -234.2], [903.9, -221.4], [909.9, -209.1]], 0.9, 1.1],
  [[[885.5, -213.0], [888.0, -213.6], [892.7, -206.8]], 0.8, 1],
  [[[874.7, -178.4], [876.9, -185.8]], 0.8, 1],
  [[[846.6, -192.2], [851.8, -187.7]], 0.8, 1],
  [[[831.6, -183.6], [839.5, -187.0]], 0.8, 1],
  [[[824.9, -208.3], [827.5, -200.8]], 0.8, 1],
  [[[869.8, -229.7], [876.6, -217.3]], 1.3, 2.4],
  [[[862.7, -158.9], [867.9, -148.4], [872.4, -137.2], [876.2, -136.8]], 0.9, 1.7],
  [[[885.9, -130.0], [894.9, -123.3], [903.2, -115.8]], 0.9, 1.5],
].map(([pts, w, h]) => ({ pts, w, h }));
// single trees and shrubs, each where the satellite picture has it: x, z, half width, height
export const SHRUBS = [[852.5, -260, 2, 3.2], [825, -233, 2.3, 3.4], [887.5, -231, 2.3, 3.6], [875, -184.5, 2.4, 3.6], [783, -151, 1.6, 2.4], [801, -296, 1.3, 1.9], [889, -256, 1.5, 1.6], [883, -258, 1.6, 1.5], [851, -216, 1.2, 1.6], [927, -146, 1.5, 2.6], [919, -248, 1.2, 1.7], [905, -245, 1.2, 1.5], [843, -315, 1.7, 2.3], [850, -317, 1.9, 2.8], [858, -317, 1.7, 2.4], [865, -314, 1.4, 2], [875, -326, 1.8, 2.4], [882, -314, 1.5, 2.2], [913, -285, 1.7, 2.8], [921, -276, 2, 3.4], [932, -271, 2, 3.2], [938, -262, 1.6, 2.6], [936.5, -276, 1.4, 2], [960, -262, 1.3, 2], [955, -238, 1.9, 3.2], [965, -249, 2.2, 3.8], [1000, -222, 1.8, 3], [868, -121, 1.2, 1.4], [812, -170, 1, 1.2], [840, -142, 1.1, 1.2], [906, -121, 1.2, 1.5]];

// ------------------------------------------------------------------ the hill
export const HILL = [792, 1016, -340, -92];   // where the elevation data's smooth swell is brought to the hill's real shape
export const inHill = (x, z) => x > HILL[0] && x < HILL[1] && z > HILL[2] && z < HILL[3];
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const seg = (Q, x, z, closed) => { let b = 1e18, k = 0, t = 0; for (let i = 0; i < Q.length - (closed ? 0 : 1); i++) { const p = Q[i], q = Q[(i + 1) % Q.length], dx = q[0] - p[0], dz = q[1] - p[1]; const u = sat(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)), e = (x - p[0] - dx * u) ** 2 + (z - p[1] - dz * u) ** 2; if (e < b) { b = e; k = i; t = u; } } return { d: Math.sqrt(b), k, t }; };
const inside = (Q, x, z) => { let c = false; for (let a = 0, b = Q.length - 1; a < Q.length; b = a++) if ((Q[a][1] > z) !== (Q[b][1] > z) && x < Q[b][0] + (Q[a][0] - Q[b][0]) * (z - Q[b][1]) / (Q[a][1] - Q[b][1])) c = !c; return c; };
export { seg, inside };
// the strip between the crest's rib of rock and the high cliff over the river (survey; P1 fig. 8)
export const TERRACE = [[934.0, -248.2], [950.7, -220.4], [965.0, -203.1], [972.0, -183.7], [963.2, -176.0], [952.8, -193.8], [946.7, -208.2], [937.3, -223.5], [928.5, -234.1], [919.4, -243.3], [925.0, -249.9]];
// the cut between the hill and the mountain, "deepened by hand" (P1): its bottom line after the survey, x z height
const CUT = [[919.9, -74.3, 25.3], [926.0, -85.7, 30.3], [929.4, -94.9, 35.3], [935.2, -103.6, 40.3], [942.2, -111.0, 45.3], [949.6, -118.6, 50.3], [956.2, -125.7, 55.3], [965.1, -134.5, 60.3], [977.4, -146.1, 65.3], [988.3, -148.7, 65.3], [1000, -168, 55], [1007, -190, 37], [1012, -206, 20]];
export const SINK = [[934.5, -222.5], 4.6, 1.7];   // the hollow in the terrace's N end with blocks round it (P1 fig. 8)
// the beds of the river face: [which bed, how far up in it 0-1, how strongly it stands out there]
export function bedAt(x, y, z, fbm) { const b = (y - 0.2 * (x * 0.883 + z * 0.469)) / 6.8 + (fbm(x * 0.03, z * 0.03, 2) - 0.5) * 1.1, i = Math.floor(b); return [i, b - i, sm(0.28, 0.46, fbm(x * 0.028 + i * 3.7, z * 0.028, 2))]; }
// the terraces: the ground stands h/2 higher just above an edge and h/2 lower just below it, fading out over some 12 m, so that slope becomes wall and level. Where the wall has
// fallen (all of it but the "steep" stretches, today) the step is a bank some 10 m wide that can be climbed; a standing wall has its step just behind its face, so that the ground's coarse mesh stays inside it
const BACK = [[944, -140], [962, -205], [930, -262], [900, -290]], ED = Object.values(EDGES).map((e) => ({ ...e, ring: [...e.pts, ...BACK], bx: [Math.min(...e.pts.map((p) => p[0])) - 24, Math.min(...e.pts.map((p) => p[1])) - 24, Math.max(...e.pts.map((p) => p[1])) + 24] }));
function steps(x, z, whole) {
  let y = 0; for (const e of ED) { if (x < e.bx[0] || z < e.bx[1] || z > e.bx[2]) continue; const s = seg(e.pts, x, z); if (s.d > 24) continue; const h = mix(e.h[s.k], e.h[s.k + 1], s.t), u = s.k + s.t, up = inside(e.ring, x, z) ? 1 : -1; let st = 1; if (!whole) { st = 0; for (const [a, b] of e.steep) st = Math.max(st, sm(0.12, 0, Math.max(a - u, u - b))); }
    const P = e.pts, n = P.length - 1, along = Math.min(Math.hypot(x - P[0][0], z - P[0][1]), Math.hypot(x - P[n][0], z - P[n][1])), ends = sm(0, 4, along) * (s.k === 0 && s.t === 0 || s.k === n - 1 && s.t === 1 ? 0 : 1); const q = up * s.d - 0.75 * st, d = Math.abs(q); y += Math.sign(q) * h / 2 * sm(0, mix(5, 0.7, st), d) * Math.exp(-Math.max(0, d - 1) / 7) * ends; }
  return y;
}
// dS: how far behind the foot of the cliffs (metres; gorge/plan.js rockS), whole: the year 270 (no fallen stone against the walls)
export function hillY(x, z, y0, dS, fbm, whole) {
  const e = Math.min(x - HILL[0], HILL[1] - x, z - HILL[2], HILL[3] - z), w = sm(0, 14, e) * sm(3, 13, dS); if (w <= 0) return y0; let y = y0;
  const c = seg(CUT, x, z); y = Math.min(y, mix(CUT[c.k][2], CUT[c.k + 1][2], c.t) + Math.max(0, c.d - 2.5) * (x + z * -0.55 > 1060 ? 0.95 : 1.25));
  // the survey's contours, with the terraces' steps cut into them
  const [sy, s0] = surveyed(x, z), sw = s0 * sm(0, 34, HILL[3] - z); if (sw > 0) y = mix(y, sy + steps(x, z, whole), sw);   // (towards the S end back to the 30 m data, some 10 m lower there)
  const t = inside(TERRACE, x, z) ? 1 : 0;
  // the river side: beds of rock dipping to the NW, each a step with rubble lying on it (q03, P1 fig. 8)
  const fw = sm(60, 40, dS) * sm(880, 905, x) * (1 - t) * sm(67, 61, y); if (fw > 0) { const [i, f, on] = bedAt(x, y, z, fbm); y += (sm(0.52, 0.8, f) - f) * 6.8 * 0.92 * on * fw; }
  // the slopes: old terraces and heaps of fallen wall
  y += ((fbm(x * 0.07, z * 0.07 + 9, 3) - 0.5) * 2.2 + (fbm(x * 0.33, z * 0.33, 2) - 0.5) * 0.55) * (1 - t) * (whole ? 0.5 : 1);
  const k = Math.hypot(x - SINK[0][0], z - SINK[0][1]) / SINK[1]; if (k < 1.4) y -= SINK[2] * sm(1.3, 0.5, k);
  return mix(y0, y, w);
}
// how thick loose stone lies on the hill, 0-1; `near` a wall more
export const SKIRT = [708, 1004, -336, -100];   // the hill with its foot, down to the Kazerun road
export const onSkirt = (x, z) => x > SKIRT[0] && x < SKIRT[1] && z > SKIRT[2] && z < SKIRT[3];
// (thick on the terraces and round the citadel, where the walls came down: f248, q01)
const HEART = [[838, -250], [866, -262], [905, -262], [940, -238], [972, -180], [962, -150], [938, -128], [905, -122], [872, -146], [858, -178], [846, -214]];
export function rubbleAt(x, z, fbm) { const hd = inside(HEART, x, z) ? 1 : sm(16, 0, seg(HEART, x, z, true).d); return Math.max(hd * (0.42 + 0.5 * sm(0.36, 0.58, fbm(x * 0.09 + 4, z * 0.09, 2))), slopeRubble(x, z, fbm)); }
function slopeRubble(x, z, fbm) { return sat(0.35 + (fbm(x * 0.045 + 2, z * 0.045, 3) - 0.45) * 2.6) * (0.35 + 0.65 * sm(SKIRT[0], SKIRT[0] + 130, x)) * sm(SKIRT[3] + 6, SKIRT[3] - 10, z); }
