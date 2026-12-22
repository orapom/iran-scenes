// The main stair (white-palace-014, 022, 058, 148): one flight of 23 risers from the hall between walls of grey-white marble to a
// landing under the tall west window, two return flights of 17 along both sides, a gallery at the first floor over the
// foot of the stair; marble steps with a dark green runner edged in red, a stepped marble string with cream balusters on carved brown
// feet and capitals under a marble rail; above a marble dado the walls are hung in ochre cloth. Tapestry and doors on the gallery wall.
import { whole } from '../../slices.js';
import { wallAt } from '../geo.js';
import { Room } from './soup.js';
import { H, ST, RISE, LAND_X, LAND_Y, GAL_X, GAL_Y, WINDOW } from './plan.js';
import { ZC } from '../plan.js';
import { C, door, frame } from './joinery.js';
import { cellUV } from './relief.js';
import { stairEnv, roomMaterials } from './index-light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-main-stair', name: { fa: 'پلکان اصلی کاخ سفید', en: 'White Palace: main stair' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 9.8, d: 8, h: 13.4 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (014, 022, 058, 092, 148)'], budget: { tris: 26000 },
};
const RUN = 1.02;      // half width of the lower runner
export function* stairHallSteps(M, Mhall) {
  const m = new Room(), r = new Room(), s = new Room(), w = new Room(), b = new Room(), k3 = new Room(), g = new Room(), dr = new Room(), pl = new Room(), F = ST.half, X = ST.x0, W0 = ST.w;
  const slabStep = (S, x0, x1, y, z0, z1, dir, edge) => { S.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]); };
  // a flight: n risers from (x, y) going dir (+1/-1 in x); steps between z0 and z1; runner between a and c
  const flight = (x, y, n, t, dir, z0, z1, a, c) => { for (let i = 0; i < n; i++) {
    const xr = x + dir * i * t, y0 = y + i * RISE, y1 = y0 + RISE, xn = xr + dir * t, last = i === n - 1; m.paint(0xf4ecd2); m.ao = 0.78;
    const face = (S, q, u0, u1, o) => { const X0 = xr - dir * o; if (dir < 0) S.quad([X0, y0, u1], [X0, y0, u0], [X0, y1 + o, u0], [X0, y1 + o, u1], [[u1, y0], [u0, y0], [u0, y1], [u1, y1]]); else S.quad([X0, y0, u0], [X0, y0, u1], [X0, y1 + o, u1], [X0, y1 + o, u0], [[u0, y0], [u1, y0], [u1, y1], [u0, y1]]); };
    face(m, 0, z0, z1, 0); m.ao = 1; if (!last) { m.box(Math.min(xr - dir * 0.03, xn), y1 - 0.035, z0, Math.max(xr - dir * 0.03, xn), y1, z1, 'zZ'); }
    const o = 0.012, band = 0.13; for (const [u0, u1, h] of [[a, a + band, 0x471820], [a + band, c - band, 0x122624], [c - band, c, 0x471820]]) { r.paint(h); r.ao = 0.7; face(r, 0, u0, u1, o); r.ao = 1; if (!last) { const p = xr - dir * 0.045, q = xn; r.quad([Math.min(p, q), y1 + o, u1], [Math.max(p, q), y1 + o, u1], [Math.max(p, q), y1 + o, u0], [Math.min(p, q), y1 + o, u0]); } }
    b.paint(0xb89a55); b.box(xr - dir * 0.02 - 0.008, y0 + 0.008, a - 0.06, xr - dir * 0.02 + 0.008, y0 + 0.024, c + 0.06);   // the stair rod
  } };
  yield; flight(H.x0, 0, ST.n1, ST.t1, -1, ZC - W0, ZC + W0, ZC - RUN, ZC + RUN);
  for (const k of [-1, 1]) { yield; const [a, c] = k > 0 ? [ZC + W0 + 0.02, ZC + F] : [ZC - F, ZC - W0 - 0.02]; yield; flight(LAND_X, LAND_Y, ST.n2, ST.t2, 1, a, c, (k > 0 ? ZC + W0 + ST.wall + 0.32 : ZC - F + 0.32), (k > 0 ? ZC + F - 0.32 : ZC - W0 - ST.wall - 0.32)); }
  // landing and gallery floors with their runners
  m.paint(0xf4ecd2); yield; m.quad([X, LAND_Y, ZC + F], [LAND_X, LAND_Y, ZC + F], [LAND_X, LAND_Y, ZC - F], [X, LAND_Y, ZC - F]); yield; m.quad([GAL_X, GAL_Y, ZC + F], [H.x0, GAL_Y, ZC + F], [H.x0, GAL_Y, ZC - F], [GAL_X, GAL_Y, ZC - F]);
  const rug = (x0, x1, z0, z1, y, h) => { r.paint(h); r.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]); }; yield; rug(X + 0.25, LAND_X + 0.045, ZC - F + 0.32, ZC + F - 0.32, LAND_Y + 0.011, 0x471820); yield; rug(X + 0.45, LAND_X - 0.15, ZC - F + 0.52, ZC + F - 0.52, LAND_Y + 0.014, 0x122624); yield; rug(GAL_X + 0.42, H.x0 - 0.35, ZC - F + 0.3, ZC + F - 0.3, GAL_Y + 0.011, 0x471820); yield; rug(GAL_X + 0.62, H.x0 - 0.55, ZC - F + 0.5, ZC + F - 0.5, GAL_Y + 0.014, 0x122624);
  // the walls of the lower flight: marble up to the stepped string of the upper ones, then the balustrade
  for (const k of [-1, 1]) { yield;
    const z = ZC + k * W0, zo = ZC + k * (W0 + ST.wall), q = (x0, x1, y0, y1) => (k > 0 ? w.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], [[x1, y0], [x0, y0], [x0, y1], [x1, y1]]) : w.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]])); w.paint(0xcfcabd);
    yield; q(GAL_X, H.x0, 0, GAL_Y - ST.slab);
    const n = ST.n2 - 1; for (let i = 0; i < n; i++) { yield; const x0 = LAND_X + i * ST.t2, y = LAND_Y + (i + 1) * RISE; yield; q(x0, x0 + ST.t2, 0, y); yield; m.box(x0 - 0.035, y - 0.03, Math.min(z - k * 0.045, zo + k * 0.02), x0 + ST.t2, y + 0.012, Math.max(z - k * 0.045, zo + k * 0.02)); yield; if (k > 0) m.quad([x0 - 0.0, y - RISE, z], [x0 - 0.0, y - RISE, zo], [x0, y, zo], [x0, y, z]); else m.quad([x0, y - RISE, zo], [x0, y - RISE, z], [x0, y, z], [x0, y, zo]);
      // one baluster a step: a square cream post, narrower upward, a carved brown foot and capital
      const cx = x0 + ST.t2 * 0.52, cz = ZC + k * (W0 + 0.13), hy = 0.74, bs = (y0, y1, a, c) => { b.quad([cx - a, y0, cz + a], [cx + a, y0, cz + a], [cx + c, y1, cz + c], [cx - c, y1, cz + c]); b.quad([cx + a, y0, cz - a], [cx - a, y0, cz - a], [cx - c, y1, cz - c], [cx + c, y1, cz - c]); b.quad([cx + a, y0, cz + a], [cx + a, y0, cz - a], [cx + c, y1, cz - c], [cx + c, y1, cz + c]); b.quad([cx - a, y0, cz - a], [cx - a, y0, cz + a], [cx - c, y1, cz + c], [cx - c, y1, cz - c]); };
      b.paint(0x5b3326); yield; bs(y + 0.012, y + 0.05, 0.068, 0.068); yield; bs(y + 0.05, y + 0.11, 0.06, 0.056); b.paint(0xe5dec2); yield; bs(y + 0.11, y + hy - 0.13, 0.05, 0.043); b.paint(0x5b3326); yield; bs(y + hy - 0.13, y + hy + 0.12, 0.044, 0.075); }
    // the rail: a pale marble top over a carved dark band, from the newel to the gallery
    const sl = RISE / ST.t2, ya = (x) => LAND_Y + RISE + (x - LAND_X - ST.t2 * 0.5) * sl + 0.80, x1 = GAL_X + 0.04, x0 = LAND_X + 0.02, zc = ZC + k * (W0 + 0.13);
    const bar = (S, h0, h1, hw, hex) => { S.paint(hex); const p = (x, y, zz) => [x, ya(x) + y, zc + zz]; S.quad(p(x0, h0, hw), p(x1, h0, hw), p(x1, h1, hw), p(x0, h1, hw)); S.quad(p(x1, h0, -hw), p(x0, h0, -hw), p(x0, h1, -hw), p(x1, h1, -hw)); S.quad(p(x0, h1, hw), p(x1, h1, hw), p(x1, h1, -hw), p(x0, h1, -hw)); S.quad(p(x0, h0, -hw), p(x1, h0, -hw), p(x1, h0, hw), p(x0, h0, hw)); }; yield; bar(b, 0, 0.1, 0.075, 0x4b2c22); yield; bar(m, 0.1, 0.17, 0.105, 0xffffff);
    // the newel: a panelled square post on a carved foot
    const nx = LAND_X - 0.13, N = (S, a, y0, y1, hex) => { S.paint(hex); S.box(nx - a, LAND_Y + y0, zc - a, nx + a, LAND_Y + y1, zc + a, 'y'); }; yield; N(m, 0.17, 0, 0.1, 0xffffff); yield; N(b, 0.15, 0.1, 0.17, 0x5b3326); yield; N(b, 0.13, 0.17, 0.86, 0xe5dec2); yield; N(b, 0.14, 0.86, 0.94, 0x4b2c22); yield; N(m, 0.155, 0.94, 1.02, 0xffffff); yield; N(m, 0.125, 1.02, 1.07, 0xffffff);
    // the outer walls: marble dado following the flight, ochre cloth above, a moulded cornice
    const zw = ZC + k * F, o = wallAt([0, zw], [0, -k]), u = (x) => (k > 0 ? -x : x), dado = (x) => 0.95 + (x < LAND_X ? LAND_Y : x > GAL_X ? GAL_Y : LAND_Y + ((x - LAND_X) / (GAL_X - LAND_X)) * (GAL_Y - LAND_Y)), pts = [X, LAND_X, GAL_X, H.x0];
    for (let i = 0; i < 3; i++) { yield; const A = pts[i], B = pts[i + 1], Q = (S, f0, f1, d) => { const c = [[A, f0(A)], [B, f0(B)], [B, f1(B)], [A, f1(A)]].map(([x, y]) => [x, y]); if (k > 0) c.reverse(); S.quad(...c.map(([x, y]) => o(u(x), y, d)), c); }; w.paint(0xcfcabd); yield; Q(w, () => 0, dado, 0.02); s.paint(0xe6dfcd); yield; Q(s, (x) => dado(x), (x) => dado(x) + 0.05, 0.045); k3.paint(0x97845c); yield; Q(k3, (x) => dado(x), () => ST.ceil - 0.5, 0); }
  }
  // the slab over the stair's foot, its face toward the landing, the gallery's balustrade
  const gz0 = ZC - W0, gz1 = ZC + W0; w.paint(0xcfcabd); yield; w.quad([GAL_X, GAL_Y - ST.slab, gz0], [GAL_X, GAL_Y - ST.slab, gz1], [GAL_X, GAL_Y + 0.01, gz1], [GAL_X, GAL_Y + 0.01, gz0], [[gz0, 0], [gz1, 0], [gz1, 0.72], [gz0, 0.72]]); s.paint(0xe9e4d8); yield; s.quad([GAL_X, GAL_Y - ST.slab, gz1], [H.x0, GAL_Y - ST.slab, gz1], [H.x0, GAL_Y - ST.slab, gz0], [GAL_X, GAL_Y - ST.slab, gz0]);
  s.paint(0xe9e4d8); yield; s.quad([H.x0, H.stairH, gz1], [H.x0, H.stairH, gz0], [H.x0, GAL_Y - ST.slab, gz0], [H.x0, GAL_Y - ST.slab, gz1]);
  for (let i = 0; i < 9; i++) { yield; const cz = gz0 + 0.05 + (i * (2 * W0 - 0.1)) / 8, cx = GAL_X + 0.12, y = GAL_Y; b.paint(0x5b3326); yield; b.box(cx - 0.065, y, cz - 0.065, cx + 0.065, y + 0.1, cz + 0.065); b.paint(0xe5dec2); yield; b.box(cx - 0.046, y + 0.1, cz - 0.046, cx + 0.046, y + 0.68, cz + 0.046); b.paint(0x5b3326); yield; b.box(cx - 0.065, y + 0.68, cz - 0.065, cx + 0.065, y + 0.82, cz + 0.065); }
  b.paint(0x4b2c22); yield; b.box(GAL_X + 0.045, GAL_Y + 0.82, gz0 - 0.13, GAL_X + 0.195, GAL_Y + 0.92, gz1 + 0.13); m.paint(0xf4ecd2); yield; m.box(GAL_X + 0.015, GAL_Y + 0.92, gz0 - 0.16, GAL_X + 0.225, GAL_Y + 0.99, gz1 + 0.16);
  // the wall over the gallery: two doors, a tapestry between them; the southern one stands open to the upper hall (126)
  const e = wallAt([H.x0, ZC], [-1, 0]); k3.paint(0x97845c); const D0 = 2.0, D1 = 3.7, dh = 3.4; const kp = (u0, u1, v0, v1) => k3.pane(e, u0, u1, v0, v1, 0); yield; kp(-F, -D1, GAL_Y, ST.ceil - 0.5); yield; kp(D1, F, GAL_Y, ST.ceil - 0.5); yield; kp(-D0, D0, GAL_Y, ST.ceil - 0.5); for (const k of [-1, 1]) { yield; yield; kp(Math.min(k * D0, k * D1), Math.max(k * D0, k * D1), GAL_Y + dh, ST.ceil - 0.5); const at = (u, v, d) => e(u + (k * (D0 + D1)) / 2, v + GAL_Y, d); yield; if (k < 0) door(s, at, D1 - D0, dh, { over: 0.55, depth: 0.05 }); else frame(s, at, -(D1 - D0) / 2 - 0.14, (D1 - D0) / 2 + 0.14, 0, dh + 0.14, 0.14, -0.01, 0.045, C.white); }
  w.paint(0xcfcabd); yield; w.pane(e, -D0 + 0.16, D0 - 0.16, GAL_Y, GAL_Y + 0.95, 0.02); s.paint(0xe6dfcd); yield; s.slab(e, -D0 + 0.16, D0 - 0.16, GAL_Y + 0.95, GAL_Y + 1.0, 0, 0.045);
  // the west wall: the window behind sheers, ochre curtains gathered at both sides
  const v = wallAt([X, ZC], [1, 0]), wh = WINDOW.half; k3.paint(0x97845c); yield; k3.pane(v, -F, -wh, LAND_Y, ST.ceil - 0.5, 0); yield; k3.pane(v, wh, F, LAND_Y, ST.ceil - 0.5, 0); yield; k3.pane(v, -wh, wh, LAND_Y, WINDOW.sill, 0); yield; k3.pane(v, -wh, wh, WINDOW.head, ST.ceil - 0.5, 0);
  s.paint(0x8a857a); g.paint(0xe9eef6); g.ao = 1; g.wash = 0.35; yield; g.pane(v, -3.0, 3.0, LAND_Y + 0.02, WINDOW.sill, 0.2); g.wash = 1; yield; g.pane(v, -3.0, -wh, WINDOW.sill, ST.ceil - 0.9, 0.2); yield; g.pane(v, wh, 3.0, WINDOW.sill, ST.ceil - 0.9, 0.2);
  // three lights, each with a high and a low pane; the bars show through the sheer as grey bands
  const bars = [-wh, -wh + 0.12, -0.8, -0.66, 0.66, 0.8, wh - 0.12, wh], rows = [WINDOW.sill, WINDOW.sill + 0.12, WINDOW.sill + 1.55, WINDOW.sill + 1.7, WINDOW.head - 1.75, WINDOW.head - 1.6, WINDOW.head - 0.1, WINDOW.head]; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { yield; g.wash = i % 2 === 0 || j % 2 === 0 ? -0.6 : 1.35; yield; g.pane(v, bars[i], bars[i + 1], rows[j], rows[j + 1], 0.2); } g.wash = 0.1; yield; g.pane(v, -wh, wh, WINDOW.head, ST.ceil - 0.9, 0.2);
  dr.paint(0x94794a); for (const k of [-1, 1]) for (let i = 0; i < 10; i++) { yield; const u0 = k * (2.1 + i * 0.175), u1 = k * (2.1 + (i + 1) * 0.175), z = (j) => 0.31 + 0.07 * Math.sin(j * 1.9); const [a, c, za, zb] = k > 0 ? [u0, u1, z(i), z(i + 1)] : [u1, u0, z(i + 1), z(i)]; yield; dr.quad(v(a, LAND_Y + 0.02, za), v(c, LAND_Y + 0.02, zb), v(c, ST.ceil - 0.62, zb), v(a, ST.ceil - 0.62, za), [[a, 0], [c, 0], [c, 5], [a, 5]]); } s.paint(0x9a8450); yield; s.slab(v, -3.9, 3.9, ST.ceil - 0.68, ST.ceil - 0.6, 0.16, 0.34);
  // cornice and ceiling with an ornament over the lamp
  pl.paint(0xe9e2d2); const q4 = [[X, ZC - F], [H.x0, ZC - F], [H.x0, ZC + F], [X, ZC + F]], d = 0.45, i4 = [[X + d, ZC - F + d], [H.x0 - d, ZC - F + d], [H.x0 - d, ZC + F - d], [X + d, ZC + F - d]], [e0, , e1] = cellUV('egg'); for (let a = 0; a < 4; a++) { yield; const c = (a + 1) % 4, L = Math.hypot(q4[c][0] - q4[a][0], q4[c][1] - q4[a][1]), n = Math.round(L / 0.62), P = (S, t, y) => [S[a][0] + (S[c][0] - S[a][0]) * t, y, S[a][1] + (S[c][1] - S[a][1]) * t]; for (let i = 0; i < n; i++) { yield; pl.quad(P(q4, i / n, ST.ceil - 0.5), P(q4, (i + 1) / n, ST.ceil - 0.5), P(i4, (i + 1) / n, ST.ceil), P(i4, i / n, ST.ceil), [[e0[0], e0[1]], [e1[0], e0[1]], [e1[0], e1[1]], [e0[0], e1[1]]]); } }
  s.paint(0xe9e2d2); yield; s.quad([X + d, ST.ceil, ZC - F + d], [H.x0 - d, ST.ceil, ZC - F + d], [H.x0 - d, ST.ceil, ZC + F - d], [X + d, ST.ceil, ZC + F - d]); const [l0, , l1] = cellUV('long', 2), ox = GAL_X - 1.3, oy = ST.ceil - 0.02; yield; pl.quad([ox - 0.8, oy, ZC - 1.6], [ox + 0.8, oy, ZC - 1.6], [ox + 0.8, oy, ZC + 1.6], [ox - 0.8, oy, ZC + 1.6], [[l0[0], l0[1]], [l0[0], l1[1]], [l1[0], l1[1]], [l1[0], l0[1]]]);
  const out = []; yield; out.push(m.mesh(M.marble, 'stair-steps')); yield; out.push(w.mesh(M.marble, 'stair-marble')); yield; out.push(r.mesh(M.cloth, 'stair-runner')); yield; out.push(s.mesh(M.paint, 'stair-trim')); yield; out.push(b.mesh(M.wood, 'stair-balusters')); yield; out.push(k3.mesh(M.cloth, 'stair-walls')); yield; out.push(g.mesh(M.glow, 'stair-window')); yield; out.push(dr.mesh(M.drape, 'stair-curtains')); yield; out.push(pl.mesh(M.plaster, 'stair-cornice')); return out;
}
export const stairHall = (M, Mhall) => whole(stairHallSteps(M, Mhall));
export function build() { const M = roomMaterials(stairEnv()); const L = stairHall(M), g = L[0]; for (const o of L.slice(1)) g.add(o); return g; }
