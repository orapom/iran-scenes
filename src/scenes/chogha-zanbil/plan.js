// The plan of Dur-Untash in the scene's frame (metres; the ziggurat's centre is 0,0; +x south-east, +z south-west), read off
// the excavation's site plan laid over the satellite picture and fitted to map corners (NOTES.md#plan; near the ziggurat good
// to about a metre or two, by the outer wall 5-15 m). Data only: walls, gates, buildings' places.

// the ring wall round the ziggurat's courts (its middle line), from the north corner round by the east; and the hollow it and
// the north-west temples enclose, which lies about 1.6 m below the plain
export const RING = [[-64, -47.5], [-50, -64.3], [-38.9, -73.6], [-27.8, -80.5], [-13.9, -82.8], [0, -82.9], [18, -82.4], [29.2, -80.3], [40.3, -75.4], [50.7, -69.9], [57.6, -59.4], [66, -47], [68.1, -41.4], [75.7, -19.2], [81.2, 0.3], [84, 15.6], [84, 32], [76.4, 42.6], [61.1, 57.9], [50.7, 68.3], [43.7, 71.4], [20, 72.6], [-20, 72.5], [-50, 70.4], [-60, 68.6], [-69.6, 68.1]];
// the thickened stretch of its south-west side: an open bay with a bench opposite the stair, closed behind, and on both sides long rooms that are entered at
// their far ends (plan; photos f73 and, printed the wrong way round, w37): [from x, to x, the opening's middle, its width]
export const BLOCK = { x0: -22.4, x1: 32, z1: 77 };
export const BAYS = { 'bench-a': [-19.7, -4.3, -15.2, 3.4], bay: [-1, 2.7, 0.85, 3.7], 'bench-b': [4.7, 16, 14.1, 3.6], 'bench-c': [18.2, 27.2, 21.7, 1.3] };
const SW = RING.findIndex((p) => p[0] === 20);
export const HOLLOW = [...RING.slice(0, SW), ...Object.values(BAYS).reverse().flatMap(([a, b]) => [[b, 72.4], [b, 76.3], [a, 76.3], [a, 72.4]]), ...RING.slice(SW + 1), [-71, 72.6], [-74.5, 75.6], [-80, 76.4], [-86, 76], [-91.5, 72.6], [-95.5, 66], [-99, 54], [-101, 30], [-101, -34], [-96, -66], [-72, -66]];
export const PLAIN = 1.6;     // the plain round it stands this much above the court
export const RING_GATES = [   // where the ring wall opens: at a point, how wide, towers or not
  { id: 'ne', at: [-2.5, -82.9], w: 3.2, tower: 3.5 }, { id: 'royal', at: [84, 25.9], w: 4.2, tower: 6.5 }, { id: 'e', at: [67, -44.3], w: 2.4, tower: 2 },
  { id: 's', at: [73.3, 45.7], w: 1.9, tower: 0 }, { id: 'n', at: [-58, -54.6], w: 2.2, tower: 0 },
...Object.entries(BAYS).map(([id, [a, b, x, w]]) => ({ id, at: [x, 72.5], w, tower: 0, room: [a, b] })),   // (into the rooms, on the level of the court)
];
// the wall of the holy quarter (temenos): its middle line, gates; `gone` stretches are lost today
export const TEMENOS = [[-215.2, -148.7], [-211.5, -153.3], [-204.7, -155.8], [-194.8, -159.8], [-167.2, -167.7], [-149.7, -173.4], [-129.8, -177.4], [-104.8, -183.3], [-79.8, -186.2], [-50.1, -192.1], [0.2, -202.2], [60.0, -202.5], [100.0, -201.0], [150.0, -199.9], [187.9, -200.4], [199.7, -198.5], [207.5, -194.8], [214.3, -189.2], [218.7, -180.7], [219.9, -171.0], [217.9, -123.0], [214.4, -101.0], [211.7, -34.0], [206.7, 32.0], [204.3, 66.0], [206.0, 110.0], [203.0, 142.0], [190.0, 161.0], [152.5, 174.3], [109.9, 182.4], [60.0, 192.2], [10.0, 189.3], [-60.0, 183.8], [-150.0, 177.8], [-224.6, 173.5], [-229.6, 149.9], [-226.4, 80.1], [-220.8, -19.9], [-216.7, -99.9]];
// a thinner wall along the inside of its south-east stretch
export const INNER = [[202, -109], [201.4, -40], [199.4, 0], [197.2, 50]];
// a low line outside the north-western temples, following the edge of the sunken courts, broken in places: read off the plan (NOTES.md#courts)
export const EDGE = [[[-95.3, -48.1], [-100.6, -34.3], [-103.6, -25], [-105.2, -19.4], [-106.1, -6.5], [-106.6, 3.7]], [[-104.5, 14], [-105.2, 19], [-105.9, 25], [-106.4, 35.2]], [[-106.8, 39], [-107.3, 44.4], [-108, 53]], [[-108.7, 60], [-108.9, 71.3]]];
export const TEMENOS_GATES = [{ id: 'temenos-ne', at: [25.8, -202.3], w: 4.2, tower: 6.2, deep: 16.4, off: 1.6 }, { id: 'royal-passage', at: [217.8, -121.4], w: 2.6, tower: 7, deep: 16, off: 1 }, { id: 'nur-kiprat', at: [212.4, -42.4], w: 10.8, bare: true }, { id: 'susa', at: [9.6, 189.3], w: 3, tower: 5.8, deep: 16.4, off: 1.8 }];
// two walls that run out from the Susa gate, either side of its road (on the plan; [x, from z, to z, thickness])
export const OUTWORKS = [[4.9, 195, 205.2, 2.6], [13.3, 195, 212.8, 2]];
// the outer wall of the city, about 4.6 km round (from the map); gates
export const OUTER = [[-213, -345], [-239, -287], [-312, -229], [-385, -213], [-408, -205], [-450, -119], [-457, -36], [-447, 54], [-422, 225], [-374, 375], [-339, 418], [-295, 427], [-142, 438], [-100, 442.2], [-51, 447], [5, 452.9], [54, 455.3], [113, 455.7], [203, 454], [251, 447], [353, 415], [476, 353], [589, 290], [651, 227], [692, 173], [742, 71], [753, -1], [763, -75], [759, -207], [733, -319], [682, -456], [642, -524], [547, -531], [465, -516], [395, -474], [328, -447], [207, -434], [155, -409], [20, -385], [-110, -365]];
export const OUTER_GATES = [{ id: 'royal-gateway', at: [728, -332], w: 5, tower: 9 }];

// buildings: place of a corner (or the middle), turn in degrees (x towards z). What is in them: temples.js, palaces.js
export const SITES = {
  napirisha: { at: [-85, -60], rot: 15 }, kiririsha: { at: [-98, -62], rot: 0 },
  east: { at: [120, -192], rot: 7 }, hishmitik: { at: [-104, -164], rot: -9 },
  royalTemple: { at: [93, 30], rot: 4 }, west: { at: [-89.2, 78.9], rot: 6.8 }, nurKiprat: { at: [213.6, -42.4], rot: 2 },
  palace1: { at: [444, -261], rot: -22.7 }, palace2: { at: [380, -427], rot: -24 }, palace3: { at: [601.5, -474.6], rot: -21 }, palace1n: { at: [426, -291], rot: -22.7 }, piers: { at: [626, -352], rot: -24 }, nusku: { at: [590, -80], rot: -4 },
  eastHouse: { at: [184, -25], rot: -2.5 },
  northHouse: { at: [-377.9, -116.6], rot: -30.6 }, northStore: { at: [-357.4, -183.4], rot: -9.6 },
  reservoir: { at: [-418, 170], rot: 0 },
};
// pads levelled for buildings far from the ziggurat: x, z, radius
export const PADS = [[485, -250, 62], [430, -390, 78], [637, -440, 78], [645, -330, 36], [610, -45, 46], [-420, 170, 34], [728, -332, 34], [500, 560, 30], [300, -160, 60], [-366, -120, 34], [-349, -181, 19]];
// paved ways of the old city: [from, ..., to], width
export const WAYS = [
  { id: 'procession', line: [[728, -332], [600, -300], [470, -170], [340, -135], [217.8, -121.4], [150, -60], [112, 0], [90, 25.9]], w: 7 },
  { id: 'to-ne-gate', line: [[96, 20], [92, -60], [50, -150], [25.8, -202.3]], w: 4.5 },
  { id: 'north-east', line: [[25.8, -200], [4, -130], [-2.5, -86]], w: 4 },
  { id: 'susa-way', line: [[10, 189], [22, 130], [48, 92], [70, 70], [78, 50]], w: 4.5 },
  { id: 'east-temples', line: [[150, -60], [158, -110], [165, -150]], w: 3.5 },
  { id: 'west-temple', line: [[-82, 105], [-40, 92], [20, 92], [48, 92]], w: 3 },
];
export const TRACK = [[318, -152], [250, -90], [150, 10], [114, 46], [96, 57], [82, 54], [76, 48.4]];   // today's visitors' path from the car park (its way round to the south doorway is inferred)

const seg = (P, i) => [P[i], P[(i + 1) % P.length]];
export function inside(P, x, z) { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > z) !== (P[b][1] > z) && x < P[b][0] + (P[a][0] - P[b][0]) * (z - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; }
// the nearest point on a line of points: { d, x, z, t (metres along) }
export function nearest(P, x, z, closed = false) {   // (asked some hundred thousand times while the land is made: the lengths once, one root at the end)
  const S = (closed ? CLOSED : OPEN).get(P) || lengths(P, closed); let m = 1e18, I = -1, T = 0, X = 0, Z = 0;
  for (let i = 0, k = 0; k < S.length; i++, k += 6) { const t = Math.min(1, Math.max(0, ((x - S[k]) * S[k + 2] + (z - S[k + 1]) * S[k + 3]) / S[k + 4])), px = S[k] + S[k + 2] * t, pz = S[k + 1] + S[k + 3] * t, d = (x - px) * (x - px) + (z - pz) * (z - pz); if (d < m) { m = d; I = i; T = t; X = px; Z = pz; } }
  const k = I * 6; return { d: Math.hypot(x - X, z - Z), x: X, z: Z, t: S[k + 5] + T * Math.sqrt(S[k + 4]), i: I };
}
const OPEN = new WeakMap(), CLOSED = new WeakMap();
function lengths(P, closed) {
  const n = closed ? P.length : P.length - 1, S = new Float64Array(n * 6); let run = 0;
  for (let i = 0; i < n; i++) { const [a, b] = seg(P, i), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); S.set([a[0], a[1], dx, dz, L * L, run], i * 6); run += L; }
  (closed ? CLOSED : OPEN).set(P, S); return S;
}

// where one line of points first crosses another
export function crossing(P, Q) {
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j + 1 < Q.length; j++) { const [a, b] = [P[i], P[i + 1]], [c, d] = [Q[j], Q[j + 1]], r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = r[0] * s[1] - r[1] * s[0], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / k, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [a[0] + r[0] * t, a[1] + r[1] * t]; }
  return null;
}
