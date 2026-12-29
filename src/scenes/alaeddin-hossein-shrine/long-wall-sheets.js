// The tile and brick of the halls' long outer walls, every field after irantarh-2 (straight on; 35.5 pixels a metre, enlarged), sizes in metres. Glazed bricks 4.5 cm thick set on their points make the lines: rust,
// turquoise and white on buff. The band under the eave carries white writing on violet that the photo's 720 pixels do not give: its field stays plain (NOTES.md, "The halls' long walls").
import { PIECE, pieceSheet, plateSheet } from './long-west-band.js';
import { JAMB_SHEETS } from './hall-portal-jamb.js';
import { WEST_SHEETS } from './long-west-tiles.js';
import { rng } from '../../tex.js';
import { FIELDS, field } from './portico-sheets.js';
import { rosette } from './porch-girih.js';
import { canvas, tex } from './sheets.js';
import { portalSheet } from './hall-portal-sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-wall-sheets', name: { fa: 'کاشی و آجر دیوارهای بلند شبستان‌ها', en: 'Tile and brick of the long walls' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 11.7, d: 0, h: 0.88 },
  sources: ['reference photo irantarh-2 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-halls-long-walls'], budget: { tris: 0, textures: 15 },
};
const TAU = Math.PI * 2, BUFF = '#d6c5aa', RUST = '#5a2526', TURQ = '#4f9491', CREAM = '#efe7d2', INK = '#22363c', NV = '#1c2658', TQ = '#2b98a2';   // NV, TQ: the glazed heads by day (hel2022; irantarh-2 is too small to tell navy from brown)
export const sheet = (w, h, px, bg, draw) => { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height); draw(g); return tex(c); };
export const bricks = (g, w, h, a = 0.2) => { const R = rng(3), b = 0.0475; for (let j = 0; j * b < h; j++) { for (let i = -1; i < w / 0.2; i++) { const v = R(); g.fillStyle = v < 0.5 ? `rgba(255,246,222,${0.16 * v})` : `rgba(134,100,62,${0.2 * (v - 0.4)})`; g.fillRect((i + (j & 1) / 2) * 0.2, j * b, 0.2, b); g.fillStyle = `rgba(96,76,50,${a})`; g.fillRect((i + (j & 1) / 2) * 0.2, j * b, 0.007, b); } g.fillStyle = `rgba(96,76,50,${a})`; g.fillRect(0, j * b, w, 0.008); } };
const sq = (g, x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); };   // a brick's head on its point
const studs = (g, P, col, s = 0.031, gap = 0.05) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / gap)); for (let k = 0; k <= n; k++) sq(g, a + (c - a) * k / n, b + (d - b) * k / n, s, col); } };
const loz = (x, y, a, b = a) => [[x - a, y], [x, y + b], [x + a, y], [x, y - b], [x - a, y]];
const ring = (g, x, y, r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.beginPath(); loz(x, y, r).slice(0, 4).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.stroke(); };
const five = (s) => [[0, 0], [s, 0], [0, s], [s, s], [s / 2, s / 2]];
const heart = (g, x, y, dark, mid, s = 0.034) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) sq(g, x + (i - j) * s * 1.06, y + (i + j) * s * 1.06, s, i || j ? ((i + j) % 2 ? CREAM : dark) : mid); };
// the great arches' brickwork: great and small squares on their points laid in turn round one another, as in a pinwheel, so that no line runs through: rows climb one brick in two. Lattice by autocorrelation of
// irantarh-2: (0.53, 0.24) and (-0.24, 0.53) m, which in brick heads of 6.8 cm along the slants is (8, 3): a great square of 8 bricks, a small one of 3. In the heart of each great square five by five
// glazed heads by turns with buff ones, in each small one a single head. One whole arch, 3.1 x 4.2 m, its middle at x = 1.55
const PIN = { w: 3.1, h: 4.2, u: 0.0482 };
// `spare`: the upper arches' way: single dark heads with buff between them, the great square's ground left bare, in its heart only three by three, a little ring of four in the small one
const lozenges = (line, a, b, thick, spare = false) => sheet(PIN.w, PIN.h, 330, BUFF, (g) => { bricks(g, PIN.w, PIN.h, 0.1); const u = PIN.u, R = rng(29), n = 95, put = (i, j, col, s) => { const x = PIN.w / 2 + (i - j) * u, y = 0.3 + (i + j) * u; if (x > -0.1 && x < PIN.w + 0.1 && y > -0.1 && y < PIN.h + 0.1) sq(g, x, y, u * s, col); }, tone = (c) => (R() < 0.3 ? c[1] : c[0]);
  for (let m = -14; m <= 14; m++) for (let q = -14; q <= 14; q++) { const oi = 8 * m - 3 * q, oj = 3 * m + 8 * q; if (Math.abs(oi) > n || Math.abs(oj) > n) continue;
    for (let k = 0; k < 8; k++) { put(oi + k, oj, line, thick); if (k) put(oi, oj + k, line, thick); } for (let k = 0; k < 3; k++) { put(oi + 8 + k, oj, line, thick); if (k) put(oi + 8, oj + k, line, thick); }
    if (spare) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) put(oi + 4 + i * 0.92, oj + 4 + j * 0.92, i || j ? ((i + j) % 2 ? tone(a) : CREAM) : a[2], 0.8); for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) put(oi + 9.5 + i * 0.6, oj + 1.5 + j * 0.6, line, 0.42); continue; }
    for (let i = 2; i < 7; i++) for (let j = 2; j < 7; j++) put(oi + i, oj + j, (i + j) % 2 ? CREAM : i === 4 && j === 4 ? a[2] : tone((i + j) % 4 ? a : b), 0.93); put(oi + 9.5, oj + 1.5, CREAM, 1.5); put(oi + 9.5, oj + 1.5, TURQ, 0.8); } });
// a pilaster's chain, 0.85 x 9.1, after hel2022 (52451703025, 52451525574): buff bricks laid as herringbone on their points between thin turquoise edges; in it glazed heads 4.7 cm square, step by step: navy, a small lozenge, a large one
// with two turquoise crosses, a small one; then the same length in turquoise, an open lozenge between two points
const steps = (g, P, col, u = 0.047) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], n = Math.max(1, Math.round(Math.max(Math.abs(c - a), Math.abs(d - b)) / u)); g.fillStyle = col; for (let k = 0; k <= n; k++) g.fillRect(a + (c - a) * k / n - u / 2, b + (d - b) * k / n - u / 2, u, u); } };
const chain = () => sheet(0.85, 9.1, 285, '#e6d6b6', (g) => { const u = 0.047, R = rng(31);
  for (let j = -4; j < 200; j++) for (let i = -5; i < 24; i++) { const m = ((i - j) % 8 + 8) % 8; if (m !== 0 && m !== 7) continue; const v = R(), x = i * u, y = j * u, [w, h] = m ? [u, u * 4] : [u * 4, u]; g.fillStyle = v < 0.5 ? `rgba(255,246,222,${0.3 * v})` : `rgba(134,100,62,${0.24 * (v - 0.4)})`; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(96,76,50,0.4)'; g.lineWidth = 0.006; g.strokeRect(x, y, w, h); }
  const x = 0.425; let y = 0.1; for (let k = 0; y < 8.8; k++) { if (k % 2) { steps(g, [[x - 0.376, y], [x, y + 0.376]], TQ); steps(g, [[x, y + 0.376], [x + 0.376, y]], TQ); steps(g, loz(x, y + 0.62, 0.188), TQ); steps(g, [[x - 0.376, y + 1.24], [x, y + 0.864]], TQ); steps(g, [[x, y + 0.864], [x + 0.376, y + 1.24]], TQ); y += 1.24; } else { for (const [m, a] of [[0.235, 0.235], [0.86, 0.376], [1.485, 0.235]]) steps(g, loz(x, y + m, a), NV); for (const e of [-0.094, 0.094]) for (const [p, q] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { g.fillStyle = TQ; g.fillRect(x + p * u - u / 2, y + 0.86 + e + q * u - u / 2, u, u); } y += 1.72; } } g.fillStyle = TQ; g.fillRect(0, 0, 0.012, 9.1); g.fillRect(0.838, 0, 0.012, 9.1); });
// nested squares on their points: `rings` from outside in, each a colour; 0.27 m apart
const nest = (rings, s, w, eye) => sheet(s, s, 700, BUFF, (g) => { for (const [x, y] of five(s)) { rings.forEach((c, i) => ring(g, x, y, s / 2 - w * (i + 0.5), w * 0.8, c)); sq(g, x, y, w * 1.3, eye); } });
// the key pattern of the upper slim panels: turquoise and rust hooks on cream
const key = () => sheet(0.42, 0.42, 620, CREAM, (g) => { g.lineWidth = 0.024; g.lineCap = 'butt'; const h = (x, y, r, c) => { g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = c; g.beginPath(); g.moveTo(-0.13, 0.05); g.lineTo(-0.13, -0.05); g.lineTo(0.05, -0.05); g.lineTo(0.05, 0.03); g.lineTo(-0.05, 0.03); g.stroke(); g.restore(); }; for (const [x, y] of five(0.42)) for (let q = 0; q < 4; q++) h(x + Math.cos(q * TAU / 4) * 0.1, y + Math.sin(q * TAU / 4) * 0.1, q * TAU / 4 + TAU / 8, q % 2 ? '#a0503c' : TURQ); });
// star mosaic on a square net: rosettes by turns, white straps, small pieces where four meet
const mosaic = (s, bg, a, b, gap, px = 1000) => sheet(s * 2, s * 2, px, bg, (g) => { for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) for (const [dx, dy] of [[0.5, 0.5]]) { const x = (i + dx) * s, y = (j + dy) * s; for (const [u, v] of [[0, 0], [-s, 0], [0, -s], [-s, -s]]) { const X = x + u, Y = y + v; sq(g, X, Y, s * 0.24, '#f0ede2'); sq(g, X, Y, s * 0.18, gap[0]); sq(g, X, Y, s * 0.08, gap[1]); for (let q = 0; q < 4; q++) { const t = q * TAU / 4; sq(g, X + Math.cos(t) * s * 0.33, Y + Math.sin(t) * s * 0.33, s * 0.085, '#f0ede2'); sq(g, X + Math.cos(t) * s * 0.33, Y + Math.sin(t) * s * 0.33, s * 0.055, gap[2]); } } } for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) { const c = (i + j) % 2 ? a : b; rosette(g, i * s, j * s, s * 0.44, 8, c[0], '#f0ede2', c[1], c[2], TAU / 16); } });
// a band's panel, w long: border of small wine and blue flowers on lilac grey between white lines; turquoise scrolls at both ends; a violet field with pointed, lobed ends, from x0 to x1: no words, thin tendrils a little lighter than the ground
export const panel = (w, h, x0, x1, px) => sheet(w, h, px, '#c9c4cf', (g) => {
  const R = rng(17), b = 0.13, n = Math.round(w / 0.11), m = Math.round(h / 0.11), fl = (x, y, i) => { for (let q = 0; q < 6; q++) { g.fillStyle = i % 2 ? '#7c4a5e' : '#4a5a8e'; g.beginPath(); g.arc(x + Math.cos(q * TAU / 6) * 0.017, y + Math.sin(q * TAU / 6) * 0.017, 0.011, 0, TAU); g.fill(); } g.fillStyle = '#efe9dc'; g.beginPath(); g.arc(x, y, 0.009, 0, TAU); g.fill(); };
  for (let i = 0; i < n; i++) for (const y of [b / 2, h - b / 2]) fl((i + 0.5) * w / n, y, i); for (let j = 1; j < m; j++) for (const x of [b / 2, w - b / 2]) fl(x, j * h / m, j); g.fillStyle = '#eeebe2'; g.fillRect(b - 0.012, b - 0.012, w - 2 * b + 0.024, h - 2 * b + 0.024); g.fillStyle = '#5d8b90'; g.fillRect(b, b, w - 2 * b, h - 2 * b);
  g.lineCap = 'round'; const curl = (x, y, r, a0, s, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 22; i++) { const t = i / 22, q = r * (1 - 0.8 * t), a = a0 + s * t * 6; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); };
  g.save(); g.beginPath(); g.rect(b, b, w - 2 * b, h - 2 * b); g.clip(); for (const [a, e] of [[b, x0 + 0.2], [x1 - 0.2, w - b]]) for (let i = 0; i < (e - a) * 44; i++) { const x = a + R() * (e - a), y = b + R() * (h - 2 * b), r = 0.05 + R() * 0.06; curl(x, y, r, R() * TAU, R() < 0.5 ? 1 : -1, R() < 0.6 ? '#dfe6da' : '#cdb676', 0.009); fl(x, y, i); }
  const y0 = b + 0.02, y1 = h - b - 0.02, my = h / 2, H = y1 - y0, d = 0.32, path = (k) => { const e = (x, s) => [[x + s * d, y0], [x + s * 0.16, y0 + H * 0.02], [x + s * 0.13, y0 + H * 0.17], [x + s * 0.03, y0 + H * 0.26], [x + s * 0.02, y0 + H * 0.4], [x - s * 0.05, my], [x + s * 0.02, y1 - H * 0.4], [x + s * 0.03, y1 - H * 0.26], [x + s * 0.13, y1 - H * 0.17], [x + s * 0.16, y1 - H * 0.02], [x + s * d, y1]]; g.beginPath(); const P = [...e(x0, 1), ...e(x1, -1).reverse()]; P.forEach(([x, y]) => g.lineTo(x, y + (y - my) * k)); g.closePath(); };
  path(0.05); g.fillStyle = '#e9e6dc'; g.fill(); path(0); g.fillStyle = '#2b2562'; g.fill(); path(0); g.clip(); { // the tendrils that run behind the letters on the photo, one wave with leaves and small flowers, so that the field is a tile and no blue bar
    const w0 = 0.52, m = Math.round((x1 - x0) / w0), wv = (x) => my + Math.sin((x - x0) / (x1 - x0) * m * Math.PI) * H * 0.3; for (const [ph, col, lw] of [[0, '#6d77b4', 0.014], [1, '#5c93a3', 0.012]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = x0; x <= x1; x += 0.03) g.lineTo(x, ph ? 2 * my - wv(x) : wv(x)); g.stroke(); }
    for (let i = 0; i < m; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / m, s = i % 2 ? -1 : 1; for (const e of [-1, 1]) { curl(x + e * 0.03, my - s * H * 0.02, H * 0.2, e > 0 ? 0 : Math.PI, s * e, '#6d77b4', 0.012); fl(x + e * 0.02, my - s * H * 0.05, i + (e > 0 ? 1 : 0)); fl(x + e * w0 * 0.4, my + s * H * 0.33, i); } }
    for (let i = 0; i < (x1 - x0) * 26; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * H, a = R() * TAU, l = 0.03 + R() * 0.03; g.fillStyle = R() < 0.6 ? '#5a68a8' : '#5c93a3'; g.beginPath(); g.ellipse(x, y, l, l * 0.34, a, 0, TAU); g.fill(); } } g.restore();
});
const pin = (t) => { t.repeat.set(1 / PIN.w, 1 / PIN.h); return t; };
export const BAND = { long: [11.7, 1.02], head: [4.24, 0.95] };
const BLUE = ['#557a9c', '#b0573f', '#efe9da'], AQUA = ['#7fa6ae', '#2f4a78', '#d9b24e'], NIGHT = ['#274a63', '#c08a34', '#efe9da'], GREEN = ['#3c6a62', '#d0983a', '#5a2526'];
// name: [sheet, metres a repeat]
export const LONG_SHEETS = {
  lwCream: [() => field('white'), FIELDS.per], ...WEST_SHEETS, ...JAMB_SHEETS, lwHeadW: [() => panel(5.44, 0.95, 1.1, 4.34, 170)],
  lwPortal: [portalSheet],
  lwBrick: [() => sheet(1.0, 0.95, 480, BUFF, (g) => bricks(g, 1.0, 0.95, 0.24)), 1], lwLoz: [() => pin(lozenges(TQ, [NV, NV, TQ], [TQ, TQ], 0.66))], lwLozR: [() => pin(lozenges(NV, [TQ, TQ, NV], [TQ, NV], 0.62, true))], lwChain: [chain],
  lwMaze: [key, 0.42], lwNestD: [() => nest([CREAM, TURQ, CREAM, INK], 0.34, 0.036, '#7a3a30'), 0.34],
  lwHood: [() => mosaic(0.19, '#37565a', NIGHT, GREEN, ['#b98a3a', '#efe9da', '#5a2526']), 0.38], lwSill: [() => mosaic(0.15, '#d8cfb6', ['#8a6b50', '#d8b45a', '#efe9da'], ['#5d7f8c', '#d8cfb6', '#5a2526'], ['#b9a67c', '#5a2526', '#5d7f8c']), 0.3],
  lwPlateB: [() => sheet(5.44, 0.95, 220, '#eceaf0', plateSheet)], lwPiece: [() => sheet(10.15, PIECE.h, 200, '#eceaf0', pieceSheet)], lwBand: [() => panel(...BAND.long, 1.25, 10.45, 150)],
};
