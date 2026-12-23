// The ground of 2500 BC as terrain.js wants it (height, reader, fields): the land of land.js, pressed flat under every building, trodden silt in
// lanes and squares, wet mud at the water's edge, fields along the river, the bare cemetery with its low heaps.
import { then, shore, river, marsh, LAKE, POND, RIVER } from './land.js';
import { noise2 } from '../../../tex.js';
import { WAYS } from '../plan/city-ways.js';
import { hash } from './mesh.js';
import { VIEW } from '../plan/index.js';
import { TEN } from './cemetery/places.js';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, n1 = noise2(71, 256), n2 = noise2(613, 256);
// graves: low heaps over the closed ones, ten open graves, one of each kind (cemetery/), with their soil beside them (the places are ours; kinds and sizes: NOTES.md, "Graves")
export const GRAVES = (() => { const G = []; for (let i = 0; i < 260; i++) { const a = hash(i, 3), b = hash(i, 9), x = -112 + a * 220, z = -168 + b * 300; if (n1(x * 0.02 + 7, z * 0.02) > 0.42 && !(x > -27 && x < 12 && z > -36 && z < -10)) G.push({ x, z, r: 0.8 + hash(i, 5) * 0.5, h: 0.1 + hash(i, 7) * 0.16, t: hash(i, 1) * 3 }); } for (const g of TEN) if (g.n !== 5) G.push({ x: g.x, z: g.z, r: 1, h: -g.d - 0.25, t: 0, b: [g.a + 0.34, g.b + 0.34] }, { x: g.x + g.a + 1.2 + g.d * 0.5, z: g.z - 0.5, r: 0.5 + g.d * 0.4, h: 0.16 + g.d * 0.22, t: 1 + g.x }); return G; })();
const GG = new Map(); for (const g of GRAVES) for (let i = Math.floor((g.x - 2.4) / 8); i <= Math.floor((g.x + 2.4) / 8); i++) for (let j = Math.floor((g.z - 2.4) / 8); j <= Math.floor((g.z + 2.4) / 8); j++) { const k = i * 4096 + j; if (!GG.has(k)) GG.set(k, []); GG.get(k).push(g); }
// fields in strips on both banks: kind 0 fallow, 1 stubble or ripe corn, 2 green (June: corn is cut, pulses, vine and melon stand). Ours, but for the plants
export function plot(x, z) {
  const e = river(x, z); if (e < RIVER.w + 16 || e > 420) return null; const u = x * 0.87 + z * 0.49, v = z * 0.87 - x * 0.49, i = Math.floor(u / 34 + 0.35 * Math.sin(v * 0.011)), w = v + hash(i, 4) * 60, j = Math.floor(w / (70 + 40 * hash(i, 2))), k = hash(i, j); if (n2(x * 0.0022, z * 0.0022) < 0.36) return null;
  const fu = u / 34 + 0.35 * Math.sin(v * 0.011) - i, W = 70 + 40 * hash(i, 2), fv = w / W - j, m = Math.min(fu * 34, (1 - fu) * 34, fv * W, (1 - fv) * W); return { k: k < 0.22 ? 0 : k < 0.72 ? 1 : 2, m, id: i * 91 + j };
}
export function makeThen(town) {
  const out = { y: 0, coat: 0, salt: 0, raw: 0, way: 0, ao: 1, torn: 0 }, near = town.near;
  function calc(x, z, res, full) {
    let y = then(x, z, res), dug = 0, wall = 99; const o = out;
    if (x > 226 && x < 298 && z > -472 && z < -414) {   // the square before Building 1 climbs 1.3 m to the gateway, as the ground there does today (photo c2016-11, solved)
      const k = ss(226, 243, x) * ss(298, 279, x) * ss(-414, -434, z), t = z < -450 ? VIEW.y - 1.72 + 1.25 * ss(-450, -462.4, z) : VIEW.y - 1.72 + 0.045 * (z + 450); y += (t + (res < 1 ? (n2(x * 0.3, z * 0.3) - 0.5) * 0.12 : 0) - y) * k;
    }
    const L = near(x, z), m = Math.max(0.12, res * 0.5); let In = null, e = -99, sw = 0, sb = 0, mw = 0; if (L.length) for (const T of L) { const b = T.box; const k = T.known ? 6 : 2.4; if (x < b[0] - k || x > b[2] + k || z < b[1] - k || z > b[3] + k) continue; const d = town.inside(T, x, z); if (d > e) { e = d; In = T; } if (T.id !== 'b1' && T.id !== 'b1w' && T.id !== 'xh' && T.id !== 'b33') { if (d > -k) for (const [mx, mz, nx, nz, hw, R] of town.mouth(T)) { const u = (x - mx) * nx + (z - mz) * nz; if (u < -0.5 || u > R) continue; const lat = Math.abs((x - mx) * nz - (z - mz) * nx), w = ss(R, 0.35, u) * ss(hw + 0.5 + R * 0.4, hw + 0.15, lat), v = w * w + 1e-6; if (w <= 0) continue; sw += v; sb += v * T.base; if (w > mw) mw = w; } continue; } const reach = T.id === 'b1' && z > -466 ? 1.2 : 5.5; if (d > -reach) { const w = ss(-reach, -0.3, d), v = w * w + 1e-6; sw += v; sb += v * (T.base + (T.id === 'b1' ? 1.5 * ss(-469, -474, z) : 0)); if (w > mw) mw = w; } }
    // the ground runs up to the threshold of each outer door, evenly between two houses of different heights; elsewhere the walls go down into the ground as it lies
    if (In) { wall = -e; if (e > m) y = Math.min(y, In.base - 0.16); else if (sw > 0 && res < 3) y += (sb / sw - 0.05 - y) * mw; }
    if (y > 5 && x < 130 && x > -125 && z > -190 && z < 150) { const g = GG.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (g) for (const q of g) { const c = Math.cos(q.t), s = Math.sin(q.t), u = ((x - q.x) * c + (z - q.z) * s) / 1.25, v = ((z - q.z) * c - (x - q.x) * s) / 0.85, d = q.b ? Math.hypot((x - q.x) / q.b[0], (z - q.z) / q.b[1]) : Math.hypot(u, v) / q.r; if (d < 1.3) { const k = q.h < 0 ? ss(1.02, 0.95, d) : ss(1.25, 0.1, d); y += q.h * k; dug = Math.max(dug, k); } } }
    if (!full) return y;
    o.coat = 0; o.salt = 0; o.torn = 0; o.ao = 1; o.way = 0; const town_ = y > 3.2 ? 1 : ss(2.4, 3.2, y);
    // trodden silt between the houses; ash and refuse thrown at the foot of walls
    o.raw = Math.max(town_ * (0.72 + 0.28 * n1(x * 0.06, z * 0.06)), dug); if (x < 130 && z > -190 && x > -330) o.raw *= 0.45; o.raw = Math.max(o.raw, dug);
    if (wall < 1.5) { o.torn = 0.3 * ss(1.1, 0, wall) * ss(0.45, 0.75, n2(x * 0.16, z * 0.16)); o.ao = 0.72 + 0.28 * ss(0, 1.3, wall); }
    for (const W of [LAKE, POND]) { const d = shore(W, x, z); if (d > -16) { o.torn = Math.max(o.torn, ss(-7 - 3 * n1(x * 0.1, z * 0.1), -0.5, d) * 0.85); o.raw = Math.max(o.raw, ss(-16, -6, d)); if (W === POND || d > -9) o.way = Math.max(o.way, 1.98 * ss(0.5, 0.62, n2(x * 0.07, z * 0.07)) * (W === POND ? ss(-15, -9, d) : ss(-9, -5.5, d)) * ss(1, -3, d) * ss(W.y + 1.0, W.y + 0.5, y)); } }   // (green only where the ground lies low by the water)
    if (y < 1.7) {
      const e2 = river(x, z) - RIVER.w; if (e2 < 26) { o.torn = Math.max(o.torn, ss(9, 0, e2) * 0.8); o.raw = Math.max(o.raw, ss(26, 8, e2)); if (e2 > 1) o.way = Math.max(o.way, 1.98 * ss(0.4, 0.6, n1(x * 0.03, z * 0.03)) * ss(26, 14, e2)); }
      const k = marsh(x, z); if (k > 0.02) { o.torn = Math.max(o.torn, k * ss(-0.1, -0.45, y) * 0.8); o.raw = Math.max(o.raw, k * 0.6); o.way = Math.max(o.way, 1.98 * k * ss(0.46, 0.58, n1(x * 0.021 + 3, z * 0.021) * 0.7 + 0.3 * n2(x * 0.09, z * 0.09))); }
      const f = res < 30 ? plot(x, z) : null; if (f && y > -0.45) { if (f.m < 0.9) { y += 0.16 * ss(0.9, 0.2, f.m); o.raw = 1; } else if (f.k) o.way = f.k === 1 ? 1.12 : 1.98; else o.raw = 1; }
    }
    o.y = y; return o;
  }
  const height = (x, z) => calc(x, z, 0, false), reader = (x0, z0, x1, z1, res = 0) => (x, z, full) => calc(x, z, res, full);
  // terrain.js draws finer tiles where there is a field: the whole built-up ground counts as one
  return { height, reader, fields: [{ x0: -190, z0: -880, x1: 800, z1: 200, c: 0.3 }] };
}
void WAYS;
