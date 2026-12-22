// Over the eight walls a ring of corbelled courses makes the round; on it stands what is left of the lost inner dome: broken
// lengths of its shell with old pale plaster, and the ledge where one could walk round it (photos c24, c49, o06, l04).
import { Geo, pol, lines, dirOf } from './geo.js';
import { DOOR_AZ, T } from '../frame.js';
import { IN_R, DRUM, SLITS, STRIP, STAIR, TRAP, STAIR_END } from './plan.js';
import { inside as brick, TILE } from './mat/plain-brick.js';
import { build as plaster } from './mat/plaster.js';
import { inside } from './ambient.js';
import { mesh, group } from './parts.js';
import { softAt } from './mat/shared.js';

export const meta = {
  id: 'radkan-tower/dome-foot', name: { fa: 'پاکار گنبد فروریخته', en: 'Foot of the lost dome' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 10.5, d: 10.4, h: 2.9 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c24, c49, o06'], budget: { tris: 26000 },
};
const D = Math.PI / 180, RING = IN_R - 0.012;
export function build(ctx) {
  const G = new Geo(12000), P = new Geo(12000), oct = (a) => { const q = ((((a - DOOR_AZ) % 45) + 67.5) % 45) - 22.5; return IN_R / Math.cos(q * D); };
  const uvO = (a, y) => [a * D * 4.3 / TILE.w, y / TILE.h], u1 = (a, y) => [a / 90, y / 7], us = lines(0, 360, 3.75), N = 8, h = (DRUM.y0 - T.chamber.h) / N;
  // the corbelled ring: each course a little further in at the corners
  for (let j = 0; j < N; j++) {
    const at = (q) => (a) => { const f = Math.min(1, Math.max(0, q / (N - 1))), o = oct(a); return o + (RING - o) * (f * f * (3 - 2 * f)); }, r0 = at(j), r1 = at(j - 1), y = T.chamber.h + j * h;
    G.grid(us, [y, y + h], (a, v) => pol(a, r0(a), v), (a) => { const d = dirOf(a); return [-d[0], 0, -d[1]]; }, { uv: uvO, uv1: u1, amb: inside, tint: () => [1.02, 0.9, 0.86] });
    if (j) G.grid(us, [0, 1], (a, v) => pol(a, v ? r0(a) : r1(a) + 0.004, y), () => [0, -1, 0], { uv: (a, v) => [a * D * 4.3 / TILE.w, v * 0.05], uv1: u1, amb: inside, tint: () => [0.9, 0.8, 0.76] });
  }
  const flat = (a0, a1, r0, r1, y, o = {}) => G.grid(lines(a0, a1, 3.75), [r0, r1], (a, r) => pol(a, r, y), () => [0, 1, 0], { uv: (a, r) => [a * D * r / TILE.w, r / TILE.h], uv1: u1, amb: inside, ...o });
  flat(0, 360, RING, DRUM.r, DRUM.y0, { tint: () => [0.8, 0.76, 0.72] });
  // the wall behind the shell, with the slits, and the ledge on top (open over the stair)
  const holes = SLITS.filter((s) => s.to === 'dome').map((s) => { const w = STRIP.half / DRUM.r / D; return { u0: s.az - w, u1: s.az + w, v0: s.y0, v1: s.y1, s }; });
  G.grid(lines(0, 360, 3.75, holes.flatMap((x) => [x.u0, x.u1])), lines(DRUM.y0, DRUM.y1, 0.6, holes.flatMap((x) => [x.v0, x.v1])), (a, y) => pol(a, DRUM.r + softAt(a * 3, y * 20) * 0.05, y), (a) => { const d = dirOf(a); return [-d[0], 0, -d[1]]; }, { holes, uv: uvO, uv1: u1, amb: (p, n) => inside(p, n) * 0.8, tint: (a, y) => { const v = 0.82 + softAt(a * 6, y * 30) * 0.5; return [v, v * 0.95, v * 0.9]; } });
  for (const { u0, u1: ub, v0, v1, s } of holes) { const w = STRIP.half / STRIP.r / D, L = (a, b, r) => [pol(a, r, v0), pol(a, r, v1), pol(b, r, v1), pol(b, r, v0)]; G.sleeve(L(s.az - w, s.az + w, STRIP.r + 0.01), L(u0, ub, DRUM.r), { segs: 3, w: TILE.w, h: TILE.h, uv1: [0.3, 0.2], amb: inside }); }
  flat(STAIR_END - 360, TRAP, DRUM.r, STAIR.r1 + 0.06, DRUM.y1); flat(TRAP, STAIR_END, DRUM.r, STAIR.r0, DRUM.y1);
  // the shell's remains: cells of about 9 cm, kept where noise says so, thick at their broken edges
  const NA = 288, NY = 23, y0 = DRUM.y0, hy = 0.1, R = (y) => 4.3 - 0.16 * ((y - y0) / 2) ** 2, keep = new Uint8Array(NA * NY);
  for (let i = 0; i < NA; i++) { const a = i * 360 / NA, sec = ((a + 6) % 45) - 22.5, len = 1.25 + softAt(Math.floor((a + 6) / 45) * 37, 9) * 1.5 + 0.1; for (let j = 0; j < NY; j++) { const y = j * hy, rag = softAt(i * 5, j * 9 + 40) + softAt(i * 13, j * 21) * 0.5;
    const gap = Math.abs(sec) > 18.6 + rag * 9, slit = holes.some((q) => Math.abs(((a - q.s.az + 540) % 360) - 180) < 2.2 && Math.abs(y + y0 - q.s.y0 - 0.2) < 0.32), sock = i % 14 === 7 && j % 7 === 4; keep[j * NA + i] = !gap && y < len + rag * 1.1 && !slit && !sock ? 1 : 0; } }
  const K = (i, j) => (j < 0 || j >= NY ? 0 : keep[j * NA + ((i + NA) % NA)]), am = (p, n) => inside(p, n) * 1.1;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) if (K(i, j)) {
    const a = i * 360 / NA, b = (i + 1) * 360 / NA, y = y0 + j * hy, z = y + hy, q = (g, r, v) => pol(g, r, v), d = dirOf((a + b) / 2), inn = [-d[0], -0.05, -d[1]], uv = [[a * D * 4.3 / 1.6, y / 1.6], [b * D * 4.3 / 1.6, y / 1.6], [b * D * 4.3 / 1.6, z / 1.6], [a * D * 4.3 / 1.6, z / 1.6]], w = 0.92 + softAt(i * 3, j * 6) * 0.4, o = { uv, uv1: u1(a, y), amb: am, tint: [w, w, w * 1.02] };
    P.quad(q(a, R(y), y), q(b, R(y), y), q(b, R(z), z), q(a, R(z), z), inn, o);
    const e = { uv, uv1: u1(a, y), amb: am, tint: [0.72, 0.58, 0.48] }, back = DRUM.r + 0.03;
    if (!K(i, j + 1)) P.quad(q(a, R(z), z), q(b, R(z), z), q(b, back, z), q(a, back, z), [0, 1, 0], e); if (!K(i, j - 1) && j) P.quad(q(a, R(y), y), q(b, R(y), y), q(b, back, y), q(a, back, y), [0, -1, 0], e);
    if (!K(i - 1, j)) P.quad(q(a, R(y), y), q(a, R(z), z), q(a, back, z), q(a, back, y), [-Math.cos(a * D), 0, -Math.sin(a * D)], e); if (!K(i + 1, j)) P.quad(q(b, R(y), y), q(b, R(z), z), q(b, back, z), q(b, back, y), [Math.cos(b * D), 0, Math.sin(b * D)], e);
  }
  return group('dome foot', mesh(G, brick(ctx), 'ring and drum'), mesh(P, plaster(ctx), 'shell remains'));
}
