// The gilt mirrors in the hall's corners (white-palace-044, 085, 093, 171): an upright glass leaning out a little from the wall, a carved
// frame with rosettes at the lower corners, a crest of a laurel wreath between trophies and branches.
import { solo } from './kit.js';
import { cellUV } from '../relief.js';

export const meta = {
  id: 'saadabad-palace/white-palace-mirror', name: { fa: 'آینهٔ زرین', en: 'White Palace: gilt mirror' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 0.92, d: 0.16, h: 1.72 },
  sources: ['places/saadabad-palace/refs/white-palace (044, 085, 093, 171)'], budget: { tris: 500 },
};
export function mirror(B) {   // at the wall's face, looking along +z; y = 0 the glass's middle
  const w = 0.39, h = 0.58, lean = (v) => 0.03 + 0.10 * (v + h) / (2 * h), at = (u, v, d) => [u, v, lean(v) + d], g = B.gilt, b = 0.065;
  B.mirror.paint(0xffffff).pane(at, -w, w, -h, h, 0.0); g.paint(0x94753f);
  for (const [d0, d1, i, o] of [[0, 0.03, 0, b], [0.03, 0.05, 0.012, 0.03], [0.03, 0.045, 0.045, b]]) { g.slab(at, -w - o, -w - i, -h - i, h + i, d0, d1); g.slab(at, w + i, w + o, -h - i, h + i, d0, d1); g.slab(at, -w - o, w + o, h + i, h + o, d0, d1); g.slab(at, -w - o, w + o, -h - o, -h - i, d0, d1); }
  for (const s of [-1, 1]) { g.box(s * (w + 0.035) - 0.05, -h - 0.1, lean(-h), s * (w + 0.035) + 0.05, -h + 0.0, lean(-h) + 0.07); g.lathe(s * (w + 0.035), lean(-h) + 0.03, [[0.0, -h - 0.17], [0.022, -h - 0.15], [0.03, -h - 0.1]], 8); }
  const q = cellUV('crest'); B.giltRelief.paint(0x9a7a42).quad(at(-w - 0.09, h + 0.02, 0.045), at(w + 0.09, h + 0.02, 0.045), at(w + 0.09, h + 0.56, 0.03), at(-w - 0.09, h + 0.56, 0.03), q); B.giltRelief.paint(0x8a6d38).quad(at(-w - 0.08, h + 0.02, 0.02), at(w + 0.08, h + 0.02, 0.02), at(w + 0.08, h + 0.55, 0.005), at(-w - 0.08, h + 0.55, 0.005), q);
}
export function build() { return solo((B) => mirror(B)); }
