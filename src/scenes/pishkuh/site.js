// Pishkuh's plan, traced by hand from satellite imagery (0.49 m a pixel) laid under a metre grid, and checked against
// the photos (places/pishkuh/NOTES.md, "Plan"). Metres: x east, z south; the origin is 35.26983 N, 59.18516 E,
// 1482.5 m above the sea; y is up from there.
import { heightAt } from './grid.js';

// ---- the water garden's axis: u runs down it (bearing 43 degrees), v to its right; its zero is the square pool's middle
export const AX = { o: [127, -30], a: [0.684, -0.7295], r: [0.7295, 0.684] };
export const axis = (u, v) => [AX.o[0] + AX.a[0] * u + AX.r[0] * v, AX.o[1] + AX.a[1] * u + AX.r[1] * v];
export const toAxis = (x, z) => { const dx = x - AX.o[0], dz = z - AX.o[1]; return [dx * AX.a[0] + dz * AX.a[1], dx * AX.r[0] + dz * AX.r[1]]; };

// ---- levels (metres from the origin's ground)
export const Y = { lookout: -6.9, plaza: -27.2, plazaLow: -35.2, yard: -37.6, terrace: -45.0, lot: -48.6, eye: 1.7 };
// the lookout: the upper garden's top wall, where the classic photographs are taken
export const LOOKOUT = [78, 57];

// ---- the memorial
export const KIOSK = [334, -138];
export const TERRACE = [[310, -131], [308.6, -124], [312, -118], [319, -115.5], [328, -117.5], [340, -127], [352, -137], [361, -146], [361.5, -153], [356, -159.6], [345, -160.5], [332, -159], [327, -151], [318, -143], [313, -137]];
export const PAVILION = [399, -156];
export const LOT = [[360, -141], [372, -138], [390, -143], [396, -148], [392, -158], [388, -170], [379, -171], [368, -160], [364, -153]];
// ---- the climber's square
export const ISLAND = { c: [266, -130], r: 8 };
export const SQUARE = [[236, -108], [258, -107], [284, -102.5], [305, -97], [310, -104.5], [300, -114], [296.5, -124], [292.6, -134], [292, -150], [299, -168], [292, -176], [276, -166], [258, -146], [240, -124]];
// ---- the promenade: brick paving between the road and the hill, with a runnel and three octagonal fountains
export const PROMENADE = [[293.5, -134], [300, -127], [297, -141], [302, -152], [313, -164], [326, -179], [334, -196], [350, -227], [367, -254], [357, -262], [346, -258], [334, -236], [319, -207], [306, -184], [299.5, -168], [292.5, -150]];
export const FOUNTAINS = [[316, -176], [326, -195], [334.5, -211]];
export const RUNNEL = [[315, -174], [348, -240]];
// ---- roads: centre lines
const main = [[122, -8], [131, -13], [140, -22], [150, -31], [170, -50], [190, -67], [206, -81], [225, -97], [246, -111], [268, -146], [285, -168], [300, -192], [318, -222], [335, -250], [352, -280], [362, -299], [400, -365], [440, -432], [475, -492], [505, -545], [540, -590], [562, -628], [571, -655]];
export const ROADS = [
  { id: 'main', w: 7.4, pts: main, kerb: 1 },
  { id: 'east', w: 7, pts: [[258, -112], [284, -107], [304, -100], [325, -88], [366, -55], [424, -20], [483, 6], [535, 28]] },
  { id: 'knoll', w: 7, y1: -48.6, pts: [[290, -106], [312, -101.5], [330, -101], [344, -108], [358, -121], [373, -131], [386, -143], [386, -156]] },
  { id: 'west', w: 7.5, pts: [[120, -13], [108, -30], [92, -55], [82, -75], [76, -100], [76, -125], [82, -150], [95, -168], [130, -196], [161, -234], [195, -293], [219, -351], [253, -439], [258, -478], [288, -536], [327, -570], [395, -600], [444, -639], [522, -702]], kerb: 1 },
  { id: 'upper', w: 9, pale: 1, pts: [[120, -13], [118, 8], [115, 45], [112, 90], [107, 118], [90, 137], [50, 143]] },
  { id: 'lane', w: 5.5, pale: 1, pts: [[116, 22], [106, 10], [94, 1], [80, -8], [62, -13.5], [40, -12], [14, -10]] },
  { id: 'back', w: 5, pale: 1, y0: -48.6, pts: [[381, -168], [394, -188], [408, -214], [424, -244], [452, -290], [470, -326]] },
  { id: 'ramp', w: 5, pale: 1, lin: [-45, -48.6], pts: [[357, -154.5], [361, -156.5], [375, -163]] },         // the terrace's way down to the car park
  { id: 'hillpath', w: 3.2, pale: 1, lin: [-50.4, -45], pts: [[326.5, -180.5], [334, -171.5], [342.6, -161], [343.4, -157.6]] },
  { id: 'link', w: 6, pts: [[356, -272], [372, -266], [390, -270], [420, -285], [452, -300]] },
];
export const CIRCLE = { c: [590, -690], r: 30 };       // the great roundabout at the park's gate: a lawn
// ---- bare lots
export const SANDLOT = [[142, -10], [163, -34], [184, -54], [202, -72], [206, -80], [204, -48], [197, -34], [172, -25], [160, -8], [152, 14], [134, 12]];
export const GRAVEL = [[84, -73], [108, -90], [150, -113], [176, -134], [178, -124], [164, -106], [150, -88], [130, -72], [104, -68]];
// ---- the upper water garden: terraces from its top wall down to the lane (u along g, from the lookout)
export const GARDEN = { o: LOOKOUT, a: [0.45, -0.893], r: [0.893, 0.45], w: 9, tiers: [[-5, 5, -6.9], [5, 11, -9.0], [11, 17, -11.0], [17, 24, -13.2]] };
export const gardenAt = (u, v) => [GARDEN.o[0] + GARDEN.a[0] * u + GARDEN.r[0] * v, GARDEN.o[1] + GARDEN.a[1] * u + GARDEN.r[1] * v];
export const POOL = { c: [52, 3], r: 5.2 };

// ---- helpers
export const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
export function segDist(x, z, a, b) { const vx = b[0] - a[0], vz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); }
// signed distance to a polygon: negative inside
export function polyDist(x, z, poly) { let d = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) d = Math.min(d, segDist(x, z, poly[j], poly[i])); return inPoly(x, z, poly) ? -d : d; }
// points every `step` metres along a line, rounded at its corners (Catmull-Rom)
export function along(pts, step = 2) {
  const out = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), m = Math.max(1, Math.round(L / step));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); }
  }
  out.push(pts[n - 1].slice()); return out;
}
// a polygon grown (d > 0) or shrunk by d metres, corners rounded a little by resampling
export function offset(poly, d, step = 1.5) {
  const P = along([...poly, poly[0]], step); P.pop(); let area = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) area += P[j][0] * P[i][1] - P[i][0] * P[j][1];
  const s = Math.sign(area), n = P.length;
  return P.map((p, i) => { const a = P[(i + n - 2) % n], b = P[(i + 2) % n], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1; return [p[0] + tz / l * d * s, p[1] - tx / l * d * s]; });
}
export const rawHeight = heightAt;
