// East of the fire temple: the so-called temple of Anahita (a square court of piers inside walls of dressed blocks), the
// cross-shaped room of the everlasting fire with its brick basin, the two small cross-shaped rooms beside it and the
// rooms along the front.
import { masonryPart } from './context.js';
import { wall, slab } from './wall.js';
import { uv, FLOOR } from './geo.js';

export const meta = { id: 'takht-e-soleyman/east-halls', name: { fa: 'معبد آناهیتا و تالار آتش جاویدان', en: 'Anahita temple and room of the everlasting fire' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 50, d: 83, h: 4 }, sources: ['places/takht-e-soleyman/NOTES.md#anahita-temple-and-the-everlasting-fire'], budget: { tris: 60000 } };

const Y = FLOOR;
export function eastHalls(B) {
  let n = 600; const D = (at, w = 1.5) => [{ at, w, spring: 6, rise: 0 }], A = (at) => [{ at, w: 1.5, spring: 1.9, rise: 0.75, round: true }];
  const W = (u0, v0, u1, v1, t, h, o = {}) => wall(B, uv(u0, v0), uv(u1, v1), { y: Y, t, h: (s) => h + 0.16 * h * Math.sin(s * 0.6 + n), kind: 0, s: 0.5, rag: 0.22, seed: n++, ...o });
  // the Anahita court: walls of dressed blocks under mud caps, corridors on three sides
  const as = { kind: 4, cap: 'mud', rag: 0.06, loss: 0.05, end: 0.06 };
  W(22.4, -34.6, 43, -34.6, 1.8, 3.0, { ...as, open: A(10.3) }); W(22.4, -14, 43, -14, 1.8, 2.8, { ...as, open: A(10.3) });
  W(22.4, -34.6, 22.4, -14, 1.8, 2.9, { ...as, open: A(10.3) }); W(43, -34.6, 43, -14, 1.8, 2.7, { ...as, open: A(10.3) });
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { W(32.7 + i * 5.9 - 1, -24.3 + j * 5.9, 32.7 + i * 5.9 + 1, -24.3 + j * 5.9, 2, 1.5, as); }
  for (const j of [-1.9, 1.9]) for (const s of [-5.9, 5.9]) { W(32.7 + j - 0.6, -24.3 + s, 32.7 + j + 0.6, -24.3 + s, 1.2, 1.1, as); W(32.7 + s - 0.6, -24.3 + j, 32.7 + s + 0.6, -24.3 + j, 1.2, 1.1, as); }
  // the room of the everlasting fire: four blocks leave a cross; the basin in the middle
  const br = { kind: 3, cap: 'mud', rag: 0.05, loss: 0.05, end: 0.04 };
  for (const i of [-1, 1]) for (const j of [-1, 1]) { W(20 + i * 4.1 - 1.9, -0.8 + j * 4, 20 + i * 4.1 + 1.9, -0.8 + j * 4, 3.6, 2.7, br); W(20 + i * 2.0, -0.8 + j * 5.2, 20 + i * 2.0, -0.8 + j * 6, 0.6, 2.6, br); }
  W(25.9, -6.4, 25.9, 5, 0.9, 2.5, br); W(18, -6.4, 22, -6.4, 0.9, 2.4, br);
  for (const [a, b, c, d] of [[18.8, -1.7, 21.2, -1.7], [18.8, 0.1, 21.2, 0.1]]) W(a, b, c, d, 0.42, 0.42, { ...br, cap: 'rag', rag: 0, sag: 0, h: 0.42, s: 0.6 });
  for (const u of [18.98, 21.02]) W(u, -1.7, u, 0.1, 0.42, 0.42, { ...br, cap: 'rag', rag: 0, sag: 0, h: 0.42, s: 0.6 });
  slab(B, [uv(18.9, -1.6), uv(21.1, -1.6), uv(21.1, 0), uv(18.9, 0)], Y + 0.1, 2, 0.2);
  // the two small cross-shaped rooms
  for (const u of [30.4, 37.6]) for (const i of [-1, 1]) for (const j of [-1, 1]) W(u + i * 2.3 - 1.1, -2.5 + j * 2.9, u + i * 2.3 + 1.1, -2.5 + j * 2.9, 2.6, 2.1, br);
  // the rooms along the front and the walls that close the block
  W(27, 5.5, 41.5, 5.5, 1.3, 1.9, { open: D(6) }); W(27, 6, 27, 28, 1.4, 2.0, { open: D(12) }); W(27, 16.4, 41.5, 16.4, 1.2, 1.6, { open: D(8) });
  W(41.5, -13, 41.5, 28, 1.5, 2.2, { open: D(24) }); W(48.6, -46, 48.6, 28.6, 1.6, 2.1); W(15.2, 6, 15.2, 28, 1.6, 2.4, { open: D(9) });
  W(14, 28.9, 48.6, 28.9, 1.9, 2.3, { rag: 0.5, open: [...D(6, 2), ...D(21, 1.6)] }); W(16.8, 11.5, 26.4, 11.5, 1.3, 1.7, { open: D(4) });
  W(17, -46, 48.6, -46, 1.6, 1.8, { open: D(15) }); W(17.8, -39.8, 44, -39.8, 1.4, 1.6, { open: D(5) });
}
export function build(ctx) { return masonryPart(ctx, 'east-halls', eastHalls); }
