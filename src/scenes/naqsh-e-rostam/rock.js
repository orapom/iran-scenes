// The natural face of Husain Kuh, before anything was cut into it, and the places of the cuts. The face is a height
// field n(s, y), metres out from the foot curve (path.js): tall masses parted by steep joints (the dark cleft right of
// the pillar beside Darius II, the long diagonal fracture that climbs from under Artaxerxes I's tomb), broken into
// angular blocks at two sizes with cracks between them, the crest knobbly and turned back over its last metres.
// Read off the panoramas (cm_pan2, cm_pan5, web_48098749143) with the tombs, whose sizes are known, as the scale.
import { noise2, fbm } from '../../tex.js';
import { TOMBS, PANELS, REG } from './site.js';
import { sm, hash, knots, clamp, lerp } from './util.js';
import { at as onPath } from './path.js';

// the skyline's height along s
const crest = knots([
  [-330, 5], [-240, 10], [-222, 14], [-212, 17], [-200, 20], [-182, 24], [-164, 30], [-152, 36], [-144, 38], [-137, 37], [-126, 29], [-114, 25], [-106, 27], [-97, 34], [-89, 41], [-80, 45],
  [-66, 49], [-50, 52], [-39, 55], [-35, 57.5], [-29, 57], [-26, 53], [-18, 55], [-4, 56], [2, 59.5], [12, 59], [17, 56], [22, 56], [27, 61], [36, 61.5], [44, 59], [52, 60.5], [60, 62.5], [65, 59], [68, 48],
  [74, 43], [88, 42.5], [104, 41], [118, 37], [127, 32], [134, 35], [146, 39], [158, 42], [172, 44.5], [183, 45], [189, 40], [194, 30], [204, 23], [222, 21], [246, 26], [262, 25], [290, 18], [360, 8],
]);
// the joints between the masses: [s at the foot, lean (m per m), the mass to its LEFT stands out (m), depth (m),
// half-width (m)]; `line` gives a joint that bends
const diag = knots([[0, 7.5], [8, 9], [16, 13.5], [27, 17.5], [40, 20.5], [48, 22], [62, 22.5]]);
const J = [
  [-196, 0.05, 0.2, 1.5, 1.2], [-178, -0.05, 0.8, 2.5, 1.6], [-164, 0.04, 0.2, 3, 1.6], [-150, 0.02, 1.0, 3, 1.8], [-137, 0, 1.6, 3, 2.0], [-122, 0, 0, 2.5, 1.5], [-104, 0, 0.3, 2, 1.5], [-88, 0.03, 0.4, 2, 1.2],
  [-72, 0.05, 0.5, 1.6, 1.0], [-58, -0.02, 0.9, 1.2, 0.9], [-36.5, 0.02, -0.2, 1.0, 0.8], [-25.5, -0.02, 2.9, 8, 1.9], [-14, 0.03, 0.5, 1.6, 0.9], [0, 0, 0.2, 2.0, 0.55, diag], [66, 0.02, 1.9, 2.2, 1.8],
  [78, -0.04, -0.2, 2.2, 1.2], [97, 0.03, 0.6, 1.4, 1.0], [124, 0, 0.2, 2.5, 1.5], [141, 0.03, -0.2, 2.0, 1.4], [172, -0.02, 0.2, 3.2, 1.6], [184, 0.03, 1.4, 4, 1.8], [203, 0, 0.2, 2, 2], [236, 0, 0, 3, 3], [380, 0, 0.8, 1, 1],
];
const jx = (j, y) => (j[5] ? j[5](y) : j[0] + j[1] * y);

const nA = noise2(8101, 256), nB = noise2(8102, 256), nC = noise2(8103, 128), nD = noise2(8104, 64);

// one level of fracture: a jittered lattice of cells cw x ch, each a tilted plane; e = distance to the next cell (m)
const cell = { z: 0, e: 0, id: 0 };
function blocks(x, y, cw, ch, amp, tilt, seed) {
  const u = x / cw, v = y / ch, iu = Math.floor(u), iv = Math.floor(v); let d1 = 9, d2 = 9, bi = 0, bj = 0, bx = 0, by = 0;
  for (let j = iv - 1; j <= iv + 1; j++) for (let i = iu - 1; i <= iu + 1; i++) {
    const px = i + 0.5 + hash(i, j, seed) * 0.95, py = j + 0.5 + hash(i, j, seed + 1) * 0.95, dx = u - px, dy = v - py, d = dx * dx + dy * dy;
    if (d < d1) { d2 = d1; d1 = d; bi = i; bj = j; bx = dx; by = dy; } else if (d < d2) d2 = d;
  }
  cell.e = (Math.sqrt(d2) - Math.sqrt(d1)) * Math.min(cw, ch) * 0.6;
  cell.id = hash(bi, bj, seed + 4);
  cell.z = cell.id * 2 * amp + bx * cw * hash(bi, bj, seed + 2) * 2 * tilt + by * ch * hash(bi, bj, seed + 3) * 2 * tilt;
  return cell;
}

const TOP = new Map();
export function ridge(s) {   // the crest in knobs and blocks 3-7 m wide
  const q = Math.round(s * 16); let h = TOP.get(q); if (h !== undefined) return h;
  const u = s / 5.8 + fbm(nC, s * 0.05, 1.3, 2) * 2, k = Math.floor(u), f = u - k, b = sm(0.78, 1, f), big = Math.min(1, crest(s) / 30);
  let notch = 0; for (const j of J) { const d = Math.abs(s - jx(j, 42)), w = j[4] * 1.15; if (d < w) notch = Math.max(notch, Math.sqrt(1 - d / w) * Math.min(6, j[3] * 0.8)); }
  h = crest(s) + (lerp(hash(k, 1, 5), hash(k + 1, 1, 5), b) * 3.4 + Math.sqrt(Math.max(0, 1 - Math.pow(2 * f - 1, 4))) * 1.3 + (fbm(nD, s * 0.6, 1.7, 3) - 0.5) * 1.8 + (hash(Math.floor(s / 1.9), 9, 2) > 0.36 ? 0.8 : 0) - notch) * big; h = lerp(0.7, h, sm(-328, -304, s));   // the west end sinks into the slope
  TOP.set(q, h); return h;
}

const out = { n: 0, H: 0, cl: 0, tone: 0, crack: 0 };
export function natural(s, y) {
  const H = ridge(s), yy = Math.min(y, H);
  const sw = s + (fbm(nC, s * 0.02 + 4.1, yy * 0.06, 3) - 0.5) * 3.4;   // the joints wander as they climb
  let i = 0; while (i < J.length - 1 && sw > jx(J[i], yy)) i++;
  const R = J[i], L = J[Math.max(0, i - 1)], dr = jx(R, yy) - sw, dl = sw - jx(L, yy);
  // the wall: nearly plumb to 35 m, leaning back above
  let n = -0.02 * yy - 0.13 * Math.max(0, yy - 34) + 1.1;
  const cw = (j) => j[4] * (j === J[11] ? 1.25 - 0.8 * sm(4, 34, yy) : 0.62);
  const er = clamp(dr / (cw(R) * 1.5), 0, 1), el = clamp(dl / (cw(L) * 1.5), 0, 1), rr = 1 - (1 - er) * (1 - er), rl = 1 - (1 - el) * (1 - el);
  n += R[2] * rr * rl;
  const jr = (1 - rr) * R[3], jl = (1 - rl) * L[3]; n -= jr > jl ? jr : jl;
  let cl = Math.max((1 - rr) * Math.min(1, R[3] / 3.5), (1 - rl) * Math.min(1, L[3] / 3.5));
  n += (fbm(nA, s * 0.03, yy * 0.018, 2) - 0.5) * 3.2;                    // broad swells
  const up = sm(H - 16, H - 3, yy);                                     // the top more broken than the wall
  // the fracture planes, bent a little so no cell edge is ruled
  const wx = s + (fbm(nB, s * 0.3, yy * 0.3, 2) - 0.5) * 1.6, wy = yy + (fbm(nB, s * 0.3 + 40, yy * 0.3, 2) - 0.5) * 1.6;
  let c = blocks(wx + wy * 0.12, wy, 6.2, 11, 0.42 + up * 0.6, 0.055 + up * 0.08, i * 7 + 11); n += c.z;
  let crack = sm(0.3, 0.02, c.e), tone = c.id; n -= crack * 0.5;
  c = blocks(wx - wy * 0.2, wy, 1.9, 3.1, 0.1 + up * 0.18, 0.07 + up * 0.08, 50); n += c.z; { const k = sm(0.16, 0.0, c.e); n -= k * 0.12; crack = Math.max(crack, k * 0.55); } tone = tone * 0.6 + c.id * 0.4;
  n += (fbm(nD, s * 0.8, yy * 0.5, 3) - 0.5) * (0.32 + up * 0.5);
  { const p = fbm(nB, s * 0.16 + 9, yy * 0.13, 2); if (p > 0.72) { n -= (p - 0.72) * 7; cl = Math.max(cl, (p - 0.72) * 4); } }   // hollows weathered into the face
  // the stub of rock left standing at the left of Artaxerxes I's lower register
  if (s > -13 && s < -6.2 && yy < 17.5) { const e = Math.min(s + 13, -6.2 - s), t = 3.4 * sm(-0.2, 1.1, e) * sm(17.5, 16.4, yy); if (t > 0) n = Math.max(n, 1.0 + t + (c.z * 1.5)); }
  n += sm(3, 0, yy) * 0.5;
  // the crest breaks back
  const rl2 = 1.6 + (hash(Math.floor(s / 4), 2, 4) + 0.5) * 2.6, t = Math.max(0, yy - (H - rl2)) / rl2; n -= t * t * 1.5;
  out.n = n; out.H = H; out.cl = cl; out.tone = tone; out.crack = crack; return out;
}

// distance (m) from (u, v) to a tomb's cross outline (negative inside), in the tomb's frame
export function crossDist(u, v) {
  const hw = REG.wTop / 2, hm = REG.wMid / 2, a = REG.low, b = a + REG.mid, c = b + REG.top, au = Math.abs(u);
  if (v >= 0 && v <= c && au < hw) return -Math.min(v < a ? hw - au : v < b ? hm - au : hw - au, v < b && v > a && au > hw ? 9 : Math.min(v, c - v));
  if (v > a && v < b && au < hm) return -Math.min(hm - au, v - a, b - v);
  const box = (h, y0, y1) => Math.hypot(Math.max(0, au - h), Math.max(0, y0 - v, v - y1));
  return Math.min(box(hw, 0, c), box(hm, a, b));
}
export function panelTop(p, u) { if (!p.niche) return p.h; const a = (u + p.w / 2 - p.niche[0] * p.w) / p.niche[1]; return Math.abs(a) < 1 ? p.h + p.niche[2] * Math.sqrt(1 - a * a) : p.h; }
export function panelDist(p, u, v) { const dx = Math.abs(u) - p.w / 2, dy = Math.max(-v, v - panelTop(p, u)); return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy); }

// set each cut's plane from the rock it is cut into: n, and from it the world position
let placed = false;
export function placeCuts() {
  if (placed) return; placed = true;
  const med = (a, q) => a.sort((x, y) => x - y)[Math.floor(a.length * q)];
  for (const T of TOMBS) {
    const a = []; for (let v = 1; v < 23; v += 2) for (const u of [-11, -8, -6.2, 6.2, 8, 11]) a.push(natural(T.s + u, T.y + v).n);
    T.n = med(a, 0.45) - T.cut; const p = onPath(T.s, T.n); T.x = p.x; T.z = p.z;
  }
  for (const P of PANELS) {
    const a = []; for (let v = 0.3; v < P.h; v += 0.6) for (let u = -P.w / 2 - 0.8; u <= P.w / 2 + 0.8; u += 0.7) a.push(natural(P.s + u, P.y + v).n);
    P.n = med(a, 0.5) - P.d; const p = onPath(P.s, P.n); P.x = p.x; P.z = p.z;
  }
}
// the face with the rock round the cuts made good: it stands at least so far forward of each facade that the recess has
// its side walls, and lies flatter round the panels
const LO = REG.low + REG.mid;
export function face(s, y, era) {
  const N = natural(s, y);
  for (const T of TOMBS) {
    const u = s - T.s, v = y - T.y; if (u < -15 || u > 15 || v < -5 || v > 29) continue;
    const d = crossDist(u, v); if (d > 5) continue;
    const min = T.n + T.cut * (0.5 + 0.35 * sm(LO - 1, LO + 6, v)) + hash(Math.floor(s * 0.9), Math.floor(y * 0.7), 3) * 0.25; if (N.n < min) N.n = lerp(min, N.n, sm(1.5, 5, d));
    const max = T.n + T.cut * 1.9; if (N.n > max) N.n = lerp(max, N.n, sm(0.3, 3.5, d));
    N.cl *= sm(0, 3, d);
  }
  if (era === 'today') for (const P of PANELS) {
    const u = s - P.s, v = y - P.y; if (Math.abs(u) > P.w / 2 + 3 || v > P.h + 4) continue;
    const d = panelDist(P, u, v); if (d > 2.5) continue;
    const k = sm(2.5, 0.2, d); N.n = lerp(N.n, clamp(N.n, P.n + P.d * 0.55, P.n + P.d * 1.5), k); N.cl *= 1 - k;
  }
  return N;
}
