// The ground as it stands: the land with the digs, the tracks and the washes on it. `height` for walking and for whatever
// stands on it; `sample` also gives what the surface is made of, for the drawn mesh (terrain.js, material.js).
import { height as land } from './height.js';
import { deepIn, gullies } from './gullies.js';
import { inField, read, shape } from '../dig/field.js';
import { noise2 } from '../../../tex.js';
import { WAYS } from '../plan/ways.js';
import { HEAPS, FLATS, PADS } from '../plan/spoil.js';
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rough = noise2(645, 128), hump = noise2(1207, 256);
const SEG = [];
for (const t of WAYS.tracks) for (let i = 1; i < t.p.length; i++) { const a = t.p[i - 1], b = t.p[i], m = t.w / 2 + 3; SEG.push({ a, b, w: t.w / 2, k: 1, x0: Math.min(a[0], b[0]) - m, x1: Math.max(a[0], b[0]) + m, z0: Math.min(a[1], b[1]) - m, z1: Math.max(a[1], b[1]) + m }); }
for (const t of WAYS.roads) for (let i = 1; i < t.length; i++) { const a = t[i - 1], b = t[i], m = 16; SEG.push({ a, b, w: 5.4, k: 2, x0: Math.min(a[0], b[0]) - m, x1: Math.max(a[0], b[0]) + m, z0: Math.min(a[1], b[1]) - m, z1: Math.max(a[1], b[1]) + m }); }
const SEGS = (x0, z0, x1, z1) => SEG.filter((s) => s.x1 > x0 && s.x0 < x1 && s.z1 > z0 && s.z0 < z1);
function dist(s, x, z) { const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], t = Math.min(1, Math.max(0, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - s.a[0] - dx * t, z - s.a[1] - dz * t); }

const near = (L, x0, z0, x1, z1) => L.filter((h) => h.x1 > x0 && h.x0 < x1 && h.z1 > z0 && h.z0 < z1);
const HP = HEAPS.map(([x, z, a, b, t, h]) => { const r = Math.max(a, b) * 1.5; return { x, z, a, b, h, c: Math.cos(t), s: Math.sin(t), x0: x - r, x1: x + r, z0: z - r, z1: z + r }; });
const FT = FLATS.map(([p, k]) => { const X = p.map((q) => q[0]), Z = p.map((q) => q[1]), n = p.length; return { p, k, y: p.reduce((s, q) => s + land(q[0], q[1], 20), 0) / n, x0: Math.min(...X) - 4, x1: Math.max(...X) + 4, z0: Math.min(...Z) - 4, z1: Math.max(...Z) + 4 }; });
const PD = PADS.map(([p, a, x0, b, x1, w]) => { const X = p.map((q) => q[0]), Z = p.map((q) => q[1]); return { p, a, b, u: x0, v: x1, w, x0: Math.min(...X) - w, x1: Math.max(...X) + w, z0: Math.min(...Z) - w, z1: Math.max(...Z) + w }; });
function inside(f, x, z) { let e = 1e9, s = -1; const p = f.p; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const dx = p[b][0] - p[a][0], dz = p[b][1] - p[a][1], px = x - p[a][0], pz = z - p[a][1], t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz))); e = Math.min(e, (px - dx * t) ** 2 + (pz - dz * t) ** 2); if (p[a][1] > z !== p[b][1] > z && px < dx * pz / dz) s = -s; } return Math.sqrt(e) * s; }
export function makeGround(fields) {
  const out = { y: 0, coat: 0, salt: 0, raw: 0, way: 0, ao: 1, torn: 0, sl: 0, nx: 0, nz: 0 };
  // the parts of the ground that touch a box: a reader for that box only (a tile of the mesh asks for thousands of points)
  function reader(x0, z0, x1, z1, res = 0) {
    const F = fields.filter((f) => f.x1 > x0 && f.x0 < x1 && f.z1 > z0 && f.z0 < z1), S = SEGS(x0, z0, x1, z1), HS = near(HP, x0, z0, x1, z1), FS = near(FT, x0, z0, x1, z1), PS = near(PD, x0, z0, x1, z1), cut = gullies(x0, z0, x1, z1, res);
    const rd = (x, z, full) => {
      let y = land(x, z, res), track = 9, road = 99, lump = 0, pad = 0; const o = out;
      for (const s of S) { const d = dist(s, x, z) - s.w; if (s.k === 1) { if (d < track) track = d; } else if (d < road) road = d; }
      if (res < 5 && y > 1.4) {   // hummocks, a dozen metres wide, away from what was dug or levelled (photo c2016-19)
        const p = ss(0.36, 0.6, hump(x * 0.011 + 5, z * 0.011)) * ss(1.4, 3.5, y) * ss(1, 9, track) * ss(12, 20, road); if (p > 0) { let e = 30; for (const f of fields) e = Math.min(e, Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1)); for (const f of FS) e = Math.min(e, Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1)); for (const f of PS) e = Math.min(e, Math.max(f.x0 - x, x - f.x1, f.z0 - z, z - f.z1)); if (e > 0) { const b = hump(x * 0.082, z * 0.082) * 0.75 + hump(x * 0.21 + 3, z * 0.21) * 0.25; y += p * ss(0, 14, e) * ss(5, 2, res) * (1.9 * Math.max(0, b - 0.44) - 0.12); } } }
      const u = cut ? cut(x, z) : null; if (u && u.h > 0) y -= u.h * ss(0.4, 2.4, track) * ss(8, 16, road);
      if (road < 11) { const k = 1 - ss(0.5, 10, road); y += (land(x, z, 20) + 1.3 - y) * k; }
      for (const p of PS) { const e = inside(p, x, z); if (e > -p.w) { const k = ss(-p.w, 0, e), t = Math.min(1, Math.max(0, (x - p.u) / (p.v - p.u))); pad = Math.max(pad, k); y += (p.a + (p.b - p.a) * t + (land(x, z, res) - land(x, z, 9)) * 0.4 - y) * k; } }
      if (track < 1) y += (land(x, z, 9) + 0.06 - y) * (1 - ss(-0.6, 1, track)) * (1 - pad);
      if (full) { o.coat = 0; o.salt = 0; o.raw = 0; o.sl = 0; o.torn = 0; o.way = track < 0.6 ? 1 - ss(-0.4, 0.6, track) : 0; if (road < 0.6) o.way = 2 - ss(-0.2, 0.5, road); o.ao = 1; if (u && u.h > 0) { o.salt = u.bed * 0.9; o.torn = u.side; o.ao = 1 - Math.min(0.4, u.h * 0.45) * (1 - 0.35 * u.bed); } }
      for (const h of HS) { const dx = x - h.x, dz = z - h.z, u = (dx * h.c + dz * h.s) / h.a, v = (dz * h.c - dx * h.s) / h.b, q = u * u + v * v + (rough(x * 0.7, z * 0.7) - 0.5) * 0.7; if (q > 2.2) continue; const k = ss(2.1, 0.15, q); y += h.h * 0.75 * k * (0.85 + 0.3 * rough(x * 0.9, z * 0.9)); if (full) { o.raw = Math.max(o.raw, ss(0.06, 0.3, k)); o.salt = Math.max(o.salt * (1 - k), 0.3 * k); } }
      for (const f of FS) { const e = inside(f, x, z) + (f.k ? 0 : (rough(x * 0.4, z * 0.4) - 0.5) * 3), k = ss(-0.6, 0.6, e); if (e < -3.5) continue; if (f.k) { if (!pad) y += (f.y * 0.35 + land(x, z, 20) * 0.65 - y) * ss(-3.5, 0, e); } else y += (land(x, z, 9) - 0.25 - y) * ss(-3, 2, e); if (full && k > 0) { if (f.k) { o.way = Math.max(o.way, f.k * k); } else { o.raw = Math.max(o.raw, k); o.salt = Math.max(o.salt, 0.42 * k); } } }
      for (const f of F) {
        if (!inField(f, x, z)) continue; const m = read(f, 'mix', x, z); if (m < 0.004) continue;
        const D = read(f, 'd', x, z), lo = read(f, 'floor', x, z), hi = read(f, 'top', x, z), yf = shape(D, lo, hi, res), tn = res < 0.7 ? read(f, 'torn', x, z) : 0; if (tn > 0.02) lump = tn * ((rough(x * 1.7, z * 1.7) - 0.45) * 0.1 + (rough(x * 5.1, z * 5.1) - 0.5) * 0.08); y += (yf - y) * (m > 0.996 ? 1 : ss(0.05, 0.95, m));
        if (full && m > 0.9 && hi > lo + 0.2) {   // the way a wall's face looks, from the plan and not from the coarse mesh: no folds
          const b = Math.max(0.065, res * 0.55), w = b * 1.35; if (D > -w && D < w) { const q = Math.max(0.14, f.c * 2, res), gx = read(f, 'd', Math.min(f.x1 - 2 * f.c, x + q), z) - read(f, 'd', Math.max(f.x0 + f.c, x - q), z), gz = read(f, 'd', x, Math.min(f.z1 - 2 * f.c, z + q)) - read(f, 'd', x, Math.max(f.z0 + f.c, z - q)), l = Math.hypot(gx, gz); if (l > q * 0.7) { o.sl = Math.min(8, (hi - lo) / (2 * b)); o.nx = gx / l; o.nz = gz / l; } } }
        if (full) { const c = read(f, 'coat', x, z), k = read(f, 'kind', x, z); o.coat = c * m; o.salt = Math.max(o.salt, (1 - c) * m * ss(0.5, 0.8, k)); o.raw = Math.max((1 - c) * m, m > 0.05 && m < 0.97 ? 1 - c : 0); o.torn = Math.max(o.torn, read(f, 'torn', x, z) * m); o.ao = 1 + (read(f, 'ao', x, z) - 1) * m; }
      }
      y += lump; o.y = y; return full ? o : y;
    };
    rd.edge = cut && res && res < 0.2 ? cut : null;
    rd.wall = F.length && res && res < 0.2 ? (x, z) => { for (const f of F) if (inField(f, x, z) && read(f, 'mix', x, z) > 0.95 && read(f, 'top', x, z) > read(f, 'floor', x, z) + 0.2) return read(f, 'd', x, z); return 9; } : null; return rd;   // metres into a wall
  }
  // walking: the reader of the 16 m square one stands in is kept
  const cache = new Map();
  const height = (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16), k = i * 65536 + j; let r = cache.get(k); if (!r) { if (cache.size > 400) cache.clear(); cache.set(k, r = reader(i * 16, j * 16, i * 16 + 16, j * 16 + 16)); } return r(x, z); };
  const deep = new Map(), gully = (x, z, s) => { const k = x + ',' + z; let v = deep.get(k); if (v === undefined) deep.set(k, v = deepIn(x, z, s, 0.5)); return v; };   // (asked for squares of 6 m)
  return { height, reader, fields, gully };
}
