// The palace's south-west rooms, the group with the gable: a hall whose south wall still has its rounded gable with a
// narrow arched window over the door, a tall broken pier 11 m high with the plaster of a vaulted niche on it, and going
// north along the shore four tall stumps that stand on their reflections.
import { masonryPart } from './context.js';
import { wall, heap, smooth01 } from './wall.js';
import { uv } from './geo.js';

export const meta = { id: 'takht-e-soleyman/southwest-rooms', name: { fa: 'اتاق‌های جنوب باختری کاخ', en: 'South-west rooms of the palace' }, kind: 'building', place: 'takht-e-soleyman', made: 'code',
  size: { w: 20, d: 52, h: 13 }, sources: ['places/takht-e-soleyman/NOTES.md#south-west-rooms'], budget: { tris: 40000 } };

export function southwestRooms(B) {
  let n = 900; const W = (u0, v0, u1, v1, t, h, o = {}) => wall(B, uv(u0, v0), uv(u1, v1), { t, h, kind: 0, s: 0.4, rag: 0.12, seed: n++, ...o });
  // the gable wall, 15 m long: door and window in line under the gable, a lower wing with its own door
  const gable = (s) => s < 5 ? 4.6 : 4.8 + 3.3 * Math.sqrt(Math.max(0, 1 - Math.pow((s - 10) / 5.1, 2)));
  W(-73.2, 185, -62.9, 185, 0.95, (s) => Math.max(0.2, gable(s + 4.8) - 4.4), { y: 1.3 + 4.4, s: 0.28, sink: 0.2, end: 0.04, rag: 0.14, open: [{ at: 5.2, w: 0.8, spring: 1.75, rise: 0.55 }] });
  W(-78, 185, -63, 185, 1.1, 4.5, { y: 1.3, s: 0.3, rag: 0.03, end: 0.08, open: [{ at: 2.2, w: 1.5, spring: 2.6, rise: 0 }, { at: 10, w: 1.7, spring: 2.6, rise: 0 }] });
  W(-78, 185, -78, 170, 1.1, (s) => 4.7 - 0.12 * s, { rag: 0.3, open: [{ at: 8, w: 1.6, spring: 2.4, rise: 0.3 }] });
  W(-73, 184.6, -73, 173, 1.0, (s) => 4.6 + 0.5 * Math.sin(s), { rag: 0.4, open: [{ at: 5, w: 1.5, spring: 2.4, rise: 0.3 }] });
  // the tall pier and the wall that falls away from it
  W(-74.4, 171.2, -70.6, 171.2, 2.9, (s) => 11.4 - 0.7 * Math.abs(s - 1.4), { kind: 1, s: 0.26, rag: 0.5, loss: 0.2, end: 0.5, holes: [[1.4, 6.6, 1], [2.4, 4.9, 1]] });
  W(-76.6, 171.2, -74.0, 171.2, 2.4, (s) => 5.2 + 3.0 * smooth01(s / 2.4), { kind: 1, s: 0.3, rag: 0.5, loss: 0.2, end: 0.4 }); W(-71.4, 171.3, -69.4, 171.3, 2.0, (s) => 8.2 - 2.4 * smooth01(s / 1.6), { kind: 1, s: 0.3, rag: 0.5, loss: 0.2, end: 0.4 });
  W(-70.7, 171.0, -63.5, 171.0, 1.6, (s) => 4.4 - 2.2 * smooth01(s / 3) + 2.6 * Math.exp(-Math.pow((s - 6) / 1, 2)), { rag: 0.4, end: 0.5, open: [{ at: 3.4, w: 1.4, spring: 6, rise: 0 }] });
  W(-62.8, 184, -62.8, 178, 1.4, (s) => 4.9 - 0.1 * s, { rag: 0.1, end: 0.06 });
  heap(B, ...uv(-67.5, 168.5), 3.5, 1.7, 1.2, 0.2, n++);
  // the four stumps along the shore, thick at the foot, their tops torn to one side
  [[137.2, 6.4, 2.9], [143.4, 6.0, 2.3], [149.0, 6.2, 2.4], [157.8, 4.7, 2.0]].forEach(([v, h, w], i) => {
    W(-59.4, v, -59.4 - 0.2, v + w, 1.7, (s) => h - (i % 2 ? 1.1 : -0.8) * (s - w / 2) - 1.2 * Math.pow(Math.abs(s / w - 0.5) * 2, 3), { kind: 1, s: 0.26, rag: 0.5, loss: 0.2, end: 0.45, bat: 0.035 });
    W(-59.6, v + w + 0.7, -59.6, v + w + 2.4, 1.4, 1.7, { rag: 0.08, end: 0.05 });
  });
  W(-66, 137, -66, 160, 1.2, (s) => 1.6 + 0.4 * Math.sin(s * 0.7), { rag: 0.25, s: 0.5, open: [{ at: 10, w: 1.8, spring: 5, rise: 0 }] });
}
export function build(ctx) { return masonryPart(ctx, 'southwest-rooms', southwestRooms); }
