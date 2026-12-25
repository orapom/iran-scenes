// Painted sheets of the mosque's court side, after photos ap-mosque-1 and ap-mosque-2: the outer arches' corners in
// white scrolls on deep blue with a pale medallion each (their words are not legible: left as ornament), the middle arch's in a
// net of rings and four-lobed stars on pale blue; the wood is in mosque-doors.js.
import { arab, shamsa } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { arch } from './kit.js';
import { MASJED } from './rooms-plan.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mosque-sheets', name: { fa: 'کاشی مسجد', en: "The mosque's tile" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.7, d: 0.1, h: 2.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-mosque', 'reference photos ap-mosque-1, ap-mosque-2 (SOURCES.md)'],
  budget: { tris: 12, textures: 2 },
};
// the panel round an arch of the court side, in metres: its width, and its foot and head measured from the arch
export const PANEL = { w: MASJED.w + 0.24, y0: MASJED.spring - 0.3, h: MASJED.apex - MASJED.spring + 0.62 };
export function mosqueTile(kind, k = 1) {
  const { w: W, h: H } = PANEL, P = tilePainter({ W: Math.round(1024 * k), H: Math.round(602 * k), w: W, h: H, seed: 71 }), { g, X, Y } = P, u = X(1) - X(0), A = { x: W / 2, w: MASJED.w, y0: -0.2, spring: 0.3, apex: H - 0.32 }, q = 0.13;
  const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), r * u, 0, 7); g.fill(); };
  if (kind === 'navy') {
    arab(P, P.rect(0, 0, W, H), { ground: '#1d2a62', line: '#d3dbe6', line2: '#4f7fa8', cols: ['#d3dbe6', '#7fa3c4', '#8a7fae'], rep: 0.56, weight: 1.0, cx: W / 2 });
    for (const s of [-1, 1]) shamsa(P, W / 2 + s * (W / 2 - 0.42), H - 0.42, 0.2, 0.2, { ground: '#ccd6da', line: '#6f8aa2', cols: ['#9fb2c0', '#6f8aa2'], edge: '#eef0ea', n: 8, rep: 0.14, w: 0.014 });
  } else {
    P.fill(P.rect(0, 0, W, H), '#8fc6d6'); const dx = 0.118, dy = 0.178;
    for (let i = -1; i * dx < W + dx; i++) for (let j = -1; j * dy < H + dy; j++) { const x = W / 2 + (i - Math.round(W / 2 / dx)) * dx, odd = (i - Math.round(W / 2 / dx)) & 1, y = (j + (odd ? 0.5 : 0)) * dy;
      if (odd) { g.fillStyle = '#1f3566'; g.beginPath(); for (let a = 0; a <= 32; a++) { const t = a / 32 * Math.PI * 2, r = 0.052 * (0.55 + 0.45 * Math.abs(Math.cos(2 * t))) * u; g.lineTo(X(x) + Math.cos(t) * r, Y(y) + Math.sin(t) * r * 1.15); } g.fill(); disc(x, y, 0.014, '#e8efee'); }
      else { disc(x, y, 0.066, '#e8efee'); disc(x, y, 0.058, '#1f3566'); disc(x, y, 0.034, '#a9d6e0'); disc(x, y, 0.014, '#e8efee'); disc(x, y + dy / 2, 0.012, '#e8efee'); } }
  }
  // the border: a dark strip of small flowers along the three straight sides and round the arch
  const dots = (pts) => { let s = 0; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b); for (; s < l; s += 0.085) { const f = s / l, x = a + (c - a) * f, y = b + (d - b) * f; disc(x, y, 0.028, '#dfe6e8'); disc(x, y, 0.012, '#b06a5c'); } s -= l; } };
  g.lineJoin = 'miter'; const path = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.stroke(); };
  for (const L of [[[q / 2, -0.1], [q / 2, H - q / 2], [W - q / 2, H - q / 2], [W - q / 2, -0.1]], arch({ ...A, w: A.w + 0.1, apex: A.apex + 0.07 }, 20)]) { path(L, q, '#dfe6e8'); path(L, q - 0.024, '#22315f'); dots(L); }
  return P.texture();
}
export function build(ctx) { return shared(ctx).M.mosqueNavy; }
