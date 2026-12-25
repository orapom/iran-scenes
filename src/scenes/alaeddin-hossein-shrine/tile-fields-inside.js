// The tile inside the side iwans and their upper galleries (photo c2017-4 at 8320 px, bl18), field by field, darker and bluer than the
// faces outside. The iwan's back wall: see iwanBack; its vault: iwan-vault.js; its arch's underside: iwan-jamb.js. The galleries: dark panels
// of golden scrolls round a turquoise medallion, rows of white dots along the edges, a green field with a golden drop over the door.
import { rng } from '../../tex.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts, vase } from '../../lib/shrine/ornament.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { flower } from './tile-fields.js';
import { spiral } from './tile-fields-side.js';
import { disc, khatai, lotus, ring, rosette } from './khatai.js';
import { withWords } from './written.js';
import { draw } from '../../lib/script/ink.js';
import SALAM from './letters/salam-door.js';
import { nameLines } from './medallions.js';
import { canvas, tex } from './sheets.js';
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
function strewn(P, r, L, o) { const { g } = P, one = o.petal, R = rng(o.seed), S = []; g.save(); path(P, L); g.clip(); P.fill(r, o.ground); arab(P, r, { ground: o.ground, line: o.stem, cols: o.cols, rep: 0.42, weight: 0.6, grid: false }); for (let i = 0; i < 9000 && S.length < o.n; i++) { const x = r.x0 + R() * (r.x1 - r.x0), y = r.y0 + R() * (r.y1 - r.y0), q = one ? 0.0145 + R() * 0.004 : 0.022 + R() * 0.03; if (S.every(([a, b, p]) => Math.hypot(a - x, b - y) > (p + q) * (one ? 2.1 : 1.5))) S.push([x, y, q]); } S.forEach(([x, y, q], i) => flower(P, x, y, q, one ? 6 : i % 3 ? 5 : 4, one || (i % 7 === 0 ? GOLD : i % 4 === 0 ? '#9a9ec0' : IV), o.eye || (i % 2 ? '#7a4a68' : '#c08a3a'), i)); g.restore(); }
export const IWAN = { w: 5.36, h: 10.1, win: { w: 1.5, y0: 5.16, spring: 6.9, apex: 7.75 }, door: { w: 2.2, y0: 0.02, spring: 2.7, apex: 3.7 } };
// the back wall field by field after v-jKi5c-126.4 (brightened), c2017-4 and bl18: a green strip on either side with a yellow crest, a drop, a rosy cartouche and a navy sun; between them the door's pale green field with two
// cream rosettes (writing in them, not legible: plain scrolls), the long cartouche, and over it the plum lunette with the pierced window and two golden vases; green corners with small arched panels
export function iwanBack(k = 1) {
  const { w, h } = IWAN, P = tilePainter({ W: Math.round(1180 * k), H: Math.round(2224 * k), w, h, seed: 81 }), R = P.rect, c = w / 2, A = (o, e = 0) => arch({ ...o, x: c, w: o.w + 2 * e, y0: o.y0 - (o.y0 > 1 ? e : 0), apex: o.apex + e * 1.2 }, 14), g = P.g, u = P.X(1), INK = '#16343a', e0 = 0.92;
  const FL = [['#e9e4d4', '#c9a04a', '#7a3a44'], ['#d8b85a', '#e9e4d4', '#7a3a44'], ['#c98a86', '#e9e4d4', '#4a2a44']], G = (o) => ({ ground: '#3b7a70', stem: '#1d4a4c', stem2: '#7fb4a4', leaves: ['#1d4a4c', '#8fc0ae', '#c9b05a'], flowers: FL, line: INK, shade: true, f: 0.024, w: 0.008, rad: [0.06, 0.18], gap: 0.075, sym: 'x', ...o }), YL = { ground: '#c4a640', stem: '#5a4420', leaves: ['#5a4420', '#efe9da'], flowers: [['#efe9da', '#3f8a86', '#8a3f4a']], line: '#4a3420', rad: [0.04, 0.1], f: 0.018, sym: 'x', grid: false };
  P.fill(R(0, 0, w, h), '#3b7a70'); khatai(P, R(0, 5.05, w, h), G({ seed: 41, ground: '#33706a', rad: [0.07, 0.2] }));
  // corners: two small arched panels side by side, each with a vase
  for (const s of [-1, 1]) for (const q of [0, 1]) { const x = c + s * (1.98 + q * 0.4), o = arch({ x, w: 0.34, y0: 5.2, spring: 5.85, apex: 6.08 }, 8); P.fill(R(0, 5, w, 7), '#2c3148', o); vase(P, x, 5.24, 0.5, { col: IV, cols: [IV, GOLD, '#c88a86'], stem: '#7fa89a' }); stroke(P, [...o, o[0]], 0.022, IV); }
  for (const s of [-1, 1]) for (const [dx, y, r] of [[2.2, 6.55, 0.13], [1.75, 7.6, 0.13], [1.95, 7.1, 0.09], [0.95, 8.7, 0.12]]) { ring(P, c + s * dx, y, r * 0.5, r, 8, IV, INK); rosette(g, P.X(c + s * dx), P.Y(y), r * 0.6 * u, 8, FL[1], INK); }
  const lun = arch({ x: c, w: 3.52, y0: 5.1, spring: 6.7, apex: 8.55 }, 16); strewn(P, R(0, 5, w, h), lun, { ground: '#3a2836', stem: '#6d8a78', cols: ['#7a5a68', '#8a7a58', '#5a7a7c'], seed: 5, n: 560 }); stroke(P, [...lun, lun[0]], 0.1, '#6fa89a'); stroke(P, [...lun, lun[0]], 0.03, INK);
  for (const s of [-1, 1]) { const x = c + s * 1.28; vase(P, x, 5.18, 1.05, { col: GOLD, cols: [GOLD, IV, '#c88a5a'], stem: '#a9c0a4' }); flower(P, c + s * 0.98, 7.55, 0.1, 8, GOLD, '#f0e2b0', 1); } flower(P, c, 8.15, 0.13, 8, GOLD, '#f0e2b0', 2);
  stroke(P, [...A(IWAN.win, 0.1), A(IWAN.win, 0.1)[0]], 0.12, '#7fb0a0'); stroke(P, [...A(IWAN.win, 0.14), A(IWAN.win, 0.14)[0]], 0.02, INK);
  // the long cartouche between two yellow ends
  khatai(P, R(e0, 4.54, w - e0, 5.04), { ...YL, seed: 9 }); { const L = [], x0 = e0 + 0.34, x1 = w - x0, ym = 4.79, hh = 0.19; for (let i = 0; i <= 20; i++) { const t = -Math.PI / 2 + i / 20 * Math.PI, q = 1 + 0.12 * Math.abs(Math.sin(t * 3)); L.push([x1 + Math.cos(t) * 0.17 * q, ym + Math.sin(t) * hh]); } for (let i = 0; i <= 20; i++) { const t = Math.PI / 2 + i / 20 * Math.PI, q = 1 + 0.12 * Math.abs(Math.sin(t * 3)); L.push([x0 + Math.cos(t) * 0.17 * q, ym + Math.sin(t) * hh]); } strewn(P, R(e0, 4.5, w - e0, 5.08), L, { ground: '#252c5a', stem: '#4b7d87', cols: ['#4b7d87', '#5d8f96'], petal: '#a9b0c4', eye: '#8f4649', seed: 9, n: 105 }); stroke(P, [...L, L[0]], 0.02, IV); }
  // the door's field
  khatai(P, R(e0, 1.1, w - e0, 4.48), G({ seed: 43, ground: '#62a08f', stem: '#2c6660', stem2: '#c9d8c0', leaves: ['#2c6660', '#dfe4d0'] })); for (const s of [-1, 1]) { const x = c + s * 1.32, y = 3.86; disc(P, x, y, 0.3, '#ddd6b8', '#2c6660', { n: 14, w: 0.014 }); shamsa(P, x, y, 0.24, 0.24, { ground: '#e6e0c6', line: '#a08a4a', cols: ['#8a6a3a', '#c9a04a'], edge: '#b49a5a', n: 10, rep: 0.16, w: 0.01 }); }
  // the two strips
  for (const s of [-1, 1]) { const x0 = s < 0 ? 0.1 : w - e0 + 0.06, x1 = x0 + e0 - 0.16, x = (x0 + x1) / 2, q = 0.38; khatai(P, R(x0, 1.1, x1, 5.0), G({ seed: 45 + s, ground: '#4a8c7e' })); const cr = [[x0, 5.0]]; for (let i = 0; i <= 24; i++) { const t = i / 24, a = Math.PI * t; cr.push([x0 + (x1 - x0) * t, 4.86 - 0.72 * Math.pow(Math.abs(Math.cos(a)), 3) + 0.03 * Math.sin(a * 9)]); } cr.push([x1, 5.0]); khatai(P, R(x0, 4.0, x1, 5.0), { ...YL, pts: cr, seed: 4 }); stroke(P, cr.slice(1, -1), 0.02, IV);
    lotus(g, P.X(x), P.Y(4.5), 0.1 * u, 0, FL[0], INK); lotus(g, P.X(x), P.Y(4.27), 0.075 * u, Math.PI, FL[2], INK); { const o = shamsaPts(x, 3.92, 0.2, 0.1, 6); P.fill(R(x0, 3.5, x1, 4.4), '#7a4a4e', o); P.outline(o, IV, 0.014); }
    ring(P, x, 3.1, 0.24, 0.36, 22, IV, INK, { fat: 0.6 }); disc(P, x, 3.1, 0.27, '#2a2244', IV, { w: 0.012 }); ring(P, x, 3.1, 0.02, 0.1, 8, IV, null, { fat: 0.6 }); ring(P, x, 1.9, 0.12, 0.24, 14, IV, INK, { fat: 0.8 }); rosette(g, P.X(x), P.Y(1.9), 0.14 * u, 10, FL[1], INK); void q; }
  // the turquoise mouldings between the fields
  for (const y of [5.06, 4.5]) { P.fill(R(0, y - 0.03, w, y + 0.03), '#6fa89a'); P.fill(R(0, y - 0.006, w, y + 0.006), INK); } for (const x of [0.05, e0 - 0.03, w - e0 + 0.03, w - 0.05]) { P.fill(R(x - 0.035, 1.1, x + 0.035, 5.06), '#6fa89a'); P.fill(R(x - 0.007, 1.1, x + 0.007, 5.06), INK); }
  stroke(P, A(IWAN.door, 0.16), 0.24, '#2f6a62'); stroke(P, A(IWAN.door, 0.27), 0.03, '#a9d0c0'); stroke(P, A(IWAN.door, 0.13), 0.02, '#a9d0c0'); return tex(P.cv, false);
}
// the greeting in that panel, one line of ochre nastaliq drawn stroke by stroke after the original (4996-1 of the shrine's channel; letters/salam-door.draw, read back blind), cut out so that the panel's flowers stand between
// the letters; WORDS metres. On the east face only: the other iwan's panel has the same words in another drawing (336-1).
export const WORDS = [3.5, 0.35];
export function iwanWords(k = 1) { const W = Math.round(4096 * Math.max(0.5, k)), H = Math.round(W / 10), [c, g] = canvas(W, H), T = nameLines(SALAM), l = T.LINES['salam-door']; draw(g, T, 'salam-door', 0, 0, W, H, { ink: '#ecd9b9' }); void l; const t = tex(c, false); t.anisotropy = 8; return t; }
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
