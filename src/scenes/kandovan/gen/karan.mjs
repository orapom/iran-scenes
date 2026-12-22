// Makes the rock of Kandovan (karan-data.js): the belt of tuff cones as one closed form, a signed distance field of
// some 330 blunt, leaning, fused cones on the true ground (heights.js) inside the belt traced from the satellite view,
// with rain runnels, ash-layer ledges, wind-scooped pits, the lanes and house yards cut through it, and the niches of
// the doors and windows dug in; meshed by surface nets, with the occlusion baked, packed 7 bytes a vertex.
//   node src/scenes/kandovan/gen/karan.mjs [cell metres]
import { writeFileSync } from 'node:fs';
import { heights, inRock, ss } from '../heights.js';
import { rng } from '../../../tex.js';

const CELL = +(process.argv[2] || 0.68);
const { height, houses, lanes, home } = heights();
const r = rng(4401), R = (a, b) => a + r() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---- noise in three dimensions
const P = new Uint8Array(512), pr = rng(77); { const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(pr() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const n3 = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), h = (i, j, k) => P[P[P[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] / 255;
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w) - 0.5;
};

// ---- the cones
const laneP = lanes.flatMap((l) => l.pts), cones = [];
const laneD = (x, d) => { let b = 99; for (const p of laneP) b = Math.min(b, Math.hypot(p[0] - x, p[1] - d)); return b; };
const inHouse = (x, d, m) => houses.some((h) => { const dx = x - h.x, dd = d - h.d; return Math.abs(dx * h.rx + dd * h.rd) < h.w / 2 + m && Math.abs(dx * h.fx + dd * h.fd) < h.dp / 2 + m; });
const add = (x, d, H, rx, rd, o = {}) => { const c = { x, d, H, rx, rf: rd * 0.8, rb: rd * R(1.3, 2.0), y: height(x, d) - 1.5, lean: R(0.1, 0.36), side: R(-0.12, 0.12), p: R(1.7, 2.9), q: R(0.46, 0.64), rot: R(-0.3, 0.3), sx: R(0, 90), ...o }; cones.push(c); return c; };
add(home.x + 0.4, home.d + 6.2, 17, 7.6, 8.2, { rb: 11, lean: 0.06, rot: 0, side: 0.02, p: 2.8, q: 0.5 });
// the great masses first: the broad leaning giants that carry the skyline (c66, a-2, mn-2831650), then the rest round them
for (let k = 0, n = 0; k < 3000 && n < 24; k++) {
  const x = R(-150, 200), d = R(108, 158), e = inRock(x, d), rx = R(5.6, 8.6), rd = rx * R(1.1, 1.6); if (e < 9 || laneD(x, d) < rx * 0.8 + 1 || inHouse(x, d, 1) || (Math.abs(x - home.x) < 8 + rx * 0.6 && d < home.d + 16)) continue;
  if (cones.some((c) => Math.hypot(c.x - x, (c.d - d) * 0.8) < c.rx + rx + (n % 3 ? -2.5 : 5))) continue;
  const H = R(20, 29); add(x, d, H, rx, rd, { p: R(2.0, 3.2), q: R(0.44, 0.58) }); n++; if (r() < 0.6) add(x + rx * R(0.55, 0.8) * (r() < 0.5 ? -1 : 1), d + R(-3, 1), H * R(0.62, 0.9), rx * R(0.5, 0.75), rd * 0.75);
}
const dens = (x) => (x < -108 ? 0.2 : x < -88 ? 0.75 : x < 172 ? 1 : 0.6);
for (let k = 0; k < 14000; k++) {
  const x = R(-190, 256), d = R(84, 182), e = inRock(x, d); if (e < 0 || r() > dens(x)) continue;
  const back = Math.min(1, e / 12), big = 0.62 + 0.8 * Math.pow(r(), 1.3), rx = (3.4 + 2.7 * back) * big, rd = rx * R(1.0, 1.7);
  if (laneD(x, d) < rx * 0.75 + 1.2 || inHouse(x, d, rx * 0.2)) continue;
  if (Math.abs(x - home.x) < 8 + rx * 0.4 && d > home.d - 7 - rx && d < home.d + 11) continue;
  const gap = x < -108 || x > 172 ? 1.25 : 0.86;
  if (cones.some((c) => Math.hypot((c.x - x) * 1.15, (c.d - d) * 0.72) < (c.rx + rx) * 0.62 * gap)) continue;
  const H = (9 + 14 * back + R(-3, 8)) * (0.72 + 0.32 * big) * (x < -108 ? 0.95 : 1);
  add(x, d, H, rx, rd);
  if (r() < 0.3) add(x + rx * R(0.5, 0.8) * (r() < 0.5 ? -1 : 1), d + R(-1, 2), H * R(0.7, 0.95), rx * R(0.6, 0.8), rd * 0.7);   // a split crown
}
// a few lone ones among the upper houses, and small stumps along the lower edge
for (let k = 0; k < 900; k++) {
  const x = R(-185, 250), d = R(76, 104), e = inRock(x, d); if (e > 0 || e < -20 || r() > 0.4) continue;
  const rx = R(1.5, 2.8); if (laneD(x, d) < rx + 1.3 || inHouse(x, d, rx * 0.7 + 0.5) || cones.some((c) => Math.hypot(c.x - x, c.d - d) < c.rx + rx + 2)) continue;
  add(x, d, R(3.5, 9), rx, rx * R(1, 1.4));
}
console.log('cones', cones.length);

// ---- the field: distance to the rock, negative inside
const CG = 8, cg = new Map(), key = (a, b) => a * 4096 + b;
const put = (map, x0, x1, d0, d1, v) => { for (let i = Math.floor(x0 / CG); i <= Math.floor(x1 / CG); i++) for (let j = Math.floor(d0 / CG); j <= Math.floor(d1 / CG); j++) { const k = key(i + 2048, j + 2048); if (!map.has(k)) map.set(k, []); map.get(k).push(v); } };
for (const c of cones) { const m = 4 + c.rx * 1.6 + Math.abs(c.side) * c.H; put(cg, c.x - m, c.x + m, c.d - c.rf * 1.6 - 4, c.d + c.rb * 1.6 + 4 + c.lean * c.H, c); }
const near = (map, x, d) => map.get(key(Math.floor(x / CG) + 2048, Math.floor(d / CG) + 2048)) || [];
const raw = (x, y, d) => {
  let f = 9;
  for (const c of near(cg, x, d)) {
    const t = (y - c.y) / c.H, tt = clamp(t, 0, 1), s = tt * tt * 0.6 + tt * 0.4, dx0 = x - c.x - c.side * c.H * s, dd0 = d - c.d - c.lean * c.H * s;
    const cs = Math.cos(c.rot), sn = Math.sin(c.rot), dx = dx0 * cs + dd0 * sn, dd = -dx0 * sn + dd0 * cs;
    const k = Math.pow(1 - Math.pow(tt, c.p), c.q) * (1.15 - 0.5 * tt) + 0.35 * Math.pow(1 - tt, 6), rb = dd < 0 ? c.rf : c.rb;
    const q = Math.hypot(dx / c.rx, dd / rb), rr = Math.min(c.rx, rb);
    let g = t < 1 ? (q - k) * rr * 0.82 : Math.hypot(q * rr, (t - 1) * c.H) * 0.9;
    if (t < 1) g = Math.max(g, Math.min(0, -(1 - t) * c.H * 0.6) + (q - k > 0 ? 0 : -0));
    const kk = 0.75, h = clamp(0.5 + 0.5 * (f - g) / kk, 0, 1); f = f + (g - f) * h - kk * h * (1 - h);
  }
  return f;
};
const pits = [], pg = new Map(), niches = [], ng = new Map();
const lay = (x, y, d) => { const u = y * 0.55 + n3(x * 0.04, 3, d * 0.04) * 5; const v = u - Math.floor(u); return v < 0.16 ? Math.sin(v / 0.16 * Math.PI) : 0; };
const field = (x, y, d, cut = true) => {
  let f = raw(x, y, d); if (f > 3.2) return f; if (f < -3.6) return cut ? Math.max(f, carve(x, y, d)) : f;
  f += n3(x * 0.17, y * 0.055, d * 0.17) * 1.9 + n3(x * 0.42 + 9, y * 0.11, d * 0.42) * 0.85 + n3(x * 0.8, y * 0.55 + 5, d * 0.8) * 0.42;
  const run = Math.abs(n3(x * 0.62 + 40, y * 0.075, d * 0.62)); f += 0.55 * Math.max(0, 1 - run / 0.07) * 0.6;   // runnels the rain has cut
  f += lay(x, y, d) * 0.12;                                                                                   // softer ash layers, weathered back
  for (const p of near(pg, x, d)) {
    const q = Math.hypot((x - p.x) / p.r, (y - p.y) / (p.r * p.e), (d - p.d) / p.r); if (q > 1.6) continue;
    const g = (1 - q) * p.r, k = 0.25, h = clamp(0.5 - 0.5 * (f - g) / k, 0, 1); f = f + (g - f) * h + k * h * (1 - h);
  }
  if (cut) f = Math.max(f, carve(x, y, d));
  return f;
};
// what people have cut away: lanes, yards and houses, niches, the home's rooms
const lg = new Map(); for (const l of lanes) for (const p of l.pts) put(lg, p[0] - 5, p[0] + 5, p[1] - 5, p[1] + 5, p);
const hg = new Map(); for (const h of houses) { const m = Math.hypot(h.w, h.dp) / 2 + 4; put(hg, h.x - m, h.x + m, h.d - m, h.d + m, h); }
const box = (u, v, w, a, b, c) => { const x = Math.abs(u) - a, y = Math.abs(v) - b, z = Math.abs(w) - c; return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(0, Math.max(x, y, z)); };
const carve = (x, y, d) => {
  let g = -9;
  for (const p of near(lg, x, d)) g = Math.max(g, 1.5 + 0.13 * clamp(y - p[2], 0, 12) - Math.hypot(x - p[0], d - p[1]));
  for (const h of near(hg, x, d)) {
    const dx = x - h.x, dd = d - h.d, u = dx * h.rx + dd * h.rd, v = dx * h.fx + dd * h.fd, top = h.y + 5.5;
    g = Math.max(g, -box(u, y - top + 6, v - 0.9, h.w / 2 + 0.15, 6, h.dp / 2 + 1.1));
  }
  for (const n of near(ng, x, d)) {
    const dx = x - n.x, dd = d - n.d, u = dx * n.rx + dd * n.rd, v = -(dx * n.fx + dd * n.fd);   // v: into the rock
    const w = y - n.y, top = n.h - 0.35 * (u / (n.w / 2)) ** 2;
    g = Math.max(g, -Math.max(Math.abs(u) - n.w / 2, -w, w - top, v - n.dp, -v - 3));
  }
  { const u = x - home.x, v = d - home.d - home.l / 2, w = y - home.y; if (Math.abs(u) < 8 && Math.abs(v) < 9) {
    g = Math.max(g, -box(u, w - home.h / 2 - 0.1, v + 0.1, home.w / 2 + 0.45, home.h / 2 + 0.55, home.l / 2 + 0.4));
    g = Math.max(g, -Math.max(Math.abs(u) - 4.1 + 0.12 * w, -w - 0.5, w - 5.6 + 0.12 * u * u, d - home.d - 0.45, home.d - 5 - d)); } }
  return g;
};
const grad = (x, y, d, f = field) => { const e = 0.35, gx = f(x + e, y, d) - f(x - e, y, d), gy = f(x, y + e, d) - f(x, y - e, d), gd = f(x, y, d + e) - f(x, y, d - e), l = Math.hypot(gx, gy, gd) || 1; return [gx / l, gy / l, gd / l]; };
// a ray from in front (down-slope) to the rock's face at height y
const face = (x, y, d0, d1) => { let open = 0; for (let d = d0; d < d1; d += 0.3) { if (y < height(x, d) - 0.2) return null; if (field(x, y, d, false) < 0) return open > 2.4 ? d : null; open += 0.3; } return null; };

// pits scooped by the wind: clusters high on the faces
for (const c of cones) {
  const n = Math.floor(R(0, 3.4) + c.H / 7); let base = null;
  for (let k = 0; k < n; k++) {
    if (!base || r() < 0.4) base = [R(-0.8, 0.8), R(0.25, 0.9)];
    const x = c.x + (base[0] + R(-0.25, 0.25)) * c.rx, y = c.y + clamp(base[1] + R(-0.1, 0.1), 0.2, 0.95) * c.H, d = face(x, y, c.d - c.rf - 6, c.d + 6);
    if (d == null) continue; const q = 0.35 + Math.pow(r(), 2.4) * 1.0, p = { x, y, d: d + q * 0.25, r: q, e: R(0.8, 1.5) }; pits.push(p); put(pg, x - 2.4, x + 2.4, d - 2.4, d + 2.4, p);
  }
}
// doors and windows: a door at the foot where there is ground to stand on, windows over and beside it
const clear = (x, y, d, w) => !niches.some((n) => Math.hypot(n.x - x, n.d - d) < (n.w + w) / 2 + 0.7 && Math.abs(n.y - y) < 2.9) && !(Math.abs(x - home.x) < 6 && Math.abs(d - home.d) < 9 && y < home.y + 6.5);
const niche = (x, y, d, w, h, dp, kind) => {
  const g = grad(x, y + h / 2, d, (a, b, c) => field(a, b, c, false)); let l = Math.hypot(g[0], g[2]); if (l < 0.5) return null;
  let fx = g[0] / l, fd = g[2] / l; if (fd > -0.45) return null;
  const n = { x, y, d, w, h, dp, kind, fx, fd, rx: -fd, rd: fx, s: +r().toFixed(3) }; niches.push(n); put(ng, x - 4, x + 4, d - 4, d + 4, n); return n;
};
for (const c of cones) {
  if (c.H < 6.5 || c === cones[0]) continue;
  for (let tr = 0; tr < 3; tr++) {
    const x = c.x + R(-0.55, 0.55) * c.rx; let d = null;
    for (let y0 = height(x, c.d - c.rf) + 1; ;) { d = face(x, y0, c.d - c.rf - 7, c.d + 3); break; }
    if (d == null) continue; const y = height(x, d - 0.9), w = R(2.3, 3.4);
    if (Math.abs(height(x, d - 2) - y) > 1.1 || inHouse(x, d - 1.5, 0.6) || !clear(x, y, d, w)) continue;
    if (niche(x, y, d + 0.1, w, R(2.25, 2.6), 1.25, 'door')) break;
  }
  const n = Math.floor(R(0.4, 2.2) + c.H / 9);
  for (let k = 0; k < n; k++) {
    const x = c.x + R(-0.6, 0.6) * c.rx, y = c.y + 1.5 + R(3, Math.max(4.2, c.H * 0.62)), d = face(x, y + 0.6, c.d - c.rf - 6, c.d + 5);
    if (d == null || y < height(x, d) + 1.2) continue; const w = R(1.25, 1.9); if (!clear(x, y, d, w)) continue;
    niche(x, y, d + 0.05, w, R(1.25, 1.5), 0.75, 'window');
  }
}
console.log('pits', pits.length, 'niches', niches.length, niches.filter((n) => n.kind === 'door').length, 'doors');

// ---- surface nets
const X0 = -200, D0 = 74, Y0 = 4, NX = Math.ceil(466 / CELL), ND = Math.ceil(124 / CELL), NY = Math.ceil(98 / CELL);
const F = new Float32Array(NX * ND * NY).fill(9), id = (i, j, k) => (j * NX + i) * NY + k;
const GH = new Float32Array(NX * ND);
for (let j = 0; j < ND; j++) for (let i = 0; i < NX; i++) {
  const x = X0 + i * CELL, d = D0 + j * CELL, g = GH[j * NX + i] = height(x, d); if (!near(cg, x, d).length) continue;
  for (let k = Math.max(0, Math.floor((g - 2.6 - Y0) / CELL)); k < Math.min(NY, (g + 36 - Y0) / CELL); k++) F[id(i, j, k)] = field(x, Y0 + k * CELL, d);
}
const tri = (x, y, d) => { const u = clamp((x - X0) / CELL, 0, NX - 1.01), v = clamp((d - D0) / CELL, 0, ND - 1.01), w = clamp((y - Y0) / CELL, 0, NY - 1.01), i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); u - i; const a = u - i, b = v - j, c = w - k, q = (p, s, t) => F[id(i + p, j + s, k + t)]; const l = (m, n, t) => m + (n - m) * t; return l(l(l(q(0, 0, 0), q(1, 0, 0), a), l(q(0, 1, 0), q(1, 1, 0), a), b), l(l(q(0, 0, 1), q(1, 0, 1), a), l(q(0, 1, 1), q(1, 1, 1), a), b), c); };
const vert = new Map(), V = [];
const CO = []; for (let q = 0; q < 8; q++) CO.push([q & 1, (q >> 1) & 1, q >> 2]);
const EG = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const t = a ^ b; if (t === 1 || t === 2 || t === 4) EG.push([a, b]); }
for (let j = 0; j < ND - 1; j++) for (let i = 0; i < NX - 1; i++) {
  if (!near(cg, X0 + i * CELL, D0 + j * CELL).length) continue;
  const k0 = Math.max(0, Math.floor((GH[j * NX + i] - 0.9 - Y0) / CELL)), k1 = Math.min(NY - 1, Math.ceil((GH[j * NX + i] + 35.4 - Y0) / CELL));
  for (let k = k0; k < k1; k++) {
    let m = 0; const f = CO.map(([a, b, c], q) => { const v = F[id(i + a, j + b, k + c)]; if (v < 0) m |= 1 << q; return v; }); if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sd = 0, n = 0; for (const [a, b] of EG) if ((f[a] < 0) !== (f[b] < 0)) { const t = f[a] / (f[a] - f[b]); sx += CO[a][0] + (CO[b][0] - CO[a][0]) * t; sd += CO[a][1] + (CO[b][1] - CO[a][1]) * t; sy += CO[a][2] + (CO[b][2] - CO[a][2]) * t; n++; }
    vert.set(id(i, j, k), V.length); V.push({ i, j, k, x: X0 + (i + sx / n) * CELL, d: D0 + (j + sd / n) * CELL, y: Y0 + (k + sy / n) * CELL, u: [sx / n, sd / n, sy / n] });
  }
}
// quads: for each vertex's cell, the three edges leaving its low corner
let quads = 0; const used = new Uint8Array(V.length);
for (const v of V) {
  const { i, j, k } = v, s = F[id(i, j, k)] < 0; let e = 0;
  const q = [[1, 0, 0, [[0, -1, 0], [0, -1, -1], [0, 0, -1]]], [0, 1, 0, [[0, 0, -1], [-1, 0, -1], [-1, 0, 0]]], [0, 0, 1, [[-1, 0, 0], [-1, -1, 0], [0, -1, 0]]]];
  q.forEach(([a, b, c, nb], z) => { if ((F[id(i + a, j + b, k + c)] < 0) === s) return; const o = nb.map(([p, t, w]) => vert.get(id(i + p, j + t, k + w))); if (o.some((h) => h == null)) return; e |= (s ? 1 : 2) << (z * 2); quads++; o.forEach((h) => { used[h] = 1; }); used[vert.get(id(i, j, k))] = 1; });
  v.e = e;
}
for (const v of V) {
  const g = grad(v.x, v.y, v.d, tri); let o = 0;
  for (const [s, w] of [[0.7, 0.3], [1.6, 0.3], [3.4, 0.25], [6.5, 0.15]]) o += w * clamp(tri(v.x + g[0] * s, v.y + (g[1] + 0.25) * s, v.d + g[2] * s) / s, 0, 1);
  v.ao = clamp(o * 1.12, 0, 1);
}
const keep = V.filter((_, i) => used[i]);
// packed: per vertex, varint delta of the cell index (columns up), then 3 bytes inside the cell, the edges, the occlusion
const out = []; let last = 0; keep.forEach((v) => { v.q = id(v.i, v.j, v.k); }); keep.sort((a, b) => a.q - b.q);
for (const v of keep) { let q = v.q - last; last = v.q; while (q > 127) { out.push((q & 127) | 128); q >>= 7; } out.push(q); }
for (const c of [0, 1, 2]) for (const v of keep) out.push(clamp(Math.round(v.u[c] * 63), 0, 63));
for (const v of keep) out.push(v.e); for (const v of keep) out.push(clamp(Math.round(v.ao * 63), 0, 63));
const f2 = (v) => +v.toFixed(2);
const body = Buffer.from(out).toString('base64');
writeFileSync(new URL('../karan-data.js', import.meta.url), `// Made by gen/karan.mjs (do not edit): the rock's surface, packed, and the niches cut into it for doors and windows.
export const GRID = { x0: ${X0}, d0: ${D0}, y0: ${Y0}, cell: ${CELL}, nx: ${NX}, nd: ${ND}, ny: ${NY}, n: ${keep.length} };
// [x, y (sill or threshold), d of the rock's face, width, height, depth, outward x, outward d, door?, seed]
export const NICHES = ${JSON.stringify(niches.map((n) => [f2(n.x), f2(n.y), f2(n.d), f2(n.w), f2(n.h), n.dp, f2(n.fx), f2(n.fd), n.kind === 'door' ? 1 : 0, n.s]))};
export const DATA = '${body}';
`);
console.log('verts', keep.length, 'quads', quads, 'KB', Math.round(body.length / 1024));
