// The Hadish's platform (part 6), 2.55 m over the courts east and west of it: a core of living rock, faced with fitted blocks. Today: the bedrock floor of the hall lies bare in
// great cracked slabs with the low round seats of its columns cut in it, the covered drain down its middle; the walls stand as two lines of base stones half a metre
// high with rubble between; great broken blocks lie where the windows stood. As built: the floor under a red plaster coat (analogy with the Tachara), the faces whole.
import { Mesh } from 'three';
import { HD, WALLS, FRAMES, COLS, KIND, WS, halfW, hadishGroup, yC, yF, yL } from './hadish-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { stone, ground, soil, casts, hook } from './hadish-stone.js';

// a face of fitted blocks in courses along a line: map (s, y, out)
export function courses(b, map, L, y0, y1, r, { C = false, hs = [0.62, 1.15], ls = [1.4, 3.4], fin = 0.35, top = null, back = 0.5 } = {}) {
  b.at(map); let y = y0, k = 0; while (y < y1 - 0.02) {
    let h = hs[0] + r() * (hs[1] - hs[0]); if (y1 - y - h < 0.4) h = y1 - y; let a = -r() * 1.2;
    while (a < L - 0.01) { const w = ls[0] + r() * (ls[1] - ls[0]), s0 = Math.max(0, a), s1 = L - a - w < 0.6 ? L : a + w, e = C ? 0.0015 : 0.005, id = r(), sh = C ? 0 : (r() - 0.6) * 0.02, last = y + h >= y1 - 0.02, t = last && top ? y + h - top((s0 + s1) / 2) : y + h;
      if (t > y + 0.1) { b.q([s0 + e, y + e, sh], [s1 - e, y + e, sh], [s1 - e, t - e, sh], [s0 + e, t - e, sh], [0, 0, 1], id, C ? 0.05 : fin * (0.4 + r())); if (last) b.q([s0 + e, t - e, sh], [s1 - e, t - e, sh], [s1 - e, t - e, -back], [s0 + e, t - e, -back], [0, 1, 0], id, C ? 0.1 : 0.6); for (const [x, o] of [[s0 + e, -1], [s1 - e, 1]]) b.q([x, y, sh], [x, t - e, sh], [x, t - e, -back], [x, y, -back], [o, 0, 0], id, 0.8); }
      a = s1; } b.q([0, y - 0.01, -0.03], [L, y - 0.01, -0.03], [L, y + h - (last_(y, h, y1) && top ? 0.4 : 0), -0.03], [0, y + h - (last_(y, h, y1) && top ? 0.4 : 0), -0.03], [0, 0, 1], 0.5, 1); y += h; k++;
  } b.at((s, yy, d) => [s, yy, d]); void k;
}
const last_ = (y, h, y1) => y + h >= y1 - 0.02;
// bedrock dressed flat: polygons between its natural joints, each at its own height (r a seeded random); hole(u, v): left out
export function rockFloor(b, [u0, u1, v0, v1], y, r, { cell = 2.5, gap = 0.035, lift = 0.05, hole = null, lost = 0.12, fin = 0.55 } = {}) {
  const nu = Math.max(1, Math.round((u1 - u0) / cell)), nv = Math.max(1, Math.round((v1 - v0) / cell)), P = [];
  for (let j = -1; j <= nv; j++) for (let i = -1; i <= nu; i++) P.push([u0 + (i + 0.5 + (r() - 0.5) * 0.9) * (u1 - u0) / nu, v0 + (j + 0.5 + (r() - 0.5) * 0.9) * (v1 - v0) / nv]);
  for (const c of P) {
    let Q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    for (const o of P) { const dx = o[0] - c[0], dz = o[1] - c[1], d = Math.hypot(dx, dz); if (o === c || d > cell * 3.2) continue; const nx = dx / d, nz = dz / d, lim = d / 2 - gap * (0.3 + 0.9 * vn(c[0] + o[0], c[1] + o[1], 2)), R = [];
      for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], a = (p[0] - c[0]) * nx + (p[1] - c[1]) * nz - lim, e = (q[0] - c[0]) * nx + (q[1] - c[1]) * nz - lim; if (a <= 0) R.push(p); if ((a < 0) !== (e < 0)) { const t = a / (a - e); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } Q = R; if (Q.length < 3) break; }
    if (Q.length < 3 || r() < lost) { r(); continue; } const cx = Q.reduce((s, q) => s + q[0], 0) / Q.length, cz = Q.reduce((s, q) => s + q[1], 0) / Q.length; if (hole && hole(cx, cz)) { r(); continue; }
    const id = r(), h = y + (vn(cx * 0.4, cz * 0.4, 7) - 0.55) * lift, H = (x, z) => h + 0.028 * (vn(x * 0.9, z * 0.9, 4) - 0.5) + 0.012 * (vn(x * 3.1, z * 3.1, 9) - 0.5);
    for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 0.35)), wob = (t) => { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, k = t > 0 && t < 1 ? 1 - 0.09 * vn(x * 1.9, z * 1.9, 3) - 0.035 * vn(x * 6, z * 6, 5) : 1; return [cx + (x - cx) * k, cz + (z - cz) * k]; };
      b.grid((s, t) => { const e = wob(Math.round(s * n) / n), x = cx + (e[0] - cx) * t, z = cz + (e[1] - cz) * t; return [x, H(x, z) - (t === 1 ? 0.014 : 0), z]; }, n, 4, [0, 1, 0], id, fin);
      b.grid((s, t) => { const e = wob(Math.round(s * n) / n); return [e[0], H(...e) - 0.014 - 0.12 * t, e[1]]; }, n, 1, [(p[0] + q[0]) / 2 - cx, 0, (p[1] + q[1]) / 2 - cz], id, 1); }
  }
}
// one wall's base today: a line of blocks along each face, rubble between, gaps where they are lost; cuts: where the frames stand
export function wallBase(b, w, cuts, y, r, { h = 0.5, lost = 0.2 } = {}) {
  const [u0, u1, v0, v1] = w.r, al = w.ax === 'u', a0 = al ? u0 : v0, a1 = al ? u1 : v1, c0 = al ? v0 : u0, c1 = al ? v1 : u1, T = c1 - c0, th = T > 1.2 ? 0.5 : T / 2 - 0.03;
  const bl = (p0, p1, q0, q1, y0, y1, o) => (al ? b.rock(p0, p1, y0, y1, q0, q1, o) : b.rock(q0, q1, y0, y1, p0, p1, o));
  for (const side of [0, 1]) for (const [x0, x1] of stretches(a0, a1, cuts)) { let a = x0; while (a < x1 - 0.3) { let L = 1.0 + r() * 2.2; if (x1 - a - L < 0.5) L = x1 - a; const gone = r() < lost, k = h * (0.9 + r() * 0.14) - (r() < 0.18 ? 0.16 : 0), id = r(), s = (r() - 0.5) * 0.05, q = side ? [c1 - th + s, c1 + s] : [c0 + s, c0 + th + s]; if (!gone) bl(a + 0.015, a + L - 0.015, ...q, y - 0.08, y + k, { id, fin: { all: 0.75, '+y': 0.9 }, amp: 0.045, wear: 0.035, step: 0.55, seed: a * 3 + c0 + side, fq: 1.5 }); a += L; } }
  if (T > 1.2) for (const [x0, x1] of stretches(a0, a1, cuts)) { const p = [x0 + 0.1, x1 - 0.1], q = [c0 + 0.35, c1 - 0.35]; if (p[1] - p[0] > 0.5) bl(...p, ...q, y - 0.05, y + h * 0.62, { id: 0.5, fin: 1.6, amp: 0.13, wear: 0.05, step: 0.5, seed: x0 + c0, fq: 2.4 }); }
}
const stretches = (a0, a1, cuts) => { let a = a0; const S = []; for (const [p, q] of [...cuts].sort((x, y) => x[0] - y[0])) { if (p - a > 0.4) S.push([a, p]); a = Math.max(a, q); } if (a1 - a > 0.4) S.push([a, a1]); return S; };
const BYID = new Map(FRAMES.map((f) => [f.id, f]));

export function hadishPlatform(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-platform'), r = rnd(6.31), b = new SB(), fl = new SB(), { W, n, s } = HD;
  // ---------------------------------------------------------------- the faces: east and west to the courts, the towers' north ends, the northern edge of the upper court
  const lose = C ? null : (q) => (vn(q * 0.35, 3, 1) > 0.62 ? 0.35 : 0.04);
  courses(b, (x, y, d) => [W + d, y, HD.edge - x], HD.edge - n, yC - 0.35, yF, r, { C, top: lose }); courses(b, (x, y, d) => [-W - d, y, n + x], HD.edge - n - 1.9, yC - 0.35, yF, r, { C, top: lose });
  courses(b, (x, y, d) => [W - x, y, n - d], W - HD.court + 0.3, yC - 0.35, yF, r, { C }); courses(b, (x, y, d) => [-HD.court + 0.3 - x, y, n - d], W - HD.court + 0.3, yC - 0.35, yF, r, { C });
  b.box(-W + 0.4, W - 0.4, yL - 0.4, yF - 0.14, n + 0.4, 15.9, { id: 0.5, fin: 1, skip: '-y' });   // the core under everything (its top hidden by the floor)
  // ---------------------------------------------------------------- the floor
  if (C) { const q = (u0, u1, v0, v1) => fl.q([u0, yF, v0], [u1, yF, v0], [u1, yF, v1], [u0, yF, v1], [0, 1, 0]); q(-W + 0.02, W - 0.02, n + 0.02, 15.14); }
  else {
    const onDrain = (u, v) => Math.abs(u - 0.15) < 0.55; void onDrain;
    rockFloor(b, [-13.1, 13.1, -13.1, 13.1], yF, r, { lost: 0.1 }); for (const k of [-1, 1]) { rockFloor(b, k > 0 ? [15.3, 26.2, -5.4, 5.5] : [-26.2, -15.3, -5.4, 5.5], yF, r, { cell: 2.1, lost: 0.22 }); rockFloor(b, k > 0 ? [15.3, 26.0, -13.6, -7.4] : [-26.0, -15.3, -13.6, -7.4], yF, r, { cell: 2.1, lost: 0.35 }); rockFloor(b, k > 0 ? [15, 26, -23.2, -16.9] : [-26, -15, -23.2, -16.9], yF - 0.03, r, { cell: 1.9, lost: 0.4 }); }
    // the round seats of the hall's columns
    for (const [u, v, w] of COLS) if (w === 'hall') { const R = 0.47 + r() * 0.03, h = yF + 0.045 + r() * 0.03, id = r(), q = r() * 9, bad = r() < 0.2 ? 0.2 : 0; b.grid((x, t) => { const a = x * 6.2832, e = R * (1 - bad * Math.max(0, vn(Math.cos(a) * 1.5 + q, Math.sin(a) * 1.5, 1) - 0.4) - (t === 1 ? 0 : 0)); return [u + Math.cos(a) * e * t, h - (t === 1 ? 0.012 : 0), v + Math.sin(a) * e * t]; }, 26, 3, [0, 1, 0], id, 0.35); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, c = (i + 1) / 26 * 6.2832, e = R * (1 - bad * Math.max(0, vn(Math.cos(a) * 1.5 + q, Math.sin(a) * 1.5, 1) - 0.4)), f = R * (1 - bad * Math.max(0, vn(Math.cos(c) * 1.5 + q, Math.sin(c) * 1.5, 1) - 0.4)); b.q([u + Math.cos(a) * e, h - 0.012, v + Math.sin(a) * e], [u + Math.cos(c) * f, h - 0.012, v + Math.sin(c) * f], [u + Math.cos(c) * (f + 0.015), yF - 0.08, v + Math.sin(c) * (f + 0.015)], [u + Math.cos(a) * (e + 0.015), yF - 0.08, v + Math.sin(a) * (e + 0.015)], [Math.cos(a), 0, Math.sin(a)], id, 0.8); } }
    // the drain's cover slabs, north to south down the middle
    for (let v = -13; v < 9.5;) { const L = 0.7 + r() * 1.1; if (r() > 0.2) b.rock(-0.32 + r() * 0.1, 0.5 + r() * 0.1, yF - 0.1, yF + 0.035 + r() * 0.02, v + 0.02, v + L - 0.02, { id: r(), fin: 0.7, amp: 0.02, wear: 0.025, step: 0.4, seed: v }); v += L; }
    // the walls' base courses, and the great blocks where windows and doorways stood
    for (const w of WALLS) { const cuts = (w.f || []).map((k) => BYID.get(k)).filter((f) => f.k !== 'W' || f.now !== 'gone').map((f) => { const e = halfW(f.k) + 0.03; return [f.c - e, f.c + e]; }); const [u0, u1, v0, v1] = w.r, outer = Math.abs(u0) > 27 || Math.abs(u1) > 27, low = v1 < -13.8 && Math.abs(u0 + u1) / 2 > 14.9;
      wallBase(b, w, [...cuts, ...(w.o || []).map(([c, x]) => [c - x / 2, c + x / 2]), ...(w.f || []).map((k) => BYID.get(k)).filter((f) => f.now === 'gone' && f.k !== 'W').map((f) => [f.c - 1.3, f.c + 1.3])], yF, r, { h: low ? 0.34 : 0.5, lost: low ? 0.62 : outer ? 0.4 : 0.14 }); }
    for (const f of FRAMES) if (f.now === 'gone' && f.k === 'W' && r() < 0.72) { const e = 0.6 + r() * 0.35, d = f.T * (0.3 + r() * 0.15), h = 0.62 + r() * r() * 0.75, sh = (r() - 0.5) * 0.5, p = [f.c - e + sh, f.c + e + sh, yF - 0.05, yF + h, f.t - d, f.t + d], o = { id: r(), fin: { all: 1.4, '+y': r() < 0.5 ? 0.6 : 1.7, '+d': 0.6, '-d': 0.6 }, amp: 0.13, wear: 0.06, step: 0.3, seed: f.c + f.t, fq: 1.3 }; f.ax === 'u' ? b.rock(...p, o) : b.rock(p[4], p[5], p[2], p[3], p[0], p[1], o); }
    // stones fallen about: photographs, by place and size
    for (const [u, v, a, c, h] of [[-6.4, -11.9, 0.6, 0.42, 0.5], [-9.1, -11.5, 0.85, 0.6, 0.85], [-10.8, -10.9, 0.4, 0.3, 0.3], [4.6, -11.6, 0.7, 0.5, 0.6], [10.9, -10.6, 0.5, 0.35, 0.4], [-11.6, 3.4, 0.7, 0.5, 0.6], [11.4, 2.6, 0.6, 0.8, 0.75], [-16.9, -3.6, 0.7, 0.5, 0.55], [17.8, 2.8, 0.8, 0.55, 0.6], [9.4, -16.8, 0.8, 0.5, 0.6], [5.2, -16.5, 0.45, 0.35, 0.3], [-3.8, -17.2, 0.6, 0.4, 0.45], [-19.5, -18.8, 1.1, 0.7, 0.7], [-23.6, -20.1, 0.9, 0.6, 0.5], [20.3, -19.2, 1.0, 0.8, 0.65], [24.2, -21.4, 0.8, 0.5, 0.45], [-12.0, -21.5, 0.6, 0.5, 0.5], [16.5, -21.0, 0.7, 0.6, 0.5], [7.4, 11.2, 0.5, 0.4, 0.45], [-3.1, 11.6, 0.6, 0.35, 0.35]]) b.rock(u - a, u + a, yF - 0.06, yF + h, v - c, v + c, { id: r(), fin: 1.45, amp: 0.13, wear: 0.05, step: 0.24, seed: u + v, fq: 1.7 });
    // the ground between the rocks: gravel and spring grass
    fl.grid((p, q) => { const u = -W + 0.6 + (2 * W - 1.2) * p, v = n + 0.5 + (15.9 - n - 0.5) * q; return [u, yF - 0.075 + 0.05 * (vn(u * 0.4, v * 0.4, 1) - 0.5) + 0.02 * (vn(u * 1.3, v * 1.3, 2) - 0.5), v]; }, 62, 48, [0, 1, 0], 0.5, 0);
  }
  const m = new Mesh(b.build(), stone({ fresh: C, seed: 2.9 })); m.name = 'hadish-stones'; casts(m); hook(m); g.add(m);
  const q = new Mesh(fl.build(), C ? ground('plaster', { foot: -50, top: 90, color: 0xc8735a, roughness: 0.7 }) : soil()); q.name = 'hadish-floor'; hook(q); g.add(q);
  site.userData = { tris: b.tris + fl.tris }; void KIND; void WS; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-platform', name: { fa: 'صفهٔ هدیش', en: 'The Hadish\'s platform' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 56.2, d: 45.1, h: 4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 200000 },
};
export function build(ctx = {}) { return hadishPlatform(ctx.era); }
