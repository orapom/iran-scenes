// Author-time script: makes the city's four small data modules (dem.js, roads.js, blocks.js, complex-plan.js) in the
// site's local frame (plan.js: metres from the Kaaba's centre, +x bearing 56 degrees, +z bearing 146).
//   node make-data.mjs <N21E039.hgt> <buildings.json> <parts.json> <roads.json>
// The .hgt is SRTM 1 arc-second (public domain, surveyed in 2000: before the towers stood). The three .json files are Overpass answers with `out tags geom` for
// 21.392-21.453 N, 39.795-39.858 E: way["building"]; way["building:part"] round the clock tower; way["highway"]
// (OpenStreetMap contributors, ODbL 1.0). See places/masjid-al-haram/notes/city.md.
// OSM maps only part of the houses: the free lots along the mapped streets are filled here with invented ones
// (`lots`), their sizes by the street's class and the slope. Nothing else is invented.
import fs from 'node:fs';
import { BOUNDS, inside, edgeDist } from '../gates/bounds.js';
import { BUILDINGS } from '../gates/survey.js';

const [hgtF, bF, pF, rF] = process.argv.slice(2), here = new URL('.', import.meta.url).pathname;
const els = (f) => JSON.parse(fs.readFileSync(f)).elements;
const KA = [21.422516976, 39.826182246], MLA = 110750, MLO = 111320 * Math.cos(KA[0] * Math.PI / 180) * 1.0008, B = 56 * Math.PI / 180, C = 146 * Math.PI / 180;
const loc = (la, lo) => { const e = (lo - KA[1]) * MLO, n = (la - KA[0]) * MLA; return [e * Math.sin(B) + n * Math.cos(B), e * Math.sin(C) + n * Math.cos(C)]; };
const inv = (x, z) => [KA[0] + (x * Math.cos(B) + z * Math.cos(C)) / MLA, KA[1] + (x * Math.sin(B) + z * Math.sin(C)) / MLO];
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const rnd = ((s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(9107);
const area = (p) => p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2;
const mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
const ring = (e) => { const p = e.geometry.map((g) => loc(g.lat, g.lon)); if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 0.3) p.pop(); return p; };
function simplify(p, tol) {   // Douglas-Peucker on an open run
  if (p.length < 3) return p; let k = 0, m = 0; const a = p[0], b = p.at(-1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
  for (let i = 1; i < p.length - 1; i++) { const t = Math.max(0, Math.min(1, ((p[i][0] - a[0]) * (b[0] - a[0]) + (p[i][1] - a[1]) * (b[1] - a[1])) / (L * L))), d = Math.hypot(p[i][0] - a[0] - t * (b[0] - a[0]), p[i][1] - a[1] - t * (b[1] - a[1])); if (d > m) { m = d; k = i; } }
  return m > tol ? [...simplify(p.slice(0, k + 1), tol).slice(0, -1), ...simplify(p.slice(k), tol)] : [a, b];
}
const simpRing = (p, tol) => { const h = p.length >> 1, a = simplify(p.slice(0, h + 1), tol), b = simplify([...p.slice(h), p[0]], tol); return [...a.slice(0, -1), ...b.slice(0, -1)]; };

// ---- the heights -------------------------------------------------------------------------------------------------
const hgt = fs.readFileSync(hgtF), N = 3601;
const raw = (i, j) => { const v = hgt.readInt16BE((Math.min(N - 1, i) * N + Math.min(N - 1, j)) * 2); return v < -500 ? 300 : v; };
function srtm(x, z) { const [la, lo] = inv(x, z), y = (22 - la) * 3600, u = (lo - 39) * 3600, i = Math.floor(y), j = Math.floor(u), fy = y - i, fx = u - j;
  return (raw(i, j) * (1 - fx) + raw(i, j + 1) * fx) * (1 - fy) + (raw(i + 1, j) * (1 - fx) + raw(i + 1, j + 1) * fx) * fy; }
const DATUM = 300;   // the plazas' level on SRTM: the scene's y = 0 outside the mosque
const avg = (x, z, r) => { let s = 0, w = 0; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const k = (2 - Math.abs(a)) * (2 - Math.abs(b)); s += srtm(x + a * r, z + b * r) * k; w += k; } return s / w; };
const siteDist = (x, z) => { let d = inside(BOUNDS, x, z) ? 0 : edgeDist(BOUNDS, x, z); for (const b of BUILDINGS) d = Math.min(d, inside(b[3], x, z) ? 0 : edgeDist(b[3], x, z)); return d; };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const NEAR = { half: 3000, step: 40 }, FAR = { half: 13000, step: 200 };
const grid = ({ half, step }, r, mask) => { const n = half * 2 / step + 1, a = new Int16Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i * step - half, z = j * step - half; let h = avg(x, z, r) - DATUM; if (mask && Math.hypot(x, z) < 1500) h *= smooth(45, 230, siteDist(x, z)); a[j * n + i] = Math.round(h * 10); } return a; };
const near = grid(NEAR, 26, true), far = grid(FAR, 70, false);
const at = (x, z) => { const n = NEAR.half * 2 / NEAR.step + 1, u = Math.min(n - 1.001, Math.max(0, (x + NEAR.half) / NEAR.step)), v = Math.min(n - 1.001, Math.max(0, (z + NEAR.half) / NEAR.step)), i = u | 0, j = v | 0, f = u - i, g = v - j, q = (a, b) => near[b * n + a] / 10; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
const slope = (x, z) => Math.hypot(at(x + 25, z) - at(x - 25, z), at(x, z + 25) - at(x, z - 25)) / 50;
fs.writeFileSync(here + 'dem.js', `// The land round the mosque: heights in decimetres above the plazas, from SRTM 1 arc-second (public domain), made by
// make-data.mjs; levelled to 0 under the plazas and the buildings round them. Two square grids centred on the Kaaba.
export const NEAR = { half: ${NEAR.half}, step: ${NEAR.step}, d: '${b64(near)}' };
export const FAR = { half: ${FAR.half}, step: ${FAR.step}, d: '${b64(far)}' };\n`);

// ---- occupancy, 4 m cells -------------------------------------------------------------------------------------------
const OH = 3000, OS = 4, ON = OH * 2 / OS, occ = new Uint8Array(ON * ON);
const cell = (v) => Math.floor((v + OH) / OS);
function mark(p, val, grow = 0) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  for (let j = Math.max(0, cell(z0 - grow)); j <= Math.min(ON - 1, cell(z1 + grow)); j++) for (let i = Math.max(0, cell(x0 - grow)); i <= Math.min(ON - 1, cell(x1 + grow)); i++) { const x = (i + 0.5) * OS - OH, z = (j + 0.5) * OS - OH; if (inside(p, x, z) || (grow && edgeDist(p, x, z) < grow)) { if (!val) { if (occ[j * ON + i]) return false; } else occ[j * ON + i] = val; } } return true; }
mark(BOUNDS, 1, 14); for (const b of BUILDINGS) mark(b[3], 1, 8);

// ---- the clock-tower complex: every mapped part --------------------------------------------------------------------
const parts = els(pF).filter((e) => e.type === 'way').map((e) => ({ id: e.id, t: e.tags, p: ring(e) })).filter((e) => { const [x, z] = mid(e.p); return x < -175 && x > -450 && z > 160 && z < 460; });
const r1 = (p, tol = 0.25) => simpRing(p, tol).map(([x, z]) => [+x.toFixed(1), +z.toFixed(1)]);
const cp = Object.fromEntries(parts.map((e) => [e.id, [+(e.t.min_height || 0), +e.t.height, r1(e.p)]]));
fs.writeFileSync(here + 'complex-plan.js', `// The clock-tower complex as OpenStreetMap maps it (contributors, ODbL 1.0), made by make-data.mjs:
// way id: [bottom m, top m, outline in the local frame].
export const PARTS = ${JSON.stringify(cp)};\n`);

// ---- streets ------------------------------------------------------------------------------------------------------
const W = { motorway: 26, trunk: 24, primary: 20, secondary: 16, tertiary: 12, unclassified: 8, residential: 7, motorway_link: 9, trunk_link: 9, primary_link: 8 }, KIND = Object.keys(W);
const roads = els(rF).map((e) => ({ k: e.tags.highway, tunnel: e.tags.tunnel && e.tags.tunnel !== 'no', lanes: +e.tags.lanes || 0, p: simplify(e.geometry.map((g) => loc(g.lat, g.lon)), 3) }))
  .filter((r) => W[r.k] && !r.tunnel && r.p.some(([x, z]) => Math.abs(x) < OH && Math.abs(z) < OH));
const rq = []; for (const r of roads) { rq.push(r.p.length, KIND.indexOf(r.k)); for (const [x, z] of r.p) rq.push(Math.round(Math.max(-32000, Math.min(32000, x * 5))), Math.round(Math.max(-32000, Math.min(32000, z * 5)))); }
fs.writeFileSync(here + 'roads.js', `// The streets round the mosque (OpenStreetMap contributors, ODbL 1.0), made by make-data.mjs. Int16: point count, class
// (index into WIDTH), then x, z in fifths of a metre, for each street in turn. Tunnels are left out.
export const WIDTH = ${JSON.stringify(Object.values(W))};
export const ROADS = '${b64(Int16Array.from(rq))}';\n`);
for (const r of roads) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * W[r.k] / 2, nz = (b[0] - a[0]) / L * W[r.k] / 2; r.q = r.q || []; const q = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; r.q.push(q); }

// ---- the houses -----------------------------------------------------------------------------------------------------
// mapped ones: rectangles go to `lots` as boxes, the others keep their outline
const skip = new Set([...BUILDINGS.map((b) => b[0]), ...parts.map((e) => e.id), 103914569]), polys = [], boxes = [], P = [];
const obb = (p) => { let best = null; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length], a = Math.atan2(q[1] - p[i][1], q[0] - p[i][0]), c = Math.cos(a), s = Math.sin(a); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of p) { const u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) best = { A, a, w: u1 - u0, d: v1 - v0, x: (u0 + u1) / 2 * c - (v0 + v1) / 2 * s, z: (u0 + u1) / 2 * s + (v0 + v1) / 2 * c }; } return best; };
let mapped = 0;
for (const e of els(bF)) {
  const t = e.tags; if (skip.has(e.id) || t.building === 'bridge' || t.building === 'roof' || t.location === 'underground') continue; const p = ring(e); if (p.length < 3) continue;
  const [x, z] = mid(p), A = Math.abs(area(p)); if (inside(BOUNDS, x, z) || A < 40 || Math.max(Math.abs(x), Math.abs(z)) > 2900) continue;
  const D = siteDist(x, z); const E = edgeDist(BOUNDS, x, z); if (D < 2 || E < 14 || (E < 34 && A < 1200)) continue; mapped++;
  let h = +t.height || (+t['building:levels'] || 0) * 3.4; const known = h > 0;
  if (!h) h = 3.4 * (A > 1500 ? 6 + rnd() * 9 : A > 500 ? 5 + rnd() * 9 : 3 + rnd() * 4) * (slope(x, z) > 0.28 ? 0.7 : 1);
  mark(p, 1, 2); const o = obb(p);
  if (!known && A / o.A > 0.84) boxes.push([o.x, o.z, o.w, o.d, h, o.a, 1]); else polys.push({ id: e.id, h, p: simpRing(p, 0.8), known });
}
for (const r of roads) for (const q of r.q || []) mark(q, 1);
// free lots along the streets, two rows deep
const TALL = { motorway: 0, trunk: 9, primary: 9, secondary: 8, tertiary: 7, unclassified: 5, residential: 4 }; let lots = 0;
for (const row of [0, 1, 2]) for (const r of roads) {
  if (TALL[r.k] === undefined || r.k === 'motorway') continue;
  for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 14) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, ang = Math.atan2(tz, tx);
    for (const s of [-1, 1]) for (let u = 3; u < L - 9;) { const w = 12 + rnd() * 9 + (TALL[r.k] > 6 ? 6 : 0), d = 12 + rnd() * 7, off = W[r.k] / 2 + 2 + d / 2 + row * 21, cx = a[0] + tx * (u + w / 2) - tz * s * off, cz = a[1] + tz * (u + w / 2) + tx * s * off; u += w + (rnd() < 0.2 ? 6 : 1.5);
      const R = Math.hypot(cx, cz); if (Math.max(Math.abs(cx), Math.abs(cz)) > 2900 || rnd() < 0.06 + row * 0.08 + Math.max(0, (R - 1200) / 1900) || (row === 2 && R > 1500)) continue;
      if (R > 2700) continue; const g = slope(cx, cz); if (g > 0.42 || (g > 0.3 && rnd() < 0.5)) continue; if (siteDist(cx, cz) < 34) continue;
      const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p1, p2]) => [cx + tx * p1 * w / 2 - tz * p2 * d / 2, cz + tz * p1 * w / 2 + tx * p2 * d / 2]); if (!mark(q, 0)) continue; mark(q, 1);
      const lv = Math.max(2, TALL[r.k] * (0.55 + rnd() * rnd() * 1.5) * (row ? 0.75 : 1) * (g > 0.22 ? 0.65 : 1) * (R < 1000 ? 1.15 : 0.9)); boxes.push([cx, cz, w, d, lv * 3.3, ang, 0]); lots++; } } }
const bx = new Int16Array(boxes.length * 6); boxes.forEach((q, i) => { bx.set([Math.round(q[0] * 5), Math.round(q[1] * 5), Math.round(q[2] * 10), Math.round(q[3] * 10), Math.round(q[4] * 10), Math.round(q[5] * 10000 * (1)) ], i * 6); });
const pq = []; for (const e of polys) { if (e.p.length < 3) continue; pq.push(e.p.length, Math.round(e.h * 10), e.known ? 1 : 0); for (const [x, z] of e.p) pq.push(Math.round(x * 10), Math.round(z * 10)); }
fs.writeFileSync(here + 'blocks.js', `// The houses of the city round the mosque, made by make-data.mjs. BOXES (Int16, six a house: x, z in fifths of a metre; width, depth,
// height in tenths; angle in ten-thousandths of a radian): ${boxes.length - lots} mapped rectangles (OpenStreetMap contributors, ODbL 1.0) and ${lots} invented ones on the
// free lots along the mapped streets. SHAPES (Int16: point count, height in tenths, 1 if the height is mapped, then x, z in
// tenths): ${polys.length} mapped outlines. Heights are mapped where 1, otherwise guessed from the plan's size, the street and the slope.
export const BOXES = '${b64(bx)}';
export const SHAPES = '${b64(Int16Array.from(pq))}';\n`);
console.log({ mapped, polys: polys.length, boxes: boxes.length, lots, roads: roads.length, known: polys.filter((p) => p.known).length, parts: parts.length });
for (const f of ['dem', 'roads', 'blocks', 'complex-plan']) console.log(f, fs.statSync(here + f + '.js').size);
