// The plan of the garden, metres in the scene's frame (places/bagh-e-nazar/NOTES.md, "Frame" and "Plan"): the origin is the
// middle of the star pool, x runs south-east (the garden's v), z south-west (minus its u), -z looks along the avenue to the
// street in the north-east. Everything that needs to know where a thing stands reads it here.
export const LAWN = -0.14;                       // the lawns lie a step under the paving (y = 0)
// the wall line: a little inside OpenStreetMap's outline on the north-west, where the aerial shows the wall
export const OUTLINE = [[-78, -91], [-63.5, 131], [-72, 146], [77, 133], [83.5, 124], [71, -57], [101, -60], [97.5, -91]];
export const STREET_Z = -91;                     // the front on the street
const lerp = (a, b, t) => a + (b - a) * t;
// centre line of the main avenue: straight to the pool, a slight turn after it
export const avenueX = (z) => (z < 0 ? 0 : lerp(0, 7, z / 93));
// centre line of the cross avenue at x (it leans: z 48 on the north-west to 40 on the south-east)
export const crossZ = (x) => lerp(48, 40, (x + 72) / 137);
export const CROSS = { x: 3.3, z: 43.6 };
// paths: centre line, width, slab pattern (fan, strap, square), how sure the plan is (B seen in the aerial, D joined up from pale spots)
export const PATHS = [
  { id: 'avenue-street', line: [[0, -90], [0, -9]], w: 5, pat: 'strap', rows: true },
  { id: 'avenue-mouth', line: [[0, -14.9], [0, -9]], w: 9, pat: 'square' },
  { id: 'avenue-far', line: [[0.6, 9], [3.3, 43.6], [7, 94]], w: 5, pat: 'strap', rows: true },
  { id: 'cross-avenue', line: [[-61, 47.4], [3.3, 43.6], [66, 40]], w: 4.2, pat: 'strap', rows: true },
  { id: 'building-path', line: [[-62, -69], [70, -69], [72, -66]], w: 5, pat: 'fan' },
  { id: 'corner-path', line: [[66, -69], [73.6, -69.6], [73.6, -87]], w: 4, pat: 'square' },
  { id: 'south-path', line: [[40, -69], [40, 42]], w: 3, pat: 'fan' },
  { id: 'north-path', line: [[-60, -69], [-58, 47]], w: 3, pat: 'fan' },
  { id: 'pool-walk-south', line: [[10, 0], [40, -1]], w: 3, pat: 'fan' },
  { id: 'pool-walk-north', line: [[-12, 0], [-59, -1]], w: 3, pat: 'fan' },
  { id: 'play-path', line: [[6, 93], [17, 95.5]], w: 4.6, pat: 'square' },
  { id: 'far-path', line: [[41, 41.5], [42, 99]], w: 2.6, pat: 'fan' },
];
const CROSS_LINE = PATHS.find((p) => p.id === 'cross-avenue').line;
export const PLAZA = { r: 11.2 };
// the star pool: the tips stand on the garden's axes
export const POOL = { R: 6, rim: 0.45, w: 0.16, water: 0.24, basin: 1.3, basinH: 0.92 };
const quad = (pts) => [0, 1, 2, 3].flatMap((k) => pts.map(([x, z]) => { const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; return [x * c - z * s, x * s + z * c]; }));
export const POOL_OUTER = quad([[0, 6], [-1.6, 4.85], [-2.45, 2.45], [-4.85, 1.6]]);
export const POOL_INNER = quad([[0, 6], [-1.45, 1.45]]);
// the round beds about the pool: radii and angles from +z (the far avenue) towards +x, degrees; plant: what fills them
export const BEDS = [
  { id: 'far-south', r0: 8.6, r1: 12.2, a0: 22, a1: 76, plant: 'lantana' },
  { id: 'far-north', r0: 8.6, r1: 12.2, a0: -106, a1: -24, plant: 'lantana' },
  { id: 'near-south', r0: 9.4, r1: 14.5, a0: 103, a1: 160, plant: 'shrub' },
  { id: 'near-north', r0: 9.4, r1: 14.5, a0: -160, a1: -114, plant: 'shrub' },
];
export const DISCS = [[-61, -48, 2.6], [-65, -71, 3.2], [-67, -7, 2.4]];
export const BUILDING = { x0: 10, x1: 58, z0: -84, z1: -73.4, h: 4.1, porch: [27, 35.5] };
export const PLAY = { x0: 13, x1: 27, z0: 98, z1: 120 };
export const BARE = { x0: 27, x1: 65, z0: 98, z1: 129 };
// the east corner
export const SPOOL = { x0: 77, x1: 95.6, z0: -86, z1: -63.5, rim: 0.42, water: 0.27 };
export const STATUE = { x: 88.5, z: -75.5 };
export const MURAL = { x: 97.6, z0: -88, z1: -61, h: 2.7, panel: -67 };
// the mansion of 1891, on the bare ground, its front to the garden (north-east)
export const MANSION = { x: 45, z: 114, w: 18, d: 11, h: 8.6 };
export const HOUSE_PATH = [[4.6, 62], [30, 60], [44, 63], [45, 112]];
// where the print of the mansion was taken from: the ridge and the front's width give about 49 m (NOTES.md)
export const PRINT = [41.5, 65];
export const CAM = { x: 0, y: 1.55, z: -18.5 };

export function distToLine(x, z, line) {
  let best = 1e9;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
export function inside(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < (poly[j][0] - poly[i][0]) * (z - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c;
  return c;
}
const box = (x, z, b, m = 0) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m;
export const inBed = (x, z, m = 0) => { const r = Math.hypot(x, z), a = Math.atan2(x, z) * 57.2958; return BEDS.find((b) => r > b.r0 - m && r < b.r1 + m && a > b.a0 && a < b.a1); };
// is the place paved, built or water today? `m`: a margin round it
export function hard(x, z, m = 0) {
  if (Math.hypot(x, z) < PLAZA.r + m && !inBed(x, z)) return true;
  for (const p of PATHS) if (distToLine(x, z, p.line) < p.w / 2 + m) return true;
  for (const [a, b, r] of DISCS) if (Math.hypot(x - a, z - b) < r + m) return true;
  if (x > BUILDING.porch[0] - 1 && x < BUILDING.porch[1] + 8 && z > BUILDING.z0 && z < -68) return true;
  return box(x, z, BUILDING, m) || box(x, z, PLAY, m + 1.6) || box(x, z, SPOOL, m + 2.6);
}
// what is worn bare or trodden in 1891
export const oldPath = (x, z) => Math.min(distToLine(x, z, [[0, -90], [0, 0], [3.3, 43.6], [10.5, 141]]) - 1.7, distToLine(x, z, CROSS_LINE) - 1.5, distToLine(x, z, HOUSE_PATH) - 0.9);
