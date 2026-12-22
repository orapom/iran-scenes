// The mirrors of the upper hall (white-palace-100, 126, 170, 240): a plate of ~0.8 x 1 m in a plain dark frame with gilt inner and outer beads, hung leaning well out from the wall.
import { solo } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-plain-mirror', name: { fa: 'آینهٔ قاب‌چوبی سرسرای دوم', en: 'White Palace: wood-framed mirror of the upper hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.0, d: 0.28, h: 1.25 }, sources: ['places/saadabad-palace/refs/white-palace (100, 126, 170, 240)'], budget: { tris: 90 },
};
export function plainMirror(B, w = 0.8, h = 1.02) {
  const a = w / 2, b = h / 2, f = 0.085, at = (u, v, d) => [u, v, 0.03 + 0.2 * ((v + b) / h) + d]; B.mirror.paint(0xffffff).pane(at, -a, a, -b, b, 0.01);
  const fr = (Q, c, i, o, d) => { Q.paint(c); Q.slab(at, -a - o, -a - i, -b - i, b + i, -0.02, d); Q.slab(at, a + i, a + o, -b - i, b + i, -0.02, d); Q.slab(at, -a - o, a + o, b + i, b + o, -0.02, d); Q.slab(at, -a - o, a + o, -b - o, -b - i, -0.02, d); }; fr(B.gilt, 0x9a7a3c, 0, 0.016, 0.02); fr(B.wood, 0x3c2012, 0.016, f - 0.014, 0.03); fr(B.gilt, 0x8e6f36, f - 0.014, f, 0.024);
}
export function build() { return solo((B) => plainMirror(B)); }
