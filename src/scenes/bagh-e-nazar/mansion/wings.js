// The low wings beside the mansion. The right one is in the print: a flat-roofed range 3.9 m high of earth-plastered wall, whitened to a man's height, with a boarded door, two barred windows, a slit
// and an opening over the door. At the left the print shows a wall as high, behind palms; a store of the same make stands there (D), its rooms not built.
import { shared } from '../context.js';
import { FRAME, GREY, OCHRE, frame, leaf } from './joinery.js';
import { stuff } from './plaster.js';
import { WINGS, at } from './plan.js';
import { day } from './shell.js';
import { Sheet, lineOf, wall } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-wings', name: { fa: 'بال‌های کوتاه کنار کوشک', en: 'Low wings of the mansion' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7.6, d: 4.5, h: 4.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansions-front-solved-23-dec-2026-kitlv-81838-at-3840-px'], budget: { tris: 16000 },
};
const MUD = '#c9bc9e', WHITE = '#e0d8c6';   // the front is white here; plaster.js turns it to mud above a ragged edge at a man's height
// openings: middle, width, foot, head, kind; places along each wall from its left as one faces it
const FRONT = [[1.45, 0.28, 1.05, 2.05, 'slit'], [2.25, 0.8, -0.02, 2.05, 'door'], [2.45, 0.26, 2.3, 3.15, 'slit'], [3.75, 0.46, 1.0, 2.02, 'bars'], [5.6, 0.46, 1.0, 2.0, 'bars']];
export function wings(near) {
  const P = new Sheet(), W = new Sheet(), M = new Sheet();
  for (const [id, q] of Object.entries(WINGS)) {
    const { s0, s1, d0, d1, top } = q, light = day(top), right = id === 'right', w = (A, B, list, u0, white) => { const f = lineOf(A, B); wall(P, { ...f, y0: -0.3, y1: top, col: white ? WHITE : MUD, u0, step: near ? 0.45 : 2, light, r: near ? 0.02 : 0, rects: [...list.map(([m, v, y, Y]) => ({ t0: m - v / 2, t1: m + v / 2, y0: y, y1: Y, d: 0.34, c: '#15100b' })), ...list.filter((o) => o[4] !== 'door').map(([m, v, y]) => ({ t0: m - v / 2 - 0.05, t1: m + v / 2 + 0.05, y0: y - 0.06, y1: y, d: -0.03, c: WHITE }))] }); };
    const front = right ? FRONT : [[1.5, 0.46, 1.1, 2.0, 'bars']], back = right ? [[2.2, 0.8, -0.02, 1.95, 'door'], [5.2, 0.4, 1.3, 2.0, 'bars']] : [[1.5, 0.8, -0.02, 1.95, 'door']];
    w([s0, d0], [s1, d0], front, -100, true); w([s1, d1], [s0, d1], back, -120, false); if (right) w([s1, d0], [s1, d1], [[2.3, 0.4, 1.4, 2.1, 'bars']], -140, false); else w([s0, d1], [s0, d0], [[2.2, 0.4, 1.4, 2.1, 'bars']], -140, false);
    const lin = () => [0.6, 0], fit = (s, y, Y, v, kind, face, k) => { const D = face + k * 0.12, F = k > 0 ? [0, 1] : [0, -1]; if (kind === 'door') { frame(W, 's', s - v / 2, s + v / 2, y, Y, Math.min(D, D + k * 0.08), Math.max(D, D + k * 0.08), FRAME, lin, 0.05, false); leaf(W, [s - v / 2 + 0.05, D + k * 0.02], [1, 0], F, v - 0.1, 0.02, Y - 0.06, k > 0 ? GREY : OCHRE, lin, { near, n: 4, seed: s, ring: true }); } else if (kind === 'bars') { frame(W, 's', s - v / 2, s + v / 2, y, Y, Math.min(D, D + k * 0.06), Math.max(D, D + k * 0.06), FRAME, lin, 0.045); for (let i = 1; i < 5; i++) W.box(-(s - v / 2 + v * i / 5) - 0.011, -(s - v / 2 + v * i / 5) + 0.011, y, Y, Math.min(D, D + k * 0.022), Math.max(D, D + k * 0.022), FRAME, { light: lin }); } };
    for (const [m, v, y, Y, k] of front) fit(s0 + m, y, Y, v, k, d0, 1); for (const [m, v, y, Y, k] of back) fit(s1 - m, y, Y, v, k, d1, -1);
    // the flat roof: a rounded hem of mud on reeds, spouts of half pipes to the front
    const S = Array.from({ length: near ? 25 : 9 }, (_, i, a = near ? 24 : 8) => s0 - (right ? 0 : 0.22) + (s1 - s0 + 0.22) * i / a), G = [[-0.24, -0.02], [-0.25, 0.06], [-0.2, 0.15], [-0.06, 0.21], [0.2, 0.2], [0.8, 0.14], [d1 - d0 - 0.8, 0.14], [d1 - d0 - 0.1, 0.2], [d1 - d0 + 0.16, 0.17], [d1 - d0 + 0.22, 0.05], [d1 - d0 + 0.2, -0.02]];
    M.grid(S.map((s, i) => { const e = Math.min(1, (right ? s1 + 0.22 - s : s - s0 + 0.22) / 0.16); return G.map(([d, h]) => ({ p: at(s, top + h * Math.sqrt(Math.max(0.02, e)) + 0.018 * Math.sin(s * 2.1 + d) + 0.01 * Math.sin(i * 2.4), d0 + d), u: [s, d], c: [0.47, 0.405, 0.30] })); }), () => true, null);
    P.box(-s1 - (right ? 0.2 : 0), -s0 + (right ? 0 : 0.2), top - 0.03, top, d0 - 0.22, d1 + 0.2, [0.36, 0.30, 0.2], { light: () => [0.5, 0] });
  }
  return { pale: P, wood: W, mud: M };
}
export function build(ctx) { const M = stuff(shared(ctx)), r = wings(true), g = r.pale.mesh(M.out); g.add(r.wood.mesh(M.wood), r.mud.mesh(M.roof)); return g; }
