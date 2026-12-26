// The land: the high summer pastures on Sabalan's north side under the camera (turf, boulder fields, a snow-melt
// stream), the green spurs and the dark rounded foothill that hide the mountain's base, and the massif itself about a
// kilometre off: a wide, ragged wall of summits, the main peak left of centre, a saddle, the twin summits on the right
// (Heram-Dagh), long ridges falling away to both edges, snow lying deep in the gullies between dark lava ribs.
// Units are metres near the camera; far away the world is quietly miniaturised (the massif stands ~230 units high at
// ~1000 units) so its angular size is what the photos from the pastures show, inside the camera's far plane.
// One polar grid around the camera carries all of it, so detail is spread evenly over the screen.
import { BufferGeometry, Group, Float32BufferAttribute, Uint32BufferAttribute, MeshStandardMaterial, Color, Vector2, Vector3, MathUtils } from 'three';
import { simplex2, fbm2, ridged, billow, softRidged, smooth } from './noise.js';
import { U, addUniforms, hazeFrag } from './shade.js';
import { erode } from './erosion.js';
import { BOX } from './massif-detail.js';
import { cutGrid } from './sectors.js';
import { meshInCells } from '../../lib/cells.js';

const DEG = Math.PI / 180;
export const KNOLL = 2.2;
export const CAM_Y = KNOLL + 1.65;

// The skyline, traced from the classic photo of the massif from the north at 2.6x (x, y in the enlarged pixels): the
// left ridge, the shoulder, the flat broken crown of the main summit, the saddle, the two nearly equal right-hand
// crowns, the ridge on the right. One pixel of the photo is 0.0805 degrees both ways, the summit stands at az -6, 12.7 up.
const px = ([x, y]) => [(x / 2.6 - 312) * 0.0805 - 6, 12.7 - (y / 2.6 - 15.4) * 0.0805];
const SKY = [[-75, 0.8], [-60, 1.1], [-48, 1.7], [-39, 2.4],
  ...[[0, 345], [60, 318], [100, 300], [160, 288], [200, 275], [260, 240], [330, 205], [380, 182], [430, 165], [520, 130], [580, 115], [605, 94], [640, 68], [665, 61], [690, 64],
    [725, 62], [755, 50], [790, 40], [830, 39], [860, 42], [880, 56], [900, 68], [960, 100], [1040, 138], [1070, 139], [1100, 142], [1200, 155], [1215, 143], [1240, 118], [1270, 105], [1290, 103],
    [1320, 108], [1350, 102], [1375, 112], [1400, 120], [1460, 143], [1500, 112], [1530, 104], [1560, 102], [1610, 105], [1670, 102], [1690, 112], [1720, 130], [1800, 170], [1870, 215], [1930, 225], [2000, 262]].map(px),
  [36, 4.6], [44, 3.3], [54, 2.3], [66, 1.5], [78, 0.9]];
// the dark rounded foothill before it, from the same photo
const DOME = [[-60, 0], [-34, 0.6], ...[[200, 392], [330, 350], [430, 330], [480, 310], [560, 275], [640, 278], [720, 262], [800, 238], [900, 218], [1000, 230], [1070, 240], [1150, 265], [1230, 305], [1310, 330], [1480, 345], [1700, 372], [2000, 400]].map(px), [40, 0.8], [60, 0]];
// where bare rock stands out of the snow, traced from the same photo (x, y, half width, half height in its pixels, how
// much rock, how far the patch leans down to the right): the walls under the left shoulder and round the crown, the
// broken ribs of the two right-hand crowns, thin streaks on the saddle, the speckled foot of the snow
const WALLS = [[245, 203, 31, 23, 1, -0.5], [325, 205, 32, 25, 1, 0.7], [280, 245, 28, 17, 0.9, -0.3], [218, 230, 24, 11, 0.75, -0.5], [300, 184, 28, 6, 0.6, 0], [160, 246, 24, 6, 0.8, -0.45], [105, 270, 26, 4, 0.55, -0.45],
  [505, 214, 24, 15, 0.95, 0.4], [488, 206, 14, 10, 0.6, -0.6], [565, 235, 34, 12, 0.95, 0.15], [618, 221, 15, 13, 0.7, 0.5], [675, 242, 34, 7, 0.85, 0.35], [545, 222, 18, 8, 0.5, 0.4], [430, 250, 34, 13, 0.5, 0.45], [485, 256, 48, 14, 0.55, 0.45], [580, 276, 40, 8, 0.7, 0.2], [405, 222, 24, 9, 0.45, 0.4], [735, 262, 30, 6, 0.5, 0.35]];
const wallAt = (az, el) => { const X = (az / DEG + 6) / 0.0805 + 312, Y = 177 + (12.7 - el / DEG) / 0.0805; let w = 0; for (const [x, y, a, b, k, l] of WALLS) { const dx = X - x, dy = Y - y - dx * l; w = Math.max(w, k * (1 - smooth(0.35, 1.35, Math.hypot(dx / a, dy / b)))); } return w; };
const SPINE = 1000; // distance of the crest line
export const PEAKS = [{ az: -5.5 * DEG, el: 12.7 * DEG }, { az: 9.8 * DEG, el: 10.7 * DEG }, { az: 18.7 * DEG, el: 10.7 * DEG }];

const lin = (hex) => new Color(hex); // three converts sRGB hex to linear
const C = {
  meadow: lin('#4d6e27'), meadowLush: lin('#3f6424'), meadowYel: lin('#748432'), dry: lin('#8a8656'),
  soil: lin('#4e4334'), brown: lin('#6e5e4c'), scree: lin('#7a7068'), screeRed: lin('#7c5a48'),
  dome: lin('#2a4126'), domeHi: lin('#3a5030'), spur: lin('#4d6a33'), lowSlope: lin('#4a5a3c'),
  rockHi: lin('#56575a'), rockDark: lin('#2c2c30'), rockRed: lin('#62483e'), tuff: lin('#7a726a'),
  domeTop: lin('#554a4b'), talus: lin('#a08b74'), trod: lin('#83715a'), trodDark: lin('#5f5040'),
  wet: lin('#33352a'), gravel: lin('#a39f95'),
};

// ------------------------------------------------------------------ the stream: a smooth path down the pasture
function streamPath() {
  // it comes off the mountain right of the fore-dome, winds down through the pasture, swings across in front of us
  // ~30-50 m out and leaves on the left (the snow-melt brooks of the Sabalan pastures, a few metres wide)
  const P = [[150, -900], [118, -700], [92, -520], [96, -400], [70, -300], [47, -250], [42, -205], [60, -165], [64, -122], [40, -80], [12, -53], [-14, -44], [-34, -46], [-58, -38], [-92, -42], [-140, -30], [-210, -40], [-330, -20]];
  const pts = [];
  const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    const seg = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.2);
    for (let k = 0; k < seg; k++) { const t = k / seg; pts.push(new Vector2(cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t))); }
  }
  pts.push(new Vector2(...P[P.length - 1]));
  const w = pts.map((p, i) => 2.9 + 0.8 * Math.sin(i * 0.05) + 0.55 * Math.sin(i * 0.17) + 0.45 * Math.sin(i * 0.41 + 1) + 0.25 * Math.sin(i * 0.83) - Math.min(2.3, Math.max(0, -p.y - 110) / 140));
  const X0 = -360, Z0 = -720, CS = 1.0, NX = Math.ceil(620 / CS), NZ = Math.ceil(730 / CS);
  const dist = new Float32Array(NX * NZ).fill(9999), wid = new Float32Array(NX * NZ).fill(3);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], pad = 10;
    const gx0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - pad - X0) / CS)), gx1 = Math.min(NX - 1, Math.ceil((Math.max(a.x, b.x) + pad - X0) / CS));
    const gz0 = Math.max(0, Math.floor((Math.min(a.y, b.y) - pad - Z0) / CS)), gz1 = Math.min(NZ - 1, Math.ceil((Math.max(a.y, b.y) + pad - Z0) / CS));
    const abx = b.x - a.x, abz = b.y - a.y, L2 = abx * abx + abz * abz || 1;
    for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) {
      const px = X0 + gx * CS, pz = Z0 + gz * CS;
      const t = MathUtils.clamp(((px - a.x) * abx + (pz - a.y) * abz) / L2, 0, 1);
      const d = Math.hypot(px - a.x - abx * t, pz - a.y - abz * t), k = gz * NX + gx;
      if (d < dist[k]) { dist[k] = d; wid[k] = w[i]; }
    }
  }
  const D1 = CS, D2 = CS * Math.SQRT2;
  const relax = (k, kk, d) => { if (dist[kk] + d < dist[k]) { dist[k] = dist[kk] + d; wid[k] = wid[kk]; } };
  for (let gz = 0; gz < NZ; gz++) for (let gx = 0; gx < NX; gx++) {
    const k = gz * NX + gx;
    if (gx > 0) relax(k, k - 1, D1);
    if (gz > 0) { relax(k, k - NX, D1); if (gx > 0) relax(k, k - NX - 1, D2); if (gx < NX - 1) relax(k, k - NX + 1, D2); }
  }
  for (let gz = NZ - 1; gz >= 0; gz--) for (let gx = NX - 1; gx >= 0; gx--) {
    const k = gz * NX + gx;
    if (gx < NX - 1) relax(k, k + 1, D1);
    if (gz < NZ - 1) { relax(k, k + NX, D1); if (gx < NX - 1) relax(k, k + NX + 1, D2); if (gx > 0) relax(k, k + NX - 1, D2); }
  }
  const sample = (arr, x, z, dflt) => {
    const fx = (x - X0) / CS, fz = (z - Z0) / CS;
    if (fx < 0 || fz < 0 || fx >= NX - 1 || fz >= NZ - 1) return dflt;
    const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz, k = iz * NX + ix;
    return (arr[k] * (1 - tx) + arr[k + 1] * tx) * (1 - tz) + (arr[k + NX] * (1 - tx) + arr[k + NX + 1] * tx) * tz;
  };
  return { pts, w, dist: (x, z) => sample(dist, x, z, 400), width: (x, z) => sample(wid, x, z, 3) };
}

// the crest height for an azimuth: a measured line, linear between points (crests stay crisp)
// read from a table every 0.02 degrees
const TABLES = new Map();
function crestEl(az, SKY) {
  let t = TABLES.get(SKY);
  if (!t) { t = new Float64Array(8202); for (let i = 0; i < t.length; i++) t[i] = crestAt((i * 0.02 - 82) * DEG, SKY); TABLES.set(SKY, t); }
  const f = Math.max(0, Math.min(8200, (az / DEG + 82) * 50)), i = f | 0; return t[i] + (t[i + 1] - t[i]) * (f - i);
}
function crestAt(az, SKY) {
  const a = az / DEG;
  if (a <= SKY[0][0]) return SKY[0][1] * DEG;
  for (let i = 1; i < SKY.length; i++) if (a <= SKY[i][0]) {
    const [a0, e0] = SKY[i - 1], [a1, e1] = SKY[i], t = (a - a0) / (a1 - a0);
    return (e0 + (e1 - e0) * t) * DEG;
  }
  return SKY[SKY.length - 1][1] * DEG;
}

// ------------------------------------------------------------------ the ravine's wall (Shirvan-Darreh), on the right bank
// Foot line of the cut wall, from the ravine mouth round to the right; the grassy plateau stands CLIFF_H above it.
export const CLIFF = [[62, -262], [66, -238], [76, -219], [88, -209], [101, -205], [112, -196], [119, -183], [131, -174], [146, -170], [164, -160]];
export const CLIFF_H = (t) => 12 * smooth(0, 0.14, t) * (1 - 0.75 * smooth(0.72, 1, t));
function cliffAt(x, z) {
  if (x < 30 || x > 290 || z > -110 || z < -400) return null;
  let best = 1e9, bt = 0, side = 1;
  const n = CLIFF.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, az] = CLIFF[i], [bx, bz] = CLIFF[i + 1], dx = bx - ax, dz = bz - az;
    const t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), qx = x - ax - dx * t, qz = z - az - dz * t, d = Math.hypot(qx, qz);
    if (d < best) { best = d; bt = (i + t) / n; side = dx * qz - dz * qx < 0 ? 1 : -1; }
  }
  const s = best * side, H = CLIFF_H(bt);                          // s > 0: behind the wall
  return { lift: H * (0.18 * smooth(-16, 0, s) + 0.82 * smooth(0.4, 4.5, s)) * (1 - smooth(45, 130, s)), k: H / 12 * smooth(-18, -1, s) * (1 - smooth(0.5, 5, s)) };
}
// the nomads' camp: where the turf is trodden to bare earth, 0..1 (round the tents, in the fold, along the paths)
export const CAMP = {
  tents: [{ x: -9.5, z: -64, R: 3.6, door: 8, open: true, seed: 1 }, { x: -24, z: -71, R: 3.1, door: 34, seed: 2 }, { x: -39, z: -65, R: 2.9, door: 22, seed: 3 }, { x: -31, z: -86, R: 3.2, door: -12, seed: 4 }],
  ridge: [{ x: 5.5, z: -72, rot: 62, L: 7, W: 3.6, H: 2.5, sheet: true }, { x: -50, z: -74, rot: 20, L: 3.6, W: 3, H: 2.3 }],
  fold: { x: 22, z: -90, rx: 11, rz: 7 },
  bridge: { x: -13, z: -44 },
  paths: [[[0, 3], [-3, -14], [-9, -30], [-12.5, -40], [-13.5, -48], [-10, -58]], [[-9, -58], [-24, -65], [-40, -59]], [[-9, -58], [4, -66], [10.5, -66.5], [16, -78]], [[-24, -65], [-29.5, -70], [-31, -80]]],
};
function wornAt(x, z) {
  if (x < -64 || x > 44 || z > 6 || z < -108) return 0;
  let w = 0;
  for (const t of CAMP.tents) w = Math.max(w, 1 - smooth(t.R + 0.5, t.R + 5.5, Math.hypot(x - t.x - Math.sin(t.door * DEG) * 2, z - t.z - Math.cos(t.door * DEG) * 2)));
  for (const t of CAMP.ridge) w = Math.max(w, 1 - smooth(t.L * 0.4, t.L * 0.4 + 4, Math.hypot(x - t.x, z - t.z)));
  const f = CAMP.fold; w = Math.max(w, 1 - smooth(0.85, 1.5, Math.hypot((x - f.x) / f.rx, (z - f.z) / f.rz)));
  for (const p of CAMP.paths) for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], dx = bx - ax, dz = bz - az, t = MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    w = Math.max(w, 0.8 * (1 - smooth(0.25, 0.9, Math.hypot(x - ax - dx * t, z - az - dz * t))));
  }
  return w;
}

// ------------------------------------------------------------------ the land's height and look
export function makeLand() {
  const nA = simplex2(11), nB = simplex2(23), nC = simplex2(37), nD = simplex2(41), nE = simplex2(53), nF = simplex2(67), nG = simplex2(79);
  const river = streamPath();
  let ero = () => 0;

  // the massif: a crest line ~1 km off, its height set so each azimuth shows the measured elevation; in front of it
  // the face falls toward us (steep under the summits, easing out), cut by spurs and gullies along the fall line
  function massif(x, z, r, az, o) {
    const crestR = SPINE * (1 + 0.04 * Math.sin(az * 3.1 + 0.6)) + 50 * Math.exp(-Math.pow((az + 0.1) / 0.12, 2));
    const el = crestEl(az, SKY);
    const Hs = crestR * Math.tan(el) + CAM_Y;                    // the crest height at this azimuth
    const dd = crestR - r;                                       // how far in front of the crest
    const wq = fbm2(nG, x * 0.004, z * 0.004, 2);
    const reach = Hs * (2.35 + 0.4 * wq);                        // horizontal reach of the face (~23° on average)
    let prof;
    if (dd >= 0) { const u = Math.min(1, dd / reach); prof = Math.pow(1 - u, 1.55) * (1 - 0.12 * u * (1 - u)); }
    else prof = Math.max(0, 1 - Math.pow(-dd / (Hs * 1.4), 1.2));
    const u = MathUtils.clamp(dd / reach, 0, 1);
    // big rock ribs and the gullies between them, true ridges in the ground plane (warped, so they fork and wander),
    // finer broken rock on top: the finest relief is baked per pixel (massif-detail.js)
    const t = az * crestR;                                       // across-slope coordinate
    const wx = nG(t * 0.011, dd * 0.011 + 4) * 26, wy = nG(t * 0.011 + 9, dd * 0.011) * 26;
    const R1 = ridged(nB, (t + wx * 1.4) * 0.0085, (dd + wy) * 0.0075, 4, 2.1, 0.5), R2 = ridged(nE, (t + wx) * 0.026, (dd + wy) * 0.026, 3);
    const amp = Hs * 0.125 * smooth(0.0, 0.16, u) * (1 - 0.85 * smooth(0.55, 1.0, u));
    const rough = (R1 - 0.55) * amp + (R2 - 0.5) * amp * 0.28 + (dd > -30 ? nF(t * 0.16, dd * 0.05) * 0.9 + nC(t * 0.5, dd * 0.1) * 0.45 : 0) * smooth(60, 140, Hs);
    const h = Hs * prof + rough;
    if (o) { o.mu = u; o.rib = smooth(0.62, 0.9, R1); o.gul = smooth(0.5, 0.25, R1); o.Hs = Hs; }
    return h;
  }

  // returns the height, and fills `o` with what the colour needs
  function land(x, z, o, raw, fast) {
    const r = Math.hypot(x, z), az = Math.atan2(x, -z);
    // the pasture: gentle swells, flat right under the camera, rising slowly toward the mountain
    let h = 0.3 * fbm2(nA, x * 0.05, z * 0.05, 3) * smooth(2, 12, r) + 1.6 * fbm2(nB, x * 0.012, z * 0.012, 3) * smooth(5, 60, r);
    h += Math.max(0, -z - 30) * 0.022 * smooth(20, 80, r);
    h += KNOLL * Math.exp(-r / 12) * (1 - 0.15 * smooth(0, 3, r));
    const rd = river.dist(x, z), rw = river.width(x, z);
    // hummocks and the low mounds the old boulder fields make
    const hum = r > 14 && r < 520 ? billow(nC, x * 0.11, z * 0.11, 2) * smooth(-0.2, 0.3, fbm2(nF, x * 0.012 + 5, z * 0.012, 2)) * smooth(14, 45, r) * smooth(rw * 0.5 + 2, rw * 0.5 + 10, rd) : 0;
    h += 0.6 * hum;
    const cl = cliffAt(x, z);                                       // the plateau behind the ravine's cut wall
    if (cl) { h += cl.lift; if (o) o.cliff = cl.k; } else if (o) o.cliff = 0;
    const vf = smooth(rw * 0.5 + 5, rw * 0.5 + 60, rd);              // the stream runs in a shallow trough
    if (fast && r < 68) {
      const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 1.6, rd);
      if (o) { o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; }
      return h - 0.45 * bed - 1.1 * (1 - vf);
    }
    // the green spurs of the lower mountain: soft rounded ridges running down toward us, higher with distance
    let spur = 0, sr = 0, dome = 0, mas = 0, side = 0, wx = 0, wz = 0;
    if (r > 90) {
      wx = fbm2(nC, x * 0.0025, z * 0.0025, 2) * 120; wz = fbm2(nD, x * 0.0025 + 7, z * 0.0025, 2) * 120;
      sr = softRidged(nE, (x + wx) * 0.005, (z + wz) * 0.0022, 3, 2.07, 0.3, 0.12); // stretched across: ridges run toward us
      const famp = smooth(90, 330, r) * (6 + 18 * smooth(200, 700, r)) * (0.6 + 0.4 * (0.5 + 0.5 * fbm2(nF, x * 0.002, z * 0.002, 2)));
      spur = Math.pow(sr, 1.5) * famp + billow(nB, (x + wx) * 0.004, (z + wz) * 0.004, 3) * famp * 0.25;
      // the dark rounded foothill in front of the massif's base (the photos all show it, a smooth whale-back)
      const de = crestEl(az, DOME) * 1.0, dcr = 600 + 40 * Math.sin(az * 5 + 1), dr = (r - dcr) / (r < dcr ? 215 : 120);
      const dh = Math.max(0, dcr * Math.tan(de) + CAM_Y - 17);
      // drained by shallow branching valleys that run down toward us
      const dv = softRidged(nG, (az * 600 + wx * 0.35) * 0.012, r * 0.0042 + 3, 3, 2.1, 0.42, 0.05);
      dome = dh * Math.exp(-dr * dr) * (1 + (dv - 0.62) * 0.17 * smooth(0.05, 0.5, Math.abs(dr)));
      // a closer grassy ridge low on the right, where the Shirvan-Darreh valley opens
      const sa = (az - 40 * DEG) / (14 * DEG), srr = (r - 280) / 110;
      side = 20 * Math.exp(-sa * sa - srr * srr) * (0.75 + 0.5 * sr);
    }
    if (r > 420) mas = massif(x, z, r, az, o);
    spur *= vf; side *= vf;
    const base = h + (spur + side) * (1 - 0.75 * smooth(15, 80, mas));
    // the foothill and the massif rise out of the spurs: the higher one wins, blended softly
    const top = Math.max(dome, mas), low = Math.min(dome, mas);
    const blend = top + Math.max(0, low - Math.abs(dome - mas)) * 0.35;
    h = base + blend;
    const ed = raw ? 0 : MathUtils.clamp(ero(x, z) * 0.6, -9, 6) * smooth(120, 260, r) * (1 - 0.45 * smooth(8, 40, dome) * (dome > mas ? 1 : 0)) * (1 - 0.4 * smooth(90, 190, mas));
    h += ed;
    const bed = 1 - smooth(rw * 0.5, rw * 0.5 + 1.6, rd);
    h -= (0.45 * bed + 1.1 * (1 - vf)) * (1 - 0.7 * smooth(140, 300, r));
    if (o) {
      o.ed = ed; o.r = r; o.az = az; o.spur = spur; o.sr = sr; o.dome = dome; o.mas = mas; o.rd = rd; o.rw = rw; o.bed = bed; o.hum = hum; o.side = side;
      o.domeWin = dome > mas ? 1 : 0;
      o.pat = fbm2(nD, x * 0.03, z * 0.03, 3); o.pat2 = fbm2(nF, x * 0.006, z * 0.006, 3);
      if (r <= 420) { o.mu = 1; o.rib = 0; o.gul = 0; o.Hs = 0; }
    }
    return h;
  }
  const t0 = performance.now();
  ero = erode((x, z) => land(x, z, null, true), { x0: -900, z0: -1250, cell: 5, nx: 360, nz: 200, drops: 36000 });
  if (/[?&]debug=1/.test(location.search)) console.log('sabalan erosion', (performance.now() - t0).toFixed(0), 'ms');
  const flowers = (x, z) => MathUtils.clamp((fbm2(nF, x * 0.008, z * 0.008, 3) + 0.15) * 2.2, 0, 1) * MathUtils.clamp(0.5 + fbm2(nA, x * 0.09, z * 0.09, 3) * 1.6, 0, 1);
  const yellow = (x, z) => smooth(0.0, 0.22, fbm2(nB, x * 0.016 + 3, z * 0.022 - 7, 3) + 0.03) * MathUtils.clamp(0.7 + fbm2(nC, x * 0.09, z * 0.09, 2) * 1.1, 0, 1); // dense colonies with clear turf between
  const wmap = new Float32Array(271 * 286);
  for (let j = 0; j < 286; j++) for (let i = 0; i < 271; i++) wmap[j * 271 + i] = wornAt(-64 + i * 0.4, -108 + j * 0.4);
  const wornMap = (x, z) => { const fx = (x + 64) * 2.5, fz = (z + 108) * 2.5; if (!(fx >= 0 && fz >= 0 && fx < 270 && fz < 285)) return 0; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * 271 + i; return (wmap[k] * (1 - u) + wmap[k + 1] * u) * (1 - v) + (wmap[k + 271] * (1 - u) + wmap[k + 272] * u) * v; };
  const worn = (x, z) => { const w = wornMap(x, z); return w <= 0 ? 0 : MathUtils.clamp(w * 1.25 + fbm2(nA, x * 0.35, z * 0.35, 2) * 0.55 * (1 - w * 0.6), 0, 1); };
  return { land, river, flowers, yellow, worn };
}

// ------------------------------------------------------------------ the land's material
const SHADOW = `#include <lights_fragment_end>
        { float sh = mix(0.07, 1.0, smoothstep(0.0, 1.0, vSun)); reflectedLight.directDiffuse *= sh; reflectedLight.directSpecular *= sh; }`;

// one material for the pasture and one for everything past FAR_R (foothill, massif): each leaves out what the other shows
const FAR_R = 400;
export function landMaterial(tex) { return [landPart(tex, false), landPart(tex, true)]; }
function landPart(tex, far) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  const uni = { uDetail: { value: tex.detail }, uDetailN: { value: tex.normal }, uSnow: { value: lin('#f4f6fa') }, uPoppy: { value: lin('#e2c21c') }, uRockDark: { value: C.rockDark }, uMD: { value: tex.massif }, uBox: { value: BOX },
    uDoor: { value: CAMP.tents.map((t) => new Vector3(t.x + Math.sin(t.door * DEG) * (t.R + 0.4), t.z + Math.cos(t.door * DEG) * (t.R + 0.4), t.open ? 1 : 0.12)) } };
  if (far) m.defines = { ...m.defines, FAR: 1 };
  m.onBeforeCompile = (sh) => {
    addUniforms(sh); Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aSnow; attribute float aPoppy; attribute float aRock; attribute float aSun; attribute float aYel; attribute float aMas; attribute float aWall; varying float vWall; varying float vSun; varying float vYel; varying float vSnow; varying float vPoppy; varying float vRock; varying float vMas; varying vec3 vW; varying vec3 vN; varying float vDist;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vSnow = aSnow; vPoppy = aPoppy; vRock = aRock; vSun = aSun; vYel = aYel; vMas = aMas; vWall = aWall; vW = position; vN = normal; vDist = length(position.xz - cameraPosition.xz);`);
    // the kilometres of clear air before the foothill and the massif turn the dark land deep blue; the snow stays white
    sh.fragmentShader = hazeFrag(sh.fragmentShader).replace('float hz = 1.0 - exp(-uHazeK * vFogDepth);', `gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.085, 0.165, 0.30), vec3(0.2, 0.265, 0.375), vMas), mix(0.5, 0.52, vMas) * smoothstep(230.0, 620.0, vFogDepth) * (1.0 - uNight) * (1.0 - landSnow));
    float hz = (1.0 - exp(-uHazeK * vFogDepth)) * (1.0 - 0.62 * landSnow * (1.0 - uNight));`)
      .replace('#include <common>', `#include <common>
        uniform sampler2D uDetail; uniform sampler2D uDetailN; uniform vec3 uSnow; uniform vec3 uPoppy; uniform vec3 uRockDark; uniform sampler2D uMD; uniform vec4 uBox; uniform vec3 uDoor[4];
        varying float vWall; varying float vSnow; varying float vPoppy; varying float vRock; varying float vSun; varying float vYel; varying float vMas; varying vec3 vW; varying vec3 vN; varying float vDist;
        float landSnow; vec3 mN;`)
      .replace('#include <lights_fragment_end>', SHADOW)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 wp = vW.xz;
        vec4 dA = texture2D(uDetail, wp * 0.19);             // ~5 m
        vec4 dB = texture2D(uDetail, wp * 0.021 + 0.37);     // ~48 m
        #ifdef FAR
        vec4 dC = vec4(0.5);
        #else
        vec4 dC = texture2D(uDetail, wp * 1.1 + 0.11);       // ~1 m, near the camera
        #endif
        float az = atan(vW.x, -vW.z), rr = length(vW.xz);
        // streaks running straight down the massif's face (its fall line is roughly toward us): angle across, height along
        vec4 dS = texture2D(uDetail, vec2(az * 3.2 + (dB.a - 0.5) * 0.05, vW.y * 0.006));
        vec4 dS2 = texture2D(uDetail, vec2(az * 11.0 + (dA.a - 0.5) * 0.02 + 0.37, vW.y * 0.02));
        // the baked fine relief of the massif: tilts the ground, so rock walls stand out and the snow slides off them
        #ifdef FAR
        vec4 md = texture2D(uMD, (wp - uBox.xy) / uBox.zw);
        #else
        vec4 md = vec4(0.0);
        #endif
        mN = normalize(normalize(vN) + vec3(-md.x, 0.0, -md.y) * vMas * 0.72);
        float nearK = 1.0 - smoothstep(6.0, 45.0, vDist);
        vec3 c = diffuseColor.rgb;
        float plain = smoothstep(30.0, 60.0, vDist) * (1.0 - smoothstep(250.0, 500.0, vDist)) * step(vSnow, 0.3);
        c *= 0.8 + 0.4 * dB.a + plain * (dB.r - 0.5) * 0.5;
        c *= 0.86 + 0.28 * dA.r + plain * (dA.g - 0.5) * 0.35;
        // yellow flower drifts seen from afar: a wash over the turf, thicker and thinner in streaks
        c = mix(c, vec3(0.52, 0.45, 0.04) * (0.75 + 0.5 * dA.r), vYel * smoothstep(14.0, 45.0, vDist) * (0.3 + 0.55 * smoothstep(0.3, 0.7, dA.g)) * step(vSnow, 0.3));
        c = mix(c, c * (0.55 + 0.9 * dC.r) * vec3(1.0, 1.02, 0.9), nearK * 0.8);
        // bare rock on the massif and the spurs: dark lava ribs, grey-violet andesite, rusty tuff, scree streaks
        {
          float rk = vRock * (1.0 - nearK);
          if (rk > 0.004) {
            vec3 wn = normalize(vN);
            float streak = dS.g * 0.6 + dS2.g * 0.4;
            float cliff = smoothstep(0.85, 0.55, wn.y);
            vec3 rc = c * (0.72 + 0.5 * streak) * mix(1.0, 0.85 + 0.3 * dA.a, cliff);
            rc = mix(rc, uRockDark * (0.8 + 0.4 * dA.r), smoothstep(0.45, 0.25, streak) * 0.3 * vMas);   // darker runnels
            rc = mix(rc, rc * vec3(1.25, 0.95, 0.78), smoothstep(0.58, 0.8, dB.r) * 0.55);               // rusty tuff
            rc *= mix(1.0, 0.8 + 0.4 * dA.a, 1.0 - cliff);
            c = mix(c, rc, rk);
          }
        }
        float sn = 0.0;
        #ifdef FAR
        // snow: the vertex says how deep it lies for the height; it holds on gentle ground and in the runnels, slides off
        // the rock walls and is blown off the sharp ribs. Low down it breaks into bands and patches between bare ground
        // rock shows on the steep upper walls in broad areas, fine-grained and soft-edged; the flanks lie white
        float wall = smoothstep(0.12, 0.75, vWall + (dB.a - 0.5) * 0.7 + (texture2D(uDetail, wp * 0.0062 + 0.13).a - 0.5) * 0.5 * smoothstep(0.0, 0.2, vWall));
        vec4 dF = texture2D(uDetail, wp * 0.43 + 0.6);
        float grain = (dA.r - 0.5) * 0.35 + (dF.r - 0.5) * 0.6 + (dF.a - 0.5) * 0.3 + (dS2.g - 0.5) * 0.45;
        float hold = mix(-0.03 + (mN.y - 0.75) * 0.9 - clamp(md.a, -1.5, 1.5) * 0.04, (mN.y - 0.86) * 1.5 - clamp(md.a, -1.5, 1.5) * 0.14 - 0.27, wall);
        float sv = min(vSnow, 0.95) + hold + grain * mix(0.85, 1.5, wall);
        sn = smoothstep(0.2, 0.66, sv) * smoothstep(-0.95, -0.7, vSnow);
        landSnow = sn;
        c = mix(c, uRockDark * (0.7 + 1.1 * dA.a + 2.6 * max(0.0, dF.r - 0.45) + 1.6 * max(0.0, dS2.g - 0.45)) * (1.0 + 0.35 * md.a), vMas * (1.0 - sn) * 0.55 * smoothstep(-0.2, 0.4, vSnow));
        c = mix(c, uSnow * (0.94 + 0.08 * dA.a), sn);
        #else
        landSnow = 0.0;
        // flowers seen from afar: specks where the vertex says there is a patch
        float pp = smoothstep(0.62, 0.8, dA.b * (0.35 + vPoppy)) * (1.0 - nearK * 0.6) * (1.0 - sn);
        c = mix(c, uPoppy * mix(1.0, 0.85, dC.r), pp);
        #endif
        // tussocks, cushions and stones: an irregular stipple over the pasture and the spurs
        float tus = texture2D(uDetail, wp * 0.085 + 0.21).b * (0.3 + texture2D(uDetail, wp * 0.013).a);
        c *= 1.0 - 0.4 * smoothstep(0.3, 0.7, tus) * smoothstep(30.0, 70.0, vDist) * (1.0 - sn);
        #ifndef FAR
        // grey boulders breaking through the turf (the pastures are strewn with them)
        float oc = smoothstep(0.6, 0.67, dB.a * 0.55 + texture2D(uDetail, wp * 0.0057 + 0.4).a * 0.55) * smoothstep(0.03, 0.3, vRock + 0.15 * smoothstep(60.0, 120.0, vDist) * (1.0 - vMas)) * (1.0 - nearK) * (1.0 - sn) * (1.0 - smoothstep(170.0, 330.0, vDist));
        c = mix(c, vec3(0.2, 0.195, 0.19) * (0.6 + 0.8 * dA.a), oc * 0.75);
        #endif
        float lum = dot(c, vec3(0.3, 0.55, 0.15));
        c = mix(c, vec3(lum), 0.08 * smoothstep(60.0, 450.0, vDist));
        c = mix(c, vec3(lum) * vec3(0.8, 0.9, 1.15), 0.45 * uNight);
        diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.55, landSnow);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uSnow * mix(vec3(1.0, 0.99, 0.97), vec3(0.8, 0.9, 1.1), uNight) * landSnow * (0.05 * uNight + 0.3 * (1.0 - uNight) * vMas); // snow keeps a faint glow under the moon
        #ifndef FAR
        for (int i = 0; i < 4; i++) { vec2 q = vW.xz - uDoor[i].xy; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.5, 0.17) * uDoor[i].z * 2.6 * uNight / (1.0 + dot(q, q) * 0.22); }  // lamp light from the doors
        #endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 dn = texture2D(uDetailN, wp * 0.19).xyz * 2.0 - 1.0;
          #ifdef FAR
          dn.xy *= 0.55;
          #else
          vec3 dn2 = texture2D(uDetailN, wp * 1.1 + 0.11).xyz * 2.0 - 1.0;
          dn.xy = dn.xy * 0.55 + dn2.xy * 0.6 * nearK;
          #endif
          vec3 Tv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
          vec3 Bv = normalize((viewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
          normal = normalize(normal + (dn.x * Tv + dn.y * Bv) * (1.0 - landSnow * 0.6) * (1.0 - smoothstep(250.0, 600.0, vDist)));
          #ifdef FAR
          vec3 mV = normalize((viewMatrix * vec4(normalize(mix(mN, normalize(vN + vec3(-md.x, 0.0, -md.y) * 0.4 * vMas), landSnow)), 0.0)).xyz);
          normal = normalize(mix(normal, mV, vMas));
          #endif
        }`);
  };
  return m;
}

function gridGeometry(nA, nR, shape, paint) {
  const V = (nA + 1) * (nR + 1), pos = new Float32Array(V * 3), col = new Float32Array(V * 3), snow = new Float32Array(V), pop = new Float32Array(V), rock = new Float32Array(V), yel = new Float32Array(V), mas = new Float32Array(V), wal = new Float32Array(V);
  const o = { x: 0, y: 0, z: 0, c: new Color(), snow: 0, poppy: 0, rock: 0, yel: 0, mas: 0 };
  let k = 0;
  for (let j = 0; j <= nR; j++) for (let i = 0; i <= nA; i++, k++) { shape(i, j, k, o); pos[k * 3] = o.x; pos[k * 3 + 1] = o.y; pos[k * 3 + 2] = o.z; }
  const idx = new Uint32Array(nA * nR * 6); let n = 0;
  for (let j = 0; j < nR; j++) for (let i = 0; i < nA; i++) {
    const a = j * (nA + 1) + i, b = a + 1, c = a + nA + 1, d = c + 1;
    idx[n++] = a; idx[n++] = c; idx[n++] = b; idx[n++] = b; idx[n++] = c; idx[n++] = d;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(new Uint32BufferAttribute(idx, 1));
  upright(g);
  const nor = g.attributes.normal.array;
  for (k = 0; k < V; k++) { o.yel = 0; o.mas = 0; o.wall = 0; paint(k, nor[k * 3 + 1], o); col[k * 3] = o.c.r; col[k * 3 + 1] = o.c.g; col[k * 3 + 2] = o.c.b; snow[k] = o.snow; pop[k] = o.poppy; rock[k] = o.rock; yel[k] = o.yel; mas[k] = o.mas; wal[k] = o.wall; }
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('aSnow', new Float32BufferAttribute(snow, 1)); g.setAttribute('aPoppy', new Float32BufferAttribute(pop, 1)); g.setAttribute('aRock', new Float32BufferAttribute(rock, 1));
  g.setAttribute('aYel', new Float32BufferAttribute(yel, 1)); g.setAttribute('aMas', new Float32BufferAttribute(mas, 1)); g.setAttribute('aWall', new Float32BufferAttribute(wal, 1));
  return g;
}

function upright(g) {
  g.computeVertexNormals();
  const n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i += 97) s += n.getY(i);
  if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}

// The sun never moves, so shadows are worked out once: from every vertex a ray climbs toward the sun over the grid's
// own heights; how nearly something blocks it gives a soft-edged shadow, 0 (dark) to 1 (lit).
function bakeSun(g, nA, nR, toIJ, { row0 = 0, stride = 4, t0 = () => 1.5, steps = 14, growth = 1.4, soft = 0.1 } = {}) {
  const P = g.attributes.position.array, W = nA + 1, V = W * (nR + 1), out = new Float32Array(V).fill(1), ij = [0, 0];
  const sd = U.uSunDir.value, sl = Math.hypot(sd.x, sd.z), dx = sd.x / sl, dz = sd.z / sl, tan = sd.y / sl;
  const hAt = (x, z) => {
    if (!toIJ(x, z, ij)) return -1e9;
    const fi = ij[0], fj = ij[1]; if (fi < 0 || fj < 0 || fi >= nA || fj >= nR) return -1e9;
    const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * W + i;
    return (P[k * 3 + 1] * (1 - u) + P[k * 3 + 4] * u) * (1 - v) + (P[(k + W) * 3 + 1] * (1 - u) + P[(k + W) * 3 + 4] * u) * v;
  };
  for (let j = row0; j <= nR; j++) {
    for (let i = 0; i <= nA; i += stride) {
      const k = j * W + i, x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2];
      let s = 1, t = t0(x, z);
      for (let n = 0; n < steps; n++, t *= growth) {
        const h = hAt(x + dx * t, z + dz * t); if (h < -1e8) continue;
        const c = (y + t * tan - h) / (t * soft) + 0.2;
        if (c < s) { s = c; if (s <= 0) break; }
      }
      out[k] = Math.max(0, s);
    }
    for (let i = 0; i <= nA; i++) {
      const a = i - i % stride; if (a === i) continue;
      const b = Math.min(nA - nA % stride, a + stride), f = (i - a) / stride;
      out[j * W + i] = out[j * W + a] * (1 - f) + out[j * W + b] * f;
    }
  }
  g.setAttribute('aSun', new Float32BufferAttribute(out, 1));
}

// ------------------------------------------------------------------ the land around the camera
export function landMesh(L, mat, { A0 = -64 * DEG, A1 = 64 * DEG, nA = 960, nG = 260, nL = 280, R0 = 1.5, RG = 220, R1 = 1260, cut = 5 } = {}) {
  const nR = nG + nL;
  const ring = (j) => j <= nG ? R0 * Math.pow(RG / R0, j / nG) : RG + (R1 - RG) * Math.pow((j - nG) / nL, 1.15);
  const o = { r: 0, spur: 0, sr: 0, dome: 0, mas: 0, rd: 0, rw: 0, bed: 0, pat: 0, pat2: 0, ed: 0, hum: 0, side: 0, cliff: 0, mu: 0, rib: 0, gul: 0, Hs: 0, domeWin: 0, az: 0 };
  const tmp = new Color(), tmp2 = new Color();
  const V = (nA + 1) * (nR + 1), keep = ['r', 'spur', 'sr', 'dome', 'mas', 'rd', 'rw', 'bed', 'pat', 'pat2', 'ed', 'hum', 'side', 'cliff', 'mu', 'rib', 'gul', 'Hs', 'domeWin', 'az'];
  const I = Object.fromEntries(keep.map((k) => [k, new Float32Array(V)])), Y = new Float32Array(V), XS = new Float32Array(V), ZS = new Float32Array(V);
  const g = gridGeometry(nA, nR, (i, j, k, out) => {
    const az = A0 + (A1 - A0) * i / nA, r = ring(j);
    const x = Math.sin(az) * r, z = -Math.cos(az) * r;
    const y = L.land(x, z, o);
    out.x = x; out.y = y; out.z = z; Y[k] = y; XS[k] = x; ZS[k] = z;
    I.r[k] = o.r; I.spur[k] = o.spur; I.sr[k] = o.sr; I.dome[k] = o.dome; I.mas[k] = o.mas; I.rd[k] = o.rd; I.rw[k] = o.rw; I.bed[k] = o.bed; I.pat[k] = o.pat; I.pat2[k] = o.pat2; I.ed[k] = o.ed; I.hum[k] = o.hum; I.side[k] = o.side; I.cliff[k] = o.cliff; I.mu[k] = o.mu; I.rib[k] = o.rib; I.gul[k] = o.gul; I.Hs[k] = o.Hs; I.domeWin[k] = o.domeWin; I.az[k] = o.az;   // written out: half a million vertices
  }, (k, ny, out) => {
    o.r = I.r[k]; o.spur = I.spur[k]; o.sr = I.sr[k]; o.dome = I.dome[k]; o.mas = I.mas[k]; o.rd = I.rd[k]; o.rw = I.rw[k]; o.bed = I.bed[k]; o.pat = I.pat[k]; o.pat2 = I.pat2[k]; o.ed = I.ed[k]; o.hum = I.hum[k]; o.side = I.side[k]; o.cliff = I.cliff[k]; o.mu = I.mu[k]; o.rib = I.rib[k]; o.gul = I.gul[k]; o.Hs = I.Hs[k]; o.domeWin = I.domeWin[k]; o.az = I.az[k];
    const y = Y[k], x = XS[k], z = ZS[k], steep = smooth(0.95, 0.72, ny);
    const c = out.c;
    // the pasture: fresh green, lusher in the hollows and along the water, yellower on the swells
    c.copy(C.meadow).lerp(C.meadowLush, MathUtils.clamp(0.5 + o.pat * 1.2, 0, 1)).lerp(C.meadowYel, MathUtils.clamp(0.2 + o.pat2 * 1.6, 0, 0.6));
    c.lerp(C.dry, MathUtils.clamp((o.pat - 0.15) * 2.0 + o.pat2 * 0.8, 0, 0.45) * smooth(10, 40, o.rd - o.rw * 0.5));
    c.lerp(C.dry, o.hum * 0.22).lerp(C.soil, MathUtils.clamp(o.hum * steep * 3, 0, 0.5));
    // spurs: turf on the gentle slopes, bare brown earth and scree where it is steep, scree fans under the gullies
    const sk = MathUtils.clamp((o.spur + o.side) / 8, 0, 1);
    const bare = MathUtils.clamp(steep * 1.4 + smooth(0.6, 0.95, o.sr) * 0.3 + o.pat2 * 0.4 - 0.45, 0, 1);
    tmp.copy(C.spur).lerp(C.meadowLush, 0.3 * (1 - steep)).lerp(C.meadowYel, MathUtils.clamp(o.pat2 + 0.2, 0, 0.4));
    tmp2.copy(C.brown).lerp(C.scree, MathUtils.clamp(0.5 + o.pat2 * 1.4, 0, 1));
    tmp.lerp(tmp2, bare);
    if (o.ed > 0.2) tmp.lerp(C.scree, MathUtils.clamp(o.ed / 3, 0, 0.45));
    if (o.ed < -0.3) tmp.lerp(C.soil, MathUtils.clamp(-o.ed / 6, 0, 0.35));
    c.lerp(tmp, smooth(0.0, 0.5, sk));
    let rock = smooth(0.0, 0.5, sk) * bare * 0.7;
    // the foothill: a dark, even green whale-back (dense turf), a few bare scars
    const dk = MathUtils.clamp(o.dome / 18, 0, 1) * (o.domeWin ? 1 : 0);
    tmp.copy(C.dome).lerp(C.domeHi, MathUtils.clamp(0.4 + o.pat2 * 1.5, 0, 0.6) * (1 - steep)).lerp(C.brown, steep * 0.35);
    tmp.lerp(C.domeTop, smooth(0.35, 0.95, o.dome / 72 + o.pat2 * 0.35) * 0.75);     // the top is stony and violet-brown, the grass gives out
    c.lerp(tmp, dk);
    // the massif: grey and violet andesite with dark lava ribs, rusty tuff bands, pale scree aprons low down,
    // and thin pasture on the lowest slopes
    let mk = MathUtils.clamp(o.mas / 25, 0, 1) * (o.domeWin ? 0 : 1);
    if (mk > 0) {
      const lowGreen = smooth(0.4, 0.85, o.mu) * (1 - steep * 0.5);
      tmp2.copy(C.rockHi).lerp(C.tuff, MathUtils.clamp(0.3 + o.pat2 * 1.2, 0, 0.6)).lerp(C.rockRed, smooth(0.2, 0.6, o.pat) * 0.5);
      tmp2.lerp(C.rockDark, o.rib * 0.6 + steep * 0.2);
      tmp2.lerp(C.scree, smooth(0.3, 0.6, o.mu) * 0.25 * (1 - o.rib));
      tmp2.lerp(C.lowSlope, lowGreen * 0.85);
      c.lerp(tmp2, mk);
      rock = Math.max(rock, mk * (1 - lowGreen * 0.8));
    }
    // stream banks: a margin of pale gravel and wet earth
    const farS = smooth(140, 320, o.r);
    c.lerp(C.gravel, (1 - smooth(o.rw * 0.5, o.rw * 0.5 + 0.5 + 2.4 * smooth(0.0, 0.35, o.pat), o.rd)) * 0.75 * (1 - farS));
    if (o.cliff > 0) c.lerp(C.talus, o.cliff * (0.75 + 0.5 * o.pat));
    const wn = o.r < 140 ? L.worn(x, z) : 0;
    if (wn > 0) c.lerp(tmp.copy(C.trod).lerp(C.trodDark, MathUtils.clamp(0.5 + o.pat * 1.5, 0, 1)), wn * 0.9);
    c.lerp(C.wet, o.bed * (0.35 + 0.5 * farS));
    // snow: early summer, the photos' cover: the whole upper massif, ragged tongues reaching far down the gullies,
    // ribs and the steepest faces bare; old patches linger in hollows of the spurs
    let sv = -1;
    if (o.mas > 30 && !o.domeWin) {
      // the snow line lies about half way down the relief, lower in the gullies; the shader cuts it by the slope
      sv = MathUtils.clamp(0.5 + (y - 58 + o.pat2 * 26 + o.pat * 10) / 48, -1, 1.25) + o.gul * 0.12;
    }
    out.snow = sv;
    const open = (1 - sk) * (1 - o.bed) * smooth(o.rw * 0.5 + 0.5, o.rw * 0.5 + 2.5, o.rd) * (1 - mk) * (1 - dk);
    out.poppy = o.r < 320 ? MathUtils.clamp((o.pat2 + 0.15) * 2.2, 0, 1) * open : 0;
    out.yel = o.r < 520 ? L.yellow(x, z) * open * (1 - wn) * (1 - 0.6 * o.hum) : 0;
    out.rock = rock;
    out.mas = mk;
    if (mk > 0) out.wall = wallAt(o.az, Math.atan2(y - CAM_Y, o.r));
  });
  const lnK = nG / Math.log(RG / R0);
  bakeSun(g, nA, nR, (x, z, ij) => {
    const r = Math.hypot(x, z); if (r < R0 || r >= R1) return false;
    let q = Math.atan2(x, -z); if (q < A0) q += Math.PI * 2;
    ij[0] = (q - A0) / (A1 - A0) * nA;
    ij[1] = r <= RG ? Math.log(r / R0) * lnK : nG + nL * Math.pow((r - RG) / (R1 - RG), 1 / 1.15);
    return true;
  }, { row0: Math.floor(Math.log(30 / R0) * lnK), stride: 3, t0: (x, z) => Math.max(1.5, Math.hypot(x, z) * 0.012), steps: 14, growth: 1.4 });
  let jf = 0; while (jf < nR && ring(jf) < FAR_R) jf++;
  const out = new Group(); for (const m of [...cutGrid(g, mat, nA, nR, cut, jf).children]) { const q = meshInCells(m, { cells: 16 }); out.add(...(q === m ? [m] : q.children)); } return out;
}
