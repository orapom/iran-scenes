// The hall's silvered chandelier (white-palace-014, 058, 092, 211): a ring studded with crystal, scrolled arms in two tiers with ~30 candle
// lamps, an inner ring of spear drops, bowed ribs running down to a fluted cup, bead chains up to the crown; and the
// smaller ones of the alcoves and the vestibule (212, 253), ten candles round a crystal stem on a long rod.
import { solo } from './kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-chandelier', name: { fa: 'لوستر سرسرای اول', en: 'White Palace: chandelier of the entrance hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.35, d: 1.35, h: 2.9 },
  sources: ['places/saadabad-palace/refs/white-palace (014, 058, 092, 211, 212)'], budget: { tris: 60000 },
};
const TAU = 6.28318, SILVER = 0xb9b2a0, WAX = 0xf1ead6;
export function candle(B, x, y, z, h = 0.13, s = 1) {   // a drip pan, a wax tube, a flame-shaped lamp
  B.gilt.paint(SILVER).lathe(x, z, [[0.006 * s, y - 0.05 * s], [0.012 * s, y - 0.03 * s], [0.045 * s, y - 0.008 * s], [0.047 * s, y], [0.016 * s, y + 0.004 * s], [0.016 * s, y + 0.03 * s]], 9);
  B.paint.paint(WAX).lathe(x, z, [[0.0125 * s, y + 0.02 * s], [0.012 * s, y + h * s]], 7); B.flame.paint(0xffffff).lathe(x, z, [[0.006 * s, y + h * s], [0.0155 * s, y + (h + 0.022) * s], [0.014 * s, y + (h + 0.04) * s], [0.005 * s, y + (h + 0.066) * s], [0.0, y + (h + 0.085) * s]], 7);
}
export const drop = (B, x, y, z, l, r = 0.012) => B.crystal.paint(0xffffff).lathe(x, z, [[0, y - l], [r, y - l * 0.72], [r * 0.75, y - l * 0.3], [r * 0.25, y - 0.004], [0, y]], 5);
export const beads = (B, a, b, n, sag, r = 0.008) => { for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * Math.PI), z = a[2] + (b[2] - a[2]) * t; B.crystal.paint(0xffffff).lathe(x, z, [[0, y - r], [r, y], [0, y + r]], 5); } };
export function chandelier(B, ceil) {   // at the origin: the ring's middle; the ceiling `ceil` above it
  const g = B.gilt; g.paint(SILVER); const R = 0.40, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
  // the great ring: two hoops with a row of crystal bosses, the small ring above
  for (const [r, y0, y1] of [[R, -0.025, -0.015], [R, 0.03, 0.04], [0.2, 0.17, 0.2]]) g.lathe(0, 0, [[r - 0.012, y0], [r + 0.012, y0], [r + 0.012, y1], [r - 0.012, y1], [r - 0.012, y0]], 40);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; B.crystal.paint(0xffffff).lathe(Math.cos(a) * (R + 0.004), Math.sin(a) * (R + 0.004), [[0, -0.018], [0.018, 0.002], [0.018, 0.012], [0, 0.032]], 6); }
  // arms: 8 pairs low and long, 8 between them higher, 6 on the small ring
  const arm = (a, r0, y0, r1, y1, dip) => { g.paint(SILVER); const pts = []; for (let i = 0; i <= 11; i++) { const t = i / 11; pts.push(P(a, r0 + (r1 - r0) * t, y0 + (y1 - y0) * t * t - dip * Math.sin(t * Math.PI * 0.95))); } g.tube(pts, 0.0065, 5); candle(B, ...P(a, r1, y1)); };
  for (let i = 0; i < 16; i++) arm(((i + 0.5) / 16) * TAU, R, 0, i % 2 ? 0.60 : 0.54, i % 2 ? 0.0 : 0.085, i % 2 ? 0.095 : 0.06);
  for (let i = 0; i < 8; i++) arm((i / 8) * TAU, 0.2, 0.18, 0.36, 0.22, 0.05); for (let i = 0; i < 6; i++) arm(((i + 0.3) / 6) * TAU, 0.02, -0.12, 0.2, -0.06, 0.03);
  // scrolls on the ring, ribs bowing down to the cup
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.paint(SILVER); g.tube(Array.from({ length: 12 }, (_, k) => { const t = k / 11; return P(a, 0.085 + (R - 0.085) * Math.sin((t * Math.PI) / 2) ** 1.6, -0.46 + 0.44 * t); }), 0.0075, 5); for (const s of [-1, 1]) g.tube(Array.from({ length: 13 }, (_, k) => { const t = k / 12, q = t * 5.2, w = 0.055 * (1 - t * 0.75), c = a + (s * (0.09 - Math.cos(q) * w)) / R; return P(c, R + 0.01, -0.07 + Math.sin(q) * w); }), 0.0045, 4); }
  g.lathe(0, 0, [[0, -0.63], [0.02, -0.615], [0.05, -0.59], [0.052, -0.5], [0.06, -0.485], [0.095, -0.475], [0.098, -0.46], [0.075, -0.45], [0.07, -0.43]], 20); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; g.tube([P(a, 0.055, -0.59), P(a, 0.056, -0.5)], 0.006, 4); }
  // drops: spears round an inner hoop, pears under the arms, bead chains to the crown
  g.lathe(0, 0, [[0.27, -0.10], [0.28, -0.10], [0.28, -0.09], [0.27, -0.09], [0.27, -0.10]], 32); for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU; drop(B, Math.cos(a) * 0.275, -0.10, Math.sin(a) * 0.275, 0.11 + 0.035 * (i % 2), 0.0075); } for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; drop(B, Math.cos(a) * 0.47, -0.10, Math.sin(a) * 0.47, 0.085, 0.02); drop(B, Math.cos(a + 0.2) * R, -0.03, Math.sin(a + 0.2) * R, 0.10, 0.018); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; beads(B, P(a, 0.2, 0.2), P(a, 0.055, 0.98), 40, 0.05, 0.0115); }
  g.paint(SILVER); g.lathe(0, 0, [[0.012, -0.45], [0.012, 0.3], [0.035, 0.34], [0.05, 0.38], [0.03, 0.43], [0.014, 0.47], [0.014, 0.7], [0.03, 0.74], [0.014, 0.78], [0.014, 0.95], [0.06, 0.97], [0.065, 1.0], [0.02, 1.03], [0.01, 1.06], [0.01, ceil - 0.1], [0.05, ceil - 0.06], [0.09, ceil - 0.01], [0, ceil]], 10); B.crystal.lathe(0, 0, [[0.012, 0.5], [0.045, 0.56], [0.045, 0.6], [0.012, 0.66]], 10);
}
export function smallChandelier(B, ceil, n = 10, R = 0.33) {
  const g = B.gilt, P = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; g.paint(0x9b8450); g.lathe(0, 0, [[0, -0.27], [0.02, -0.25], [0.012, -0.2], [0.05, -0.14], [0.055, -0.1], [0.02, -0.06], [0.015, 0.05], [0.035, 0.1], [0.012, 0.15], [0.012, 0.36], [0.05, 0.38], [0.012, 0.42], [0.008, 0.45], [0.008, ceil - 0.08], [0.05, ceil - 0.04], [0.06, ceil]], 10);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.paint(0x9b8450); g.tube(Array.from({ length: 10 }, (_, k) => { const t = k / 9; return P(a, 0.03 + (R - 0.03) * t, -0.08 + 0.09 * t * t - 0.085 * Math.sin(t * Math.PI)); }), 0.006, 5); candle(B, ...P(a, R, 0.01), 0.1, 0.9); drop(B, Math.cos(a) * R, -0.03, Math.sin(a) * R, 0.075, 0.012); beads(B, P(a, R * 0.92, 0), P(a, 0.05, 0.36), 16, 0.05, 0.007); beads(B, P(a, R, -0.01), P(a + TAU / n, R, -0.01), 9, 0.06, 0.006); }
}
export function build() { return solo((B) => chandelier(B, 2.7)); }
