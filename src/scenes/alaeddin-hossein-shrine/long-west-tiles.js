// The tile and brick of the west long wall beside the middle entrance, after near photos of 17 Sept 2022 (52451528619, 52451702445, 52450736187, 52451525574) laid flat on the wall: repeats by autocorrelation, brick counts
// read head by head (NOTES.md, P29-64 to 71). Star tile of two constructions (ten-fold on a rhombic net, twelve-fold on a square one), both with straps that run straight through the middles of the polygons' sides;
// brickwork 32 heads a repeat; the diamond borders; the pierced window; the cream edge bricks with turquoise joints.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-west-tiles', name: { fa: 'گره‌چینی و آجر دیوار بلند غربی کنار درگاه میانی', en: 'Star tile and brick of the west long wall beside the middle entrance' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.8, d: 0, h: 1.8 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-long-walls-bays-beside-the-middle-entrance-pass-29', 'reference photos hel2022 (SOURCES.md)'], budget: { tris: 0, textures: 10 },
};
const TAU = Math.PI * 2, STRAP = '#1c2a66', TURQ = '#1f9db0', NAVY = '#1b2b68', WHITE = '#eef0f0', BUFF = '#d9c39c', WINE = '#6c2c42', ORANGE = '#dd8a2c', CREAM = '#e9dcbf';
const pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
function sheet(w, h, px, bg, draw, rep = [w, h]) { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height); draw(g); const t = tex(c); t.repeat.set(1 / rep[0], 1 / rep[1]); return t; }
const poly = (g, x, y, P, col) => { g.fillStyle = col; g.beginPath(); P.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a, y + b)); g.closePath(); g.fill(); };
const seg = (g, x, y, [a, b], [c, d]) => { g.moveTo(x + a, y + b); g.lineTo(x + c, y + d); };
// one star with its rosette: n petals, a: half the distance to a neighbour, q: the chord's step; C: kite, petal, heart, dot
function star(g, x, y, n, a, q, C) {
  const s = TAU / n, r = Math.cos(q * s / 2), rm = r / Math.cos((q - 1) * s / 2), ri = r / Math.cos((q - 2) * s / 2);
  for (let k = 0; k < n; k++) { const t = k * s; poly(g, x, y, [pol(a, t), pol(a * rm, t + s / 2), pol(a * ri, t), pol(a * rm, t - s / 2)], C.kite); poly(g, x, y, [pol(a * rm, t + s / 2), pol(a * ri, t), pol(a * ri, t + s)], C.dot); }
  poly(g, x, y, Array.from({ length: n }, (_, k) => pol(a * ri, k * s)), WHITE);
  for (let k = 0; k < n; k++) { const t = k * s; poly(g, x, y, [pol(a * r * 0.5, t), pol(a * r * 0.72, t - s * 0.4), pol(a * r * 0.92, t - s * 0.42), pol(a * r * 0.99, t - s * 0.2), pol(a * ri, t), pol(a * r * 0.99, t + s * 0.2), pol(a * r * 0.92, t + s * 0.42), pol(a * r * 0.72, t + s * 0.4)], C.petal); }
  g.fillStyle = C.heart; g.beginPath(); g.arc(x, y, a * r * 0.34, 0, TAU); g.fill();
  g.beginPath(); for (let k = 0; k < n; k++) seg(g, x, y, pol(a, k * s), pol(a, (k + q) * s)); g.stroke();
}
// the ten-fold net: d from star to star; the repeat is 1.618 d by 1.176 d, a second star in its middle; between two stars of a row a bow-tie
const C36 = Math.cos(TAU / 10), S36 = Math.sin(TAU / 10);
export function net10(g, d, C, strap = 0.042) {
  const W = 2 * C36 * d, H = 2 * S36 * d; g.strokeStyle = STRAP; g.lineWidth = strap * d; g.lineCap = 'round';
  const P = []; for (let i = -1; i < 3; i++) for (let j = -1; j < 3; j++) P.push([i * W, j * H], [(i + 0.5) * W, (j + 0.5) * H]);
  const tie = P.flatMap(([x, y]) => [[x + W / 2, y]]), m = [0.1545 * d, 0.1123 * d], e = 0.309 * d, c = 0.118 * d;
  for (const [x, y] of tie) for (const s of [-1, 1]) poly(g, x, y, [[s * e, 0], [s * m[0], m[1]], [s * c, 0], [s * m[0], -m[1]]], C.kite);
  for (const [x, y] of P) star(g, x, y, 10, d / 2, 3, C);
  g.beginPath(); for (const [x, y] of tie) for (const s of [-1, 1]) for (const t of [-1, 1]) { seg(g, x, y, [s * m[0], t * m[1]], [s * e, 0]); seg(g, x, y, [s * m[0], t * m[1]], [s * c, 0]); } g.stroke();
}
// the twelve-fold net on a square: a four-pointed star where four corners meet
export function net12(g, s, C, strap = 0.04) {
  g.strokeStyle = STRAP; g.lineWidth = strap * s; g.lineCap = 'round'; const E = []; for (let q = 0; q < 4; q++) for (const f of [-1, 1]) { const T = ([a, b]) => { const u = f * a, v = b, k = q * TAU / 4; return [u * Math.cos(k) - v * Math.sin(k), u * Math.sin(k) + v * Math.cos(k)]; }; E.push([T([0.067, -0.25]), T([-0.049, -0.049])], [T([0.067, -0.25]), T([-0.067, -0.25])]); }
  const four = Array.from({ length: 8 }, (_, i) => (i % 2 ? pol(0.0694, i * TAU / 8) : pol(0.134, i * TAU / 8))).map(([a, b]) => [a * s, b * s]);
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = (i + 0.5) * s, y = (j + 0.5) * s; poly(g, x, y, four, TURQ); star(g, i * s, j * s, 12, s / 2, 4, C); }
  for (let j = -1; j < 2; j++) star(g, s, j * s, 12, s / 2, 4, C); for (let i = -1; i < 2; i++) star(g, i * s, s, 12, s / 2, 4, C);
  g.beginPath(); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [p, q] of E) seg(g, (i + 0.5) * s, (j + 0.5) * s, p.map((v) => v * s), q.map((v) => v * s)); g.stroke();
}
// brickwork of 32 x 32 heads, 5.6 cm each: long lozenges standing and lying by turns, in each two medallions of heads, small lozenges of three heads at their corners; bricks stand in the standing ones and lie in the others
export const U = 0.0563, LATT = 32 * U;
const lattice = (rim, outer, inner, seed) => sheet(LATT, LATT, 24 / U, '#5f4b36', (g) => {
  const R = rng(seed), at = (i, j) => { let best = null; for (const [a, b, up] of [[0, 0, 1], [16, 16, 1], [0, 16, 0], [16, 0, 0]]) { const dx = ((i - a + 48) % 32) - 16, dy = ((j - b + 48) % 32) - 16, p = Math.abs(up ? dx : dy), q = Math.abs(up ? dy : dx); if (p + q <= 13 && p - q <= 3) best = { p, q, dx, dy, up }; } return best; };
  const tone = () => { const v = R(), k = v < 0.12 ? 0.9 + R() * 0.05 : 0.97 + R() * 0.06; return `rgb(${Math.min(255, 231 * k) | 0},${Math.min(255, 214 * k) | 0},${(182 * k - (v < 0.12 ? 8 : 0)) | 0})`; }, G = [];
  for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { const c = at(i, j); let col = null, up = 0; if (c) { up = c.up; if (c.p + c.q === 13 || c.p - c.q === 3) col = rim; else { const m = c.p + Math.abs(c.q - 5); if (m < 4) col = m === 3 ? outer : m === 1 ? inner : 'head'; } }
    if (!col) { const sx = ((i + 32) % 16) - 8, sy = ((j + 32) % 16) - 8, m = Math.abs(sx) + Math.abs(sy); if (m === 3) col = rim; else if (m === 0) col = outer; else if (m < 3) up = 0; } G.push([i, j, col, up]); }
  const A = (i, j) => G[((i + 32) % 32) * 32 + (j + 32) % 32], w = 0.004, box = (i, j, a, b, col) => { g.fillStyle = col; for (const ox of [0, -32]) for (const oy of [0, -32]) if ((!ox || i + a > 32) && (!oy || j + b > 32)) g.fillRect((i + ox) * U + w, (j + oy) * U + w, a * U - 2 * w, b * U - 2 * w); };
  for (const [i, j, col, up] of G) { if (col) { box(i, j, 1, 1, col === 'head' ? tone() : col); if (col !== 'head') { g.fillStyle = `rgba(255,255,255,${R() * 0.08})`; g.fillRect(i * U + w, j * U + w, U - 2 * w, U - 2 * w); } continue; }
    const p = up ? A(i, j - 1) : A(i - 1, j); if (!p[2] && p[3] === up) continue; let n = 1; while (n < 14) { const q = up ? A(i, j + n) : A(i + n, j); if (q[2] || q[3] !== up) break; n++; } for (let k = 0; k < n;) { const l = n - k > 5 ? 4 : n - k; box(i + (up ? 0 : k), j + (up ? k : 0), up ? 1 : l, up ? l : 1, tone()); k += l; } }
});
const dia = (g, x, y, a, b, col) => poly(g, x, y, [[a, 0], [0, b], [-a, 0], [0, -b]], col);
// two rows of navy diamonds on white between navy lines, 7 cm broad (u across, v along)
const check = () => sheet(0.07, 0.07, 1400, WHITE, (g) => { for (let j = -1; j < 4; j++) { dia(g, 0.0245, j * 0.035, 0.0105, 0.0172, NAVY); dia(g, 0.0455, (j + 0.5) * 0.035, 0.0105, 0.0172, NAVY); } g.fillStyle = NAVY; g.fillRect(0, 0, 0.009, 0.07); g.fillRect(0.061, 0, 0.009, 0.07); });
const rim = () => sheet(0.05, 0.1, 1400, '#c9762a', (g) => { for (let j = 0; j < 4; j++) { g.fillStyle = j % 2 ? '#5b2a22' : NAVY; g.fillRect(0.015, j * 0.025 + 0.005, 0.02, 0.014); } g.fillStyle = '#4a2a1e'; g.fillRect(0, 0, 0.007, 0.1); g.fillRect(0.043, 0, 0.007, 0.1); });
// the belt between the storeys: the ten-fold net standing, amber, half stars above and below, a border of turquoise diamonds
export const BELTH = 0.65;
const belt = () => sheet(0.422, BELTH, 1100, WHITE, (g) => { const b = 0.062, h = BELTH - 2 * b, d = 0.422 / (2 * S36); g.save(); g.beginPath(); g.rect(0, b, 0.422, h); g.clip(); g.fillStyle = '#d98f22'; g.fillRect(0, b, 0.422, h); g.translate(0, b); g.scale(1, h / (2 * C36 * d)); g.transform(0, 1, 1, 0, 0, 0); net10(g, d, { kite: WHITE, petal: TURQ, heart: WINE, dot: ORANGE }, 0.05); g.restore();
  g.fillStyle = NAVY; for (const y of [0, b - 0.009, BELTH - b, BELTH - 0.009]) g.fillRect(0, y, 0.422, 0.009); for (let i = 0; i <= 8; i++) for (const y of [b / 2, BELTH - b / 2]) dia(g, i * 0.422 / 8, y, 0.024, 0.02, TURQ); });
// the slim strip beside the joint: chains of small heads, navy and turquoise, 0.4 m a repeat
const slim = () => sheet(0.4, 0.4, 900, '#dcc7a2', (g) => { const u = 0.4 / 18; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const m = Math.abs(i) + Math.abs(j), k = 18 - m, c = m <= 9 ? { 2: NAVY, 5: TURQ, 8: TURQ }[m] : { 0: TURQ, 2: TURQ, 5: NAVY, 8: TURQ }[k]; if (c) { g.fillStyle = c; g.fillRect(0.2 + i * u - u * 0.48, 0.2 + j * u - u * 0.48, u * 0.96, u * 0.96); } } });
// cream edge bricks 5.2 cm with turquoise joints and a paler, glazed face
const edgeSheet = () => sheet(0.26, 1.04, 500, CREAM, (g) => { const R = rng(71); for (let j = 0; j < 20; j++) { const y = j * 0.052, v = R(); g.fillStyle = v < 0.25 ? 'rgba(168,128,78,0.22)' : `rgba(255,250,236,${0.35 * v})`; g.fillRect(0, y, 0.26, 0.052); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,92,58,${R() * 0.12})`; g.fillRect(R() * 0.26, y + R() * 0.05, 0.006 + R() * 0.02, 0.002); } g.fillStyle = 'rgba(80,60,40,0.3)'; g.fillRect(0, y + 0.0085, 0.26, 0.0022); g.fillStyle = '#2c8d99'; g.fillRect(0, y, 0.26, 0.0085); } });

// the pierced window, 1.21 x 1.49 m, traced on 52451702445 (points in the pixels of its fourfold copy, left half; the right one is its mirror image): buff vines outlined in navy before the dark, two great cream palmettes, a border
export const WIN = { w: 1.21, h: 1.49, spring: 1.0 };
const VINES = [[[492, 306], [470, 272], [415, 268], [350, 268], [312, 294]], [[415, 330], [350, 318], [295, 335], [272, 368], [312, 432], [362, 474]], [[362, 440], [315, 432], [250, 416], [205, 445], [188, 500], [206, 543], [246, 556], [284, 535], [292, 498], [276, 468]], [[246, 556], [318, 604], [352, 652], [398, 716]], [[400, 540], [400, 582], [380, 626], [340, 664], [295, 692], [240, 704], [198, 690]], [[340, 676], [368, 740], [370, 800], [335, 858], [290, 868], [262, 835], [244, 780], [222, 745], [182, 702]], [[212, 888], [240, 925], [280, 945], [340, 950], [388, 938], [416, 912]], [[384, 640], [415, 622], [446, 634], [460, 662], [456, 690]], [[325, 550], [285, 535]], [[262, 835], [312, 800], [335, 790]], [[415, 225], [430, 262], [470, 285]]];
const MEDALS = [[[497, 312], [455, 325], [425, 342], [396, 384], [384, 425], [398, 448], [368, 466], [358, 506], [366, 536], [410, 546], [450, 556], [464, 602], [486, 640], [497, 662]], [[497, 680], [465, 700], [430, 740], [424, 775], [395, 794], [352, 812], [384, 838], [386, 870], [420, 890], [434, 925], [465, 942], [497, 972]], [[497, 165], [468, 172], [440, 200], [446, 232], [474, 250], [497, 262]]];
const BUDS = [[[170, 540], [202, 568], [240, 625], [268, 650], [210, 656], [170, 682]], [[170, 778], [216, 824], [222, 862], [170, 892]], [[172, 392], [222, 380], [214, 330], [190, 316]], [[250, 285], [318, 240], [308, 282]], [[170, 978], [204, 976], [170, 930]]];
const ROSES = [[410, 272], [277, 365], [313, 432], [242, 553], [278, 830], [342, 950]];
const window_ = () => { const k = 560, [c, g] = canvas(Math.round(WIN.w * k), Math.round(WIN.h * k)), S = c.width / 817, H = c.height; g.fillStyle = '#0d1022'; g.fillRect(0, 0, c.width, H); g.lineJoin = g.lineCap = 'round';
  const HEAD = [[100, 392], [104, 335], [130, 278], [180, 226], [262, 172], [372, 118], [508.5, 62]], outline = (m) => { const q = ([x, y], f) => { const X = f ? 1017 - x : x, k = Math.min(1, (392 - y) / 330); return [X + (508.5 - X) / 408.5 * m * (1 - k * 0.55), y + m * k * 1.15]; }, L = HEAD.map((p) => q(p, 0)), Q = HEAD.slice(0, -1).reverse().map((p) => q(p, 1)); g.beginPath(); g.moveTo(100 + m, 1065 - m); for (const p of [...L, ...Q]) g.lineTo(...p); g.lineTo(917 - m, 1065 - m); g.closePath(); };
  g.save(); g.setTransform(S, 0, 0, H / 1003, -100 * S, -62 * H / 1003);
  const both = (f) => { for (const s of [1, -1]) { g.save(); if (s < 0) { g.translate(1003, 0); g.scale(-1, 1); } f(); g.restore(); } }, curve = (P, close) => { g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[P.length - 1]); if (close) g.closePath(); };
  outline(60); g.save(); g.clip(); both(() => { for (const [w, col] of [[40, '#2a3268'], [30, '#cda77d']]) for (const P of VINES) { curve(P); g.strokeStyle = col; g.lineWidth = w * (P.length < 4 ? 0.7 : 1); g.stroke(); } for (const P of VINES) { curve(P); g.strokeStyle = '#a4552f'; g.lineWidth = 3; g.setLineDash([16, 9]); g.stroke(); g.setLineDash([]); }
    for (const P of BUDS) { curve(P, true); g.fillStyle = '#d3b48a'; g.fill(); g.strokeStyle = '#2a8f98'; g.lineWidth = 6; g.stroke(); const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length; g.fillStyle = '#e8b83c'; g.beginPath(); g.ellipse(cx - 6, cy, 8, 16, 0.4, 0, TAU); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.ellipse(cx - 12, cy - 6, 6, 12, 0.3, 0, TAU); g.fill(); }
    for (const [x, y] of ROSES) { g.fillStyle = NAVY; g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill(); g.fillStyle = WHITE; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + Math.cos(i * TAU / 6) * 11, y + Math.sin(i * TAU / 6) * 11, 5.6, 0, TAU); g.fill(); } g.fillStyle = TURQ; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); } for (const P of VINES) for (let i = 1; i < P.length - 1; i += 2) { g.fillStyle = TURQ; g.beginPath(); g.arc(P[i][0], P[i][1], 7, 0, TAU); g.fill(); } });
  MEDALS.forEach((P, n) => { const Q = [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [1003 - x, y])]; g.beginPath(); Q.forEach(([x, y], i) => { const [a, b] = Q[(i + 1) % Q.length]; if (!i) g.moveTo((x + a) / 2, (y + b) / 2); else g.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2); }); g.closePath(); g.strokeStyle = n > 1 ? '#2a3268' : '#1f8f90'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#dcc39a'; g.fill();
    const cy = [500, 830, 215][n], r = [38, 40, 17][n]; if (n < 2) { g.strokeStyle = '#2f9088'; g.lineWidth = 4; both(() => { for (const L of n ? [[497, 780, 470, 745, 440, 760], [470, 830, 430, 850, 400, 826], [480, 870, 450, 890, 440, 880], [497, 900, 484, 920, 482, 932]] : [[497, 450, 465, 410, 450, 400], [480, 460, 450, 430, 430, 440], [470, 520, 430, 500, 385, 505], [497, 545, 484, 570, 482, 588], [480, 350, 450, 350, 440, 372]]) { g.beginPath(); g.moveTo(L[0], L[1]); g.quadraticCurveTo(...L.slice(2)); g.stroke(); g.fillStyle = n ? '#4f7a3c' : '#a4452f'; g.beginPath(); g.arc(L[4], L[5], 9, 0, TAU); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.arc(L[4], L[5], 5, 0, TAU); g.fill(); } }); g.fillStyle = '#e2b133'; g.beginPath(); g.ellipse(501, n ? 772 : 402, 15, 24, 0, 0, TAU); g.fill(); g.fillStyle = TURQ; g.beginPath(); g.ellipse(501, n ? 772 : 402, 8, 15, 0, 0, TAU); g.fill(); }
    for (const [m, q, cols] of [[12, 1, [NAVY, WHITE]], [10, 0.62, [TURQ, '#d99a30']]]) for (let i = 0; i < m; i++) { g.save(); g.translate(501, cy); g.rotate(i * TAU / m); g.fillStyle = cols[i % 2]; g.beginPath(); g.ellipse(0, -r * q * 0.62, r * 0.17, r * q * 0.42, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = WHITE; g.beginPath(); g.arc(501, cy, r * 0.2, 0, TAU); g.fill(); }); g.restore();
  // the border: navy between turquoise lines, white drops and wine lozenges by turns in loops of cream
  outline(31); g.strokeStyle = TURQ; g.lineWidth = 62; g.lineJoin = 'miter'; g.stroke(); g.strokeStyle = NAVY; g.lineWidth = 50; g.stroke(); const put = (x, y, a, i) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#d8c08c'; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 36, -14); g.quadraticCurveTo(s * 8, -26, s * 13, 2); g.quadraticCurveTo(s * 20, 22, s * 36, 14); g.stroke(); } if (i % 2) { g.fillStyle = '#6a2f36'; g.strokeStyle = '#e0cc9c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 0); g.lineTo(0, 17); g.lineTo(-12, 0); g.closePath(); g.fill(); g.stroke(); } else { g.fillStyle = WHITE; g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(15, 6, 6, 13); g.lineTo(-6, 13); g.quadraticCurveTo(-15, 6, 0, -17); g.fill(); } g.restore(); };
  for (let i = 0; i < 12; i++) put(131 + i * 755 / 11, 1034, 0, i); for (let i = 1; i < 10; i++) for (const s of [0, 1]) put(s ? 886 : 131, 1034 - i * 70, s ? -TAU / 4 : TAU / 4, i); for (const [x, y, a, i] of [[157, 322, 0.95, 0], [213, 250, 0.75, 1], [284, 200, 0.55, 0], [350, 162, 0.5, 1], [425, 128, 0.42, 0]]) { put(x, y, -a, i); put(1017 - x, y, a, i); } put(508, 104, 0, 1);
  g.restore(); const t = tex(c); return t; };

const TILE = { kite: BUFF, petal: TURQ, heart: '#c96a24', dot: ORANGE }, W10 = 0.533, H10 = W10 * S36 / C36;
export const WEST_SHEETS = {
  lwStarA: [() => sheet(W10, H10, 1000, BUFF, (g) => net10(g, W10 / (2 * C36), TILE))], lwStarB: [() => sheet(W10, H10, 1000, BUFF, (g) => net10(g, W10 / (2 * C36), { ...TILE, kite: WHITE, heart: WINE }))],
  lwStarC: [() => sheet(0.356, 0.356, 1300, BUFF, (g) => net12(g, 0.356, { kite: WHITE, petal: TURQ, heart: WINE, dot: ORANGE }))], lwStarD: [() => sheet(0.322, 0.322, 1300, '#d9b988', (g) => net12(g, 0.322, { kite: '#e6e2dc', petal: '#1f4a44', heart: '#8a2c48', dot: '#c98a5a' }))],
  lwBeltW: [belt], lwLatU: [() => lattice(NAVY, TURQ, NAVY, 41)], lwLatL: [() => lattice(TURQ, NAVY, TURQ, 43)], lwCheck: [check], lwRim: [rim], lwSlim: [slim], lwEdge: [edgeSheet], lwWin: [window_],
};
