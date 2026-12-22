// The great room of the upper castle, with its anteroom and the library. Known: the biggest room on the survey plan is about
// 15 x 9.5 m; sky-blue and turquoise glazed tile, carved brick and plaster were found in the dig; horizontal timbers in
// the walls; and a chronicle of 1256 tells of the library with its books, armillary spheres, astrolabes and other
// instruments of the stars. Invented: that the room stood here and was a columned hall, its height, the furnishings, and
// which room the library was. No inscription is shown: none is known.
import { alone, KIND } from './chamber.js';
import { HALL as B } from './plan.js';

export const meta = {
  id: 'alamut-castle/hall', name: { fa: 'تالار بزرگ و کتابخانه', en: 'Great room and library' }, kind: 'building', place: 'alamut-castle', made: 'code',
  size: { w: 23.2, d: 16.2, h: 20 }, sources: ['places/alamut-castle/NOTES.md#plan', 'places/alamut-castle/NOTES.md#library'], budget: { tris: 90000 },
};
export function buildHall({ H, R, r }) {
  const y = B.y, t = B.th, X0 = B.x0 + t, X1 = B.x1 - t, Z0 = B.z0 + t, Z1 = B.z1 - t, wood = [0.21, 0.125, 0.07], plaster = [0.78, 0.73, 0.64], blue = [0.07, 0.3, 0.42];
  const gx0 = X1 - 15, gz0 = Z1 - 9.5, az1 = gz0 - 0.9, lx1 = gx0 - 0.9, dc = -119, hy = 10.8;
  const wins = [-126, -121.6, -115.4].map((u) => ({ side: 's', u, w: 1.1, h: 1.9, y: 8.5 }));
  const lwin = [{ side: 'w', u: -664.5, w: 0.9, h: 1.7, y: 1.5 }, { side: 'w', u: -668.5, w: 0.9, h: 1.7, y: 1.5 }];
  H.shell(B, { open: [{ side: 'n', u: dc, w: 1.9, h: 3.1, y: 0 }, { side: 'n', u: -131, w: 0.9, h: 1.7, y: 1.5 }, ...wins, ...lwin], tone: [1.16, 1.02, 0.9], leg: 12, wear: 0.9 });
  // the anteroom behind the north door
  const ante = H.room({ x0: gx0, x1: X1, z0: Z0, z1: az1, y, h: 3.6, wall: plaster, dado: { h: 1, col: [0.64, 0.47, 0.34], kind: KIND.brick }, beams: 'z', lamps: [[gx0 + 4, y + 2.1, Z0 + 0.3, 2.4], [X1 - 2, y + 2.1, Z0 + 0.3, 2.4]],
    open: [{ side: 'n', u: dc, w: 1.9, h: 3.1, to: B.z0, s: 2 }, { side: 's', u: dc, w: 1.8, h: 3, to: gz0, s: 0.2 }] });
  for (const L of ante.lamps) { H.box(ante, L[0] - 0.15, L[0] + 0.15, L[1] - 0.12, L[1] - 0.06, Z0, Z0 + 0.42, wood, KIND.wood, { under: true }); H.lampAt(ante, L[0], L[1] - 0.06, L[2]); }
  H.box(ante, gx0, gx0 + 5.4, y, y + 0.42, az1 - 0.6, az1, [0.64, 0.47, 0.34], KIND.brick); H.carpet(ante, X1 - 9.5, X1 - 0.8, Z0 + 0.5, az1 - 0.3, y, [0.26, 0.09, 0.07]);

  // the great room: two rows of timber columns, a sky-blue tile band over a brick dado, windows high over the curtain
  const lamps = []; const cols = [];
  for (const x of [gx0 + 3, gx0 + 7.5, gx0 + 12]) for (const z of [gz0 + 2.9, Z1 - 2.9]) { cols.push([x, z]); lamps.push([x + 0.36, y + 2.35, z, 4]); }
  const g = H.room({ x0: gx0, x1: X1, z0: gz0, z1: Z1, y, h: hy, wall: plaster, dado: { h: 1.2, col: [0.64, 0.47, 0.34], kind: KIND.brick }, beams: 'z', floor: [0.5, 0.42, 0.34], lamps,
    open: [{ side: 'n', u: dc, w: 1.8, h: 3, cut: false, s: 0.4 }, { side: 'w', u: -663.2, w: 1.4, h: 2.7, to: lx1, s: 0.2 }, ...wins.map((o) => ({ ...o, to: B.z1, s: 9 }))] });
  const band = (rm, x0, x1, z0, z1, ya, yb, gaps) => {   // the tile band round a room, broken at the doors
    const run = (ax, at, n, a, b, gs) => { let s = a; for (const [g0, g1] of [...gs, [b, b]]) { if (g0 > s) { const p = (u, yy) => (ax === 'x' ? [u, yy, at + n * 0.02] : [at + n * 0.02, yy, u]); H.quad(rm, [p(s, ya), p(g0, ya), p(g0, yb), p(s, yb)], ax === 'x' ? [0, 0, n] : [n, 0, 0], blue, KIND.tile, null, 0.7); } s = g1; } };
    run('x', z0, 1, x0, x1, gaps.n || []); run('x', z1, -1, x0, x1, gaps.s || []); run('z', x0, 1, z0, z1, gaps.w || []); run('z', x1, -1, z0, z1, gaps.e || []);
  };
  band(g, gx0, X1, gz0, Z1, y + 1.2, y + 1.68, { n: [[dc - 0.9, dc + 0.9]], w: [[-663.9, -662.5]] });
  band(g, gx0, X1, gz0, Z1, y + 7.4, y + 7.7, {});
  for (const [x, z] of cols) {
    H.lathe(g, x, z, y, [[0.34, 0], [0.34, 0.16], [0.25, 0.24], [0.27, 0.34], [0.2, 0.42]], [0.6, 0.54, 0.46], KIND.plaster, 10);
    H.lathe(g, x, z, y, [[0.2, 0.42], [0.215, 2.5], [0.19, hy - 1.3], [0.26, hy - 1.1], [0.2, hy - 1.0]], wood, KIND.wood, 10);
    H.box(g, x - 0.75, x + 0.75, y + hy - 0.72, y + hy - 0.5, z - 0.17, z + 0.17, wood, KIND.wood, { under: true }); H.box(g, x - 0.42, x + 0.42, y + hy - 1.0, y + hy - 0.72, z - 0.2, z + 0.2, wood, KIND.wood, { under: true });
    H.box(g, x + 0.14, x + 0.46, y + 2.23, y + 2.29, z - 0.06, z + 0.06, [0.08, 0.07, 0.06], KIND.metal, { under: true }); H.lampAt(g, x + 0.36, y + 2.29, z);
  }
  for (const z of [gz0 + 2.9, Z1 - 2.9]) H.box(g, gx0, X1, y + hy - 0.5, y + hy - 0.2, z - 0.16, z + 0.16, wood, KIND.wood, { under: true });
  // tie timbers let into the walls, as the survey saw in the castle's masonry
  for (const yy of [4.6, 7.0]) { H.box(g, gx0, X1, y + yy, y + yy + 0.16, gz0, gz0 + 0.03, wood, KIND.wood); H.box(g, gx0, X1, y + yy, y + yy + 0.16, Z1 - 0.03, Z1, wood, KIND.wood); H.box(g, X1 - 0.03, X1, y + yy, y + yy + 0.16, gz0, Z1, wood, KIND.wood); H.box(g, gx0, gx0 + 0.03, y + yy, y + yy + 0.16, gz0, Z1, wood, KIND.wood); }
  // the raised end with its carpet and cushions, carpets down the middle, low trays
  H.box(g, X1 - 2.8, X1, y, y + 0.32, gz0 + 1.6, Z1 - 1.6, [0.64, 0.47, 0.34], KIND.brick); H.carpet(g, X1 - 2.7, X1 - 0.1, gz0 + 1.7, Z1 - 1.7, y + 0.32, [0.36, 0.07, 0.05]);
  for (let k = 0; k < 5; k++) { const z = gz0 + 2.4 + k * 1.02; H.box(g, X1 - 0.42, X1 - 0.12, y + 0.34, y + 0.82, z, z + 0.88, k % 2 ? [0.34, 0.09, 0.06] : [0.08, 0.13, 0.2], KIND.earth, { cell: 0.4 }); }
  H.carpet(g, gx0 + 0.9, X1 - 3.2, gz0 + 3.5, Z1 - 3.5, y, [0.32, 0.08, 0.055]); H.carpet(g, gx0 + 0.9, gx0 + 6.6, Z1 - 2.3, Z1 - 0.4, y, [0.1, 0.13, 0.17]); H.carpet(g, gx0 + 7.6, X1 - 3.4, Z1 - 2.3, Z1 - 0.4, y, [0.3, 0.14, 0.06]);
  for (const x of [gx0 + 3.2, gx0 + 7.4]) { H.lathe(g, x, (gz0 + Z1) / 2, y, [[0.2, 0.02], [0.16, 0.2], [0.42, 0.26], [0.44, 0.3], [0.4, 0.29], [0.001, 0.285]], [0.5, 0.31, 0.12], KIND.metal, 18); H.lathe(g, x + 0.12, (gz0 + Z1) / 2, y + 0.29, [[0.05, 0], [0.11, 0.05], [0.12, 0.1], [0.11, 0.1], [0.001, 0.03]], [0.12, 0.42, 0.46], KIND.metal, 12); }

  // the library: shelves in the walls with books lying flat (as they were kept), a low table with an astrolabe, an
  // armillary sphere on its stand, a rack of scrolls and a reader's cushion and book rest
  const ll = [[-129.6, y + 2.0, Z0 + 0.5, 2.6], [lx1 - 0.3, y + 1.9, -661, 2.6]];
  const l = H.room({ x0: X0, x1: lx1, z0: Z0, z1: Z1, y, h: 4.4, wall: plaster, beams: 'x', floor: [0.5, 0.42, 0.34], lamps: ll,
    open: [{ side: 'e', u: -663.2, w: 1.4, h: 2.7, cut: false, s: 0.4 }, { side: 'n', u: -131, w: 0.9, h: 1.7, y: 1.5, to: B.z0, s: 3 }, ...lwin.map((o) => ({ ...o, to: B.x0, s: 3 }))] });
  for (const [k, L] of ll.entries()) { if (k) H.box(l, L[0] - 0.12, lx1, L[1] - 0.12, L[1] - 0.06, L[2] - 0.14, L[2] + 0.14, wood, KIND.wood, { under: true }); else H.box(l, L[0] - 0.14, L[0] + 0.14, L[1] - 0.12, L[1] - 0.06, Z0, L[2] + 0.12, wood, KIND.wood, { under: true }); H.lampAt(l, L[0], L[1] - 0.06, L[2]); }
  const LEATHER = [[0.24, 0.1, 0.06], [0.16, 0.09, 0.05], [0.3, 0.17, 0.08], [0.1, 0.1, 0.08], [0.2, 0.05, 0.04], [0.34, 0.24, 0.13]];
  const shelf = (z0, z1) => {   // a bookcase against the east wall
    const xf = lx1 - 0.42; H.box(l, xf, lx1, y, y + 0.12, z0, z1, wood, KIND.wood);
    for (const z of [z0, (z0 + z1) / 2 - 0.03, z1 - 0.06]) H.box(l, xf, lx1, y, y + 2.5, z, z + 0.06, wood, KIND.wood);
    for (let j = 1; j <= 5; j++) H.box(l, xf, lx1, y + j * 0.48, y + j * 0.48 + 0.04, z0, z1, wood, KIND.wood, { under: true });
    for (let j = 0; j < 5; j++) for (let z = z0 + 0.1; z < z1 - 0.36; z += 0.33) {
      if (Math.abs(z + 0.14 - (z0 + z1) / 2) < 0.19 || r() < 0.12) continue; let yy = y + (j ? j * 0.48 + 0.04 : 0.12); const n = 2 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) { const h = R(0.035, 0.075), d = R(-0.02, 0.03); H.box(l, xf + 0.05 + d, lx1 - 0.06, yy, yy + h, z + R(0, 0.02), z + R(0.24, 0.29), LEATHER[Math.floor(r() * 6)], KIND.earth, { cell: 9 }); yy += h + 0.002; }
    }
  };
  shelf(Z0 + 0.7, Z0 + 3.3); shelf(Z0 + 3.5, Z0 + 6.1); shelf(Z1 - 2.6, Z1 - 0.3);
  const tx = X0 + 1.5, tz = -665; H.carpet(l, X0 + 0.3, lx1 - 0.7, tz - 2.2, tz + 2.2, y, [0.09, 0.13, 0.19]);
  H.box(l, tx - 0.4, tx + 0.4, y + 0.34, y + 0.4, tz - 0.8, tz + 0.8, wood, KIND.wood, { under: true }); for (const a of [-0.34, 0.28]) for (const b of [-0.74, 0.68]) H.box(l, tx + a, tx + a + 0.06, y, y + 0.34, tz + b, tz + b + 0.06, wood, KIND.wood);
  const brass = [0.62, 0.4, 0.14];
  const ring = (cx, cy, cz, rad, A, Bv, th = 0.012, n = 36) => {   // a flat ring in the plane of A and Bv
    const N = [A[1] * Bv[2] - A[2] * Bv[1], A[2] * Bv[0] - A[0] * Bv[2], A[0] * Bv[1] - A[1] * Bv[0]], pt = (a, q, o) => [cx, cy, cz].map((c, i) => c + (A[i] * Math.cos(a) + Bv[i] * Math.sin(a)) * q + N[i] * o);
    for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832, m = (a + b) / 2, e = A.map((v, i) => v * Math.cos(m) + Bv[i] * Math.sin(m));
      H.quad(l, [pt(a, rad, -th), pt(b, rad, -th), pt(b, rad, th), pt(a, rad, th)], e, brass, KIND.metal, null, 9); H.quad(l, [pt(a, rad - th * 1.4, th), pt(b, rad - th * 1.4, th), pt(b, rad, th), pt(a, rad, th)], N, brass, KIND.metal, null, 9); }
  };
  // the astrolabe, leaning on a book: a brass plate with its rim, its pierced web hinted by rings
  { const c = [tx, y + 0.53, tz + 0.35], A = [0, 0, 1], Bv = [-0.35, 0.94, 0]; H.box(l, tx - 0.22, tx - 0.05, y + 0.4, y + 0.6, tz + 0.2, tz + 0.5, LEATHER[0], KIND.earth); for (const q of [0.13, 0.105, 0.075]) ring(...c, q, A, Bv, 0.006, 28); ring(c[0] - 0.02, c[1] + 0.02, c[2] + 0.02, 0.05, A, Bv, 0.005, 20); H.quad(l, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + Bv[0] * b * 0.085 - 0.006, c[1] + Bv[1] * b * 0.085, c[2] + a * 0.085]), [0.94, 0.35, 0], brass.map((v) => v * 0.7), KIND.metal, null, 9); }
  for (let k = 0; k < 3; k++) H.box(l, tx - 0.2, tx + 0.12, y + 0.4 + k * 0.05, y + 0.448 + k * 0.05, tz - 0.6 + k * 0.02, tz - 0.3, LEATHER[k + 1], KIND.earth);
  H.quad(l, [[tx - 0.15, y + 0.405, tz - 0.2], [tx + 0.2, y + 0.405, tz - 0.2], [tx + 0.2, y + 0.405, tz + 0.1], [tx - 0.15, y + 0.405, tz + 0.1]], [0, 1, 0], [0.7, 0.6, 0.42], KIND.plaster);   // a blank sheet
  // the armillary sphere: meridian, horizon, equator, tropics and the tilted band of the zodiac, on a turned stand
  { const sx = X0 + 1.6, sz = Z1 - 1.8, cy = y + 1.35, q = 0.42, inc = 0.41, lat = 0.636;   // (the pole raised to the castle's latitude, 36.4 degrees)
    H.lathe(l, sx, sz, y, [[0.3, 0], [0.3, 0.05], [0.08, 0.12], [0.05, 0.5], [0.08, 0.62], [0.04, 0.74], [0.04, 0.9]], wood, KIND.wood, 14);
    const pole = [0, Math.sin(lat), -Math.cos(lat)], E = [1, 0, 0], M = [0, Math.cos(lat), Math.sin(lat)];
    ring(sx, cy, sz, q + 0.03, [0, 1, 0], [0, 0, 1]); ring(sx, cy, sz, q + 0.05, [1, 0, 0], [0, 0, 1], 0.018); ring(sx, cy, sz, q, E, M); ring(sx, cy, sz, q, E, pole);
    for (const s of [-1, 1]) ring(sx + pole[0] * q * Math.sin(inc) * s, cy + pole[1] * q * Math.sin(inc) * s, sz + pole[2] * q * Math.sin(inc) * s, q * Math.cos(inc), E, M, 0.009);
    ring(sx, cy, sz, q, E, M.map((v, i) => v * Math.cos(inc) + pole[i] * Math.sin(inc)), 0.022);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; H.lathe(l, sx + Math.cos(a) * (q + 0.02), sz + Math.sin(a) * (q + 0.02), y + 0.9, k % 2 ? [[0, 0], [0, 0.01]] : [[0.012, 0], [0.012, 0.44]], brass, KIND.metal, 5); }
    H.lathe(l, sx, sz, cy - 0.06, [[0.001, 0], [0.05, 0.02], [0.065, 0.06], [0.05, 0.1], [0.001, 0.12]], [0.2, 0.3, 0.35], KIND.metal, 12); H.lathe(l, sx, sz, y + 0.88, [[0.04, 0], [0.5, 0.0], [0.5, 0.03], [0.04, 0.03]], wood, KIND.wood, 20); }
}
export function build(ctx) { return alone(ctx, B.y, (o) => buildHall(o)); }
