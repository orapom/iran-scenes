// Bakes the gorge's rock (../field.js) into ../rock-data.js: surface nets per 16 m chunk, finer near the opening view and
// the caves, simplified, with the sky seen from each point, its hollows and what shelters it; and the places of the wild
// plants on it into the same file. Author time only (about two minutes):
//   MESHOPT=<folder with node_modules/meshoptimizer> node bake-rock.mjs [up]
// With `up` it bakes the valley upstream (up-field.js, x over 240) into ../rock-up-data.js instead, which the page fetches only when somebody goes there.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { column, density, BLOCKS } from '../field.js';
import { EYE, BOUNDS } from '../site.js';
import { inPoly, padY, onLine } from '../field.js';
import { SOUTH_PATH } from '../west-plan.js';
import { h01, vn3, smooth } from '../noise.js';
import { holeDist, HOLE_IN, HOLE_OUT } from '../hole-field.js';
import { UP, BRANCH_S, BRANCH_N, along } from '../up-field.js';
const dir = process.env.MESHOPT, req = createRequire(dir + '/x.js');
const { MeshoptSimplifier: S, MeshoptEncoder: E } = await import(pathToFileURL(req.resolve('meshoptimizer')).href);
await S.ready; await E.ready;
const isUp = process.argv.includes('up'), isHole = process.argv.includes('hole'), R = isHole ? { x0: 5, x1: 15, z0: -30, z1: -20 } : isUp ? UP : { x0: -128, x1: 240, z0: -112, z1: 112 }, CH = isHole ? 10 : 16, Q = isHole ? 1024 : 128, OFF = isHole ? [0, 40, -40] : isUp ? [232, -20, -168] : [-136, -20, -120];
const near = (cx, cz) => Math.hypot(Math.max(0, Math.abs(cx - EYE.x) - 8), Math.max(0, Math.abs(cz - EYE.z) - 8));
function cellOf(cx, cz) {
  if (isHole) return [0.027, 0.0042];
  if (isUp) { const d = Math.min(along(BRANCH_S, cx, cz).d, cx < 420 ? along(BRANCH_N, cx, cz).d : 99); return d < 12 && cx < 330 ? [0.4, 0.16] : d < 20 ? [0.5, 0.26] : d < 44 && cx < 340 ? [0.66, 0.42] : [0.8, 0.55]; }
  const d = near(cx, cz); if (d < 4) return [0.15, 0.04]; if (d < 13) return [0.18, 0.045];
  if (cx > 6 && cx < 26 && cz > -42 && cz < -22) return [0.18, 0.045];     // its edge against the sky in the opening view
  if (cx > 0 && cx < 28 && cz > -46 && cz < -18) return [0.23, 0.07];      // the big cave's west jamb
  if (cz < -66 && cx < 30 && cx > -64) return cz > -104 && cx > -56 ? [0.36, 0.13] : [0.5, 0.22];                 // the back of the big cave
  if (cx > -30 && cx < 80 && cz > -66 && cz < -4) return [0.3, 0.12];
  if (cx > 38 && cx < 70 && cz > 8 && cz < 36) return [0.25, 0.09];        // the twin cave
  if (cx > 14 && cx < 96 && cz > -8 && cz < 40) return [0.34, 0.15];
  if (cx > -70 && cx < -20 && cz > -44 && cz < 4) return [0.36, 0.16];
  if (cx > 82 && cz > -112 && cz < -8) return [0.4, 0.15];                // the slot
  if (cx > -40 && cx < 170 && cz > -50 && cz < 88 - Math.max(0, cx - 100) * 0.5) return [0.5, cz > 62 || cx > 120 ? 0.42 : 0.33];
  if (cx > -78 && cx < 6 && cz > 24 && Math.abs(onLine(SOUTH_PATH, cx, cz).d) < 19) return [0.36, 0.13];   // the cliff's foot beside the south path
  if (cx < -30 && cz > 56) return [0.7, 0.5];
  return [0.8, 0.75];
}
const chunks = []; let tot = [0, 0]; const T0 = performance.now(), plants = [];
const eps = (s) => s * 0.5;
for (let X = R.x0; X < R.x1; X += CH) for (let Z = R.z0; Z < R.z1; Z += CH) {
  const [s, err] = cellOf(X + 8, Z + 8), n = Math.round(CH / s) + 5, st = CH / Math.round(CH / s), x0 = X - 2 * st, z0 = Z - 2 * st;
  const cols = []; let any = false;
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const c = column(x0 + i * st, z0 + k * st); cols.push(c); if (c.rock > 0.02 || BLOCKS.some((b) => Math.hypot(x0 + i * st - b[0], z0 + k * st - b[1]) < b[3] + 1.2)) any = true; }
  if (!any) continue;
  // the height range to look at: the land and the caves under it
  let lo = 1e9, hi = -1e9; for (const c of cols) { lo = Math.min(lo, c.H); hi = Math.max(hi, c.H); }
  if (X > -64 && X < 48 && Z > -128 && Z < -16) lo = Math.min(lo, 43); if (X > 30 && X < 80 && Z > -8 && Z < 48) lo = Math.min(lo, 35);
  lo -= 5; hi += 5; if (isHole) { lo = 41.6; hi = 47.6; } const ny = Math.ceil((hi - lo) / st) + 1, N2 = n * n, D = new Float32Array(N2 * ny).fill(NaN);
  const at = (i, j, k) => { const q = k * n + i, t = j * N2 + q; let v = D[t]; if (v !== v) { v = density(cols[q], x0 + i * st, lo + j * st, z0 + k * st); D[t] = v; } return v; };
  // skip what is surely all rock or all air: a coarse look first
  const B = 4, hot = new Set();
  for (let j = 0; j < ny; j += B) for (let k = 0; k < n; k += B) for (let i = 0; i < n; i += B) { if (Math.abs(at(i, j, k)) < 3 + B * st * 1.6) for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) hot.add((((j / B) + b) * 4096 + (k / B) + c) * 4096 + (i / B) + a); }
  const isHot = (i, j, k) => hot.has((((j / B) | 0) * 4096 + ((k / B) | 0)) * 4096 + ((i / B) | 0));
  const id = new Int32Array(N2 * ny).fill(-1), P = [];
  for (let j = 0; j < ny - 1; j++) for (let k = 0; k < n - 1; k++) for (let i = 0; i < n - 1; i++) {
    if (!isHot(i, j, k)) continue;
    let sx = 0, sy = 0, sz = 0, m = 0; const v = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)];
    const e = (a, b) => { const p = v[a], q = v[b]; if ((p > 0) === (q > 0)) return; const t = p / (p - q), xa = a & 1, ya = (a >> 1) & 1, za = a >> 2; sx += xa + ((b & 1) - xa) * t; sy += ya + (((b >> 1) & 1) - ya) * t; sz += za + ((b >> 2) - za) * t; m++; };
    e(0, 1); e(2, 3); e(4, 5); e(6, 7); e(0, 2); e(1, 3); e(4, 6); e(5, 7); e(0, 4); e(1, 5); e(2, 6); e(3, 7);
    if (!m) continue; id[(j * N2) + k * n + i] = P.length / 3; P.push(x0 + (i + sx / m) * st, lo + (j + sy / m) * st, z0 + (k + sz / m) * st);
  }
  const I = [], g = (i, j, k) => id[j * N2 + k * n + i], quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let j = 1; j < ny - 1; j++) for (let k = 1; k < n - 1; k++) for (let i = 1; i < n - 1; i++) {
    if (g(i, j, k) < 0 && g(i - 1, j, k) < 0 && g(i, j - 1, k) < 0 && g(i, j, k - 1) < 0) continue;
    const p = at(i, j, k) > 0;
    if (i < n - 2 && p !== at(i + 1, j, k) > 0) quad(g(i, j - 1, k - 1), g(i, j, k - 1), g(i, j, k), g(i, j - 1, k), p);
    if (j < ny - 2 && p !== at(i, j + 1, k) > 0) quad(g(i - 1, j, k - 1), g(i - 1, j, k), g(i, j, k), g(i, j, k - 1), p);
    if (k < n - 2 && p !== at(i, j, k + 1) > 0) quad(g(i - 1, j - 1, k), g(i, j - 1, k), g(i, j, k), g(i - 1, j, k), p);
  }
  if (!I.length) continue;
  // drop crumbs that float free of the rock, and what is plain ground
  const par = Int32Array.from({ length: P.length / 3 }, (_, i) => i), find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); par[find(I[t + 1])] = a; par[find(I[t + 2])] = a; }
  const cnt = new Map(); for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); cnt.set(a, (cnt.get(a) || 0) + 1); }
  // small pieces: loose crumbs, unless they are a corner of a surface that goes on in the next chunk
  const edge = new Set(), M = 2.6 * st; for (let t = 0; t < I.length; t++) { const a = I[t] * 3, f = find(I[t]); if (P[a] < X + M || P[a] > X + CH - M || P[a + 2] < Z + M || P[a + 2] > Z + CH - M) edge.add(f); }
  const loose = new Set(); for (const [f, q] of cnt) if (!edge.has(f) && q < 1500) loose.add(f);   // a small piece at the rim may be the corner of a wall that goes on in the next chunk: judged below, over all of them
  const keep = []; for (let t = 0; t < I.length; t += 3) { if (loose.has(find(I[t]))) continue; if (isHole || (X > -10 && X < 20 && Z > -50 && Z < -10)) { const D3 = [0, 1, 2].map((e) => holeDist(P[I[t + e] * 3], P[I[t + e] * 3 + 1], P[I[t + e] * 3 + 2])); if (isHole ? Math.min(...D3) > HOLE_OUT : Math.min(...D3) < HOLE_IN - 0.35 || (D3[0] + D3[1] + D3[2]) / 3 < HOLE_IN) continue; } const bare = (v) => { const a = v * 3, i = Math.round((P[a] - x0) / st), k = Math.round((P[a + 2] - z0) / st); for (let e = -1; e <= 1; e++) for (let f = -1; f <= 1; f++) if (cols[Math.max(0, Math.min(n - 1, k + e)) * n + Math.max(0, Math.min(n - 1, i + f))].rock >= 0.02) return false; return !BLOCKS.some((b) => Math.hypot(P[a] - b[0], P[a + 2] - b[1]) < b[3] + 1.2); }; if (bare(I[t]) && bare(I[t + 1]) && bare(I[t + 2])) continue; keep.push(I[t], I[t + 1], I[t + 2]); }
  if (!keep.length) continue;
  const pos = new Float32Array(P), scale = S.getScale(pos, 3), at3 = new Float32Array(P.length);
  for (let t = 0; t < keep.length; t += 3) { const A = keep[t] * 3, B1 = keep[t + 1] * 3, C1 = keep[t + 2] * 3, a = P[B1] - P[A], d = P[B1 + 1] - P[A + 1], e = P[B1 + 2] - P[A + 2], f = P[C1] - P[A], g1 = P[C1 + 1] - P[A + 1], h = P[C1 + 2] - P[A + 2], m = [d * h - e * g1, e * f - a * h, a * g1 - d * f]; for (const q of [A, B1, C1]) for (let k = 0; k < 3; k++) at3[q + k] += m[k]; }
  for (let a = 0; a < at3.length; a += 3) { const l = Math.hypot(at3[a], at3[a + 1], at3[a + 2]) || 1; at3[a] /= l; at3[a + 1] /= l; at3[a + 2] /= l; }
  const nw = err / scale * 0.55, [si] = S.simplifyWithAttributes(new Uint32Array(keep), pos, 3, at3, 3, [nw, nw, nw], null, 3, err / scale, X >= 80 || st < 0.27 ? ['LockBorder'] : []);
  chunks.push({ X, Z, st, pos, idx: si });
  tot[0] += si.length / 3;
}
console.log('meshed', chunks.length, 'chunks', tot[0], 'triangles', ((performance.now() - T0) / 1000).toFixed(0), 's');

// pieces that hang free of everything else, over all the chunks together: gone
{
  const par = [], find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, cellAt = new Map(), own = [], size = [];
  chunks.forEach((c, q) => { own[q] = new Int32Array(c.pos.length / 3).fill(-1); for (const v of c.idx) if (own[q][v] < 0) { own[q][v] = par.length; par.push(par.length); } for (let t = 0; t < c.idx.length; t += 3) { const a = find(own[q][c.idx[t]]); par[find(own[q][c.idx[t + 1]])] = a; par[find(own[q][c.idx[t + 2]])] = a; } });
  chunks.forEach((c, q) => { for (let v = 0; v < own[q].length; v++) { if (own[q][v] < 0) continue; const x = c.pos[v * 3], z = c.pos[v * 3 + 2]; if (x > c.X + 1.2 && x < c.X + CH - 1.2 && z > c.Z + 1.2 && z < c.Z + CH - 1.2) continue; const i = Math.round(x), j = Math.round(c.pos[v * 3 + 1]), k = Math.round(z); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const o = cellAt.get(`${i + a},${j + b},${k + d}`); if (o !== undefined) par[find(o)] = find(own[q][v]); } cellAt.set(`${i},${j},${k}`, own[q][v]); } });
  chunks.forEach((c, q) => { for (let t = 0; t < c.idx.length; t += 3) { const f = find(own[q][c.idx[t]]); size[f] = (size[f] || 0) + 1; } });
  chunks.forEach((c, q) => { c.idx = Uint32Array.from({ length: c.idx.length / 3 }, (_, t) => t).filter((t) => size[find(own[q][c.idx[t * 3]])] > 900).reduce((L, t) => { L.push(c.idx[t * 3], c.idx[t * 3 + 1], c.idx[t * 3 + 2]); return L; }, []); c.idx = Uint32Array.from(c.idx); });
  console.log('pieces', size.filter(Boolean).sort((a, b) => b - a).slice(0, 12).join(' '));
}
// ---- light and shelter at each vertex
const DIRS = []; for (let i = 0; i < 22; i++) { const y = (i + 0.5) / 22, r = Math.sqrt(1 - y * y), a = i * 2.39996; DIRS.push([r * Math.cos(a), y, r * Math.sin(a)]); }
const c0 = column(0, 0), dAt = (x, y, z) => { column(x, z, c0); return density(c0, x, y, z); };
// a cheap reading for rays: the land without its relief, on a memoised metre grid
const hm = new Map(), hAt = (x, z) => { const i = Math.round(x), j = Math.round(z), k = i * 9999 + j; let v = hm.get(k); if (!v) { v = column(i, j); v = { ...v, rock: 0 }; hm.set(k, v); } return v; };
const ray = (x, y, z) => density(hAt(x, z), x, y, z);
const STEPS = [1.1, 2, 3.4, 5.5, 8.5, 13, 20, 32];
const pack = [], table = []; let vTotal = 0;
const reg = {}; for (const c of chunks) { const k = c.st.toFixed(2); reg[k] = (reg[k] || 0) + c.idx.length / 3; } console.log('triangles by cell', JSON.stringify(reg));
for (const c of chunks) {
  if (!c.idx.length) continue;
  const G = isHole ? 1 : c.st > 0.3 ? 4 : c.st > 0.2 ? 2 : 1, put = (v) => Math.round(v * Q / G) * G - 32768, q8 = (v) => isHole ? Math.min(255, Math.round(v * 255)) : Math.min(255, Math.round(v * 255 / 8) * 8), n8 = (v) => isHole ? Math.round(v * 127) : Math.max(-120, Math.min(120, Math.round(v * 127 / 8) * 8));   // coarser numbers where the mesh is coarse: a smaller file
  const map = new Map(), V = [], idx = new Uint32Array(c.idx.length);
  for (let i = 0; i < c.idx.length; i++) { const a = c.idx[i]; let b = map.get(a); if (b === undefined) { b = V.length; V.push(a); map.set(a, b); } idx[i] = b; }
  const vb = new Uint8Array(V.length * 12), dv = new DataView(vb.buffer);
  const FN = new Float32Array(c.pos.length); for (let t = 0; t < c.idx.length; t += 3) { const [A, B2, C2] = [c.idx[t] * 3, c.idx[t + 1] * 3, c.idx[t + 2] * 3], p = c.pos, u = [p[B2] - p[A], p[B2 + 1] - p[A + 1], p[B2 + 2] - p[A + 2]], v = [p[C2] - p[A], p[C2 + 1] - p[A + 1], p[C2 + 2] - p[A + 2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [A, B2, C2]) for (let k = 0; k < 3; k++) FN[q + k] += m[k]; }
  V.forEach((a, i) => {
    const x = c.pos[a * 3], y = c.pos[a * 3 + 1], z = c.pos[a * 3 + 2];
    let nx = FN[a * 3], ny = FN[a * 3 + 1], nz = FN[a * 3 + 2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let sky = 0, w = 0, up = 0; const px = x + nx * 1.15, py = y + ny * 1.15 + 0.2, pz = z + nz * 1.15;
    for (const [dx, dy, dz] of DIRS) { const cw = Math.max(0, dx * nx + dy * ny + dz * nz) + 0.12; w += cw; let o = 1; for (const s of STEPS) { const d = ray(px + dx * s, py + dy * s, pz + dz * s); if (d > 0.45) { o = 0; break; } if (d > -0.15 * s) o = Math.min(o, Math.max(0.45, 0.3 - d / (0.15 * s))); } sky += o * cw; }
    for (const s of [1.2, 2.2, 3.5, 5.5, 8, 11]) if (ray(px, py + s, pz) > 0.5) { up = Math.max(up, 1 - s / 14); break; }
    let cav = 0; for (const s of [0.25, 0.6, 1.2]) cav += Math.max(0, dAt(x + nx * s, y + ny * s, z + nz * s) + s) / s; cav = Math.min(1, cav / 2.4);
    c0.rock = 0;
    dv.setInt16(i * 12, put(x - OFF[0]), true); dv.setInt16(i * 12 + 2, put(y - OFF[1]), true); dv.setInt16(i * 12 + 4, put(z - OFF[2]), true);
    vb[i * 12 + 6] = q8(Math.min(1, sky / w)); vb[i * 12 + 7] = q8(1 - cav); dv.setInt8(i * 12 + 8, n8(nx)); dv.setInt8(i * 12 + 9, n8(ny)); dv.setInt8(i * 12 + 10, n8(nz)); vb[i * 12 + 11] = q8(up);
  });
  if (!isHole)   // wild plants: on ledges and in hollows that face up and see the sky
  for (let t = 0; t < idx.length; t += 3) {
    const A = idx[t] * 12, p = [0, 1, 2].map((k) => { const o = V[idx[t + k]] * 3; return [c.pos[o], c.pos[o + 1], c.pos[o + 2]]; }), m = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);
    if (m[0] < c.X || m[0] >= c.X + CH || m[2] < c.Z || m[2] >= c.Z + CH) continue;
    const u = p[1].map((v, k) => v - p[0][k]), v = p[2].map((q, k) => q - p[0][k]), nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], ar = Math.hypot(...nn) / 2, ny = nn[1] / (2 * ar + 1e-9);
    const sky = vb[A + 6] / 255, cav = 1 - vb[A + 7] / 255; if (ny < 0.55 || sky < 0.28 || vb[A + 11] > 90 || padY(m[0], m[2]) !== undefined) continue;
    const d = Math.hypot(m[0] - EYE.x, m[2] - EYE.z), patch = smooth(-0.15, 0.45, vn3(m[0] * 0.16, m[1] * 0.16, m[2] * 0.16)), dens = isUp ? 0.07 * (0.05 + patch * patch) * (0.4 + 1.2 * cav) : (d < 26 ? 1.7 : d < 60 ? 0.62 : 0.16) * (0.03 + patch * patch) * (0.35 + 1.3 * cav);
    let k = ar * dens; const r0 = h01(Math.round(m[0] * 97), Math.round(m[1] * 89), Math.round(m[2] * 83)); let num = Math.floor(k) + (r0 < k - Math.floor(k) ? 1 : 0);
    for (let q = 0; q < num; q++) { let a = h01(plants.length, 1, 5), b = h01(plants.length, 2, 5); if (a + b > 1) { a = 1 - a; b = 1 - b; } const P3 = [0, 1, 2].map((e) => p[0][e] + u[e] * a + v[e] * b), kk = h01(plants.length, 3, 5); plants.push([...P3, kk < 0.34 ? 0 : kk < 0.88 ? 1 : 2, h01(plants.length, 4, 5)]); }
  }
  // cache order, then compress
  const [remap, un] = E.reorderMesh(idx, true, true), vb2 = new Uint8Array(un * 12); for (let i = 0; i < V.length; i++) if (remap[i] !== 0xffffffff) vb2.set(vb.subarray(i * 12, i * 12 + 12), remap[i] * 12);
  const ev = E.encodeVertexBuffer(vb2, un, 12), ei = E.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4);
  table.push([c.X, c.Z, un, idx.length, ev.length, ei.length]); pack.push(ev, ei); vTotal += un;
}
const pb = new Uint8Array(plants.length * 8), pv = new DataView(pb.buffer); plants.forEach((p, i) => { for (let k = 0; k < 3; k++) pv.setInt16(i * 8 + k * 2, Math.round((p[k] - OFF[k]) * Q) - 32768, true); pb[i * 8 + 6] = p[3]; pb[i * 8 + 7] = Math.round(p[4] * 255); });
const bytes = Buffer.concat(pack.map((p) => Buffer.from(p)));
writeFileSync(new URL(isHole ? '../hole-data.js' : isUp ? '../rock-up-data.js' : '../rock-data.js', import.meta.url), `// The gorge's rock, made by bake/bake-rock.mjs${isHole ? ' hole' : isUp ? ' up' : ''} from field.js: chunks [x, z, vertices, indices, bytes of each stream],\n// then the meshopt streams; and the wild plants' places. Do not edit.\nexport const Q = ${Q}, OFF = ${JSON.stringify(OFF)}, CHUNK = ${CH};\nexport const TABLE = ${JSON.stringify(table)};\nexport const DATA = "${bytes.toString('base64')}";\nexport const PLANTS = "${Buffer.from(pb).toString('base64')}";\n`);
console.log('vertices', vTotal, 'triangles', tot[0], 'KB', (bytes.length / 1024).toFixed(0), 'plants', plants.length, ((performance.now() - T0) / 1000).toFixed(0), 's');
