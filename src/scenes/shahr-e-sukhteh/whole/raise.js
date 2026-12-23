// A building of 2500 BC raised from its plan (plan/whole.js, or an inferred house of house.js): plastered mud-brick walls, vaulted inner
// doorways, wooden outer doors, roofs of poplar poles, reed mats and mud, stairs, floors, and what stands in the rooms (furnish.js).
// Everything seen from 2 m. shells.js draws the same building from afar. A generator: it rests between its parts, so that a building can be made while
// the visitor walks.
import { Mud, Stuff, hash, inPoly, lin, rnd, toneOf } from './mesh.js';
import { Z } from './heights.js';
import { furnish } from './furnish.js';
import { roomLights } from './light-in.js';
const signed = (r) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a; };
const WOOD = lin([186, 156, 118]), POLE = lin([200, 172, 132]), OLD = lin([160, 130, 96]);
export const levels = (B, base) => B.y.map((y) => base + y);
export const roofOf = (B, base, l = 0) => base + B.y[l] + (B.H) + Z.roof;
// inner doorways are vaulted, the main entrance has beams; `t` 0-1 across the opening
export const isArch = (d) => !d.out;
export const headAt = (d, t) => { const H = headOf(d); if (!isArch(d)) return H; const r = Math.min(0.4, d.w * 0.46); return H - r + r * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)); };
// the two mouths of a doorway, [x0, z0, x1, z1, open air], each seen from its own front
export const mouths = (B, d) => d.f || [1, -1].map((s) => { const [ux, uz] = d.u, h = d.t / 2, g = d.w / 2, at = (a, b) => [d.c[0] + ux * a - uz * b, d.c[1] + uz * a + ux * b], q = at(s * (h + 0.28), 0), i = roomAt(B, q[0], q[1]); return [...at(s * h, -s * g), ...at(s * h, s * g), (i < 0 ? !!d.out : !!B.rooms[i].open) ? 1 : 0]; });
// how the worn top edge turns a corner: both faces draw in along the line between them
function edges(F) { const K = new Map(), key = (x, z, y) => `${x.toFixed(2)},${z.toFixed(2)},${y.toFixed(2)}`, n = (f) => { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; return [(f.z1 - f.z0) / l, (f.x0 - f.x1) / l]; }; for (const f of F) if (f.k === 1 || f.k === 3) for (const [x, z] of [[f.x0, f.z0], [f.x1, f.z1]]) { const k = key(x, z, f.y1); if (!K.has(k)) K.set(k, []); K.get(k).push(n(f)); }
  const m = (L) => { if (!L || L.length !== 2) return null; const [a, b] = L, c = 1 + a[0] * b[0] + a[1] * b[1]; return c < 0.35 ? null : [(a[0] + b[0]) / c, (a[1] + b[1]) / c]; }; return (f) => ({ ma: m(K.get(key(f.x0, f.z0, f.y1))), mb: m(K.get(key(f.x1, f.z1, f.y1))) }); }
export const headOf = (d) => (d.out ? Z.doorOut : d.w > 1.15 ? 2.0 : Z.doorIn);
const roomAt = (B, x, z) => B.rooms.findIndex((r) => inPoly(r.p, x, z));
export function* raise(B, base, { seed = 1, plain = false, foot = Z.foot, land = null } = {}) {
  const M = new Mud(), S = new Stuff(), R = new Stuff(), Y = levels(B, base), r = rnd(seed * 7 + 3), tone = toneOf(seed), ceil = (l) => Y[l] + B.H, top = (l) => ceil(l) + Z.roof + Z.parapet, solids = [], glow = []; M.tone = tone;
  const low = (i) => base + B.low[i - 1], F = B.faces.map(([x0, z0, x1, z1, k, lo, li, lw]) => ({ x0, z0, x1, z1, k, gy: k === 1 ? (land && lo === 0 ? Math.min(Y[lo], land((x0 + x1) / 2, (z0 + z1) / 2)) : Y[lo]) : null, y0: k === 3 ? (lw ? low(lw) : ceil(lo)) : k === 4 ? Y[lo] - 0.1 : k ? Math.min(Y[lo], Y[li]) - foot : Y[lo] - 0.05, y1: k === 4 ? Y[li] + 0.02 : k === 0 ? ceil(lo) + 0.02 : k === 3 && lo < 0 ? low(-lo) : k === 1 && lw ? low(lw) : top(li) })), edge = edges(F);
  // what stands in the rooms comes first: its fires light the walls (light-in.js: daylight from the doorways, firelight from hearths and lamps)
  const room = roomLights(B, Y, mouths, headOf, glow), use = (i) => { M.room = S.room = R.room = i === null ? null : room(i); }, off = () => use(null);
  if (!plain) { yield* furnish(B, { M, S, R, Y, seed, solids, glow, use }); off(); yield; }
  // Building 20: walls white inside, the doorways red ochre above and white below (report 3, pp. 113-117; the paper on Buildings 1 and 20, p. 43)
  const FINE = B.id === 'b20', jamb = (f) => B.doors.find((d) => { const x = (f.x0 + f.x1) / 2 - d.c[0], z = (f.z0 + f.z1) / 2 - d.c[1], a = x * d.u[0] + z * d.u[1], b = z * d.u[0] - x * d.u[1]; return Math.abs(a) < d.t / 2 + 0.08 && Math.abs(Math.abs(b) - d.w / 2) < 0.14 && Math.abs((f.x1 - f.x0) * d.u[0] + (f.z1 - f.z0) * d.u[1]) > 0.8 * Math.hypot(f.x1 - f.x0, f.z1 - f.z0); });
  let nf = 0; for (const f of F) { const l = Math.hypot(f.x1 - f.x0, f.z1 - f.z0) || 1; const i = f.k > 1 ? -1 : roomAt(B, (f.x0 + f.x1) / 2 + (f.z1 - f.z0) / l * 0.2, (f.z0 + f.z1) / 2 - (f.x1 - f.x0) / l * 0.2); use(i >= 0 && (f.k === 0 || B.rooms[i].open) ? i : null); const D = f.k < 2 ? jamb(f) : null, J = FINE && D, inner = !D ? 0.96 : D.out ? 0.8 : mouths(B, D).some((m) => m[4]) ? 0.5 : 0.28, y = Y[B.rooms[i]?.l ?? 0]; M.fin = FINE && i >= 0 ? 0.5 : 0; if (!plain && !D && i >= 0 && f.k < 2 && f.y0 < y + 0.02) M.cove(f.x0, f.z0, f.x1, f.z1, y + 0.004);
    if (J) { M.wall(f.x0, f.z0, f.x1, f.z1, f.y0, y + 0.8, { fine: false, foot: 0.9, ao: inner }); M.fin = 1; M.wall(f.x0, f.z0, f.x1, f.z1, y + 0.8, f.y1, { fine: false, foot: 1, ao: inner }); } else if (f.k === 0) M.wall(f.x0, f.z0, f.x1, f.z1, f.y0, f.y1, { ao: 1, foot: 0.85, top: 0.85, round: false, rows: f.y1 - f.y0 > 2.1 }); else if (f.k === 4) M.wall(f.x0, f.z0, f.x1, f.z1, f.y0, f.y1, { fine: false }); else M.wall(f.x0, f.z0, f.x1, f.z1, f.y0, f.y1, { ao: inner, foot: f.k === 3 ? 0.96 : 0.9, gy: f.gy, ...edge(f) }); M.fin = 0; if (++nf % 60 === 0) { off(); yield; } }
  off();
  yield;
  for (const f of B.roofs) {
    const y = ceil(f.l) + Z.roof, t = top(f.l); for (const g of f.inner) { M.flat(g, y, { ao: 0.97, raw: Math.min(1, tone + 0.12) }); for (const ring of g) { const p = signed(ring) > 0, out = ring !== g[0]; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; if (p === out) M.wall(a[0], a[1], b[0], b[1], y - 0.02, t, { fine: false, ao: 0.93 }); else M.wall(b[0], b[1], a[0], a[1], y - 0.02, t, { fine: false, ao: 0.93 }); } } }
    for (const g of f.rim) M.flat(g, t, { ao: 1 });
  }
  for (const [g, i] of B.lowtops) M.flat(g, low(i), { ao: 1 });
  for (const [g, l] of B.pads || []) M.flat(g, Y[l] + 0.004, { coat: 0, raw: 0.95, ao: 0.9 });
  yield;
  // doorways: what closes the wall over them, vaulted inside, beams outside; thresholds and leaves
  for (const d of B.doors) {
    const [cx, cz] = d.c, [ux, uz] = d.u, nx = -uz, nz = ux, g = d.w / 2, h = d.t / 2, at = (a, b) => [cx + ux * a + nx * b, cz + uz * a + nz * b], lv = Math.max(0, ...d.r.map((i) => B.rooms[i]?.l ?? 0)), y = Y[lv], side = {};
    for (const s of [1, -1]) { const q = at(s * (h + 0.28), 0), i = roomAt(B, q[0], q[1]); side[s] = { i, open: i < 0 ? !!d.out : !!B.rooms[i].open }; }
    M.flat([d.p || [at(-h - 0.02, -g), at(-h - 0.02, g), at(h + 0.02, g), at(h + 0.02, -g)]], y + 0.012, { coat: 0.2, raw: 0.95, ao: 0.55 });
    if (d.w > 2.2) continue;                                              // an open gateway
    // the head: a mud vault over an inner doorway, flat on wooden beams over the main entrance (nomination file p. 39: heights.js). The wall over it stands on the same corners as the wall beside it
    const mo = mouths(B, d), N = isArch(d) ? 12 : 1, T = Array.from({ length: N + 1 }, (_, i) => 0.5 - 0.5 * Math.cos(Math.PI * i / N)), L = T.map((t) => y + headAt(d, t));
    const topAt = d.lo ? low(d.lo) : top(lv), rows = mo.map(([ax, az, bx, bz, open]) => { const q = roomAt(B, (ax + bx) / 2 + (bz - az) * 0.2, (az + bz) / 2 - (bx - ax) * 0.2), y1 = open ? topAt : Y[B.rooms[q]?.l ?? lv] + B.H + 0.02, l = Math.hypot(bx - ax, bz - az) || 1, n = [(bz - az) / l, (ax - bx) / l], ao = (M.fin = FINE && q >= 0 ? 0.5 : 0, open) ? 0.95 : room(q)?.day?.((ax + bx) / 2, y + 2.1, (az + bz) / 2, ...[n[0], 0, n[1]]) ?? 0.4, o = M.n, K = open ? 3 : 2;
      for (let i = 0; i <= N; i++) { const x = ax + (bx - ax) * T[i], z = az + (bz - az) * T[i]; M.v(x, L[i], z, n[0], 0, n[1], ao); if (open) M.v(x, y1 - 0.05, z, n[0], 0, n[1], ao); M.v(x - (open ? n[0] * 0.03 : 0), y1 - (open ? 0.004 : 0), z - (open ? n[1] * 0.03 : 0), n[0], open ? 0.7 : 0, n[1], open ? ao : ao * 0.85); }
      for (let i = 0; i < N; i++) for (let j = 0; j < K - 1; j++) { const k = o + i * K + j; M.I.push(k, k + 1, k + K, k + 1, k + K + 1, k + K); } return [ax, az, bx, bz]; });
    M.fin = FINE ? 1 : 0; if (rows.length === 2) { const [a, b] = rows, o = M.n; for (let i = 0; i <= N; i++) { const t = T[i], w = Math.PI * (1 - t), l = Math.hypot(a[2] - a[0], a[3] - a[1]) || 1, e = N > 1 ? -Math.cos(w) : 0, m = [(a[2] - a[0]) / l * e, N > 1 ? -Math.sin(w) : -1, (a[3] - a[1]) / l * e]; M.v(a[0] + (a[2] - a[0]) * t, L[i], a[1] + (a[3] - a[1]) * t, ...m, side[1].open || side[-1].open ? 0.5 : 0.36); M.v(b[2] + (b[0] - b[2]) * t, L[i], b[3] + (b[1] - b[3]) * t, ...m, 0.36); } for (let i = 0; i < N; i++) { const k = o + i * 2; M.I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    M.fin = 0; for (const [ax, az, bx, bz, open] of d.x || []) M.wall(ax, az, bx, bz, Math.hypot(bx - ax, bz - az) < 0.2 ? y - 0.05 : y + headOf(d) - 0.4, open ? top(lv) : ceil(lv) + 0.02, { ao: open ? 0.95 : 0.4, fine: false });
    if ((rows.length !== 2 || d.x) && d.p) M.flat([d.p], y + headOf(d), { ao: 0.4, up: false });
    if (N === 1) for (const s of [-1, 0, 1]) { const m = mo[s < 0 ? 1 : 0] || mo[0], o = s * (h - 0.05), e = 0.2, a = s ? [m[0], m[1]] : at(0, -g), b = s ? [m[2], m[3]] : at(0, g), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = (b[0] - a[0]) / l, vz = (b[1] - a[1]) / l, ix = s ? -vz * 0.05 : 0, iz = s ? vx * 0.05 : 0; void o; S.pole([a[0] - vx * e + ix, y + Z.doorOut - 0.035, a[1] - vz * e + iz], [b[0] + vx * e + ix, y + Z.doorOut - 0.03, b[1] + vz * e + iz], 0.062, WOOD, side[s || 1].open && s ? 0.95 : 0.5, { cap: 3 }); }
    if (d.out && !B.upper) {   // a leaf of boards on its stone socket, half open into the house; a wooden threshold
      const inn = side[1].open && side[1].i < 0 ? -1 : 1, a = at(-g + 0.03, 0), hx = at(inn * (h - 0.05), -g + 0.05), w = d.w - 0.08, turn = Math.atan2(uz, ux) + (inn > 0 ? 0.22 : Math.PI - 0.22) + (r() - 0.5) * 0.4, c = [Math.cos(turn), Math.sin(turn)]; void a;
      for (let i = 0; i < 4; i++) { const m = (i + 0.5) / 4 * w; S.board(hx[0] + c[0] * m, y + headOf(d) / 2 - 0.02, hx[1] + c[1] * m, w / 4 - 0.008, headOf(d) - 0.1, 0.035, turn, WOOD, 0.62 + 0.12 * hash(i, cx)); }
      for (const q of [0.35, 1.35]) S.board(hx[0] + c[0] * w / 2 - c[1] * 0.03, y + q, hx[1] + c[1] * w / 2 + c[0] * 0.03, w - 0.04, 0.09, 0.03, turn, OLD, 0.6);
      S.lathe(hx[0], y - 0.01, hx[1], [[0.11, 0], [0.1, 0.05], [0.05, 0.055], [0.02, 0.03]], lin([178, 166, 146]), 0.7, { sides: 9, tile: 0.25 });
      const p = at(-inn * (h - 0.08), 0); S.board(p[0], y + 0.02, p[1], d.w, 0.09, 0.13, Math.atan2(nz, nx), OLD, 0.85);
    }
  }
  yield;
  // floors, and over the roofed rooms mats on poles; a pole runs through the wall and shows its end outside
  const rings = B.roofs.flatMap((f) => f.whole.flat());
  for (const [n, q] of B.rooms.entries()) {
    const y = Y[q.l], P = q.p; use(n); const rs = q.holes ? [P, ...q.holes] : [P], fy = y + 0.006 + (n % 3) * 0.001; if (q.open && !glow.some((g) => g.room === n)) M.flat(rs, fy, { coat: 0, raw: 0.95, ao: 0.9 }); else M.field(rs, fy, q.open ? 0.9 : 0.6, { coat: q.open ? 0 : 0.62 + 0.3 * hash(n, seed), raw: q.open ? 0.95 : 0.45, ao: q.open ? 0.9 : 1 }); if (q.open) { off(); continue; }
    const yc = y + B.H, [bx, bz, la, sb, an] = q.box, c = Math.cos(an), s = Math.sin(an); R.weave([P], yc, false, 0.9, 0.8, [196, 172, 126], an);
    const K = Math.max(1, Math.round(la / Z.poleGap)); for (let i = 0; i < K; i++) {
      const t = ((i + 0.5) / K - 0.5) * la + (hash(i, n) - 0.5) * 0.08, ox = bx + c * t, oz = bz + s * t, X = cross(P, ox, oz, -s, c), W = []; for (const g of rings) W.push(...cross(g, ox, oz, -s, c));
      for (let k = 0; k + 1 < X.length; k += 2) { let a = X[k] - 0.12, b = X[k + 1] + 0.12, ca = 0; for (const w of W) { if (w < X[k] && X[k] - w < 0.95 && (i & 1 || la < 2.4)) { a = w - 0.12 - hash(i, seed) * 0.12; ca |= 1; } if (w > X[k + 1] && w - X[k + 1] < 0.95 && !(i & 1)) { b = w + 0.12 + hash(seed, i) * 0.12; ca |= 2; } } const e = Z.pole * (0.85 + 0.35 * hash(i * 3, n)), yy = yc - e * 0.7; seg(S, [ox - s * a, yy, oz + c * a], [ox - s * b, yy, oz + c * b], [X[k], X[k + 1]], a, b, e, ca, plain);
        for (const [on, t, g] of [[ca & 1, a, 1], [ca & 2, b, -1]]) if (on && hash(ox + t, oz) < 0.4) { const w = t + g * (0.12 + hash(g > 0 ? i : seed, g > 0 ? seed : i) * 0.12), px = ox - s * w, pz = oz + c * w; stain(M, px, pz, -s * -g, c * -g, yy - 0.02, 0.5 + 0.7 * hash(oz, ox)); } } }
    off(); if ((n & 3) === 3) yield;
  }
  yield;
  for (const s of B.stairs) if (s.roof || s.y0 !== undefined) stair(M, B, s, base, solids);
  return { mud: M, stuff: S, reed: R, solids, glow };
}
// rain has run down the plaster under some of the pole ends
function stain(M, x, z, nx, nz, y, L) { const o = M.n, W = [-0.09, -0.03, 0.035, 0.1], H = [0.03, 0, -L * 0.45, -L], D = [[0.95, 0.72, 0.7, 0.95], [0.95, 0.62, 0.64, 0.95], [0.95, 0.78, 0.8, 0.95], [0.95, 0.94, 0.95, 0.95]]; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const w = W[i] * (1 - j * 0.14); M.v(x + nx * 0.016 - nz * w, y + H[j], z + nz * 0.016 + nx * w, nx, 0, nz, D[j][i]); } for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const q = o + j * 4 + i; M.I.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } }
function seg(S, a, b, [i0, i1], ta, tb, r, cap, plain) { const R0 = S.room;   // inside a room in its half light, outside in the sun
  const m = (t) => { const k = (t - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * k, a[1], a[2] + (b[2] - a[2]) * k]; }, sides = plain ? 4 : 6; S.pole(m(Math.max(ta, i0 - 0.05)), m(Math.min(tb, i1 + 0.05)), r, POLE, 1, { sides });
  S.room = null;
  if (cap & 1) S.pole(a, m(i0 - 0.05), r, POLE, 0.95, { sides, cap: 1 }); if (cap & 2) S.pole(m(i1 + 0.05), b, r, POLE, 0.95, { sides, cap: 2 }); S.room = R0;
}
// where the line o + t d cuts a ring: sorted t
function cross(g, ox, oz, dx, dz) { const T = []; for (let a = 0, b = g.length - 1; a < g.length; b = a++) { const px = g[b][0] - ox, pz = g[b][1] - oz, qx = g[a][0] - ox, qz = g[a][1] - oz, s0 = px * -dz + pz * dx, s1 = qx * -dz + qz * dx; if (s0 > 0 !== s1 > 0) { const k = s0 / (s0 - s1); T.push((px + (qx - px) * k) * dx + (pz + (qz - pz) * k) * dz); } } return T.sort((a, b) => a - b); }
export const rise = (B, s) => (s.roof ? B.H + Z.roof : s.y);
export function stair(M, B, s, base) {   // a solid flight against a wall
  const y0 = base + (s.y0 || 0), H = rise(B, s), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, nx = -uz, nz = ux, g = s.w / 2, n = Math.max(2, Math.round(H / (s.n && !s.roof ? H / s.n : Z.step))), at = (a, b) => [s.a[0] + ux * a + nx * b, s.a[1] + uz * a + nz * b], ao = s.dark ? 0.5 : 0.95;
  for (let i = 0; i < n; i++) { const a = i / n * L, b = (i + 1) / n * L, y = y0 + (i + 1) / n * H, yb = y - H / n, p = at(a, g), q = at(a, -g); M.wall(p[0], p[1], q[0], q[1], i ? yb - 0.01 : yb - 0.3, y, { ao, foot: 0.72, fine: false }); M.flat([[at(a - 0.012, -g), at(a - 0.012, g), at(b, g), at(b, -g)]], y, { ao }); for (const e of [1, -1]) { const c = at(a, e * g), d = at(b, e * g); if (e < 0) M.wall(c[0], c[1], d[0], d[1], y0 - 0.3, y, { ao: ao * 0.95, fine: false }); else M.wall(d[0], d[1], c[0], c[1], y0 - 0.3, y, { ao: ao * 0.95, fine: false }); } }
  if (s.head) { const e = at(L, g), f = at(L, -g); M.wall(f[0], f[1], e[0], e[1], y0 - 0.3, y0 + H, { ao, fine: false }); }
}
