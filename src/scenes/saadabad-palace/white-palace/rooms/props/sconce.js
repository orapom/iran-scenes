// The wall lights of the hall (white-palace-085, 092, 093): a ribbon bow, three long tails of beads falling to a scrolled stem with
// five candle arms in two tiers, crystal drops, a tapering tassel below. The vestibule's are the same in gilt (208).
import { solo } from './kit.js';
import { candle, drop, beads } from './chandelier.js';

export const meta = {
  id: 'saadabad-palace/white-palace-sconce', name: { fa: 'دیوارکوب بلور', en: 'White Palace: crystal sconce' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.62, d: 0.34, h: 1.3 },
  sources: ['places/saadabad-palace/refs/white-palace (085, 092, 093, 208)'], budget: { tris: 5200 },
};
export function sconce(B, gilt = false) {   // at the wall's face, looking along +z; y = 0 the lower candles' pans
  const h = gilt ? 0xb5944f : 0x9c9483, g = B.gilt; g.paint(h);
  for (const s of [-1, 1]) g.tube(Array.from({ length: 12 }, (_, i) => { const a = (i / 11) * 6.0; return [s * (0.055 - 0.05 * Math.cos(a)), 0.80 + 0.035 * Math.sin(a), 0.03]; }), 0.009, 5); g.tube([[-0.02, 0.80, 0.03], [-0.07, 0.70, 0.025]], 0.007, 4); g.tube([[0.02, 0.80, 0.03], [0.07, 0.70, 0.025]], 0.007, 4);
  beads(B, [0, 0.8, 0.03], [0, 0.34, 0.05], 26, 0, 0.009); for (const s of [-1, 1]) beads(B, [0, 0.8, 0.03], [s * 0.15, 0.32, 0.06], 28, 0.05, 0.009);
  g.paint(h); g.lathe(0, 0.04, [[0, -0.42], [0.008, -0.40], [0.02, -0.14], [0.03, -0.10], [0.018, -0.06], [0.03, 0], [0.014, 0.05], [0.014, 0.3], [0.03, 0.34], [0, 0.37]], 8);
  for (const [x, z, y, k] of [[-0.24, 0.12, 0, 0], [0.24, 0.12, 0, 0], [-0.13, 0.24, -0.02, 0], [0.13, 0.24, -0.02, 0], [0, 0.29, -0.01, 0], [-0.13, 0.12, 0.17, 1], [0.13, 0.12, 0.17, 1]]) { g.paint(h); g.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [x * t, (k ? 0.12 : -0.07) + (y - (k ? 0.12 : -0.07)) * t * t - 0.055 * Math.sin(t * Math.PI), 0.04 + (z - 0.04) * t]; }), 0.0065, 5); candle(B, x, y, z, 0.11, 0.9); drop(B, x, y - 0.045, z, 0.08, 0.012); }
  for (let i = 0; i < 7; i++) drop(B, -0.12 + i * 0.04, -0.09, 0.1, 0.09, 0.008);
}
export function build() { return solo((B) => sconce(B)); }
