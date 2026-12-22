// The upper hall's great chandelier in gilt bronze (white-palace-048, 100, 126, 170, 240): a pierced hoop of ornaments with some twenty candles on long scrolled arms
// outside it and eight inside, ribs curling down to a cup, eight ropes of long links gathered in a leafy crown, a chain up to the lantern's
// ceiling. ~2.1 m across, its foot ~2.8 m above the floor (170, through the solved camera).
import { solo } from '../props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-ring-chandelier', name: { fa: 'لوستر حلقه‌ای سرسرای دوم', en: 'White Palace: ring chandelier of the upper hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.1, d: 2.1, h: 9 },
  sources: ['places/saadabad-palace/refs/white-palace (048, 100, 126, 170, 240)'], budget: { tris: 62000 },
};
const TAU = 6.28318, GOLD = 0xa8803a, DARK = 0x7a5a26;
function candle(B, x, y, z, h = 0.17) {
  B.gilt.paint(GOLD).lathe(x, z, [[0.008, y - 0.06], [0.022, y - 0.04], [0.012, y - 0.025], [0.05, y - 0.006], [0.053, y], [0.02, y + 0.006], [0.024, y + 0.04], [0.018, y + 0.045]], 8);
  B.paint.paint(0xefe8d4).lathe(x, z, [[0.0145, y + 0.03], [0.014, y + h]], 7); B.flame.paint(0xffffff).lathe(x, z, [[0.007, y + h], [0.019, y + h + 0.026], [0.016, y + h + 0.05], [0.006, y + h + 0.08], [0, y + h + 0.105]], 7);
}
export function ringChandelier(B, ceil) {
  const g = B.gilt, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r], R = 0.68;
  g.paint(GOLD); for (const [y0, y1] of [[-0.055, -0.035], [0.045, 0.07]]) g.lathe(0, 0, [[R - 0.018, y0], [R + 0.02, y0], [R + 0.024, (y0 + y1) / 2], [R + 0.02, y1], [R - 0.018, y1], [R - 0.018, y0]], 56);
  // the hoop's openwork: rings and small lozenges between two rims
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, n = 10; g.paint(i % 2 ? GOLD : 0xb68d44); if (i % 2) { g.tube(Array.from({ length: n + 1 }, (_, k) => { const t = (k / n) * TAU; return P(a + (Math.cos(t) * 0.036) / R, R, 0.005 + Math.sin(t) * 0.036); }), 0.006, 4); } else for (const s of [-1, 1]) g.tube([P(a, R, -0.04), P(a + (s * 0.028) / R, R, 0.005), P(a, R, 0.05)], 0.006, 4); }
  // twenty arms: down from the hoop, out and up in an S, a curl at the root
  const N = 20; for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * TAU, hi = i % 2, r1 = hi ? 0.98 : 1.06, y1 = hi ? 0.15 : 0.06; g.paint(GOLD); const pts = [], rr = []; for (let k = 0; k <= 13; k++) { const t = k / 13; pts.push(P(a, R + 0.01 + (r1 - R) * (1 - (1 - t) ** 1.5), -0.02 + (y1 + 0.02) * t ** 2.2 - 0.115 * Math.sin(t * Math.PI * 0.92))); rr.push(0.0125 - 0.0045 * t); } g.tube(pts, rr, 6); g.tube(Array.from({ length: 9 }, (_, k) => { const q = (k / 8) * 5.0, w = 0.042 * (1 - k / 11); return P(a, R + 0.13 + Math.cos(q) * w, -0.045 + Math.sin(q) * w); }), 0.006, 4); candle(B, ...P(a, r1, y1)); }
  for (let i = 0; i < 8; i++) { const a = ((i + 0.25) / 8) * TAU; g.paint(GOLD); g.tube(Array.from({ length: 8 }, (_, k) => { const t = k / 7; return P(a, R - 0.02 - 0.2 * t, -0.03 - 0.09 * Math.sin(t * Math.PI * 0.8) + 0.03 * t); }), 0.0085, 5); candle(B, ...P(a, R - 0.22, 0.0), 0.13); }
  // ribs down to the cup
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, pts = [], rr = []; for (let k = 0; k <= 14; k++) { const t = k / 14; pts.push(P(a, 0.12 + (R - 0.14) * (1 - (1 - t) ** 1.7), -0.36 + 0.32 * t ** 1.5 - 0.055 * Math.sin(t * Math.PI))); rr.push(0.016 - 0.006 * t); } g.paint(i % 2 ? GOLD : DARK); g.tube(pts, rr, 6); g.tube(Array.from({ length: 9 }, (_, k) => { const q = -1 + (k / 8) * 5.2, w = 0.05 * (1 - k / 11); return P(a, 0.17 + Math.cos(q) * w, -0.41 + Math.sin(q) * w); }), 0.0075, 5); }
  g.paint(GOLD); g.lathe(0, 0, [[0, -0.52], [0.02, -0.5], [0.035, -0.47], [0.02, -0.45], [0.075, -0.42], [0.115, -0.37], [0.125, -0.33], [0.1, -0.31], [0.12, -0.28], [0.13, -0.18], [0.145, -0.16], [0.1, -0.15], [0, -0.15]], 20); B.crystal.paint(0xffffff).lathe(0, 0, [[0.05, -0.15], [0.1, -0.1], [0.09, -0.02], [0.04, 0.04], [0, 0.05]], 14);
  // the ropes: long links, alternately broad and thin, eight of them to the crown
  const TOP = 1.78; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, n = 15; for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 0.9) / n, q = (t) => P(a, 0.13 + (R - 0.13) * (1 - t) ** 1.12, 0.07 + (TOP - 0.07) * t); g.paint(k % 3 === 1 ? 0xb99048 : DARK); g.tube([q(t0), q((t0 + t1) / 2), q(t1)], k % 3 === 1 ? [0.006, 0.02, 0.006] : [0.007, 0.0095, 0.007], 5); } }
  g.paint(GOLD); g.lathe(0, 0, [[0, TOP - 0.16], [0.04, TOP - 0.12], [0.03, TOP - 0.06], [0.1, TOP - 0.02], [0.15, TOP + 0.02], [0.155, TOP + 0.06], [0.11, TOP + 0.08], [0.14, TOP + 0.13], [0.15, TOP + 0.2], [0.09, TOP + 0.27], [0.05, TOP + 0.3], [0.07, TOP + 0.35], [0.03, TOP + 0.4], [0.012, TOP + 0.43]], 20); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.tube([P(a, 0.14, TOP + 0.04), P(a, 0.19, TOP + 0.12), P(a, 0.2, TOP + 0.19)], [0.012, 0.016, 0.004], 5); }
  // the chain
  const y0 = TOP + 0.42, n = Math.floor((ceil - 0.1 - y0) / 0.085); for (let i = 0; i < n; i++) { const y = y0 + i * 0.085, c = i % 2, e = 0.021; g.paint(DARK); g.tube(Array.from({ length: 7 }, (_, k) => { const t = (k / 6) * TAU; return c ? [Math.sin(t) * e, y + 0.05 - Math.cos(t) * 0.055, 0] : [0, y + 0.05 - Math.cos(t) * 0.055, Math.sin(t) * e]; }), 0.006, 3); } g.paint(GOLD); g.lathe(0, 0, [[0.012, ceil - 0.14], [0.05, ceil - 0.1], [0.13, ceil - 0.05], [0.16, ceil - 0.01], [0, ceil]], 18);
}
export function build() { return solo((B) => ringChandelier(B, 3.2), 1.6); }
