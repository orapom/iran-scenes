// The cut-off corner of the seminary's garden court (photo ap-seminary-1, its right side): across the south-east corner a narrow wall with a
// dark arch under a lobed plaster rim, corners of square meander, over it a great square panel of knotted tile: an eight-pointed star
// holding a turned square of white meander, olive and turquoise fields, a small square of meander in every corner; and a row of lozenges.
// On the real panel the meanders are square Kufic writing that is not read here, so a plain key pattern stands for it.
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { edge, hline } from './facade.js';
import { canvas, tex } from './sheets.js';
import { RANGE } from './rooms-plan.js';
import { WEST } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-corner', name: { fa: 'گوشهٔ پخ حیاط مدرسه', en: "The cut corner of the seminary's court" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.4, d: 1, h: 5.6 },
  sources: ['reference photo ap-seminary-1 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-seminary'],
  budget: { tris: 1200, textures: 1 },
};
export const CUT = 1.7;   // how far the cut runs along each side
// a key pattern of n x n cells: square spirals set side by side, no letters
function meander(g, x, y, s, n, ink, ground) {
  g.save(); g.translate(x, y); g.fillStyle = ground; g.fillRect(-s / 2, -s / 2, s, s); g.strokeStyle = ink; const q = s / n, c = q / 7; g.lineWidth = c * 1.05; g.lineCap = 'square'; g.lineJoin = 'miter';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.save(); g.translate(-s / 2 + (i + 0.5) * q, -s / 2 + (j + 0.5) * q); g.rotate(((i + j * 3) % 4) * Math.PI / 2); g.beginPath(); [[-3, 3], [-3, -3], [3, -3], [3, 3], [-1, 3], [-1, -1], [1, -1], [1, 1]].forEach(([a, b], k) => g[k ? 'lineTo' : 'moveTo'](a * c, b * c)); g.stroke(); g.restore(); }
  g.strokeStyle = '#e8ece4'; g.lineWidth = 3; g.strokeRect(-s / 2, -s / 2, s, s); g.restore();
}
// the sheet: the panel (lower square), the lozenge row and the arch's corners (the strip over it): 1 x 1.25
export function cornerSheet(k = 1) {
  const N = Math.round(640 * k), [c, g] = canvas(N, Math.round(N * 1.25)), H = N * 0.25, m = N / 2, my = H + N / 2; g.fillStyle = '#79b0ac'; g.fillRect(0, 0, N, c.height);
  // the panel: turquoise ground with an eight-pointed star of white and navy lines, olive kites between its points
  g.save(); g.translate(m, my); const star = (r, r2) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r2 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; g.save(); g.rotate(a); g.fillStyle = '#8a8446'; g.beginPath(); g.moveTo(N * 0.27, 0); g.lineTo(N * 0.36, N * 0.075); g.lineTo(N * 0.45, 0); g.lineTo(N * 0.36, -N * 0.075); g.fill(); g.strokeStyle = '#e8ece4'; g.lineWidth = N * 0.012; g.stroke(); g.fillStyle = '#e4d9a8'; for (const [p, q] of [[0.33, 0], [0.36, 0.025], [0.36, -0.025], [0.39, 0]]) g.fillRect(N * p - 2, N * q - 2, N * 0.016, N * 0.016); g.restore(); }
  for (const [w, col] of [[0.05, '#e8ece4'], [0.028, '#24406e']]) { g.strokeStyle = col; g.lineWidth = N * w; g.lineJoin = 'miter'; star(N * 0.485, N * 0.3); g.stroke(); } g.rotate(Math.PI / 4 - 0.42); meander(g, 0, 0, N * 0.4, 5, '#eef0ea', '#2b3f5e'); g.restore();
  for (const x of [0.1, 0.9]) for (const y of [0.1, 0.9]) meander(g, N * x, H + N * y, N * 0.185, 2, '#eef0ea', '#2b3f5e'); g.strokeStyle = '#e8ece4'; g.lineWidth = N * 0.014; g.strokeRect(2, H + 2, N - 4, N - 4);
  // the row of lozenges
  g.fillStyle = '#7fb5ae'; g.fillRect(0, 0, N, H * 0.5); for (let i = 0; i < 5; i++) { const x = (i + 0.5) * N / 5, y = H * 0.25; for (const [r, col] of [[0.42, '#e8ece4'], [0.33, '#24406e'], [0.2, '#e8ece4'], [0.1, '#7fb5ae']]) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - r * H * 0.5); g.lineTo(x + r * H * 0.66, y); g.lineTo(x, y + r * H * 0.5); g.lineTo(x - r * H * 0.66, y); g.fill(); } }
  for (let i = 0; i < 8; i++) meander(g, (i + 0.5) * N / 8, H * 0.75, N / 8, 1, '#e6e2d2', '#5d6f78'); return tex(c, false);
}
// local x along the wall, its middle at 0, the face at z = 0
export function corner(M, top) {
  const S = new Bag(), Y = RANGE.court, w = CUT * Math.SQRT2 / 2, o = { x: 0, w: 1.36, y0: Y, spring: Y + 1.75, apex: Y + 2.62 }, p = 0.8, y1 = Y + 3.05, y2 = y1 + 1.5, uv = { u0: -p, su: 2 * p };
  S.add(M.brick, face([[-w, Y - 0.1], [w, Y - 0.1], [w, top], [-w, top]], [arch({ ...o, y0: Y + 0.001 })])); S.add(M.render, reveal(arch(o), 0, -0.85, false)); S.add(M.shade, face(arch(o)).translate(0, 0, -0.85)); S.add(M.plinth, box(-0.68, 0.68, Y - 0.1, Y + 0.02, -0.85, 0.06));
  S.add(M.semTile, face([[-p, y1], [p, y1], [p, y2], [-p, y2]], [], { ...uv, v0: y1, sv: (y2 - y1) * 1.25 }).translate(0, 0, 0.02)); S.add(M.semTile, face([[-p, y2 + 0.06], [p, y2 + 0.06], [p, y2 + 0.24], [-p, y2 + 0.24]], [], { ...uv, v0: y2 + 0.06 - 0.9 * 1.8, sv: 1.8 }).translate(0, 0, 0.02));
  // the corners of meander over the arch, the lobed plaster rim round it
  S.add(M.semTile, face([[-p, o.spring + 0.35], [p, o.spring + 0.35], [p, y1 - 0.07], [-p, y1 - 0.07]], [arch({ ...o, w: o.w + 0.34, y0: o.spring + 0.34, spring: o.spring + 0.341, apex: o.apex + 0.2 })], { ...uv, v0: o.spring + 0.35 - 0.8 * 4.0, sv: 4.0 }).translate(0, 0, 0.014));
  { const n = 7, L = []; for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), a = Math.PI * (1 - t), k = 0.09 * Math.abs(Math.sin(t * n * Math.PI)); L.push([Math.cos(a) * (o.w / 2 + 0.06 + k), o.spring + Math.sin(a) * (o.apex - o.spring - 0.02 + k)]); } S.add(M.render, moulding([[-o.w / 2 - 0.06, Y + 0.02], ...L, [o.w / 2 + 0.06, Y + 0.02]], 0.11, 0.07)); }
  for (const s of [-1, 1]) { S.add(M.mold, box(s * (p + 0.05) - 0.05, s * (p + 0.05) + 0.05, Y, top - 0.3, 0, 0.07)); } for (const y of [y1 - 0.07, y2, y2 + 0.24]) S.add(M.mold, box(-p, p, y, y + 0.06, 0, 0.06)); hline(S, M, -w, w, top - 0.3, top - 0.18, 0.1); S.add(M.render, box(-w - 0.1, w + 0.1, top - 0.12, top + 0.04, -0.6, 0.22)); void edge; return S;
}
export function build(ctx) { const B = new Bag('seminary-corner'), S = corner(shared(ctx).M, WEST.h); for (const [m, L] of S.m) for (const g of L) B.add(m, g); return B.group(); }
