// The plan of Dur-Untash in the scene's frame (metres; the ziggurat's centre is 0,0; +x south-east, +z south-west), read off
// the excavation's site plan laid over the satellite picture and fitted to map corners (NOTES.md#plan; near the ziggurat good
// to about a metre or two, by the outer wall 5-15 m). Data only: walls, gates, buildings' places.

// the ring wall round the ziggurat's courts (its middle line), from the north corner round by the east; and the hollow it and
// the north-west temples enclose, which lies about 1.6 m below the plain
export const RING = [[-66, -48], [-58, -57], [-48, -68], [-39, -76], [-30, -81.5], [-18, -84], [0, -84.5], [18, -84], [30, -80.5], [40, -75], [48, -68], [56, -58], [64, -48], [70, -42], [76, -22], [81, -5], [84, 15], [84, 32], [72, 45], [60, 58], [50, 68], [44, 71.5], [20, 73], [-20, 72.5], [-60, 70.5], [-70, 69]];
export const HOLLOW = [...RING, [-76, 82], [-96, 64], [-101, 30], [-101, -34], [-96, -66], [-72, -66]];
export const PLAIN = 1.6;     // the plain round it stands this much above the court
export const RING_GATES = [   // where the ring wall opens: at a point, how wide, towers or not
  { id: 'ne', at: [0, -84.5], w: 3.2, tower: 3.5 }, { id: 'royal', at: [84, 23.5], w: 4.2, tower: 6.5 }, { id: 'e', at: [67, -45], w: 2.4, tower: 2 },
  { id: 'sw1', at: [-14, 72.6], w: 2.4, tower: 0 }, { id: 'sw2', at: [8, 73], w: 2.4, tower: 0 }, { id: 's', at: [57, 61], w: 2.4, tower: 0 }, { id: 'n', at: [-61, -53.6], w: 2.2, tower: 0 },
];
// the wall of the holy quarter (temenos): its middle line, gates; `gone` stretches are lost today
export const TEMENOS = [[-216, -150], [-210, -157], [-195, -160], [-120, -178], [-40, -196], [25, -205], [110, -203], [190, -202], [205, -199], [215, -190], [220, -176], [220, -120], [215, -60], [210, 20], [205, 68], [207, 110], [203, 142], [190, 161], [160, 170.5], [110, 181], [60, 192], [10, 189], [-60, 184], [-150, 178], [-225, 174], [-231, 150], [-228, 80], [-222, -20], [-218, -100]];
export const TEMENOS_GATES = [{ id: 'temenos-ne', at: [25, -205], w: 4, tower: 6 }, { id: 'royal-passage', at: [219, -121], w: 4.5, tower: 9 }, { id: 'susa', at: [10, 189], w: 4, tower: 6 }];
// the outer wall of the city, about 4.6 km round (from the map); gates
export const OUTER = [[-213, -345], [-239, -287], [-312, -229], [-385, -213], [-408, -205], [-450, -119], [-457, -36], [-447, 54], [-422, 225], [-374, 375], [-339, 418], [-295, 427], [-142, 438], [15, 444], [251, 447], [353, 415], [476, 353], [589, 290], [651, 227], [692, 173], [742, 71], [753, -1], [763, -75], [759, -207], [733, -319], [682, -456], [642, -524], [547, -531], [465, -516], [395, -474], [328, -447], [207, -434], [155, -409], [20, -385], [-110, -365]];
export const OUTER_GATES = [{ id: 'royal-gateway', at: [728, -332], w: 5, tower: 9 }];

// buildings: place of a corner (or the middle), turn in degrees (x towards z). What is in them: temples.js, palaces.js
export const SITES = {
  napirisha: { at: [-85, -60], rot: 15 }, kiririsha: { at: [-98, -62], rot: 0 },
  east: { at: [120, -192], rot: 7 }, hishmitik: { at: [-104, -164], rot: -9 },
  royalTemple: { at: [93, 30], rot: 4 }, west: { at: [-90, 82], rot: 5 }, nurKiprat: { at: [205, -15], rot: 0 },
  palace1: { at: [444, -261], rot: -22.7 }, palace2: { at: [380, -427], rot: -24 }, palace3: { at: [599, -473], rot: -24 }, nusku: { at: [590, -80], rot: -4 },
  reservoir: { at: [-418, 170], rot: 0 },
};
// pads levelled for buildings far from the ziggurat: x, z, radius
export const PADS = [[485, -250, 62], [430, -390, 78], [637, -440, 78], [610, -45, 46], [-420, 170, 34], [728, -332, 34], [500, 560, 30], [300, -160, 60]];
// paved ways of the old city: [from, ..., to], width
export const WAYS = [
  { id: 'procession', line: [[728, -332], [600, -300], [470, -170], [340, -135], [219, -121], [150, -60], [112, 0], [90, 23.5]], w: 7 },
  { id: 'to-ne-gate', line: [[96, 20], [92, -60], [50, -150], [25, -205]], w: 4.5 },
  { id: 'north-east', line: [[25, -200], [8, -130], [0, -88]], w: 4 },
  { id: 'susa-way', line: [[10, 189], [4, 130], [8, 76]], w: 4.5 },
  { id: 'east-temples', line: [[150, -60], [158, -110], [165, -150]], w: 3.5 },
  { id: 'west-temple', line: [[-82, 105], [-40, 92], [-14, 76]], w: 3 },
];
export const TRACK = [[318, -152], [250, -90], [150, 10], [112, 62], [96, 118], [60, 140], [14, 110], [12, 78]];   // today's visitors' path from the car park

const seg = (P, i) => [P[i], P[(i + 1) % P.length]];
export function inside(P, x, z) { let c = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) if ((P[a][1] > z) !== (P[b][1] > z) && x < P[b][0] + (P[a][0] - P[b][0]) * (z - P[b][1]) / (P[a][1] - P[b][1])) c = !c; return c; }
// the nearest point on a line of points: { d, x, z, t (metres along) }
export function nearest(P, x, z, closed = false) {
  let best = { d: 1e9 }, run = 0; const n = closed ? P.length : P.length - 1;
  for (let i = 0; i < n; i++) { const [a, b] = seg(P, i), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L))), px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(x - px, z - pz); if (d < best.d) best = { d, x: px, z: pz, t: run + t * L, i }; run += L; }
  return best;
}
