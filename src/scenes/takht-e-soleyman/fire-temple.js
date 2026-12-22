// The fire temple of Adur Gushnasp (Sasanian, 5th-6th century): the square chamber whose dome stood on four corner
// piers, the ambulatory round it, the long south iwan by which one entered from the lake, the room on its north side
// and the arcaded court beyond. The walls stand 3-5 m high in brick over rubble; along their feet run the brick benches
// of the consolidation, capped with sloping mud; the floors are paved with square bricks and the low plinth of the fire
// lies in the middle. Walked through from the south iwan to the north court.
import { rng } from '../../tex.js';
import { masonryPart } from './context.js';
import { wall, slab, heap } from './wall.js';
import { uv, FLOOR } from './geo.js';

export const meta = { id: 'takht-e-soleyman/fire-temple', name: { fa: 'آتشکدهٔ آذرگشنسب', en: 'Fire temple of Adur Gushnasp' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 50, d: 93, h: 7 }, sources: ['places/takht-e-soleyman/NOTES.md#fire-temple'], budget: { tris: 90000 } };

const Y = FLOOR;
export function fireTemple(B) {
  const R = rng(515); let n = 400;
  const W = (u0, v0, u1, v1, t, h, o = {}) => wall(B, uv(u0, v0), uv(u1, v1), { y: Y, t, h, kind: 3, s: 0.4, rag: 0.45, loss: 0.16, sag: 0.08, seed: n++, ...o });
  // a brick bench capped with mud along a wall's foot
  const bench = (u0, v0, u1, v1, t = 1.0, h = 1.05) => W(u0, v0, u1, v1, t, h, { rag: 0.02, loss: 0.02, end: 0.02, sag: 0.015, cap: 'mud', sink: 0.3, s: 0.6 });

  // the four corner piers, L-shaped, open toward the middle; each on its bench
  for (const i of [-1, 1]) for (const j of [-1, 1]) {
    const hp = 3.6 + R() * 1.1;
    W(i * 3.6, j * 6.4, i * 7.6, j * 6.4, 2.2, (s) => hp + 0.6 * Math.sin(s * 1.5 + i)); W(i * 6.6, j * 3.6, i * 6.6, j * 5.6, 2.1, hp - 0.5);
    bench(i * 3.0, j * 4.95, i * 5.4, j * 4.95, 0.9); bench(i * 5.1, j * 3.0, i * 5.1, j * 5.2, 0.9); bench(i * 3.05, j * 5.2, i * 3.05, j * 7.9, 0.8); bench(i * 5.6, j * 2.95, i * 8.0, j * 2.95, 0.8);
  }
  // the ambulatory's outer walls: very thick on the west, doors on the axes, their arches brick
  const door = (at, w = 2.0, sp = 2.0, rise = 1.15) => [{ at, w, spring: sp, rise, kind: 3 }];
  W(-14.3, -13, -14.3, 14, 5.6, (s) => 4.0 + 0.7 * Math.sin(s * 0.45), { cap: 'mud' });
  W(12.9, -13, 12.9, 14, 2.8, (s) => 3.7 + 0.6 * Math.sin(s * 0.5 + 1), { open: door(12.2) });
  W(-11.6, -12.6, 11.6, -12.6, 2.4, (s) => 4.6 - 0.05 * Math.abs(s - 11.6) * 3, { open: door(11.6, 2.2) });
  W(-11.6, 12.8, 11.6, 12.8, 2.8, (s) => 4.9 - 0.12 * Math.abs(s - 11.6), { open: door(11.6, 2.6, 2.1, 1.4) });
  for (const s of [-1, 1]) { bench(s * 1.75, 10.9, s * 11, 10.9, 0.9, 1.0); bench(s * 1.6, -10.9, s * 11, -10.9, 0.9, 1.0); }
  bench(-10.95, -10, -10.95, 10, 0.9, 1.0); bench(10.95, -10, 10.95, -2, 0.9, 1.0); bench(10.95, 0.4, 10.95, 10, 0.9, 1.0);
  slab(B, [uv(-11.5, -11.5), uv(11.5, -11.5), uv(11.5, 11.5), uv(-11.5, 11.5)], Y + 0.03, 5, 0.3);
  slab(B, [uv(-1.4, -0.9), uv(1.4, -0.9), uv(1.4, 0.9), uv(-1.4, 0.9)], Y + 0.17, 5, 0.2);       // the fire's plinth

  // the south iwan: two thick walls, the broken masses at their south ends seen from the lake
  const bump = (s, c, w) => Math.exp(-(((s - c) / w) ** 2)), hW = (s) => 2.6 + 3.6 * bump(s, 14.2, 2.3) + 2.0 * bump(s, 9, 1.4) + 0.4 * Math.sin(s * 1.1);
  W(-6.9, 14.2, -6.9, 33.2, 4.6, hW, { kind: 1, s: 0.32, rag: 0.7, loss: 0.2, end: 0.6 });
  W(5.5, 14.2, 5.5, 33.0, 4.4, (s) => 2.5 + 2.9 * bump(s, 15.6, 1.8) + 2.3 * bump(s, 10.8, 1.6) + 0.4 * Math.sin(s * 0.9 + 2), { kind: 1, s: 0.32, rag: 0.7, loss: 0.2, end: 0.6 });
  bench(-4.2, 14.5, -4.2, 31.5, 0.9); bench(2.9, 14.5, 2.9, 31.5, 0.9);
  slab(B, [uv(-4.6, 11.4), uv(3.3, 11.4), uv(3.3, 33.5), uv(-4.6, 33.5)], Y + 0.03, 5, 0.3);
  heap(B, ...uv(-10.6, 33.5), 3.2, 2.2, 1.9, 0.3, n++); heap(B, ...uv(9.6, 33), 2.8, 1.8, 1.4, 0.2, n++);

  // the room on the north side
  W(-5.2, -22, -5.2, -13.8, 4.2, (s) => 3.8 + 0.5 * Math.sin(s)); W(5.2, -22, 5.2, -13.8, 4.2, (s) => 3.5 + 0.5 * Math.sin(s + 2));
  W(-7.2, -22.6, 7.2, -22.6, 1.8, 3.6, { open: door(7.2, 2.0, 1.9, 1.0) });
  slab(B, [uv(-3.2, -21.6), uv(3.2, -21.6), uv(3.2, -13), uv(-3.2, -13)], Y + 0.03, 5, 0.3);

  // the arcaded court beyond: its walls with their gates and the stumps of the piers of the arcade
  const low = { kind: 0, rag: 0.25, s: 0.5 };
  W(-15.7, -52, -15.7, -22, 1.7, (s) => 1.7 + 0.5 * Math.sin(s * 0.5), low); W(17, -52, 17, -22, 1.7, (s) => 1.6 + 0.6 * Math.sin(s * 0.4 + 1), low);
  W(-15.7, -52.2, 17, -52.2, 1.9, (s) => 1.9 + 0.5 * Math.sin(s * 0.6), { ...low, open: [{ at: 17, w: 2.4, spring: 4, rise: 0 }] });
  W(-15.7, -21.5, -7.6, -21.5, 1.6, 1.8, { ...low, open: [{ at: 3, w: 1.6, spring: 4, rise: 0 }] }); W(7.6, -21.5, 17, -21.5, 1.6, 1.8, { ...low, open: [{ at: 6, w: 1.6, spring: 4, rise: 0 }] });
  for (let v = -47.5; v < -25; v += 5) for (const u of [-12, 13.3]) W(u, v, u, v + 2, 1.3, 0.8 + R() * 0.9, { rag: 0.08, end: 0.05, loss: 0.05 });
  for (let u = -8; u < 11; u += 5.2) W(u, -48.6, u + 2, -48.6, 1.3, 0.8 + R() * 0.9, { rag: 0.08, end: 0.05, loss: 0.05 });
}
export function build(ctx) { return masonryPart(ctx, 'fire-temple', fireTemple); }
