// The Ilkhanid west iwan (13th century, on Sasanian walls), the ruin everyone photographs across the lake: a hall 9 m
// wide and 30 m deep, open to the lake, its vault long gone. What stands: at the front of the north wall a pier 17 m
// high (a narrow shoulder at the very front, then a step down to 12.7 m); on the south side a block 13 m high that
// starts 10 m back from the front; both walls running back, lower; the rear wall with its door and, high in the broken
// north wall, a small arched window with the sky in it. Between them the breach that daylight comes through. Measured on the plan and on
// photographs solved against it (NOTES.md, "West iwan").
import { masonryPart } from './context.js';
import { wall, heap, smooth01 } from './wall.js';
import { uv } from './geo.js';

export const meta = { id: 'takht-e-soleyman/west-iwan', name: { fa: 'ایوان غربی (ایوان خسرو)', en: 'West iwan (iwan of Khosrow)' }, kind: 'building-part', place: 'takht-e-soleyman', made: 'code',
  size: { w: 51, d: 38, h: 19 }, sources: ['places/takht-e-soleyman/NOTES.md#west-iwan'], budget: { tris: 60000 } };

const Y = 1.3;
export function westIwan(B) {
  // the north wall: the tall pier at its front
  const hN = (x) => x > 6.7 ? 17 - 0.5 * Math.abs(x - 7.9) : x > 5.7 ? 12.9 + 3.6 * smooth01((x - 5.7) / 1) : 12.3 + 0.35 * Math.sin(x * 1.7) - 1.1 * smooth01((1.6 - x) / 1.6);
  const put = (y, xs, w) => xs.map((x) => [x, y, w]);
  wall(B, uv(-56.2, 36), uv(-47.5, 36), { y: Y, t: 4.6, h: hN, kind: 1, s: 0.24, rag: 0.42, loss: 0.13, sag: 0.07, end: 0.3, seed: 1, sink: 0.8,
    holes: [...put(9.7, [1.1, 2.6, 4.3, 5.8], 1), ...put(6.2, [1.8, 6.4], 1), ...put(3.6, [3.1, 5.2], 1), ...put(9.4, [1.4, 3.6, 5.6], -1)] });
  // ... and what is left of it behind, sloping away
  wall(B, uv(-65.5, 36), uv(-56.0, 36), { y: Y, t: 4.2, h: 4.9, kind: 1, s: 0.4, rag: 0.15, loss: 0.2, end: 0.3, seed: 2 });
  // (its broken upper part, humped, with the small window that lets the sky through the breach)
  wall(B, uv(-66.5, 36), uv(-56.2, 36), { y: Y + 4.7, t: 0.9, h: (x) => 3.9 * smooth01(x / 1.6) - 3.6 * smooth01((x - 5.2) / 5.2), kind: 1, s: 0.3, rag: 0.5, loss: 0.15, sink: 0.3, end: 0.5, seed: 11, open: [{ at: 4.4, w: 1.35, spring: 1.2, rise: 0.75 }] });
  wall(B, uv(-77.5, 36), uv(-65.4, 36), { y: Y, t: 4.2, h: (x) => 2.6 + 0.9 * Math.sin(x * 0.8 + 1), kind: 1, rag: 0.5, seed: 3 });
  // the south block
  const hS = (x) => x < 5 ? 11.5 + 0.3 * Math.sin(x * 2.2) + 0.06 * x : x < 6.9 ? 11.9 + 1.4 * smooth01((x - 5) / 0.9) : 13.2 - 0.9 * smooth01((x - 6.9) / 0.9);
  wall(B, uv(-65.5, 49.8), uv(-57.6, 49.8), { y: Y, t: 5, h: hS, kind: 1, s: 0.24, rag: 0.4, loss: 0.12, sag: 0.07, end: 0.32, seed: 4, sink: 0.8,
    holes: [...put(10.0, [1.7, 3.0, 5.1], 1), ...put(6.9, [2.2, 4.4, 6.0], 1), ...put(9.8, [2.5, 5.2], -1)] });
  wall(B, uv(-77.5, 49.8), uv(-65.3, 49.8), { y: Y, t: 4.8, h: (x) => 3.4 + 0.5 * Math.sin(x * 1.3), kind: 1, s: 0.45, rag: 0.7, loss: 0.2, seed: 5 });
  // its fallen front: a sloping stump half buried in its own stones
  wall(B, uv(-57.8, 50.2), uv(-48.4, 50.2), { y: Y, t: 3.8, h: (x) => 4.9 - 0.33 * x + 0.5 * Math.sin(x * 1.9), kind: 1, s: 0.4, rag: 0.6, loss: 0.25, end: 0.6, seed: 6 });
  heap(B, ...uv(-52.6, 51.4), 5.6, 3.6, 4.3, 0.26, 7, { y: Y });
  heap(B, ...uv(-47.2, 49.2), 3.4, 2.4, 1.5, 0.4, 8);
  heap(B, ...uv(-48.6, 45.6), 1.5, 1.1, 0.7, 0.2, 9);
  // the stepped brick buttress built against the south block's outer foot
  for (let i = 0; i < 4; i++) wall(B, uv(-65.2 + i * 0.35, 52.9 + 0), uv(-62.6 - i * 0.25, 52.9), { y: Y, t: 2.4 - i * 0.45, h: 2.2 + i * 1.0, kind: 3, s: 0.5, rag: 0.05, loss: 0.02, end: 0.03, sag: 0.01, seed: 40 + i });
  // the rear wall with its door
  wall(B, uv(-77.2, 38), uv(-77.2, 47.6), { y: Y, t: 3.2, h: (x) => 4.6 + 0.4 * Math.sin(x), kind: 1, s: 0.4, rag: 0.4, end: 0, seed: 10, open: [{ at: 4.9, w: 2.3, spring: 2.3, rise: 1.0 }] });
  // the passage along the north side
  wall(B, uv(-80, 31), uv(-49, 31), { y: Y, t: 1.7, h: (x) => 1.9 + 0.5 * Math.sin(x * 0.5), rag: 0.3, seed: 12 });
  // the two octagonal rooms behind, standing to waist height
  for (const [u, v, s] of [[-86, 33, 13], [-86, 54, 14]]) for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * Math.PI / 4, b = a + Math.PI / 4; if (i === (v > 40 ? 6 : 1)) continue;
    wall(B, uv(u + 5 * Math.cos(a), v + 5 * Math.sin(a)), uv(u + 5 * Math.cos(b), v + 5 * Math.sin(b)), { t: 1.2, h: 1.2 + 0.4 * Math.sin(i * 2.1), rag: 0.2, end: 0, seed: s * 10 + i });
  }
}
export function build(ctx) { return masonryPart(ctx, 'west-iwan', westIwan); }
