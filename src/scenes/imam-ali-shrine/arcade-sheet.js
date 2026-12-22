// The painted tile of the courtyard: sheets shared by every bay. Read from the close photos (e05, e06, e13, c08 and
// full-size crops of a02, a07, n13 in SOURCES.md): haft-rang tile on a tan and ochre ground: white-ground arabesque in
// the spandrels with a yellow border round each arch, narrow panels of grey-blue knot-work between the bays (tall
// turquoise ones on the shrine's own faces, a07), a cobalt strip between the storeys and a broad cobalt band along the
// top (suras, HAYD p.3: the text is not confirmed, so the band carries scrolls and no letters), a marble dado.
// Inside the ground-storey iwans: white plaster with painted medallions (n13); in the galleries: ochre arabesque.
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa, vase, brickEdge } from '../../lib/shrine/ornament.js';
import { archPts } from '../../lib/shrine/arch.js';
import { ARC } from './plan.js';
import { shared } from './context.js';

export const SHEET_W = 5.25, SHEET_H = ARC.top;

export const meta = {
  id: 'imam-ali-shrine/arcade-tile', name: { fa: 'کاشی صحن', en: 'Courtyard arcade tile' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos e05, e06, c08, c12, a02, a07, a11, n13 (SOURCES.md)'],
};

const TAN = '#b89a5e', OCHRE = '#c39a3e', CREAM = '#ddd3b8', GREY = '#7d8a8c', INK = '#26304e', STRIP = '#33828c', BAND = '#29306a';

// the painted front of a bay: x from 0 to SHEET_W (bay centre at SHEET_W / 2), y from 0 to SHEET_H. Read off a02, a11, a07:
// scrolls repeat every 0.4-0.5 m; each arch has an edge of glazed brick in two colours; `block`: the shrine's own faces
export function paintBay(px = 1024, block = false) {
  const W = SHEET_W, H = SHEET_H, cx = W / 2, L = ARC.low, U = ARC.up, pil = 0.34;
  const P = tilePainter({ W: px, H: Math.round(px * H / W), w: W, h: H, seed: block ? 57 : 41 }), { rect, fill } = P;
  fill(rect(0, 0, W, H), TAN);
  // the marble dado, slab by slab
  for (let x = 0; x < W - 0.01; x += W / 5) { const v = 196 + Math.round(P.R() * 26); fill(rect(x + 0.006, 0, x + W / 5 - 0.006, ARC.dado - 0.03), `rgb(${v},${v - 5},${v - 16})`); }
  const storey = (o, y0, y1, ground, line, cols) => {
    const fw = W / 2 - pil - 0.03, a = (g) => archPts(cx - o.w / 2 - g, cx + o.w / 2 + g, y0, o.spring, o.apex + g * 1.1, 16);
    arab(P, rect(cx - fw, y0, cx + fw, y1), { ground, line, cols, rep: 0.46, weight: 0.9 });
    for (const r of [rect(cx - fw, y0, cx - fw + 0.12, y1), rect(cx + fw - 0.12, y0, cx + fw, y1), rect(cx - fw, y1 - 0.12, cx + fw, y1)]) band(P, r, { ground: INK, line: OCHRE, line2: '#6d7ea6', guard: 0.03, rep: 0.12, gcol: CREAM, grid: false });
    P.outline(a(0.22), OCHRE, 0.05); brickEdge(P, a(0.12), 0.13, block ? ['#c9803a', '#35548c'] : ['#d9bd84', INK]); P.outline(a(0.04), CREAM, 0.03);
    for (const s of [-1, 1]) shamsa(P, cx + s * (fw - 0.52), y1 - 0.5, 0.2, 0.24, { ground: s ? BAND : INK, line: OCHRE, edge: CREAM, rep: 0.2 });   // the roundel of each spandrel
  };
  storey(L, ARC.dado, ARC.band[0] - 0.06, block ? '#b9a25c' : CREAM, INK, [TILE.turq, OCHRE, TILE.green]);
  storey(U, ARC.band[1], ARC.frieze[0] - 0.06, block ? '#bca14f' : '#cdbb8c', INK, [TILE.turq, CREAM, TILE.green]);
  // the narrow panels between the bays (half at each edge, so neighbours make one): grey-blue knots, turquoise on the shrine
  for (const x0 of [0, W - pil]) for (const [a, b] of [[ARC.dado + 0.05, ARC.band[0] - 0.12], [ARC.band[1] + 0.1, ARC.frieze[0] - 0.12]]) {
    fill(rect(x0, a - 0.05, x0 + pil, b + 0.05), OCHRE);
    const r = x0 ? rect(x0 + 0.05, a, W, b) : rect(0, a, pil - 0.05, b), n = 3, dy = (b - a) / n;
    for (let i = 0; i < n; i++) arab(P, rect(r.x0, a + i * dy + 0.03, r.x1, a + (i + 1) * dy - 0.03), { ground: block ? STRIP : i === 1 ? GREY : '#3f5d74', line: CREAM, cols: [TILE.turqL, OCHRE, TILE.white], rep: 0.29, cx: x0 ? W : 0, weight: 0.9 });
  }
  // the strip between the storeys and the crowning band: cobalt with white two-line scrolls, no letters
  band(P, rect(0, ARC.band[0], W, ARC.band[1]), { ground: '#2c3658', guard: 0.07, rep: 0.32 });
  band(P, rect(0, ARC.frieze[0], W, ARC.frieze[1]), { ground: BAND, guard: 0.1, rep: 0.42, weight: 1.5 });
  arab(P, rect(0, ARC.frieze[1], W, H - 0.2), { ground: CREAM, line: TILE.cobalt, rep: 0.35, cy: ARC.frieze[1] });
  fill(rect(0, H - 0.2, W, H), '#a08a62');
  return P;
}

// the galleries' lining: ochre ground, dark scrolls, repeating every 2 m (c08)
export function paintNiche(px = 512) {
  const P = tilePainter({ W: px, H: px, w: 2, h: 2, seed: 77 });
  arab(P, P.rect(0, 0, 2, 2), { ground: '#b98d36', line: '#2b2f45', cols: [CREAM, TILE.turq, TILE.cobalt], rep: 0.5, weight: 1.0 });
  return P;
}
// the gallery's back wall (c08, a07): one picture round the lattice window and the small door, 3.8 x 4.2 m
export function paintUpBack(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * 4.2 / 3.8), w: 3.8, h: 4.2, seed: 80 }), { rect } = P, cx = 1.9;
  arab(P, rect(0, 0, 3.8, 4.2), { ground: '#b98d36', line: '#2b2f45', cols: [CREAM, TILE.turq, TILE.cobalt], rep: 0.48 });
  const A = archPts(0.85, 2.95, 0, 2.7, 3.75, 12); arab(P, rect(0.85, 0, 2.95, 3.75), { ground: '#2f3a5c', line: '#d2ab52', cols: [CREAM, TILE.turq, '#b8606a'], rep: 0.4, pts: A }); brickEdge(P, A, 0.11, ['#d9bd84', INK]);
  for (const s of [-1, 1]) { shamsa(P, cx + s * 1.42, 1.9, 0.26, 0.5, { ground: INK, line: '#d2ab52', edge: CREAM, rep: 0.3 }); P.fill(rect(cx + s * 1.42 - 0.02, 0.3, cx + s * 1.42 + 0.02, 1.3), CREAM); }
  band(P, rect(0, 0, 3.8, 0.34), { guard: 0.05, rep: 0.24 });
  return P;
}
// the ground-storey iwans' lining: white plaster under a net of thin black ribs (c12, a02), repeating every 1.9 m
export function paintPlaster(px = 512) {
  const P = tilePainter({ W: px, H: px, w: 1.9, h: 1.9, seed: 78 }), { g, X, Y } = P;
  P.fill(P.rect(0, 0, 1.9, 1.9), '#ddd9cd'); g.strokeStyle = '#3c4246'; g.lineWidth = Math.max(1, X(0.018));
  for (let i = -2; i < 4; i++) for (const s of [-1, 1]) { g.beginPath(); for (let k = 0; k <= 20; k++) { const t = k / 20; g.lineTo(X(0.95 * i + s * 0.95 * t + 0.08 * Math.sin(t * 6.283)), Y(1.9 * t)); } g.stroke(); }
  for (const [x, y] of [[0, 0.95], [1.9, 0.95], [0.95, 0], [0.95, 1.9]]) shamsa(P, x, y, 0.13, 0.2, { ground: '#3e5358', line: '#d8d2c0', edge: '#3c4246', rep: 0.16 });
  return P;
}
// the ground iwan's back wall (c12): white, tall lobed medallions of dark teal between black ribs, the door's frame
export function paintLowBack(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * 4.95 / 3.8), w: 3.8, h: 4.95, seed: 81 }), { g, X, Y, rect } = P, cx = 1.9;
  P.fill(rect(0, 0, 3.8, 4.95), '#ddd9cd'); for (let x = 0; x < 3.8; x += 0.76) P.fill(rect(x + 0.006, 0, x + 0.754, ARC.dado), '#e9e6dd'); P.fill(rect(0, ARC.dado, 3.8, ARC.dado + 0.06), INK);
  g.strokeStyle = '#3c4246'; g.lineWidth = Math.max(1, X(0.018)); for (const s of [-1, 1]) for (const k of [0.75, 1.55]) { g.beginPath(); g.moveTo(X(cx + s * k), Y(1.06)); g.lineTo(X(cx + s * k), Y(3.0)); g.quadraticCurveTo(X(cx + s * k), Y(4.0), X(cx + s * (k - 0.75)), Y(4.7)); g.stroke(); }
  for (const s of [-1, 1]) { shamsa(P, cx + s * 1.15, 2.25, 0.24, 0.55, { ground: '#36555c', line: '#c9b98a', edge: '#3c4246', rep: 0.24, core: '#8f3f38' }); shamsa(P, cx + s * 1.15, 3.35, 0.16, 0.24, { ground: '#36555c', line: '#c9b98a', edge: '#3c4246', rep: 0.2 }); }
  P.outline(archPts(1.18, 2.62, 0, 3.25, 3.95, 10), INK, 0.1); P.outline(archPts(1.13, 2.67, 0, 3.25, 4.0, 10), OCHRE, 0.04);
  return P;
}
// a blind arched panel of the shrine's faces (a11, a07, a02): a girih border, yellow scrolls under a pointed arch with a
// lobed head, two vases and a small red-framed window in the middle
export function paintPanel(px = 512, low = false) {
  const P = tilePainter({ W: px, H: Math.round(px * 1.15), w: 3.8, h: 4.4, seed: 79 }), { rect } = P;
  arab(P, rect(0, 0, 3.8, 4.4), { ground: low ? '#5c6c98' : '#77706a', line: CREAM, cols: [OCHRE, TILE.turqL, CREAM], rep: 0.36 });
  const inner = archPts(0.34, 3.46, 0.3, 2.5, 4.0, 14);
  arab(P, rect(0.34, 0.3, 3.46, 4.0), { ground: low ? '#8c8f8e' : '#c0a03e', line: low ? '#2f3f70' : '#2c3350', cols: [CREAM, TILE.turq, low ? OCHRE : TILE.green], rep: 0.52, pts: inner });
  brickEdge(P, inner, 0.1, ['#d9bd84', INK]);
  for (const s of [-1, 1]) vase(P, 1.9 + s * 0.98, 0.5, 1.5, { col: low ? '#40588c' : '#3c8a90', cols: ['#a9807a', '#c9bf9c', '#6fa6a8'], stem: '#4a5a44' });
  shamsa(P, 1.9, 3.15, 0.34, 0.42, { ground: BAND, line: CREAM, edge: OCHRE, rep: 0.3 });
  const w = archPts(1.62, 2.18, 1.2, 2.05, 2.45, 8); P.outline(archPts(1.5, 2.3, 1.1, 2.1, 2.62, 8), CREAM, 0.06); P.fill(rect(1.5, 1.1, 2.3, 2.6), '#7e3020', w); P.g.strokeStyle = '#c98a4a'; for (let i = 1; i < 4; i++) P.fill(rect(1.62 + i * 0.14 - 0.01, 1.2, 1.62 + i * 0.14 + 0.01, 2.2), '#b9743a'); for (let j = 1; j < 6; j++) P.fill(rect(1.62, 1.2 + j * 0.17 - 0.01, 2.18, 1.2 + j * 0.17 + 0.01), '#b9743a');
  return P;
}

// the enclosure's outer face (b12, c14, c15): tan brick in courses with tall blind arches of turquoise brick laid in a
// stepped key pattern (banna'i), a brick cornice; one bay 5.25 m wide
export function paintOuter(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * SHEET_H / SHEET_W), w: SHEET_W, h: SHEET_H, seed: 83 }), { rect } = P, cx = SHEET_W / 2; P.brick(rect(0, 0, SHEET_W, SHEET_H), '#b98f68');
  const A = archPts(cx - 1.85, cx + 1.85, 1.6, 8.2, 10.2, 14); keyBrick(P, rect(cx - 1.85, 1.6, cx + 1.85, 10.2), A); P.outline(A, '#a67a52', 0.16); P.outline(archPts(cx - 1.95, cx + 1.95, 1.5, 8.2, 10.35, 14), '#d2ab84', 0.06);
  P.fill(rect(0, 0, SHEET_W, 1.3), '#6b2f29'); P.fill(rect(0, 1.3, SHEET_W, 1.4), '#8f8576'); for (const y of [10.9, 11.3, 11.7]) P.fill(rect(0, y, SHEET_W, y + 0.12), '#d0ab86'); return P;
}
// turquoise glazed brick in a stepped fret over plain brick
function keyBrick(P, r, pts) {
  const { g, X, Y } = P, s = 0.13; g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.clip(); g.fillStyle = '#2f7f78';
  const K = ['1111100010', '0000101010', '0110101010', '0100101110', '0111100000', '0000001111', '1110100001', '1010101101', '1010111001', '1000000011'];
  for (let j = 0; r.y0 + j * s < r.y1; j++) for (let i = 0; r.x0 + i * s < r.x1; i++) if (K[(j + 2 * i) % 10][(i + 10) % 10] === '1') g.fillRect(X(r.x0 + i * s), Y(r.y0 + (j + 1) * s), X(s) - X(0) + 0.5, Y(0) - Y(s) - 1); g.restore();
}
// a gate's outer portal (c11, c14): 7 x 11.4 m, two tall columns of cobalt and turquoise panels round the arch, a band on top
export function paintPortal(px = 1024) {
  const w = 7, h = 11.4, P = tilePainter({ W: px, H: Math.round(px * h / w), w, h, seed: 84 }), { rect, fill } = P; fill(rect(0, 0, w, h), '#2a7f88'); fill(rect(0, 0, w, 1.3), '#5e2723');
  for (const x0 of [0.1, w - 1.3]) for (const [a, b] of [[1.45, 4.6], [4.75, 6.4], [6.55, 9.5]]) { fill(rect(x0, a, x0 + 1.2, b), OCHRE); arab(P, rect(x0 + 0.05, a + 0.05, x0 + 1.15, b - 0.05), { ground: '#2b4a9a', line: '#d9d4c4', cols: [TILE.pink, OCHRE, TILE.turqL], rep: 0.55 }); const A = archPts(x0 + 0.15, x0 + 1.05, a + 0.12, b - 0.75, b - 0.15, 8); P.outline(A, '#3f9fae', 0.05); if (b - a > 2) vase(P, x0 + 0.6, a + 0.3, (b - a) * 0.62, { col: '#3f9fae' }); shamsa(P, x0 + 0.6, b - 0.75, 0.24, 0.34, { ground: OCHRE, line: BAND, edge: CREAM, rep: 0.3 }); }
  arab(P, rect(1.4, 6.2, w - 1.4, 9.5), { ground: '#3a5a86', line: OCHRE, cols: [CREAM, TILE.turq, OCHRE], rep: 0.7 }); band(P, rect(0.1, 9.65, w - 0.1, 11.1), { ground: '#2b3f98', guard: 0.12, rep: 0.6, weight: 1.6 }); fill(rect(0, 11.15, w, h), '#3f9fae'); return P;
}
// the passage walls (c10): cobalt panels with a vase and a yellow medallion between turquoise frames, over red marble; 2.4 x 4 m
export function paintPassage(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * 4 / 2.4), w: 2.4, h: 4, seed: 85 }), { rect, fill } = P; fill(rect(0, 0, 2.4, 4), '#3f9fae'); fill(rect(0, 0, 2.4, 1.15), '#5e2723'); for (let x = 0; x < 2.4; x += 0.8) fill(rect(x, 0, x + 0.01, 1.15), '#8a5048'); fill(rect(0, 1.15, 2.4, 1.27), CREAM);
  const A = archPts(0.14, 2.26, 1.36, 3.1, 3.85, 12); arab(P, rect(0, 1.3, 2.4, 4), { ground: CREAM, line: '#2b4a9a', rep: 0.3 }); arab(P, rect(0.14, 1.36, 2.26, 3.85), { ground: '#2b3f9e', line: '#d9d4e4', cols: [CREAM, TILE.pink, TILE.turqL], rep: 0.5, pts: A }); P.outline(A, '#3f9fae', 0.07); P.outline(A, OCHRE, 0.025);
  vase(P, 1.2, 1.5, 1.2, { col: '#3f9fae' }); shamsa(P, 1.2, 3.05, 0.2, 0.3, { ground: '#d8a93a', line: BAND, edge: CREAM, rep: 0.24 }); return P;
}

export function build(ctx) { return shared(ctx).M.bay; }

// the sheets, painted once per context, on first use
const CACHE = new WeakMap();
export function sharedFor(ctx) {
  let c = CACHE.get(ctx); if (c) return c;
  const phone = Math.min(innerWidth, innerHeight) < 600, memo = (f) => { let v; return () => (v ||= f()); };
  c = { bay: memo(() => paintBay(phone ? 768 : 1536)), block: memo(() => paintBay(phone ? 768 : 1536, true)), niche: memo(() => paintNiche(phone ? 256 : 512)), plaster: memo(() => paintPlaster(phone ? 256 : 512)), panel: memo(() => paintPanel(phone ? 512 : 1024)), panelLow: memo(() => paintPanel(phone ? 512 : 1024, true)), upBack: memo(() => paintUpBack(phone ? 512 : 1024)), outer: memo(() => paintOuter(phone ? 256 : 512)), portal: memo(() => paintPortal(phone ? 512 : 1024)), passage: memo(() => paintPassage(phone ? 256 : 512)), lowBack: memo(() => paintLowBack(phone ? 512 : 1024)) };
  CACHE.set(ctx, c);
  return c;
}
