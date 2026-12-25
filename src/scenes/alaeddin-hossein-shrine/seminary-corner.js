// The cut-off corners of the seminary's garden court, south-east (ap-seminary-1, its right side) and north-east (dh-seminary-corner, nearly straight on): across the corner a narrow wall with a dark arch under a lobed plaster rim,
// corners of fine lozenges, over it a great square panel of cut tile written all over in square Kufic («الله», «محمد», «علي»), and a row of lozenges. Through the north-east one goes the way out to the shrine's court.
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';
import { hline } from './facade.js';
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
// Below the panel (dh-seminary-corner enlarged, the same on eitaa-1474-1 and ap-seminary-1): a rim of white plaster in three lobes as broad as the panel, its feet running down beside the opening; within it a smooth field of plaster sunk 13 cm, and out
// of that the round-topped opening, 1.24 m wide and 2.45 high. 400 pixels a metre by the panel of 1.6 m: the crown 0.69 m over the opening, the cusps 0.22 m over it at 0.43 m from the middle.
const RIM = { hw: 0.75, crown: 0.67, cusp: [0.43, 0.2], shoulder: -0.2 };
function lobes(A, y0) {   // the three-lobed line, from the left foot over the crown to the right one
  const [cx, cy] = RIM.cusp, L = [[-RIM.hw, y0], [-RIM.hw, A + RIM.shoulder]], r = (cx * cx + (RIM.crown - cy) ** 2) / (2 * (RIM.crown - cy)), my = A + RIM.crown - r, side = (s) => Array.from({ length: 7 }, (_, i) => { const a = (i + 1) / 8 * Math.PI / 2; return [s * (RIM.hw - (RIM.hw - cx) * (1 - Math.cos(a))), A + RIM.shoulder + (cy - RIM.shoulder) * Math.sin(a)]; });
  L.push(...side(-1), [-cx, A + cy]); const a0 = Math.atan2(A + cy - my, cx); for (let i = 1; i < 20; i++) { const a = Math.PI - a0 - (Math.PI - 2 * a0) * i / 20; L.push([Math.cos(a) * r, my + Math.sin(a) * r]); } L.push([cx, A + cy], ...side(1).reverse(), [RIM.hw, A + RIM.shoulder], [RIM.hw, y0]); return L;
}
// a flat strip w wide along a line, z proud, that may turn in at the cusps
function strip(L, w, z) { const q = [], n = L.length, off = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * w, p[1] + (b[0] - a[0]) / l * w]; }); let s = 0;
  for (let i = 1; i < n; i++) { const a = L[i - 1], b = L[i], c = off[i], d = off[i - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0], uv = [[s, 0], [s + l, 0], [s + l, w], [s, w]]; q.push([[...a, z], [...b, z], [...c, z], [...d, z], [0, 0, 1], uv], [[...d, 0], [...c, 0], [...c, z], [...d, z], N, uv], [[...a, 0], [...b, 0], [...b, z], [...a, z], N.map((v) => -v), uv]); s += l; } return quads(q); }
// local x along the wall, its middle at 0, the face at z = 0
// open: the way through behind it (the north-east corner); else a recess half a metre deep, closed by a wall of the court's brick with a small grille (eitaa-1474-1)
export function corner(M, top, open = false) {
  const S = new Bag(), Y = RANGE.court, w = CUT * Math.SQRT2 / 2, T = open ? M.semTileN : M.semTile, A = Y + 2.45, o = { x: 0, w: 1.24, y0: Y, spring: Y + 1.83, apex: A, round: true }, p = 0.8, y1 = Y + 3.2, y2 = y1 + 1.5, uv = { u0: -p, su: 2 * p }, sink = -0.13, deep = open ? -0.34 : -0.6, L = lobes(A, Y + 0.001), hole = arch({ ...o, y0: Y + 0.002 });
  S.add(M.paleBrick, face([[-w, Y - 0.1], [w, Y - 0.1], [w, top], [-w, top]], [L])); S.add(M.render, reveal(L, 0, sink, false)); S.add(M.oldPlaster, face(L, [hole]).translate(0, 0, sink)); S.add(M.render, reveal(hole, sink, deep, false)); S.add(M.render, strip(L, 0.05, 0.045));
  if (open) S.add(M.render, face([[-w - 0.3, Y - 0.1], [w + 0.3, Y - 0.1], [w + 0.3, 3.4], [-w - 0.3, 3.4]], [hole]).rotateY(Math.PI).translate(0, 0, deep));
  else { S.add(M.paleBrick, face(arch(o)).translate(0, 0, deep)); const q = [[-0.26, Y + 1.3], [0.26, Y + 1.3], [0.26, Y + 1.46], [-0.26, Y + 1.46]]; S.add(M.netFine, face(q).translate(0, 0, deep + 0.006)); S.add(M.paleBrick, moulding(q, 0.03, 0.02, true).translate(0, 0, deep)); }
  S.add(M.plinth, box(-0.62, 0.62, Y - 0.1, Y, open ? -0.75 : deep, 0.06));
  S.add(T, face([[-p, y1], [p, y1], [p, y2], [-p, y2]], [], { ...uv, v0: y1, sv: (y2 - y1) * 1.25 }).translate(0, 0, 0.02)); S.add(T, face([[-p, y2 + 0.06], [p, y2 + 0.06], [p, y2 + 0.24], [-p, y2 + 0.24]], [], { ...uv, v0: y2 + 0.06 - 0.9 * 1.8, sv: 1.8 }).translate(0, 0, 0.02));
  // the corners of fine lozenges beside the lobes
  S.add(M.netFine, face([[-p, A + RIM.shoulder], [-RIM.hw, A + RIM.shoulder], ...L.slice(2, -2), [RIM.hw, A + RIM.shoulder], [p, A + RIM.shoulder], [p, y1 - 0.08], [-p, y1 - 0.08]], [], {}).translate(0, 0, 0.014));
  for (const s of [-1, 1]) { S.add(M.paleMold, box(s * (p + 0.05) - 0.05, s * (p + 0.05) + 0.05, Y, top - 0.3, 0, 0.07)); } for (const y of [y1 - 0.08, y2, y2 + 0.24]) S.add(M.paleMold, box(-p, p, y, y + 0.06, 0, 0.06)); hline(S, M, -w, w, top - 0.3, top - 0.18, 0.1); S.add(M.render, box(-w - 0.1, w + 0.1, top - 0.12, top + 0.04, -0.6, 0.22)); return S;
}
export function build(ctx) { const B = new Bag('seminary-corner'), S = corner(shared(ctx).M, WEST.h); for (const [m, L] of S.m) for (const g of L) B.add(m, g); return B.group(); }
