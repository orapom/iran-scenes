// The tile inside the side iwans and their upper galleries (photo c2017-4 at 8320 px, bl18), field by field, darker and bluer than the
// faces outside. The iwan's back wall: small white flowers strewn on plum, golden vases and roses beside the pierced window, a dark
// panel with «السّلام علیک» and «السّلام» (the words between hang behind the chandelier: left out), and green corners with white and gold
// leaves and two rosettes over the door. Its jamb: a navy band of white scrolls between green guards. The galleries: dark panels
// of golden scrolls round a turquoise medallion, rows of white dots along the edges, a green field with a golden drop over the door.
import { rng } from '../../tex.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts, vase } from '../../lib/shrine/ornament.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { flower } from './tile-fields.js';
import { spiral } from './tile-fields-side.js';
import { canvas, line, tex } from './sheets.js';
import { GLYPHS, TEXTS } from './letters/side.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tile-fields-inside', name: { fa: 'کاشی درون ایوان‌ها و غرفه‌های کناری', en: 'Tile inside the side iwans and galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 5.36, d: 0.02, h: 10.1 },
  sources: ['reference photos c2017-4, bl18 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
  budget: { tris: 0, textures: 6 },
};
const GOLD = '#d9b050', IV = '#e8e4d8', path = (P, L) => { P.g.beginPath(); L.forEach(([x, y], i) => P.g[i ? 'lineTo' : 'moveTo'](P.X(x), P.Y(y))); P.g.closePath(); };
const stroke = (P, L, w, col, dash) => { const { g, X, Y } = P, u = X(1) - X(0); g.save(); g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); g.lineJoin = 'round'; if (dash) { g.lineCap = 'round'; g.setLineDash([0.01, dash * u]); } g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); g.restore(); };
// small flowers strewn evenly over a rectangle, clipped to an outline
function strewn(P, r, L, o) { const { g } = P, R = rng(o.seed), S = []; g.save(); path(P, L); g.clip(); P.fill(r, o.ground); arab(P, r, { ground: o.ground, line: o.stem, cols: o.cols, rep: 0.42, weight: 0.6, grid: false }); for (let i = 0; i < 9000 && S.length < o.n; i++) { const x = r.x0 + R() * (r.x1 - r.x0), y = r.y0 + R() * (r.y1 - r.y0), q = 0.022 + R() * 0.03; if (S.every(([a, b, p]) => Math.hypot(a - x, b - y) > (p + q) * 1.5)) S.push([x, y, q]); } S.forEach(([x, y, q], i) => flower(P, x, y, q, i % 3 ? 5 : 4, i % 7 === 0 ? GOLD : i % 4 === 0 ? '#9a9ec0' : IV, i % 2 ? '#7a4a68' : '#c08a3a', i)); g.restore(); }
export const IWAN = { w: 5.36, h: 10.1, win: { w: 1.7, y0: 5.4, spring: 6.9, apex: 7.9 }, door: { w: 2.2, y0: 0.02, spring: 2.7, apex: 3.7 } };
export function iwanBack(k = 1) {
  const { w, h } = IWAN, P = tilePainter({ W: Math.round(1024 * k), H: Math.round(1930 * k), w, h, seed: 81 }), R = P.rect, c = w / 2, A = (o, e = 0) => arch({ ...o, x: c, w: o.w + 2 * e, y0: o.y0 - (o.y0 > 1 ? e : 0), apex: o.apex + e * 1.2 }, 14);
  P.fill(R(0, 0, w, h), '#27404c');
  const lun = arch({ x: c, w: w - 0.3, y0: 5.12, spring: 7.0, apex: 9.9 }, 16); arab(P, R(0, 5, w, h), { ground: '#2c4854', line: '#5f8088', cols: ['#b8b8a0', '#8a7a50', '#4a7a8c'], rep: 0.5, weight: 0.8, grid: false }); strewn(P, R(0, 5, w, h), lun, { ground: '#322e4a', stem: '#4c4866', cols: ['#5a5478', '#6a5a70', '#4a5684'], seed: 5, n: 620 }); stroke(P, lun, 0.05, '#4a7480'); stroke(P, lun, 0.022, IV, 0.06);
  for (const s of [-1, 1]) { vase(P, c + s * 1.62, 5.2, 1.0, { col: GOLD, cols: [GOLD, IV, '#c88a5a'], stem: '#a08848' }); flower(P, c + s * 1.36, 7.6, 0.13, 8, GOLD, '#f0e2b0', 1); } flower(P, c, 8.5, 0.17, 8, GOLD, '#f0e2b0', 2);
  stroke(P, [...A(IWAN.win, 0.16), A(IWAN.win, 0.16)[0]], 0.09, '#54808a'); stroke(P, A(IWAN.win, 0.08), 0.1, '#c8c8b0'); stroke(P, A(IWAN.win, 0.08), 0.05, '#4a7480', 0.1);
  // the dark panel with its two legible words
  P.fill(R(0.14, 4.5, w - 0.14, 5.08), '#54808a'); arab(P, R(0.18, 4.54, w - 0.18, 5.04), { ground: '#8a7a58', line: '#c8b890', cols: ['#a8605a', IV], rep: 0.3, weight: 0.8, grid: false }); const q = 0.25, cart = [[0.75, 4.79], [1.0, 5.0], [w - 1.0, 5.0], [w - 0.75, 4.79], [w - 1.0, 4.58], [1.0, 4.58]]; strewn(P, R(0.7, 4.5, w - 0.7, 5.08), cart, { ground: '#1c1e34', stem: '#2f3454', cols: ['#3a4064', '#4a5078'], seed: 9, n: 260 }); void q; stroke(P, [...cart, cart[0]], 0.025, '#a8b0a0');
  // the door's corners
  arab(P, R(0.14, 1.1, w - 0.14, 4.42), { ground: '#35606a', line: '#6f989a', line2: '#274c58', cols: ['#d8dcc8', '#4a7a88', '#8aa8a0'], rep: 0.62, weight: 0.8, grid: false }); stroke(P, [[0.14, 1.1], [0.14, 4.42], [w - 0.14, 4.42], [w - 0.14, 1.1]], 0.05, '#6f989a');
  for (const s of [-1, 1]) { const x = c + s * 1.95, y = 3.82; shamsa(P, x, y, 0.3, 0.3, { ground: '#a8b8b0', line: '#54707c', cols: [IV, '#7a5a78'], edge: IV, n: 10, rep: 0.2, w: 0.02 }); flower(P, x, y, 0.1, 8, IV, '#7a4a68', 3); [[1.5, 4.15, 0.14, 1], [1.1, 3.98, 0.13, 2], [0.72, 4.2, 0.12, 0], [2.35, 3.2, 0.16, 2], [2.3, 2.5, 0.17, 1], [1.75, 3.2, 0.13, 4], [2.36, 4.2, 0.1, 3], [1.5, 2.9, 0.1, 5]].forEach(([dx, yy, r, a]) => spiral(P, c + s * dx, yy, r, s > 0 ? a : Math.PI - a, s * (a % 2 ? 1 : -1), 0.02, a % 2 ? IV : '#dcc070', '#a8606a', '#24444e')); }
  stroke(P, A(IWAN.door, 0.2), 0.16, '#24464f'); stroke(P, A(IWAN.door, 0.2), 0.03, '#8fb0ac'); return tex(P.cv, false);
}
// the two words of that panel, 5.36 x 0.4 m, cut out: they lie over it on the east face only (the west iwan is on no near photo)
export function iwanWords(k = 1) { const W = Math.round(1024 * k), H = Math.round(76 * k), u = W / IWAN.w, [c, g] = canvas(W, H); for (const [t, xr] of [['alayk', IWAN.w - 0.98], ['assalam', 1.62]]) { const r = TEXTS[t][0], em = 0.2 * u; line(g, r, xr * u - r.w * em / 1000, xr * u, H * 0.72, em, '#f2ead0', 1.1, 26, GLYPHS); } return tex(c, false); }
export function jambSheet(k = 1) {   // across: the wall's thickness 0.9 m; along: 1.8 m a repeat
  const P = tilePainter({ W: Math.round(256 * k), H: Math.round(512 * k), w: 0.9, h: 1.8, seed: 82 }), R = P.rect; P.fill(R(0, 0, 0.9, 1.8), '#3d5f66'); for (const [a, b] of [[0.03, 0.24], [0.66, 0.87]]) { arab(P, R(a, 0, b, 1.8), { ground: '#44707a', line: '#8fb0ac', cols: ['#d8dcc8', '#c8a050'], rep: 0.3, weight: 0.8, grid: false }); for (const y of [0.45, 1.35]) shamsa(P, (a + b) / 2, y, 0.065, 0.12, { ground: '#e0e2d8', line: '#54808a', edge: '#28444e', n: 4, rep: 0.12, w: 0.012 }); }
  arab(P, R(0.26, 0, 0.64, 1.8), { ground: '#1f2350', line: '#e6e6e0', line2: '#5a62a0', cols: ['#e6e6e0', '#8088b8', '#e6e6e0'], rep: 0.225, weight: 1.5, grid: false }); for (const x of [0.25, 0.65]) stroke(P, [[x, 0], [x, 1.8]], 0.016, IV); return P.texture(true);
}
export function iwanVault(k = 1) {   // 2.4 m a repeat: a net of thin crossing ribs over flowers on dark green
  const S = Math.round(640 * k), P = tilePainter({ W: S, H: S, w: 2.4, h: 2.4, seed: 83 }), R = P.rect; arab(P, R(0, 0, 2.4, 2.4), { ground: '#274450', line: '#4f7480', cols: ['#a8a890', '#8a7440', '#5a5a84'], rep: 0.6, weight: 0.8, grid: false }); for (const [x, y] of [[1.2, 1.2], [0, 0], [2.4, 0], [0, 2.4], [2.4, 2.4]]) shamsa(P, x, y, 0.2, 0.26, { ground: '#3d3a5c', line: '#c8c4b0', edge: '#8fa8a0', n: 6, rep: 0.2, w: 0.014 });
  for (const d of [-2.4, -1.2, 0, 1.2, 2.4]) for (const s of [1, -1]) { const L = s > 0 ? [[d, 0], [d + 2.4, 2.4]] : [[d, 2.4], [d + 2.4, 0]]; stroke(P, L, 0.045, '#16303a'); stroke(P, L, 0.014, '#8fb0ac'); } return P.texture(true);
}
export function iwanLattice(k = 1) {   // the pierced window, whole: jade tendrils, mirrored, the openings cut out
  const o = IWAN.win, h = o.apex - o.y0, W = Math.round(512 * k), H = Math.round(W * h / o.w), [c, g] = canvas(W, H), u = W / o.w; g.lineCap = 'round'; const R = rng(8), X = (x) => W / 2 + x * u, Y = (y) => H - y * u;
  for (const [w, col] of [[0.085, '#5d8a80'], [0.05, '#9fc0ae']]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = w * u; for (const s of [-1, 1]) { const L = (...p) => { g.beginPath(); g.moveTo(X(s * p[0]), Y(p[1])); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(X(s * p[i]), Y(p[i + 1]), X(s * p[i + 2]), Y(p[i + 3])); g.stroke(); }; for (const y of [0.0, 0.62, 1.24, 1.86]) { L(0, y, 0.42, y + 0.05, 0.4, y + 0.32, 0.36, y + 0.55, 0, y + 0.62); L(0.4, y + 0.3, 0.7, y + 0.28, 0.85, y + 0.5); L(0.4, y + 0.34, 0.62, y + 0.6, 0.85, y + 0.02); L(0, y + 0.31, 0.2, y + 0.16, 0.24, y + 0.34, 0.2, y + 0.5, 0, y + 0.31); L(0.62, y + 0.05, 0.72, y + 0.2, 0.6, y + 0.22); } } for (const y of [0.31, 0.93, 1.55, 2.17]) { g.beginPath(); g.ellipse(X(0), Y(y), 0.075 * u, 0.13 * u, 0, 0, 7); g.fill(); } } void R;
  g.strokeStyle = '#9fc0ae'; g.lineWidth = 0.09 * u; g.strokeRect(0, 0, W, H); return tex(c, false);
}
export const GAL = { w: 3.36, h: 3.92, y0: 6.2, door: { w: 1.24, spring: 1.62, apex: 2.12 } };
export function galleryBack(k = 1) {
  const { w, h, door } = GAL, P = tilePainter({ W: Math.round(700 * k), H: Math.round(816 * k), w, h, seed: 84 }), R = P.rect, c = w / 2; arab(P, R(0, 0, w, h), { ground: '#2f525c', line: '#6a8c8c', cols: ['#c8c4a8', '#8a7440', '#4a7a8c'], rep: 0.5, weight: 0.8, grid: false });
  for (const s of [-1, 1]) { const x0 = c + s * 0.72, x1 = c + s * (w / 2), a = Math.min(x0, x1), b = Math.max(x0, x1), m = (a + b) / 2, r = R(a, 0, b, 2.75); P.fill(r, '#17171f'); P.g.save(); P.g.beginPath(); P.g.rect(P.X(a), P.Y(2.75), P.X(b) - P.X(a), P.Y(0) - P.Y(2.75)); P.g.clip(); arab(P, r, { ground: '#1b1c28', line: '#6a5430', cols: ['#8a6a38', '#50586a', '#7a4a38'], rep: 0.34, weight: 0.8, grid: false });
    for (const [dx, y, q, t] of [[0.22, 0.3, 0.17, 1], [0.24, 0.85, 0.16, 4], [0.24, 1.75, 0.17, 1], [0.22, 2.3, 0.17, 4], [0.08, 2.62, 0.1, 2], [0.08, 0.06, 0.09, 5]]) for (const e of [-1, 1]) spiral(P, m + e * dx, y, q, e > 0 ? t : Math.PI - t, e * (t % 2 ? 1 : -1), 0.024, '#b98d4c', '#a8503a', '#2a1c14'); shamsa(P, m, 1.3, 0.2, 0.42, { ground: '#4f8a88', line: '#d8d4b8', cols: [GOLD, '#a8503a'], edge: '#c8a050', n: 8, rep: 0.24, w: 0.018 }); P.g.restore(); stroke(P, [[x0, 0], [x0, 2.75]], 0.028, IV, 0.055); stroke(P, [[a, 2.75], [b, 2.75]], 0.022, IV, 0.055); }
  const tym = arch({ x: c, w: 1.4, y0: 0, spring: 1.75, apex: 2.95 }, 12); P.fill(R(0, 0, w, h), '#3d6a72', tym); arab(P, R(0, 0, w, h), { ground: '#3d6a72', line: '#8fb4ac', cols: ['#e8e4d8', GOLD, '#4a8a9c'], rep: 0.5, weight: 0.8, pts: tym, grid: false }); const drop = shamsaPts(c, 2.45, 0.1, 0.2, 6); P.fill(R(0, 0, w, h), '#b88a34', drop); P.outline(drop, '#f0e8c8', 0.014); stroke(P, tym, 0.028, IV, 0.055);
  for (const s of [-1, 1]) { shamsa(P, c + s * 0.62, 3.0, 0.13, 0.13, { ground: '#d8d4b8', line: '#7a5a78', edge: '#2a4a54', n: 6, rep: 0.14, w: 0.012 }); stroke(P, [[c + s * 1.62, 3.25], [c + s * 0.95, 2.95], [c + s * 0.4, 3.35], [c, 3.0]], 0.024, IV, 0.055); } P.fill(R(0, 0, w, h), '#c9a868', arch({ x: c, w: door.w + 0.2, y0: 0, spring: door.spring, apex: door.apex + 0.12 }, 12)); return tex(P.cv, false);
}
export function galleryVault(k = 1) { const S = Math.round(420 * k), P = tilePainter({ W: S, H: S, w: 1.2, h: 1.2, seed: 85 }), R = P.rect; arab(P, R(0, 0, 1.2, 1.2), { ground: '#1e2230', line: '#7a6a48', line2: '#3a4a5c', cols: ['#a88a50', '#8a4a38', '#5a7a80'], rep: 0.6, weight: 1.0, grid: false }); stroke(P, [[0, 0.3], [0.3, 0.6], [0.6, 0.3], [0.9, 0.6], [1.2, 0.3]], 0.02, IV, 0.05); return P.texture(true); }
export function build(ctx) { const C = shared(ctx); return tileMaterial(C.S, iwanBack(), null); }
