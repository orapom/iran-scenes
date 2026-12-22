// The White Palace's walls above the basement: white stone facing on every side, the flat pilaster strips between the
// wings' windows, the sunk panels of the garden front, the ledge over the basement and the three fine grooves under the
// eave. The entrance and garden sides are measured (plan.js); the north side's window row is read from the one photo
// that shows it (white-palace-264: spacing ±0.3 m); on the west side only the end windows seen aslant in the same photo
// are set, and the rest is left plain (PARTS.md).
import { Shape, Path, ShapeGeometry } from 'three';
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, ZC, XW, XC, XB, XR, ZN, ZS, ZC0, ZC1, ZR0, ZR1, GZ, GX0, GX1, GZW, LEDGE, LEDGE_H, SOFFIT, BOX, UP, LOW, WING_S, WING_N, GARDEN_WIN, RETURN_WIN, ARCHES, ARCH_SILL, SPRING, LOG } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-walls', name: { fa: 'دیوارهای کاخ سفید', en: 'White Palace: walls' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 55, d: 55, h: 15.5 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (082, 117, 161, 166, 167, 264)'], budget: { tris: 9000 },
};

export const REVEAL = 0.24;
// the main stair's tall window in the west recess, seen only from inside (white-palace-014, 092, 149): its size is a guess (D)
export const STAIR_WIN = { half: 2.2, sill: 4.5, head: 11.1 };
// the north side's windows: seen aslant in white-palace-264, placed by the rooms behind them, solved from inside (rooms/plan.js): two at the
// north-west corner, the office's three, the great waiting hall's five
export const NORTH_X = [-19.8, -17.0, -14.25, -11.3, -8.35, 3.8, 6.78, 9.75, 12.73, 15.7];
export const NORTH_UP = [-5.55, -2.59, 0.37];                        // above the annex only: three more of the state dining hall's eight (white-palace-036, 177)
export const ANNEX = { x0: -7.2, x1: 2.02, d: 3.95, win: 2.96 };     // the outer end of the small reception hall; win: its windows' spacing
// the lift lobby's window (from inside, p059tlo 41:35) and, upstairs, the one over the back stair (57VgO 30:27), each with its twin on the other floor and side (D)
export const WEST_Z = [ZN + 2.4, -15.6, GZW - 2.4, GZW - 7.4, 3.75];
// every window of the building: { at: [x, z], n: [nx, nz], row: 'up' | 'low', w }
export const WINDOWS = [];
for (const [row] of [['up'], ['low']]) {
  for (const z of [...WING_S, ...WING_N]) WINDOWS.push({ at: [XW, z], n: [1, 0], row });
  WINDOWS.push({ at: [GARDEN_WIN.east, ZS], n: [0, 1], row }, { at: [GARDEN_WIN.west, GZW], n: [0, 1], row });
  WINDOWS.push({ at: [GX1, 17.7], n: [1, 0], row });                       // the garden bay's east return (white-palace-161)
  for (const x of NORTH_X) WINDOWS.push({ at: [x, ZN], n: [0, -1], row });
  for (const z of WEST_Z) WINDOWS.push({ at: [XB, z], n: [-1, 0], row });
}
for (const x of NORTH_UP) WINDOWS.push({ at: [x, ZN], n: [0, -1], row: 'up' });
WINDOWS.push({ at: [RETURN_WIN, ZC1], n: [0, 1], row: 'up' }, { at: [RETURN_WIN, ZC0], n: [0, -1], row: 'up' });
export const winSize = (w) => { const R = w.row === 'up' ? UP : LOW; return { v0: R.sill, v1: R.head, w: R.w }; };
const holesOn = (A, B, n) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
  return WINDOWS.filter((w) => w.n[0] === n[0] && w.n[1] === n[1] && Math.abs((w.at[0] - A[0]) * n[0] + (w.at[1] - A[1]) * n[1]) < 0.02)
    .map((w) => { const u = (w.at[0] - A[0]) * d[0] + (w.at[1] - A[1]) * d[1], s = winSize(w); return { u0: u - s.w / 2, u1: u + s.w / 2, v0: s.v0, v1: s.v1, reveal: REVEAL }; }).filter((h) => h.u0 > 0 && h.u1 < L); };

export function build() {
  const M = materials(), g = placed('white-palace-walls'), s = new Soup(), y0 = LEDGE, y1 = SOFFIT;
  const face = (A, B, n, lo = y0, extra = []) => s.wall(A, B, lo, y1, [...holesOn(A, B, n), ...extra]);
  // the entrance front's wings and the ends of the centre bay
  face([XW, ZS], [XW, ZC1], [1, 0]); face([XW, ZC0], [XW, ZN], [1, 0]);
  s.wall([XW, ZC1], [XC, ZC1], BOX, y1, [{ u0: RETURN_WIN - XW - 0.72, u1: RETURN_WIN - XW + 0.72, v0: UP.sill, v1: UP.head, reveal: REVEAL }]);
  s.wall([XC, ZC0], [XW, ZC0], BOX, y1, [{ u0: XC - RETURN_WIN - 0.72, u1: XC - RETURN_WIN + 0.72, v0: UP.sill, v1: UP.head, reveal: REVEAL }]);
  // the garden front
  face([GX1, ZS], [XW, ZS], [0, 1]); face([GX1, GZ], [GX1, ZS], [1, 0]); face([XB, GZW], [GX0, GZW], [0, 1]); face([GX0, GZW], [GX0, GZ], [-1, 0]);
  const pan = [[-13.34, -12.21], [7.05, 8.18]].map(([a, b]) => ({ u0: a - GX0, u1: b - GX0, v0: 1.97, v1: 11.9, reveal: 0.13 }));
  s.wall([GX0, GZ], [GX1, GZ], y0, y1, [...pan, { u0: LOG.x0 - GX0, u1: LOG.x1 - GX0, v0: y0, v1: LOG.open1 }, { u0: LOG.x0 - GX0, u1: LOG.x1 - GX0, v0: LOG.open1 + 0.82, v1: LOG.open2 }]);
  for (const h of pan) s.quad([GX0 + h.u0, h.v0, GZ - 0.13], [GX0 + h.u1, h.v0, GZ - 0.13], [GX0 + h.u1, h.v1, GZ - 0.13], [GX0 + h.u0, h.v1, GZ - 0.13]);
  // the north and west sides
  face([XW, ZN], [XB, ZN], [0, -1], y0, [{ u0: XW - ANNEX.x1 + 0.5, u1: XW - ANNEX.x0 - 0.5, v0: y0, v1: 6.4 }]);   /* open to the reception hall, inside the annex */ face([XB, ZN], [XB, ZR0], [-1, 0]); s.wall([XB, ZR0], [XR, ZR0], y0, y1); s.wall([XR, ZR0], [XR, ZR1], y0, y1, [{ u0: ZC - STAIR_WIN.half - ZR0, u1: ZC + STAIR_WIN.half - ZR0, v0: STAIR_WIN.sill, v1: STAIR_WIN.head, reveal: 0.3 }]); s.wall([XR, ZR1], [XB, ZR1], y0, y1); face([XB, ZR1], [XB, GZW], [-1, 0]);
  // the centre bay's box above the porch: its face with the three arched openings
  const sh = new Shape([[ZC1, BOX], [ZC0, BOX], [ZC0, y1], [ZC1, y1]].map(([z, y]) => ({ x: -z, y })));
  for (const a of ARCHES) { const h = new Path(), c = -a.c; h.moveTo(c - a.r, ARCH_SILL); h.lineTo(c - a.r, SPRING); h.absarc(c, SPRING, a.r, Math.PI, 0, true); h.lineTo(c + a.r, ARCH_SILL); h.closePath(); sh.holes.push(h); }
  const fg = new ShapeGeometry(sh, 40), P = fg.attributes.position, I = fg.index.array, V = (i) => [XC, P.getY(i), -P.getX(i)], W = (i) => [P.getX(i), P.getY(i)];
  for (let i = 0; i < I.length; i += 3) s.tri(V(I[i]), V(I[i + 1]), V(I[i + 2]), W(I[i]), W(I[i + 1]), W(I[i + 2]), [1, 0, 0]);
  s.ao = 0.7; for (const a of ARCHES) {   // the deep reveals of the arches
    const D = 0.42, seg = 32, pts = [[a.c + a.r, ARCH_SILL], ...Array.from({ length: seg + 1 }, (_, i) => { const t = (i / seg) * Math.PI; return [a.c + a.r * Math.cos(t), SPRING + a.r * Math.sin(t)]; }), [a.c - a.r, ARCH_SILL]];
    for (let i = 0; i < pts.length - 1; i++) { const [z0, v0] = pts[i], [z1, v1] = pts[i + 1]; s.quad([XC, v0, z0], [XC - D, v0, z0], [XC - D, v1, z1], [XC, v1, z1], [[D, v0], [0, v0], [0, v1], [D, v1]]); }
  }
  s.ao = 1; g.add(s.mesh(M.white, 'wp-walls'));

  // pilaster strips on the entrance wings: 1.05 m wide, 20 cm proud, each with a lower narrow slip down both sides
  const t = new Soup(), strip = (z, w = 1.05) => { t.box(XW - 0.02, y0, z - w / 2, XW + 0.2, 12.95, z + w / 2, 'xy'); t.ao = 0.7; t.box(XW - 0.02, y0, z - w / 2 - 0.13, XW + 0.085, 12.72, z + w / 2 + 0.13, 'xy'); t.ao = 1; };
  for (const W of [WING_S, WING_N]) for (let i = 0; i < 3; i++) strip((W[i] + W[i + 1]) / 2);
  strip(ZS - 0.42, 0.62); strip(ZN + 0.42, 0.62); strip(ZC1 + 0.16, 0.2); strip(ZC0 - 0.16, 0.2);
  g.add(t.mesh(M.white, 'wp-strips'));

  // the ledge over the basement, and the grooves and cove under the eave
  const m = new Soup();
  m.sweep([[XW, ZC1], [XW, ZS], [GX1, ZS], [GX1, GZ], [LOG.x1 + 0.9, GZ]], [[0, LEDGE - LEDGE_H], [0.1, LEDGE - LEDGE_H], [0.1, LEDGE - 0.05], [0.05, LEDGE], [0, LEDGE + 0.02]], false, true);
  m.sweep([[LOG.x0 - 0.9, GZ], [GX0, GZ], [GX0, GZW], [XB, GZW], [XB, ZR1], [XR, ZR1], [XR, ZR0], [XB, ZR0], [XB, ZN], [XW, ZN], [XW, ZC0]], [[0, LEDGE - LEDGE_H], [0.1, LEDGE - LEDGE_H], [0.1, LEDGE - 0.05], [0.05, LEDGE], [0, LEDGE + 0.02]], false, true);
  const G = (y) => [[0, y], [0.035, y + 0.01], [0.035, y + 0.1], [0, y + 0.115]];
  for (const y of [13.24, 13.42, 13.6]) m.sweep(OUTLINE, G(y));
  m.ao = 0.75; m.sweep(OUTLINE, [[0, 13.98], [0.05, 14.0], [0.05, 14.12], [0.1, 14.2], [0.2, 14.34], [0.2, 14.44], [0.26, 14.46], [0.26, SOFFIT]]);
  m.ao = 1;
  // stone sills under every window
  for (const w of WINDOWS) { const q = winSize(w), hw = (w.at[0] === RETURN_WIN ? 0.72 : q.w / 2) + 0.1, [nx, nz] = w.n, tx = -nz, tz = nx, y = q.v0;
    const c = (u, d) => [w.at[0] + tx * u + nx * d, w.at[1] + tz * u + nz * d], [a, b, e, f] = [c(-hw, -0.24), c(hw, -0.24), c(hw, 0.09), c(-hw, 0.09)];
    m.box(Math.min(a[0], e[0], b[0], f[0]), y - 0.1, Math.min(a[1], e[1], b[1], f[1]), Math.max(a[0], e[0], b[0], f[0]), y + 0.015, Math.max(a[1], e[1], b[1], f[1])); }
  g.add(m.mesh(M.trim, 'wp-mouldings'));
  return g;
}
