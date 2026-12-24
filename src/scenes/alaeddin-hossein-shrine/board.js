// The sign box on the clock tower's base: a boxed frame with a lean-to roof of dark sheet, standing on the base beside the shaft, printed cloth on
// its sides (mh-16, May 2025: blue with white words; bl07 shows navy with a turquoise border, c2017-3 a flat pale board: it is changed from season
// to season). Built as in bl07, the opening view's own photo. Only the first line can be read, «بسم الله الرحمن الرحیم», small at the top; the two long lines and the short one under it are not legible and their place stays bare. Below it on the east wall a grey air cooler and a dark door plate (mh-16).
import { tilePainter } from '../../lib/shrine/tiles.js';
import { khatai } from './khatai.js';
import { tex } from './sheets.js';
import { BASMALA } from './letters/tower-sign.js';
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
// 'long': the south side, a wide cusped medallion of deep navy in a pale blue arabesque frame, the first line small at its head, the place of the unread lines under it bare; 'square': the side
// toward the court, a round medallion whose words are not legible: a scroll stands in it (bl07)
export function boardSheet(kind, k = 1) {
  const long = kind === 'long', w = long ? 4.4 : 4.4, h = 2.36, W = Math.round(1024 * k), H = Math.round(W * h / w), P = tilePainter({ W, H, w, h, seed: 12 }), { g, X, Y } = P, cx = w / 2, cy = h / 2, R = P.rect;
  khatai(P, R(0, 0, w, h), { ground: '#27396b', stem: '#8fa9c9', stem2: '#6b86b0', leaves: ['#a9c0d8', '#6b86b0'], flowers: [['#c3d2e0', '#6b86b0', '#27396b'], ['#8fa9c9', '#c3d2e0', '#27396b']], rad: [0.09, 0.28], f: 0.04, w: 0.018, gap: 0.14, seed: 5, grid: false });
  const pts = Array.from({ length: 240 }, (_, i) => { const t = i / 240 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = long ? 3.4 : 2, q = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n) * (0.95 + 0.05 * Math.abs(Math.cos(t * 6))) + (long ? 0.1 * Math.pow(Math.abs(c), 40) : 0); return [cx + c * q * (long ? 1.72 : 0.94), cy + s * q * (long ? 0.86 : 0.94)]; });
  P.fill(R(0, 0, w, h), '#16224a', pts); P.outline(pts, '#a9c0d8', 0.035); P.outline(pts, '#16224a', 0.012); P.outline([[0.07, 0.07], [w - 0.07, 0.07], [w - 0.07, h - 0.07], [0.07, h - 0.07]], '#5f7fae', 0.05);
  // the basmala small at the head of the field, 1.8 m broad, as on bl07; the two long lines and the small one under it are not legible on any picture: their place stays calm
  if (long) { const u = X(1) - X(0), q = 1.8 * u / BASMALA.w; g.save(); g.translate(X(cx - 0.9), Y(cy + 0.76)); g.scale(q, q * 0.82); g.fillStyle = '#eceee8'; for (const d of BASMALA.d) g.fill(new Path2D(d)); g.restore(); }
  else khatai(P, R(cx - 0.8, cy - 0.8, cx + 0.8, cy + 0.8), { ground: '#16224a', stem: '#c3d2e0', leaves: ['#c3d2e0'], flowers: [['#c3d2e0', '#16224a', '#c3d2e0']], rad: [0.1, 0.3], f: 0.035, w: 0.035, gap: 0.2, seed: 4, sym: 'x', grid: false, pts: pts.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8]) });
  // the cloth hangs in faint folds from its hooks
  for (let i = 0; i < 22; i++) { const x = (i + 0.5) / 22 * W, f = g.createLinearGradient(x - W / 50, 0, x + W / 50, 0); f.addColorStop(0, 'rgba(0,0,20,0)'); f.addColorStop(0.5, `rgba(${i % 2 ? '255,255,255' : '0,0,20'},0.05)`); f.addColorStop(1, 'rgba(0,0,20,0)'); g.fillStyle = f; g.fillRect(x - W / 50, 0, W / 25, H); } return tex(P.cv, false);
}
export function board(B, M) {
  const Q = CLOCK, b = Q.base, x0 = Q.x1 + 0.02, x1 = b.x1 + 0.06, z0 = b.z0 - 0.04, z1 = b.z1 + 0.06, y0 = b.h + 0.06, y1 = y0 + 2.36, put = (m, L, z, ry, x) => B.add(m, L.rotateY(ry).translate(x, 0, z)), cloth = (w) => face([[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], [], { u0: -w / 2, su: w, v0: y0, sv: y1 - y0 });
  put(M.board, cloth(x1 - x0), z1, 0, (x0 + x1) / 2); put(M.boardSide, cloth(z1 - z0), (z0 + z1) / 2, Math.PI / 2, x1); put(M.signPlain, cloth(x1 - x0), z0, Math.PI, (x0 + x1) / 2); put(M.signPlain, cloth(z1 - z0), (z0 + z1) / 2, -Math.PI / 2, x0);
  // the frame, a pale strip over the cloth, the roof sloping to the court
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) B.add(M.iron, box(x - 0.04, x + 0.04, y0 - 0.06, y1 + 0.3, z - 0.04, z + 0.04)); for (const y of [y0 - 0.05, y1]) { B.add(M.iron, box(x0, x1, y, y + 0.05, z1 - 0.01, z1 + 0.05)); B.add(M.iron, box(x0, x1, y, y + 0.05, z0 - 0.05, z0 + 0.01)); B.add(M.iron, box(x1 - 0.01, x1 + 0.05, y, y + 0.05, z0, z1)); }
  B.add(M.signPlain, box(x0, x1, y1 + 0.05, y1 + 0.2, z1 - 0.05, z1 - 0.02)); B.add(M.signPlain, box(x1 - 0.05, x1 - 0.02, y1 + 0.05, y1 + 0.2, z0, z1)); const r = (z) => y1 + 0.24 + 0.16 * (z1 - z) / (z1 - z0), a = z0 - 0.22, c = z1 + 0.22, L = x0 - 0.04, R = x1 + 0.22; for (const [o, n] of [[0, 1], [-0.05, -1]]) B.add(M.obsDark, quads([[[L, r(c) + o, c], [R, r(c) + o, c], [R, r(a) + o, a], [L, r(a) + o, a], [0, n, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); B.add(M.obsDark, box(L, R, r(c) - 0.06, r(c), c - 0.02, c)); B.add(M.obsDark, box(R - 0.02, R, r(c) - 0.06, r(c), a, c));
  // on the east wall the air cooler with its duct, by the door its dark plate
  B.add(M.cabin, box(b.x1, b.x1 + 0.55, 2.35, 3.5, 26.2, 27.1)); B.add(M.louvreGrey, box(b.x1 + 0.55, b.x1 + 0.57, 2.5, 3.35, 26.3, 27.0)); for (let i = 0; i < 9; i++) B.add(M.cabin, box(b.x1 + 0.565, b.x1 + 0.58, 2.55 + i * 0.09, 2.57 + i * 0.09, 26.3, 27.0)); for (const z of [26.3, 27.0]) B.add(M.iron, box(b.x1, b.x1 + 0.5, 2.28, 2.35, z - 0.02, z + 0.02)); B.add(M.obsDark, box(-24.0, -22.6, 2.72, 3.45, b.z0 - 0.1, b.z0 - 0.03)); B.add(M.iron, box(-24.04, -22.56, 2.68, 3.49, b.z0 - 0.08, b.z0 - 0.02));
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('board'); board(B, M); return B.group(); }
