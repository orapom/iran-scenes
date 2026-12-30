// The beaten gold and silver of the zarih (photos bl00 at 4000 px and bl17 at 4000 px, rf00). Every sheet is first drawn as a height
// (black deep, white high) flower by flower, as a smith raises it from behind: round peonies of cupped petals, curling
// leaves, stems, ridges, on a fine stippled ground. From the height come both the light on it (a normal map) and its colour
// (the metal dull and dark in the hollows, worn bright on the crests).
import { run } from './slices.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { draw } from '../../lib/script/ink.js';
import { nameLines } from './medallions.js';
import PLATE from './letters/plate-doorway.js';
import { FIELD, LEAF, OUTLINE } from './zarih-door.js';

// a height painter over a w x h metre sheet, y up
export function heights(W, H, w, h, base = 58) {
  const [c, g] = canvas(W, H), u = W / w, X = (x) => x * u, Y = (y) => (h - y) * u, R = rng(77); g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, W, H);
  // a domed petal: high along its middle and at the tip, falling to a dark edge
  const petal = (x, y, a, l, b, hi = 235, lo = 95) => { g.save(); g.translate(X(x), Y(y)); g.rotate(-a); const L = l * u, B = b * u, q = g.createRadialGradient(L * 0.62, 0, 0, L * 0.5, 0, L * 0.56); q.addColorStop(0, `rgb(${hi},${hi},${hi})`); q.addColorStop(0.55, `rgb(${(hi * 0.7 + lo * 0.3) | 0},${(hi * 0.7 + lo * 0.3) | 0},${(hi * 0.7 + lo * 0.3) | 0})`); q.addColorStop(1, `rgb(${lo},${lo},${lo})`); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.2, -B, L * 0.85, -B * 1.05, L, -B * 0.12); g.quadraticCurveTo(L * 0.94, 0, L, B * 0.12); g.bezierCurveTo(L * 0.85, B * 1.05, L * 0.2, B, 0, 0); g.fill(); g.strokeStyle = 'rgba(20,20,20,0.55)'; g.lineWidth = Math.max(0.6, 0.0012 * u); g.stroke(); g.strokeStyle = `rgba(30,30,30,0.35)`; g.beginPath(); g.moveTo(L * 0.1, 0); g.lineTo(L * 0.72, 0); g.stroke(); g.restore(); };
  const boss = (x, y, r, hi = 250, lo = 110) => { const q = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * u); q.addColorStop(0, `rgb(${hi},${hi},${hi})`); q.addColorStop(0.6, `rgb(${(hi + lo) / 2 | 0},${(hi + lo) / 2 | 0},${(hi + lo) / 2 | 0})`); q.addColorStop(1, `rgb(${lo},${lo},${lo})`); g.fillStyle = q; g.beginPath(); g.arc(X(x), Y(y), r * u, 0, 7); g.fill(); };
  const peony = (x, y, r, a = 0) => { for (const [n, q, b, hi] of [[9, 1, 0.3, 205], [7, 0.74, 0.27, 228], [5, 0.48, 0.22, 246]]) for (let i = 0; i < n; i++) petal(x, y, a + q * 2 + i / n * Math.PI * 2, r * q, r * b, hi, 84); boss(x, y, r * 0.16); };
  const stem = (pts, wd, hi = 190) => { for (const [k, v] of [[2.1, 26], [1.4, 120], [0.8, hi]]) { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = wd * u * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); } };
  const spray = (x, y, a, l, n = 5) => { for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / n; petal(x, y, a + t * 2.3, l * (1 - Math.abs(t) * 0.7), l * 0.17, 215, 80); } };
  const ridge = (x0, y0, x1, y1, wd) => { const hz = Math.abs(x1 - x0) > Math.abs(y1 - y0); for (let i = 0; i < 5; i++) { const v = [40, 150, 235, 170, 40][i], o = (i - 2) / 5 * wd; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = wd / 5 * u + 0.6; g.lineCap = 'butt'; g.beginPath(); g.moveTo(X(x0 + (hz ? 0 : o)), Y(y0 + (hz ? o : 0))); g.lineTo(X(x1 + (hz ? 0 : o)), Y(y1 + (hz ? o : 0))); g.stroke(); } };
  const stipple = (n) => { for (let i = 0; i < n; i++) { const v = R() < 0.5 ? 24 : 92; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(R() * W, R() * H, 1.3, 1.3); } };
  // flowers and leaves by chance over a field, none on another, mirrored about x = m if given
  const garden = (n, r0, r1, inside, m) => { const S = []; for (let i = 0; i < 5000 && S.length < n; i++) { const x = R() * w, y = R() * h, r = r0 + R() * (r1 - r0); if ((m != null && x > m - r * 0.5) || !inside(x, y, r) || S.some(([a, b, q]) => Math.hypot(a - x, b - y) < (q + r) * 0.93)) continue; S.push([x, y, r]); } const all = []; for (const [x, y, r] of S) { const k = R(), a = R() * 6.28; for (const s of m != null ? [1, -1] : [1]) all.push([s > 0 ? x : 2 * m - x, y, r, k, s > 0 ? a : Math.PI - a]); }
    for (const [x, y, r, k, a] of all) for (let i = 0; i < 3; i++) spray(x, y, a + i * 2.1, r * 1.45, 5); for (const [x, y, r, k, a] of all) if (k < 0.62) peony(x, y, r * 0.86, a); else { spray(x, y, a, r * 1.3, 5); spray(x, y, a + 2.6, r * 1.1, 4); boss(x, y, r * 0.2); }
    // the ground between them is never bare: small curled leaves
    for (let i = 0; i < 4500; i++) { const x = R() * w, y = R() * h, r = r0 * 0.5; if ((m != null && x > m) || !inside(x, y, r) || S.some(([a, b, q]) => Math.hypot(a - x, b - y) < q * 0.95 + r * 0.6)) continue; S.push([x, y, r * 0.55]); const a = R() * 6.28; for (const s of m != null ? [1, -1] : [1]) spray(s > 0 ? x : 2 * m - x, y, s > 0 ? a : Math.PI - a, r * 1.5, 4); } };
  return { c, g, u, X, Y, W, H, w, h, petal, boss, peony, stem, spray, ridge, stipple, garden };
}
const T2 = Math.PI * 2, SIN = Float32Array.from({ length: 8192 }, (_, i) => Math.sin(i / 8192 * Math.PI * 2)), TURN = 8192 / (Math.PI * 2), QUARTER = Math.PI / 2;
// height to normals and to colour; paint(g): enamel and the like over the metal, cut(g): what is cut out
export const metal = (...a) => run(metalSteps(...a));
export function* metalSteps(P, dark, mid, light, o = {}) {   // a slice each 48 rows
  yield;
  const { W, H } = P, a = P.g.getImageData(0, 0, W, H).data, N = new ImageData(W, H), K = new ImageData(W, H), L = new Float32Array(W * H), s = o.k ?? 3.2; for (let i = 0; i < W * H; i++) L[i] = a[i * 4] / 255;
  // `beat`: the sheet itself is not flat: dents of a hand's breadth and less, so that the light breaks differently from place to place; `worn`: polish and tarnish in broad clouds
  const Bx = new Float32Array(o.beat ? W * H : 0), By = new Float32Array(Bx.length), Wn = new Float32Array(Bx.length); if (o.beat) { const R = rng(41), wave = Array.from({ length: 26 }, (_, i) => { const l = (i < 8 ? 0.16 + R() * 0.3 : 0.03 + R() * 0.07) * P.u, t = R() * 6.28; return [Math.cos(t) * 6.28 / l, Math.sin(t) * 6.28 / l, R() * 6.28, i < 8 ? 1 : 0.62]; }); const V = wave.map(([a, b, f, m]) => { const n = Math.hypot(a, b); return [a, b, f, a / n * m, b / n * m]; });
    // (sines from a table, some thousandths off at most: a quarter of the time)
    for (let y = 0; y < H; y++) { if (y % 48 === 0) yield; for (let x = 0; x < W; x++) { let p = 0, q = 0, c = 0; for (let i = 0; i < 26; i++) { const [a, b, f, u, w] = V[i], v = SIN[((a * x + b * y + f + QUARTER + 1.3 * SIN[((b * x - a * y) * 0.4 * TURN) & 8191]) * TURN) & 8191]; p += v * u; q += v * w; if (i < 8) c += v; } const i = y * W + x; Bx[i] = p * o.beat / 5; By[i] = q * o.beat / 5; Wn[i] = Math.max(-1, Math.min(1, c / 3)); } } }
  const hex = (q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)), [d, m, l] = [dark, mid, light].map(hex);
  for (let y = 0; y < H; y++) { if (y % 48 === 0) yield; for (let x = 0; x < W; x++) { const i = y * W + x, xl = x ? i - 1 : i + (o.wrap ? W - 1 : 0), xr = x < W - 1 ? i + 1 : i - (o.wrap ? W - 1 : 0), yu = y ? i - W : i, yd = y < H - 1 ? i + W : i, dx = (L[xr] - L[xl]) * s + (o.beat ? Bx[i] : 0), dy = (L[yd] - L[yu]) * s + (o.beat ? By[i] : 0), q = 1 / Math.hypot(dx, dy, 1), j = i * 4, v = o.beat ? Math.max(0, Math.min(1, L[i] * (1 + 0.12 * Wn[i]) + 0.03 * Wn[i])) : L[i]; N.data[j] = (0.5 - dx * q / 2) * 255; N.data[j + 1] = (0.5 + dy * q / 2) * 255; N.data[j + 2] = (0.5 + q / 2) * 255; N.data[j + 3] = 255; for (let e = 0; e < 3; e++) K.data[j + e] = v < 0.5 ? d[e] + (m[e] - d[e]) * v * 2 : m[e] + (l[e] - m[e]) * (v - 0.5) * 2; K.data[j + 3] = 255; } }
  const [nc, ng] = canvas(W, H), [kc, kg] = canvas(W, H); ng.putImageData(N, 0, 0); kg.putImageData(K, 0, 0); o.paint?.(kg, ng); if (o.cut) { kg.globalCompositeOperation = 'destination-out'; o.cut(kg); kg.globalCompositeOperation = 'source-over'; }
  const map = tex(kc, !!o.wrap), normalMap = tex(nc, !!o.wrap); normalMap.colorSpace = ''; return { map, normalMap };
}
export const GOLD = ['#7c6548', '#b08d66', '#dabb98'], /* (the gold redder and deeper than till 30 Dec 2026: on 295-1 the cornice is 150, 108, 66 on the average, ours was a pale lemon) */ SILVER = ['#6a6a6e', '#94959a', '#c9cbd0'];

// a post (bl17 at 4000 px): out of a fluted vase on a shell a stem climbs in close scrolls, round each a flower of pointed petals, one every
// 0.105 m to and fro, curled leaves in every gap, so that the dark ground shows only in the seams; warm old silver; small beads up both edges
const OLD = ['#393431', '#867e77', '#e2dcd4'];
export const POST = [0.13, 1.5];
export function postSheet(k = 1) {
  const P = heights(Math.round(176 * k), Math.round(2031 * k), ...POST, 88), m = 0.065, n = 12, y = (i) => 0.25 + i * 0.105, { g, X, Y, u } = P; P.stipple(6000 * k);
  const curl = (x, y0, r, s, a0, turns) => Array.from({ length: 36 }, (_, i) => { const t = i / 35, q = r * (1 - 0.55 * t); return [x + Math.cos(a0 + s * t * turns) * q, y0 + Math.sin(a0 + s * t * turns) * q]; });
  P.garden(130, 0.007, 0.012, (x, q, r) => x > 0.016 + r && x < 0.114 - r && q > 0.19 && q < 1.47);
  P.stem(Array.from({ length: 160 }, (_, i) => [m - Math.sin(i / 159 * n * Math.PI) * 0.034, 0.19 + i / 159 * 1.27]), 0.0042, 215);
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = m + s * 0.013; P.stem(curl(x, y(i), 0.043, s, -1.57, 4.6), 0.0032, 205); for (const [t, l] of [[0.6, 0.034], [2.0, 0.03], [3.5, 0.034], [5.1, 0.03]]) P.spray(x + Math.cos(t) * 0.028, y(i) + Math.sin(t) * 0.03, t + s * 0.8, l, 4);
    for (const [c, q, w, hi] of [[13, 0.034, 0.0072, 222], [10, 0.024, 0.0062, 242], [7, 0.014, 0.005, 252]]) for (let j = 0; j < c; j++) P.petal(x, y(i) - 0.004, i + q * 40 + j / c * 6.283, q, w, hi, 92); P.boss(x, y(i) - 0.004, 0.0062, 255, 150); P.spray(m - s * 0.034, y(i) + 0.05, 1.57 + s * 0.9, 0.034, 5); }
  // the vase: shell, belly with flutes, neck, lip
  for (const [y0, w, h] of [[0.03, 0.07, 0.04], [0.095, 0.064, 0.07], [0.15, 0.04, 0.036], [0.182, 0.072, 0.018]]) { const q = g.createLinearGradient(X(m - w / 2), 0, X(m + w / 2), 0); for (const [t, v] of [[0, 84], [0.35, 250], [0.7, 175], [1, 78]]) q.addColorStop(t, `rgb(${v},${v},${v})`); g.fillStyle = q; g.beginPath(); g.ellipse(X(m), Y(y0), w / 2 * u, h / 2 * u, 0, 0, 7); g.fill(); g.strokeStyle = 'rgb(38,38,38)'; g.lineWidth = 0.0014 * u; g.stroke(); }
  for (let i = -3; i <= 3; i++) P.petal(m + i * 0.0035, 0.066, 1.57 - i * 0.2, 0.058, 0.0052, 250, 105); for (let i = -4; i <= 4; i++) P.petal(m, 0.012, 1.57 - i * 0.3, 0.042, 0.0056, 245, 100);
  for (const x of [0.007, 0.123]) { P.ridge(x, 0, x, 1.5, 0.012); for (let i = 0; i < 100; i++) P.boss(x, 0.0075 + i * 0.015, 0.0034, 250, 90); } return metal(P, ...OLD, { k: 4.2 });
}
// the gilt sheet over a grille: great peonies either side, the opening cut in six scalloped steps with a raised lip; it stands over
// the upper 0.62 m of a panel 0.87 m wide
export const SPAN = [0.87, 0.62], STEPS = (() => { const L = []; const x = [0.42, 0.352, 0.28, 0.205, 0.128, 0.052, 0], y = [0.0, 0.135, 0.245, 0.345, 0.435, 0.515, 0.585]; for (let i = 0; i < 6; i++) L.push([x[i], y[i], x[i + 1], y[i + 1]]); return L; })();
export function spandrelSheet(k = 1) {
  const [w, h] = SPAN, P = heights(Math.round(870 * k), Math.round(620 * k), w, h, 50), m = w / 2, { X, Y } = P; P.stipple(16000 * k);
  const top = (dx) => { for (const [x0, y0, x1, y1] of STEPS) if (dx <= x0 && dx >= x1) return y1; return 0; }; { // scrolls that open in lobed blossoms no broader than a hand's palm, curled leaves close about them (bl17, 1000 px a metre)
    const inside = (x, y, r) => y > top(Math.abs(x - m)) + r * 0.25 && y < h - 0.02, R = rng(19); for (const [cx, cy, r0, e] of [[0.075, 0.5, 0.062, 1], [0.2, 0.52, 0.058, -1], [0.31, 0.555, 0.04, 1], [0.06, 0.36, 0.046, -1], [0.135, 0.41, 0.036, 1], [0.045, 0.24, 0.034, 1], [0.032, 0.13, 0.026, -1]]) for (const s of [1, -1]) P.stem(Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = e * (0.6 + t * 6.6), r = r0 * (1.12 - 0.62 * t); const x = cx + Math.cos(a) * r; return [s > 0 ? x : w - x, cy + Math.sin(a) * r]; }), 0.0032, 205);
    P.garden(40, 0.014, 0.024, inside, m); for (let i = 0; i < 900 * k; i++) { const x = R() * w, y = R() * h; if (x > m || !inside(x, y, 0.012)) continue; const a = R() * 6.28, l = 0.012 + R() * 0.01; if (R() < 0.4) for (const s of [1, -1]) P.petal(s > 0 ? x : w - x, y, s > 0 ? a : Math.PI - a, l * 1.5, l * 0.42, 225, 96); }
    for (const [x, y, r] of [[0.085, 0.505, 0.056], [0.215, 0.535, 0.046], [0.06, 0.365, 0.044], [0.325, 0.565, 0.034], [0.15, 0.425, 0.03], [0.042, 0.235, 0.03], [0.03, 0.12, 0.022]]) for (const s of [1, -1]) { const X0 = s > 0 ? x : w - x; P.boss(X0, y, r * 1.12, 40, 58); for (let i = 0; i < 7; i++) P.spray(X0 + Math.cos(i * 0.9) * r * 0.75, y + Math.sin(i * 0.9) * r * 0.75, i * 0.9, r * 0.6, 3); P.peony(X0, y, r, s * x * 9); } }
  const path = (g) => { g.beginPath(); g.moveTo(X(m - STEPS[0][0]), Y(-0.02)); for (const [x0, y0, x1, y1] of STEPS) { g.lineTo(X(m - x0), Y(y0 + 0.02)); g.bezierCurveTo(X(m - x0), Y(y1 + 0.012), X(m - x1 - 0.012), Y(y1 + 0.02), X(m - x1), Y(y1 - 0.012)); } for (const [x0, y0, x1, y1] of [...STEPS].reverse()) { g.lineTo(X(m + x1), Y(y1 - 0.012)); g.bezierCurveTo(X(m + x1 + 0.012), Y(y1 + 0.02), X(m + x0), Y(y1 + 0.012), X(m + x0), Y(y0 + 0.02)); } g.lineTo(X(m + STEPS[0][0]), Y(-0.02)); g.closePath(); };
  for (const [v, b] of [[30, 0.026], [150, 0.02], [250, 0.011]]) { P.g.strokeStyle = `rgb(${v},${v},${v})`; P.g.lineWidth = b * P.u; P.g.lineJoin = 'round'; path(P.g); P.g.stroke(); }
  return metal(P, ...GOLD, { k: 3.3, cut: (g) => { path(g); g.fill(); } });
}
// the swelling cornice after 295-1 (straight on, some 1100 px a metre): every half metre a palmette of long leaves that spring from a crown and fall to both sides, between two of them a sunflower on a cluster of small
// leaves; upright garlands of little leaves part them, a scroll runs over them in the shade of the upper edge, a fringe of scalloped leaves along the foot. 0.5 x 0.5 m (its girth)
export function corniceSheet(k = 1) {
  const P = heights(Math.round(620 * k), Math.round(620 * k), 0.5, 0.5, 74), { petal, spray, stem, boss } = P, R = rng(77); P.stipple(9000 * k);
  const wrap = (x, f) => { for (const q of [x - 0.5, x, x + 0.5]) if (q > -0.16 && q < 0.66) f(q); };
  // the fringe at the foot, two rows, one behind the other
  for (const [y, n, l, o] of [[0.078, 14, 0.05, 0.5], [0.062, 14, 0.055, 0]]) for (let i = -1; i <= n; i++) { const x = (i + o) * 0.5 / n; for (const t of [-0.32, 0.32, 0]) petal(x, y, -Math.PI / 2 + t, l * (t ? 0.86 : 1), 0.0125, t ? 205 : 246, 70); }
  // the scroll in the upper shade
  stem(Array.from({ length: 90 }, (_, i) => [i / 89 * 0.5, 0.424 + Math.sin(i / 89 * T2 * 4) * 0.017]), 0.0034, 190); for (let i = 0; i < 16; i++) wrap((i + 0.5) * 0.5 / 16, (x) => spray(x, 0.424 + (i % 2 ? 0.008 : -0.008), (i % 2 ? 1 : -1) * 1.1 + 0.4, 0.034, 5));
  // garlands
  for (const x0 of [0.125, 0.375]) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const y = 0.115 + i * 0.029; petal(x0, y, Math.PI / 2 + s * 0.75, 0.034, 0.0085, 226, 82); petal(x0 + s * 0.012, y + 0.012, Math.PI / 2 + s * 1.25, 0.026, 0.007, 196, 74); if (i % 3 === 1) boss(x0 + s * 0.026, y + 0.01, 0.005, 235, 90); }
  // small leaves wherever the ground is bare, close round both ornaments
  for (let i = 0; i < 260; i++) { const x = R() * 0.5, y = 0.11 + R() * 0.28, dx = Math.min(x, 0.5 - x), far = Math.hypot(dx, (y - 0.24) * 0.9) > 0.1 && Math.hypot(x - 0.25, (y - 0.24)) > 0.092 && Math.abs(x - 0.125) > 0.03 && Math.abs(x - 0.375) > 0.03; if (far) wrap(x, (q) => spray(q, y, R() * T2, 0.021, 3)); }
  // the palmette: eight long leaves on each side, the outer ones rising before they fall, small ones in the heart
  wrap(0, (x) => { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const e = 0.014 + i * 0.0098, up = 0.004 + i * 0.0042, down = 0.165 - i * 0.0075, L = []; for (let q = 0; q <= 14; q++) { const t = q / 14; L.push([x + s * (e * Math.sin(Math.min(1.57, t * 2.6)) * 0.86 + e * t * 0.3 + 0.006), 0.318 + up * Math.sin(Math.min(1, t * 2.4) * Math.PI) * 1.6 - down * t * t * (0.75 + 0.25 * t)]); } stem(L, 0.0047, 236); const [a, b] = L[14]; petal(a, b, -Math.PI / 2 + s * 0.3, 0.018, 0.005, 246, 110); }
    for (let i = -2; i <= 2; i++) petal(x, 0.318, Math.PI / 2 + i * 0.5, 0.04 - Math.abs(i) * 0.006, 0.0095, 248, 92); for (let i = -2; i <= 2; i++) petal(x, 0.29, -Math.PI / 2 + i * 0.34, 0.052 - Math.abs(i) * 0.008, 0.009, 250, 96); boss(x, 0.304, 0.0085, 255, 120); for (const s of [-1, 0, 1]) spray(x + s * 0.03, 0.142, -Math.PI / 2 + s * 0.5, 0.032, 5); });
  // the sunflower: three rings of pointed leaves, the upper ones longest, a cluster under it
  for (const [n, r, l, w, hi] of [[17, 0.034, 0.062, 0.0092, 214], [15, 0.022, 0.05, 0.0085, 236], [11, 0.01, 0.034, 0.0072, 250]]) for (let i = 0; i < n; i++) { const a = (i + r * 20) / n * T2, q = 1 + 0.28 * Math.max(0, Math.sin(a)); petal(0.25 + Math.cos(a) * r, 0.246 + Math.sin(a) * r * 0.9, a + 0.12 * Math.sin(i * 7), l * q, w, hi, 84); } for (let i = 0; i < 9; i++) boss(0.25 + Math.cos(i * 0.7) * 0.0085, 0.246 + Math.sin(i * 0.7) * 0.0085, 0.0042, 255, 130);
  for (let i = -3; i <= 3; i++) petal(0.25 + i * 0.017, 0.166 - Math.abs(i) * 0.002, -Math.PI / 2 + i * 0.28, 0.04, 0.009, 232, 82);
  P.ridge(0, 0.482, 0.5, 0.482, 0.012); P.ridge(0, 0.012, 0.5, 0.012, 0.01); return metal(P, ...GOLD, { k: 3.2, wrap: true });
}
// the frieze over the grilles: long cartouches with raised rims, a round flower between them, small blossoms in the corners. On the
// real one lines of a poem run in the cartouches; one hemistich is legible on bl00, so the plates stay without letters. 0.62 x 0.13
export function friezeSheet(k = 1) {
  const P = heights(Math.round(744 * k), Math.round(156 * k), 0.62, 0.13, 96), { g, X, Y, u } = P, rim = (f) => { for (const [v, b] of [[40, 0.011], [160, 0.007], [245, 0.0034]]) { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = b * u; f(); g.stroke(); } }, rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(X(x - a), Y(y + b), 2 * a * u, 2 * b * u, r * u); };
  for (const x of [0, 0.62]) for (const s of [-1, 1]) for (const y of [0.02, 0.11]) P.spray(x + s * 0.068, y, s > 0 ? 0 : Math.PI, 0.03, 4); g.fillStyle = 'rgb(104,104,104)'; rr(0.31, 0.065, 0.225, 0.046, 0.03); g.fill(); rim(() => rr(0.31, 0.065, 0.225, 0.046, 0.03)); for (const x of [0, 0.62]) { P.peony(x, 0.065, 0.036, 0.2); rim(() => { g.beginPath(); g.arc(X(x), Y(0.065), 0.046 * u, 0, 7); }); }
  P.ridge(0, 0.006, 0.62, 0.006, 0.01); P.ridge(0, 0.124, 0.62, 0.124, 0.01); return metal(P, ...GOLD, { k: 3, wrap: true });
}
// the two doors (bl17): each a frame of leaf bands round three fields; navy enamels with silver letters in them, two small ones; in
// the middle pair the verses 61:13 «نصر من الله وفتح قريب» (left) and 48:1 «انا فتحنا لك فتحا مبينا» (right); the words of the upper
// and lower ones and of the four plates are not read: ornament
export const DOOR = [0.87, 1.48];
export function doorsSheet(k = 1) {
  const [w, h] = DOOR, P = heights(Math.round(740 * k), Math.round(1259 * k), w, h, 62), { g, X, Y, u } = P, NAVY = [], C = LEAF; P.stipple(20000 * k);
  P.garden(60, 0.018, 0.036, (x, y, r) => C.some((c) => Math.abs(x - c) < 0.115 && [[0.055, 0.305], [0.415, 1.065], [1.175, 1.425]].some(([a, b]) => y > a + r * 0.4 && y < b - r * 0.4)));
  for (const c of C) { for (const x of [c - 0.165, c + 0.165]) { P.stem(Array.from({ length: 150 }, (_, i) => [x + Math.sin(i / 149 * 14 * Math.PI) * 0.014, 0.03 + i / 149 * 1.42]), 0.0026, 205); for (let i = 0; i < 28; i++) { const q = i % 2 ? 1 : -1, y = 0.055 + i * 0.0507; P.spray(x + q * 0.012, y, 1.57 + q * 1.1, 0.022, 5); P.spray(x - q * 0.006, y + 0.02, 1.57 - q * 1.2, 0.017, 4); P.boss(x - q * 0.004, y, 0.005, 240, 96); } } for (const [x0, x1] of [[c - 0.205, c + 0.205], [c - 0.13, c + 0.13]]) for (const x of [x0, x1]) P.ridge(x, 0.012, x, h - 0.012, 0.012); for (const y of [0.05, 0.31, 0.41, 1.07, 1.17, 1.43]) P.ridge(c - 0.13, y, c + 0.13, y, 0.012); for (const y of [0.012, h - 0.012]) P.ridge(c - 0.205, y, c + 0.205, y, 0.014);
    for (const y of [0.36, 1.12]) { g.fillStyle = 'rgb(120,120,120)'; g.beginPath(); g.roundRect(X(c - 0.118), Y(y + 0.034), 0.236 * u, 0.068 * u, 0.02 * u); g.fill(); for (const [v, b] of [[45, 0.01], [240, 0.004]]) { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = b * u; g.stroke(); } if (y > 1 && c > w / 2) draw(g, nameLines(PLATE), 'plate-doorway', X(c - 0.108), Y(y + 0.037), 0.216 * u, 0.074 * u, { ink: 'rgb(250,250,250)' }); }      // four small gilt plates with a line of raised nastaliq each: the right upper one read on os2201, «از شوق نظر هر که بر این در دارد» (letters/plate-doorway.draw); the others not read whole on any picture, so plain (letters/zarih-door-low-notes.txt)
    // the great winding rim round the middle field
    for (const s of [-1, 1]) P.stem(Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [c + s * (0.06 + 0.05 * Math.abs(Math.sin(t * Math.PI * 3))), 0.43 + t * 0.62]; }), 0.006, 220);
    for (const [y, a, b, o] of [[FIELD.upper, 0.105, 0.1, 'round'], [FIELD.middle, 0.1035, 0.1375, 'tall'], [FIELD.lower, 0.105, 0.1, 'round'], [0.975, 0.047, 0.052], [0.535, 0.047, 0.052]]) NAVY.push([c, y, a, b, o]); }
  // the bar where they meet, with its lozenges
  P.ridge(w / 2, 0, w / 2, h, 0.03); for (let i = 0; i < 40; i++) P.petal(w / 2, 0.02 + i * 0.037, 1.57, 0.03, 0.009, 250, 110);
  const ogee = (G, [c, y, a, b, o], e = 0) => { G.beginPath(); if (o) for (const [p, q] of OUTLINE[o]) G.lineTo(X(c + p * (1 + e / a)), Y(y + q * (1 + e / b))); else for (let i = 0; i <= 160; i++) { const t = i / 160 * Math.PI * 2, C1 = Math.cos(t), S1 = Math.sin(t), d4 = Math.abs(((t / Math.PI * 2 + 0.5) % 1 + 1) % 1 - 0.5) * 2, q = d4 < 0.24 ? 1.22 - 0.52 * Math.pow(d4 / 0.24, 0.6) : d4 < 0.42 ? 0.7 + 0.05 * Math.sin((d4 - 0.24) / 0.18 * Math.PI) : 0.7 + 0.1 * Math.pow(Math.sin((d4 - 0.42) / 0.58 * Math.PI / 2), 0.6);   /* four points, by each a small lobe, a round one between (bl17) */ G.lineTo(X(c + C1 * (a + e) * q), Y(y + S1 * (b + e) * q)); } G.closePath(); };
  for (const n of NAVY) for (const [v, e] of [[34, 0.012], [235, 0.007], [90, 0.001]]) { g.fillStyle = `rgb(${v},${v},${v})`; ogee(g, n, e); g.fill(); }
  const flat = (ng) => { ng.fillStyle = 'rgb(128,128,255)'; for (const n of NAVY) { ogee(ng, n, -0.002); ng.fill(); } };
  // the enamel's own painting, under the gilt letters: small pale leaves and, on the bright upper ones, white flowers with a red heart (os1944, near-021-14)
  const leaves = (kg, [c, y, a, b], n, R, tone) => { for (let j = 0; j < n; j++) { const x = X(c + (R() * 2 - 1) * a), q = Y(y + (R() * 2 - 1) * b), r = (0.006 + R() * 0.006) * u, A = R() * 6.28; kg.save(); kg.translate(x, q); kg.rotate(A); kg.fillStyle = tone[j % tone.length]; kg.beginPath(); kg.moveTo(-r, 0); kg.quadraticCurveTo(0, -r * 0.75, r, 0); kg.quadraticCurveTo(0, r * 0.45, -r, 0); kg.fill(); kg.lineWidth = 0.0009 * u; kg.strokeStyle = tone[0]; kg.beginPath(); kg.moveTo(-r, 0); kg.quadraticCurveTo(-r * 1.8, r * 0.6, -r * 2.6, 0); kg.stroke(); kg.restore(); } };
  const flowers = (kg, [c, y, a, b], n, R) => { for (let j = 0; j < n; j++) { const t = j * 2.4, e = Math.sqrt((j + 0.6) / n) * 0.8, x = X(c + Math.cos(t) * e * a), q = Y(y + Math.sin(t) * e * b), r = (0.0036 + R() * 0.001) * u; for (let i = 0; i < 6; i++) { kg.fillStyle = i % 2 ? '#c3d2e6' : '#d9d2dc'; kg.beginPath(); kg.arc(x + Math.cos(i * 1.047 + t) * r, q + Math.sin(i * 1.047 + t) * r, r * 0.6, 0, 7); kg.fill(); } kg.fillStyle = '#b65a4e'; kg.beginPath(); kg.arc(x, q, r * 0.6, 0, 7); kg.fill(); } };
  return metal(P, '#877252', '#b39a72', '#e2cca8', { k: 2.7, paint(kg, ng) { flat(ng); const R = rng(9); NAVY.forEach((n, i) => { const [c, y, a, b] = n; kg.save(); ogee(kg, n, -0.001); kg.fillStyle = i % 5 ? '#475788' : '#465694'; kg.fill(); kg.clip(); if (n[4]) { if (i % 5) leaves(kg, n, 150, R, ['#7f8cb4', '#97a3c2', '#7280aa']); else { leaves(kg, n, 60, R, ['#8fb4d8', '#a9cfdf', '#b9c6e6']); flowers(kg, n, 15, R); } } else { kg.fillStyle = '#34508f'; kg.fillRect(X(c - a), Y(y + b), 2 * a * u, 2 * b * u); const pt = (n, r0, r1, wd, col, o = 0) => { kg.fillStyle = col; for (let j = 0; j < n; j++) { kg.save(); kg.translate(X(c), Y(y)); kg.rotate(o + j / n * Math.PI * 2); kg.beginPath(); kg.ellipse((r0 + r1) / 2 * u, 0, (r1 - r0) / 2 * u, wd * u, 0, 0, 7); kg.fill(); kg.restore(); } }; pt(4, 0.022, 0.046, 0.0035, '#7fb0c8'); pt(8, 0.016, 0.034, 0.0045, '#5f86b8', 0.39); pt(8, 0.004, 0.018, 0.0045, '#a9d0d8'); pt(8, 0.002, 0.009, 0.003, '#e2ecec', 0.39); } kg.restore(); }); } });
}

// the step's front of pale marble: lobed panels of low scrolls between plain bars (bl17, bl03); 1.0 x 0.27
export function stepSheet(k = 1) {
  const P = heights(Math.round(1100 * k), Math.round(297 * k), 1.0, 0.27, 120); for (const x of [0, 1]) P.ridge(x, 0, x, 0.27, 0.03); for (const y of [0.012, 0.258]) P.ridge(0, y, 1, y, 0.014);
  P.garden(26, 0.016, 0.032, (x, y, r) => x > 0.06 + r && y > 0.045 + r * 0.6 && y < 0.225 - r * 0.6 && Math.abs(x - 0.5) + Math.abs(y - 0.135) * 1.2 < 0.5 - r, 0.5);
  const { g, X, Y, u } = P; for (const [v, b] of [[60, 0.011], [225, 0.005]]) { g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = b * u; g.beginPath(); g.roundRect(X(0.045), Y(0.232), 0.91 * u, 0.194 * u, 0.05 * u); g.stroke(); }
  return metal(P, '#77786c', '#aeac9c', '#d6d2c2', { k: 2.4, wrap: true });
}
