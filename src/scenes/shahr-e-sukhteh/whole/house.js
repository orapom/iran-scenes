// One inferred courtyard house: from its plot (width, depth, side of the door, seed) to rooms, doorways, wall faces, roof and stair, in the
// same form as the excavated buildings of plan/whole.js. What it follows (nomination file pp. 31-45; NOTES.md): rooms on one to four sides of
// a court, sometimes two rows deep, the open sides closed by a lower wall; the door on the lane, on the south where that is possible, into a passage room; inner doorways 0.6-0.8 m; walls 40 cm; a stair of
// 80 cm along the edge of the court to the roof. Never two alike: every size comes from the seed.
import { rnd } from './mesh.js';
import { Z } from './heights.js';
const T = 0.42, I = 0.36, rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
// a right-angled ring drawn in by e
const inset = (R, e) => R.map((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], n = (q, s) => { const x = s[0] - q[0], z = s[1] - q[1], l = Math.abs(x) + Math.abs(z) || 1; return [-z / l * e, x / l * e]; }, m = n(a, p), o = n(p, b); return [p[0] + m[0] + o[0], p[1] + m[1] + o[1]]; });
export function house(seed, W, D, side) {
  const r = rnd(seed + 11), H = Z.house[0] + (Z.house[1] - Z.house[0]) * r(), rooms = [], doors = [], gaps = [];   // gaps: { ax 'x'|'z', at, from, to }: an opening in the wall that lies on that line
  // which sides of the court have rooms, and whether a second row lies behind the northern one: five kinds of plan, from a house closed round its court to rooms on one side of a walled yard
  const small = W < 9.2 || D < 9.2, dn = Math.min(3.7, Math.max(2.5, D * (0.24 + r() * 0.06))), type = r(), pick = r(), db = D > 12.8 && type > 0.3 && r() < 0.6 ? 2 + r() * 1 : 0, zn = T + (db ? db + I : 0), left = D - zn - dn - I - T;
  const ds = left > 6.2 && (type < 0.3 || (type > 0.62 && type < 0.8)) ? 2.2 + r() * 1 : 0, dw = W > 9 && (type < 0.45 || (type > 0.62 && pick < 0.5)) && type < 0.93 ? 2.4 + r() * (W > 13 ? 1.5 : 0.9) : 0, de = W > (dw ? 11.6 : 8.6) && (type < 0.45 || (type >= 0.45 && type < 0.62) || (type > 0.62 && pick >= 0.5)) && type < 0.93 ? 2.3 + r() * (W > 13 ? 1.5 : 0.9) : 0;
  const cx0 = T + (dw ? dw + I : 0), cx1 = W - T - (de ? de + I : 0), cz0 = zn + dn + I, cz1 = D - T - (ds ? ds + I : 0), court = [cx0, cz0, cx1, cz1];
  const add = (a, b, c, d, open, k) => rooms.push({ q: [a, b, c, d], open, k, l: 0, a: (c - a) * (d - b), p: rect(a, b, c, d), box: [(a + c) / 2, (b + d) / 2, Math.max(c - a, d - b), Math.min(c - a, d - b), d - b > c - a ? Math.PI / 2 : 0] }) - 1;
  const C = add(...court, 1, 'court'), strips = {};
  const split = (name, a0, a1, f) => { const L = a1 - a0, n = Math.max(1, Math.round(L / (3 + r() * 1.5))), S = []; let a = a0; for (let i = 0; i < n; i++) { const w = i === n - 1 ? a1 - a : (a1 - a0 - I * (n - 1)) / n * (0.8 + r() * 0.4); S.push(f(a, a + w)); a += w + I; } strips[name] = S; };
  const kind = () => { const t = r(); return t < 0.3 ? 'store' : t < 0.75 ? 'living' : 'kitchen'; };
  split('N', T, W - T, (a, b) => add(a, zn, b, zn + dn, 0, kind())); if (db) split('B', T, W - T, (a, b) => add(a, T, b, T + db, 0, r() < 0.6 ? 'store' : 'living')); if (ds) split('S', T, W - T, (a, b) => add(a, D - T - ds, b, D - T, 0, kind()));
  if (dw) split('W', cz0, cz1, (a, b) => add(T, a, T + dw, b, 0, kind())); if (de) split('E', cz0, cz1, (a, b) => add(W - T - de, a, W - T, b, 0, kind()));
  // the stair to the roof: along the west or the east side of the court, its head at the north rooms' wall
  const run = Math.min(4.1, cz1 - cz0 - 0.9), sw = 0.8, stairE = r() < 0.5, stair = run > 2.9 && cx1 - cx0 > 2.9 ? { x: stairE ? cx1 - sw / 2 : cx0 + sw / 2, z1: cz0, z0: cz0 + run } : null;
  const door = (a, b, ax, at, t, w, out = 0) => { const c = ax === 'x' ? [at, t] : [t, at], g = out || !(a === C || b === C) ? w : w; gaps.push({ ax, at, a: (ax === 'x' ? c[1] : c[0]) - g / 2, b: (ax === 'x' ? c[1] : c[0]) + g / 2 }); doors.push({ c, u: ax === 'x' ? [1, 0] : [0, 1], t: out ? T : I, w, r: b === null ? [a] : [a, b], out }); };
  const iw = () => 0.66 + r() * 0.14, NS = { N: ['z', cz0 - I / 2, 0], S: ['z', cz1 + I / 2, 0], W: ['x', cx0 - I / 2, 1], E: ['x', cx1 + I / 2, 1] }, linked = {};
  // the back row is entered from the rooms before it
  if (db) for (const n of strips.B) { const q = rooms[n].q; let b = -1, e = 0; for (const m of strips.N) { const o = rooms[m].q, l = Math.min(q[2], o[2]) - Math.max(q[0], o[0]); if (l > e) { e = l; b = m; } } const o = rooms[b].q, w = Math.min(iw(), e - 0.3), a = Math.max(q[0], o[0]) + 0.13 + w / 2, c = Math.min(q[2], o[2]) - 0.13 - w / 2; door(n, b, 'z', T + db + I / 2, a + (c - a) * r(), w); }
  for (const [s, L] of Object.entries(strips)) {
    if (s === 'B') continue;
    const [ax, at, k] = NS[s]; let lo = k ? cz0 : cx0, hi = k ? cz1 : cx1; if (stair) { if (k && (s === 'E') === stairE) lo = stair.z0 + 0.1; if (!k && s === 'N') stairE ? hi -= sw + 0.1 : lo += sw + 0.1; }
    const free = L.map((n) => { const q = rooms[n].q, a = Math.max(k ? q[1] : q[0], lo) + 0.12, b = Math.min(k ? q[3] : q[2], hi) - 0.12; return b - a > 0.85 ? [a, b] : null; }), via = L.map(() => false); let any = false;
    L.forEach((n, i) => { if (!free[i] || (any && r() < 0.18)) return; const [a, b] = free[i], w = iw(); door(n, C, ax, at, a + w / 2 + (b - a - w) * r(), w); via[i] = any = true; });
    linked[s] = via; if (!any) { const i = L.findIndex((_, j) => free[j]); if (i >= 0) { const [a, b] = free[i]; door(L[i], C, ax, at, (a + b) / 2, 0.66); via[i] = true; } }
    for (let turn = 0; turn < L.length; turn++) L.forEach((n, i) => { if (via[i]) return; for (const j of r() < 0.5 ? [i - 1, i + 1] : [i + 1, i - 1]) if (via[j]) { const q = rooms[n].q, o = rooms[L[j]].q, w = iw(), fa = k ? q[0] : q[1], fb = k ? q[2] : q[3]; door(n, L[j], k ? 'z' : 'x', j > i ? (k ? q[3] : q[2]) + I / 2 : (k ? o[3] : o[2]) + I / 2, fa + 0.35 + w / 2 + (fb - fa - 0.7 - w) * r(), w); via[i] = true; return; } });
  }
  // a side whose whole front stands behind the stair is entered from the north rooms
  for (const s of ['W', 'E']) if (strips[s] && !linked[s].some(Boolean)) { const n = strips[s][0], q = rooms[n].q; let b = null, e = 0; for (const m of strips.N) { const o = rooms[m].q, l = Math.min(q[2], o[2]) - Math.max(q[0], o[0]); if (l > e) { e = l; b = m; } } if (b !== null && e > 0.95) { const o = rooms[b].q; door(n, b, 'z', cz0 - I / 2, (Math.min(q[2], o[2]) + Math.max(q[0], o[0])) / 2, 0.7); for (let i = 1; i < strips[s].length; i++) { const p = rooms[strips[s][i - 1]].q; door(strips[s][i], strips[s][i - 1], 'z', p[3] + I / 2, (p[0] + p[2]) / 2, 0.7); } } }
  // the outer door: through a passage room where one lies on that side, else straight into the court; kept off the line of the inner door
  const s = 'SENW'[side], ax = side % 2 ? 'x' : 'z', at = s === 'S' ? D - T / 2 : s === 'N' ? T / 2 : s === 'E' ? W - T / 2 : T / 2, w = 0.86 + r() * 0.24; let into = -1, t = 0;
  const S = s === 'N' && db ? strips.B : strips[s]; if (S) { const L = S, ok = L.map((n, i) => i).filter((i) => doors.some((d) => d.r[0] === L[i] && d.r[1] === C)), i = ok.length ? ok[Math.floor(r() * ok.length)] : 0; into = L[i]; const q = rooms[into].q, a = (side % 2 ? q[1] : q[0]) + 0.3 + w / 2, b = (side % 2 ? q[3] : q[2]) - 0.3 - w / 2; t = a + (b - a) * r(); rooms[into].k = 'passage'; }
  else { into = C; const a = (side % 2 ? cz0 : cx0) + 0.3 + w / 2, b = (side % 2 ? cz1 : cx1) - 0.3 - w / 2; t = a + (b - a) * (0.2 + 0.6 * r()); if (stair && (side % 2 ? (s === 'E') === stairE : false)) t = Math.min(b, Math.max(t, stair.z0 + w / 2 + 0.15)); }
  door(into, null, ax, at, t, w, 1);
  // a side of the court without rooms is a yard wall, lower than the house; where the outer door goes through it, high enough for its beam
  const yard = !ds || !dw || !de, low = yard ? [into === C ? 2.1 + r() * 0.25 : 1.6 + r() * 0.55] : [], lowtops = [], xa = dw ? cx0 : 0, xb = de ? cx1 : W; if (into === C) doors[doors.length - 1].lo = 1;
  // wall faces, broken where a doorway goes through
  const F = [], face = (x0, z0, x1, z1, k, lw = 0) => { if (Math.abs(x0 - x1) + Math.abs(z0 - z1) < 0.01) return;
    const v = x0 === x1, line = v ? x0 : z0, a = v ? z0 : x0, b = v ? z1 : x1, lo = Math.min(a, b), hi = Math.max(a, b), G = gaps.filter((g) => (g.ax === 'x') === v && Math.abs(g.at - line) < 0.24 && g.a > lo - 0.01 && g.b < hi + 0.01).sort((p, q) => p.a - q.a), S = []; let p = lo; for (const g of G) { S.push([p, g.a]); p = g.b; } S.push([p, hi]);
    for (const [c, d] of S) { const [e, f] = b > a ? [c, d] : [d, c]; F.push(v ? [line, e, line, f, k, 0, 0, lw] : [e, line, f, line, k, 0, 0, lw]); } };
  const zb = ds ? cz1 : D, over = (...q) => F.push([...q, 3, 0, 0, 1]); face(0, 0, W, 0, 1);
  if (de) face(W, 0, W, D, 1); else { face(W, 0, W, cz0, 1); face(W, cz0, W, zb, 1, 1); if (ds) face(W, cz1, W, D, 1); over(W, cz0, cx1, cz0); if (ds) over(cx1, cz1, W, cz1); lowtops.push([[rect(cx1, cz0, W, cz1)], 1]); }
  if (ds) face(W, D, 0, D, 1); else { if (de) { face(W, D, cx1, D, 1); over(cx1, D, cx1, cz1); } face(xb, D, xa, D, 1, 1); if (dw) { face(cx0, D, 0, D, 1); over(cx0, cz1, cx0, D); } lowtops.push([[rect(xa, cz1, xb, D)], 1]); }
  if (dw) face(0, D, 0, 0, 1); else { if (ds) face(0, D, 0, cz1, 1); face(0, zb, 0, cz0, 1, 1); face(0, cz0, 0, 0, 1); over(cx0, cz0, 0, cz0); if (ds) over(0, cz1, cx0, cz1); lowtops.push([[rect(0, cz0, cx0, cz1)], 1]); }
  for (const o of rooms) { const [a, b, c, d] = o.q, k = o.open; face(c, b, a, b, k); face(a, b, a, d, k, k && !dw ? 1 : 0); face(a, d, c, d, k, k && !ds ? 1 : 0); face(c, d, c, b, k, k && !de ? 1 : 0); }
  for (const d of doors) { const [x, z] = d.c, h = d.t / 2, g = d.w / 2; if (d.u[0]) { F.push([x - h, z - g, x + h, z - g, 0, 0, 0, 0].map((v, i, A) => (i === 0 ? A[2] : i === 2 ? A[0] : v)), [x - h, z + g, x + h, z + g, 0, 0, 0, 0]); } else { F.push([x - g, z - h, x - g, z + h, 0, 0, 0, 0], [x + g, z + h, x + g, z - h, 0, 0, 0, 0]); } }
  // the roofs: one outline over the rooms (a ring, a C, a U, an L or a bar; two bars where only north and south have rooms), and the same drawn in by the width of the rim
  const e = 0.3, whole = [], y0 = cz0, y1 = cz1; if (dw && de && ds) whole.push([rect(0, 0, W, D), rect(cx0, y0, cx1, y1).reverse()]);
  else { const P = [[0, 0], [W, 0]]; if (de) { P.push([W, D]); if (ds) P.push([0, D], [0, y1], [cx1, y1], [cx1, y0], [0, y0]); else { P.push([cx1, D], [cx1, y0]); if (dw) P.push([cx0, y0], [cx0, D], [0, D]); else P.push([0, y0]); } } else { P.push([W, y0]); if (dw) { P.push([cx0, y0]); if (ds) P.push([cx0, y1], [W, y1], [W, D], [0, D]); else P.push([cx0, D], [0, D]); } else { P.push([0, y0]); if (ds) whole.push([rect(0, y1, W, D)]); } } whole.unshift([P]); }
  const inner = whole.map((g) => g.map((R) => inset(R, e))), rim = whole.map((g, i) => [g[0], inner[i][0].slice().reverse()]); if (whole[0][1]) rim.push([inner[0][1].slice().reverse(), whole[0][1]]);
  if (!small) for (const o of rooms) if (o.k === 'court') o.k = 'court';
  const NN = db ? strips.B : strips.N, hearth = rooms.filter((o) => o.k === 'kitchen').map((o) => [o.box[0], o.box[1]]);
  const n = NN.length, far = r() < 0.5, all = r() < 0.2, up = r() < (small ? 0.12 : 0.27) && (n > 1 || small) ? { q: [far && !all ? Math.max(0, rooms[NN[n - 1]].q[0] - I) : 0, 0, far || all ? W : Math.min(W, rooms[NN[0]].q[2] + I), T + dn + I - 1], H: 1.95 + r() * 0.5 } : null;   // now and then a room on the roof (an upper floor is supposed for Building 33 and the House of the Courts)
  if (up) { const q = up.q, k = 0.1; if (q[0] < 0.01) q[0] = k; q[1] = k; if (q[2] > W - 0.01) q[2] = W - k; }   // its walls stand a hand's breadth in from the walls below: never two faces in one plane (gen/check-planes.mjs)
  return { id: 'h' + seed, H, y: [0], low, rooms, doors, faces: F, roofs: [{ l: 0, whole, inner, rim }], stairs: stair ? [{ a: [stair.x, stair.z0], b: [stair.x, stair.z1], w: sw, roof: 1 }] : [], hearths: hearth, env: [rect(0, 0, W, D)], lowtops, up, seed, W, D };
}
// a single room (on a roof), its door to the south
export function hut(seed, [a, b, c, d], H) {
  const r = rnd(seed + 5), w = 0.75, x = a + 0.8 + (c - a - 1.6) * r(), t = 0.32, q = [a + t, b + t, c - t, d - t], F = [[a, b, c, b], [c, b, c, d], [c, d, x + w / 2, d], [x - w / 2, d, a, d], [a, d, a, b], [q[2], q[1], q[0], q[1]], [q[0], q[1], q[0], q[3]], [q[0], q[3], x - w / 2, q[3]], [x + w / 2, q[3], q[2], q[3]], [q[2], q[3], q[2], q[1]], [x - w / 2, q[3], x - w / 2, d], [x + w / 2, d, x + w / 2, q[3]]].map((f, i) => [...f, i < 5 ? 1 : 0, 0, 0, 0]), e = 0.26;
  return { id: 'u' + seed, H, y: [0], low: [], rooms: [{ q, open: 0, k: 'store', l: 0, a: (q[2] - q[0]) * (q[3] - q[1]), p: rect(...q), box: [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, q[2] - q[0], q[3] - q[1], 0] }], doors: [{ c: [x, d - t / 2], u: [0, 1], t, w, r: [0], out: 1 }], faces: F, roofs: [{ l: 0, whole: [[rect(a, b, c, d)]], inner: [[rect(a + e, b + e, c - e, d - e)]], rim: [[rect(a, b, c, d), rect(a + e, b + e, c - e, d - e).reverse()]] }], stairs: [], hearths: [], env: [rect(a, b, c, d)], lowtops: [], seed, upper: true };
}
