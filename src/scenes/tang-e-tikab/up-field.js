// The valley upstream of the narrow slot (x over 226): its two branches, a side gully or two, the open hollow between them and the hill with the ruined
// enclosure, as heights. The lines were read off the satellite picture (10 m grid, about 2 m): the black lines at the foot of the shaded slopes are the
// beds. How high the beds lie is inference: they start at the slot's upper end (y 57) and must stay under the elevation model, whose 30 m samples smooth a
// narrow gorge away (NOTES.md "Upstream valley").
import { dem, polyDist } from './field.js';
import { vn3, smooth, lerp } from './noise.js';

export const UP = { x0: 240, x1: 464, z0: -160, z1: 160 };   // the block of its own rock mesh (bake/bake-rock.mjs, rock-up-data.js)
// [x, z, y of the bed, half its width, height of the cliff at its south foot and at its north foot, slope above them, south and north]
export const BRANCH_S = [[206, -75.2, 54.5, 4.2, 26, 22, 0.8, 0.7], [224, -70.8, 58.6, 4.2, 24, 20, 0.85, 0.6], [238, -64.5, 63.3, 3.6, 20, 16, 0.85, 0.6], [250, -58.5, 69, 3, 14, 12, 0.85, 0.7], [262, -47, 76.5, 2.2, 10, 9, 0.9, 0.8], [275, -32.5, 86, 1.9, 8, 8, 0.9, 0.8], [287, -19, 96, 2.2, 8, 7, 0.9, 0.6], [295, -6, 105, 2.4, 6, 4, 0.8, 0.5], [303, 9, 114.5, 2.6, 6, 3.5, 0.75, 0.45], [311, 21, 123, 3, 7, 4, 0.75, 0.4], [321, 17.5, 130, 2.6, 6, 4, 0.6, 0.35], [332, 15.5, 136, 2.4, 5, 3.5, 0.55, 0.3], [346, 20, 142.5, 2.4, 4, 3, 0.5, 0.3], [364, 28, 149.5, 2.6, 2.5, 2, 0.45, 0.25], [385, 32.5, 155.5, 3, 1.5, 1, 0.4, 0.25], [404, 42, 160.5, 3.5, 0.8, 0.6, 0.35, 0.2], [430, 48, 165, 4, 0.5, 0.4, 0.3, 0.2], [456, 36, 169, 4, 0.2, 0.2, 0.3, 0.2]];
export const BRANCH_N = [[245, -61.5, 66.6, 2.4, 8, 14, 0.8, 0.7], [256, -69, 73.5, 2.4, 6, 12, 0.7, 0.7], [268, -76, 82, 2.2, 6, 10, 0.6, 0.7], [284, -82, 92, 2.4, 6, 9, 0.6, 0.7], [300, -92, 102, 2.6, 5, 8, 0.5, 0.6], [318, -103, 113, 2.8, 4, 8, 0.5, 0.6], [336, -112, 122.5, 3, 4, 8, 0.5, 0.6], [356, -118, 131.5, 3, 4, 8, 0.5, 0.6], [378, -122, 140, 3, 6, 8, 0.6, 0.6], [396, -126, 146.5, 4, 10, 10, 0.8, 0.8], [408, -135, 149.5, 6, 16, 14, 1.2, 1], [430, -146, 153, 7, 20, 16, 1.4, 1.1], [462, -150, 158, 7, 20, 16, 1.4, 1.1]];
const GULLIES = [[[287, -20, 97, 1, 5, 5, 0.9, 0.9], [288, -31, 106, 1, 5, 5, 0.9, 0.9], [292, -45, 116, 0.9, 3, 3, 0.7, 0.7], [301, -60, 125, 0.7, 1.5, 1.5, 0.6, 0.6], [314, -72, 134, 0.5, 0.8, 0.8, 0.6, 0.6]], [[269, -75, 83, 0.8, 6, 6, 1.1, 1.1], [271, -62, 91, 0.8, 4, 4, 1, 1], [273, -50, 99, 0.6, 1.5, 1.5, 0.9, 0.9]]];
// steps in the slopes: dark lines on the picture, a cliff each; the ground on the line's right-hand side (south of a line running east) stands higher [line, height]
const BENCHES = [[[[214, 0], [238, -1], [256, -8], [270, 3], [284, 18], [299, 21], [310, 28.5], [326, 36]], 6], [[[404, -124], [398, -104], [404, -90], [396, -74], [391, -58]], -6], [[[340, 56], [365, 66], [392, 73], [420, 77], [450, 82]], 3.2]];
// the pale track on the saddle, as the picture shows it
export const TRACK = [[386, 31], [396, 33.4], [405, 41], [418, 46], [430, 48], [444, 43.4], [454, 35.5], [461, 26.5]];
// bare brown earth: the saddle, the inside of the enclosure
const EARTH = [[[384, -34], [430, -40], [452, -6], [462, 18], [440, 34], [412, 34], [392, 14]], [[344, 84], [356, 76], [404, 84], [448, 88], [438, 124], [408, 150], [390, 156], [372, 140]]];
// the enclosure on the hill, read on the picture with a 10 m grid [x, z]; it may be the fort of the national list, no source says so
export const RUIN = {
  outer: [[404, 82], [388, 80.2], [371, 78], [355, 73.2], [344, 82], [333.5, 90.5], [337, 98], [341.5, 108], [351, 121], [357.5, 129.5], [369, 144.5], [377.5, 155.5], [388, 159], [396, 158.8], [409, 153.6], [419, 144.4], [430, 135.2], [441, 126], [446, 110], [450, 97], [450.6, 85]],
  inner: [[385, 85.6], [375, 93.6], [371, 98], [378, 106], [384, 114], [393, 122], [400.5, 131], [406, 142.6], [409, 152.6]], innerE: [[404, 82.2], [410, 89.4], [416, 97.6], [416.4, 103], [408, 110], [400, 116]], cross: [[364, 98], [374, 111], [385.5, 125.6]], annex: [[451.5, 86], [459.5, 91.6], [464, 99]],
};

const S = { d: 0, a: 1, y: 0, w: 1, cs: 0, cn: 0, ts: 1, tn: 1 };
// nearest place on a branch: how far (a: the side, + south), its bed and its slopes there
export function along(L, x, z, o = S) {
  let m = 1e18, k = 0, t = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), ex = x - a[0] - q * dx, ez = z - a[1] - q * dz, e = ex * ex + ez * ez; if (e < m) { m = e; k = i; t = q; o.a = dx * (z - a[1]) - dz * (x - a[0]) >= 0 ? 1 : -1; o.px = a[0] + q * dx; o.pz = a[1] + q * dz; } }
  const a = L[k], b = L[k + 1], g = (i) => a[i] + (b[i] - a[i]) * t; o.d = Math.sqrt(m); o.s = k + t; o.y = g(2); o.w = g(3); o.cs = g(4); o.cn = g(5); o.ts = g(6); o.tn = g(7); return o;
}
const side = (o, x, z) => { const s = o.a > 0 ? 1 : 0, w = o.w * (1 + 0.16 * vn3(x * 0.16, 3, z * 0.16)), c = s ? o.cs : o.cn, r = 1.2 + 0.09 * c, e = o.d - w; return e < 0 ? o.y : o.y + c * smooth(0, r, e) + (s ? o.ts : o.tn) * Math.max(0, e - r * 0.6); };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
const bench = (L, h, x, z) => { let m = 1e18, sg = 1, s = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), ex = x - a[0] - q * dx, ez = z - a[1] - q * dz, e = ex * ex + ez * ez; if (e < m) { m = e; sg = dx * (z - a[1]) - dz * (x - a[0]) >= 0 ? 1 : -1; s = (i + q) / (L.length - 1); } } const d = Math.sqrt(m) * sg * Math.sign(h), H = Math.abs(h) * smooth(0, 0.12, s) * smooth(1, 0.88, s); return H * (smooth(-0.6, 1.1, d + 0.5 * vn3(x * 0.3, 4, z * 0.3)) - 0.5) * smooth(26, 4, Math.abs(d)); };
const oS = { ...S }, oN = { ...S }, oG = { ...S };
// height, and into c: how much bare rock, how rough, how deep in a bed (0 .. 1)
export function upHeight(x, z, c) {
  along(BRANCH_S, x, z, oS); along(BRANCH_N, x, z, oN); let v = Math.min(side(oS, x, z), side(oN, x, z)), near = Math.min(oS.d, oN.d + (x < 252 ? 8 : 0));
  for (const G of GULLIES) { along(G, x, z, oG); if (oG.d < 24) { const g = side(oG, x, z); v = Math.min(v, g + 40 * smooth(14, 24, oG.d)); } }
  const edge = smooth(432, 456, x) + smooth(-142, -158, z) + smooth(142, 158, z); let top = dem(x, z) + 8 * smooth(64, 12, near) * smooth(360, 300, x) * smooth(60, 34, z) + 1.4 * vn3(x * 0.035, 2, z * 0.035); for (const [L, h] of BENCHES) top += bench(L, h, x, z);
  if (edge > 0) { const e = Math.min(1, edge); top = lerp(top, dem(x, z), e); v += 60 * e * e; }
  const h = smin(v, top, 3.5);
  if (c) {
    const slope = smooth(0.5, 6, top - v) , bed = Math.max(smooth(0.8, -0.4, oS.d - oS.w), smooth(0.8, -0.4, oN.d - oN.w)) * smooth(-1, 2, top - v), earth = Math.max(...EARTH.map((P) => smooth(6, -7, polyDist(P, x, z) + 5 * vn3(x * 0.09, 6, z * 0.09))));
    c.rock = Math.max(0.5 + 0.5 * slope - 0.32 * earth * (1 - slope), 0.16); c.rough = lerp(lerp(0.75, 0.95, slope), 0.3, earth * (1 - slope)); if (bed > 0) { c.rock = lerp(c.rock, 0.14, bed); c.rough = lerp(c.rough, 0.3, bed); } c.bed = bed; }
  return h - (c && c.bed ? 0.62 * c.bed : 0);
}
// the top of the gravel in the beds, which is laid over the rock's own mesh (up-bed.js)
export const upBedY = (o, x, z) => o.y - 0.26 + 0.34 * smooth(0.25, 0.95, o.d / o.w) + 0.10 * vn3(x * 0.45, 2, z * 0.45) + 0.05 * vn3(x * 1.4, 3, z * 1.4);
export const inUp = (x, z) => x >= UP.x0 && x <= UP.x1 && z >= UP.z0 && z <= UP.z1;
