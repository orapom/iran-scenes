// The lay of the land: the whole of Hormuz Island at its true plan and heights. Copernicus GLO-30 elevations carry the
// shape; the coastline, the beaches' widths and the roads come from OpenStreetMap; below the 30 m the elevations can
// tell, erosion is added (gullies, ribs, broken rock), as rough as the ground there really is.
// Scene frame: metres; x = south, z = west (so -z, the way the opening view looks, is due east), y = above the sea.
import { DEM, COAST, ROADS } from './island-data.js';
import { simplex2, smooth } from './noise.js';
import { landAt, offCastle } from './castle/site.js';

// ---- the elevations: zigzag varints of 0.25 m steps
const { nx, ny, e0, n0, de, dn } = DEM;
const Hd = new Float32Array(nx * ny);
{ const s = atob(DEM.data); let p = 0, i = 0;
  for (let k = 0; k < Hd.length; k++) { let u = 0, sh = 0, b; do { b = s.charCodeAt(i++); u |= (b & 127) << sh; sh += 7; } while (b & 128); p += (u >>> 1) ^ -(u & 1); Hd[k] = p * DEM.q; } }
// how broken the ground is: the spread of the heights in the 5 x 5 cells round each
const Rl = new Float32Array(nx * ny);
for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) {
  let s = 0, q = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const h = Hd[(j + a) * nx + i + b]; s += h; q += h * h; }
  Rl[j * nx + i] = Math.sqrt(Math.max(0, q / 25 - (s / 25) ** 2));
}
const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export function demAt(e, n) {
  const u = (e - e0) / de, v = (n0 - n) / dn, i = Math.floor(u), j = Math.floor(v);
  if (i < 1 || j < 1 || i > nx - 3 || j > ny - 3) return 0;
  const f = u - i, g = v - j, r = (jj) => { const k = jj * nx + i; return cub(Hd[k - 1], Hd[k], Hd[k + 1], Hd[k + 2], f); };
  return cub(r(j - 1), r(j), r(j + 1), r(j + 2), g);
}
function reliefAt(e, n) {
  const u = (e - e0) / de, v = (n0 - n) / dn, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i > nx - 2 || j > ny - 2) return 0;
  const f = u - i, g = v - j, k = j * nx + i;
  return (Rl[k] * (1 - f) + Rl[k + 1] * f) * (1 - g) + (Rl[k + nx] * (1 - f) + Rl[k + nx + 1] * f) * g;
}

// ---- nearest segment of a set of lines, through a hash of 64 m cells
function lineField(segs, reach) {
  const C = 64, map = new Map();
  segs.forEach((s, k) => {
    const i0 = Math.floor((Math.min(s[0], s[2]) - reach) / C), i1 = Math.floor((Math.max(s[0], s[2]) + reach) / C), j0 = Math.floor((Math.min(s[1], s[3]) - reach) / C), j1 = Math.floor((Math.max(s[1], s[3]) + reach) / C);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = i * 4096 + j; const l = map.get(q); if (l) l.push(k); else map.set(q, [k]); }
  });
  const out = { k: -1, t: 0, d: 1e9, side: 0 };
  return (e, n) => {
    const l = map.get(Math.floor(e / C) * 4096 + Math.floor(n / C)); out.k = -1; if (!l) return out;
    let best = 1e18, bp = 0;
    for (const k of l) {
      const s = segs[k], ax = s[2] - s[0], ay = s[3] - s[1], L = ax * ax + ay * ay || 1e-9, px = e - s[0], py = n - s[1];
      let t = (px * ax + py * ay) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = px - ax * t, dy = py - ay * t, q = dx * dx + dy * dy; if (q > best + 1e-6) continue;
      const cr = (ax * py - ay * px) / Math.sqrt(L);
      if (q < best - 1e-6 || Math.abs(cr) > Math.abs(bp)) { bp = cr; out.k = k; out.t = t; out.side = cr; }   // (a corner: the side it leans to more)
      if (q < best) best = q;
    }
    out.d = Math.sqrt(best); return out;
  };
}
const NC = COAST.length / 2, coastSegs = [];
for (let i = 0; i < NC; i++) { const j = (i + 1) % NC; coastSegs.push([COAST[i * 2], COAST[i * 2 + 1], COAST[j * 2], COAST[j * 2 + 1]]); }
const REACH = 200, coastNear = lineField(coastSegs, REACH);
const inside = (e, n) => { let c = false; for (const s of coastSegs) if ((s[1] > n) !== (s[3] > n) && e < s[0] + (s[2] - s[0]) * (n - s[1]) / (s[3] - s[1])) c = !c; return c; };
const inCell = new Map();

// the beaches: width of the sand from the water to the foot of the land behind, at each point of the coast (OSM's beach
// outlines where drawn; elsewhere a few metres under the cliffs, more along the low northern shore)
const BEACH = [ // e0, e1, n0, n1, width m, how fast the land rises behind it
  [-24, 60, -95, -50, 30, 16], [60, 480, -95, -30, 38, 18], [480, 500, -70, -30, 24, 12], [500, 690, -95, -30, 5, 9], [690, 995, -60, 10, 27, 10], [995, 1330, -130, -20, 4, 7],
  [-90, -24, -95, -50, 6, 9], [-620, -90, -95, 90, 5, 8], [2550, 2900, 700, 930, 18, 12], [-2980, -2700, 600, 830, 14, 7],
];
const bwC = new Float32Array(NC), bT = new Float32Array(NC);
for (let i = 0; i < NC; i++) {
  const e = COAST[i * 2], n = COAST[i * 2 + 1], b = BEACH.find((q) => e >= q[0] && e <= q[1] && n >= q[2] && n <= q[3]);
  const r = reliefAt(e, n); bwC[i] = b ? b[4] : r > 2 ? 5 : 16; bT[i] = b ? b[5] : r > 2 ? 9 : 26;
}

// ---- the roads: each point's height from the elevations, smoothed along the way
const HALF = { tertiary: 4.2, tertiary_link: 3, residential: 3, unclassified: 2.6, service: 2.6, track: 1.9, footway: 1.1, path: 0.8 };
export const roadHalf = (k) => HALF[k] ?? 2;
const roadSegs = [], roadY = [], roadW = [], roadK = [];
for (const r of ROADS) {
  const P = []; for (let i = 0; i < r.p.length; i += 2) P.push([r.p[i], r.p[i + 1]]);
  const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), k = Math.max(1, Math.round(L / 20)); for (let j = 1; j <= k; j++) Q.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / k]); }
  let Y = Q.map((p) => Math.max(1.6, demAt(...p))); for (let it = 0; it < 4; it++) Y = Y.map((y, i) => (Y[Math.max(0, i - 1)] + 2 * y + Y[Math.min(Y.length - 1, i + 1)]) / 4);
  for (let i = 0; i + 1 < Q.length; i++) { roadSegs.push([...Q[i], ...Q[i + 1]]); roadY.push([Y[i], Y[i + 1]]); roadW.push(roadHalf(r.k)); roadK.push(r.s === 'asphalt' || r.k.startsWith('tertiary') ? 2 : 1); }
}
const roadNear = lineField(roadSegs, 14);

// low black rock running out into the water at the points (OSM's outline and the satellite view; n17, n27)
export const SHELVES = [ // e, n, half length, half width, turn, top m
  [58, -90, 34, 13, -0.25, 1.9], [92, -92, 20, 7, 0.1, 1.0], [588, -70, 40, 9, 0.02, 0.9], [650, -84, 26, 10, -0.1, 1.5], [505, -70, 16, 7, 0, 0.7], [1010, -78, 30, 9, -1.0, 1.4], [1100, -127, 58, 10, 0.02, 1.6], [1210, -104, 40, 9, 0.45, 1.4], [-60, -70, 26, 7, 0.1, 0.9],
];
// hard dark rock standing out as crags (n07, x62, the satellite view): e, n, half length, half width, turn, how hard
const CRAGS = [[300, 40, 95, 45, 0, 1], [398, 24, 40, 34, 0, 0.7], [540, 30, 46, 50, 0.2, 0.8], [668, 20, 44, 52, 0, 0.9], [1105, -25, 170, 70, 0.2, 1], [-330, 30, 150, 60, -0.3, 0.8], [178, 44, 30, 18, 0.3, 0.5]];
// |noise| with its creases and peaks rounded off, 0..~0.8
const rnd = (v) => { const a = Math.sqrt(v * v + 0.004) - 0.03; return a < 0.45 ? a : 0.45 + 0.35 * (1 - Math.exp(-(a - 0.45) / 0.35)); };
// facets: the plane standing highest over a point, of random tilted planes, one per cell of a jittered grid; ~0..1.1
const h2 = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
function blocks(e, n, size) {
  const x = e / size, y = n / size, i0 = Math.floor(x), j0 = Math.floor(y); let m = -9;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    const h = h2(i, j), dx = x - i - 0.2 - 0.6 * (h & 255) / 255, dy = y - j - 0.2 - 0.6 * ((h >> 8) & 255) / 255;
    const v = 0.35 + 0.65 * ((h >> 16) & 255) / 255 + ((h >> 20 & 15) / 15 - 0.5) * 0.7 * dx + ((h >> 24 & 15) / 15 - 0.5) * 0.7 * dy - 0.75 * Math.max(Math.abs(dx + 0.25 * dy), Math.abs(dy - 0.25 * dx), 0.32); if (v > m) m = v;
  }
  return m + 0.24;
}
const shelfR = (s, e, n) => { const c = Math.cos(s[4]), q = Math.sin(s[4]), x = e - s[0], y = n - s[1]; return Math.hypot((x * c + y * q) / s[2], (y * c - x * q) / s[3]); };
// levelled ground: the red yard with its stalls above the beach, the parking by the road
const PADS = [[58, 10, 56, 17, 0.22, 19.8], [-2, 42, 13, 16, 0, 25]];

export function makeTerrain() {
  const n1 = simplex2(11), n2 = simplex2(23), n3 = simplex2(37), n4 = simplex2(41);
  // signed distance inland from the water's edge (metres, + on land), exact within 200 m of it
  const cq = { bw: 6, bt: 9 };
  function coast(e, n) {
    const q = coastNear(e, n);
    if (q.k < 0) {
      const key = Math.floor(e / 64) * 4096 + Math.floor(n / 64); let s = inCell.get(key);
      if (s === undefined) { s = inside((Math.floor(e / 64) + 0.5) * 64, (Math.floor(n / 64) + 0.5) * 64); inCell.set(key, s); }
      cq.bw = 6; cq.bt = 9; return s ? REACH : -REACH;
    }
    const j = (q.k + 1) % NC; cq.bw = bwC[q.k] * (1 - q.t) + bwC[j] * q.t; cq.bt = bT[q.k] * (1 - q.t) + bT[j] * q.t;
    return (q.side > 0 ? 1 : -1) * Math.min(REACH, q.d);
  }
  const dist = (x, z) => coast(-z, -x);

  // land(x, z, o, res): the height at a point; o gets what the colouring needs; res: leave out relief finer than this
  function land(x, z, o = {}, res = 0) {
    const e = -z, n = -x;
    const wob = n1(e * 0.09, n * 0.09), wob2 = res < 3 ? n2(e * 0.31, n * 0.31) : 0;
    let d = coast(e, n); const bw0 = cq.bw, bt = cq.bt, rocky = 1 - smooth(8, 20, bw0);
    if (d < REACH && d > -REACH) d += wob * (0.7 + 3.2 * rocky) + wob2 * (0.15 + 1.4 * rocky);
    const bw = bw0 * (1 + 0.1 * wob) + 1.5 * n3(e * 0.02, n * 0.02);
    let y, rk = 0, road = 0, rd = 99, rough = 0, gully = 0;
    // the shore: a gentle rise of sand, a step at the swash line and a low berm where the bigger waves leave the shingle
    if (d < 0) y = Math.max(-14, d * 0.05 - 0.15 * smooth(0, -3, d) - 1.2 * smooth(-1, -14, d) - 3 * rocky * smooth(-2, -20, d));
    else y = Math.min(d, 60) * 0.05 + 0.18 * smooth(1, 2.2, d) + 0.35 * smooth(4.5, 9, d) + (res < 2 ? 0.05 * n1(x * 0.4, z * 0.4) + 0.02 * n2(x * 2.3, z * 2.3) : 0);
    if (d > bw) {
      const dem = demAt(e, n), rel = reliefAt(e, n);
      rk = smooth(0.7, 5, rel);
      const A = rk * smooth(0, 14, d - bw) * (0.55 + 0.45 * smooth(2, 9, rel));
      let det = 0;
      if (A > 0.01) {
        // gullies: rounded spurs with sharp runnels between, wandering a little; then ribs and broken blocks on top
        const wx = 9 * n4(e * 0.018, n * 0.018), wy = 9 * n4(e * 0.018 + 7, n * 0.018 - 5);
        const ra = rnd(n1((e + wx) * 0.026, (n + wy) * 0.018)), rb = rnd(n2((e + wx) * 0.06, (n + wy) * 0.034));
        gully = smooth(0.14, 0.0, ra) + 0.6 * smooth(0.12, 0.0, rb);
        det = (ra - 0.34) * 8 + (rb - 0.34) * 3.2;
        // where the rock is hard (the dark crags): ribs and broken blocks, stepped along their beds
        let hard = 0; for (const c of CRAGS) { const r = shelfR(c, e, n); if (r < 1.4) hard = Math.max(hard, c[5] * smooth(1.4, 0.7, r)); }
        const soft = 1 - 0.7 * hard; det *= soft;
        if (res < 6) det += n3(e * 0.1, n * 0.075) * 0.55 * soft;
        if (res < 2.4) { rough = 0.5 + 0.5 * n4(e * 0.27 + 3, n * 0.22); det += (rough - 0.5) * 0.55; }
        if (res < 1) det += n1(e * 0.71, n * 0.66) * 0.1 + n2(e * 1.7, n * 1.7) * 0.045;
        // broken rock: blocks with flat, tilted faces, big ones then smaller ones wedged between
        if (hard > 0.02 && res < 14) det += hard * ((blocks(e - 40, n + 11, 27) - 0.55) * 11 + (blocks(e + wx, n + wy, 11) - 0.55) * 8.5 + (res < 2.6 ? (blocks(e + 31, n - 17, 4.1) - 0.55) * 2.6 : 0) + (res < 1 ? (blocks(e - 5, n + 9, 1.5) - 0.55) * 0.8 : 0));
        else if (res < 1.4) { const o1 = smooth(0.25, 0.6, n3(e * 0.045 + 9, n * 0.045)); if (o1 > 0) det += o1 * (blocks(e, n, 2.6) - 0.5) * 1.5; }   // outcrops here and there in the soil
        if (hard > 0.02) { const bed = 3.4 + 0.8 * wob, t = (dem + det + e * 0.05) / bed, f = t - Math.floor(t); det += (smooth(0.25, 0.95, f) - f) * bed * 0.75 * hard; }
        det *= A;
      }
      let hl = Math.max(dem, 1.2) + det;
      for (const p of PADS) { const r = shelfR(p, e, n); if (r < 1.5) hl += (p[5] + 0.25 * wob - hl) * smooth(1.5, 0.95, r); }
      const q = roadNear(e, n);
      if (q.k >= 0) {
        rd = q.d - roadW[q.k]; const ry = roadY[q.k][0] * (1 - q.t) + roadY[q.k][1] * q.t;
        const w = smooth(5.5, 0.4, rd); hl += (ry - hl) * w; road = rd < 0.8 ? roadK[q.k] : 0; if (w > 0.5) gully = 0;
      }
      const up = smooth(0, bt, d - bw), g = up * (0.55 + 0.45 * up);
      y += Math.max(0, hl - y) * g;
    }
    let shelf = 0;
    if (d < 40) for (const s of SHELVES) {
      const r = shelfR(s, e, n); if (r > 1.35) continue;
      const rr = r + 0.16 * wob + 0.1 * wob2, t = s[5] * (1 - rr ** 2.2) + (res < 3 ? 1.1 * (blocks(e, n, 3.4) - 0.6) + (res < 1 ? 0.5 * (blocks(e + 9, n, 1.1) - 0.6) : 0) : 0) - 0.15;
      if (t > y) { y = t; shelf = 1; }
    }
    if (n > 7250) { const c = landAt(e, n, res < 0.6); if (c === null && d > 1) { const q = offCastle(e, n); if (q < 9) y += (3.5 - y) * smooth(9, 0, q) ** 0.8; } if (c !== null) { y = c; d = Math.max(d, bw + 6); road = 0; rk = 0; gully = 0; } }   // the castle's court and the pits under its vaults
    o.e = e; o.n = n; o.d = d; o.bw = bw; o.rk = rk; o.road = road; o.rd = rd; o.gully = gully; o.shelf = shelf; o.rocky = rocky; o.rough = rough;
    return y;
  }
  const oq = {};
  // metres from the water's edge out to sea, the rock shelves counted as shore
  function offshore(x, z, fine) {
    const e = -z, n = -x; let D = -coast(e, n);
    if (fine && Math.abs(D) < 9) { land(x, z, oq, 2); D = -oq.d; }   // with the shore's small wanderings
    for (const s of SHELVES) { const r = shelfR(s, e, n); D = Math.min(D, Math.max(0, (r - 0.95) * s[3])); }
    return D;
  }
  return { land, dist, offshore, inside: (x, z) => dist(x, z) > 0, demAt: (x, z) => demAt(-z, -x) };
}
