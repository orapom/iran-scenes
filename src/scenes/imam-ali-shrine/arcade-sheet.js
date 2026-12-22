// The painted tile of the courtyard: sheets shared by every bay. Read from the close photos (e05, e06, e13, c08 and
// full-size crops of a02, a07, n13 in SOURCES.md): haft-rang tile on a tan and ochre ground: white-ground arabesque in
// the spandrels with a yellow border round each arch, narrow panels of grey-blue knot-work between the bays (tall
// turquoise ones on the shrine's own faces, a07), a cobalt strip between the storeys and a broad cobalt band along the
// top (suras, HAYD p.3: the text is not confirmed, so the band carries scrolls and no letters), a marble dado.
// Inside the ground-storey iwans: white plaster with painted medallions (n13); in the galleries: ochre arabesque.
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa, vase, brickEdge, spandrels } from '../../lib/shrine/ornament.js';
import { archPts } from '../../lib/shrine/arch.js';
import { ARC } from './plan.js';
import { shared } from './context.js';

export const SHEET_W = 5.25, SHEET_H = ARC.top;

export const meta = {
  id: 'imam-ali-shrine/arcade-tile', name: { fa: 'کاشی صحن', en: 'Courtyard arcade tile' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos e05, e06, c08, c12, a02, a07, a11, n13 (SOURCES.md)'],
};

const TAN = '#ab946a', OCHRE = '#b5a074', CREAM = '#ddd3b8', GREY = '#7d8a8c', INK = '#26304e', STRIP = '#33828c', BAND = '#2c3568';

// a02, the north side: the spandrels change from bay to bay, white with slate leaves, cobalt with orange scrolls, ochre with dark
// ones; [ground, stem, leaves and flowers], below and above. (Over the cobalt bay a02 has a banner: ochre there is a guess.)
const T_WHITE = ['#dcd4bd', '#4a5468', ['#46546c', OCHRE, '#5c7468']], T_COBALT = ['#4a506c', '#b98a58', ['#c08a54', '#a8694a', '#c9b994']], T_OCHRE = ['#ad9660', '#2f3448', [CREAM, '#4a6f74', '#3c4a70']];
export const BAY_TINTS = [[T_WHITE, T_WHITE], [T_COBALT, T_OCHRE], [T_OCHRE, T_OCHRE]];
// the three bays side by side on one sheet, so that the whole courtyard stays one mesh; bay k is its k-th third (arcade.js o.tint)
export function paintBays(px = 1024) {
  const n = BAY_TINTS.length, H = Math.round(px * SHEET_H / SHEET_W), P = tilePainter({ W: px * n, H, w: SHEET_W * n, h: SHEET_H, seed: 41 });
  for (let k = 0; k < n; k++) { const B = paintBay(px, false, false, k); P.g.drawImage(B.cv, k * px, 0); P.gh.drawImage(B.gh.canvas, k * px, 0); }
  return P;
}

// the painted front of a bay: x from 0 to SHEET_W (bay centre at SHEET_W / 2), y from 0 to SHEET_H. Read off a02, a11, a07:
// scrolls repeat every 0.4-0.5 m; each arch has an edge of glazed brick in two colours; `block`: the shrine's own faces
// `tint`: 0, 1, 2, the colours of a courtyard bay's spandrels (BAY_TINTS)
// the shrine's own bays (a11): strong yellow with blue scrolls, slate blue on cream, turquoise-grey with small white-framed panels;
// [ground, stem, leaves and flowers] below and above, the border's ground
const FACE_TINTS = [[['#c8a03a', '#26356a', [TILE.white, '#2f7f8a', '#3f5fa0']], ['#d0a93f', '#26356a', [TILE.white, '#2f7f8a', '#a8564a']]], [['#8d97a2', INK, ['#3a5a8c', OCHRE, TILE.white]], ['#a49c86', INK, ['#3f7f86', CREAM, '#5d8a6a']]], [['#6f8f92', '#1f2c50', [CREAM, '#d0a93f', '#3a5a8c']], ['#b89a52', INK, [CREAM, '#3f7f86', '#3f5fa0']]]];
export function paintFaces(px = 900) {
  const n = FACE_TINTS.length, H = Math.round(px * SHEET_H / SHEET_W), P = tilePainter({ W: px * n, H, w: SHEET_W * n, h: SHEET_H, seed: 57 });
  for (let k = 0; k < n; k++) { const B = paintBay(px, true, false, k); P.g.drawImage(B.cv, k * px, 0); P.gh.drawImage(B.gh.canvas, k * px, 0); }
  return P;
}
// the shrine's cut-off corners (a07, a11, n13): 1.2 m wide, a stack of narrow panels in turquoise frames, white, cobalt and yellow by
// turns, some with a pot of flowers, under the same crowning band
export function paintCorner(px = 256) {
  const w = 1.2, P = tilePainter({ W: px, H: Math.round(px * SHEET_H / w), w, h: SHEET_H, seed: 86 }), { rect, fill } = P; fill(rect(0, 0, w, SHEET_H), '#2f7f8a'); dado(P, 0, w, 1);
  const K = [['#d9d2bc', '#34508a', [OCHRE, '#4d8f98', '#a8686a']], ['#2b3a78', CREAM, [OCHRE, '#7fb0b4', CREAM]], ['#c8a03a', '#26356a', [CREAM, '#2f7f8a', '#a8564a']]], ys = [1.08, 2.5, 3.9, 5.25, 6.05, 7.4, 8.9, 10.75];
  ys.slice(0, -1).forEach((a, i) => { if (i === 3) return; const b = ys[i + 1] - 0.08, k = K[i % 3], A = archPts(0.2, w - 0.2, a + 0.1, b - 0.42, b - 0.1, 8); fill(rect(0.06, a, w - 0.06, b), CREAM); arab(P, rect(0.09, a + 0.03, w - 0.09, b - 0.03), { ground: '#5c6c98', line: CREAM, cols: [OCHRE, '#7fb0b4', CREAM], rep: 0.16, grid: false }); arab(P, rect(0.2, a + 0.1, w - 0.2, b - 0.1), { ground: k[0], line: k[1], cols: k[2], rep: 0.22, weight: 0.85, pts: A, grid: false }); P.outline(A, INK, 0.02); if (i % 2 === 0) panelPot(P, w / 2, a + 0.2, 0.72); else shamsa(P, w / 2, (a + b) / 2, 0.17, 0.3, { ground: BAND, line: OCHRE, edge: CREAM, rep: 0.16 }); });
  band(P, rect(0, ARC.band[0], w, ARC.band[1]), { ground: '#2c3658', guard: 0.06, rep: 0.22 }); band(P, rect(0, ARC.frieze[0], w, ARC.frieze[1]), { ground: BAND, guard: 0.09, rep: 0.3, weight: 1.35 }); arab(P, rect(0, ARC.frieze[1], w, SHEET_H - 0.2), { ground: CREAM, line: TILE.cobalt, rep: 0.35 }); fill(rect(0, SHEET_H - 0.2, w, SHEET_H), '#a08a62'); age(P, [ARC.band[0], ARC.frieze[0]]); return P;
}

export function paintBay(px = 1024, block = false, grey = false, tint = 0) {
  const W = SHEET_W, H = SHEET_H, cx = W / 2, L = ARC.low, U = ARC.up, pil = 0.34;
  const P = tilePainter({ W: px, H: Math.round(px * H / W), w: W, h: H, seed: block ? 57 : 41 }), { rect, fill } = P;
  fill(rect(0, 0, W, H), TAN);
  // the marble dado, slab by slab
  dado(P, 0, W, 5);
  const storey = (o, y0, y1, ground, line, cols) => {
    const fw = W / 2 - pil - 0.03, a = (g) => archPts(cx - o.w / 2 - g, cx + o.w / 2 + g, y0, o.spring, o.apex + g * 1.1, 16);
    arab(P, rect(cx - fw, y0, cx + fw, y1), { ground, line, line2: undefined, cols: [line, cols[1], cols[2]], rep: 0.26, weight: 0.45 });
    spandrels(P, cx, fw - 0.1, y1 - 0.1, { line, cols, edge: 'rgba(40,36,40,0.35)', heart: cols[1] });   // the great scrolls of c08, wound to fit the corners
    for (const r of [rect(cx - fw, y0, cx - fw + 0.12, y1), rect(cx + fw - 0.12, y0, cx + fw, y1), rect(cx - fw, y1 - 0.12, cx + fw, y1)]) band(P, r, { ground: INK, line: OCHRE, line2: '#6d7ea6', guard: 0.03, rep: 0.12, gcol: CREAM, grid: false });
    P.outline(a(0.22), OCHRE, 0.05); brickEdge(P, a(0.12), block ? 0.13 : 0.1, block ? ['#c9803a', '#35548c'] : ['#d8c6a0', '#8d7452']); P.outline(a(0.04), CREAM, 0.03);
    if (block) for (const s of [-1, 1]) shamsa(P, cx + s * (fw - 0.52), y1 - 0.5, 0.2, 0.24, { ground: s ? BAND : INK, line: OCHRE, edge: CREAM, rep: 0.2 });   // the roundel of each spandrel
  };
  storey(L, ARC.dado, ARC.band[0] - 0.06, ...(block ? grey ? ['#7f8c9c', INK, [TILE.turq, OCHRE, TILE.green]] : FACE_TINTS[tint][0] : BAY_TINTS[tint][0]));
  storey(U, ARC.band[1], ARC.frieze[0] - 0.06, ...(block ? grey ? ['#76859a', INK, [TILE.turq, CREAM, TILE.green]] : FACE_TINTS[tint][1] : BAY_TINTS[tint][1]));
  // the narrow panels between the bays (half at each edge, so neighbours make one): grey-blue knots on cream (a02, c12), turquoise on the shrine
  for (const x0 of [0, W - pil]) for (const [a, b] of [[ARC.dado + 0.05, ARC.band[0] - 0.12], [ARC.band[1] + 0.1, ARC.frieze[0] - 0.12]]) {
    fill(rect(x0, a - 0.05, x0 + pil, b + 0.05), OCHRE);
    const r = x0 ? rect(x0 + 0.05, a, W, b) : rect(0, a, pil - 0.05, b), n = 3, dy = (b - a) / n;
    for (let i = 0; i < n; i++) arab(P, rect(r.x0, a + i * dy + 0.03, r.x1, a + (i + 1) * dy - 0.03), { ground: block ? (tint === 1 ? '#b9ad86' : STRIP) : i === 1 ? '#c2b894' : '#b9b194', line: block ? (tint === 1 ? '#34508a' : CREAM) : '#56647e', cols: block ? [TILE.turqL, OCHRE, TILE.white] : ['#6f8578', OCHRE, '#5f6f8c'], rep: 0.2, cx: x0 ? W : 0, weight: 0.95 });
  }
  // the strip between the storeys and the crowning band: cobalt with white two-line scrolls, no letters
  // (a02: the strip between the storeys is slate and ochre, much duller than the crowning band)
  band(P, rect(0, ARC.band[0], W, ARC.band[1]), block ? { ground: '#2c3658', guard: 0.06, rep: 0.22 } : { ground: '#4d5661', line: '#b8ab88', line2: '#75827f', cols: ['#a08a58', '#66787a', '#b9ad8c'], gcol: '#a8935c', gdot: '#5a5644', guard: 0.09, rep: 0.3, weight: 1 });
  band(P, rect(0, ARC.frieze[0], W, ARC.frieze[1]), { ground: BAND, guard: 0.09, rep: 0.3, weight: 1.35 });
  arab(P, rect(0, ARC.frieze[1], W, H - 0.2), { ground: CREAM, line: TILE.cobalt, rep: 0.35, cy: ARC.frieze[1] });
  fill(rect(0, H - 0.2, W, H), '#a08a62');
  age(P, [ARC.band[0], ARC.frieze[0]]);
  return P;
}

// dust and shade: a grey film that differs from place to place, streaks under each ledge, shade just below it and grime at the foot
function age(P, ledges) {
  const { g, X, Y } = P, W = P.cv.width, H = P.cv.height, R = P.R; g.save(); g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = W * (0.08 + R() * 0.2), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(190,176,150,${0.18 + R() * 0.2})`); q.addColorStop(1, 'rgba(190,176,150,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (const m of ledges) { const y = Y(m), h = Y(0) - Y(0.55), q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(120,108,92,0.55)'); q.addColorStop(1, 'rgba(120,108,92,0)'); g.fillStyle = q; g.fillRect(0, y, W, h); for (let i = 0; i < 30; i++) { const x = R() * W, l = h * (0.6 + R() * 2.4), s = g.createLinearGradient(0, y, 0, y + l); s.addColorStop(0, `rgba(128,114,94,${0.12 + R() * 0.22})`); s.addColorStop(1, 'rgba(128,114,94,0)'); g.fillStyle = s; g.fillRect(x, y, 2 + R() * 9, l); } }
  { const y = Y(0.5), q = g.createLinearGradient(0, y, 0, Y(0)); q.addColorStop(0, 'rgba(140,128,110,0)'); q.addColorStop(1, 'rgba(170,160,144,0.45)'); g.fillStyle = q; g.fillRect(0, y, W, Y(0) - y); } g.restore(); void X;
}
// the galleries' lining: ochre ground, dark scrolls, repeating every 2 m (c08)
export function paintNiche(px = 512) {
  const P = tilePainter({ W: px, H: px, w: 2, h: 2, seed: 77 });
  arab(P, P.rect(0, 0, 2, 2), { ground: '#b18c42', line: '#2b2f45', cols: [CREAM, '#4d8f98', '#34508a'], rep: 0.44, weight: 0.85 });
  return P;
}
// the gallery's back wall (c08, a07): one picture round the lattice window and the small door, 3.8 x 4.2 m
export function paintUpBack(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * 4.2 / 3.8), w: 3.8, h: 4.2, seed: 80 }), { rect } = P, cx = 1.9;
  arab(P, rect(0, 0, 3.8, 4.2), { ground: '#b18c42', line: '#2b2f45', cols: [CREAM, '#4d8f98', '#34508a'], rep: 0.44, weight: 0.85 });
  const A = archPts(0.85, 2.95, 0, 2.7, 3.75, 12); arab(P, rect(0.85, 0, 2.95, 3.75), { ground: '#2f3a5c', line: '#d2ab52', cols: [CREAM, '#4d8f98', '#a8686a'], rep: 0.24, pts: A }); brickEdge(P, A, 0.11, ['#d9bd84', INK]);
  for (const s of [-1, 1]) { shamsa(P, cx + s * 1.42, 1.9, 0.26, 0.5, { ground: INK, line: '#d2ab52', edge: CREAM, rep: 0.3 }); P.fill(rect(cx + s * 1.42 - 0.02, 0.3, cx + s * 1.42 + 0.02, 1.3), CREAM); }
  band(P, rect(0, 0, 3.8, 0.34), { guard: 0.05, rep: 0.24 });
  return P;
}
// white glazed brick in thin courses (c12, a02): a joint every 6.5 cm, each course a little different
function courses(P, r, pts) {
  const { g, X, Y } = P; g.save(); g.beginPath(); if (pts) pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); else g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip();
  for (let y = r.y0, j = 0; y < r.y1; y += 0.065, j++) { const v = 214 + Math.round(P.R() * 18); g.fillStyle = `rgb(${v},${v - 5},${v - 18})`; g.fillRect(X(r.x0), Y(y + 0.065), X(r.x1) - X(r.x0), Y(0) - Y(0.065) + 1); g.fillStyle = '#a39c8c'; g.fillRect(X(r.x0), Y(y + 0.012), X(r.x1) - X(r.x0), Math.max(1, Y(0) - Y(0.012))); g.fillStyle = 'rgba(150,142,126,0.7)'; for (let x = r.x0 + (j % 2) * 0.13; x < r.x1; x += 0.26) g.fillRect(X(x), Y(y + 0.065), Math.max(1, X(0.008) - X(0)), Y(0) - Y(0.065)); }
  g.restore();
}
// the drop medallion of c12: a tall pointed one between two small cartouches, joined by a stem
function drop(P, x, y, k = 1) {
  const o = { ground: '#3d534f', line: '#b9a878', cols: ['#b9a878', '#6f8f8c', '#d8d2c0'], edge: '#2c3a3c' };
  P.fill(P.rect(x - 0.012 * k, y - 0.8 * k, x + 0.012 * k, y + 0.8 * k), '#3d534f'); shamsa(P, x, y, 0.23 * k, 0.38 * k, { ...o, rep: 0.2 * k, core: '#8d7d4e' });
  for (const s of [-1, 1]) shamsa(P, x, y + s * 0.78 * k, 0.17 * k, 0.1 * k, { ...o, rep: 0.14 * k, n: 6 });
}
// a soft shade over part of a sheet, from one point of it to another ([x, y] in parts of the rectangle, how dark)
function shade(P, r, [[ax, ay, a], [bx, by, b]]) {
  const { g, X, Y } = P, x = (t) => X(r.x0 + (r.x1 - r.x0) * t), y = (t) => Y(r.y0 + (r.y1 - r.y0) * t), q = g.createLinearGradient(x(ax), y(ay), x(bx), y(by)); q.addColorStop(0, `rgba(58,50,44,${a})`); q.addColorStop(1, `rgba(58,50,44,${b})`); g.fillStyle = q; g.fillRect(x(0), y(1), x(1) - x(0), y(0) - y(1));
}
// the net of a vault (c12): dark ribs in lozenges, in each a smaller white lozenge in a dark line and a little medallion
function ribNet(P, r, sx, sy, pts) {
  const { g, X, Y } = P, dia = (cx, cy, k) => [[cx - sx / 2 * k, cy], [cx, cy + sy / 2 * k], [cx + sx / 2 * k, cy], [cx, cy - sy / 2 * k]];
  g.save(); g.beginPath(); if (pts) pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); else g.rect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1)); g.clip(); courses(P, r);
  const x0 = (r.x0 + r.x1) / 2, n = Math.ceil((r.x1 - r.x0) / sx) + 1, m = Math.ceil((r.y1 - r.y0) / sy) + 1;
  for (let i = -n; i <= n; i++) for (let j = -1; j <= m; j++) for (const h of [0, 0.5]) { const cx = x0 + (i + h) * sx, cy = r.y0 + (j + h) * sy; if (cx < r.x0 - sx || cx > r.x1 + sx) continue; P.outline(dia(cx, cy, 1), '#33403f', 0.055); P.outline(dia(cx, cy, 0.72), '#6d716a', 0.022); P.outline(dia(cx, cy, 0.52), '#a39c8c', 0.016); shamsa(P, cx, cy, sx * 0.12, sy * 0.12, { ground: '#3d534f', line: '#b9a878', cols: ['#b9a878', '#6f8f8c', CREAM], edge: '#33403f', rep: 0.14, n: 6 }); }
  g.restore();
}
// the marble at an iwan's foot: white slabs, a thin grey vein or two, a moulded upper edge
function dado(P, x0, x1, n) {
  const { g, X, Y } = P; for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n, v = 222 + Math.round(P.R() * 14); P.fill(P.rect(a, 0, b, ARC.dado), '#a9a59b'); P.fill(P.rect(a + 0.006, 0, b - 0.006, ARC.dado), `rgb(${v},${v - 3},${v - 9})`);
    g.save(); g.beginPath(); g.rect(X(a), Y(ARC.dado), X(b) - X(a), Y(0) - Y(ARC.dado)); g.clip(); for (let k = 0; k < 3; k++) { let x = a + P.R() * (b - a), y = 0; const d = P.R() - 0.5; g.strokeStyle = `rgba(120,118,116,${0.06 + P.R() * 0.12})`; g.lineWidth = Math.max(1, X(0.006 + P.R() * 0.012) - X(0)); g.beginPath(); g.moveTo(X(x), Y(y)); while (y < ARC.dado) { y += 0.07; x += d * 0.09 + (P.R() - 0.5) * 0.06; g.lineTo(X(x), Y(y)); } g.stroke(); } g.restore(); }
  P.fill(P.rect(x0, ARC.dado - 0.05, x1, ARC.dado - 0.035), '#a9a59b');
}
// the ground-storey iwans' lining (c12, a02), one sheet of LOW_W x LOW_H metres: at its left a side wall (2.3 m deep, 3.3 m
// high: marble, yellow courses, white glazed brick in a dark pointed frame with the drop medallion), then the vault laid flat
export const LOW_W = 7.6, LOW_H = 3.36, LOW_V = 2.44, LOW_ARC = 5.1;
export function paintPlaster(px = 2048) {
  const P = tilePainter({ W: px, H: Math.round(px * LOW_H / LOW_W), w: LOW_W, h: LOW_H, seed: 78 }), { rect } = P;
  courses(P, rect(0, 0, 2.4, LOW_H)); dado(P, 0, 2.36, 3); P.fill(rect(0, ARC.dado, 2.36, ARC.dado + 0.14), '#c2ab78');
  { const a = archPts(0.16, 2.14, ARC.dado + 0.14, 2.45, 3.22, 12); P.outline(a, '#33403f', 0.06); drop(P, 1.15, 2.12, 1.05); }
  ribNet(P, rect(LOW_V, 0, LOW_W, LOW_H), LOW_ARC / 6, LOW_H / 2);
  shade(P, rect(0, 0, 2.42, LOW_H), [[0.35, 0, 0], [1, 0, 0.42]]); shade(P, rect(LOW_V, 0, LOW_W, LOW_H), [[0, 0.1, 0], [0, 1, 0.45]]); return P;   // the daylight fades toward the back
}
// the ground iwan's back wall (c12): white courses, the vault's net above, three dark pointed frames, the drop medallions
export function paintLowBack(px = 1024) {
  const P = tilePainter({ W: px, H: Math.round(px * 4.95 / 3.8), w: 3.8, h: 4.95, seed: 81 }), { rect } = P, cx = 1.9, D = ARC.dado;
  ribNet(P, rect(0, 2.6, 3.8, 4.95), 0.76, 0.94);
  for (const s of [-1, 1]) { const a = archPts(cx + s * 1.45 - 0.5, cx + s * 1.45 + 0.5, D, 2.75, 3.6, 10); courses(P, rect(cx + s * 1.45 - 0.5, D, cx + s * 1.45 + 0.5, 3.65), a); P.outline(a, '#33403f', 0.07); drop(P, cx + s * 1.4, 2.2, 0.88); }
  { const a = archPts(cx - 0.95, cx + 0.95, D, 3.25, 4.42, 12); courses(P, rect(cx - 0.95, D, cx + 0.95, 4.45), a); P.outline(a, '#33403f', 0.07); }
  P.fill(rect(0, D, 3.8, D + 0.14), '#c2ab78'); dado(P, 0, 3.8, 6);
  P.outline(archPts(1.2, 2.6, 2.36, 3.25, 3.9, 10), '#2f6f74', 0.07);
  shade(P, rect(0, 0, 3.8, 4.95), [[0, 0.35, 0], [0, 1, 0.4]]); for (const e of [[[0.24, 0, 0], [0, 0, 0.36]], [[0.76, 0, 0], [1, 0, 0.36]]]) shade(P, rect(0, 0, 3.8, 4.95), e);
  return P;
}
// a blind arched panel of the shrine's faces (a11, a07, a02): a girih border, yellow scrolls under a pointed arch with a
// white drop under its point, two pots of flowers and a small timber window in the middle
export function paintPanel(px = 512, low = false, pale = false) {
  const P = tilePainter({ W: px, H: Math.round(px * 1.15), w: 3.8, h: 4.4, seed: 79 }), { rect } = P;
  arab(P, rect(0, 0, 3.8, 4.4), { ground: pale ? '#3c4f86' : low ? '#5c6c98' : '#77706a', line: CREAM, cols: [OCHRE, '#7fb0b4', CREAM], rep: 0.24 });
  const inner = archPts(0.34, 3.46, 0.3, 2.5, 4.0, 14);
  arab(P, rect(0.34, 0.3, 3.46, 4.0), { ground: pale ? '#8fa0a0' : low ? '#a3a190' : '#cba43a', line: low ? '#2f3f70' : '#26356a', cols: [CREAM, pale ? OCHRE : '#4d8f98', low ? OCHRE : '#5d8a6a'], rep: pale ? 0.36 : 0.28, pts: inner });
  brickEdge(P, inner, 0.1, ['#d9bd84', INK]);
  // a11: a narrow border of turquoise inside the arch; under its point a tall white drop with a turquoise heart; below it a small
  // window of brown timber lattice in a red-brown pointed frame, between two slender pots of flowers
  P.outline(archPts(0.52, 3.28, 0.42, 2.42, 3.8, 14), low ? '#8fa6b8' : '#4d8f98', 0.05);
  const drop = (cy, k) => [[0, 0.62], [0.14, 0.4], [0.3, 0.16], [0.32, -0.08], [0.2, -0.34], [0, -0.5]].flatMap(([x, y]) => [[x * k, y * k]]).reduce((L, p, i, A) => (L.push([1.9 + p[0], cy + p[1]]), i === A.length - 1 ? [...L, ...A.slice(1, -1).reverse().map(([x, y]) => [1.9 - x, cy + y])] : L), []);
  arab(P, rect(1, 2.2, 2.8, 4), { ground: CREAM, line: '#7d8f9c', cols: [OCHRE, '#4d8f98', '#a8686a'], rep: 0.16, pts: drop(2.92, 1), grid: false }); P.outline(drop(2.92, 1), INK, 0.03); arab(P, rect(1, 2.2, 2.8, 4), { ground: '#2f7f8a', line: CREAM, rep: 0.14, pts: drop(2.92, 0.5), grid: false });
  // a11's slate bays: small white-framed panels set in the field beside the window
  if (pale) for (const s of [-1, 1]) for (const [y, h] of [[0.55, 0.62], [1.32, 0.62]]) { const x = 1.9 + s * 1.0, r = rect(x - 0.3, y, x + 0.3, y + h); P.fill(r, '#efeadb'); arab(P, rect(x - 0.25, y + 0.05, x + 0.25, y + h - 0.05), { ground: '#2b3a78', line: '#d9c58a', cols: [CREAM, OCHRE, '#7fb0b4'], rep: 0.17, grid: false }); }
  for (const s of [-1, 1]) { if (!pale) panelPot(P, 1.9 + s * 0.98, 0.62, 1.3); shamsa(P, 1.9 + s * 0.92, 2.42, 0.15, 0.24, { ground: BAND, line: OCHRE, edge: CREAM, rep: 0.2 }); }
  const w = archPts(1.62, 2.18, 0.95, 1.75, 2.12, 8); P.outline(w, '#8f4a34', 0.16); P.outline(archPts(1.52, 2.28, 0.85, 1.8, 2.25, 8), CREAM, 0.03); P.fill(rect(1.4, 0.7, 2.4, 2.6), '#33241a', w);
  { const { g, X, Y } = P; g.save(); g.beginPath(); w.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.clip(); g.strokeStyle = '#a8693c'; g.lineWidth = Math.max(1, X(0.02)); for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(X(1.62 + i * 0.0933), Y(0.9)); g.lineTo(X(1.62 + i * 0.0933), Y(2.2)); g.stroke(); } for (let j = 0; j <= 12; j++) { g.beginPath(); g.moveTo(X(1.6), Y(0.95 + j * 0.1)); g.lineTo(X(2.2), Y(0.95 + j * 0.1)); g.stroke(); } g.restore(); }
  age(P, [4.4]);
  return P;
}

// the enclosure's outer face (b12, c14, c15): buff brick in courses with tall blind arches, each filled with a net of
// lozenges in paler brick edged by glazed turquoise ones (banna'i), a brick cornice; one bay 5.25 m wide
export function paintOuter(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * SHEET_H / SHEET_W), w: SHEET_W, h: SHEET_H, seed: 83 }), { rect } = P, cx = SHEET_W / 2; P.brick(rect(0, 0, SHEET_W, SHEET_H), '#b98f68');
  const A = archPts(cx - 1.6, cx + 1.6, 1.6, 8.2, 10.2, 14); netBrick(P, rect(cx - 1.6, 1.6, cx + 1.6, 10.2), A); P.outline(A, '#a67a52', 0.16); P.outline(archPts(cx - 1.72, cx + 1.72, 1.5, 8.2, 10.35, 14), '#d2ab84', 0.06);
  P.fill(rect(0, 0, SHEET_W, 1.3), '#6b2f29'); P.fill(rect(0, 1.3, SHEET_W, 1.4), '#8f8576'); for (const y of [10.9, 11.3, 11.7]) P.fill(rect(0, y, SHEET_W, y + 0.12), '#d0ab86'); return P;
}
// glazed turquoise bricks stepping in both diagonals over the plain ones: a net of lozenges with a small stepped cross in each (b12)
function netBrick(P, r, pts) {
  const { g, X, Y } = P, sx = 0.11, sy = 0.075, N = 12; g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.clip(); g.fillStyle = 'rgba(214,186,146,0.55)'; g.fillRect(X(r.x0), Y(r.y1), X(r.x1) - X(r.x0), Y(r.y0) - Y(r.y1));
  for (let j = 0; r.y0 + j * sy < r.y1; j++) for (let i = 0; r.x0 + i * sx < r.x1; i++) { const a = (i + j) % N, b = ((i - j) % N + N) % N, da = Math.min(a, N - a), db = Math.min(b, N - b), on = a === 0 || b === 0, mid = da + db > N - 3; if (!on && !mid) continue; g.fillStyle = on ? (i % 3 ? '#4f8a86' : '#5f9a92') : '#8a5f42'; g.fillRect(X(r.x0 + i * sx) + 0.5, Y(r.y0 + (j + 1) * sy), Math.max(1, X(sx) - X(0) - 1), Math.max(1, Y(0) - Y(sy) - 1)); } g.restore();
}
// a gate's outer portal (c11, c14): 7 x 11.4 m, two tall columns of cobalt panels in turquoise and ochre frames round the arch, a band on top
export function paintPortal(px = 1024) {
  const w = 7, h = 11.4, P = tilePainter({ W: px, H: Math.round(px * h / w), w, h, seed: 84 }), { rect, fill } = P; fill(rect(0, 0, w, h), '#357f88'); fill(rect(0, 0, w, 1.3), '#5e2723'); arab(P, rect(0, 1.3, w, h), { ground: '#5a8f96', line: CREAM, cols: [OCHRE, '#34508a', CREAM], rep: 0.24 });
  for (const x0 of [0.1, w - 1.3]) for (const [a, b] of [[1.45, 4.6], [4.75, 6.4], [6.55, 9.5]]) { fill(rect(x0, a, x0 + 1.2, b), OCHRE); arab(P, rect(x0 + 0.05, a + 0.05, x0 + 1.15, b - 0.05), { ground: '#2b438f', line: '#c9c6bc', cols: ['#c08a80', OCHRE, '#7fb0b4'], rep: 0.27, weight: 0.85 }); const A = archPts(x0 + 0.15, x0 + 1.05, a + 0.12, b - 0.75, b - 0.15, 8); P.outline(A, '#4d9aa4', 0.045); if (b - a > 2) panelPot(P, x0 + 0.6, a + 0.3, 1.05); shamsa(P, x0 + 0.6, b - 0.85, 0.22, 0.32, { ground: OCHRE, line: BAND, edge: CREAM, rep: 0.2 }); }
  arab(P, rect(1.4, 6.2, w - 1.4, 9.5), { ground: '#3f5a86', line: OCHRE, cols: [CREAM, '#7fb0b4', OCHRE], rep: 0.36 }); band(P, rect(0.1, 9.65, w - 0.1, 11.1), { ground: '#2b3a88', guard: 0.1, rep: 0.4, weight: 1.4 }); fill(rect(0, 11.15, w, h), '#4d9aa4'); age(P, [9.6]); return P;
}
// the pot of c10: a slender urn in turquoise, a round bush of small rose and white flowers, a yellow lozenge standing over it
function panelPot(P, x, y, s) {
  const { g, X, Y } = P, u = (m) => X(m) - X(0), R = P.R; g.save(); for (let i = 0; i < 300; i++) { const a = R() * 6.283, r = Math.sqrt(R()), px = x + Math.cos(a) * r * s * 0.26, py = y + s * 0.6 + Math.sin(a) * r * s * 0.17; g.fillStyle = ['#c08a8a', '#d9cfc0', '#5c9a86', '#b8696a', '#7fb0b4'][i % 5]; g.beginPath(); g.arc(X(px), Y(py), u(s * (0.008 + 0.006 * (i % 3))), 0, 7); g.fill(); }
  g.fillStyle = '#4d9aa4'; g.strokeStyle = CREAM; g.lineWidth = Math.max(1, u(0.01)); g.beginPath(); const V = [[0.1, 0], [0.03, 0.06], [0.03, 0.1], [0.11, 0.2], [0.12, 0.27], [0.05, 0.36], [0.05, 0.4], [0.11, 0.46]]; for (const [a, b] of V) g.lineTo(X(x + a * s), Y(y + b * s)); for (const [a, b] of [...V].reverse()) g.lineTo(X(x - a * s), Y(y + b * s)); g.closePath(); g.fill(); g.stroke(); g.fillStyle = OCHRE; g.beginPath(); g.ellipse(X(x), Y(y + s * 0.23), u(s * 0.05), u(s * 0.05), 0, 0, 7); g.fill(); g.restore();
}
// the passage walls (c10): cobalt panels, 2.4 x 4 m, with a pot of small flowers and a yellow lozenge between turquoise frames, over
// dark red marble; above them on the sheet (4 to 5.2 m) the vault's net of gold and brown lozenges (c10, c11), foreshortened five times
export function paintPassage(px = 1024) {
  const P = tilePainter({ W: px, H: Math.round(px * 5.2 / 2.4), w: 2.4, h: 5.2, seed: 85 }), { rect, fill, g, X, Y } = P; fill(rect(0, 0, 2.4, 4), '#4d9aa4'); fill(rect(0, 0, 2.4, 1.15), '#5a2824'); for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${P.R() < 0.5 ? '40,14,12' : '150,96,86'},0.16)`; g.beginPath(); g.ellipse(X(P.R() * 2.4), Y(P.R() * 1.15), 2 + P.R() * 16, 1 + P.R() * 6, P.R() * 3, 0, 7); g.fill(); } for (let x = 0; x < 2.4; x += 0.8) fill(rect(x, 0, x + 0.006, 1.15), '#8a5048'); fill(rect(0, 1.15, 2.4, 1.27), '#c9b98a');
  const A = archPts(0.14, 2.26, 1.42, 3.1, 3.85, 12); arab(P, rect(0, 1.27, 2.4, 4), { ground: '#5a8f96', line: CREAM, cols: [OCHRE, CREAM, '#34508a'], rep: 0.2 }); band(P, rect(0.08, 1.33, 2.32, 1.42), { guard: 0.02, rep: 0.09 }); arab(P, rect(0.14, 1.42, 2.26, 3.85), { ground: '#28378f', line: '#c4c3d2', cols: ['#d9d4c8', '#c08a8a', '#7fb0b4'], rep: 0.24, weight: 0.8, pts: A }); P.outline(A, '#4d9aa4', 0.05); P.outline(A, OCHRE, 0.02);
  panelPot(P, 1.2, 1.55, 1.15); { const L = [[1.2, 2.42], [1.36, 2.72], [1.33, 2.86], [1.2, 3.2], [1.07, 2.86], [1.04, 2.72]]; fill(rect(1, 2.4, 1.4, 3.2), OCHRE, L); P.outline(L, CREAM, 0.018); }
  fill(rect(0, 4, 2.4, 5.2), '#5a4326'); const cx = 0.3, cy = 0.06; for (let j = -1; j < 21; j++) for (let i = -1; i < 9; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * cx, y = 4 + j * cy; if (y < 3.99 || y > 5.2) continue; g.fillStyle = (i + j) % 3 ? '#c9a24e' : '#d9bd7a'; g.beginPath(); g.moveTo(X(x), Y(y - cy * 0.82)); g.lineTo(X(x + cx * 0.42), Y(y)); g.lineTo(X(x), Y(y + cy * 0.82)); g.lineTo(X(x - cx * 0.42), Y(y)); g.fill(); g.fillStyle = '#3d4f86'; g.beginPath(); g.ellipse(X(x), Y(y), X(0.035), X(0.0075), 0, 0, 7); g.fill(); }
  fill(rect(0, 3.99, 2.4, 4.02), '#4d9aa4'); return P;
}

export function build(ctx) { return shared(ctx).M.bay; }

// the sheets, painted once per context, on first use
const CACHE = new WeakMap();
export function sharedFor(ctx) {
  let c = CACHE.get(ctx); if (c) return c;
  const phone = Math.min(innerWidth, innerHeight) < 600, memo = (f) => { let v; return () => (v ||= f()); };
  c = { fatimah: memo(() => paintBay(phone ? 512 : 768, true, true)), bay: memo(() => paintBays(phone ? 512 : 1152)), block: memo(() => paintBay(phone ? 512 : 1024, true)), faces: memo(() => paintFaces(phone ? 512 : 900)), corner: memo(() => paintCorner(phone ? 128 : 256)), panelPale: memo(() => paintPanel(phone ? 512 : 768, false, true)), niche: memo(() => paintNiche(phone ? 256 : 512)), plaster: memo(() => paintPlaster(phone ? 1024 : 2048)), panel: memo(() => paintPanel(phone ? 512 : 1024)), panelLow: memo(() => paintPanel(phone ? 512 : 1024, true)), upBack: memo(() => paintUpBack(phone ? 512 : 1024)), outer: memo(() => paintOuter(phone ? 256 : 512)), portal: memo(() => paintPortal(phone ? 512 : 1024)), passage: memo(() => paintPassage(phone ? 512 : 1024)), lowBack: memo(() => paintLowBack(phone ? 512 : 1024)) };
  CACHE.set(ctx, c);
  return c;
}
