// The plan of the garden, metres in the scene's frame (places/bagh-e-nazar/NOTES.md, "Frame" and "Plan"): the origin is the
// middle of the star pool, x runs south-east (the garden's v), z south-west (minus its u), -z looks along the avenue to the
// street in the north-east. Everything that needs to know where a thing stands reads it here.
export const LAWN = -0.14;                       // the ground of 1891, a step under the walks (y = 0)
export const LAWN_NOW = -0.26;                   // today's lawns, behind their kerbs (commons-04, -20, -21: 0.2 to 0.4)
export const SUNK = { x0: 23, x1: 38.4, z0: -69.5, z1: -63.5 };   // the bare bed on the right of the path before the building (commons-04, -05)
// the wall line: OpenStreetMap's outline, but on the north-west the wall itself as the aerial shows it (its pale top and its shadow): two
// lines, the northern one 6 m further out, joined by a step at z 12.5
// on the south-east two houses and a low-walled yard stand 4 to 6 m inside the straight line between z -1.8 and -24.3 (aerial: roof edges and shadows,
// NOTES.md, "The south-east side, measured"); in 1891 the wall is taken to have run straight (D)
export const JUT = [[74.8, -1.8], [68.7, -1.8], [68.6, -8.2], [71.3, -8.2], [70.2, -24.3], [73.26, -24.3]];
const WEST = [[-86, -91], [-78.6, 12.5], [-72.7, 12.5], [-68.4, 57.5], [-62.5, 131], [-72, 146], [77, 133], [83.5, 124]], EAST = [[71, -57], [101, -60], [97.5, -91]];
export const OUTLINE = [...WEST, ...JUT, ...EAST];
// the garden of 1891 by the aerial view of 1335 SH (1956): some 40 m wider on the north-west, no jut in the east corner (NOTES.md, "The garden in 1956"); its
// south-west side is broken by the mansion, whose back lies outside the wall
export const OUTLINE_1891 = [[-119, -91], [-108, 148], [-6.2, 143.8], [21.4, 140.8], [77, 133], [71, -57], [70, -91]], HOUSE_GAP = 2;   // between the third corner and the fourth the house closes the garden
// how far one may walk then: out through the house's back door to an apron of open ground behind it
export const BOUNDS_1891 = [[-118, -90], [-107, 147], [-7.4, 143], [-9.5, 160], [25.5, 156], [22.4, 139.8], [76, 132.2], [70, -57], [69, -90]];
export const outlineOf = (era) => (era === 'complete' ? OUTLINE_1891 : OUTLINE);
export const STREET_Z = -91;                     // the front on the street
const lerp = (a, b, t) => a + (b - a) * t;
// centre line of the main avenue: straight to the pool, a slight turn after it
export const avenueX = (z) => (z < 0 ? 0 : lerp(0, 7, z / 93));
// centre line of the cross avenue, by brightness from the aerial (NOTES.md, "The cross avenue, measured"): it leans 9 to 15 degrees off the grid and
// bends a little; seen from x -30 to 13 and 22 to 37, its ends (D) run on to the wall, the southern one towards a pale opening at (72, 32.5)
export const CROSS_AVENUE = [[-61, 53.6], [-29, 48.3], [3.4, 43], [13.5, 39.8], [25, 36.6], [37, 35.7], [74, 32.4]];
export const crossZ = (x) => { const L = CROSS_AVENUE; let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; return lerp(L[i][1], L[i + 1][1], (x - L[i][0]) / (L[i + 1][0] - L[i][0])); };
export const CROSS = { x: 3.3, z: 43 };
// paths: centre line, width, slab pattern (fan, strap, square), how sure the plan is (B seen in the aerial, D joined up from pale spots)
export const PATHS = [
  { id: 'avenue-street', line: [[0, -90], [0, -9]], w: 5, pat: 'strap', rows: true },
  { id: 'avenue-mouth', line: [[0, -14.9], [0, -9]], w: 9, pat: 'square' },
  { id: 'avenue-far', line: [[0.6, 9], [3.3, 43], [7, 94]], w: 5, pat: 'strap', rows: true },
  { id: 'cross-avenue', line: CROSS_AVENUE, w: 4.2, pat: 'strap', rows: true },
  { id: 'building-path', line: [[-62, -71], [72.6, -71]], w: 4, pat: 'fan' },
  { id: 'corner-path', line: [[63, -75.6], [99.4, -77.2]], w: 6.4, pat: 'square' },
  { id: 'south-path', line: [[40, -71], [40, 35.4]], w: 3.2, pat: 'fan' },
  { id: 'north-path', line: [[-60, -71], [-58, 53]], w: 3.6, pat: 'fan' },
  { id: 'pool-walk-south', line: [[10, 0], [40, -1]], w: 3.2, pat: 'fan' },
  { id: 'pool-walk-north', line: [[-12, 0], [-59, -1]], w: 3.2, pat: 'fan' },
  { id: 'play-path', line: [[6, 92], [16.6, 95.8]], w: 4.6, pat: 'square' },
  { id: 'far-path', line: [[41, 35.4], [42, 99]], w: 2.4, pat: 'fan' },
];
export const CROSS_LINE = PATHS.find((p) => p.id === 'cross-avenue').line;
export const PLAZA = { r: 11.2 };
// the star pool: the tips stand on the garden's axes
export const POOL = { R: 6, rim: 0.45, w: 0.16, water: 0.24, basin: 1.3, basinH: 0.92 };
const quad = (pts) => [0, 1, 2, 3].flatMap((k) => pts.map(([x, z]) => { const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; return [x * c - z * s, x * s + z * c]; }));
export const POOL_OUTER = quad([[0, 6], [-1.6, 4.85], [-2.45, 2.45], [-4.85, 1.6]]);
export const POOL_INNER = quad([[0, 6], [-1.45, 1.45]]);
// the round beds about the pool: radii and angles from +z (the far avenue) towards +x, degrees; plant: what fills them
export const BEDS = [
  { id: 'far-south', r0: 7.4, r1: 9.85, a0: 25, a1: 76, plant: 'lantana' },
  { id: 'north', r0: 7.4, r1: 9.85, a0: -149, a1: -25, plant: 'lantana' },          // one unbroken arc in the aerial from u -6 to 8 (B); its far end from commons-30 (C)
  { id: 'near-south', r0: 9.4, r1: 14.5, a0: 103, a1: 160, plant: 'shrub' },
];
// the pale walk outside the northern bed, straight along its outer edge (aerial: seen to 10.5 m from the pool's middle on the north-east); the ground beside
// the avenue's mouth lies level with it behind a kerb (SHOULDER, ground.js)
export const WALK = [[-7.2, 8.8], [-12.7, 8.8], [-12.7, -7.6], [-9.5, -9.8], [-4.4, -10.8], [-5.2, -7.2], [-8.4, 0]];
export const SHOULDER = { x0: -8.5, x1: -3.6, z0: -14.6, z1: -9, kerb: [[-4.57, -14.96], [-4.57, -10.84], [-9.56, -9.88]] };
export const DISCS = [[-61, -48, 2.6], [-65, -71, 3.2], [-67, -7, 2.4]];
// the service building in its four blocks (aerial view, with commons-04 and -05 solved for their camera: NOTES.md, "Service building"):
// a north block, a joint, the long middle, a wing set back 4.5 m behind a yard with trees, a wash house that comes forward again
export const BLOCKS = {
  north: { x0: 10.3, x1: 19.2, z0: -84.2, z1: -75.4, h: 4.2 }, middle: { x0: 20.3, x1: 43.6, z0: -84.4, z1: -75.2, h: 4.6 },
  wing: { x0: 43.6, x1: 55.8, z0: -84.2, z1: -79.7, h: 4.2 }, wash: { x0: 55.8, x1: 59.3, z0: -82.6, z1: -74.05, h: 3.75 },
};
export const BUILDING = { x0: 10.3, x1: 59.3, z0: -84.4, z1: -74.05 };
// the room that can be entered (D), the way in: a platform with a step, a ramp
export const ROOM = { x0: 32.7, x1: 39.3, z0: -80.4, z1: -75.5, y: 0.3, h: 3.2, door: [34.65, 35.75] };
// paved ground the aerial shows apart from the paths: two openings to the street, pads, a short path, the yard and apron at the building
export const YARDS = [
  { id: 'street-court-north', x0: -17, x1: -11, z0: -91.6, z1: -83, pat: 'square' }, { id: 'street-court-north-way', x0: -15.2, x1: -12.8, z0: -83.2, z1: -72.8, pat: 'square' },
  { id: 'street-court-south', x0: 58.6, x1: 65, z0: -91.6, z1: -85.4, pat: 'square' }, { id: 'street-court-south-way', x0: 61.4, x1: 63.6, z0: -85.6, z1: -72.8, pat: 'square' },
  { id: 'pad-south-1', x0: 36.7, x1: 40.9, z0: -62.8, z1: -58.6, pat: 'fan' }, { id: 'pad-south-2', x0: 37.4, x1: 42.3, z0: -39.6, z1: -34.4, pat: 'fan' }, { id: 'path-south', x0: 37, x1: 47, z0: -26.4, z1: -24, pat: 'fan' },
  { id: 'apron-north', x0: 8.6, x1: 20.6, z0: -75.6, z1: -72.8, pat: 'fan' }, { id: 'yard-wing', x0: 43.6, x1: 55.9, z0: -79.8, z1: -76, pat: 'square' }, { id: 'yard-wash', x0: 52.2, x1: 55.9, z0: -76.2, z1: -72.8, pat: 'square' },
];
// ring beds round old trees (spring-00): middle, radii of the inner and the outer kerb; a tree stands in each
export const PLANTERS = [{ x: -18.5, z: 11.3, r: 1.75, R: 3.6 }, { x: 29.1, z: -18.1, r: 1.6, R: 3.2 }, { x: -30.5, z: -25.4, r: 1.7, R: 3.4 }];
// the rubber field and its broad pale rim, in a frame of their own turned 3.5 degrees (aerial): a across, b along (to the south-west)
export const PLAY = { x: 20.4, z: 108.6, turn: 0.061, x0: -5.15, x1: 5.15, z0: -9, z1: 9.8, rim: [-8.3, 8.4, -12.9, 11] };
export const playAt = (a, b) => { const c = Math.cos(PLAY.turn), s = Math.sin(PLAY.turn); return [PLAY.x + a * c + b * s, PLAY.z - a * s + b * c]; };
const inPlay = (x, z, m) => { const c = Math.cos(PLAY.turn), s = Math.sin(PLAY.turn), X = x - PLAY.x, Z = z - PLAY.z, a = X * c - Z * s, b = X * s + Z * c, r = PLAY.rim; return a > r[0] - m && a < r[1] + m && b > r[2] - m && b < r[3] + m; };
export const BARE = { x0: 27, x1: 65, z0: 98, z1: 129 };
// pale trodden earth of today beside it (aerial): the south corner round one big round tree; the yard before the low wall on the south-east, with the
// worn way that leads to it
export const EARTH = { corner: [[56, 108], [63, 112], [70, 115.6], [76, 116.6], [79.5, 119], [84, 124], [77, 134], [54, 136]], yard: [[75.6, 5], [70, 4.7], [67.2, 3.6], [66.4, -0.6], [62.6, -4.6], [63.4, -6.7], [66.4, -5.4], [68.8, -1.6], [75.6, -1.6]] };
// the east corner, in a frame of its own (NOTES.md, "The statue's pool, solved"): the origin on the painted wall's face, x into the wall
// (south-west, 2 degrees off the garden's axis), z along it to the right of one who looks at it (north-west)
export const CORNER = { x: 86.6, z: -60.75, lean: 0.035 };
export const corner = (a, b) => { const s = Math.sin(CORNER.lean), c = Math.cos(CORNER.lean); return [CORNER.x + a * s - b * c, CORNER.z + a * c + b * s]; };
export const toCorner = (x, z) => { const s = Math.sin(CORNER.lean), c = Math.cos(CORNER.lean), X = x - CORNER.x, Z = z - CORNER.z; return [X * s + Z * c, -X * c + Z * s]; };
export const SPOOL = { x0: -11.9, x1: -0.45, z0: -12.85, z1: 12.85, rim: 0.42, water: 0.27 };
export const STATUE = { x: -3.8, z: -1.3 };
export const MURAL = { x: 0, z0: -16, z1: 9.35, h: 2.68, step: 4.04, high: 3.22, panel: [5.07, 9.35] };
export const SPOOL_PLAN = [[SPOOL.x0, SPOOL.z0], [SPOOL.x1, SPOOL.z0], [SPOOL.x1, SPOOL.z1], [SPOOL.x0, SPOOL.z1]].map(([a, b]) => corner(a, b));
// the mansion of 1891, across the south-west end of the main avenue, its front to the garden (north-east): the door's middle, by the aerial view of 1956 tied to
// the pool and the avenue (NOTES.md, "The mansion's place"). Local frame: s to the right along the front, d backwards into the house
export const MANSION = { x: 9.5, z: 139.5, w: 17.2, d: 8.6, h: 8.3, turn: 0.14 };
export const house = (s, d) => { const c = Math.cos(MANSION.turn), k = Math.sin(MANSION.turn); return [MANSION.x - s * c + d * k, MANSION.z + s * k + d * c]; };
export const HOUSE_PATH = [[6.3, 83], [8.5, 88.5], [9.5, 137.5]];
// the orange avenue of 1891 ends where the grove before the house begins (print and aerial)
export const AVENUE_1891 = [[0, -90], [0, 0], [3.3, 43], [6.3, 83]];
// the house by the entrance: its town front's middle (NOTES.md: some 12 m north-west of the avenue, give or take ten; here 15, clear of the gate), its depth
export const ENTRANCE = { x: -15, z: -92.2, d: 7.4 };
// under the roofs of the two old houses, where nothing grows
export const indoors = (x, z) => { const s = ENTRANCE.x - x, d = z - ENTRANCE.z; if (s > -11.9 && s < 17.8 && d < (Math.abs(s) < 5.7 ? 7.5 : 5.3)) return true; const c = Math.cos(MANSION.turn), k = Math.sin(MANSION.turn), X = x - MANSION.x, Z = z - MANSION.z, a = -X * c + Z * k, e = X * k + Z * c; return e > -0.06 && a > -8.7 && a < 8.7; };
export const byEntrance = (x, z, m = 0) => x > ENTRANCE.x - 17.8 - m && x < ENTRANCE.x + 11.9 + m && z < ENTRANCE.z + ENTRANCE.d + m + (Math.abs(x - ENTRANCE.x) < 7 && m ? 4 : 0);
// where the print of the mansion was taken from: the ridge and the front's width give about 49 m (NOTES.md)
export const PRINT = [6, 90.5];
// its lens stood 2.4 m over the ground before the house: hooves (39 m), a palm's foot (34 m) and the wall's foot (49 m) all lie that far under the print's
// horizon, and the skyline of the elevation data confirms the horizon to 0.1 degrees (NOTES.md). On what the photographer stood is not known.
export const PRINT_EYE = LAWN + 2.4;
export const CAM = { x: 0, y: 1.55, z: -18.5 };

export function distToLine(x, z, line) {
  let best = 1e9;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
export const inPool = (x, z, m = 0) => { const [a, b] = toCorner(x, z); return a > SPOOL.x0 - m && a < 1 && b > SPOOL.z0 - m && b < SPOOL.z1 + m; };
export function inside(x, z, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > z) !== (poly[j][1] > z) && x < (poly[j][0] - poly[i][0]) * (z - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c;
  return c;
}
// today's dry places in the west (aerial, NOTES.md "The dry west"): middle x, z, half widths, how dry; orange-brown earth with straw between
export const DRY = [[-57, 122, 3, 11.5, 1.1], [-44, 130, 9.5, 7.5, 0.95], [-26, 130, 7.5, 11, 0.62], [-25, 109, 6, 5, 0.75], [-25.5, 72.5, 8.5, 4.5, 0.72], [-40, 113, 6, 4, 0.5], [-60, 101, 1.8, 2.5, 0.8], [-58.6, 87, 2.6, 4, 0.85], [-24, 97, 4, 5, 0.45]];
export function dryAt(x, z) {
  if (x > -14 || z < 60) return 0; let k = 0; const X = x + 1.6 * Math.sin(z * 0.41 + 0.9 * Math.sin(x * 0.33)) + 0.7 * Math.sin(z * 1.3 + x), Z = z + 1.6 * Math.sin(x * 0.37 + 1.1) + 0.7 * Math.sin(x * 1.1 - z * 0.6);
  for (const [a, b, u, v, q] of DRY) { const d = Math.hypot((X - a) / u, (Z - b) / v); k = Math.max(k, q * Math.min(1, Math.max(0, 1.55 - d * 0.95))); } return k;
}
// the pale strip along the inside of the north-west wall, about 1 m wide, from z 19 to 122 (aerial): how far from its middle
export const wallX = (z) => (z < 57.5 ? lerp(WEST[2][0], WEST[3][0], (z - WEST[2][1]) / (WEST[3][1] - WEST[2][1])) : lerp(WEST[3][0], WEST[4][0], (z - WEST[3][1]) / (WEST[4][1] - WEST[3][1])));
export const STRIP = { z0: 19, z1: 122, off: 0.78, half: 0.5 };
export const onStrip = (x, z) => x < -55 && z > STRIP.z0 && z < STRIP.z1 && Math.abs(x - wallX(z) - STRIP.off) < STRIP.half + 0.08;
// how bare the ground is there, 0..1, its edge a metre or two wide and uneven
export function earthAt(x, z) {
  let k = 0; if (!(x > 52 && z > 105) && !(x > 60 && z > -9 && z < 8)) return 0;
  for (const P of [EARTH.corner, EARTH.yard]) { const d = distToLine(x, z, [...P, P[0]]) * (inside(x, z, P) ? 1 : -1) + 0.5 * Math.sin(x * 1.3 + z * 0.7) * Math.sin(z * 1.1 - x * 0.4); k = Math.max(k, Math.min(1, Math.max(0, 0.5 + d / 1.8))); } return k;
}
const box = (x, z, b, m = 0) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m;
export const inBed = (x, z, m = 0) => { const r = Math.hypot(x, z), a = Math.atan2(x, z) * 57.2958; return BEDS.find((b) => r > b.r0 - m && r < b.r1 + m && a > b.a0 && a < b.a1); };
// is the place paved, built or water today? `m`: a margin round it
export function hard(x, z, m = 0) {
  if ((Math.hypot(x, z) < PLAZA.r + m || inside(x, z, WALK)) && !inBed(x, z)) return true;
  for (const p of PATHS) if (distToLine(x, z, p.line) < p.w / 2 + m) return true;
  for (const [a, b, r] of DISCS) if (Math.hypot(x - a, z - b) < r + m) return true;
  if (YARDS.some((b) => box(x, z, b, m)) || Object.values(BLOCKS).some((b) => box(x, z, b, m)) || (x > 33.8 && x < 39.6 && z > -76 && z < -72)) return true;
  return (x > 19 && x < 20.4 && z > -84.4 && z < -75.4) || inPlay(x, z, m) || inPool(x, z, m + 0.3);
}
// what is worn bare or trodden in 1891
export const oldPath = (x, z) => Math.min(distToLine(x, z, AVENUE_1891) - 1.7, distToLine(x, z, CROSS_LINE) - 1.5, distToLine(x, z, HOUSE_PATH) - 0.9);
// with the eye in a room its house is drawn before the trees, which then cost nothing where a wall hides them
export function housefirst(G, camera) { const on = indoors(camera.position.x, camera.position.z); if (on === G.userData.first) return; G.userData.first = on; G.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.userData.order ??= o.renderOrder; o.renderOrder = on ? o.userData.order - 40 : o.userData.order; } }); }
