// The measured plan of the castle, in one place: every other file reads its positions from here.
// Source: the published plan (places/falak-ol-aflak/NOTES.md, "The plan"), read in the drawing's own pixels at 7.0 to the
// metre and turned into metres; it fits the mapped outline to 1-4 m at a scale of 1.0006, and two photos to 3-8 pixels.
// Plan frame: x along the castle's length (the drawing's right), z across it (the drawing's down), origin at the pool of
// the first court. Heights: metres over the first court's paving; the scene puts that at y = G0 above the park.
import { Vector3 } from 'three';

export const G0 = 19;                       // the first court above the park
export const px = (x, y) => [(x - 235) / 7, (y - 254) / 7];
// plan -> scene: turned so that the classic photo's camera looks along -z, the great tower's axis at (0, 6)
export const RX = [-0.6763, -0.7366], RZ = [0.7366, -0.6763];   // the plan's x and z axes in the scene's (x, z)
const O8 = px(106.5, 83);
export const toScene = (x, z) => { const a = x - O8[0], b = z - O8[1]; return [a * RX[0] + b * RZ[0], 6 + a * RX[1] + b * RZ[1]]; };
export const toPlan = (sx, sz) => { const a = sx, b = sz - 6; return [O8[0] + a * RX[0] + b * RX[1], O8[1] + a * RZ[0] + b * RZ[1]]; };
export const S = (x, y) => toScene(...px(x, y));              // straight from the drawing's pixels
export const V = (x, y, h) => { const [a, b] = S(x, y); return new Vector3(a, h, b); };
export const TURN = Math.atan2(RX[1], RX[0]);

export const H = { gate: -4.6, court1: 0, court2: 1.9, floor: 2.6, roofLow: 4.6, roof: 6.5 };

// the eight towers (their numbers on the plan): centre, radius at the foot and under the merlons, foot and merlon tops
export const TOWERS = [
  { id: 1, c: [101, 328], r0: 9.2, r1: 7.6, foot: -8.4, top: 6.2 },
  { id: 2, c: [238, 430], r0: 10.0, r1: 8.5, foot: -9.5, top: 6.2 },
  { id: 3, c: [488, 500], r0: 7.0, r1: 5.6, foot: -11, top: 7.7 },
  { id: 4, c: [690, 413], r0: 7.0, r1: 5.6, foot: -11, top: 7.7 },
  { id: 5, c: [716, 236], r0: 6.0, r1: 4.8, foot: -9.5, top: 7.7 },
  { id: 6, c: [585, 150], r0: 4.6, r1: 3.5, foot: -8.5, top: 7.7 },
  { id: 7, c: [245, 47], r0: 5.0, r1: 3.3, foot: -9.6, top: 7.3 },
  { id: 8, c: [106.5, 83], r0: 9.35, r1: 5.15, foot: -9.7, top: 7.6 },
];
// the outer walls between the towers, each a line of drawing points; top: of the merlons; foot: where the ground meets it
export const WALLS = [
  { id: '8-7', p: [[138, 72], [234, 62.7]], top: 5.7, foot: -9 },
  { id: '7-6', p: [[268, 50], [290, 72], [318, 88], [345, 95], [400, 105], [470, 127], [566, 141]], top: 7.7, foot: -8 },
  { id: '6-5', p: [[603, 149], [640, 168], [700, 195], [728, 208]], top: 7.7, foot: -8.5 },
  { id: '5-4', p: [[702, 262], [701, 380]], top: 7.7, foot: -10 },
  { id: '4-3', p: [[676, 443], [527, 482]], top: 7.7, foot: -11 },
  { id: '3-2', p: [[453, 509], [407, 492], [289, 455]], top: 7.7, foot: -10.5 },
  { id: '2-1', p: [[176, 408], [126, 374], [90, 379]], top: 6.0, foot: -9 },
  { id: 'gate', p: [[60, 282.5], [92, 267.5], [125, 252]], top: 6.2, foot: H.gate },
  { id: 'curtain', p: [[125, 252], [145, 212], [145, 141]], top: 5.6, foot: H.gate },
  { id: '8-in', p: [[145, 141], [128, 116]], top: 5.8, foot: H.gate },
];
// the castle's outline (walls and tower rims), for what is inside and what is outside
export const OUTLINE = (() => {
  const o = [], arc = (i, a0, a1) => { const t = TOWERS[i - 1], n = 9; for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180, r = (t.r0 + t.r1) / 2 * 7; o.push([t.c[0] + Math.cos(a) * r, t.c[1] + Math.sin(a) * r]); } };
  arc(8, 80, 335); arc(7, 160, 355); o.push(...WALLS[1].p.slice(1)); arc(6, 200, 345); o.push(...WALLS[2].p.slice(1, 3)); arc(5, 285, 445);
  o.push(...WALLS[3].p); arc(4, 300, 470); o.push(...WALLS[4].p); arc(3, 5, 175); o.push(...WALLS[5].p); arc(2, 30, 190); o.push(...WALLS[6].p.slice(1, 2)); arc(1, 100, 225); o.push([125, 252], [145, 212], [145, 141]);
  return o.map((p) => S(...p));
})();
export function polyDist(P, x, z) {   // signed distance to a closed polygon: negative inside
  let d = 1e18, inn = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ax = P[j][0], az = P[j][1], bx = P[i][0], bz = P[i][1], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    const u = x - ax - ex * t, v = z - az - ez * t, q = u * u + v * v; if (q < d) d = q;
    if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn;
  }
  d = Math.sqrt(d); return inn ? -d : d;
}

// the approach, in the scene's metres [x, z, height over the first court]: from the park up along the long retaining wall,
// round, up the paved road to the hairpin at the great gate tower's foot, back up the landing and up the ramp to the gate
export const ROAD = [[-62, 13, -19.4], [-40.6, 24, -19.6], [-22.8, 34.6, -19.2], [-6, 45, -16.4], [10.4, 55, -13.4], [15.6, 52.5, -12.9], [18.4, 47, -12.4], [23.5, 33, -11.2], [29.5, 22, -9.9], [35, 14, -8.8], [36.2, 8.5, -8.1], [32, 4.6, -7.4], [24, 4.6, -6.6], [16, 7, -5.7], [10, 7, -5.0]];
export const ROADW = [1.7, 1.7, 1.7, 1.7, 1.8, 2.2, 2.6, 3.4, 3.8, 3.8, 3.4, 2.8, 2.6, 2.8, 3.0];   // half widths
export const GATE = S(103, 262.3);                 // the middle of the gate's sill
// the paved yard in the angle of the walls before the gate
export const YARD = [S(142, 141), S(142, 211), S(123, 249), S(92, 265), S(84, 252), [16, 9.6], [6, 10], S(131, 118)];

// the same distance to the outline, read from a grid made on first use (0.75 m cells): fast enough for every vertex
let GR = null;
const GB = { x0: -66, z0: -112, nx: 172, nz: 190, c: 0.75 };
export function outDist(x, z) {
  const fx = (x - GB.x0) / GB.c, fz = (z - GB.z0) / GB.c;
  if (fx < 0 || fz < 0 || fx >= GB.nx - 1 || fz >= GB.nz - 1) return polyDist(OUTLINE, x, z);
  if (!GR) { GR = new Float32Array(GB.nx * GB.nz); for (let j = 0; j < GB.nz; j++) for (let i = 0; i < GB.nx; i++) GR[j * GB.nx + i] = polyDist(OUTLINE, GB.x0 + i * GB.c, GB.z0 + j * GB.c); }
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * GB.nx + i;
  return (GR[k] * (1 - u) + GR[k + 1] * u) * (1 - v) + (GR[k + GB.nx] * (1 - u) + GR[k + GB.nx + 1] * u) * v;
}
