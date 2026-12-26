// The gorge as one solid: density(x, y, z) > 0 in the rock and the ground, < 0 in the air, about metres from the surface.
// The land's height comes from break lines read off the satellite picture and the solved photos (site.js), the far land
// from the elevation model (dem.js); on it lie the limestone's beds, blocks, cracks, flutes and pits, and the caves are
// cut out of it. The mesh is baked from this (bake/bake-rock.mjs); in the page it answers "how high is the ground here"
// and "is this rock".
import { DEM } from './dem.js';
import { HOLES } from './holes.js';
import * as W from './west-plan.js';
import { vn3, fbm3, worley, h01, smooth, lerp } from './noise.js';
import { northW, northH, northTop } from './north-field.js';
import { salmanW, salmanY } from './salman-field.js';
import { upHeight } from './up-field.js';
import { holeShape } from './hole-field.js';
import { EYE, CHUTE, SLAB_BROW, STAIR, STAIR_W, STEPS, FLOOR, S_LINES, N_LINES, MOUTH, HALL, SIDE, TWIN, CAFE_Y, PLAZA, plazaY, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y, WALK, WALK_W, POOL, BASIN, CHANNEL, COURT, courtY, GRAVEL, POCKETS, CRACK, TUNNEL, onSteps, stepsY } from './site.js';

// ---- the elevation model, bicubic (Catmull-Rom)
const D16 = (() => { const s = atob(DEM.b64), a = new Int16Array(s.length / 2); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8); return a; })();
const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export function dem(x, z) {
  const u = Math.min(DEM.nx - 1.001, Math.max(0, (x - DEM.x0) / DEM.cell)), v = Math.min(DEM.nz - 1.001, Math.max(0, (z - DEM.z0) / DEM.cell)), i = u | 0, j = v | 0, r = [];
  for (let b = -1; b < 3; b++) { const J = Math.min(DEM.nz - 1, Math.max(0, j + b)) * DEM.nx, g = (a) => D16[J + Math.min(DEM.nx - 1, Math.max(0, i + a))]; r.push(cr(g(-1), g(0), g(1), g(2), u - i)); }
  return cr(r[0], r[1], r[2], r[3], v - j) / 10;
}

// ---- polygons and lines in plan
export function inPoly(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
export function polyDist(P, x, z) {   // (the square root only of the nearest side: this is asked a million times while the land is made)
  let m = 1e18, mx = 1e9, mz = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), ex = x - a[0] - t * dx, ez = z - a[1] - t * dz, q = ex * ex + ez * ez; if (q < m) { m = q; mx = ex; mz = ez; } }
  const d = Math.hypot(mx, mz); return inPoly(P, x, z) ? -d : d;
}
// nearest point on an open line: { d (signed: + on the south side of a line running east), s: segment + part, y (third value, interpolated) }
const SEG = new WeakMap(), segs = (L) => { const S = new Float64Array((L.length - 1) * 5); for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1]; S.set([a[0], a[1], dx, dz, dx * dx + dz * dz], i * 5); } SEG.set(L, S); return S; };
export function onLine(L, x, z, o = {}) {   // (a line's points never change once it is asked about)
  const S = SEG.get(L) || segs(L); let m = 1e18, n = -1, T = 0;
  for (let i = 0, k = 0; k < S.length; i++, k += 5) {
    const fx = x - S[k], fz = z - S[k + 1], dx = S[k + 2], dz = S[k + 3], t = Math.min(1, Math.max(0, (fx * dx + fz * dz) / S[k + 4])), ex = fx - t * dx, ez = fz - t * dz, q = ex * ex + ez * ez;
    if (q < m) { m = q; n = i; T = t; }
  }
  if (n >= 0) { const a = L[n], b = L[n + 1], k = n * 5, dx = S[k + 2], dz = S[k + 3]; o.s = n + T; o.y = a[2] + (b[2] - a[2]) * T; o.d = Math.sign(dx * (z - a[1]) - dz * (x - a[0])) || 1; o.px = a[0] + T * dx; o.pz = a[1] + T * dz; }
  o.d *= Math.sqrt(m); return o;
}

export function floorY(x, z) { let w = 0, s = 0; for (const p of FLOOR) { const dx = x - p[0], dz = z - p[1], q = dx * dx + dz * dz + 6, k = 1 / (q * q); w += k; s += k * p[2]; } return s / w; }
// paved and planted levels: the ground just under what is laid on it (undefined: open ground)
const o1 = {}, o2 = {};
export function padY(x, z) {
  if (x < -4 && (x < -122 || z > 32)) { const w = westPad(x, z); if (w !== undefined) return w; }
  if (x > 32 && x < 52 && z > 1 && z < 20) { const { a, b, w } = STEPS, l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l, d = ((z - a[1]) * (b[0] - a[0]) - (x - a[0]) * (b[1] - a[1])) / l; if (s > -0.3 && s < l + 1.2 && Math.abs(d) < w / 2 + 1.7) return Math.min(stepsY(s / l) - 0.6, 32.5); }   // lower than the wide steps, a cell wider than they are: the ground's own mesh is coarse
  if (x > 20 && x < 64 && z < -3 && z > -23) { const v = onLine(GRAVEL, x, z, o1); if (Math.abs(v.d) < 1.35 && polyDist(PLAZA, x, z) > 0.2) return v.y; }
  if (beside(PLAZA, x, z, 0.9)) { const d = polyDist(PLAZA, x, z); if (d < -1.1 || (d < 0.9 && z > -9 && x > 41)) return plazaY(x, z) - 0.15; if (d < 0.6) return Math.min(floorY(x, z), plazaY(x, z) - 0.6); }   // outside its high wall the ground lies well below the plaza
  if (near2(LAWN, x, z, -1)) return LAWN_Y - 0.12; if (near2(TERRACE, x, z, -1)) return TERRACE_Y - 0.12; if (near2(RED_PAD, x, z, -1)) return RED_Y - 0.12;
  if (beside(WALK, x, z, WALK_W / 2 + 1.5)) { const w = onLine(WALK, x, z, o1); if (Math.abs(w.d) < WALK_W / 2 + 1.5) return w.y - 1.25; }
  if (beside(CHANNEL, x, z, 1.7)) { const h = onLine(CHANNEL, x, z, o1); if (Math.abs(h.d) < 1.7) return h.y - 0.5; }
  if (beside(ROAD, x, z, 3.4)) { const r = onLine(ROAD, x, z, o1); if (Math.abs(r.d) < 3.4) return r.y - 0.15; }
  const q = Math.hypot(x - POOL.x, z - POOL.z); if (q < POOL.r) return POOL.y - 1; if (q < POOL.ring + 1.2) return POOL.y - 0.12;
  if (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 0.1) return BASIN.y - 1; if (near2(COURT, x, z, 1.2)) return courtY(x, z) - 0.12;
}

// ---- west and south of the gate (west-plan.js): the tops of what is laid there (undefined: open ground), and the ground a little under it
const box = (P) => P.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]), BOX = new Map(), o3 = {};
// may (x, z) lie within m of it at all?
const beside = (P, x, z, m) => { let b = BOX.get(P); if (!b) BOX.set(P, b = box(P)); return x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m; };
export function near2(P, x, z, m) { return beside(P, x, z, m) && polyDist(P, x, z) < m; }
const stepSide = (x, z) => onLine(W.STEP_LINE, x, z, o3).d;   // > 0 on the higher side of the step across the square
export const squareY = (x, z) => 13.02 + 0.02 * (x + 126) + (stepSide(x, z) < 0 ? 0.16 : 0);
export function westTop(x, z, m = 0) {
  if (x < -120) {
    for (const I of [W.ISLAND, W.ISLAND_BUS, W.MEDIAN]) if (near2(I, x, z, m)) return floorY(x, z) + (I === W.MEDIAN ? 0.5 : 0.17);
    for (const I of [W.WEDGE_N, W.WEDGE_S]) if (m === 0 && near2(I, x, z, 0)) return floorY(x, z) + 0.13;
    if (near2(W.ASPHALT, x, z, m)) return floorY(x, z); if (near2(W.FORECOURT, x, z, m) || near2(W.CLEARING, x, z, m) || near2(W.SOIL, x, z, m)) return floorY(x, z) + 0.05;
    if (near2(W.MAT, x, z, m) || near2(W.APRON, x, z, m)) return W.PLAY_Y; 
    if (Math.abs(onLine(W.WALK_W_EDGE, x, z, o3).d + 2) < 2 + m) return floorY(x, z) + 0.14; const v = onLine(W.VERGE_E, x, z, o3); if (v.d < 0 && v.d > -1.5 - m && v.s > 0 && v.s < W.VERGE_E.length - 1.001) return floorY(x, z) + 0.06;
  }
  if (z > 100 && near2(W.FORK, x, z, m)) return floorY(x, z) + 0.04;
  if (z > 140 && near2(W.SQUARE, x, z, m)) return squareY(x, z);
  for (const P of W.PLATFORMS) if (near2(P, x, z, m)) return pathY(x, z);
  const s = onLine(W.SOUTH_PATH, x, z, o3), i = Math.min(W.SOUTH_PATH.length - 2, s.s | 0), w = lerp(W.SOUTH_PATH[i][3], W.SOUTH_PATH[i + 1][3], s.s - i); if (Math.abs(s.d) < w / 2 + m) return s.y;
}
export const pathY = (x, z) => onLine(W.SOUTH_PATH, x, z, o3).y;
const westPad = (x, z) => { const y = westTop(x, z, 1.3); if (y === undefined) return; return (near2(W.ASPHALT, x, z, 1.3) ? Math.min(y, floorY(x, z)) : y) - 0.28; };

// the open ground, laid back beside the sunken pool ring and court
function eased(x, z) { let y = floorY(x, z); if (x < -60 && z > 30) { const { a, b, w, y0, y1 } = TUNNEL, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, s = (x - a[0]) * ux + (z - a[1]) * uz, d = Math.abs(-(x - a[0]) * uz + (z - a[1]) * ux); y = lerp(y, y0 + (y1 - y0) * s / l - (d < w / 2 + 1.0 ? 0.25 : 0.03), smooth(w / 2 + 6, w / 2 + 1.2, d) * smooth(-13, -8, s) * smooth(l + 9, l + 5, s)); }   // the grove meets the tunnel's paving level
  if (x < -8 && x > -90) { y = Math.min(y, POOL.y + 0.1 + 0.55 * Math.max(0, Math.hypot(x - POOL.x, z - POOL.z) - POOL.ring - 1.2)); y = Math.min(y, courtY(x, z) + 0.1 + 0.55 * Math.max(0, polyDist(COURT, x, z) - 1.2)); y = Math.min(y, BASIN.y - 0.05 + 0.5 * Math.max(0, Math.hypot(x - BASIN.x, z - BASIN.z) - BASIN.r - 1.6)); } return y; }

// the dry stream's bed in the narrow slot: a channel that swings from wall to wall between banks of gravel and silt, stones heaped at the walls' feet.
// a, b: how far the south and the north wall stand off (0 inside them). Inference: no photo from the ground is known.
export const channelAt = (x) => 0.5 + 0.27 * Math.sin(x * 0.083 + 0.6) + 0.06 * Math.sin(x * 0.31);
export function bedY(x, z, a, b) {
  const w = a + b, e = (a / (w + 1e-6) - channelAt(x)) * w, y = floorY(x, z), n = vn3(x * 0.45, 2, z * 0.45);
  return y + smooth(82, 92, x) * (0.12 - 0.42 * Math.exp(-(e * e) / 1.7) + 0.34 * smooth(1.1, 3.2, Math.abs(e) + 0.5 * n) + 0.42 * smooth(1.7, 0, Math.min(a, b)) * (0.6 + 0.6 * vn3(x * 0.3, 7, z * 0.3)) + 0.07 * n);
}
// ---- the beds. A slope across tilted beds breaks into ledges: the height is drawn to the tops of the beds, with a short riser between, and
// the ledges' edges jump at the joints. Returns how much higher or lower the ledge lies than the plain slope.
export function ledge(x, y, z, T, L) {
  const b = -0.242 * x + 0.94 * y + 0.242 * z + 0.55 * T * vn3(x * 0.4 / T, 4, z * 0.4 / T), s1 = 0.707 * (x + z) / L + 0.35 * vn3(x * 0.9 / L, 1, z * 0.9 / L), s2 = 0.707 * (x - z) / (L * 0.6) + 0.35 * vn3(x * 0.9 / L, 8, z * 0.9 / L);
  const t = b / T + 0.8 * h01(Math.floor(s1 + 0.5 * Math.floor(s2)), Math.floor(s2), 41), f = t - Math.floor(t);
  return (smooth(0.7, 0.97, f) - f + 0.35) * T / 0.94;
}
// hollows in the rock floor by the opening view where earth has gathered and herbs grow: 0 .. 1
export function pocket(x, z) {
  let m = 0; for (const [a, b, l, w, t] of POCKETS) { const dx = x - a, dz = z - b, C = Math.cos(t), S = Math.sin(t), u = (dx * C + dz * S) / l, v = (dz * C - dx * S) / w; if (u * u + v * v < 3) m = Math.max(m, smooth(1.15, 0.6, Math.sqrt(u * u + v * v) + 0.28 * vn3(x * 3.1, 2, z * 3.1))); } return m;
}
const pocketDeep = (x, z) => (x > 25 && x < 35 && z > -46 && z < -37 ? 0.13 * pocket(x, z) : 0);

// ---- the two walls between their break lines
const oS = [{}, {}, {}, {}], oN = [{}, {}, {}, {}, {}];
function wall(lines, sign, o, x, z) {
  const top = lines.length - 1; for (let i = 0; i <= top; i++) { onLine(lines[i].pts, x, z, o[i]); o[i].d *= sign; }
  if (o[0].d < 0) return null;
  let i = top; while (i && o[i].d < 0) i--;
  const hi = (k) => (k ? o[k].y : floorY(o[0].px, o[0].pz) + 0.1);
  if (i === top) return dem(x, z) + (o[i].y - dem(o[i].px, o[i].pz)) * Math.exp(-o[i].d / 45);
  const t = o[i].d / (o[i].d - o[i + 1].d + 1e-6); return lerp(hi(i), hi(i + 1), t);
}
// the worn slab before the opening view: a dome that falls away from the photographer's feet and touches, on each bearing, the line of sight along
// which the photo shows its brow (SLAB_BROW: bearing, fall of that line); beyond the brow nothing stands above the line
function brow(x, z, h) {
  const dx = x - EYE.x, dz = z - EYE.z, d = Math.hypot(dx, dz); if (d > 27) return h; const b = Math.atan2(dx, -dz) * 57.29578, B = b < 0 ? b + 360 : b, rise = 1.58;
  let i = 1; while (i < SLAB_BROW.length - 1 && SLAB_BROW[i][0] < B) i++; const t = Math.min(1, Math.max(0, (B - SLAB_BROW[i - 1][0]) / (SLAB_BROW[i][0] - SLAB_BROW[i - 1][0]))), s = lerp(SLAB_BROW[i - 1][1], SLAB_BROW[i][1], t), c = 2 * rise / s, m = Math.min(c, 7.4);
  if (d < 11) { const dome = EYE.y - rise - rise * (d / m) ** 2 + 0.22 * vn3(x * 0.45, 5, z * 0.45) * smooth(1, 4, d), k = Math.max(0, 0.7 - Math.abs(h - dome)) / 0.7; h = Math.max(h, dome) + k * k * 0.175; }   // all round the photographer, under the edge of the roof as well
  const w = smooth(126, 147, B) * smooth(206, 196, B) * smooth(-1, 1.5, dz); if (w > 0 && d > c) { const line = EYE.y - s * d + 0.1 - 0.05 * (d - c); if (h > line) h = lerp(h, line, w); } return h;
}
const cN = { rock: 0 }, o4 = {};
const C = { H: 0, k: 1, rock: 0, rough: 1, tufa: 0, dS: 0, dN: 0, slot: 0, fl: 0, bed: 0 };
function height(x, z, c) {
  const up = x > 222 && z > -175 && z < 175 ? smooth(224, 246, x) : 0;   // upstream of the slot: up-field.js
  if (up === 1) return upTop(x, z, c);
  const S = wall(S_LINES, 1, oS, x, z), N = wall(N_LINES, -1, oN, x, z);
  let h, pd; if (S !== null && N !== null) h = oS[0].d > oN[0].d ? S : N; else if (S !== null) h = S; else if (N !== null) h = N; else h = (pd = padY(x, z)) ?? (x > 82 && z < -14 ? bedY(x, z, -oS[0].d, -oN[0].d) : eased(x, z));
  const far = Math.max(smooth(-262, -290, x), up ? 0 : smooth(240, 275, x), lerp(smooth(222, 250, z), smooth(120, 190, z), smooth(-60, -20, x)));
  if (far > 0) h = lerp(h, dem(x, z), far);
  const nw = x < -200 ? northW(x, z) : 0; if (nw > 0) { h = lerp(h, northH(x, z, c && cN), nw); if (pd !== undefined) h = Math.min(h, pd); }
  const sw = salmanW(x, z); if (sw > 0) h = lerp(h, salmanY(x, z), sw);
  let ch = 0; if (x > 122 && x < 146 && z < -54 && z > -84) { onLine(CHUTE, x, z, o4); ch = smooth(2.6, 1.0, Math.abs(o4.d) + 0.5 * vn3(x * 0.6, 3, z * 0.6)); if (ch > 0) h = lerp(h, o4.y + 0.25 * vn3(x * 0.8, 6, z * 0.8), ch); }
  let lip = 0;   // the lip before the big cave runs level into its floor
  if (x > 4 && x < 46 && z > -58 && z < -14) { const [u, q] = mouthUV(x, z); lip = smooth(-8, -2.5, q) * smooth(3.5, 1.5, q) * smooth(-15, -11, u) * smooth(20, 15, u) * smooth(0.5, -0.5, oN[2].d); if (lip > 0) h = lerp(h, lipY(u, q) + 0.1, lip); if (N !== null) { h += (1 - lip) * westRise(u, q); const b = brow(x, z, h); h = lerp(b, h, smooth(1.5, 3.5, h - b)); } }   // the slab under the open sky; what lies under the roof is shaped by caveFloor()
  if (c) {
    c.bed = 0; c.dS = oS[0].d; c.dN = oN[0].d; c.slot = x > 78 && z < -8 && z > -112 ? smooth(80, 92, x) * smooth(240, 232, x) : 0; if (c.slot) { const o = oS[0].d > oN[0].d ? oS[0] : oN[0]; c.fl = floorY(o.px, o.pz); } c.rock = Math.max(smooth(-0.3, 1.2, c.dS), smooth(-0.2, 1.5, c.dN));
    // the bare apron under the big cave is a worn slab; the cliffs are broken
    const apron = smooth(-6, 6, x) * smooth(66, 56, x) * (oN[0].d > 0 ? 1 : 0) * smooth(6, 2.5, oN[2].d); c.rough = 1 - 0.68 * apron - 0.28 * smooth(-14, 2, x) * smooth(74, 58, x) * smooth(-1, 1, oN[2].d) * smooth(6, -4, oN[4].d);
    c.tufa = S !== null ? smooth(30, 38, x) * smooth(84, 70, x) * smooth(0.5, -2.5, oS[1].d) + 0.45 * smooth(-10, 20, x) * smooth(40, 30, x) * smooth(0.5, -2, oS[1].d) : 0;
    if (N !== null) c.tufa = Math.max(c.tufa, 1.25 * smooth(-64, -56, x) * smooth(-34, -40, x) * smooth(3, 0, oN[1].d), 0.5 * smooth(-95, -80, x) * smooth(-18, -28, x) * smooth(1, -2, oN[1].d));
    if (far > 0.5) c.rock = Math.max(c.rock, x < -200 ? smooth(27, 40, h) : smooth(16, 26, h));
    if (nw > 0) c.rock = lerp(c.rock, cN.rock, nw); if (sw > 0) c.rock *= 1 - smooth(0, 0.3, sw);
    if (c.slot && c.rock > 0.005 && c.rock < 0.5) h -= c.slot * 0.4 * (1 - c.rock * 2);   // the rock's foot runs under the gravel, not over it
    c.rough = lerp(lerp(c.rough, 0.3, lip), 0.34, ch); if (ch > 0) { c.rock = Math.max(c.rock, ch); c.slot *= 1 - ch; }
    // the rock is cut back under the metal stair, which stands on posts over it
    if (x > 34 && x < 66 && z < -18 && z > -48) { const s = onLine(STAIR, x, z, o2), e = Math.abs(s.d) - STAIR_W / 2; if (e < 2) { const k = smooth(2, 0.3, e); c.rough = lerp(c.rough, 0.2, k); if (s.s > 0.02) h = Math.min(h, s.y - lerp(0.75, 0.28, smooth(2.84, 2.98, s.s)) + 1.3 * Math.max(0, e - 0.25)); } }
    if (c.rock > 0.3 && x > -200) { const w = smooth(0.3, 1, c.rock), g = smooth(0.35, 0.7, c.rough); h += w * (g > 0 ? g * 0.8 * (1 - 0.75 * c.slot) * ledge(x, h, z, 1.75, 5) : 0) + w * (1 - g) * lerp(0.7, 0.42, lip) * ledge(x, h, z, 0.4, 2.2) - pocketDeep(x, z); }
  }
  if (up > 0) { const a = c ? { rock: c.rock, rough: c.rough, slot: c.slot } : null, q = upTop(x, z, c); if (c) { c.rock = lerp(a.rock, c.rock, up); c.rough = lerp(a.rough, c.rough, up); c.slot = a.slot * (1 - up); c.bed *= up; } h = lerp(h, q, up); }
  return h;
}
function upTop(x, z, c) {
  const h = upHeight(x, z, c); if (!c) return h; c.dS = c.dN = -1; c.slot = c.fl = c.tufa = 0;
  const w = smooth(0.3, 1, c.rock), g = smooth(0.35, 0.7, c.rough); return h + w * g * 0.8 * ledge(x, h, z, 1.75, 5) + (1 - g) * w * 0.4 * ledge(x, h, z, 0.4, 2.2);
}
export const baseHeight = (x, z) => height(x, z, null);
export const surface = (x, z, c) => { c.H = height(x, z, c); return c; };   // height and rock, without the slope
export function column(x, z, c = { ...C }) {
  const e = 0.45; c.H = height(x, z, c);
  const gx = (height(x + e, z) - height(x - e, z)) / (2 * e), gz = (height(x, z + e) - height(x, z - e)) / (2 * e);
  c.gx = gx; c.gz = gz; c.k = 1 / Math.sqrt(1 + Math.min(30, gx * gx + gz * gz)); return c;
}

// ---- the caves: how far inside the hollow (metres; < 0 in the rock)
export const mouthUV = (x, z) => { const dx = x - MOUTH.c[0], dz = z - MOUTH.c[2]; return [dx * MOUTH.u[0] + dz * MOUTH.u[1], dx * MOUTH.n[0] + dz * MOUTH.n[1]]; };
// the dark ridge across the floor behind the light, with a way through it (nc-big-cave-inside-wide.webp), and the rough broken floor round it
const ridge = (u, q, x, z) => { if (q < 7 || q > 34) return 0; const m = q - 17 - 0.9 * vn3(u * 0.3, 5, 1) - 0.05 * u, gap = smooth(0.7, 2.2, Math.abs(u + 1.4)), k = Math.exp(-(m * m) / (m < 0 ? 1.3 : 3.2)); return gap * k * (0.62 + 0.22 * vn3(x * 0.6, 9, z * 0.6)) + smooth(8, 14, q) * smooth(34, 26, q) * (0.35 + 0.65 * gap) * (0.16 * ledge(x, 44.1, z, 0.22, 1.1) + 0.08 * vn3(x * 1.9, 11, z * 1.9)); };
// the rock before the mouth: higher at its east corner, where the opening photo was taken, falling to the west and outward (NOTES.md "The opening photo solved again")
const westRise = (u, q) => 1.9 * Math.exp(-(((u + 8.4) / 4.5) ** 2 + ((q + 1.5) / 4.5) ** 2));   // the hump by the west jamb, on which the walkers of the opening photo stand
export const lipY = (u, q) => westRise(u, q) + 42.1 + 0.12 * Math.max(0, Math.min(14, u + 0.5)) - 0.32 * Math.max(0, -q - 0.3);
export const caveFloor = (u, q, x, z) => brow(x, z, caveFloor0(u, q, x, z));
function caveFloor0(u, q, x, z) { return lerp(lipY(u, q), 43.3, smooth(0, 11, q)) + 1.5 * smooth(4, 10, q) * smooth(26, 16, q) * smooth(-2, -5.5, u) + 0.035 * Math.max(0, q - 14) + 0.35 * vn3(x * 0.35, 3, z * 0.35) * smooth(2, 9, q) + ridge(u, q, x, z) + 0.05 * vn3(x * 1.3, 5, z * 1.3) + (q < 9 ? 0.42 * smooth(9, 5, q) * ledge(x, 44.1, z, 0.3, 1.7) - pocketDeep(x, z) : 0); }
function tube(T, u, q, y) {
  let i = 0; while (i < T.length - 2 && q > T[i + 1][1]) i++;
  const a = T[i], b = T[i + 1], t = Math.min(1, Math.max(0, (q - a[1]) / (b[1] - a[1]))), s = t * t * (3 - 2 * t), hw = lerp(a[3], b[3], s), hh = lerp(a[4], b[4], s), du = (u - lerp(a[0], b[0], s)) / hw, dy = (y - lerp(a[2], b[2], s)) / hh, r = Math.sqrt(du * du + dy * dy);
  let d = (1 - r) * Math.min(hw, hh); const over = Math.max(a[1] - q, q - T[T.length - 1][1]); if (over > 0) d = Math.min(d, 1.2 - over); return d;
}
// The mouth, read off tikab-cave-of-kazerun-2.jpg through its solved camera (NOTES.md "Big cave"): one leaning eye under a deep hood. EYE_TOP: the eye's
// upper edge [u, y], low in the west, sagging in the middle where flowstone hangs, highest at its east corner; BROW: the hood's outer edge.
// The eye does not lie in the plane of the face: it stands nine to ten metres back in the west and six in the east.
const EYE_TOP = [[-15, 48.6], [-13.4, 51.6], [-11.6, 54], [-6, 56.2], [-1, 56.2], [4, 55.6], [6.8, 55.6], [10.5, 57.4], [13.6, 58.9], [16.2, 58.4], [18, 56]], BROW = [[-17.5, 50], [-15.6, 52.6], [-8.7, 57.6], [-2, 61.6], [6, 64.2], [12, 65.2], [16, 63], [19, 58.6]];
const poly1 = (L, u) => { if (u <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (u <= L[i][0]) { const a = L[i - 1], b = L[i]; return lerp(a[1], b[1], smooth(a[0], b[0], u) * 0.4 + 0.6 * (u - a[0]) / (b[0] - a[0])); } return L[L.length - 1][1]; };
// how far the roof stands out before the plane of the mouth (0 at the west jamb): the slope goes on over it
export const roofOut = (u) => 6 * smooth(-15.5, 13, u);
export const eyeDepth = (u) => lerp(9.6, 6, smooth(-9, 9, u));
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
function underHood(u, q, y) {   // the hollow between the hood's edge and the eye
  const e = eyeDepth(u), q0 = 1.6 - roofOut(u), t = Math.min(1, Math.max(0, (q - q0) / (e - q0))), s = t ** 0.72, drips = Math.max(0, vn3(u * 0.8, 3, q * 0.6)) * 0.9 + 0.5 * Math.max(0, vn3(u * 2.1, 5, q * 1.7)), roof = (q < q0 ? poly1(BROW, u) + (q0 - q) * 1.6 : lerp(poly1(BROW, u), poly1(EYE_TOP, u), s)) - drips * smooth(0.25, 0.8, t);
  const R = lerp(15.4, 12.2 + 0.36 * Math.max(0, y - 49) - 0.5 * Math.max(0, y - 58.6) + 1.2 * (1 - t), smooth(2.4, 6, q)), L = -14.4 - 1.5 * smooth(9, 0, q) + 0.12 * Math.max(0, y - 48) + 0.5 * Math.max(0, y - 50.2);
  return smin(smin((roof - y) * 0.82, (R - u) * 0.86, 1.8), smin((u - L) * 0.95, (e + 2.2 - q) * 0.9, 0.6), 0.9);
}
// the buttress between the two halls: a slanting blade of rock, its worn edge a few metres behind the eye, thickest in its middle
function buttress(u, q, y) {
  if (q < 6 || q > 17.5) return -9; const c = -6 - 0.6 * (y - 47) + 0.7 * vn3(y * 0.3, 2, q * 0.25), w = 0.7 + 0.8 * smooth(8.6, 12, q) - 2.6 * smooth(12.4, 16.4, q) + 0.15 * Math.max(0, 51 - y) * smooth(16.4, 12.4, q);
  return w - Math.hypot((u - c) * 0.83, Math.max(0, 10.6 - q));
}
// round hollows of two sizes with blunt rims, as the opening photo shows them all over the west jamb
const scoops = (x, y, z) => { const w = 0.3 * vn3(x * 0.7, y * 0.7, z * 0.7), a = worley(x / 1.7 + w, y / 1.35, z / 1.7 - w, 15), e = Math.min(1, a.dx * a.dx + a.dy * a.dy + a.dz * a.dz), i = a.id2, b = worley(x / 0.62 + w, y / 0.5, z / 0.62, 16), f = Math.min(1, b.dx * b.dx + b.dy * b.dy + b.dz * b.dz); return (0.42 - e) * 0.42 * (0.35 + 0.65 * i) + (b.id > 0.4 ? 1 : 0.4) * (0.36 - f) * 0.2; };
export function bigCave(x, Y0, z) {
  const y = Y0 + MOUTH.drop;   // the cave's own numbers are heights of the first survey
  const [u, q] = mouthUV(x, z); if (u < -24 || u > 22 || q < -14 || q > 95 || y < 45 || y > 78) return -9;
  let a = Math.max(tube(HALL, u, q, y - 0.16 * (u + 2) * smooth(16, 0, q)), tube(SIDE, u, q, y));
  a = Math.max(a, (1 - Math.hypot((u - 10.5) / 9, (y - 53.6 - 0.12 * (u - 10)) / 6, (q - 10) / 8.5)) * 6);   // the high east corner runs back into the dark
  a = Math.max(Math.min(a, (q - eyeDepth(u)) * 0.95), underHood(u, q, y)); a = smin(a, -buttress(u, q, y), 0.8);
  if (a > -3 && a < 4) {   // worn walls: swells, slanting scoops that meet in blunt ridges, small scoops in them; by the mouth's west jamb upright ribs and folds
    const J = smooth(-8, -12, u) * smooth(11, 6, q), sl = y + 0.45 * u, w1 = 0.35 * vn3(x * 0.5, y * 0.5, z * 0.5);
    a += lerp(0.6, 0.8, smooth(3, -2, q)) * vn3(x * 0.2, y * 0.24, z * 0.2) + 0.16 * vn3(x * 0.8, y * 0.9, z * 0.8);
    if (J < 1) { const c = worley(u / 3.4 + w1, sl / 1.7, q / 2.6, 5), e = Math.min(1, c.dx * c.dx + c.dy * c.dy + c.dz * c.dz), i = c.id2, c2 = worley(x / 1.05 + w1, sl / 0.6, z / 1.05, 6), e2 = Math.min(1, c2.dx * c2.dx + c2.dy * c2.dy + c2.dz * c2.dz); a += (1 - J) * ((0.42 - e) * (0.35 + 0.25 * i) + (0.4 - e2) * 0.16); }
    if (J > 0) a += J * (0.75 * (0.3 - Math.abs(vn3(u * 0.55, y * 0.08, q * 0.55))) + 0.34 * (0.3 - Math.abs(vn3(u * 1.3 + w1, y * 0.17, q * 1.3))) + 0.22 * vn3(x * 0.7, y * 1.3, z * 0.7) + 0.12 * vn3(x * 1.9, y * 2.6, z * 1.9) + scoops(x, y, z));   // ribs without a break in them: tilted flakes tore the mesh into shards here
  }
  if (y > 66 && u > 11) a = Math.max(a, (1 - Math.hypot((u - 13.4) / 0.85, (y - 69.7 - 0.3 * (u - 13.4)) / 0.6, (q + 4.4) / 3)) * 0.6, (1 - Math.hypot((u - 15.3) / 0.6, (y - 68.9) / 0.5, (q + 4.4) / 3)) * 0.5);   // one pair of small holes high in the face, else unbroken rock (tikab-cave-of-kazerun-2.jpg)
  return Math.min(a, (Y0 - caveFloor(u, q, x, z)) * 0.95);
}
// the two mouths by their edges, read off tange-tikab-of-kazerun-1.jpg through its solved camera on the plane of the wall (7 pixels to the metre) and, for
// their sides near the ground, off mount-tange-tikab-of-kazerun-6.jpg: [metres over the floor, west edge, east edge]
const SLITS = [[[-1, 1.6, 5.3], [2, 1.6, 5.1], [8, 1.7, 5.2], [11, 2.3, 5.6], [13.2, 3.4, 5.7]], [[-1, -6.4, -1.3], [2, -6.1, -1.2], [5, -5.5, -0.9], [8, -4.9, -0.1], [11, -5.1, 0.2], [13, -5, 0], [14.6, -3.8, -0.8]]];
const slit = (S, a, h) => { let i = 0; while (i < S.length - 2 && h > S[i + 1][0]) i++; const p = S[i], r = S[i + 1], t = Math.min(1, Math.max(0, (h - p[0]) / (r[0] - p[0]))); return smin(smin(a - lerp(p[1], r[1], t), lerp(p[2], r[2], t) - a, 0.5), (S[S.length - 1][0] + 0.5 - h) * 0.8, 1.2); };
export const twinUV = (x, z) => { const dx = x - TWIN.c[0], dz = z - TWIN.c[2]; return [dx * TWIN.u[0] + dz * TWIN.u[1], dx * TWIN.n[0] + dz * TWIN.n[1]]; };
export function twinCave(x, y, z) {
  const [a, q] = twinUV(x, z); if (a < -15 || a > 15 || q < -8 || q > 24 || y < CAFE_Y - 1 || y > 55) return -9;
  const h = y - CAFE_Y; let d = -9;
  for (const S of SLITS) d = Math.max(d, slit(S, a, h));
  d = Math.min(d + 0.05 * Math.max(0, q), 8.5 - q, q + 8);
  // behind them a tight, crooked room (tangetikabkazerun2.jpg, -3.jpg): two swellings that join, a low bay on its south-west side, and in its far corner a
  // square-shouldered opening into a small bright niche; the size of the room is measured by the furniture in the photos, about 6 m across
  const E = (c, k, s, A, B, D, m) => (1 - Math.hypot((a - c) / A, (h - k) / B, (q - s) / D)) * m, cr = (a - 6.6) * -0.5 + (q - 11.7) * 0.866, al = (a - 6.6) * 0.866 + (q - 11.7) * 0.5;
  d = Math.max(d, E(-2.8, 2.4, 6.8, 3.9, 8.4, 4.8, 3.9), E(2, 2.4, 9.2, 5, 6.4, 4, 4), E(-1.6, 0.9, 12.2, 4.7, 3.2, 3.2, 3), E(11, 1.2, 14.2, 2.9, 3.1, 2.8, 2.8));
  if (d < 1.6) { const l = Math.max(-1.6 - al, al - 4), w = Math.hypot(Math.max(0, Math.abs(cr) - 0.95), Math.max(0, h - 1.75)); d = Math.max(d, Math.min(0.62 - w, -l)); }
  // the bulging walls: the back of the pillar on the left, a great hanging mass over the tables on the right
  d = smin(smin(smin(d, -E(-0.1, 2.8, 4.9, 1.5, 5.4, 2.2, 1.8), 1), -E(-3.6, 7.2, 11.6, 3.4, 3.2, 3.6, 3), 1.4), -E(5.6, 6.2, 5.4, 1.6, 4.6, 2, 1.7), 1);
  // the pillar between the slits goes back a few metres
  // folds of flowstone down the sides, bulging and drawn in again; the slits wider at the foot, their edges ragged
  if (d > -3 && d < 4) { const w = 0.5 * vn3(a * 0.4, y * 0.3, q * 0.4), f1 = Math.abs(vn3(a * 0.8 + w, y * 0.09, q * 0.8 - w)), f2 = Math.abs(vn3(a * 2.1 + w * 2, y * 0.16, q * 2.1)), c1 = worley(a / 1.9 + w, y / 2.6, q / 1.9, 8), e = Math.min(1, c1.dx * c1.dx + c1.dy * c1.dy + c1.dz * c1.dz); d += (smooth(3.4, 0.4, h) * 0.45 * smooth(2.5, 0, q) + 0.75 * (0.3 - f1) + 0.22 * (0.3 - f2) + (0.4 - e) * 0.28 + (q > 2 ? 0.7 : 0.5) * vn3(x * 0.33, y * 0.3, z * 0.33)) * smooth(0, 0.8, h + 0.4) * (q < 4 ? 0.6 : 1) * (al > -1.5 && al < 2.4 && Math.abs(cr) < 2.2 && h < 3 ? 0.45 : 1); }
  return Math.min(d, (h + 0.35) * 0.95);   // the cement floor lies a hand and more above the rock
}

// ---- fallen blocks at the lip and on the apron: [x, z, y of the middle, half sizes, turn, tilt]
// the two big mounds of tufa the waterfall runs over are part of the rock; the loose blocks are boulders.js
export const BLOCKS = [[-48.6, -14.6, 27.4, 4.6, 3.7, 2.7, 0.12, 0.05], [-41.6, -12.8, 26.2, 2.6, 2.2, 1.8, 0.7, -0.1]];
export const BOULDERS = [[21.1, -33.2, 42.9, 1.12, 0.86, 0.95, 2.62, 0.03], [18.75, -34, 42.9, 0.9, 0.52, 0.75, 2.5, 0.08], [22.3, -31.1, 42.2, 0.62, 0.5, 0.55, 1.3, 0.12], [16.2, -35.4, 43, 1.05, 0.9, 0.95, 0.9, 0.05], [15.4, -30.2, 43, 0.8, 0.55, 0.6, 1.7, 0.2], [55.2, -24.6, 34.6, 1.1, 0.75, 0.9, 0.4, 0.1]];
function blocks(x, y, z) {
  let m = -9;
  for (let i = 0; i < BLOCKS.length; i++) {
    const b = BLOCKS[i], dx = x - b[0], dy = y - b[2], dz = z - b[1]; if (dx * dx + dy * dy + dz * dz > (b[3] + 1.4) * (b[3] + 1.4) + b[4] * b[4] + b[5] * b[5]) continue;
    const c = Math.cos(b[6]), s = Math.sin(b[6]), lx = dx * c - dz * s, lz = dx * s + dz * c, ly = dy - lx * b[7], w = 0.12 * vn3(x * 1.4 + i * 7, y * 1.4, z * 1.4) + 0.07 * vn3(x * 3.1, y * 3.1 + i, z * 3.1);
    const R = 0.12, qx = Math.abs(lx + ly * 0.22) - b[3] + R, qy = Math.abs(ly + lz * 0.12) - b[4] + R, qz = Math.abs(lz - ly * 0.16) - b[5] + R, cut = (Math.abs(lx) / b[3] + Math.abs(ly) / b[4] + Math.abs(lz) / b[5] - 2.35) * 0.45;
    m = Math.max(m, -Math.max(Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(0, Math.max(qx, qy, qz)) - R, cut) + w);
  }
  // under the ledge the water falls from: a deep hollow, open to the south
  if (m > -3) { const dx = (x + 48.4) / 3.5, dy = (y - 27.3) / 2.9, dz = (z + 11.6) / 3.4; m = Math.min(m, (Math.sqrt(dx * dx + dy * dy + dz * dz) - 1) * 2.8 + 0.5 * vn3(x * 0.9, y * 0.35, z * 0.9)); }
  return m;
}

// ---- the rock's own relief (added to the density near the surface)
// one course of the broken beds: which block a point is in (id, id2), how high in its bed (f, 0 at the bottom), how far from a joint (metres)
const bk = { id: 0, id2: 0, f: 0, j: 0 };
function blocksOf(b, s1, s2, T, L, salt) {
  let t = b / T; t += 0.28 * Math.sin(t * 2.1 + salt); const i = Math.floor(t), u = s1 / L + 7 * h01(i, salt, 1), v = s2 / (L * 0.7) + 7 * h01(i, salt, 2), a = Math.floor(u), c = Math.floor(v), fu = u - a, fv = v - c;
  bk.f = t - i; bk.id = h01(i * 7 + salt, a, c); bk.id2 = h01(i, a + salt, c + 90); bk.j = Math.min(fu, 1 - fu, 0.7 * fv, 0.7 * (1 - fv)) * L; return bk;
}
function relief(c, x, y, z) {
  const w = 0.6 * vn3(x * 0.13, y * 0.13, z * 0.13) + 0.16 * vn3(x * 0.6, y * 0.6, z * 0.6), b = -0.242 * x + 0.94 * y + 0.242 * z + w, w2 = 0.5 * vn3(x * 0.31, y * 0.31, z * 0.31 + 9), s1 = 0.707 * (x + z) + w2, s2 = 0.707 * (x - z) * 0.94 + y * 0.34 - w2;   // in the beds: across, along strike, down the dip
  const big = fbm3(x * 0.085, y * 0.1, z * 0.085, 2), patch = smooth(-0.35, 0.3, vn3(x * 0.06, y * 0.09 + 7, z * 0.06)); let kr = lerp(0.09, 0.45 + 0.55 * patch, smooth(0.32, 1, c.rough)) * (1 - 0.6 * Math.min(1, c.tufa)) * (1 - 0.65 * smooth(-20, -45, x) * smooth(50, 64, z));
  // the slot: the flood has worn its lower walls into one massive polished face, scooped and fluted along the stream; the beds show only above
  const P = c.slot ? c.slot * smooth(7.5, 3.4, y - c.fl + 1.6 * vn3(x * 0.13, 1, z * 0.13)) : 0; if (P > 0) kr *= 1 - 0.9 * P;
  const T = x > 38 && x < 72 && z > 4 && z < 34 ? smooth(17, 11, Math.hypot(x - TWIN.c[0] - 2, z - TWIN.c[2])) * smooth(57, 52, y) : 0, thin0 = (1 - 0.78 * P) * (1 - 0.8 * T) * (1 - 0.5 * c.slot); kr *= 1 - 0.75 * T;
  const F = y > 42.3 && z < -16 && z > -72 && x > 2 && x < 68 ? smooth(2, 9, x) * smooth(68, 58, x) * smooth(-16, -23, z) * smooth(42.3, 46.3, y) : 0; if (F > 0) kr *= 1 - 0.72 * F;   // the face round the big mouth is massive and pitted, hardly bedded (tikab-cave-of-kazerun-2.jpg)
  const thin = thin0 * (1 - 0.6 * F);   // massive flowstone round the twin mouths: hardly a bed or a joint
  let r = big * lerp(0.22, 2.1, c.rough) * (1 - 0.35 * P);
  if (P > 0) { const q = worley(x / 3.1, (y - 0.12 * x) / 1.7, z / 3.1, 131), e = q.dx * q.dx + q.dy * q.dy + q.dz * q.dz, q2 = worley(x / 1.2, (y - 0.12 * x) / 0.6, z / 1.2, 137), e2 = q2.dx * q2.dx + q2.dy * q2.dy + q2.dz * q2.dz; r += P * (0.5 * Math.min(1, e) - 0.2 + 0.16 * Math.min(1, e2) + 0.4 * vn3(x * 0.16, y * 0.75, z * 0.16) + 0.12 * vn3(x * 0.5, y * 1.9, z * 0.5)); }
  // beds broken into blocks: each juts out or stands back, is undercut at its foot (the dark line under every ledge), worn at its top; some joints gape
  blocksOf(b, s1, s2, 1.75, 4.4, 3); r += kr * ((bk.id - 0.5) * 1.75 - 0.75 * smooth(0.3, 0.02, bk.f) * (bk.id2 > 0.3 ? 1 : 0.3) - 0.3 * smooth(0.78, 1, bk.f) - (bk.id2 > 0.45 ? 0.55 : 0.12) * smooth(0.24, 0.02, bk.j));
  blocksOf(b, s1, s2, 0.62, 1.55, 11); r += thin * lerp(0.5, 1, kr) * lerp(0.22, 1, smooth(0.32, 1, c.rough)) * ((bk.id - 0.5) * 0.55 - 0.24 * smooth(0.3, 0, bk.f) - 0.1 * smooth(0.75, 1, bk.f) - (bk.id2 > 0.5 ? 0.16 : 0) * smooth(0.12, 0, bk.j));
  const fine = smooth(30, 16, Math.hypot(x - 30, z + 42)); if (fine > 0) { blocksOf(b, s1, s2, 0.2, 0.7, 23); r += fine * ((bk.id - 0.5) * 0.15 - 0.06 * smooth(0.35, 0, bk.f)); }
  // solution pits
  if (c.rough > 0.5 && P < 0.5) { const q = worley(x / 1.9, y / 1.9, z / 1.9, 77), pr = Math.hypot(q.dx, q.dy, q.dz); if (q.id > 0.66) r -= 0.5 * c.rough * smooth(0.3, 0.12, pr) * (0.3 + q.id2); }
  if (F > 0.05) { const q = worley(x / 2.7, y / 2.3, z / 2.7, 91), e = Math.hypot(q.dx, q.dy, q.dz), q2 = worley(x / 0.95, y / 0.8, z / 0.95, 97), e2 = Math.hypot(q2.dx, q2.dy, q2.dz); r += F * (0.55 * (Math.min(1, e) - 0.45) + (q.id > 0.6 ? -0.6 * smooth(0.36, 0.1, e) : 0) + (q2.id > 0.5 ? -0.26 * smooth(0.4, 0.12, e2) : 0) + 0.5 * (0.3 - Math.abs(vn3((x - z) * 0.35, y * 0.07, 4)))); }
  r += 0.12 * fbm3(x * 1.7, y * 2.2, z * 1.7, 2);
  if (c.tufa > 0.01) {   // curtains and flutes of drip stone down the foot of the cliffs
    const a = x * 0.92 - z * 0.39, sag = a + 0.5 * vn3(a * 0.4, y * 0.16, 3), f1 = 1 - Math.abs(vn3(sag * 0.95, y * 0.07, 1.5)) * 1.9, f2 = 1 - Math.abs(vn3(sag * 2.6, y * 0.12, 9.5)) * 1.9, B = vn3(sag * 0.24, y * 0.09, 21);
    r += c.tufa * (B * 1.25 + f1 * 0.7 + f2 * 0.24 - 0.35);
  }
  return r;
}
function named(x, y, z) { let m = -9; for (const h of HOLES) { const dx = (x - h[0]) / h[3], dy = (y - h[1]) / h[4], dz = (z - h[2]) / h[3], q = dx * dx + dy * dy + dz * dz; if (q < 4) m = Math.max(m, (1 - Math.sqrt(q)) * h[4]); } return m > -8 ? m + 0.3 * vn3(x * 0.8, y * 0.8, z * 0.8) : m; }

export function density(c, x, y, z) {
  let d = (c.H - y) * c.k;
  if (d > 6.5) d = 6.5; else if (d < -4.5) { return Math.max(d, blocks(x, y, z)); } else if (c.rock > 0.001) {
    d += c.rock * relief(c, x, y, z);
    if (d > 0 && y > c.H + 0.25) d = c.k > 0.45 ? Math.min(d, (c.H - y + 0.75) * c.k + c.rock * relief(c, x, y - 0.75, z) + 0.12) : Math.min(d, (c.H - y + 1.1) * c.k + c.rock * relief(c, x, y - 1.1, z) + 0.75);   // nothing stands on thin air above an open slope
    // the thick brow that hangs over the big mouth, higher to the east
    if (y > 50 && y < 69.5 && x > 2 && x < 48 && z < -14 && z > -66) { const [u, q] = mouthUV(x, z), e = (y + MOUTH.drop - poly1(BROW, u) - 2.2 - 1.2 * vn3(u * 0.25, 3, 1)) / 2.7; if (q < 5) d += 2.3 * Math.exp(-e * e) * smooth(-13, -6, u) * smooth(20, 11, u) * smooth(5, 1, q) * smooth(50, 55, y); }
  }
  if (c.rock < 1) d += (1 - c.rock) * 0.05 * vn3(x * 0.4, 2, z * 0.4);
  const a = Math.max(bigCave(x, y, z), twinCave(x, y, z), named(x, y, z)); if (a > -8) d = Math.min(d, -a);
  if (x > 3 && x < 21 && z > -40 && z < -16 && y > 43 && y < 58) { const e = (x - CRACK.p[0]) * CRACK.n[0] + (y - CRACK.p[1]) * CRACK.n[1] + (z - CRACK.p[2]) * CRACK.n[2] + 0.16 * vn3(x * 0.9, y * 0.9, z * 0.9); d -= 0.55 * smooth(55, 51.5, y) * Math.exp(-(e * e) / 0.045); }   // the long crack up the west jamb
  if (x > 4 && x < 17 && z < -16 && z > -33) d = holeShape(d, x, y, z);   // the hole through the west jamb
  // under the edge of the roof over the lip the floor is whole: the steep face above must not hollow it
  if (x > 6 && x < 48 && z < -18 && z > -58 && y > 38.5 && y < 46) { const [u, q] = mouthUV(x, z); if (q > -12.5 && q < 3 && u > -15 && u < 21) { const f = caveFloor(u, q, x, z) - 0.06 - 3 * smooth(-7.5, -12.4, q); if (c.H > f - 0.5) d = Math.max(d, Math.min(2, (f - y) * 0.9)); } }
  return Math.max(d, blocks(x, y, z));
}

// ---- for the page: the ground under a walker, memoised on a grid and read between its points
const G = 0.25, memo = new Map(), col = { ...C };
const inBig = (x, z) => { const [u, q] = mouthUV(x, z); return q > -13.5 && bigCave(x, caveFloor(u, q, x, z) + 1.2, z) > 0 ? caveFloor(u, q, x, z) : null; };
const inTwin = (x, z) => (twinCave(x, CAFE_Y + 1.2, z) > 0 ? CAFE_Y : null);
export const caveAt = (x, z) => inBig(x, z) ?? inTwin(x, z);
// the sheet of land north-west of the car park as it is drawn (land.js): the slope with its swells, no caves and no overhangs
export const sheetY = (x, z) => { surface(x, z, col); return col.H + col.rock * (swell(x, z) + 0.8 * smooth(0.3, 1, col.rock) * ledge(x, col.H, z, 2.4, 8)); };
export const swell = (x, z) => vn3(x * 0.03, 1, z * 0.03) * 3 + vn3(x * 0.09, 4, z * 0.09) * 1.6 + vn3(x * 0.31, 2, z * 0.31) * 0.7;
function groundRaw(x, z) {
  if (x < -214 && z < 60) return northTop(x, z) ?? sheetY(x, z);
  const cv = caveAt(x, z); column(x, z, col);
  let y = cv !== null ? cv + 1 : col.H + (col.rock > 0 ? 2.4 / Math.max(0.35, col.k) : 0.4), st = 0.3; const stop = Math.min(col.H, cv ?? 1e9) - 9;
  if (cv === null && col.rock <= 0) { let nb = false; for (const b of BLOCKS) if (Math.hypot(x - b[0], z - b[1]) < b[3] + b[5]) { nb = true; y = Math.max(y, b[2] + b[4] + 1.5); } if (!nb) return col.H; }
  let p = density(col, x, y, z); if (p > 0) while (p > 0 && y < stop + 24) { y += 0.6; p = density(col, x, y, z); }
  for (;;) { const n = density(col, x, y - st, z); if (n > 0) { return y - st * (p / (p - n)); } p = n; y -= st; st = Math.min(0.9, Math.max(0.15, -n * 0.6)); if (y < stop) return y; }
}
function node(i, j) { const k = i * 65536 + j; let v = memo.get(k); if (v === undefined) { if (memo.size > 400000) memo.clear(); v = groundRaw(i * G, j * G); memo.set(k, v); } return v; }
export function groundY(x, z) { const u = x / G, v = z / G, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return lerp(lerp(node(i, j), node(i + 1, j), a), lerp(node(i, j + 1), node(i + 1, j + 1), a), b); }
// rock in the way of a body standing at height h
export function rockAt(x, z, h) { for (const b of BOULDERS) if (Math.hypot(x - b[0], z - b[1]) < (b[3] + b[5]) * 0.5) return true; if (x < -214 && z < 60) return false; if (x < -62 && surface(x, z, col).rock <= 0) return false; column(x, z, col); return density(col, x, h + 0.95, z) > 0 || density(col, x, h + 1.6, z) > 0; }
