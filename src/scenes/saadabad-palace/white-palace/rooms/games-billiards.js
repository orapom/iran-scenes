// The billiard things of the games room (white-palace-202, 219, 242, 288-290): the table of dark mahogany on eight turned bulbous legs, blue-green cloth, black leather
// pockets, balls and two long cues with their rest; the long green lamp over it; the tall stand with its fan of cues and the yellow cut-glass vase; the scoreboard on the wall.
import { shade, solo } from './props/kit.js';

export const meta = {
  id: 'saadabad-palace/white-palace-billiards', name: { fa: 'میز بیلیارد، چوب‌ها و تابلو امتیاز', en: 'White Palace: billiard table, cues, scoreboard' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 2.1, d: 3.9, h: 2.7 },
  sources: ['places/saadabad-palace/refs/white-palace (202, 219, 242, 288, 289, 290)'], budget: { tris: 26000 },
};
const MAHO = 0x401a10, DARK = 0x2c0f08, GOLD = 0xa8823a, IV = 0xe6d6a0;
const ball = (S, hex, x, y, z, r = 0.031) => S.paint(hex).lathe(x, z, Array.from({ length: 9 }, (_, i) => { const t = -1.5708 + (i / 8) * 3.1416; return [Math.max(0, Math.cos(t) * r), y + r + Math.sin(t) * r]; }), 14);
export function cue(B, a, b, r = 0.013) { const P = (t) => a.map((v, i) => v + (b[i] - v) * t); B.wood.paint(0xb98a4e).tube([P(0.28), P(1)], [r * 0.85, r * 0.42], 7); B.wood.paint(0x3a140c).tube([P(0.02), P(0.28)], [r * 1.15, r * 0.85], 7); B.paint.paint(0xe8e2d2).tube([P(0), P(0.02)], r * 1.2, 7); B.paint.tube([P(0.985), P(1)], r * 0.46, 6); }
export function billiard(B) {   // its length along z, the end with the cues towards -z
  const W = B.wood, hx = 1.05, hz = 1.95, T = 0.87, w = 0.15; shade(B, hx + 0.25, hz + 0.25, 1, 0.012);
  W.paint(MAHO); for (const k of [-1, 1]) { W.box(Math.min(k * hx, k * (hx - w)), T - 0.075, -hz, Math.max(k * hx, k * (hx - w)), T, hz); W.box(-hx + w, T - 0.075, Math.min(k * hz, k * (hz - w)), hx - w, T, Math.max(k * hz, k * (hz - w))); }
  // the apron: a deep frame with a rounded moulding under the rail and a shaped lower edge
  for (const [a, b, y0, y1] of [[0.05, 0.02, 0.72, 0.795], [0.10, 0.06, 0.55, 0.72]]) W.box(-hx + a, y0, -hz + a, hx - a, y1, hz - a);
  W.paint(DARK); for (const k of [-1, 1]) { for (let i = 0; i < 3; i++) { const z = -1.1 + i * 1.1; for (let j = -4; j < 4; j++) { const f = (q) => 0.55 - 0.07 * (1 - (q / 4) ** 2), z0 = z + j * 0.1, z1 = z0 + 0.1, x = k * (hx - 0.1); W.quad([x, f(j), z0], [x, f(j + 1), z1], [x, 0.56, z1], [x, 0.56, z0], [[0, z0], [0, z1], [0.1, z1], [0.1, z0]], [k, 0, 0]); } } for (let j = -4; j < 4; j++) { const f = (q) => 0.55 - 0.09 * (1 - (q / 4) ** 2), x0 = j * 0.17, x1 = x0 + 0.17, z = k * (hz - 0.1); W.quad([x0, f(j), z], [x1, f(j + 1), z], [x1, 0.56, z], [x0, 0.56, z], [[x0, 0], [x1, 0], [x1, 0.1], [x0, 0.1]], [0, 0, k]); } }
  const leg = [[0.075, 0], [0.095, 0.02], [0.095, 0.05], [0.06, 0.075], [0.07, 0.11], [0.115, 0.19], [0.135, 0.28], [0.125, 0.36], [0.085, 0.42], [0.075, 0.44], [0.105, 0.455], [0.105, 0.485], [0.08, 0.5], [0.1, 0.52], [0.1, 0.57]];
  W.paint(MAHO); for (const x of [-0.78, 0.78]) for (const z of [-1.62, -0.55, 0.55, 1.62]) W.lathe(x, z, leg, 18);
  const C = B.velvet, y = T - 0.045, ix = hx - w, iz = hz - w; C.paint(0x1e6d6c).quad([-ix, y, iz], [ix, y, iz], [ix, y, -iz], [-ix, y, -iz], [[-ix, iz], [ix, iz], [ix, -iz], [-ix, -iz]], [0, 1, 0]);
  C.paint(0x195b5a); const L = 0.055; for (const k of [-1, 1]) { for (const [a, b] of [[-iz + 0.09, -0.07], [0.07, iz - 0.09]]) C.box(k > 0 ? ix - L : -ix, y, a, k > 0 ? ix : -ix + L, T - 0.004, b); C.box(-ix + 0.09, y, k > 0 ? iz - L : -iz, ix - 0.09, T - 0.004, k > 0 ? iz : -iz + L); }
  for (const x of [-1, 1]) for (const z of [-1, 0, 1]) { const px = x * (ix + (z ? 0.0 : 0.045)), pz = z * iz; B.leather.paint(0x0c0a09).lathe(px, pz, [[0.03, T - 0.2], [0.065, T - 0.14], [0.075, T - 0.02], [0.085, T + 0.006], [0.062, T + 0.008], [0.055, T - 0.05]], 16); if (z) W.paint(DARK).lathe(x * (hx - 0.055), z * (hz - 0.055), [[0.075, 0.6], [0.08, T - 0.08], [0.078, T + 0.002], [0, T + 0.003]], 14); }
  B.paint.paint(0xe9e4d6); for (const x of [-1, 1]) for (let i = 1; i < 8; i++) if (i !== 4) B.paint.box(x * (hx - 0.07) - 0.006, T, -iz + (i * iz) / 4 - 0.006, x * (hx - 0.07) + 0.006, T + 0.002, -iz + (i * iz) / 4 + 0.006); B.paint.box(-0.05, 0.76, -hz + 0.012, 0.05, 0.785, -hz + 0.02);
  for (const [x, z, h] of [[0.15, -1.1, IV], [-0.35, -1.32, IV], [0.42, -0.85, IV], [-0.18, -0.72, 0x1a1614], [-0.5, -0.9, IV], [0.3, -0.35, IV], [-0.05, 0.1, IV], [0.45, 0.35, IV], [-0.4, 0.25, IV], [-0.62, -1.45, 0x7a1512]]) ball(B.lacquer, h, x, y, z);
  cue(B, [-0.62, T + 0.02, -2.12], [-0.12, T, -0.72]); cue(B, [-0.78, T + 0.02, -2.08], [-0.2, T, -0.74]); B.gilt.paint(0x8c8f90).tube([[-0.24, T + 0.03, -0.72], [-0.25, T - 0.035, -0.68], [-0.08, T - 0.035, -0.67], [-0.09, T + 0.03, -0.71]], 0.006, 6);
}
export function tableLamp(B, up) {   // at the shade's lower edge; the ceiling `up` above it
  const G = B.gilt; G.paint(GOLD); for (const z of [-0.6, 0.6]) G.tube([[0, 0.26, z], [0, up, z]], 0.009, 6); G.tube([[0, 0.27, -0.85], [0, 0.27, 0.85]], 0.014, 8);
  const S = B.lacquer, a = 0.3, b = 0.98, t = 0.09, c = 0.78, h = 0.24; S.paint(0x0f4a34); const lo = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]], hi = [[-t, h, -c], [t, h, -c], [t, h, c], [-t, h, c]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; S.quad(lo[j], lo[i], hi[i], hi[j], [[0, 0], [1, 0], [1, 0.3], [0, 0.3]]); } S.quad(hi[3], hi[2], hi[1], hi[0]);
  const L = B.lampshade; L.wash = 1; L.paint(0xfff2d2); L.quad([-a + 0.03, 0.03, -b + 0.05], [a - 0.03, 0.03, -b + 0.05], [a - 0.03, 0.03, b - 0.05], [-a + 0.03, 0.03, b - 0.05], undefined, [0, -1, 0]);
}
export function cueStand(B) {   // a tall mahogany stand seen from its face (+z): gilt mounts at the corners, the rack before it, the vase on top
  const W = B.wood, G = B.gilt, h = 1.9; shade(B, 0.4, 0.45, 0.9, 0.024); W.paint(MAHO); W.box(-0.29, 0.1, -0.2, 0.29, h - 0.1, 0.12); W.paint(DARK); W.box(-0.32, 0, -0.22, 0.32, 0.1, 0.16); W.box(-0.33, h - 0.1, -0.23, 0.33, h - 0.05, 0.16); W.box(-0.36, h - 0.05, -0.25, 0.36, h, 0.19);
  for (const s of [-1, 1]) { G.paint(GOLD); for (const [y, r] of [[h - 0.16, 0.03], [h - 0.25, 0.024], [h - 0.34, 0.017]]) G.lathe(s * 0.27, 0.12, [[0, y - r * 1.6], [r, y], [r * 0.6, y + r], [0, y + r * 1.5]], 8); G.slab((u, v, d) => [u, v, 0.12 + d], s * 0.27 - 0.03, s * 0.27 + 0.03, h - 0.14, h - 0.11, 0, 0.03); }
  // the round rack: two rings, a dish, a dozen cues leaning together
  W.paint(DARK); W.lathe(0, 0.3, [[0.2, 0], [0.22, 0.03], [0.2, 0.06], [0.05, 0.07], [0.02, 0.09], [0.02, 1.5]], 20); const ring = (y, r) => W.tube(Array.from({ length: 21 }, (_, i) => [Math.cos(i * 0.314159) * r, y, 0.3 + Math.sin(i * 0.314159) * r]), 0.013, 6); ring(1.5, 0.13); for (let i = 0; i < 3; i++) W.tube([[0, 1.5, 0.3], [Math.cos(i * 2.1) * 0.13, 1.5, 0.3 + Math.sin(i * 2.1) * 0.13]], 0.008, 5);
  for (let i = 0; i < 11; i++) { const t = (i / 11) * 6.283, e = t + 0.7; cue(B, [Math.cos(t) * 0.17, 0.075, 0.3 + Math.sin(t) * 0.17], [Math.cos(e) * 0.12, 1.5 + 0.22 * ((i * 7) % 5) / 5, 0.3 + Math.sin(e) * 0.12], 0.0135); }
  // the yellow cut-glass vase between gilt figures
  const V = B.lacquer; V.paint(0xb9a21c).lathe(0, -0.02, [[0.07, h], [0.075, h + 0.02], [0.04, h + 0.05], [0.06, h + 0.1], [0.085, h + 0.2], [0.08, h + 0.27], [0.055, h + 0.32], [0.08, h + 0.4], [0.07, h + 0.4], [0.045, h + 0.32]], 10); G.paint(GOLD).lathe(0, -0.02, [[0.14, h], [0.15, h + 0.012], [0.08, h + 0.02]], 18); for (const s of [-1, 1]) G.tube([[s * 0.09, h + 0.34, -0.02], [s * 0.12, h + 0.25, -0.02], [s * 0.1, h + 0.12, -0.02], [s * 0.06, h + 0.06, -0.02]], [0.012, 0.018, 0.02, 0.008], 6);
}
export function scoreboard(B) {   // at its middle, on the wall (+z out): slats, a slate between, a rail with ivory figures
  const W = B.wood, a = 0.55, h = 0.5, at = (u, v, d) => [u, v, d]; W.paint(DARK); W.slab(at, -a, a, -h, h, 0, 0.035); W.paint(MAHO); for (const [u0, u1, v0, v1] of [[-a - 0.03, a + 0.03, h - 0.04, h + 0.04], [-a - 0.03, a + 0.03, -h - 0.05, -h + 0.02], [-a, -a + 0.05, -h, h], [a - 0.05, a, -h, h], [-a, a, -0.27, -0.22]]) W.slab(at, u0, u1, v0, v1, 0.03, 0.075);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) W.slab(at, Math.min(s * 0.2, s * 0.49), Math.max(s * 0.2, s * 0.49), -0.18 + i * 0.07, -0.13 + i * 0.07, 0.035, 0.05); B.leather.paint(0x23282c).slab(at, -0.17, 0.17, -0.2, 0.44, 0.035, 0.045);
  B.paint.paint(0xcfc7ae).slab(at, -a + 0.07, a - 0.07, -0.4, -0.34, 0.035, 0.055); B.paint.paint(0x2a221a); for (let i = 0; i < 20; i++) { const u = -a + 0.1 + (i * (2 * a - 0.2)) / 19; B.paint.slab(at, u - 0.004 - (i > 8 ? 0.005 : 0), u + 0.004 + (i > 8 ? 0.005 : 0), -0.385, -0.355, 0.055, 0.057); } B.gilt.paint(GOLD); for (const u of [-0.3, 0.12]) B.gilt.slab(at, u - 0.012, u + 0.012, -0.36, -0.3, 0.055, 0.075);
}
export function build() { return solo((B) => billiard(B), 2); }
