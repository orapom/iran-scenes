// The site in the scene frame: x east, y up, z south, metres; the origin is the ground at the middle of the two
// votive columns (29.778252 N, 51.570787 E, 807 m above sea level). Positions from OpenStreetMap and the satellite
// picture, the land from the elevation data (dem.js); measurements in PLAN.md (work folder).
import { DEM } from './dem.js';
import { digDist, digGround } from './dig.js';
import { STATE, ditch } from './outline.js';
import { COURSE, WEST, riverY, share, flatBank } from './bank/course.js';
import { weight as gorgeWeight, gorgeY, THREAD, scarpY, offScarp, rockS } from './gorge/plan.js';
import { inHill, hillY } from './fortress/plan.js';

// the classic view (fitted on the skyline of the best photo): 20 m west of the columns (bearing 277°) on a ruin mound,
// eye 4 m up, looking ENE through Tang-e Chogan, horizontal fov 63 degrees. (The skyline fit alone allowed 15 m; with
// the columns measured at ~8.6 m, b010 shows them at 0.45 of the frame's height from ~20 m; 23 Dec 2026: its camera solved on the
// columns and the measured plan stands 5-6 m over their paving, on the slope of the spoil heap, so the eye went up from 4.0 to 5.4.)
const HEAD = 81 * Math.PI / 180, PITCH = 0.9 * Math.PI / 180;
export const CAM = {
  x: -19.85, y: 5.4, z: -2.44,
  lookX: -19.85 + Math.sin(HEAD) * 100, lookY: 5.4 + Math.tan(PITCH) * 100, lookZ: -2.44 - Math.cos(HEAD) * 100,
  hfov: 63,
};

// the street grid of the city (and the palace) is turned ~35 degrees: streets at bearings ~55 and ~145
export const GRID = 35 * Math.PI / 180;

// monuments (centres, and the ground there)
export const ANAHITA = { x: 476, z: -196, y: 5.1, floor: -0.9 };
// the pit round the temple (its own frame, half sizes): the walk's level over the court floor, where its sides start, how far they rise
export const TPIT = { walk: 3.4, edge: 22, rise: 6 };
// the temple's fine ground patch (world, on the 10 m nodes of the landscape's middle ring), and coarser ones under the
// palace quarter beside it
export const TPATCH = [430, 520, -240, -150];
export const PPATCH = [[520, 590, -240, -100], [430, 520, -150, -100], [590, 650, -230, -150]];
export const FINE = [430, 590, -240, -100];   // the first three together, one rectangle on the ring
// the palace: the cruciform hall's centre, from the published plan (f266) laid on the temple (the two OpenStreetMap
// nodes are ~6 m out against each other); y its floor. PZONE: the levelled ground under it (the palace's own frame:
// x NE, z SE, half open rectangles), blended to the field over 5 m
export const PALACE = { x: 519.9, z: -168.8, y: 5.6 };
const PZONE = [[-65, -28, -22, 27], [-26, -31, 26, 27.5], [18, -31.5, 57, 11], [-31, 24, -7, 50]];
// Valerian's palace (satellite picture): the long sunken ashlar wall's two ends, its trench 2.6 m deep (b046)
export const VALERIAN = { a: [602, -195], b: [626, -216.5], floor: 4.6, y: 7.3 };
export const MUSEUM = { x: 396, z: -333, y: 3.8 };

// ------------------------------------------------------------------ the land
const raw = (() => {
  const s = atob(DEM.b64), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Int16Array(b.buffer);
})();
export function demAt(x, z) {
  const fx = Math.min(DEM.nx - 1.001, Math.max(0, (x - DEM.x0) / DEM.dx)), fz = Math.min(DEM.nz - 1.001, Math.max(0, (z - DEM.z0) / DEM.dz));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = DEM.nx;
  // bilinear (smoothstep weights would flatten the slope at every node and terrace the mountains)
  const su = u, sv = v;
  const a = raw[j * n + i], b = raw[j * n + i + 1], c = raw[(j + 1) * n + i], d = raw[(j + 1) * n + i + 1];
  return ((a * (1 - su) + b * su) * (1 - sv) + (c * (1 - su) + d * su) * sv) / 10;
}

// a small seeded value noise for the ground's own bumps
function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - su) + hash(i + 1, j) * su) * (1 - sv) + (hash(i, j + 1) * (1 - su) + hash(i + 1, j + 1) * su) * sv;
}
export function fbm(x, z, oct = 4) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < oct; k++) { s += vnoise(x * f, z * f) * a; f *= 2.03; a *= 0.5; } return s; }

// the river, W to E: down the plain, along the city (bank/course.js: traced on the satellite picture, 23 Dec 2026) and up the gorge (gorge/plan.js)
export const RIVER = [...WEST, ...COURSE.map(([x, z]) => [x, z]), ...THREAD.slice(4).map(([x, z]) => [x, z]), [1900, -540]];
// where it was drawn until 22 Dec 2026: only so that the trees set out along it keep their number (landscape.js)
export const RIVER0 = [[-1500, -60], [-1100, -170], [-800, -260], [-500, -330], [-200, -390], [100, -420], [330, -380], [500, -356], [640, -345], [760, -330], [880, -300], [1000, -290], [1200, -320], [1500, -380], [1900, -470]];
const DOWN = [...WEST, ...COURSE.slice(0, 4)], UP = [...COURSE.slice(-6), ...THREAD.slice(4), [1900, -540]];
function riverDist(x, z) {   // (beside the city the river has its own shape: riverY)
  let best = 1e9; const P = x < -845 ? DOWN : x > 500 ? UP : null; if (!P) return best;
  for (let k = 0; k < P.length - 1; k++) {
    const [ax, az] = P[k], [bx, bz] = P[k + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

// The two mountains are limestone in tilted beds (the nose of a Zagros fold cut through by Tang-e Chogan): on the
// SE mountain they dip ~32 degrees to the S, so on its W face the bed edges run down to the right as parallel
// ledges (b023, b031, f178, b085); on the NE mountain they dip ~30 degrees to the N. BEDS gives each mountain's
// bed normal, the side of the gorge line, the ledge spacing; the rock shader in landscape.js uses the same numbers.
const D2R = Math.PI / 180;
function bedNormal(azim, dip) { return [Math.sin(dip * D2R) * Math.sin(azim * D2R), Math.cos(dip * D2R), -Math.sin(dip * D2R) * Math.cos(azim * D2R)]; }
export const BEDS = { se: bedNormal(185, 32), ne: bedNormal(345, 30), gorge: [0.309, 0.951], period: 34 };
// 0 on the plain, 1 on the mountains (from the raw data height, so the city's own smoothing does not change it)
export function mountainMask(h) { const t = Math.min(1, Math.max(0, (h - 16) / 55)); return t * t * (3 - 2 * t); }
function ridged(x, z) { let s = 0, a = 0.5, f = 1; for (let k = 0; k < 4; k++) { const n = 1 - Math.abs(vnoise(x * f, z * f) * 2 - 1); s += n * n * a; f *= 2.1; a *= 0.5; } return s; }
// the ledges and gullies laid on the 60 m data: a hogback profile across the beds (gentle dip slope, steep scarp)
// and ridged noise for the gullies cut down the slopes
export function bedCoord(x, y, z) {
  const sd = x * BEDS.gorge[0] + z * BEDS.gorge[1], w = Math.min(1, Math.max(0, (sd + 80) / 160));
  const a = BEDS.ne, b = BEDS.se;
  const nx = a[0] + (b[0] - a[0]) * w, ny = a[1] + (b[1] - a[1]) * w, nz = a[2] + (b[2] - a[2]) * w, l = Math.hypot(nx, ny, nz);
  const f = (x * nx + y * ny + z * nz) / l / BEDS.period + (fbm(x * 0.004, z * 0.004, 2) - 0.5) * 1.6;
  // the beds are not evenly thick: thin and thick beds bunch and spread (f178, f001); a monotone warp keeps order
  return f + Math.sin(f * 1.13 + 0.7) * 0.24 + Math.sin(f * 2.71 + 2.1) * 0.08;
}
function rockRelief(x, z, h) {
  const m = mountainMask(h); if (m <= 0) return 0;
  const f = bedCoord(x, h, z), fr = f - Math.floor(f), big = Math.abs(Math.sin(Math.floor(f) * 12.9898) * 43758.5) % 1;
  const prof = fr < 0.8 ? fr / 0.8 : (1 - fr) / 0.2;
  // each ledge swells and pinches out along its strike (b031, f178)
  const along = Math.max(0, fbm(x * 0.0045 + Math.floor(f) * 3.1, z * 0.0045, 2) * 2 - 0.55);
  return m * ((prof - 0.5) * (1.0 + big * 4.5) * along - (ridged(x * 0.006 + 7, z * 0.006) - 0.3) * 14 + (fbm(x * 0.03, z * 0.03, 3) - 0.5) * 5);
}

// The NE mountain is one massive rock (b010, b097): seen from the city its gorge end is a rounded cliff and its top
// nearly flat, the faces broken into crag bands with steep risers. The 60 m data is too soft, so its slopes are
// steepened low down (a convex profile) and terraced on a noise field (the risers wander like real cliff bands).
// 1 on the NE side of the gorge line, 0 on the SE side
export function neSide(x, z) { const sd = x * BEDS.gorge[0] + z * BEDS.gorge[1]; const t = Math.min(1, Math.max(0, (sd + 90) / 150)); return 1 - t * t * (3 - 2 * t); }
function neRock(x, z, h) {
  const wn = neSide(x, z) * mountainMask(h); if (wn <= 0) return h;
  const foot = 18, Hm = 300, t = Math.max(0, (h - foot) / Hm);
  const conv = foot + Hm * Math.pow(Math.min(t, 1), 0.72) + Math.max(0, t - 1) * Hm;
  let y = h + (conv - h) * wn;
  // a few cliff bands: broad treads, short steep risers (b010: big planar faces, not a field of knolls)
  const q = fbm(x * 0.004 + 3, z * 0.004 - 5, 3) * 10 + y * 0.02, fq = q - Math.floor(q);
  const s = Math.min(1, Math.max(0, (fq - 0.84) / 0.13)), st = Math.floor(q) + s * s * (3 - 2 * s);
  y += (st - q) * 13 * wn * fbm(x * 0.003 + 8, z * 0.003, 2) * 1.6;
  // big blocks and buttresses (~400 m) with a little 100 m breakup
  y += (ridged(x * 0.0024 + 2, z * 0.0024 + 9) - 0.35) * 30 * wn + (ridged(x * 0.0095, z * 0.0095 + 4) - 0.35) * 5 * wn;
  // the gorge end (b010): the rock stands ~3 degrees higher than the 30 m data has it (the radar fills the steep
  // cliff), a near-flat dome ending in a steep wall on the gorge side at bearing ~70 from the classic view
  const u = x * 0.910 - z * 0.415 - 1290, tt = x * 0.415 + z * 0.910;   // along the view, across it (+ = gorge side)
  const wall = Math.min(1, Math.max(0, (135 - tt) / 45)), back = Math.min(1, Math.max(0, (tt + 420) / 260));
  const rad = Math.min(1, Math.max(0, (650 - Math.abs(u)) / 300));
  y += 46 * wall * wall * (3 - 2 * wall) * back * rad * Math.min(1, wn * 1.6);
  return y;
}

// ------------------------------------------------------------------ crag detail for the two faces seen from the city
// The faces the camera sees (ray-marched: the NE dome x 750-1250, z -950..-420 at 0.9-1.3 km; the SE face
// x 1050-1850, z -50..800 at 1.0-1.7 km) get their own 5 m grids in landscape.js with this detail laid on the
// height (y) and slope of the 10 m surface:
// - the NE rock (b097, b010): vertical ribs and buttresses split by dark clefts on the steep faces, a few broken
//   ledges, blocky crags (~50 m) and rough rock;
// - the SE rock (b023, f178, b031): thin beds inside each big bed, each a small ledge with a steep scarp, and gullies
//   cut down the dip slopes.
export const CRAG = { ne: [680, 1380, -1040, -340], se: [980, 1980, -180, 920], step: 5 };
export function cragDetail(x, z, y, slope, box) {
  const e = Math.min(x - box[0], box[1] - x, z - box[2], box[3] - z), fade = Math.min(1, Math.max(0, (e - 26) / 50));
  if (fade <= 0) return 0;
  const m = mountainMask(demAt(x, z)); if (m <= 0.02) return 0;
  const steep = Math.min(1, Math.max(0, (slope - 0.3) / 0.45)), wn = neSide(x, z);
  let d = 0;
  if (wn > 0.02) {
    // the rock is bedded (b097, b010): thick beds dipping a little N, each ending in a sharp cliff-band riser with a
    // tread above it; the beds vary in thickness and each band fades out somewhere along the face
    const q = (y + z * 0.16 + (fbm(x * 0.007 + 5, z * 0.007, 2) - 0.5) * 22) / 14, iq = Math.floor(q), fq = q - iq;
    const hq = Math.abs(Math.sin(iq * 12.9898) * 43758.5) % 1, rw = 0.18 + 0.14 * hq;
    const st = iq + Math.min(1, Math.max(0, (fq - (1 - rw)) / rw));
    const bandOn = Math.min(1, Math.max(0, (fbm(x * 0.008 + iq * 1.3, z * 0.008, 2) - 0.36) * 4));
    d += (st - q) * 14 * 0.8 * wn * (0.35 + 0.65 * steep) * bandOn;
    // a few deep clefts down the steep faces (not an even field of ribs), wandering, V-shaped
    const s = x * 0.555 + z * 0.832, warp = (fbm(x * 0.006, z * 0.006, 2) - 0.5) * 2.4 + y * 0.003;
    const cl = 1 - Math.abs(vnoise(s / 60 + warp, 3.7) * 2 - 1), cl2 = 1 - Math.abs(vnoise(s / 23 + warp * 1.6 + 4.1, 8.3) * 2 - 1);
    d -= (Math.pow(cl, 10) * 16 + Math.pow(cl2, 14) * 7 * (fbm(x * 0.01, z * 0.01 + 6, 2) > 0.5 ? 1 : 0.2)) * steep * wn;
    // blocks: broad faces stepping in and out (quantised noise, ~45 m), and rough rock
    const bq = vnoise(x * 0.022 + 3, z * 0.022 - 1) * 4, bk = Math.floor(bq) + Math.min(1, Math.max(0, (bq - Math.floor(bq) - 0.75) / 0.25));
    d += (bk - 1.6) * 3.2 * wn + (fbm(x * 0.09, z * 0.09, 3) - 0.5) * 2.4 * wn;
  }
  if (wn < 0.98) {
    // thin beds: four to each big bed, a 1-1.5 m ledge each with a steep scarp, pinching out along the strike
    const f = bedCoord(x, y, z) * 4, fr = f - Math.floor(f);
    const prof = fr < 0.84 ? fr / 0.84 : (1 - fr) / 0.16;
    const along = Math.max(0, fbm(x * 0.011 + Math.floor(f) * 1.7, z * 0.011, 2) * 2.2 - 0.6);
    let ds = (prof - 0.5) * 2.6 * along;
    // gullies down the dip slopes (b031, f178): narrow, a few metres deep, wandering
    const lat = x * 0.156 + z * 0.988, gw = (fbm(x * 0.005 + 9, z * 0.005, 2) - 0.5) * 2.5 + y * 0.003;
    const g = 1 - Math.abs(vnoise(lat / 38 + gw, 2.5) * 2 - 1);
    ds -= Math.pow(g, 6) * 7 * (0.4 + 0.6 * fbm(x * 0.004, z * 0.004 + 3, 2));
    ds += (fbm(x * 0.11 + 1, z * 0.11, 2) - 0.5) * 1.2;
    d += ds * (1 - wn);
  }
  return d * fade * Math.min(1, m * 2) * offScarp(x, z);
}

// ground height: the elevation data, the city's flat ruin field with mounds, the river's cut, the temple's pit
// (over the hill of Qal'eh Dokhtar the 30 m data is too smooth: fortress/plan.js gives it its terrace, its cut and its ledges)
export function groundY(x, z) { const h = land0(x, z); return inHill(x, z) ? hillY(x, z, h, rockS(x, z).d, fbm, STATE.complete) : h; }
function land0(x, z) {
  let h = demAt(x, z);
  h = neRock(x, z, h);
  h += rockRelief(x, z, h) * (1 - 0.65 * neSide(x, z));
  h = scarpY(x, z, h, fbm, demAt(x, z));
  const rock = h, gw = gorgeWeight(x, z); if (gw >= 1) return gorgeY(x, z, rock, fbm);
  const d0 = Math.hypot(x, z);
  // within the city the SRTM's tree and village noise is smoothed out; the field stays near the columns' level
  // rising gently NE to the palace (~5 m there)
  const city = Math.max(0, 1 - Math.max(0, Math.hypot((x - 250) / 900, (z + 60) / 650) - 0.75) * 4);
  const field = 0.0105 * x - 0.006 * z;   // ~5 m higher at the palace, as in the data
  h = h * (1 - city) + field * city;
  // ruin mounds and hollows: low swells of fallen walls, sharper near the columns
  // (on the excavated floors round the columns the mounds are dug away: only a little unevenness is left)
  // (complete: level streets, no mounds, no digs, the ditch open)
  const whole = STATE.complete, dd = digDist(x, z), dug = dd >= 2.7 ? 0 : dd <= 0 ? 1 : 1 - dd / 2.7;
  if (whole) h += ((fbm(x * 0.21, z * 0.21, 2) - 0.5) * 0.12) * city + ditch(x, z);
  else h += ((fbm(x * 0.045, z * 0.045, 4) - 0.5) * 2.2 + (fbm(x * 0.21, z * 0.21, 2) - 0.5) * 0.5) * city * (1 - 0.75 * dug) * (1 - flatBank(x, z));   // (the field runs level to the river's cut bank: P1 fig. 6)
  // the open street round the columns is level and trodden
  const st = Math.max(0, 1 - d0 / 14); h = h * (1 - st * st) + 0 * st * st;
  // the undug field stands ~3 m over the paving round the columns (dig.js)
  if (!whole) h = digGround(x, z, h);
  // the river bed: ~4 m below the field, 30-60 m wide with sloping banks
  const rd = riverDist(x, z); if (rd < 60) { const k = 1 - Math.min(1, Math.max(0, (rd - 14) / 46)); h -= 4.5 * k * k * (3 - 2 * k) * (1 - share(x)); }
  h = riverY(x, z, h, fbm);
  if (gw > 0) h += (gorgeY(x, z, rock, fbm) - h) * gw;   // Tang-e Chogan has its own floor, banks and cliff feet
  // the temple's pit (turned with the grid; rebuilt in the temple's pass 1): under the court and the walls (outer
  // square 20.4 m) the ground sinks below the paving; round the walls a walk ~3.4 m over the court floor (the walls
  // stand ~3.6-4 m over it: f244's visitor, b009), then the pit's sides rise to the field (b066, b024: the court's rim
  // near the field's level); the stair corridor's trench off the SE wall (f266, f038). The temple's fine ground patch draws this.
  const c = Math.cos(GRID), s = Math.sin(GRID), lx = (x - ANAHITA.x) * c - (z - ANAHITA.z) * s, lz = (x - ANAHITA.x) * s + (z - ANAHITA.z) * c;
  const m = Math.max(Math.abs(lx), Math.abs(lz));
  // the palace's levelled floor
  if (x > 425 && x < 600 && z > -245 && z < -90) {
    const px = (x - PALACE.x) * c - (z - PALACE.z) * s, pz = (x - PALACE.x) * s + (z - PALACE.z) * c; let d = 99;
    for (const [x0, z0, x1, z1] of PZONE) d = Math.min(d, Math.max(x0 - px, px - x1, z0 - pz, pz - z1));
    if (d < 5) { const k = d <= 0 ? 0 : d / 5; h = (PALACE.y - 0.16) * (1 - k * k * (3 - 2 * k)) + h * k * k * (3 - 2 * k); }
  }
  // the trench along Valerian's wall: steep on the NW side, a slope of earth on the other
  if (x > 595 && x < 640 && z > -225 && z < -185) {
    const [ax, az] = VALERIAN.a, [bx, bz] = VALERIAN.b, L = Math.hypot(bx - ax, bz - az), ex = (bx - ax) / L, ez = (bz - az) / L;
    const u = (x - ax) * ex + (z - az) * ez, w = -(x - ax) * ez + (z - az) * ex;   // w > 0: the SE side, where the dressed face looks
    if (u > -1 && u < L + 1 && w > -1.2 && w < 7) { const k = w < 3.4 ? 0 : (w - 3.4) / 3.6, e = Math.max(0, Math.min(1, Math.min(u + 1, L + 1 - u) / 1.6)), t = VALERIAN.floor * (1 - k) + h * k; h = h + (t - h) * e; }
  }
  if (m < TPIT.edge + TPIT.rise) {
    const TF = ANAHITA.floor, ter = TF + TPIT.walk + (fbm(x * 0.4, z * 0.4, 2) - 0.5) * 0.12;
    let p;
    if (m < 9.95) p = TF - 0.5;   // under the court, the corridor and the outer skin (its face runs down to the floor)
    else {
      // (palace pass 1: on the SE the pit's side stands close to the wall, the palace is only 10 m off: f266, b105)
      const e = Math.max(Math.abs(lx) - TPIT.edge, -lz - TPIT.edge, (lz - 11.6) * TPIT.rise / 5), k = Math.min(1, Math.max(0, e / TPIT.rise)); p = ter + (h - ter) * k * k * (3 - 2 * k);
      // today a shelf in the pit's N corner, a good metre under the path, where the dressed blocks lie (f278, satellite picture: 480-489, -223 to -216)
      const w = STATE.complete ? 0 : 1 - Math.min(1, Math.max(0, (Math.hypot(x - 482.5, z + 221.5) - 7.5) / 5)), q = Math.min(1, Math.max(0, (m - 12.3) / 4)); if (w > 0) p = Math.max(p, ter + (5.05 + (fbm(x * 0.5, z * 0.5, 2) - 0.5) * 0.3 - ter) * q * q * (3 - 2 * q) * w * w * (3 - 2 * w)); }
    // the stair corridor's open trench at right angles to the SE wall (temple/plan.js STAIR: x 2.6, 1.15 m wide; cut
    // from the outer face to the top step at ~14.4 m; over the vault the stone cover in temple/stair.js stands in for it)
    if (lz > 9.9 && lz < 14.6 && lx > 1.35 && lx < 3.85) p = TF - 0.3;
    // its upper flight on to the palace's floor (palace/upper-stair.js)
    else if (lz >= 14.6 && lz < 19.2 && lx > 1.35 && lx < 3.85) p = Math.min(p, TF + TPIT.walk - 0.3);
    h = p;
  }
  return h;
}
