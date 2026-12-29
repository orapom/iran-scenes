// The site in the scene frame: x east, y up, z south, metres; the origin is the ground at the middle of the two
// votive columns (29.778252 N, 51.570787 E, 807 m above sea level). Positions from OpenStreetMap and the satellite
// picture, the land from the elevation data (dem.js); measurements in PLAN.md (work folder).
import { DEM } from './dem.js';
import { digDist, digGround } from './dig.js';
import { STATE, ditch } from './outline.js';
import { COURSE, WEST, riverY, share, flatBank } from './bank/course.js';
import { weight as gorgeWeight, gorgeY, THREAD, scarpY, offScarp, rockS, mouthBed } from './gorge/plan.js';
import { inHill, hillY } from './fortress/plan.js';
import { heaped } from './bridges/plan.js';
import { westY } from './west/plan.js';
import { archLand } from './arch/land.js';
import { madrasaLand } from './neighbours/madrasa-plan.js';
import { FINE as FD } from './mountains/dem-fine.js';
import { SHEETS } from './mountains/relief.js';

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
// (the temple against the hall: u-map-50, 20.0 m SW and 46.4 m NW of it. Heights: the base's drawings give the court's floor 7.03 m under the palace's ground at the stair's head)
export const ANAHITA = { x: 477, z: -195.4, y: 4.87, floor: -1.43 };
// the ground round the temple (its own frame, half sizes): its level over the court floor (0.2 m under the drawings' zero), how far it runs level, how long it takes to meet the field
export const TPIT = { walk: 6.3, edge: 13, rise: 12 };
// the temple's fine ground patch (world, on the 10 m nodes of the landscape's middle ring), and coarser ones under the
// palace quarter beside it
export const TPATCH = [430, 520, -240, -150];
export const PPATCH = [[520, 590, -240, -100], [430, 520, -150, -100], [590, 650, -230, -150]];
export const FINE = [430, 590, -240, -100];   // the first three together, one rectangle on the ring
// the palace: the cruciform hall's centre, from the published plan (f266) laid on the temple (the two OpenStreetMap
// nodes are ~6 m out against each other); y its floor. PZONE: the levelled ground under it (the palace's own frame:
// x NE, z SE, half open rectangles), blended to the field over 5 m
export const PALACE = { x: 519.9, z: -168.8, y: 5.6 };
const PZONE = [[-69, -42.6, -22, 27], [-26, -31, 26, 27.5], [18, -31.5, 57, 11], [-31, 24, -7, 50]];
// Valerian's palace (satellite picture): the long sunken ashlar wall's two ends, its trench 2.6 m deep (b046)
export const VALERIAN = { a: [602, -195], b: [626, -216.5], floor: 4.6, y: 7.3 };
export const MUSEUM = { x: 396, z: -333, y: 3.8 };

// ------------------------------------------------------------------ the land
const raw = (() => {
  const s = atob(DEM.b64), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Int16Array(b.buffer);
})();
const fineH = (() => { const s = atob(FD.b64), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return Float32Array.from(new Int16Array(b.buffer), (v) => v / 10); })();
// the two mountains from the 24 m grid (mountains/dem-fine.js: their ravines), bent smoothly through its points; the plain and all else from the 60 m one
export function demAt(x, z) {
  const h = coarseAt(x, z), e = Math.min(x - FD.x0 - 60, FD.x0 + (FD.nx - 1) * FD.d - 60 - x, z - FD.z0 - 60, FD.z0 + (FD.nz - 1) * FD.d - 60 - z); if (e <= 0 || h < 12) return h;
  const t = Math.min(1, e / 120) * Math.min(1, (h - 12) / 22), k = t * t * (3 - 2 * t), fx = (x - FD.x0) / FD.d, fz = (z - FD.z0) / FD.d, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = FD.nx;
  const a0 = (1 - u) ** 3 / 6, a1 = (3 * u * u * u - 6 * u * u + 4) / 6, a3 = u * u * u / 6, a2 = 1 - a0 - a1 - a3, b0 = (1 - v) ** 3 / 6, b1 = (3 * v * v * v - 6 * v * v + 4) / 6, b3 = v * v * v / 6, b2 = 1 - b0 - b1 - b3, R = (q) => fineH[q - 1] * a0 + fineH[q] * a1 + fineH[q + 1] * a2 + fineH[q + 2] * a3, o = j * n + i;
  return h + (R(o - n) * b0 + R(o) * b1 + R(o + n) * b2 + R(o + 2 * n) * b3 - h) * k;
}
// 1 well inside one of the mountains' own sheets, where the beds are worked out by mountains/relief.js and not by the rules below
export function onSheet(x, z) { let k = 0; for (const [a, b, c, d] of SHEET) k = Math.max(k, Math.min(1, Math.max(0, (Math.min(x - a, b - x, z - c, d - z) - 24) / 90))); return k; }
const SHEET = Object.values(SHEETS);
function coarseAt(x, z) {
  const fx = Math.min(DEM.nx - 1.001, Math.max(0, (x - DEM.x0) / DEM.dx)), fz = Math.min(DEM.nz - 1.001, Math.max(0, (z - DEM.z0) / DEM.dz));
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, n = DEM.nx;
  // bilinear (smoothstep weights would flatten the slope at every node and terrace the mountains)
  const su = u, sv = v;
  const a = raw[j * n + i], b = raw[j * n + i + 1], c = raw[(j + 1) * n + i], d = raw[(j + 1) * n + i + 1];
  return ((a * (1 - su) + b * su) * (1 - sv) + (c * (1 - su) + d * su) * sv) / 10;
}

// a small seeded value noise for the ground's own bumps
// (the same corners are asked for over and over, wall by wall and point by point: a sine each was 1.7 of 11 s of an opening on a slowed processor, 28 Dec 2026; the last answers are kept, the numbers are the same to the bit)
const HI = new Float64Array(4096).fill(NaN), HJ = new Float64Array(4096), HV = new Float64Array(4096);
function hash(x, z) { const k = (Math.imul(x, 73856093) ^ Math.imul(z, 19349663)) >>> 7 & 4095; if (HI[k] === x && HJ[k] === z) return HV[k]; const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; HI[k] = x; HJ[k] = z; return HV[k] = s - Math.floor(s); }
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
  const m = mountainMask(h) * (1 - onSheet(x, z)); if (m <= 0) return 0;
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
  const conv = foot + Hm * Math.pow(Math.min(t, 1), 0.72) + Math.max(0, t - 1) * Hm, far = Math.min(1, Math.max(0, (-640 - z) / 220)) * onSheet(x, z);
  let y = h + (conv - h) * wn * (1 - 0.8 * far);   // (away from the gorge the finer heights have the slope as it is)
  const own = 1 - onSheet(x, z); if (own > 0) {
  // a few cliff bands: broad treads, short steep risers (b010: big planar faces, not a field of knolls)
  const q = fbm(x * 0.004 + 3, z * 0.004 - 5, 3) * 10 + y * 0.02, fq = q - Math.floor(q);
  const s = Math.min(1, Math.max(0, (fq - 0.84) / 0.13)), st = Math.floor(q) + s * s * (3 - 2 * s);
  y += own * (st - q) * 13 * wn * fbm(x * 0.003 + 8, z * 0.003, 2) * 1.6;
  // big blocks and buttresses (~400 m) with a little 100 m breakup
  y += own * (ridged(x * 0.0024 + 2, z * 0.0024 + 9) - 0.35) * 30 * wn + own * (ridged(x * 0.0095, z * 0.0095 + 4) - 0.35) * 5 * wn; }
  // the gorge end (b010): the rock stands ~3 degrees higher than the 30 m data has it (the radar fills the steep
  // cliff), a near-flat dome ending in a steep wall on the gorge side at bearing ~70 from the classic view
  const u = x * 0.910 - z * 0.415 - 1290, tt = x * 0.415 + z * 0.910;   // along the view, across it (+ = gorge side)
  const wall = Math.min(1, Math.max(0, (135 - tt) / 45)), back = Math.min(1, Math.max(0, (tt + 420) / 260));
  const rad = Math.min(1, Math.max(0, (650 - Math.abs(u)) / 300));
  y += 46 * wall * wall * (3 - 2 * wall) * back * rad * Math.min(1, wn * 1.6);
  return y;
}

// ground height: the elevation data, the city's flat ruin field with mounds, the river's cut, the temple's pit
// (over the hill of Qal'eh Dokhtar the 30 m data is too smooth: fortress/plan.js gives it its terrace, its cut and its ledges)
export function groundY(x, z) { const h = madrasaLand(x, z, archLand(x, z, land0(x, z), STATE.complete), STATE.complete); if (x < -250 && z > 205) return westY(x, z, h, fbm, STATE.complete); return heaped(x, z, inHill(x, z) ? hillY(x, z, h, rockS(x, z).d, fbm, STATE.complete) : h, fbm, STATE.complete); }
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
  if (gw > 0) h += (gorgeY(x, z, rock, fbm) - h) * gw; h = mouthBed(x, z, h, fbm);   // Tang-e Chogan has its own floor, banks and cliff feet
  // the temple (turned with the grid): level ground round it, 6.3 m over the sunken court's floor (the base's sections), meeting the field farther out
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
    if (m < 7.4) p = TF - 0.3;   // the open court (landscape.js cuts the ground away over it and over the stair: templeHole)
    else {
      // (on the SE the palace's own ground begins 10 m off: elevation 4)
      const e = Math.max(Math.abs(lx) - TPIT.edge, -lz - TPIT.edge, (lz - 13) * TPIT.rise / 5), k = Math.min(1, Math.max(0, e / TPIT.rise)); p = ter + (h - ter) * k * k * (3 - 2 * k);
      // today a shelf N of it where the dressed blocks lie (f278, satellite picture: 480-489, -223 to -216)
      const w = STATE.complete ? 0 : 1 - Math.min(1, Math.max(0, (Math.hypot(x - 482.5, z + 221.5) - 7.5) / 5)), q = Math.min(1, Math.max(0, (m - 12.3) / 4)); if (w > 0) p = Math.max(p, ter + (5.05 + (fbm(x * 0.5, z * 0.5, 2) - 0.5) * 0.3 - ter) * q * q * (3 - 2 * q) * w * w * (3 - 2 * w)); }
    h = p;
  }
  return h;
}
// where the ground is cut away: the court, and the open stair with its vault (world x, z), a little inside the masonry that frames them
export function templeHole(x, z) {
  const c = Math.cos(GRID), s = Math.sin(GRID), lx = Math.abs((x - ANAHITA.x) * c - (z - ANAHITA.z) * s), lz = (x - ANAHITA.x) * s + (z - ANAHITA.z) * c;
  return (lx < 7.4 && Math.abs(lz) < 7.4) || (lx < 0.88 && lz > 0 && lz < 19.0);
}
