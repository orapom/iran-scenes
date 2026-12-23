// Walking in the city of 2500 BC, without grids over all of it: each building gets its own small picture of what is wall, room, doorway and
// stair (10 cm cells) when someone first comes to it. Two floors: 'g', the ground with every room, and 'roof'.
import { rise, headOf } from './raise.js';
import { Z } from './heights.js';
import { inPoly } from './mesh.js';
import { LAKE, RIVER, shore } from './land.js';
import { YARDS } from './craft/index.js';
const [, , KX, KZ] = YARDS.find((y) => y[0] === 'kiln');
const C = 0.1;
function chart(T, B, solids) {
  const E = B.env.flat(), x0 = Math.min(...E.map((p) => p[0])) - 0.3, z0 = Math.min(...E.map((p) => p[1])) - 0.3, W = Math.ceil((Math.max(...E.map((p) => p[0])) + 0.3 - x0) / C), H = Math.ceil((Math.max(...E.map((p) => p[1])) + 0.3 - z0) / C), a = new Int16Array(W * H), up = new Int16Array(W * H).fill(-32768);   // a: 0 wall or outside, else cm over the base + 10000
  const ring = (R, fn) => { for (let j = 0; j < H; j++) { const z = z0 + (j + 0.5) * C, X = []; for (const r of R) for (let p = 0, q = r.length - 1; p < r.length; q = p++) if (r[p][1] > z !== r[q][1] > z) X.push(r[p][0] + (r[q][0] - r[p][0]) * (z - r[p][1]) / (r[q][1] - r[p][1])); X.sort((m, n) => m - n); for (let k = 0; k + 1 < X.length; k += 2) for (let i = Math.max(0, Math.round((X[k] - x0) / C)); i < Math.min(W, Math.round((X[k + 1] - x0) / C)); i++) fn(j * W + i, x0 + (i + 0.5) * C, z); } };
  const e = 0.06, wide = (d, k) => { const [ux, uz] = d.u, h = d.t / 2 + 0.12, g = d.w / 2 - k; return [[-h, -g], [-h, g], [h, g], [h, -g]].map(([p, q]) => [d.c[0] + ux * p - uz * q, d.c[1] + uz * p + ux * q]); }; void e;
  const cm = (y) => Math.round(y * 100) + 10000;
  if (T.known) { a.fill(-1); for (const r of B.env) ring([r], (c) => { a[c] = 0; });   // rooms, open ground and doorways share their lines (gen/net.py): what is none of them is wall
    for (const [g, l] of B.pads) ring(g, (c) => { a[c] = cm(B.y[l]); }); for (const q of B.rooms) ring(q.holes ? [q.p, ...q.holes] : [q.p], (c) => { a[c] = cm(B.y[q.l]); });
    for (const d of B.doors) if (d.p.length) ring([d.p], (c) => { a[c] = cm(B.y[Math.max(0, ...d.r.map((i) => B.rooms[i]?.l ?? 0))]); });
  } else for (const q of B.rooms) ring([q.p], (c) => { a[c] = cm(B.y[q.l]); });
  if (!T.known) for (const d of B.doors) if (headOf(d) > 1.6) { const l = Math.max(0, ...d.r.map((i) => B.rooms[i]?.l ?? 0)); ring([wide(d, -0.05)], (c) => { a[c] = cm(B.y[l]); }); }
  for (const f of B.roofs) ring(f.whole.flat(), (c) => { up[c] = cm(B.y[f.l] + B.H + Z.roof); });
  for (const [x, z, r] of solids || []) for (let j = Math.max(0, Math.floor((z - r - z0) / C)); j <= Math.min(H - 1, (z + r - z0) / C); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / C)); i <= Math.min(W - 1, (x + r - x0) / C); i++) if (Math.hypot(x0 + (i + 0.5) * C - x, z0 + (j + 0.5) * C - z) < r) a[j * W + i] = 0;
  for (const s of B.stairs) if (s.roof || s.y0 !== undefined) { const h = rise(B, s), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, at = (p, q) => [s.a[0] + ux * p - uz * q, s.a[1] + uz * p + ux * q], g = s.w / 2; ring([[at(0, -g), at(0, g), at(L + 0.15, g), at(L + 0.15, -g)]], (c, x, z) => { const t = Math.min(1, Math.max(0, ((x - s.a[0]) * ux + (z - s.a[1]) * uz) / L)), y = cm(B.y[0] + (s.y0 || 0) + h * Math.min(1, t + 0.03)); a[c] = y; if (s.roof) up[c] = y; }); }
  return { x0, z0, W, H, a, up };
}
export function makeWalk(town, G) {
  const get = (T) => T.chart ||= chart(T, T.B, T.solids), read = (T, k, x, z) => { const q = get(T), [u, v] = town.local(T, x, z), i = Math.floor((u - q.x0) / C), j = Math.floor((v - q.z0) / C); return i < 0 || j < 0 || i >= q.W || j >= q.H ? (k === 'a' ? -1 : -32768) : q[k][j * q.W + i]; };
  let last = null; const over = (x, z) => { if (last && town.inside(last, x, z) > 0) return last; return (last = town.over(x, z)); };
  return {
    ground: { height(x, z) { const T = over(x, z); if (T) { const v = read(T, 'a', x, z); if (v > 0) return T.base + (v - 10000) / 100 + 0.01; } return T ? T.base : G.height(x, z); }, blocked(x, z, h) { const T = over(x, z); return T ? read(T, 'a', x, z) === 0 : Math.hypot(x - KX, z - KZ) < 1.25 || h < RIVER.y - 0.5 || (h < LAKE.y - 0.5 && shore(LAKE, x, z) > 0); } },
    roof: { height(x, z) { const T = town.over(x, z); if (!T) return NaN; const v = read(T, 'up', x, z); return v < -30000 ? NaN : T.base + (v - 10000) / 100; }, blocked: (x, z) => { const T = town.over(x, z); if (!T || !T.up || Array.isArray(T.up)) return false; const [u, v] = town.local(T, x, z), q = T.B.up?.q; return !!q && u > q[0] && u < q[2] && v > q[1] && v < q[3] && !inPoly(T.up.rooms[0].p, u, v) && !T.up.doors.some((d) => Math.abs(u - d.c[0]) < d.w / 2 && Math.abs(v - d.c[1]) < d.t); } },
    forget: (T) => { T.chart = null; },
  };
}
