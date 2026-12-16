// Rivers for the 3D map, traced from the heights (ETOPO 2022, as shipped in site/terrain/*.bin) by flow accumulation,
// so they lie in the valley floors of the grid the page draws; Natural Earth's rivers (public domain) are kept only where
// the traced ones miss them (flat plains and deltas, where heights alone cannot tell where water runs).
//   node tools/make-rivers.mjs        (after make-terrain and make-cover)  →  site/terrain/rivers.json
// Method: priority-flood from the sea, the lakes and the salt flats (the outlets; inland basins end in their own lakes and
// playas, as they do), each cell draining to the cell it was flooded from; the area drained is summed down the network
// (the projection is equal-area, so every cell counts its true area); cells draining more than a threshold become river.
// Each piece of river keeps the area it drains (the page draws it wider downstream) and whether it runs dry most of the
// year (in arid ground: low NDVI round it, from the cover).
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { inv, fwd } from '../src/map/albers.js';
import { AREAS, areaIn } from '../src/map/areas.js';

const OUT = new URL('../site/terrain/', import.meta.url).pathname;
const V = JSON.parse(readFileSync(OUT + 'vectors.json', 'utf8')), CV = JSON.parse(readFileSync(OUT + 'cover.json', 'utf8'));
const CL = Object.fromEntries(CV.classes.map((c, i) => [c, i]));
const say = (s) => { console.log(s); log.push(s); }, log = [];

function loadBin(name) {
  const g = V.grids[name], b = inflateRawSync(readFileSync(OUT + name + '.bin')), n = g.nx * g.ny, v = new Int32Array(n), h = new Float64Array(n);
  let o = 0;
  for (let k = 0; k < n; k++) {
    const i = k % g.nx, j = (k - i) / g.nx, a = i ? v[k - 1] : j ? v[k - g.nx] : 0, bb = j ? v[k - g.nx] : a, c = i && j ? v[k - g.nx - 1] : bb;
    const p = c >= Math.max(a, bb) ? Math.min(a, bb) : c <= Math.min(a, bb) ? Math.max(a, bb) : a + bb - c;
    let z = b[o++]; if (z === 255) { z = b[o] | (b[o + 1] << 8) | (b[o + 2] << 16); o += 3; }
    v[k] = p + (z & 1 ? -(z + 1) / 2 : z / 2); h[k] = v[k] === -30000 ? NaN : v[k] * g.q;
  }
  return { ...g, h };
}
function loadCover(name) {
  const g = CV.grids[name], n = g.nx * g.ny, b = inflateRawSync(readFileSync(OUT + `cover-${name}.bin`)), P = [0, 1, 2, 3].map(() => new Uint8Array(n));
  P.forEach((Q, p) => { for (let k = 0; k < n; k++) { const i = k % g.nx, j = (k - i) / g.nx, a = i ? Q[k - 1] : j ? Q[k - g.nx] : 0, bb = j ? Q[k - g.nx] : a, c = i && j ? Q[k - g.nx - 1] : bb; const pr = c >= Math.max(a, bb) ? Math.min(a, bb) : c <= Math.min(a, bb) ? Math.max(a, bb) : a + bb - c; Q[k] = (pr + b[p * n + k]) & 255; } });
  return { ...g, cls: P[0], veg: P[1], wet: P[3] };
}
const unpack = (d) => { const o = []; let x = 0, y = 0; for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; o.push([x, y]); } return o; };
function pack(pts) { const o = []; let px = 0, py = 0; for (const [x, y] of pts) { const X = Math.round(x * 10), Y = Math.round(y * 10); if (o.length && X === px && Y === py) continue; o.push(X - px, Y - py); px = X; py = Y; } return o; }
function fill(G, out, rings) {
  let y0 = Infinity, y1 = -Infinity; for (const r of rings) for (const p of r) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const xs = [];
  for (let j = Math.max(0, Math.ceil((y0 - G.y0) / G.step)); j <= Math.min(G.ny - 1, Math.floor((y1 - G.y0) / G.step)); j++) {
    const y = G.y0 + j * G.step; xs.length = 0;
    for (const r of rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) { const [xa, ya] = r[a], [xb, yb] = r[b]; if ((ya > y) !== (yb > y)) xs.push(xa + ((y - ya) * (xb - xa)) / (yb - ya)); }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - G.x0) / G.step)); i <= Math.min(G.nx - 1, Math.floor((xs[k + 1] - G.x0) / G.step)); i++) out[j * G.nx + i] ^= 1;
  }
}
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return pts.filter((_, i) => keep[i]);
}

// a binary heap of cells by height
class Heap {
  constructor(n) { this.k = new Float64Array(n); this.v = new Int32Array(n); this.n = 0; }
  push(key, val) { let i = this.n++; while (i) { const p = (i - 1) >> 1; if (this.k[p] <= key) break; this.k[i] = this.k[p]; this.v[i] = this.v[p]; i = p; } this.k[i] = key; this.v[i] = val; }
  pop() { const top = this.v[0], key = this.k[--this.n], val = this.v[this.n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= this.n) break; if (c + 1 < this.n && this.k[c + 1] < this.k[c]) c++; if (this.k[c] >= key) break; this.k[i] = this.k[c]; this.v[i] = this.v[c]; i = c; } this.k[i] = key; this.v[i] = val; return top; }
}

function trace(name, minKm2, skip) {
  const G = loadBin(name), C = loadCover(name), { nx, ny, h } = G, n = nx * ny, step = G.step;
  const coverAt = (x, y) => { const i = Math.round((x - C.x0) / C.step), j = Math.round((y - C.y0) / C.step); return i < 0 || j < 0 || i >= C.nx || j >= C.ny ? -1 : j * C.nx + i; };
  // outlets: the sea, inland water, salt flats and lake beds; the grid's edge and its no-data border
  const sea = new Uint8Array(n); fill(G, sea, V.ocean.map(unpack).filter(() => true));
  const outlet = new Uint8Array(n);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; if (Number.isNaN(h[k])) continue;
    if (sea[k]) { outlet[k] = 1; continue; }
    const c = coverAt(G.x0 + i * step, G.y0 + j * step);
    if (c >= 0) { const cl = C.cls[c]; if (cl === CL.lake || cl === CL.playa || cl === CL.kavir || C.wet[c] > 125) outlet[k] = 1; }
  }
  const filled = Float64Array.from(h), rec = new Int32Array(n).fill(-2), order = new Int32Array(n); let no = 0;
  const heap = new Heap(n), D = [-1, 1, -nx, nx, -nx - 1, -nx + 1, nx - 1, nx + 1];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; if (Number.isNaN(h[k])) continue;
    let edge = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
    if (!edge) for (const d of D) if (Number.isNaN(h[k + d])) { edge = true; break; }
    if (edge || outlet[k]) { rec[k] = -1; heap.push(outlet[k] ? -1e5 + filled[k] * 1e-3 : filled[k], k); }
  }
  while (heap.n) {
    const c = heap.pop(); order[no++] = c;
    const i = c % nx; const fc = filled[c];
    for (let q = 0; q < 8; q++) {
      const d = D[q], m = c + d; if (m < 0 || m >= n) continue; const mi = m % nx; if (Math.abs(mi - i) > 1) continue;
      if (rec[m] !== -2 || Number.isNaN(h[m])) continue;
      rec[m] = c; if (filled[m] <= fc) filled[m] = fc + 1e-4;
      heap.push(outlet[m] ? -1e5 + filled[m] * 1e-3 : filled[m], m);
    }
  }
  // the area drained (km²)
  const acc = new Float32Array(n);
  for (let t = no - 1; t >= 0; t--) { const c = order[t]; acc[c] += step * step; if (rec[c] >= 0) acc[rec[c]] += acc[c]; }
  // river cells, traced from the sources down to the next junction or outlet
  const T = minKm2, used = new Uint8Array(n), lines = [];
  for (let t = no - 1; t >= 0; t--) {
    const s = order[t]; if (acc[s] < T || used[s] || outlet[s]) continue;
    const run = []; let c = s;
    for (;;) { run.push(c); if (used[c] || outlet[c] || rec[c] < 0) break; used[c] = 1; c = rec[c]; }
    if (run.length > 1) lines.push(run);
  }
  // pieces with their drained area and dryness; simplified
  const out = []; let km = 0;
  for (const run of lines) {
    let a = 0;
    while (a < run.length - 1) {
      let b = a + 1; const a0 = acc[run[a]];
      while (b < run.length - 1 && acc[run[b]] < a0 * 1.6 && b - a < 60) b++;
      const cells = run.slice(a, b + 1), pts = cells.map((c) => [G.x0 + (c % nx) * step, G.y0 + Math.floor(c / nx) * step]);
      if (skip && skip(pts[0][0], pts[0][1])) { a = b; continue; }
      let vs = 0, vm = 0; for (const [x, y] of pts) { const q = coverAt(x, y); if (q >= 0) { vs += C.veg[q] / 250; vm++; } }
      const dry = vm && vs / vm < 0.14 ? 1 : 0;
      const sp = simplify(pts, step * 0.35);
      out.push({ a: Math.round(acc[run[b]]), d: dry, p: pack(sp) });
      for (let q = 1; q < pts.length; q++) km += Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]);
      a = b;
    }
  }
  say(`${name}: ${lines.length} rivers draining over ${T} km², ${out.length} pieces, ${Math.round(km)} km`);
  return { out, G, acc };
}

const t0 = Date.now();
const I = trace('iran', +(process.env.RIV_I || 150));
const HI = I.G;
const fineAt = (x, y) => { const i = Math.round((x - HI.x0) / HI.step), j = Math.round((y - HI.y0) / HI.step); return i >= 0 && j >= 0 && i < HI.nx && j < HI.ny && !Number.isNaN(HI.h[j * HI.nx + i]); };
const R = trace('region', +(process.env.RIV_R || 1500), fineAt);
// Natural Earth's rivers where nothing traced runs near them (within 4 km of a traced river draining over 2,000 km²)
const big = [];
for (const S of [I, R]) { const { G, acc } = S; for (let k = 0; k < acc.length; k++) if (acc[k] > 2000) big.push([G.x0 + (k % G.nx) * G.step, G.y0 + Math.floor(k / G.nx) * G.step]); }
const B = 4, cell = new Map(); for (const [x, y] of big) { const key = `${Math.floor(x / B)},${Math.floor(y / B)}`; cell.set(key, 1); }
const near = (x, y) => { const i = Math.floor(x / B), j = Math.floor(y / B); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (cell.has(`${i + a},${j + b}`)) return true; return false; };
const ne = []; let kept = 0, all = 0;
for (const r of V.rivers) {
  const pts = unpack(r.p); let run = [];
  const flush = () => { if (run.length > 1) { ne.push({ a: Math.round(2e5 / (1 + r.r)), d: 0, ne: 1, p: pack(run) }); kept += run.length; } run = []; };
  for (const p of pts) { all++; if (near(p[0], p[1])) flush(); else run.push(p); }
  flush();
}
say(`Natural Earth rivers kept where no traced river runs: ${kept} of ${all} points`);
// the Helmand: it carries water most years down to the Hamun (the low green round it is the irrigated Sistan, not a dry
// bed), so its traced course is drawn as a flowing river; the delta is too flat to trace, so its last reach, from where
// the trace ends at the basin floor through Zaranj to Hamun-e Puzak, is drawn by hand
const HEL = areaIn(AREAS.Helmand, fwd);
let hel = 0;
for (const r of [...I.out, ...R.out]) if (r.a > 100000 && r.d && unpack(r.p).every(([x, y]) => HEL.dist(x, y) < 45)) { r.d = 0; hel++; }
ne.push({ a: 170000, d: 0, p: pack([[62.04, 30.79], [61.97, 30.9], [61.89, 31.0], [61.8, 31.1], [61.7, 31.22], [61.6, 31.32], [61.52, 31.4]].map(([lo, la]) => fwd(lo, la))) });
say(`Helmand: ${hel} traced pieces drawn as flowing; its delta to Hamun-e Puzak drawn by hand`);
const rivers = [...I.out, ...R.out, ...ne];
const js = JSON.stringify(rivers);
writeFileSync(OUT + 'rivers.json', js);
say(`rivers.json: ${(js.length / 1024).toFixed(0)} KB, ${rivers.length} pieces; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
writeFileSync(OUT + 'rivers-checks.txt', log.join('\n') + '\n');
