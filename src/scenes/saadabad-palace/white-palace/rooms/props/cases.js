// The cases of the hall (white-palace-014, 058, 181, 253; h39e16n 1:10): the tall mahogany cabinets beside the way to the vestibule with glazed
// doors, lit shelves and glazed pottery, and the glass case on a gilt stand with a small gold palm tree.
import { solo, shade, cabriole } from './kit.js';
import { rng } from '../../../../../tex.js';

export const meta = {
  id: 'saadabad-palace/white-palace-cases', name: { fa: 'ویترین‌های سرسرای اول', en: 'White Palace: cabinets of the entrance hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 1.3, d: 0.42, h: 2.55 },
  sources: ['places/saadabad-palace/refs/white-palace (014, 058, 181, 253)'], budget: { tris: 7000 },
};
export function cabinet(B, seed = 1) {   // its back on the wall, looking along +z
  const W = B.wood, w = 0.62, h = 2.5, r = rng(seed * 31 + 5), hex = 0x57270f; shade(B, 0.85, 0.5, 0.9); W.paint(hex);
  W.box(-w, 0, 0.02, w, 0.1, 0.42); W.box(-w, 0.1, 0.02, -w + 0.05, h, 0.4); W.box(w - 0.05, 0.1, 0.02, w, h, 0.4); W.box(-w - 0.03, h, 0, w + 0.03, h + 0.05, 0.44); W.box(-w - 0.06, h + 0.05, 0, w + 0.06, h + 0.09, 0.47); W.paint(0x8a4a20); W.box(-w + 0.05, 0.1, 0.03, w - 0.05, h, 0.05);
  B.flame.paint(0x9a8662); for (const x of [-0.3, 0.3]) B.flame.box(x - 0.12, h - 0.03, 0.2, x + 0.12, h - 0.02, 0.24);
  const ys = [0.12, 0.62, 1.12, 1.58, 2.02]; for (const y of ys.slice(1)) B.crystal.paint(0xffffff).box(-w + 0.05, y - 0.012, 0.06, w - 0.05, y, 0.33);
  const hues = [0x2f6f66, 0x8c5a34, 0xb9a57a, 0x3b5a78, 0x7a3b22, 0xcfc4a4, 0x4d6f45]; for (const y of ys) for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3 + (r() - 0.5) * 0.06, k = 0.05 + r() * 0.04, H = 0.12 + r() * 0.17, S = B.paint; S.paint(hues[Math.floor(r() * 7)]); if (r() < 0.3) S.lathe(x, 0.18, [[0.02, y], [k * 1.3, y + 0.05], [k * 1.45, y + 0.07], [k * 1.3, y + 0.065], [0, y + 0.02]], 14); else S.lathe(x, 0.18, [[k * 0.5, y], [k, y + H * 0.32], [k * 0.95, y + H * 0.5], [k * 0.35, y + H * 0.75], [k * 0.32, y + H * 0.9], [k * 0.5, y + H]], 12); }
  // the two leaves: frame, glazing bar, gilt line, lock plates; the glass is left open to the eye
  for (const s of [-1, 1]) { const x0 = s > 0 ? 0.004 : -w, x1 = s > 0 ? w : -0.004, f = 0.075; W.paint(hex); W.box(x0, 0.1, 0.4, x0 + f, h, 0.43); W.box(x1 - f, 0.1, 0.4, x1, h, 0.43); W.box(x0 + f, h - f, 0.4, x1 - f, h, 0.43); W.box(x0 + f, 0.1, 0.4, x1 - f, 0.1 + f, 0.43); W.box(x0 + f, 1.08, 0.4, x1 - f, 1.14, 0.43); B.gilt.paint(0xb08a3e); for (const [a, b, c, d] of [[x0 + f, x0 + f + 0.008, 0.18, h - f], [x1 - f - 0.008, x1 - f, 0.18, h - f]]) B.gilt.box(a, c, 0.425, b, d, 0.434); B.gilt.box(s * 0.045 - 0.014, 1.02, 0.43, s * 0.045 + 0.014, 1.2, 0.437); }
}
export function palmCase(B) {
  const g = B.gilt; shade(B, 0.6, 0.6, 0.9); g.paint(0x86692f); B.marble.paint(0xf0e6cc).box(-0.42, 0.72, -0.42, 0.42, 0.75, 0.42); g.box(-0.4, 0.62, -0.4, 0.4, 0.72, 0.4); for (const x of [-1, 1]) for (const z of [-1, 1]) cabriole(g, x * 0.34, z * 0.34, 0.66, x * 0.7, z * 0.7, 0.03);
  // the case widens upward: four slanted posts, a frame above and below
  const a = 0.25, b = 0.36, y0 = 0.75, y1 = 1.72; for (const x of [-1, 1]) for (const z of [-1, 1]) g.tube([[x * a, y0, z * a], [x * b, y1, z * b]], 0.02, 4); g.box(-a - 0.02, y0, -a - 0.02, a + 0.02, y0 + 0.13, a + 0.02); for (const s of [-1, 1]) { g.box(-b - 0.025, y1 - 0.02, s * b - 0.025, b + 0.025, y1 + 0.03, s * b + 0.025); g.box(s * b - 0.025, y1 - 0.02, -b - 0.025, s * b + 0.025, y1 + 0.03, b + 0.025); }
  g.paint(0x6f6a3a); g.lathe(0, 0, [[0.12, 0.88], [0.1, 0.92], [0.03, 0.95], [0.022, 1.0], [0.018, 1.3], [0.03, 1.33], [0, 1.36]], 8); g.paint(0x8f7a34); for (let i = 0; i < 14; i++) { const t = (i / 14) * 6.283 + (i % 2) * 0.2, L = 0.2 + 0.05 * (i % 3), up = 0.1 + 0.08 * (i % 2); g.tube([[0, 1.33, 0], [Math.cos(t) * L * 0.5, 1.36 + up, Math.sin(t) * L * 0.5], [Math.cos(t) * L, 1.33 + up * 0.4, Math.sin(t) * L], [Math.cos(t) * L * 1.12, 1.26 + up * 0.2, Math.sin(t) * L * 1.12]], [0.006, 0.02, 0.014, 0.003], 4); }
}
export function build() { return solo((B) => cabinet(B), 1.5); }
