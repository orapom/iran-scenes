// The state dining hall's chairs (white-palace-114, 162, 177; stills of the walk-through): dark mahogany on sabre legs, a broad curved tablet for the
// top rail and a thin bar below it, a loose seat in mustard cloth; the ones along the walls have scrolled arms. Sizes from the solved
// tables: seat 0.46 m, back 0.88 m (D: +-3 cm). Drawn once and set out as instances (dining.js).
import { solo, shade } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-klismos', name: { fa: 'صندلی ماهون سفره‌خانه', en: 'White Palace: mahogany chair of the state dining hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.5, d: 0.56, h: 0.88 },
  sources: ['places/saadabad-palace/refs/white-palace (114, 162, 177, 225)'], budget: { tris: 700 },
};
const WOOD = 0x3a140d, SEAT = 0x67491a;
export function klismos(B, arms = false) {   // looking along +z
  const W = B.wood; shade(B, 0.36, 0.38, 0.75, 0.024); W.paint(WOOD);
  for (const s of [-1, 1]) {
    W.tube([[s * 0.2, 0.44, 0.2], [s * 0.205, 0.3, 0.235], [s * 0.212, 0.14, 0.25], [s * 0.22, 0, 0.3]], [0.021, 0.02, 0.016, 0.012], 5);
    W.tube([[s * 0.21, 0, -0.33], [s * 0.2, 0.16, -0.25], [s * 0.195, 0.34, -0.2], [s * 0.195, 0.46, -0.2], [s * 0.2, 0.64, -0.235], [s * 0.21, 0.8, -0.285], [s * 0.215, 0.87, -0.3]], [0.012, 0.016, 0.021, 0.022, 0.018, 0.016, 0.014], 5);
    W.box(s * 0.2 - 0.016, 0.385, -0.2, s * 0.2 + 0.016, 0.44, 0.2, 'zZ');
    if (arms) { W.tube([[s * 0.21, 0.67, -0.24], [s * 0.245, 0.69, -0.1], [s * 0.25, 0.68, 0.06], [s * 0.245, 0.62, 0.13], [s * 0.24, 0.575, 0.09], [s * 0.24, 0.6, 0.05]], [0.014, 0.016, 0.017, 0.016, 0.013, 0.008], 5); W.tube([[s * 0.245, 0.62, 0.12], [s * 0.225, 0.52, 0.08], [s * 0.205, 0.42, 0.12]], 0.013, 4); }
  }
  W.box(-0.2, 0.385, 0.185, 0.2, 0.44, 0.215, 'xX'); W.box(-0.2, 0.385, -0.215, 0.2, 0.44, -0.185, 'xX');
  // the tablet and the thin bar, bowed back between the stiles
  const bow = (y0, y1, th, w) => { const n = 7, P = (i, d, y) => { const t = (i / n) * 2 - 1; return [t * w, y, -0.285 - 0.05 * (1 - t * t) - (y - 0.8) * 0.2 + d]; }; for (let i = 0; i < n; i++) { W.quad(P(i, th, y0), P(i + 1, th, y0), P(i + 1, th, y1), P(i, th, y1)); W.quad(P(i + 1, 0, y0), P(i, 0, y0), P(i, 0, y1), P(i + 1, 0, y1)); W.quad(P(i, th, y1), P(i + 1, th, y1), P(i + 1, 0, y1), P(i, 0, y1)); W.quad(P(i, 0, y0), P(i + 1, 0, y0), P(i + 1, th, y0), P(i, th, y0)); } W.quad(P(n, th, y0), P(n, 0, y0), P(n, 0, y1), P(n, th, y1)); W.quad(P(0, 0, y0), P(0, th, y0), P(0, th, y1), P(0, 0, y1)); };
  bow(0.755, 0.885, 0.024, 0.245); { const n = 6; W.tube(Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * 2 - 1; return [t * 0.2, 0.62, -0.23 - 0.045 * (1 - t * t)]; }), 0.011, 4); }
  B.velvet.paint(SEAT).cushion(-0.215, 0.425, -0.2, 0.215, 0.488, 0.225, 0.018, 3);
}
export function build() { return solo((B) => { klismos(B); }); }
