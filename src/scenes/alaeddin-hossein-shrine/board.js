// The sign box on the clock tower's base: a boxed frame with a lean-to roof of dark sheet, standing on the base beside the shaft, printed cloth on
// its sides (mh-16, May 2025: blue with white words; bl07 shows navy with a turquoise border, c2017-3 a flat pale board: it is changed from season
// to season). Only the first line can be read, «بسم الله الرحمن الرحیم»; for the two lines under it stand plain pale strips. On the side toward the
// court the photo shows a printed picture of two persons: left plain. Below it on the east wall a grey air cooler and a dark door plate (mh-16).
import { canvas, line, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/tower-sign.js';
import { shared } from './context.js';
import { Bag, box, face, quads } from './kit.js';
import { CLOCK } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/board', name: { fa: 'تابلوی پای برج ساعت', en: 'The sign box by the clock tower' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.4, d: 6.9, h: 2.7 },
  sources: ['reference photos mh-16, bl07 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 200, textures: 1 },
};
export function boardSheet(k = 1) {
  const W = Math.round(1024 * k), H = Math.round(440 * k), [c, g] = canvas(W, H), q = g.createLinearGradient(0, 0, W * 0.3, H); q.addColorStop(0, '#2463a6'); q.addColorStop(1, '#1c4f8c'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  // the cloth hangs in faint folds from its hooks, its seams show
  for (let i = 0; i < 26; i++) { const x = (i + 0.5) / 26 * W, f = g.createLinearGradient(x - W / 60, 0, x + W / 60, 0); f.addColorStop(0, 'rgba(0,0,20,0)'); f.addColorStop(0.5, `rgba(${i % 2 ? '255,255,255' : '0,0,20'},0.06)`); f.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = f; g.fillRect(x - W / 60, 0, W / 30, H); } g.fillStyle = 'rgba(0,0,20,0.18)'; for (const x of [0.333, 0.667]) g.fillRect(W * x, 0, 1.5, H);
  const [b] = TEXTS.basmala; g.save(); g.shadowColor = 'rgba(8,24,60,0.7)'; g.shadowOffsetY = 3 * k; line(g, b, W * 0.27, W * 0.73, H * 0.33, W * 0.46 / b.w * 1000, '#f3f3ee', 1.5, 26, GLYPHS); g.restore();
  g.fillStyle = 'rgba(226,232,238,0.5)'; for (const [y, w] of [[0.52, 0.76], [0.68, 0.52]]) { g.beginPath(); g.roundRect(W * (0.5 - w / 2), H * y, W * w, H * 0.07, H * 0.035); g.fill(); } g.fillStyle = 'rgba(226,232,238,0.35)'; g.fillRect(W * 0.38, H * 0.87, W * 0.24, H * 0.018); return tex(c, false);
}
export function board(B, M) {
  const Q = CLOCK, b = Q.base, x0 = Q.x1 + 0.02, x1 = b.x1 + 0.06, z0 = b.z0 - 0.04, z1 = b.z1 + 0.06, y0 = b.h + 0.06, y1 = y0 + 2.36, put = (m, L, z, ry, x) => B.add(m, L.rotateY(ry).translate(x, 0, z)), cloth = (w) => face([[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], [], { u0: -w / 2, su: w, v0: y0, sv: y1 - y0 });
  put(M.board, cloth(x1 - x0), z1, 0, (x0 + x1) / 2); put(M.board, cloth(z1 - z0), (z0 + z1) / 2, Math.PI / 2, x1); put(M.signPlain, cloth(x1 - x0), z0, Math.PI, (x0 + x1) / 2); put(M.signPlain, cloth(z1 - z0), (z0 + z1) / 2, -Math.PI / 2, x0);
  // the frame, a pale strip over the cloth, the roof sloping to the court
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) B.add(M.iron, box(x - 0.04, x + 0.04, y0 - 0.06, y1 + 0.3, z - 0.04, z + 0.04)); for (const y of [y0 - 0.05, y1]) { B.add(M.iron, box(x0, x1, y, y + 0.05, z1 - 0.01, z1 + 0.05)); B.add(M.iron, box(x0, x1, y, y + 0.05, z0 - 0.05, z0 + 0.01)); B.add(M.iron, box(x1 - 0.01, x1 + 0.05, y, y + 0.05, z0, z1)); }
  B.add(M.signPlain, box(x0, x1, y1 + 0.05, y1 + 0.2, z1 - 0.05, z1 - 0.02)); B.add(M.signPlain, box(x1 - 0.05, x1 - 0.02, y1 + 0.05, y1 + 0.2, z0, z1)); const r = (z) => y1 + 0.24 + 0.16 * (z1 - z) / (z1 - z0), a = z0 - 0.22, c = z1 + 0.22, L = x0 - 0.04, R = x1 + 0.22; for (const [o, n] of [[0, 1], [-0.05, -1]]) B.add(M.obsDark, quads([[[L, r(c) + o, c], [R, r(c) + o, c], [R, r(a) + o, a], [L, r(a) + o, a], [0, n, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); B.add(M.obsDark, box(L, R, r(c) - 0.06, r(c), c - 0.02, c)); B.add(M.obsDark, box(R - 0.02, R, r(c) - 0.06, r(c), a, c));
  // on the east wall the air cooler with its duct, by the door its dark plate
  B.add(M.cabin, box(b.x1, b.x1 + 0.55, 2.35, 3.5, 26.2, 27.1)); B.add(M.louvreGrey, box(b.x1 + 0.55, b.x1 + 0.57, 2.5, 3.35, 26.3, 27.0)); for (let i = 0; i < 9; i++) B.add(M.cabin, box(b.x1 + 0.565, b.x1 + 0.58, 2.55 + i * 0.09, 2.57 + i * 0.09, 26.3, 27.0)); for (const z of [26.3, 27.0]) B.add(M.iron, box(b.x1, b.x1 + 0.5, 2.28, 2.35, z - 0.02, z + 0.02)); B.add(M.obsDark, box(-24.0, -22.6, 2.72, 3.45, b.z0 - 0.1, b.z0 - 0.03)); B.add(M.iron, box(-24.04, -22.56, 2.68, 3.49, b.z0 - 0.08, b.z0 - 0.02));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('board'); board(B, M); return B.group(); }
