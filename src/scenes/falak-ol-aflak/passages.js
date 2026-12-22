// The ways through the castle: the vaulted lobby (hashti) behind the gate, the sunken ramp that turns from it up into
// the first court between its brick retaining wall and the building, with a timber balustrade; the open passage behind
// the south-east gateway, the vaulted corridor and the lane into the second court; the stair to the roof and the stair
// from the well room to the west hall. Heights: the gate -4.6, first court 0, second court +1.9, halls +2.6, roof +6.5.
import { Geo } from './geo.js';
import { S, G0, H } from './plan.js';
import { F2 } from './rooms-plan.js';
import { frameTo } from './rooms.js';
import { boxF } from './courts.js';
import { make as makeShell } from './shell.js';
import { panel, reveal } from './panel.js';

import { show, random } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/passages', name: { fa: 'هشتی، راه شیب‌دار، دالان و پله‌ها', en: 'Lobby, ramp, corridor and stairs' }, kind: 'building-part', place: 'falak-ol-aflak', made: 'code',
  size: { w: 44, d: 26, h: 11 }, sources: ['NOTES.md#the-plan', 'NOTES.md#the-passages'], budget: { tris: 16000 },
};
const cl = (v) => Math.min(1, Math.max(0, v));
export const rampH = (x, y) => H.gate + 1.6 * cl(((x - 127) * 13 + (y - 306) * 66) / (13 * 13 + 66 * 66)) + 3.0 * cl((x - 145) / 102);
export const laneH = (x, y) => (x < 311 && y < 440 ? 0.05 + 0.45 * cl((y - 392) / 44) : 0.5 + (H.court2 - 0.5) * cl((x - 312) / 70));

export function make({ gate }) {
  const wall = new Geo(), brick = new Geo(), floor = new Geo(), stone = new Geo(), wood = new Geo(), stair = new Geo(), T = 4;   // wall: indoor brick (its own light); brick: outdoor
  const day = (y0) => (u, y) => { const k = 0.72 + 0.24 * Math.min(1, Math.max(0, (y - y0) / 1.2)); return [k, k * 0.96, k * 0.92]; };
  const lampLit = (L) => (x, y, z, nx, ny, nz) => { let a = 0.13; for (const l of L) { const dx = l[0] - x, dy = l[1] - y, dz = l[2] - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 0.05; a += 1.35 * (0.35 + 0.65 * Math.max(0, (nx * dx + ny * dy + nz * dz) / d)) / (1 + d2 / 3); } a = Math.min(1.25, a); return [a, a * 0.83, a * 0.62]; };
  const quadGrid = (G, c, hf, nu, nv, col, tile = 2) => G.grid(nu, nv, (u, v) => {   // drawing corners a b c d (a->b along u, a->d along v), up
    const q = [0, 1].map((k) => (c[0][k] * (1 - u) + c[1][k] * u) * (1 - v) + (c[3][k] * (1 - u) + c[2][k] * u) * v), [x, z] = S(...q), y = G0 + hf(q[0], q[1]); return { p: [x, y, z], n: [0, 1, 0], uv: [q[0] / 7 / tile, q[1] / 7 / tile], c: typeof col === 'function' ? col(x, y, z, 0, 1, 0) : col };
  });
  const vault = (a, b, c, d, y0, spring, rise, lit, ribs) => {   // a->b along, a->d across (drawing corners); y0 + spring the springing
    const N = 14, len = Math.hypot(b[0] - a[0], b[1] - a[1]) / 7, at = (t, s, lo) => { const an = Math.PI * (1 - t), m = 0.5 + 0.5 * Math.cos(an) * (1 - lo), q = [0, 1].map((k) => (a[k] + (b[k] - a[k]) * s) * (1 - m) + (d[k] + (c[k] - d[k]) * s) * m), [x, z] = S(...q); return [x, G0 + y0(q[0], q[1]) + spring + Math.sin(an) * (rise - lo * 1.3), z, an]; };
    const p0 = S(...a), p1 = S(...d), w = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / w, uz = (p1[1] - p0[1]) / w;
    const turn = (() => { const p = at(0.4, 0.5, 0), q = at(0.6, 0.5, 0), r = at(0.4, 0.51, 0), n = [(q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])]; return n[1] < 0; })();   // seen from below
    const strip = (s0, s1, n, lo, k) => wall.grid(N, n, (u, v) => { const t = turn ? u : 1 - u, q = at(t, s0 + (s1 - s0) * v, lo), cx = -Math.cos(q[3]) * rise, sy = -Math.sin(q[3]) * w / 2, l = Math.hypot(cx, sy), nn = [ux * cx / l, sy / l, uz * cx / l]; return { p: q.slice(0, 3), n: nn, uv: [t * w * 1.25 / T, (s0 + (s1 - s0) * v) * len / T], c: lit(q[0], q[1], q[2], ...nn).map((e) => e * k) }; });
    strip(0, 1, Math.ceil(len), 0, 1); if (ribs) for (let i = 0; i <= ribs; i++) { const wr = 0.45 / len, s = Math.min(1 - wr / 2, Math.max(wr / 2, i / ribs)); strip(s - wr / 2, s + wr / 2, 1, 0.07, 1.12); }
  };
  const litWall = (lit, F) => (u, y) => lit(F.o[0] + F.r[0] * u, y, F.o[1] + F.r[1] * u, F.n[0], 0, F.n[1]);
  // ---------------------------------------------------------------- the lobby behind the gate
  {
    const A = [96, 282.5], B = [138.7, 270], C = [146, 291], D = [105, 305], y0 = G0 + H.gate, sp = 2.5, ri = 1.3, mid = [121, 287];
    const L = [[106, 287], [121, 283], [137, 279]].map((p) => { const [x, z] = S(...p); return [x, y0 + 2.9, z]; }), lit = lampLit(L);
    quadGrid(floor, [A, D, C, B], () => H.gate, 5, 8, lit);
    const Fa = frameTo(A, B, mid), Fb = frameTo(D, C, mid), Fl = frameTo(A, D, mid), Fr = frameTo(B, C, mid);
    // where the way in from the gate meets the lobby
    const gx = gate.F.o[0] + gate.F.r[0] * gate.c - gate.F.n[0] * 2.2, gz = gate.F.o[1] + gate.F.r[1] * gate.c - gate.F.n[1] * 2.2, ca = Math.min(Fa.len - 1.35, Math.max(1.35, (gx - Fa.o[0]) * Fa.r[0] + (gz - Fa.o[1]) * Fa.r[1]));
    const ha = { c: ca, w: 2.3, y: y0, h: 2.75, rise: 0.95 };
    panel(wall, Fa, 0, Fa.len, y0, y0 + sp + ri, [ha], litWall(lit, Fa), T, 0, 0.8);
    panel(wall, Fb, 0, Fb.len, y0, y0 + sp + 0.02, [{ c: 1.7, w: 1.55, y: y0, h: 2.35, rise: 0.6 }, { c: 4.75, w: 1.55, y: y0, h: 2.35, rise: 0.6 }], litWall(lit, Fb), T, 0, 0.8);
    panel(wall, Fl, 0, Fl.len, y0, y0 + sp + ri, [], litWall(lit, Fl), T, 0, 0.8); panel(wall, Fr, 0, Fr.len, y0, y0 + sp + ri, [], litWall(lit, Fr), T, 0, 0.8);
    vault(A, B, C, D, () => H.gate, sp, ri, lit, 3);
    // from the gate's reveal to the lobby: floor, two sides, a flat arch over
    const G = gate.F, e = (s) => [G.o[0] + G.r[0] * (gate.c + s * 1.15) - G.n[0] * 1.15, G.o[1] + G.r[1] * (gate.c + s * 1.15) - G.n[1] * 1.15], f = (s) => [Fa.o[0] + Fa.r[0] * (ca + s * 1.15), Fa.o[1] + Fa.r[1] * (ca + s * 1.15)];
    let g0 = e(-1), g1 = e(1), f0 = f(-1), f1 = f(1); if (Math.hypot(g0[0] - f0[0], g0[1] - f0[1]) + Math.hypot(g1[0] - f1[0], g1[1] - f1[1]) > Math.hypot(g0[0] - f1[0], g0[1] - f1[1]) + Math.hypot(g1[0] - f0[0], g1[1] - f0[1])) [f0, f1] = [f1, f0];
    const cx = (g0[0] + f1[0]) / 2, cz = (g0[1] + f1[1]) / 2;
    const face = (P, n, k) => { const nx = (P[1][1] - P[0][1]) * (P[2][2] - P[0][2]) - (P[1][2] - P[0][2]) * (P[2][1] - P[0][1]), ny = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]), nz = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0]); if (nx * n[0] + ny * n[1] + nz * n[2] < 0) P = [P[3], P[2], P[1], P[0]]; const q = [...P]; wall.setFrame({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }); wall.quad(...q, n, q.map((p) => [(p[0] + p[2]) / T, p[1] / T]), [k, k * 0.83, k * 0.62]); };
    for (const [a, b] of [[g0, f0], [g1, f1]]) { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l]; if (n[0] * (cx - mx) + n[2] * (cz - mz) < 0) n = n.map((v) => -v); face([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + 2.75, b[1]], [a[0], y0 + 2.75, a[1]]], n, 0.42); }
    face([[g0[0], y0 + 2.76, g0[1]], [g1[0], y0 + 2.76, g1[1]], [f1[0], y0 + 2.76, f1[1]], [f0[0], y0 + 2.76, f0[1]]], [0, -1, 0], 0.3);
    { const [cxg, czg] = [G.o[0] + G.r[0] * gate.c, G.o[1] + G.r[1] * gate.c]; const P = [[cxg - G.r[0] * 1.2 + G.n[0] * 0.8, czg - G.r[1] * 1.2 + G.n[1] * 0.8], [cxg + G.r[0] * 1.2 + G.n[0] * 0.8, czg + G.r[1] * 1.2 + G.n[1] * 0.8], f1, f0], q = Math.hypot(P[1][0] - P[2][0], P[1][1] - P[2][1]) < Math.hypot(P[1][0] - P[3][0], P[1][1] - P[3][1]) ? P : [P[0], P[1], P[3], P[2]];
      for (const w of [q, [q[3], q[2], q[1], q[0]]]) { const b = floor.vc; for (const p of w) { floor.p.push(p[0], y0 + 0.005, p[1]); floor.n.push(0, 1, 0); floor.uv.push(p[0] / 2, p[1] / 2); floor.c.push(0.6, 0.5, 0.38); } floor.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); floor.vc += 4; } }
    // two leaves of the timber gate, standing open against the sides
    for (const [a, b] of [[g0, f0], [g1, f1]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), Q = { o: a, r: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: [0, 0], len: l }; const n = [-Q.r[1], Q.r[0]], s = n[0] * (cx - a[0]) + n[1] * (cz - a[1]) > 0 ? 1 : -1; Q.n = n.map((v) => v * s); const W = Math.min(1.1, l); boxF(wood, Q, 0.02, W, y0 + 0.05, y0 + 2.3, 0.02, 0.09, [0.3, 0.19, 0.11]); for (let k = 0; k < 4; k++) boxF(wood, Q, 0.04, W - 0.02, y0 + 0.3 + k * 0.55, y0 + 0.37 + k * 0.55, 0.09, 0.115, [0.14, 0.11, 0.09]); }
    // the lobby's openings to the ramp and its front there
    const D2 = [107.2, 310], C2 = [150, 295.7], Fo = frameTo(D2, C2, [135, 340]), hs = [1.63, 4.68].map((c) => ({ c, w: 1.55, y: y0, h: 2.35, rise: 0.6 }));
    panel(brick, Fo, 0, Fo.len, y0 - 0.2, G0 + H.roofLow, [...hs, { c: 1.63, w: 1.0, y: G0 + 1.2, h: 2.0, rise: 0.4 }, { c: 4.68, w: 1.0, y: G0 + 1.2, h: 2.0, rise: 0.4 }].sort((p, q) => p.c - q.c).filter((h) => h.y < G0), day(y0), T, 0, 1.1);
    for (const h of hs) reveal(wall, Fo, h, 0.8, [0.42, 0.33, 0.23], T, 0, false);
    quadGrid(floor, [[105, 304], D2, C2, [146, 290]], () => H.gate + 0.004, 1, 5, [0.6, 0.48, 0.34]);
  }
  // ---------------------------------------------------------------- the ramp
  const RC = [0.9, 0.86, 0.8];
  quadGrid(floor, [[107, 309.5], [128, 388], [161, 360], [149, 295]], rampH, 14, 6, RC, 1.6); quadGrid(floor, [[161, 360], [161, 388], [250, 388], [250, 357]], rampH, 5, 16, RC, 1.6); quadGrid(floor, [[161, 360], [128, 388], [161, 388], [161, 387]], rampH, 6, 4, RC, 1.6);
  const rampWall = (a, b, q, y1, cap = false) => { const F = frameTo(a, b, q); panel(brick, F, 0, F.len, G0 - 4.75, y1, [], day(G0 - 4.6), T, 0, 1); if (cap) boxF(stone, F, 0, F.len, y1 - 0.02, y1 + 0.1, -0.34, 0.05, [0.95, 0.9, 0.82], 1.6); return F; };
  rampWall([106, 306], [126, 375], [150, 335], G0 + H.roofLow); rampWall([126, 375], [161, 388], [150, 366], G0 + H.roofLow);
  { const F = frameTo([149.7, 264], [149.7, 298], [170, 283]); panel(brick, F, 0, F.len, G0, G0 + H.roofLow, [], day(G0), T, 0, 1.1); }
  const balus = (a, b, q) => {   // a timber balustrade on the edge of the court: posts, two rails, slats
    const F = rampWall(a, b, q, G0 + 0.12, true), W = [0.42, 0.27, 0.15], n = Math.max(1, Math.round(F.len / 1.7));
    for (let i = 0; i <= n; i++) { const u = F.len * i / n; boxF(wood, F, u - 0.055, u + 0.055, G0 + 0.2, G0 + 1.22, -0.2, -0.09, W); }
    for (const [y, h] of [[0.36, 0.07], [1.08, 0.09]]) boxF(wood, F, 0, F.len, G0 + y, G0 + y + h, -0.18, -0.11, W); for (let u = 0.17; u < F.len; u += 0.17) boxF(wood, F, u - 0.02, u + 0.02, G0 + 0.42, G0 + 1.09, -0.16, -0.13, W.map((v) => v * 0.9));
  };
  balus([149.5, 297], [150, 316], [130, 306]); balus([150, 316], [161, 360], [135, 345]); balus([161, 360], [249, 357], [205, 378]);
  // ---------------------------------------------------------------- the open passage behind the south-east gateway
  const open = (a, b, q, y0, y1, holes = []) => { const F = frameTo(a, b, q); panel(brick, F, 0, F.len, y0, y1, holes, day(y0), T, 0, 1.1); return F; };
  quadGrid(floor, [[290, 387], [290, 445], [311, 445], [311, 387]], laneH, 8, 3, [0.92, 0.86, 0.78], 1.2);
  open([290, 395], [290, 445], [300, 420], G0, G0 + H.roofLow, [{ c: 2, w: 1.35, y: G0 + 0.12, h: 2.15, rise: 0.42 }]); open([290, 445], [311, 445], [300, 420], G0, G0 + H.roofLow);
  open([311, 395], [311, 427], [300, 420], G0, G0 + H.roof); open([311, 427], [311, 445], [300, 430], G0, G0 + H.roof, [{ c: 1.286, w: 2.3, y: G0 + 0.48, h: 2.95, rise: 1.0 }]);
  // ---------------------------------------------------------------- the vaulted corridor and the lane to the second court
  {
    const L = [[325, 436], [343, 436], [361, 436], [391, 432], [391, 412], [391, 395]].map((p) => { const [x, z] = S(...p); return [x, G0 + laneH(...p) + 2.5, z]; }), lit = lampLit(L), top = G0 + H.court2 + 4.0;
    quadGrid(floor, [[311, 427.5], [311, 445], [383, 445], [383, 427.5]], laneH, 3, 14, lit, 1.2); quadGrid(floor, [[383, 386], [383, 445], [400, 445], [400, 386]], laneH, 9, 3, lit, 1.2);
    const w = (a, b, q, y1, hs = [], y0 = G0 + 0.3) => { const F = frameTo(a, b, q); panel(wall, F, 0, F.len, y0, y1, hs, litWall(lit, F), T, 0, 0.9); };
    w([311, 427.5], [383, 427.5], [350, 436], top); w([311, 444], [383, 444], [350, 436], top);
    w([383, 387], [383, 427.5], [391, 410], top, [{ c: (403 - 387) / 7, w: 1.42, y: G0 + F2, h: 2.3, rise: 0.42 }]); w([400, 387], [400, 444], [391, 410], top); w([383, 444], [400, 444], [391, 410], top, [{ c: 6 / 7, w: 1.36, y: G0 + H.court2, h: 2.4, rise: 0.4 }]);
    vault([311, 427.5], [383, 427.5], [383, 444], [311, 444], laneH, 2.0, 0.95, lit, 5); vault([400, 387], [400, 444], [383, 444], [383, 387], () => H.court2, 3.0, 0.9, lit, 3);
    { const F = frameTo([383, 427.5], [383, 444], [400, 436]); panel(wall, F, 0, F.len, G0 + H.court2, top, [{ c: F.len / 2, w: F.len - 0.05, y: G0 + 1.8, h: 2.9, rise: 0.95 }], litWall(lit, F), T, 0, 0.9); }
    { const F = frameTo([383, 395], [383, 412], [391, 403]); for (let k = 0; k < 4; k++) boxF(stair, F, 0.45, 1.85, G0 + 1.85, G0 + H.court2 + (4 - k) * 0.175 - 0.003, k * 0.28, (k + 1) * 0.28, [0.62, 0.5, 0.36], 1.6); }
  }
  // ---------------------------------------------------------------- the stair to the roof: two flights side by side
  const steps = (G, a, b, half, h0, h1, n, col) => {   // treads from a to b (drawing points on the flight's middle line)
    const F = frameTo(a, b, [a[0] + 1000 * Math.sign(b[1] - a[1] || 1), a[1] + 1000 * Math.sign(a[0] - b[0] || 0)]), r = F.len / n;
    for (let i = 0; i < n; i++) boxF(G, F, i * r, F.len, G0 + h0 + (h1 - h0) * i / n - 0.001, G0 + h0 + (h1 - h0) * (i + 1) / n, -half, half, col, 1.6);
  };
  const mid = H.court2 + 2.3, SC = [0.72, 0.6, 0.46];
  steps(stair, [389, 449], [389, 473], 0.68, H.court2, mid, 13, SC); steps(stair, [399.7, 473], [399.7, 449], 0.66, mid, H.roof, 13, SC);
  { const F = frameTo([384, 473], [404.5, 473], [390, 490]); boxF(stair, F, 0, F.len, G0 + mid - 0.3, G0 + mid, 0, 1.45, SC, 1.6); }
  { const F = frameTo([384, 449], [404, 449], [390, 420]); boxF(stair, F, 0.02, 1.45, G0 + H.court2 - 0.1, G0 + H.court2 + 0.002, -0.05, 0.85, SC, 1.6); }
  { const L = [[394, 478], [394, 460]].map((p) => { const [x, z] = S(...p); return [x, G0 + 6.6, z]; }), lit = lampLit(L), yT = G0 + H.roof + 2.35, w = (a, b, q, y0 = G0 + 1.6, y1 = yT, hs = []) => { const F = frameTo(a, b, q); panel(wall, F, 0, F.len, y0, y1, hs, litWall(lit, F), T, 0, 0.9); };
    w([384, 449], [384, 483], [394, 465]); w([404.5, 449], [404.5, 483], [394, 465]); w([384, 483], [404.5, 483], [394, 465]); w([394.1, 449], [394.1, 473], [380, 460], G0 + 1.6, G0 + H.roof + 0.2); w([394.5, 449], [394.5, 473], [404, 460], G0 + mid, G0 + H.roof + 0.2);
    w([384, 449], [404.5, 449], [394, 465], G0 + 1.8, yT, [{ c: 5 / 7, w: 1.36, y: G0 + 1.85, h: 2.45, rise: 0.4 }, { c: 15.7 / 7, w: 1.3, y: G0 + H.roof - 0.02, h: 2.05, rise: 0.35 }]);
    for (const x of [384.2, 393.8]) w([x, 443.8], [x, 449.2], [389, 446], G0 + H.court2, G0 + H.court2 + 2.4); }
  // the stair from the well room up to the west hall, straight up from the portal (as in the evening photo of the first court)
  steps(stair, [299.5, 141], [299.5, 112], 1.1, 0.12, F2, 15, SC); { const F = frameTo([291.8, 112], [307.5, 112], [301, 90]); boxF(stair, F, 0, F.len, G0 + F2 - 0.35, G0 + F2, 0, 1.55, SC, 1.6); const uw = Math.hypot(F.o[0] - S(291.8, 112)[0], F.o[1] - S(291.8, 112)[1]) < 0.1 ? 0 : F.len - 0.06; for (const d of [0.03, 0.55, 1.05, 1.5]) boxF(wood, F, uw, uw + 0.06, G0 + F2, G0 + F2 + 0.95, d - 0.03, d + 0.03, [0.3, 0.2, 0.12]); for (const h of [0.45, 0.92]) boxF(wood, F, uw + 0.01, uw + 0.05, G0 + F2 + h, G0 + F2 + h + 0.06, 0, 1.53, [0.3, 0.2, 0.12]); }
  { const F = frameTo([291, 150], [308, 150], [300, 170]); boxF(stair, F, 0.15, F.len - 0.15, G0 - 0.1, G0 + 0.121, -0.2, 0.03, SC, 1.6); }   // the sill of the portal
  return { wall, brick, floor, stone, wood, stair };
}
// alone, for the part viewer
export function build() { return show(make({ gate: makeShell({ noise: () => 0.5, rnd: random() }).gate })); }
