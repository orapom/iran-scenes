// The outer walls of the mansion. The front after the print kitlv-81838 (what lies where: mansion-front.js), at true depth: eight tall windows in shallow bays with sunk
// blank panels, the middle three in one recess over a broad ledge, the pointed blind arch with the door, stacked openings with a pale beam, the arched bay at the
// right. Sides and back have no picture: plain, with a few small windows (D).
import { rgb } from '../geom.js';
import { ARCHES, BAYS, FRONT, HOLES } from '../mansion-front.js';
import { D, DOORS, EAVE, SIDE_WINDOWS, W0, W1, at, wander } from './plan.js';
import { Sheet, lineOf, wall } from './wall.js';
import { stuff } from './plaster.js';
import { shared } from '../context.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-shell', name: { fa: 'دیوارهای بیرونی کوشک', en: 'Outer walls of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 17.2, d: 8.6, h: 8.3 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 70000 },
};
export const PL = '#ebe3d2'; const R = 0.055, WIN = 0.4;
// daylight outside: less under the eave, in recesses, in the depth of an opening and near the ground
export const day = (top = EAVE) => (p, n, q) => { let e = 1 - 0.46 * Math.exp(-Math.max(0, top - p[1]) / 0.26); e *= 1 - 0.2 * Math.exp(-Math.max(0, p[1]) / 0.4); const d = q?.d ?? 0; if (d > 0.015 && q.edge !== undefined) e *= 1 - 0.45 * Math.exp(-q.up / (0.9 * d)) - 0.2 * Math.exp(-q.edge / (1.2 * d)); if (d > 0.1) e *= 0.25 + 0.75 * Math.exp(-(d - 0.1) / 0.35); if (d < -0.01 && n[1] < -0.5) e *= 0.45; return [Math.max(0.06, e), 0]; };
// a rounded corner of two walls, standing at (s, d), from one facing to the other
function corner(F, s, d, a0, light, y0 = -0.3, y1 = EAVE) { const k = rgb(PL), N = 4, J = 16; F.grid(Array.from({ length: N + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j) => { const a = a0 + i / N * Math.PI / 2, y = y0 + (y1 - y0) * j / J, r = R; return { p: at(s + Math.sin(a) * r, y, d - Math.cos(a) * r), u: [s + i * 0.02, y], c: k, d: 0 }; })), () => true, light); }
const inArch = ([s, y]) => Math.abs(s) < 1.6 && y < 3.8, FIELD = 0.105, field = (s, y) => { const H = ARCHES[0].half; for (let i = 0; i + 1 < H.length; i++) if (y >= H[i][1] && y < H[i + 1][1]) return Math.abs(s) < H[i][0] + (H[i + 1][0] - H[i][0]) * (y - H[i][1]) / (H[i + 1][1] - H[i][1]) ? FIELD : 0.05; return y < H[0][1] ? FIELD : 0.05; };   // how deep the wall lies there: the blind arch is a line's depth (6 cm) behind its frame, not a niche
export function shell(near) {
  const F = new Sheet(), W = wander(0.7), r = near ? 0.014 : 0, light = day(), fade = (A, B) => { const q = lineOf(A, B); return { L: q.L, place: (t, y, d) => { const f = Math.min(1, t / 0.5, (q.L - t) / 0.5), p = q.place(t, y, d), w = W(-p[0], p[2], y), g = q.place(t + w[0] * f, y + w[1] * f * (y > 7.7 ? 0 : 1), d + w[2] * f); return g; } }; };
  const a = W0 + R, f = fade([a, 0], [W1 - R, 0]), T = (s) => s - a, rc = (o, m = {}) => ({ t0: T(o.s0), t1: T(o.s1), y0: o.y0, y1: o.y1, d: o.d, ...m }), step = near ? 0.4 : 1.6;
  // the front in one sheet for each strip between two piers, so that each carries only its own lines; the heights are the same in all
  const cuts = [a, -6.42, -4.4, -2.02, 2.28, 4.5, W1 - R];
  const mid = BAYS.slice(3, 6), group = { s0: mid[0].s0 - 0.04, s1: mid[2].s1 + 0.04, y0: Math.min(...mid.map((w) => w.y0)) - 0.02, y1: 7.84, d: 0.06 };
  const rects = [rc(group), ...FRONT.map((o) => rc(o.dark ? { ...o, d: o.s0 > 5.8 && o.y0 < 0 ? 0.9 : o.y0 > 4.2 ? WIN : 0.9 } : o, { hole: !!o.dark, z: o.dark ? 2 : 0 })), ...HOLES.filter((h) => !inArch(h)).map(([s, y, w, h]) => ({ t0: T(s - w / 2), t1: T(s + w / 2), y0: y - h / 2, y1: y + h / 2, d: 0.2, c: '#3a332a', z: 1 })), ...BAYS.map((w) => ({ t0: T(w.s0 - 0.03), t1: T(w.s1 + 0.03), y0: w.y0 - 0.07, y1: w.y0, d: -0.045, z: 1 }))].filter((q) => !(Math.abs(q.t0 - T(-1.82)) < 0.01 && q.d > 0.2) && !(Math.abs(q.t0 - T(5.83)) < 0.01));
  for (const [s, y, w, h] of HOLES.filter(inArch)) F.box(-s - w / 2, -s + w / 2, y - h / 2, y + h / 2, field(s, y) - 0.004, field(s, y) + 0.06, '#17120d', { light: () => [0.4, 0] });   // in the arch's field the sheet follows the curve: its holes are set in
  const arches = ARCHES.map(({ c, half, d }, i) => ({ c: T(c), half, y0: -0.3, d: i ? 0.9 : FIELD, hole: i === 1, z: 0.5, margin: i ? 0.25 : 0.035 }));
  for (let i = 0; i + 1 < cuts.length; i++) {
    const t0 = T(cuts[i]), t1 = T(cuts[i + 1]), own = (q) => q.t1 > t0 && q.t0 < t1, mv = (q) => ({ ...q, t0: q.t0 - t0, t1: q.t1 - t0 }), A = arches.filter((q) => q.c + q.half[0][0] > t0 && q.c - q.half[0][0] < t1).map((q) => ({ ...q, c: q.c - t0 }));
    wall(F, { L: t1 - t0 + (i < cuts.length - 2 ? 0.012 : 0), place: (t, y, d) => f.place(t + t0, y, d), y0: -0.3, y1: EAVE, col: PL, rects: rects.filter(own).map(mv), arches: A, u0: a + t0, step, light, r });
  }
  // left side, back, right side, corners
  const plain = (A, B, rs, u0, doors = []) => { const q = fade(A, B); wall(F, { ...q, y0: -0.3, y1: EAVE, col: PL, u0, step: near ? 0.5 : 2, light, r, rects: [...rs.map(([p, e, y0, y1]) => ({ t0: p, t1: e, y0, y1, d: WIN, hole: true })), ...rs.map(([p, e, y0]) => ({ t0: p - 0.04, t1: e + 0.04, y0: y0 - 0.07, y1: y0, d: -0.045 })), ...doors.map(([p, e, y0, y1]) => ({ t0: p, t1: e, y0, y1, d: 0.9, hole: true }))] }); };
  plain([W0, D - R], [W0, R], SIDE_WINDOWS.left.map(([a, b, y, Y]) => [D - R - b, D - R - a, y, Y]), -40);
  plain([W1, R], [W1, D - R], SIDE_WINDOWS.right.map(([a, b, y, Y]) => [a - R, b - R, y, Y]), -60);
  plain([W1 - R, D], [W0 + R, D], SIDE_WINDOWS.back.map(([a, b, y, Y]) => [W1 - R - b, W1 - R - a, y, Y]), -80, [[W1 - R - DOORS.back.s1, W1 - R - DOORS.back.s0, 0.28, DOORS.back.y1]]);
  corner(F, W0 + R, R, -Math.PI / 2, light); corner(F, W1 - R, R, 0, light); corner(F, W1 - R, D - R, Math.PI / 2, light); corner(F, W0 + R, D - R, Math.PI, light);
  return F;
}
export function build(ctx) { return shell(true).mesh(stuff(shared(ctx)).out); }
