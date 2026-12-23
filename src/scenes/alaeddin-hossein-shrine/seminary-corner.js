// The cut-off corner of the seminary's garden court (photo ap-seminary-1, its right side): across the south-east corner a narrow wall with a
// dark arch under a lobed plaster rim, corners of fine lozenges, over it a great square panel of cut tile, drawn after the photo straightened
// out: a square in the middle with a dark point on every side, eight olive fields round it, white chevrons at the edges, a small square in every
// corner; and a row of lozenges. The panel is written all over in square Kufic. In the corner squares «الله» and «محمد» can be made out and are
// drawn; the rest is not read here, so those fields are left as plain glazed tile in the tone they have from afar.
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { edge, hline } from './facade.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { NAMES } from './octagon-sheet.js';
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
const WHITE = '#e4e6e2', NAVY = '#26344f', TQ = '#7d9c92', OLIVE = '#8b7d45', FAR = '#8d92a2';
// the sheet: the panel (lower square), the lozenge row and the arch's corners (the strip over it): 1 x 1.25
export function cornerSheet(k = 1) {
  const N = Math.round(768 * k), [c, g] = canvas(N, Math.round(N * 1.25)), H = N * 0.25, R = rng(29); g.fillStyle = TQ; g.fillRect(0, 0, N, c.height);
  const poly = (P, col, w, line) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } if (w) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } }, joints = (x0, y0, w, h, n, m) => { for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(20,26,40,${-v * 0.3})` : `rgba(255,255,255,${v * 0.3})`; g.fillRect(x0 + a * w / n, y0 + b * h / m, w / n, h / m); } };
  g.save(); g.translate(0, H); g.scale(N, N); g.lineJoin = 'miter'; const turn = (f) => { for (let q = 0; q < 4; q++) { g.save(); g.translate(0.5, 0.5); g.rotate(q * Math.PI / 2); g.translate(-0.5, -0.5); f(q); g.restore(); } };
  turn(() => { for (const s of [-1, 1]) { const x = 0.5 + s * 0.155, y = 0.155; poly([[x - 0.075, y - 0.02], [x - s * 0.03 - 0.02, y - 0.078], [x + 0.045, y - 0.075], [x + 0.08, y + 0.01], [x + 0.035, y + 0.082], [x - 0.05, y + 0.078]], OLIVE, 0.006, '#5f6a58'); }   // the olive fields
    poly([[0.335, 0.0], [0.5, 0.15], [0.665, 0.0]], '#7f9fae', 0.022, NAVY); g.strokeStyle = WHITE; g.lineWidth = 0.028; g.beginPath(); g.moveTo(0.375, 0); g.lineTo(0.5, 0.113); g.lineTo(0.625, 0); g.stroke();   // the chevron
    poly([[0.425, 0.285], [0.5, 0.212], [0.575, 0.285]], NAVY, 0.018, WHITE); });
  // the middle: its writing not read, so plain, with the white dividing lines the photo shows
  g.fillStyle = WHITE; g.fillRect(0.25, 0.275, 0.5, 0.465); g.restore(); { const x0 = N * 0.265, y0 = H + N * 0.29, w = N * 0.47, h = N * 0.435; g.fillStyle = FAR; g.fillRect(x0, y0, w, h); joints(x0, y0, w, h, 14, 13); g.fillStyle = WHITE; for (const u of [0.2, 0.505, 0.76]) g.fillRect(x0 + u * w, y0, N * 0.008, h); for (const v of [0.23, 0.5, 0.77]) g.fillRect(x0, y0 + v * h, w, N * 0.008); }
  // the corner squares: the two names on the outer side, right way round on the right, mirrored on the left
  for (const sx of [0, 1]) for (const sy of [0, 1]) { const s = N * 0.215, x = sx ? N - s : 0, y = H + (sy ? N - s : 0), h = s / 2, p = h * 0.84 / 7; g.fillStyle = WHITE; g.fillRect(x, y, s, s); g.fillStyle = FAR; const ix = x + (sx ? h * 0.12 : h * 1.06), iw = h * 0.82; g.fillRect(ix, y + h * 0.12, iw, s - h * 0.24); joints(ix, y + h * 0.12, iw, s - h * 0.24, 4, 9);
    ['a', 'b'].forEach((_, r) => { const name = r === sy ? 'muhammad' : 'allah', X = x + (sx ? h + h * 0.04 : h * 0.12), Y2 = y + r * h + h * (r ? 0.04 : 0.12); g.fillStyle = NAVY; NAMES[name].forEach((row, b) => [...row].forEach((v, a) => { if (v === '1') g.fillRect(X + (sx ? a : 6 - a) * p, Y2 + b * p, p * 1.04, p * 1.04); })); }); }
  g.strokeStyle = WHITE; g.lineWidth = N * 0.008; g.strokeRect(1, H + 1, N - 2, N - 2);
  // the row of lozenges: by turns a square one and a long one
  g.fillStyle = TQ; g.fillRect(0, 0, N, H * 0.5); for (let i = 0; i < 6; i++) { const x = (i + 0.5) * N / 6, y = H * 0.25, W2 = i % 2 ? 1.12 : 0.72; for (const [r, col] of [[0.44, WHITE], [0.36, NAVY], [0.25, WHITE], [0.13, i % 2 ? NAVY : TQ]]) poly([[x, y - r * H * 0.5], [x + r * H * 0.62 * W2, y], [x, y + r * H * 0.5], [x - r * H * 0.62 * W2, y]], col); }
  // the arch's corners: fine lozenges in white lines on grey
  g.fillStyle = '#8d8f88'; g.fillRect(0, H * 0.5, N, H * 0.5); g.save(); g.beginPath(); g.rect(0, H * 0.5, N, H * 0.5); g.clip(); { const q = N / 14; for (let j = -1; j < 5; j++) for (let i = -1; i < 15; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * q, y = H * 0.5 + j * q * 0.36, f = 0.72; poly([[x, y - q * 0.36], [x + q * 0.5, y], [x, y + q * 0.36], [x - q * 0.5, y]], null, q * 0.07, '#d5d7d0'); poly([[x, y - q * 0.36 * (1 - f)], [x + q * 0.5 * (1 - f), y], [x, y + q * 0.36 * (1 - f)], [x - q * 0.5 * (1 - f), y]], '#56636a'); } } g.restore(); return tex(c, false);
}
// local x along the wall, its middle at 0, the face at z = 0
export function corner(M, top) {
  const S = new Bag(), Y = RANGE.court, w = CUT * Math.SQRT2 / 2, o = { x: 0, w: 1.36, y0: Y, spring: Y + 1.75, apex: Y + 2.62 }, p = 0.8, y1 = Y + 3.05, y2 = y1 + 1.5, uv = { u0: -p, su: 2 * p };
  S.add(M.paleBrick, face([[-w, Y - 0.1], [w, Y - 0.1], [w, top], [-w, top]], [arch({ ...o, y0: Y + 0.001 })])); S.add(M.render, reveal(arch(o), 0, -0.85, false)); S.add(M.shade, face(arch(o)).translate(0, 0, -0.85)); S.add(M.plinth, box(-0.68, 0.68, Y - 0.1, Y + 0.02, -0.85, 0.06));
  S.add(M.semTile, face([[-p, y1], [p, y1], [p, y2], [-p, y2]], [], { ...uv, v0: y1, sv: (y2 - y1) * 1.25 }).translate(0, 0, 0.02)); S.add(M.semTile, face([[-p, y2 + 0.06], [p, y2 + 0.06], [p, y2 + 0.24], [-p, y2 + 0.24]], [], { ...uv, v0: y2 + 0.06 - 0.9 * 1.8, sv: 1.8 }).translate(0, 0, 0.02));
  // the corners of lozenges over the arch, the lobed plaster rim round it
  S.add(M.semTile, face([[-p, o.spring + 0.35], [p, o.spring + 0.35], [p, y1 - 0.07], [-p, y1 - 0.07]], [arch({ ...o, w: o.w + 0.34, y0: o.spring + 0.34, spring: o.spring + 0.341, apex: o.apex + 0.2 })], { ...uv, v0: o.spring + 0.35 - 0.8 * 4.0, sv: 4.0 }).translate(0, 0, 0.014));
  { const n = 7, L = []; for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), a = Math.PI * (1 - t), k = 0.09 * Math.abs(Math.sin(t * n * Math.PI)); L.push([Math.cos(a) * (o.w / 2 + 0.06 + k), o.spring + Math.sin(a) * (o.apex - o.spring - 0.02 + k)]); } S.add(M.render, moulding([[-o.w / 2 - 0.06, Y + 0.02], ...L, [o.w / 2 + 0.06, Y + 0.02]], 0.11, 0.07)); }
  for (const s of [-1, 1]) { S.add(M.paleMold, box(s * (p + 0.05) - 0.05, s * (p + 0.05) + 0.05, Y, top - 0.3, 0, 0.07)); } for (const y of [y1 - 0.07, y2, y2 + 0.24]) S.add(M.paleMold, box(-p, p, y, y + 0.06, 0, 0.06)); hline(S, M, -w, w, top - 0.3, top - 0.18, 0.1); S.add(M.render, box(-w - 0.1, w + 0.1, top - 0.12, top + 0.04, -0.6, 0.22)); void edge; return S;
}
export function build(ctx) { const B = new Bag('seminary-corner'), S = corner(shared(ctx).M, WEST.h); for (const [m, L] of S.m) for (const g of L) B.add(m, g); return B.group(); }
