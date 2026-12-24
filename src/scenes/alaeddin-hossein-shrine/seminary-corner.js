// The cut-off corners of the seminary's garden court, south-east (ap-seminary-1, its right side) and north-east (dh-seminary-corner, nearly straight on): across the corner a narrow wall with a dark arch under a lobed plaster rim,
// corners of fine lozenges, over it a great square panel of cut tile written all over in square Kufic («الله», «محمد», «علي»), and a row of lozenges. Through the north-east one goes the way out to the shrine's court.
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { edge, hline } from './facade.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { KUFIC, LAYOUT } from './letters/seminary-kufic.js';
import { RANGE } from './rooms-plan.js';
import { WEST } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-corner', name: { fa: 'گوشهٔ پخ حیاط مدرسه', en: "The cut corner of the seminary's court" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.4, d: 1, h: 5.6 },
  sources: ['reference photos ap-seminary-1, dh-seminary-corner (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-seminary'],
  budget: { tris: 1200, textures: 1 },
};
export const CUT = 1.7;   // how far the cut runs along each side
const WHITE = '#e6e8e3', NAVY = '#2b3049', TQ = '#7db4b4', TQ2 = '#a9cfcb', OLIVE = '#c9a44c', LILAC = '#7d86ab';
// The panel on its own net of 65 x 65 tiles (dh-seminary-corner, laid flat): in the middle a square of twelve words, in every corner a square of three, round them eight ochre fields with the name of God, chevrons at the edges. north: the panel of the
// north-east corner, traced tile by tile, as it stands on the wall; else the south-east one, whose picture (ap-seminary-1) is dim: three of its corner squares after that picture, its middle has the same twelve
// words, but could not be read tile by tile: there the sister panel's stands. In both the name of God in the middle is in mirror writing, as on the wall; in three of the ochre fields its alef stands on the far side, as there. A sheet of 1 x 1.25: the panel, over it the strip of lozenges and the arch's corners.
export function cornerSheet(k = 1, north = false) {
  const N = Math.round(1040 * k), [c, g] = canvas(N, Math.round(N * 1.25)), H = N * 0.25, R = rng(29), q = N / 65; g.fillStyle = TQ; g.fillRect(0, 0, N, c.height);
  const poly = (P, col, w, line) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); if (col) { g.fillStyle = col; g.fill(); } if (w) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };
  g.save(); g.translate(0, H); g.scale(q, q); g.lineJoin = 'miter';
  for (let b = 0; b < 65; b++) for (let a = 0; a < 65; a++) { g.fillStyle = (a + b) % 2 ? TQ : (a * 3 + b * 5) % 7 === 0 ? WHITE : TQ2; g.fillRect(a, b, 1, 1); }
  for (let t = 0; t < 4; t++) { g.save(); g.translate(32.5, 32.5); g.rotate(t * Math.PI / 2); g.translate(-32.5, -32.5); for (const s of [-1, 1]) { const X = (x) => 32.5 + s * (32.5 - x); poly([[17.3, 17.6], [17.3, 8.6], [22.6, 3.6], [27, 8], [27.4, 14.4], [29.4, 17.6]].map(([x, y]) => [X(x), y]), OLIVE, 0.7, '#5f9c9c'); }
    poly([[22, 0], [32.5, 10.4], [43, 0]], LILAC, 0.8, NAVY); poly([[25, 0], [32.5, 7.4], [40, 0]], WHITE); poly([[26.6, 0], [32.5, 5.8], [38.4, 0]], '#8db9a6', 0.5, NAVY); poly([[30.4, 0], [32.5, 2.1], [34.6, 0]], OLIVE); poly([[25.6, 18], [32.5, 12], [39.4, 18]], WHITE, 0.6, '#5f9c9c'); poly([[29.6, 17], [32.5, 14.4], [35.4, 17]], TQ); g.restore(); }
  for (const [x, y] of [[0, 0], [48, 0], [0, 48], [48, 48]]) { g.fillStyle = WHITE; g.fillRect(x, y, 17, 17); } g.fillStyle = WHITE; g.fillRect(17.6, 17.6, 29.8, 29.8); g.strokeStyle = '#5f9c9c'; g.lineWidth = 0.6; g.strokeRect(17.6, 17.6, 29.8, 29.8); g.restore();
  for (const p of LAYOUT.pieces) { let name = p.piece, { turn, mirror } = p; if (!north && name === 'corner') { const o = p.x > 30 ? (p.y > 30 ? 'otherBR' : 'otherTR') : p.y > 30 ? 'otherBL' : null; if (o && KUFIC[o].read) { name = o; turn = 0; mirror = false; } } const K = KUFIC[name], w = K.rows[0].length, h = K.rows.length, W = turn % 2 ? h : w, V = turn % 2 ? w : h;
    g.save(); g.translate((p.x + W / 2) * q, H + (p.y + V / 2) * q); g.rotate(turn * Math.PI / 2); if (mirror) g.scale(-1, 1); g.fillStyle = /ochre/.test(name) ? '#4a3a26' : NAVY; K.rows.forEach((r, b) => [...r].forEach((v, a) => { if (v === '1') g.fillRect((a - w / 2) * q, (b - h / 2) * q, q * 1.04, q * 1.04); })); g.restore(); }
  for (let b = 0; b < 65; b++) for (let a = 0; a < 65; a++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(20,26,40,${-v * 0.26})` : `rgba(255,255,255,${v * 0.26})`; g.fillRect(a * q, H + b * q, q, q); }
  g.fillStyle = 'rgba(120,116,104,0.35)'; for (let a = 0; a <= 65; a++) { g.fillRect(a * q - 0.5, H, 1, N); g.fillRect(0, H + a * q - 0.5, N, 1); } g.strokeStyle = WHITE; g.lineWidth = N * 0.008; g.strokeRect(1, H + 1, N - 2, N - 2);
  // the row of lozenges: by turns a square one and a long one
  g.fillStyle = TQ; g.fillRect(0, 0, N, H * 0.5); for (let i = 0; i < 6; i++) { const x = (i + 0.5) * N / 6, y = H * 0.25, W2 = i % 2 ? 1.12 : 0.72; for (const [r, col] of [[0.44, WHITE], [0.36, NAVY], [0.25, WHITE], [0.13, i % 2 ? NAVY : TQ]]) poly([[x, y - r * H * 0.5], [x + r * H * 0.62 * W2, y], [x, y + r * H * 0.5], [x - r * H * 0.62 * W2, y]], col); }
  // the arch's corners: fine lozenges in white lines on grey
  g.fillStyle = '#8d8f88'; g.fillRect(0, H * 0.5, N, H * 0.5); g.save(); g.beginPath(); g.rect(0, H * 0.5, N, H * 0.5); g.clip(); { const e = N / 14; for (let j = -1; j < 5; j++) for (let i = -1; i < 15; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * e, y = H * 0.5 + j * e * 0.36, f = 0.72; poly([[x, y - e * 0.36], [x + e * 0.5, y], [x, y + e * 0.36], [x - e * 0.5, y]], null, e * 0.07, '#d5d7d0'); poly([[x, y - e * 0.36 * (1 - f)], [x + e * 0.5 * (1 - f), y], [x, y + e * 0.36 * (1 - f)], [x - e * 0.5 * (1 - f), y]], '#56636a'); } } g.restore(); return tex(c, false);
}
// local x along the wall, its middle at 0, the face at z = 0
// open: the way through behind it (the north-east corner); else a shallow blind niche
export function corner(M, top, open = false) {
  const S = new Bag(), Y = RANGE.court, w = CUT * Math.SQRT2 / 2, T = open ? M.semTileN : M.semTile, o = { x: 0, w: 1.36, y0: Y, spring: Y + 1.75, apex: Y + 2.62 }, p = 0.8, y1 = Y + 3.05, y2 = y1 + 1.5, uv = { u0: -p, su: 2 * p };
  S.add(M.paleBrick, face([[-w, Y - 0.1], [w, Y - 0.1], [w, top], [-w, top]], [arch({ ...o, y0: Y + 0.001 })])); S.add(M.render, reveal(arch(o), 0, open ? -0.3 : -0.38, false)); if (open) { S.add(M.render, face([[-w - 0.3, Y - 0.1], [w + 0.3, Y - 0.1], [w + 0.3, 3.4], [-w - 0.3, 3.4]], [arch({ ...o, y0: Y + 0.001 })]).rotateY(Math.PI).translate(0, 0, -0.3)); } else { S.add(M.creamBrick, face(arch(o)).translate(0, 0, -0.38)); const q = arch({ x: 0, w: 0.92, y0: Y + 0.9, spring: Y + 1.55, apex: Y + 1.95 }, 8); S.add(M.render, moulding(q, 0.05, 0.05, true).translate(0, 0, -0.38)); S.add(M.netFine, face(q).translate(0, 0, -0.372)); }   // a shallow blind niche with a pierced plate, no way through (1474-1) S.add(M.plinth, box(-0.68, 0.68, Y - 0.1, Y, open ? -0.75 : -0.38, 0.06));
  S.add(T, face([[-p, y1], [p, y1], [p, y2], [-p, y2]], [], { ...uv, v0: y1, sv: (y2 - y1) * 1.25 }).translate(0, 0, 0.02)); S.add(T, face([[-p, y2 + 0.06], [p, y2 + 0.06], [p, y2 + 0.24], [-p, y2 + 0.24]], [], { ...uv, v0: y2 + 0.06 - 0.9 * 1.8, sv: 1.8 }).translate(0, 0, 0.02));
  // the corners of lozenges over the arch, the lobed plaster rim round it
  S.add(T, face([[-p, o.spring + 0.35], [p, o.spring + 0.35], [p, y1 - 0.07], [-p, y1 - 0.07]], [arch({ ...o, w: o.w + 0.34, y0: o.spring + 0.34, spring: o.spring + 0.341, apex: o.apex + 0.2 })], { ...uv, v0: o.spring + 0.35 - 0.8 * 4.0, sv: 4.0 }).translate(0, 0, 0.014));
  { const n = 7, L = []; for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8), a = Math.PI * (1 - t), k = 0.09 * Math.abs(Math.sin(t * n * Math.PI)); L.push([Math.cos(a) * (o.w / 2 + 0.06 + k), o.spring + Math.sin(a) * (o.apex - o.spring - 0.02 + k)]); } S.add(M.render, moulding([[-o.w / 2 - 0.06, Y + 0.02], ...L, [o.w / 2 + 0.06, Y + 0.02]], 0.11, 0.07)); }
  for (const s of [-1, 1]) { S.add(M.paleMold, box(s * (p + 0.05) - 0.05, s * (p + 0.05) + 0.05, Y, top - 0.3, 0, 0.07)); } for (const y of [y1 - 0.07, y2, y2 + 0.24]) S.add(M.paleMold, box(-p, p, y, y + 0.06, 0, 0.06)); hline(S, M, -w, w, top - 0.3, top - 0.18, 0.1); S.add(M.render, box(-w - 0.1, w + 0.1, top - 0.12, top + 0.04, -0.6, 0.22)); void edge; return S;
}
export function build(ctx) { const B = new Bag('seminary-corner'), S = corner(shared(ctx).M, WEST.h); for (const [m, L] of S.m) for (const g of L) B.add(m, g); return B.group(); }
