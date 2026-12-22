// Painted and carved sheets of the mosque's court side, after photos ap-mosque-1 and ap-mosque-2: the outer arches' corners in
// white scrolls on deep blue with a pale medallion each (their words are not legible: left as ornament), the middle arch's in a
// net of rings and four-lobed stars on pale blue; the honey-coloured walnut of the leaves and of the fans over them.
import { arab, shamsa } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { arch } from './kit.js';
import { MASJED } from './rooms-plan.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mosque-sheets', name: { fa: 'کاشی و چوب مشبک مسجد', en: "The mosque's tile and pierced walnut" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.7, d: 0.1, h: 2.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-mosque', 'reference photos ap-mosque-1, ap-mosque-2 (SOURCES.md)'],
  budget: { tris: 12, textures: 4 },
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
const WOOD = ['#bb9367', '#8d6338', '#e2c49c'];   // honey walnut, its shade, the pale worn edge
const grain = (g, W, H, seed, up) => { const R = rng(seed); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < 0.55 ? '70,38,14' : '226,176,112'},${0.05 + R() * 0.12})`; if (up) g.fillRect(R() * W, R() * H, 1 + R() * 1.6, 40 + R() * 200); else g.fillRect(R() * W, R() * H, 40 + R() * 200, 1 + R() * 1.6); } };
// one panel of a leaf, 0.85 x 1.07 m: a border of close fine lattice, and inside a pale frame a wide-meshed star net, dark behind
export function leafPanel(k = 1) {
  const u = Math.round(480 * k), W = Math.round(0.85 * u), H = Math.round(1.07 * u), [c, g] = canvas(W, H); g.fillStyle = '#3a200c'; g.fillRect(0, 0, W, H);
  const net = (x0, y0, x1, y1, s, w, col, star) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = col; g.lineWidth = w; for (let y = y0; y < y1; y += s) for (let x = x0; x < x1; x += s) { g.strokeRect(x, y, s, s); g.beginPath(); g.moveTo(x, y + s / 2); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + s / 2); g.lineTo(x + s / 2, y + s); g.closePath(); if (star) { g.moveTo(x, y); g.lineTo(x + s, y + s); g.moveTo(x + s, y); g.lineTo(x, y + s); g.moveTo(x + s / 2, y); g.lineTo(x + s / 2, y + s); g.moveTo(x, y + s / 2); g.lineTo(x + s, y + s / 2); } g.stroke(); } g.restore(); };
  net(0, 0, W, H, u * 0.0535, u * 0.0135, WOOD[0], false); const x0 = u * 0.225, x1 = W - x0, y0 = u * 0.16, y1 = H - y0; g.fillStyle = '#1a1512'; g.fillRect(x0, y0, x1 - x0, y1 - y0); net(x0, y0, x1, y1, (x1 - x0) / 3, u * 0.0105, '#c9b698', true);
  g.strokeStyle = WOOD[2]; g.lineWidth = u * 0.02; g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.strokeStyle = 'rgba(40,20,6,0.8)'; g.lineWidth = u * 0.012; g.strokeRect(1, 1, W - 2, H - 2); return tex(c, false);
}
// the fan over the leaves, 3.45 m wide from the lintel to the tip: a plain bent frame, a strip of fine lattice at its foot, and a
// board pierced with twelve- and six-leaved flowers in rows, a great one under the tip
export const FAN = { w: MASJED.w, y0: MASJED.f + 2.82, h: MASJED.apex - MASJED.f - 2.82 };
export function fanPanel(k = 1) {
  const { w, h, y0 } = FAN, u = Math.round(300 * k), W = Math.round(w * u), H = Math.round(h * u), [c, g] = canvas(W, H), X = (x) => x * u, Y = (y) => H - y * u; g.fillStyle = WOOD[0]; g.fillRect(0, 0, W, H); grain(g, W, H, 5, false);
  const strip = 0.24, s = 0.06; g.fillStyle = '#3a200c'; g.fillRect(X(0.2), Y(strip), X(w - 0.4), X(strip - 0.05)); g.strokeStyle = WOOD[0]; g.lineWidth = u * 0.014; for (let x = 0.2; x < w - 0.2; x += s) for (let y = 0.05; y < strip - 0.01; y += s) { g.strokeRect(X(x), Y(y + s), X(s), X(s)); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + s), Y(y + s)); g.moveTo(X(x + s), Y(y)); g.lineTo(X(x), Y(y + s)); g.stroke(); }
  const inner = arch({ x: w / 2, w: w - 0.52, y0: strip + 0.04, spring: MASJED.spring - y0 + 0.02, apex: h - 0.27 }, 20), line = () => { g.beginPath(); inner.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); }; g.save(); line(); g.clip();
  const flower = (x, y, r, n) => { g.fillStyle = '#1c1511'; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, da = Math.PI / n * 0.72; g.beginPath(); g.moveTo(X(x) + Math.cos(a) * r * 0.2 * u, Y(y) + Math.sin(a) * r * 0.2 * u); g.lineTo(X(x) + Math.cos(a - da) * r * 0.86 * u, Y(y) + Math.sin(a - da) * r * 0.86 * u); g.quadraticCurveTo(X(x) + Math.cos(a) * r * 1.12 * u, Y(y) + Math.sin(a) * r * 1.12 * u, X(x) + Math.cos(a + da) * r * 0.86 * u, Y(y) + Math.sin(a + da) * r * 0.86 * u); g.closePath(); g.fill(); } g.strokeStyle = 'rgba(214,172,118,0.55)'; g.lineWidth = u * 0.007; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x) + Math.cos(a) * r * u, Y(y) + Math.sin(a) * r * u); g.stroke(); } };
  const top = h - 0.27 - 0.42, dx = 0.47, dy = 0.4; for (let j = 0; j < 6; j++) for (let i = -5; i <= 5; i++) { const x = w / 2 + (i + (j % 2 ? 0.5 : 0)) * dx, y = strip + 0.12 + j * dy; if (Math.hypot(x - w / 2, y - top) > 0.36) flower(x, y, 0.135, 12); for (const [a, b] of [[dx / 2, dy * 0.32], [0, dy * 0.6]]) if (Math.hypot(x + a - w / 2, y + b - top) > 0.32) flower(x + a, y + b, 0.075, 6); }
  flower(w / 2, top, 0.24, 16); g.strokeStyle = 'rgba(214,172,118,0.55)'; g.beginPath(); g.arc(X(w / 2), Y(top), 0.13 * u, 0, 7); g.stroke(); g.restore(); g.strokeStyle = WOOD[2]; g.lineWidth = u * 0.018; line(); g.stroke(); return tex(c, false);
}
export function build(ctx) { return shared(ctx).M.mosqueNavy; }
