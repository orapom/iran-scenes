// The glazed north wall of the great hall, whole and straight on at last (hanging-hall-mehr-006-36 and -34, dh-hall-doors: March 2025). Between the piers each bay's glass is drawn alike in height: over the door's pointed
// arch corners of a star net in blue threads with gold stars (every second bay rows of gold stars on slanting threads), closed by a row of gold stars; over it a turquoise plate with lobed ends, which carries a couplet
// (four of them were read, none is sharp enough to be drawn: the plate stays plain); over that a field of blue strapwork up to the cornice. The piers wear a strapwork of blue bars with gold stars in its meshes.
// Heights by the piers' distance (4.31 m) on -36: arch 4.05, stars 4.25, plate 4.75 to 5.35, strapwork 5.5 to 6.15.
import { crisp } from './mirror-glass.js';
import { shared } from './context.js';
import { SOUTH } from './inner-plan.js';
import { rng } from '../../tex.js';
import { GLASS } from './hall-ends.js';
import { arch } from './kit.js';
import { canvas, tex } from './sheets.js';
import { HALL_NAMES } from './letters/hall-names.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-north-sheets', name: { fa: 'آینه و گره دیوار شمالی شبستان امام رضا', en: "Glass and star nets of the great hall's glazed wall" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 4.31, d: 0, h: 4.25 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-glazed-wall-pass-22', 'reference photos hanging-hall-mehr-006-36, dh-hall-doors (SOURCES.md)'], budget: { tris: 0, textures: 4 },
};
const { pieces, star, lines, boxed, lobes, poly } = GLASS, GOLD = '#d39a1e', BLUE = '#2f4fa6', T = Math.PI * 2;
export const NB = { y0: SOUTH.dado, y1: 6.2, pier: 1.04 }, DOOR = { x: 0, w: 2.7, y0: SOUTH.dado, spring: 2.45, apex: 4.05 };
const start = (w, h, px, seed, lo) => { const W = Math.round(w * px), H = Math.round(h * px), [c, g] = canvas(W, H), R = rng(seed); g.setTransform(W / w, 0, 0, -H / h, W / 2, H); g.fillStyle = '#d2d6da'; g.fillRect(-w, 0, 2 * w, h); pieces(g, -w / 2, w / 2, 0, h, 0.055, R, lo); return [c, g]; };
// rosettes of ten silver petals in pale blue threads, 0.52 m apart in staggered rows of 0.34 m: a round heart in ten small green points, ten gold rays between the petals' feet, gold drops above and below, dark blue points where
// threads meet (dh-hall-doors enlarged)
function net(g, x0, x1, y0, y1, s) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); const ry = s * 0.654, TH = '#7f9fc6', kite = (x, y, a, r0, r1, w, fill) => { const p = (r, o) => [x + Math.cos(a) * r - Math.sin(a) * o, y + Math.sin(a) * r + Math.cos(a) * o]; poly(g, [p(r0, 0), p(r0 + (r1 - r0) * 0.55, w), p(r1, w * 0.62), p(r1, -w * 0.62), p(r0 + (r1 - r0) * 0.55, -w)], fill, TH, 0.009); };
  for (let j = -1; j * ry < y1 - y0 + s; j++) for (let i = -9; i <= 9; i++) { const x = (i + (((j % 2) + 2) % 2) / 2) * s, y = y1 - 0.03 - j * ry; if (x < x0 - s || x > x1 + s) continue;
    for (const e of [-1, 1]) { const Y = y + e * s * 0.51; g.fillStyle = GOLD; g.beginPath(); g.moveTo(x, Y + e * s * 0.09); g.bezierCurveTo(x + s * 0.1, Y, x + s * 0.06, Y - e * s * 0.08, x, Y - e * s * 0.08); g.bezierCurveTo(x - s * 0.06, Y - e * s * 0.08, x - s * 0.1, Y, x, Y + e * s * 0.09); g.fill(); }
    for (let q = 0; q < 10; q++) { const a = (q + 0.5) * T / 10; kite(x, y, a, s * 0.2, s * 0.47, s * 0.095, 'rgba(226,232,240,0.55)'); } star(g, x, y, s * 0.26, 0.46, 10, GOLD); g.fillStyle = '#dfe5ec'; g.beginPath(); g.arc(x, y, s * 0.115, 0, 7); g.fill(); g.strokeStyle = TH; g.lineWidth = 0.007; g.beginPath(); g.arc(x, y, s * 0.085, 0, 7); g.stroke();
    for (let q = 0; q < 10; q++) { const a = (q + 0.5) * T / 10, b = q * T / 10; g.fillStyle = '#1f7a58'; g.beginPath(); g.arc(x + Math.cos(a) * s * 0.115, y + Math.sin(a) * s * 0.115, 0.008, 0, 7); g.fill(); g.fillStyle = BLUE; for (const r of [0.34, 0.5]) { g.beginPath(); g.arc(x + Math.cos(b) * s * r, y + Math.sin(b) * s * r, 0.007, 0, 7); g.fill(); } } }
  g.restore();
}
function starRows(g, x0, x1, y0, y1, s) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); for (let j = 0; j * s * 0.5 < y1 - y0 + s; j++) for (let i = -10; i <= 10; i++) { const x = (i + (j % 2) / 2) * s, y = y1 - 0.14 - j * s * 0.5; lines(g, [[[x, y], [x + s / 2, y + s / 2]], [[x, y], [x - s / 2, y + s / 2]]], BLUE, 0.007); lines(g, [[[x - 0.05, y], [x, y + 0.05], [x + 0.05, y], [x, y - 0.05], [x - 0.05, y]]], '#4f8f86', 0.006); star(g, x, y, s * 0.17, 0.52, 8, GOLD); star(g, x, y, s * 0.06, 0.6, 8, '#f6e6b0'); } g.restore();
}
// bars of blue strapwork: eight-sided rings that lock into one another, a gold star in each and between four
function straps(g, x0, x1, y0, y1, s, name = false) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); const ring = (x, y, r) => Array.from({ length: 9 }, (_, i) => { const a = (i + 0.5) * T / 8; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), m = (y0 + y1) / 2;
  for (let j = -30; j <= 30; j++) for (let i = -9; i <= 9; i++) { const x = i * s, y = m + j * s; if (y < y0 - s || y > y1 + s || x < x0 - s || x > x1 + s) continue; for (const [col, w] of [['#eef1f5', 0.026], [BLUE, 0.013]]) lines(g, [ring(x, y, s * 0.6)], col, w); lines(g, [[[x - s * 0.2, y], [x, y + s * 0.2], [x + s * 0.2, y], [x, y - s * 0.2], [x - s * 0.2, y]]], '#5b8fae', 0.007); star(g, x, y, s * 0.13, 0.5, 8, GOLD); star(g, x + s / 2, y + s / 2, s * 0.1, 0.5, 5, GOLD, null, 0, Math.PI / 2); }
  g.restore(); void name;
}
export function baySheet(rowsOf, k = 1) {
  const w = SOUTH.bs, h = NB.y1 - NB.y0, [c, g] = start(w, h, 380 * k, 61, 170), e = w / 2 - NB.pier / 2 - 0.02, y = (v) => v - NB.y0;
  // the arch's corners
  (rowsOf ? starRows : net)(g, -e, e, 0, y(4.62), rowsOf ? 0.3 : 0.52); boxed(g, -e + 0.03, e - 0.03, -0.1, y(4.6), BLUE, 0.012); boxed(g, -e + 0.06, e - 0.06, -0.1, y(4.57), '#6fa39a', 0.007);
  for (const [q, col, l] of [[0.2, null, 0], [0.19, BLUE, 0.012], [0.12, '#58a083', 0.008], [0.05, '#8f97a2', 0.01]]) { const P = arch({ ...DOOR, w: DOOR.w + 2 * q, apex: DOOR.apex + q * 1.2 }, 24).map(([a, b]) => [a, y(b)]); if (l) lines(g, [P], col, l); else { g.save(); g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.clip(); g.fillStyle = '#e8ebef'; g.fillRect(-e, 0, 2 * e, h); pieces(g, -e, e, 0, y(4.5), 0.05, rng(5), 200); g.restore(); } }
  // a row of gold stars, the plate, the strapwork
  for (let i = -8; i <= 8; i++) { const x = i * 0.19; if (Math.abs(x) < e - 0.05) { star(g, x, y(4.69), 0.05, 0.52, 8, GOLD); star(g, x, y(4.69), 0.018, 0.6, 8, '#f6e6b0'); } }
  { const a = y(4.8), b = y(5.38), m = (a + b) / 2, q = e - 0.06; boxed(g, -q, q, a, b, GOLD, 0.012); boxed(g, -q + 0.03, q - 0.03, a + 0.03, b - 0.03, BLUE, 0.008); const L = lobes(q - 0.42, m, 0.34, (b - a) * 0.74), P = [...L, ...L.map(([x, v]) => [-x, v]).reverse()]; poly(g, P, '#8dbfbd', GOLD, 0.014); }
  straps(g, -e, e, y(5.46), y(6.12), 0.33); boxed(g, -e + 0.02, e - 0.02, y(5.46), y(6.12), BLUE, 0.012); return tex(c, false);
}
// named: the pier whose names are read (dh-hall-doors): each stands in a plain field 1.23 m over the next; the third, cut by the picture, is not read: its field stays plain
export function pierSheet(k = 1, named = false) {
  const w = NB.pier, h = SOUTH.cap[0] - SOUTH.dado, [c, g] = start(w, h, 420 * k, 67, 176); straps(g, -w / 2 + 0.13, w / 2 - 0.13, 0.12, h - 0.12, 0.26);
  for (const [d, col, l] of [[0.03, BLUE, 0.01], [0.115, BLUE, 0.01], [0.13, '#b9a25a', 0.008]]) boxed(g, -w / 2 + d, w / 2 - d, d, h - d, col, l); for (const s of [-1, 1]) lines(g, [Array.from({ length: Math.round(h / 0.05) }, (_, i) => [s * (w / 2 - (i % 2 ? 0.05 : 0.095)), 0.04 + i * 0.05])], '#5f86b8', 0.008); if (named) [['muafi', 0.79], ['kafi', 2.02], [null, 3.25]].forEach(([n, y]) => { const P = [[-0.24, -0.3], [0.24, -0.3], [0.37, -0.08], [0.37, 0.12], [0.24, 0.3], [-0.24, 0.3], [-0.37, 0.12], [-0.37, -0.08]].map(([a, b]) => [a, y + b]); g.save(); poly(g, P, '#dfe3e6'); g.beginPath(); P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.clip(); pieces(g, -0.4, 0.4, y - 0.3, y + 0.3, 0.04, rng(9), 214); g.restore(); poly(g, P, null, '#5f7086', 0.009); if (n) writeName(g, HALL_NAMES[n], 0, y, '#17389c'); }); return tex(c, false);
}
// a pen line of changing breadth through the noted points (a calm curve), and a point set on its corner; u: metres a unit; x, y the middle of the name on the sheet (drawn by letters/hall-names.draw)
const UNIT = 1 / 16 / 141;
export function writeName(g, N, x, y, col, u = UNIT) {
  g.save(); g.translate(x, y); g.scale(u, -u); g.translate(-576, -575); g.fillStyle = col;
  for (const S of N.s) { const P = []; for (let i = 0; i < S.length; i += 3) P.push([S[i], S[i + 1], S[i + 2]]); const at = (i) => P[Math.max(0, Math.min(P.length - 1, i))], L = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 10; k++) { const t = k / 10; L.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } L.push(P[P.length - 1]);
    const E = L.map(([X, Y, w], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = Math.max(1, w) / 2; return [[X - (b[1] - a[1]) / l * h, Y + (b[0] - a[0]) / l * h], [X + (b[1] - a[1]) / l * h, Y - (b[0] - a[0]) / l * h]]; }); g.beginPath(); for (const [a] of E) g.lineTo(a[0], a[1]); for (const [, b] of E.slice().reverse()) g.lineTo(b[0], b[1]); g.closePath(); g.fill(); for (const [X, Y, w] of L) { g.beginPath(); g.arc(X, Y, Math.max(1, w) / 2 * 0.98, 0, 7); g.fill(); } }
  for (const [X, Y] of N.d) { g.beginPath(); g.moveTo(X, Y - 36); g.lineTo(X + 36, Y); g.lineTo(X, Y + 36); g.lineTo(X - 36, Y); g.closePath(); g.fill(); } g.restore();
}
const KEEP = new WeakMap();
export function northGlass(ctx) {
  let m = KEEP.get(ctx); if (m) return m; const k = shared(ctx).phone ? 0.5 : 1, hall = (map, uvm) => crisp(ctx, 'hall', { map, uvm, cell: 'loz', piece: 0.05, tilt: 0.12, gain: 1.9, inlay: 1, tint: '#eff0f3' }), h = NB.y1 - NB.y0;
  m = { net: hall(baySheet(false, k), [SOUTH.bs, h]), rows: hall(baySheet(true, k), [SOUTH.bs, h]), pier: hall(pierSheet(k), [NB.pier, SOUTH.cap[0] - SOUTH.dado]), named: hall(pierSheet(k, true), [NB.pier, SOUTH.cap[0] - SOUTH.dado]) }; for (const [n, v] of Object.entries(m)) v.name = 'hall-north-' + n; KEEP.set(ctx, m); return m;
}
export function build(ctx) { return northGlass(ctx).net; }
