// The glaze of the side iwans' net vaults (iwan-net.js), one half of it, unrolled round the middle: x to the side, up the sheet toward the back wall. After hel-52451514619 (45 mm, every cell legible), west; the east
// one by c2017-4 in its net, its cells filled in the west one's manner (that photo is too dark to tell more). From the middle out: a grey disc, navy spears with a brown line, twenty white palmettes, navy ones with
// golden vines, golden ones; then the cells between turquoise ribs, each edged black and cream: small ones with a bud, white blossoms, square golden ones, long white arabesques among sprigs, great golden ones.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { KINDS, SHEET, cells, flat, node, rim } from './iwan-net.js';
import { khatai } from './khatai.js';
import { bloom, dot, leaf, lobed, poly } from './side-motifs.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-net-sheet', name: { fa: 'کاشی کاربندی ایوان‌های کناری', en: "Tile of the side iwans' net vaults" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 4.3, d: 0, h: 6.15 },
  sources: ['reference photos hel-52451514619, hel-52450721102, c2017-4 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-vaults-pass-29'], budget: { tris: 0, textures: 2 },
};
export const C = { teal: '#37807d', rib: '#5fa79c', black: '#15181c', cream: '#ece2d0', navy: '#141a4c', gold: '#dcae3c', brown: '#7a4426', red: '#c4452e', blue: '#5b9fc4', grey: '#b9bcbc' };
const TAU = Math.PI * 2;
export const FIELD = { ground: C.teal, stem: '#1d2654', stem2: '#6fb3a8', leaves: ['#1d2654', '#8a5a34', '#dcae3c', '#ece2d0'], flowers: [[C.cream, C.red, '#1d2654'], [C.cream, C.brown, C.gold], ['#6a4a3a', C.gold, C.cream], [C.gold, C.red, C.cream]], line: '#1a2030', shade: true, grid: false };
// a cartouche of four or two lobed sides with a point at each end, a split leaf on either side of its heart
export function cartouche(g, x, y, a, b, rot, [out, line, heart, eye], q = 1.5) {
  g.save(); g.translate(x, y); g.rotate(rot); poly(g, lobed(0, 0, a * 1.07, b * 1.05, { n: 2, d: 0.2, p: q, tip: 0.18 }), line); poly(g, lobed(0, 0, a, b, { n: 2, d: 0.2, p: q, tip: 0.18 }), out); poly(g, lobed(0, 0, a * 0.5, b * 0.52, { n: 2, d: 0.16, p: 1.35, tip: 0.2 }), line); poly(g, lobed(0, 0, a * 0.42, b * 0.45, { n: 2, d: 0.16, p: 1.35, tip: 0.2 }), heart);
  g.strokeStyle = line; g.lineWidth = a * 0.075; g.lineCap = 'round'; for (const s of [-1, 1]) for (const t of [-1, 1]) { g.beginPath(); g.moveTo(0, t * b * 0.82); g.bezierCurveTo(s * a * 0.45, t * b * 0.75, s * a * 0.2, t * b * 0.52, s * a * 0.55, t * b * 0.42); g.bezierCurveTo(s * a * 0.85, t * b * 0.34, s * a * 0.8, t * b * 0.12, s * a * 0.6, t * b * 0.16); g.stroke(); leaf(g, s * a * 0.12, t * b * 0.12, b * 0.26, s > 0 ? t * 1.1 : Math.PI - t * 1.1, line); } bloom(g, 0, 0, a * 0.2, 4, eye, line); g.restore();
}
// the long white arabesque of the outer cells: a palmette on two curled leaves over a smaller one turned about
export function arabesque(g, x, y, a, b, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); const half = (s) => { const q = (P) => P.map(([u, v]) => [s * u * a, v * b]); g.beginPath(); const m = q([[0, 1], [0.18, 0.72], [0.62, 0.86], [0.72, 0.52], [0.95, 0.44], [0.9, 0.12], [0.55, 0.16], [0.42, 0.02], [0.72, -0.2], [0.5, -0.46], [0.3, -0.4], [0.34, -0.62], [0.12, -0.7], [0, -0.98]]); g.moveTo(...m[0]); for (let i = 1; i < m.length - 1; i += 1) { const c = [(m[i][0] + m[i + 1][0]) / 2, (m[i][1] + m[i + 1][1]) / 2]; g.quadraticCurveTo(...m[i], ...c); } g.lineTo(...m[m.length - 1]); g.lineTo(0, 1 * b); g.closePath(); };
  for (const s of [-1, 1]) { half(s); g.strokeStyle = C.brown; g.lineWidth = 0.022; g.lineJoin = 'round'; g.stroke(); } for (const s of [-1, 1]) { half(s); g.fillStyle = C.cream; g.fill(); } poly(g, lobed(0, b * 0.3, a * 0.3, b * 0.24, { n: 2, d: 0.2, p: 1.4 }), C.brown); poly(g, lobed(0, b * 0.3, a * 0.22, b * 0.18, { n: 2, d: 0.2, p: 1.4 }), C.rib); poly(g, lobed(0, -b * 0.32, a * 0.18, b * 0.13, { n: 2, d: 0.2, p: 1.4 }), C.brown); g.strokeStyle = C.brown; g.lineWidth = 0.007; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * a * 0.1, b * 0.02); g.quadraticCurveTo(s * a * 0.5, b * 0.1, s * a * 0.55, b * 0.4); g.stroke(); } g.restore();
}
// thin tendrils out of a cell's middle, leaves by turns on either side, a bud or blossom at their ends and in the gaps
function sprig(g, R, x, y, r, o) { const n = o.n, F = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, s = i % 2 ? 1 : -1, P = []; for (let j = 0; j <= 14; j++) { const t = j / 14, b = a + s * 1.1 * t * t, q = r * (0.3 + 0.8 * t); P.push([x + Math.cos(b) * q, y + Math.sin(b) * q]); } g.strokeStyle = o.stem; g.lineWidth = 0.0075; g.lineCap = 'round'; g.beginPath(); P.forEach(([p, q], j) => g[j ? 'lineTo' : 'moveTo'](p, q)); g.stroke(); for (let j = 3; j < 14; j += 2) { const [p, q] = P[j], d = Math.atan2(P[j][1] - P[j - 1][1], P[j][0] - P[j - 1][0]); leaf(g, p, q, 0.042, d + (j % 4 < 2 ? 0.9 : -0.9), o.leaf[j % o.leaf.length]); } F.push(P[14], P[8]); }
  for (let i = 0; i < 200; i++) { const a = R() * TAU, q = r * (0.35 + 0.9 * R()), p = [x + Math.cos(a) * q, y + Math.sin(a) * q]; if (F.some((f) => Math.hypot(f[0] - p[0], f[1] - p[1]) < 0.085)) continue; F.push(p); } F.forEach(([p, q], i) => { const [c, h, k] = o.buds[i % o.buds.length]; bloom(g, p, q, k * (0.85 + R() * 0.3), i % 3 ? 5 : 6, c, h); }); }
const BUD = { cream: [C.cream, C.red, 0.024], navy: ['#1d2654', C.cream, 0.022], gold: [C.gold, C.red, 0.022], brown: ['#6a4a3a', C.cream, 0.024], sky: [C.blue, C.cream, 0.02] };
export function netSheet(kind, k = 1) {
  const K = KINDS[kind], w = SHEET.x1, h = SHEET.z1 - SHEET.z0, u = 270 * k, P = tilePainter({ W: Math.round(w * u), H: Math.round(h * u), w, h, seed: 5 }), { g } = P, R = P.R || Math.random;
  khatai(P, P.rect(0, 0, w, h), { ...FIELD, rad: [0.07, 0.3], f: 0.034, w: 0.013, gap: 0.09, seed: kind === 'west' ? 44 : 45, sym: '' });
  g.save(); g.setTransform(P.X(1), 0, 0, -P.X(1), 0, P.Y(-SHEET.z0)); g.lineJoin = 'round';
  const edge = (A, B, n = 8) => Array.from({ length: n }, (_, i) => flat([A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n])), ring = (L) => L.flatMap((p, i) => edge(p, L[(i + 1) % L.length])), trace = (L) => { g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); }, seed = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); void R;
  const ribs = (L, f = 1) => { for (const [c, q] of [[C.cream, 0.2], [C.black, 0.165], [C.rib, 0.105]]) { trace(L); g.closePath(); g.strokeStyle = c; g.lineWidth = q * f; g.stroke(); } trace(L); g.closePath(); g.strokeStyle = '#2f6d66'; g.lineWidth = 0.006; g.stroke(); };
  for (const c of cells(K)) { const L = ring(c.P), at = flat(node(K, c.j, c.k)), an = Math.atan2(at[1], at[0]) - Math.PI / 2, m = L.reduce((a, p) => [a[0] + p[0] / L.length, a[1] + p[1] / L.length], [0, 0]), wide = Math.min(...L.map((p) => Math.hypot(p[0] - m[0], p[1] - m[1]))), kd = kind === 'west' ? c.kind : c.kind + 1; g.save(); trace(L); g.closePath(); g.clip(); 
    if (kd < 4) { trace(L); g.fillStyle = C.teal; g.fill(); } const [x, y] = m;
    if (kd === 0) { sprig(g, seed, x, y, wide * 1.3, { n: 4, stem: '#1d2654', leaf: ['#1d2654', C.brown], buds: [BUD.cream, BUD.brown] }); cartouche(g, x, y, wide * 0.3, wide * 0.4, an, [C.cream, C.brown, C.rib, C.cream]); }
    else if (kd === 1) { sprig(g, seed, x, y, wide * 1.6, { n: 6, stem: '#1d2654', leaf: ['#1d2654', C.cream], buds: [BUD.navy, BUD.cream] }); bloom(g, x, y, wide * 0.42, 8, C.cream, C.red); bloom(g, x, y, wide * 0.2, 5, C.gold, C.navy); }
    else if (kd === 2) { sprig(g, seed, x, y, wide * 1.7, { n: 7, stem: '#1d2654', leaf: [C.brown, '#1d2654', C.gold], buds: [BUD.cream, BUD.brown, BUD.navy, BUD.gold] }); cartouche(g, x, y, wide * 0.52, wide * 0.6, an, [C.gold, C.black, C.navy, C.blue]); }
    else if (kd === 3) { sprig(g, seed, x, y, wide * 2.3, { n: 10, stem: C.cream, leaf: [C.cream, C.cream, '#8fc0b4'], buds: [BUD.navy, BUD.navy, BUD.brown] }); arabesque(g, x, y, wide * 0.56, wide * 1.12, an); }
    else { for (const [a, b, r, i] of [[0, 0.62, 0.05, 0], [0.24, 0.3, 0.055, 1], [-0.24, 0.3, 0.055, 1], [0.26, -0.32, 0.05, 2], [-0.26, -0.32, 0.05, 2], [0, -0.72, 0.055, 0], [0, 0.95, 0.04, 2]]) { const px = at[0] + Math.cos(an) * a - Math.sin(an) * b, py = at[1] + Math.sin(an) * a + Math.cos(an) * b; bloom(g, px, py, r, i === 1 ? 5 : 8, i === 2 ? C.gold : C.cream, i ? C.red : C.brown); } cartouche(g, at[0], at[1], 0.2, 0.26, an, [C.gold, C.brown, C.blue, C.navy]); }
    ribs(L, c.j < 4 ? 0.66 : 0.82); g.restore(); }
  // the fields over window and walls keep their scrolls; their ribs, and a white and golden shield near the tip
  const tip = node(K, K.m * 2, 0), post = [K.d, 2.89]; for (const T of [[tip, post], [[tip[1], tip[0]], [2.91, K.d]], [[tip[1], tip[0]], [2.91, -K.d]], [[K.d, K.d], post], [[K.d, K.d], [2.91, K.d]]]) { const L = [...edge(...T, 24), flat(T[1])]; for (const [c, q] of [[C.cream, 0.19], [C.black, 0.16], [C.rib, 0.105]]) { trace(L); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } }
  for (const [x, y, r] of [[0, tip[1] + 0.72, 0], [tip[1] + 0.72, 0, Math.PI / 2]]) { const [a, b] = flat([x, y]); cartouche(g, a, b, 0.25, 0.31, r, [C.gold, C.brown, C.cream, C.cream]); cartouche(g, a, b, 0.225, 0.28, r, [C.cream, C.brown, C.rib, C.navy]); }
  // the flower in the middle
  { const E = rim(K).flatMap((p, i, a) => (a[i + 1] ? edge(p, a[i + 1], 4) : [flat(p)])), n = 20, D = K.d * (kind === 'west' ? 1.02 : 0.88); g.save(); trace([[0, E[0][1]], ...E, [0, E[E.length - 1][1]]]); g.closePath(); g.clip(); trace([[0, E[0][1]], ...E, [0, E[E.length - 1][1]]]); g.closePath(); g.fillStyle = C.teal; g.fill(); const f = D / 1.5, pol = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
    for (let i = 0; i <= n * 7; i++) { const a = i / (n * 7) * Math.PI; for (const r of [1.62, 1.28, 0.98, 0.8]) { const [x, y] = pol((r + 0.05 * Math.sin(i * 2.4)) * f, a * 1.0); if (i % 2) leaf(g, x, y, 0.05, i * 1.7, i % 4 === 1 ? '#1d2654' : C.brown); else dot(g, x, y, 0.012, i % 4 ? C.cream : C.red); } }
    for (let i = 0; i <= n / 2; i++) { const a = i / n * TAU, b = (i + 0.5) / n * TAU, L = (r, t, s, col, half) => { const [x, y] = pol(r * f, t); cartouche(g, x, y, s * half * 1.12 * f, s * 1.08 * f, -t, col, 1.18); };
      { const [x, y] = pol(1.79 * f, b); bloom(g, x, y, 0.04, 5, C.cream, C.red); } { const [x, y] = pol(1.24 * f, b); bloom(g, x, y, 0.032, 5, C.cream, C.red); }
      L(1.52, a, 0.2, [C.gold, C.brown, C.gold, C.cream], 0.68); L(1.08, a, 0.2, [C.navy, C.black, C.navy, C.gold], 0.62); { const [x, y] = pol(1.08 * f, a); g.save(); g.translate(x, y); g.rotate(-a); g.strokeStyle = C.gold; g.lineWidth = 0.016; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.17 * f); g.bezierCurveTo(s * 0.12 * f, 0.08 * f, -s * 0.05 * f, 0.02 * f, s * 0.08 * f, -0.03 * f); g.bezierCurveTo(s * 0.12 * f, -0.08 * f, s * 0.02 * f, -0.1 * f, 0, -0.17 * f); g.stroke(); } bloom(g, 0, 0, 0.03, 4, C.gold, C.navy); g.restore(); }
      L(0.7, a, 0.13, [C.cream, C.black, C.rib, C.navy], 0.72);
      { g.save(); g.rotate(-b); poly(g, [[-0.07 * f, 0.26 * f], [-0.055 * f, 0.44 * f], [-0.075 * f, 0.48 * f], [0, 0.62 * f], [0.075 * f, 0.48 * f], [0.055 * f, 0.44 * f], [0.07 * f, 0.26 * f]], C.navy, C.brown, 0.012); g.restore(); g.save(); g.rotate(-a); poly(g, [[-0.03 * f, 0.36 * f], [0, 0.47 * f], [0.03 * f, 0.36 * f], [0, 0.3 * f]], C.cream); g.restore(); } }
    dot(g, 0, 0, 0.27 * f, C.navy); dot(g, 0, 0, 0.25 * f, C.grey); dot(g, 0, 0, 0.03, C.black);
    for (const [c, q] of [[C.cream, 0.12], [C.black, 0.1], [C.rib, 0.07]]) { trace(E); g.strokeStyle = c; g.lineWidth = q; g.stroke(); } g.restore(); }
  g.restore(); return P.texture(false);
}
export function build(ctx) { return shared(ctx).M.iwanNetW; }
