// One dug area as a height field: the traced walls of its plans cut down to stumps (today) or standing (complete), the
// floors, the trench edges, stairs and plinths. What it gives per cell: `mix` how far the field replaces the land, `y` the
// height, `coat` how much of the surface is mud plaster, `kind` the floor (0 soil .. 1 cracked salty mud), `ao` the light
// that reaches it. ground.js puts it on the land; everything is seen as one surface.
import { height as land } from '../land/height.js';
import { graveSpots, digGraves } from './grave-pits.js';
import { noise2 } from '../../../noise.js';
const nA = noise2(77, 256), nB = noise2(52, 256), ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
function blur(a, W, H, r) {   // box blur, both ways
  if (r < 1) return a; const t = new Float32Array(a.length), k = 1 / (2 * r + 1);
  for (let j = 0; j < H; j++) { const o = j * W; let s = 0; for (let i = -r; i <= r; i++) s += a[o + Math.max(0, i)]; for (let i = 0; i < W; i++) { t[o + i] = s * k; s += a[o + Math.min(W - 1, i + r + 1)] - a[o + Math.max(0, i - r)]; } }
  const c = new Float32Array(W); for (let i = -r; i <= r; i++) { const o = Math.max(0, i) * W; for (let x = 0; x < W; x++) c[x] += t[o + x]; }
  for (let j = 0; j < H; j++) { const o = j * W, p = Math.min(H - 1, j + r + 1) * W, q = Math.max(0, j - r) * W; for (let x = 0; x < W; x++) { a[o + x] = c[x] * k; c[x] += t[p + x] - t[q + x]; } }
  return a;
}
// distance to the edge of the walls in metres, inside > 0, from a mask with soft edges (exact transform, both ways)
function pass(f, o, s, L, v, z, t) { v[0] = 0; z[0] = -1e20; z[1] = 1e20; t[0] = f[o]; for (let q = 1, k = 0, a = 0; q < L; q++) { t[q] = f[o + q * s]; const q2 = q * q; do { const r = v[k]; a = (t[q] - t[r] + q2 - r * r) / (q - r) / 2; } while (a <= z[k] && --k > -1); k++; v[k] = q; z[k] = a; z[k + 1] = 1e20; } for (let q = 0, k = 0; q < L; q++) { while (z[k + 1] < q) k++; const r = v[k], e = q - r; f[o + q * s] = t[r] + e * e; } }
export function sdf(m, W, H, c) {
  const n = W * H, A = new Float32Array(n), B = new Float32Array(n), L = Math.max(W, H), v = new Uint32Array(L), z = new Float64Array(L + 1), t = new Float32Array(L), F = 1e9;
  for (let i = 0; i < n; i++) { const a = m[i]; if (a >= 0.996) { A[i] = 0; B[i] = F; } else if (a <= 0.004) { A[i] = F; B[i] = 0; } else { const e = 0.5 - a; A[i] = e > 0 ? e * e : 0; B[i] = e < 0 ? e * e : 0; } }
  for (const G of [A, B]) { for (let x = 0; x < W; x++) pass(G, x, W, H, v, z, t); for (let y = 0; y < H; y++) pass(G, y * W, 1, W, v, z, t); }
  for (let i = 0; i < n; i++) A[i] = (Math.sqrt(Math.min(B[i], 1e6)) - Math.sqrt(Math.min(A[i], 1e6))) * c; return blur(blur(A, W, H, 1), W, H, 1);
}
// the stump across: soil against its foot, a nearly upright side, a rounded edge, a flat top. d: metres inside the edge
export function shape(d, lo, hi, res = 0) {
  const b = Math.max(0.065, res * 0.55); if (d < -0.6) return lo; const foot = lo + (d < -b ? 0.05 * Math.exp((d + b) / 0.1) : 0.05); if (hi <= foot) return Math.max(lo, hi - 0.02); if (d < -b) return foot;
  const t = Math.min(1, (d + b) / (2 * b)), side = d < b ? t * t * (3 - 2 * t) * 0.3 + t * 0.7 : 1, r = Math.min(0.07, (hi - foot) * 0.35), e = Math.min(1, Math.max(0, (d + b) / 0.3)); return foot + (hi - foot - r * (1 - e) * (1 - e)) * side;
}
// tops of old walls lie level and step from one stretch to the next: a height for each patch some 3-4 m wide
function stepped(x0, z0, c, W, H, D, mix) {
  const o = new Float32Array(W * H), S = 3.6; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { if (D[j * W + i] < -0.8 || mix[j * W + i] < 0.004) continue; const x = (x0 + i * c) / S, z = (z0 + j * c) / S, u = Math.floor(x), v = Math.floor(z); let b = 9, h = 0; for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const r = hash(u + l, v + k), t = hash(v + k + 7.7, u + l), e = (u + l + r - x) ** 2 + (v + k + t - z) ** 2; if (e < b) { b = e; h = hash(r * 91, t * 37); } } o[j * W + i] = (h - 0.45) * 0.36; }
  return blur(o, W, H, 1);
}
// every cell within m of a ring, with its signed distance to it (inside > 0)
function over(ring, m, { x0, z0, c, W, H }, fn) {
  const X = ring.map((p) => p[0]), Z = ring.map((p) => p[1]), N = ring.length, i0 = Math.max(0, Math.floor((Math.min(...X) - m - x0) / c)), i1 = Math.min(W - 1, Math.ceil((Math.max(...X) + m - x0) / c)), j0 = Math.max(0, Math.floor((Math.min(...Z) - m - z0) / c)), j1 = Math.min(H - 1, Math.ceil((Math.max(...Z) + m - z0) / c));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = x0 + i * c, z = z0 + j * c; let e = 1e9, s = -1;
    for (let a = 0, b = N - 1; a < N; b = a++) { const dx = X[b] - X[a], dz = Z[b] - Z[a], px = x - X[a], pz = z - Z[a], t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz || 1))); e = Math.min(e, (px - dx * t) ** 2 + (pz - dz * t) ** 2); if (Z[a] > z !== Z[b] > z && px < dx * pz / dz) s = -s; }
    e = Math.sqrt(e) * s; if (e > -m) fn(j * W + i, e, x, z);
  }
}
// `near`: { clear: rings, walls: [ring, top], floors: [ring, height, kind] }, heights from the plan's datum; null: the table's
function* patch(N, L, F) {
  const { D, TP, FL, kind } = F, own = new Float32Array(D.length).fill(-9), wob = (x, z) => (nA(x * 0.55, z * 0.55) - 0.5) * 0.1;
  for (const r of N.clear) over(r, 0.3, F, (q, e) => { D[q] = Math.min(D[q], -e); }); yield;
  for (const [r, y] of N.walls) { over(r, 0.7, F, (q, e, x, z) => { e += wob(x, z); if (e > own[q]) { own[q] = e; if (e > -0.3 && e > D[q] - 0.5) TP[q] = y === null ? levelAt(L, L.top, x, z) : L.y0 + y; } D[q] = Math.max(D[q], e); }); yield; }
  for (const [r, y, k] of N.floors) { over(r, 0.7, F, (q, e, x, z) => { e += wob(x, z); D[q] = Math.min(D[q], -e); if (e > -0.25) { if (y !== null) FL[q] = L.y0 + y + (nB(x * 0.8, z * 0.8) - 0.5) * 0.05; if (k !== undefined) kind[q] = k; } }); yield; }
  own.fill(-9); for (const [r, y] of N.benches) { over(r, 0.7, F, (q, e, x, z) => { e += wob(x, z); if (e > D[q] - 0.02 && e > -0.3) TP[q] = L.y0 + y; D[q] = Math.max(D[q], e); }); yield; }
}
// heights given in a table over x and z (`levels`: relative to `y0`)
export function levelAt(L, T, x, z) { let i = 0, j = 0; while (i < L.x.length - 2 && x > L.x[i + 1]) i++; while (j < L.z.length - 2 && z > L.z[j + 1]) j++; const a = Math.min(1, Math.max(0, (x - L.x[i]) / (L.x[i + 1] - L.x[i]))), b = Math.min(1, Math.max(0, (z - L.z[j]) / (L.z[j + 1] - L.z[j]))); return L.y0 + (T[j][i] * (1 - a) + T[j][i + 1] * a) * (1 - b) + (T[j + 1][i] * (1 - a) + T[j + 1][i + 1] * a) * b; }
const mid = (r) => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
export const roomsOf = (P) => P.walls.flatMap((w) => w.slice(1)).map((ring) => ({ ring, at: mid(ring) }));

const blank = (w, h) => { if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function* makeField(area, era) {
  const whole = era === 'complete', c = area.cell, B = area.plans.map((p) => p.box);
  const x0 = Math.min(...B.map((b) => b[0])), z0 = Math.min(...B.map((b) => b[1])), x1 = Math.max(...B.map((b) => b[2])), z1 = Math.max(...B.map((b) => b[3]));
  const W = Math.ceil((x1 - x0) / c) + 1, H = Math.ceil((z1 - z0) / c) + 1, n = W * H;
  const cv = blank(W, H), g = cv.getContext('2d', { willReadFrequently: true });
  const path = (rings) => { g.beginPath(); for (const r of rings) { r.forEach(([x, z], i) => (i ? g.lineTo((x - x0) / c, (z - z0) / c) : g.moveTo((x - x0) / c, (z - z0) / c))); g.closePath(); } };
  const read = (ch = 0) => { const d = g.getImageData(0, 0, W, H).data, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = d[i * 4 + ch] / 255; return a; };
  const clear = (v) => { g.fillStyle = v; g.fillRect(0, 0, W, H); };
  // the range of heights the floors are painted in
  let lo = 1e9, hi = -1e9; for (let z = z0; z <= z1; z += 3) for (let x = x0; x <= x1; x += 3) { const h = land(x, z, 9); if (h < lo) lo = h; if (h > hi) hi = h; } lo -= 3.2; hi += 1.2;
  const code = (y, k) => `rgb(${Math.round((y - lo) / (hi - lo) * 255)},${Math.round(k * 255)},0)`;
  // floors: each room its own level, the open ground between buildings, soundings, plinths
  clear(code(hi, 0)); g.lineJoin = 'round';
  for (let j = 0; j < H; j += 16) for (let i = 0; i < W; i += 16) { const x = x0 + (i + 8) * c, z = z0 + (j + 8) * c; let d = 0.7; for (const P of area.plans) { const b = P.box; if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) d = P.shallow && z > P.shallow[0] ? P.shallow[1] : P.depth; } g.fillStyle = code(land(x, z, 9) - d * 0.75, 1.35 * nA(x * 0.3, z * 0.3) - 0.14); g.fillRect(i, j, 16, 16); }
  for (const P of area.plans) {
    for (const { ring, at } of roomsOf(P)) { const r = hash(at[0], at[1]), big = Math.hypot(ring[0][0] - at[0], ring[0][1] - at[1]) > 6; path([ring]); const col = code(land(at[0], at[1], 9) - (P.depth + (P.shallow && at[1] > P.shallow[0] ? P.shallow[1] - P.depth : 0)) * (big ? 1 : 0.72 + 0.5 * r), hash(at[1], at[0])); g.fillStyle = g.strokeStyle = col; g.lineWidth = 0.5 / c; g.fill(); g.stroke(); }
    for (const q of P.pits) { const m = mid(q.p); path([q.p]); g.fillStyle = code(land(m[0], m[1], 9) + (whole ? -P.depth : q.y), P.id === 'cemetery' ? 0.62 : 0.25); g.fill(); }
    for (const q of P.plinths) { const m = mid(q.p); path([q.p]); g.fillStyle = code(land(m[0], m[1], 9) - P.depth + q.y, 0.02); g.fill(); }
  }
  const floor = blur(read(0), W, H, 1), kind = blur(read(1), W, H, Math.max(1, Math.round(0.45 / c))); for (let i = 0; i < n; i++) floor[i] = lo + floor[i] * (hi - lo);
  yield;
  // walls, and blocks that stand higher
  clear('#000'); g.fillStyle = '#fff'; for (const P of area.plans) for (const w of P.walls) { path(w); g.fill('evenodd'); } const solid = read();
  clear('#000'); for (const P of area.plans) for (const w of P.raised) { path([w.p]); g.fillStyle = `rgb(${Math.round(w.y * 100)},0,0)`; g.fill(); } const up = blur(read(), W, H, 1);
  clear('#000'); g.fillStyle = '#fff'; for (const P of area.plans) for (const w of whole ? P.dig : [...P.dig, ...(P.more || [])]) { path([w]); g.fill(); } for (const P of area.plans) for (const w of P.pits) { path([w.p]); g.fill(); } const dig = read();
  // complete: what does not belong to the phase shown is left out (y 0), a wall may stand lower than a room's
  let low = null; if (whole && area.plans.some((P) => P.lows)) { clear('#fff'); for (const P of area.plans) for (const w of P.lows || []) { path([w.p]); const v = Math.round(w.y / 2.45 * 255); g.fillStyle = `rgb(${v},${v},${v})`; g.fill(); } low = read(); }
  yield;
  const D = sdf(solid, W, H, c); blur(dig, W, H, whole ? Math.round(0.9 / c) : 2); const FL = floor, TP = new Float32Array(n), y = new Float32Array(n), coat = new Float32Array(n), mix = dig, topOf = (P) => (whole ? 2.45 : P.top);
  yield;
  const step = whole ? null : stepped(x0, z0, c, W, H, D, mix); yield;
  for (let j = 0; j < H; j++) {
    const z = z0 + j * c; let P = area.plans[0];
    for (let i = 0; i < W; i++) {
      const q = j * W + i; if (mix[q] < 0.004) { TP[q] = FL[q]; continue; } const x = x0 + i * c;
      if (area.plans.length > 1 && !(i & 7)) for (const p of area.plans) { const b = p.box; if (x > b[0] + 4 && x < b[2] - 4 && z > b[1] + 4 && z < b[3] - 4) { P = p; break; } }
      const f = nB(x * 1.3, z * 1.3) - 0.5, up1 = up[q] * 2.55, L = land(x, z, 9);
      if (low && low[q] < 0.02) { y[q] = FL[q] = TP[q] = land(x, z, c); D[q] = -9; coat[q] = 0; kind[q] = 0.55; mix[q] = 1; solid[q] = 0; continue; }
      if (whole) TP[q] = L + (up1 > 0.55 ? 0.15 : topOf(P) * (low ? low[q] : 1)) + (up1 < 0.55 ? 0 : up1);
      else {
        D[q] += (P.fat ?? 0.1) + (nA(x * 0.55, z * 0.55) - 0.5) * 0.12; FL[q] += (nB(x * 0.8, z * 0.8) - 0.5) * 0.07;   // (coats of mud laid on year after year make the stumps broader than the bricks)
        if (P.levels && x > P.levels.x[0] - 3) FL[q] = levelAt(P.levels, P.levels.floor, x, z) + (nB(x * 0.8, z * 0.8) - 0.5) * 0.08 + Math.min(0, up1);
        if (P.melt) { D[q] += (nB(x * 0.5, z * 0.5) - 0.5) * 0.7 * P.melt; }
        TP[q] = (P.levels && x > P.levels.x[0] - 3 ? levelAt(P.levels, P.levels.top, x, z) + step[q] * 0.5 : L + P.top + up1 + step[q]) + f * 0.03 + (P.melt ? (nA(x * 0.4 + 9, z * 0.4) - 0.5) * 0.7 * P.melt : 0);
      }
    }
    if ((j & 127) === 127) yield;
  }
  // what a photo shows better than the plans: blocks of wall with their own height, benches, floors (whole areas cleared first)
  if (!whole) for (const P of area.plans) if (P.near) yield* patch(P.near, P.levels, { x0, z0, c, W, H, D, TP, FL, kind, mix });
  for (let q = 0; q < n; q++) {
    if (mix[q] < 0.004 || (low && low[q] < 0.02)) continue; const d = D[q], x = x0 + (q % W) * c, z = z0 + ((q / W) | 0) * c, f = nB(x * 1.3, z * 1.3) - 0.5;
    y[q] = shape(d, FL[q], TP[q], c); const k = kind[q] + f * 0.3; coat[q] = Math.max(whole ? ss(-0.24, -0.06, d + f * 0.3) : ss(-0.4, -0.24, d + f * 0.25), ss(-0.1, -0.03, d), (whole ? 0.92 : 0.62) * (1 - ss(0.3, 0.42, k)));   // (0.62: a floor of trodden clay, not the walls' coat)
  }
  yield;
  // stairs: flights of steps from foot to head
  for (const P of area.plans) for (const s of P.stairs) {
    const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, R = Math.hypot(L, s.w) / 1.4, cx = (s.a[0] + s.b[0]) / 2, cz = (s.a[1] + s.b[1]) / 2;
    const at = (x, z) => Math.round((z - z0) / c) * W + Math.round((x - x0) / c), foot = FL[at(s.a[0] - ux * 0.35, s.a[1] - uz * 0.35)] + 0.02; let up2 = s.y, y0 = foot;
    if (!whole && s.w < 2.5) { let t = -9; for (const e of [-1, 1]) { const q = at(s.b[0] + uz * e * (s.w / 2 + 0.35), s.b[1] - ux * e * (s.w / 2 + 0.35)); if (mix[q] > 0.5) t = Math.max(t, y[q]); } if (t < 0) t = foot + 0.5; const lb = land(s.b[0], s.b[1], 9); t = Math.min(t, lb + topOf(P) + (P.levels ? 1.2 : 0.1)); y0 = Math.max(Math.min(foot, t - 0.5), t - P.depth - 0.35); up2 = Math.min(s.y, Math.max(0.35, t - y0)); }   // of the lesser flights only what the stumps still hold
    s.y0 = y0; const N = s.n = Math.max(1, Math.round(up2 / s.y * s.steps));
    for (let j = Math.floor((cz - R - z0) / c); j <= (cz + R - z0) / c; j++) for (let i = Math.floor((cx - R - x0) / c); i <= (cx + R - x0) / c; i++) {
      const x = x0 + i * c, z = z0 + j * c, u = (x - s.a[0]) * ux + (z - s.a[1]) * uz, v = Math.abs((x - s.a[0]) * uz - (z - s.a[1]) * ux); if (u < -0.02 || u > L + 0.36 || v > s.w / 2 + 0.3) continue; const q = j * W + i;
      if (u > L + 0.02 || v > s.w / 2) { FL[q] = Math.max(FL[q], y0 + s.y / s.steps * Math.min(N, u / L * s.steps) - 0.13); continue; }   // (no gap between the steps and what they lean on)
      FL[q] = y[q] = y0 + s.y / s.steps * Math.min(N, u / L * s.steps + 0.15) - 0.13; D[q] = -9; coat[q] = 1; }
  }
  let graves = null; const C = area.plans.find((P) => P.id === 'cemetery');
  if (C && !whole) { const solidNear = (x, z, m) => { const k = Math.ceil(m / c), i0 = Math.round((x - x0) / c), j0 = Math.round((z - z0) / c); for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (solid[(j0 + j) * W + i0 + i] > 0.05) return true; return false; }; graves = graveSpots(C, solidNear); digGraves({ x0, z0, c, W, y: FL, coat, kind }, graves); for (let q = 0; q < n; q++) y[q] = shape(D[q], FL[q], TP[q], c); }
  const torn = new Float32Array(n); if (!whole) for (const P of area.plans) for (const t of P.torn || []) { over(t, 0.8, { x0, z0, c, W, H }, (q, e, x, z) => { const k = ss(-0.35, 0.25, e + (nB(x * 1.9, z * 1.9) - 0.5) * 0.9) * ss(0.2, -0.1, D[q]); if (k > torn[q]) torn[q] = k; }); yield; }
  // the light that reaches a place: lower than its surroundings, less sky
  const ao = y.slice(); for (let i = 0; i < n; i++) if (mix[i] < 0.004) ao[i] = land(x0 + (i % W) * c, z0 + ((i / W) | 0) * c, 9); yield;
  const q = Math.round(0.55 / c), b1 = blur(ao.slice(), W, H, q); yield; for (let i = 0; i < n; i++) { const d = Math.max(0, b1[i] - ao[i]); ao[i] = 1 / (1 + d * 1.5); } if (!whole) blur(ao, W, H, Math.max(1, Math.round(0.16 / c)));   // (even along a wall: no streaks)
  return { id: area.id, x0, z0, x1: x0 + (W - 1) * c, z1: z0 + (H - 1) * c, c, W, H, d: D, floor: FL, top: TP, torn, mix, coat, kind, ao, wall: solid, graves };
}
// the four cells round a point, for bilinear reading
export const inField = (f, x, z) => x > f.x0 && z > f.z0 && x < f.x1 - f.c && z < f.z1 - f.c;
export function read(f, k, x, z) { const u = (x - f.x0) / f.c, v = (z - f.z0) / f.c, i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * f.W + i, A = f[k]; return (A[q] * (1 - a) + A[q + 1] * a) * (1 - b) + (A[q + f.W] * (1 - a) + A[q + f.W + 1] * a) * b; }
