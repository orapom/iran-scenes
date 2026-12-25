// The tiles and the gold door of the great iwan's back wall, measured straight on (dh-gold-door, 248 px a metre): the wall's ten-fold star net, one rosette every 0.315 m
// in rows of 0.213 m, half a step on; its border of small flowers, 0.11 m; the window's field of six-sided rings in a zigzag edge; the marble's carved corners; the gilt leaves.
// The star net is not copied but constructed: ten-sided and bow-tie tiles laid edge to edge, from the middle of every edge two lines at 54 degrees.
import { arab, shamsa } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/door-wall', name: { fa: 'کاشی و درِ طلای ایوان بزرگ', en: "The great iwan's star tile and gold door" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.63, d: 0, h: 0.852 },
  sources: ['reference photos dh-gold-door, dh-door-enamel (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#surfaces'], budget: { tris: 0, textures: 6 },
};
const PI = Math.PI, NAVY = '#26255e';
export const STAR = { w: 0.63, h: 0.85, dx: 0.315, dy: 0.2125 };
const joints = (g, W, H, n, m, R) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(14,14,30,${-v * 0.22})` : `rgba(255,250,236,${v * 0.16})`; g.fillRect(i * W / n, j * H / m, W / n + 1, H / m + 1); } };
export function decagonTile(k = 1) {
  const S = Math.round(1150 * k), W = Math.round(STAR.w * S), H = Math.round(STAR.h * S), [c, g] = canvas(W, H), R = rng(29), ri = Math.hypot(STAR.dx / 2, STAR.dy) / 2, P = [];
  for (let j = -1; j <= 4; j++) for (let i = -1; i <= 2; i++) P.push([(i + (((j % 2) + 2) % 2) / 2) * STAR.dx, j * STAR.dy]); g.scale(W / STAR.w, H / STAR.h);
  const mid = (x, y, i, r = ri) => { const a = PI / 10 + i * PI / 5; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }, poly = (L, f) => { g.fillStyle = f; g.beginPath(); for (const q of L) g.lineTo(...q); g.closePath(); g.fill(); };
  g.fillStyle = '#dcd8e2'; g.fillRect(0, 0, STAR.w, STAR.h); const V = ri / Math.cos(PI / 10), wall = [];
  for (const [x, y] of P) for (let i = 0; i < 10; i++) { const a = i * PI / 5, X = x + Math.cos(a) * V, Y = y + Math.sin(a) * V; if (!wall.some((q) => Math.hypot(q[0] - X, q[1] - Y) < 0.004)) wall.push([X, Y, a]); }
  // the five-sided fields round every corner of the ten-sided tiles, bounded by the lines themselves: yellow, with five small blue slips and a rose heart
  for (const [x, y, a] of wall) { const r5 = ri * Math.tan(PI / 10), p = (i, q) => [x + Math.cos(a + PI + i * PI * 0.4) * q, y + Math.sin(a + PI + i * PI * 0.4) * q]; poly(Array.from({ length: 5 }, (_, i) => p(i, r5)), '#6aa9c6');
    // a rounded yellow piece in every corner, the blue left between them, a rose five-sided heart (dh-gold-door enlarged)
    for (let i = 0; i < 5; i++) { const b = a + PI + i * PI * 0.4, q = r5 * 0.55, m = r5 * 0.27; g.save(); g.translate(x + Math.cos(b) * q, y + Math.sin(b) * q); g.rotate(b); g.fillStyle = i % 2 ? '#e6c03c' : '#dcb334'; g.beginPath(); g.moveTo(-m * 0.95, -m * 0.5); g.lineTo(m * 0.1, -m * 1.02); g.lineTo(m * 1.05, -m * 0.3); g.lineTo(m * 1.05, m * 0.3); g.lineTo(m * 0.1, m * 1.02); g.lineTo(-m * 0.95, m * 0.5); g.closePath(); g.fill(); g.restore(); }
    poly(Array.from({ length: 5 }, (_, i) => p(i + 0.5, r5 * 0.2)), '#b5365a'); }
  // the rosette: ten turquoise shields, yellow points between them, a wine red star of ten in the middle
  for (const [x, y] of P) { const rr = ri * Math.cos(PI * 0.3); g.fillStyle = '#ddd9e4'; g.beginPath(); g.arc(x, y, rr * 1.02, 0, 7); g.fill(); poly(Array.from({ length: 20 }, (_, i) => { const a = i * PI / 10, q = i % 2 ? 0.031 : 0.054; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), '#dcb83c');
    for (let i = 0; i < 10; i++) { const a = PI / 10 + i * PI / 5; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = i % 3 ? '#4796ba' : '#5aa6c2'; g.beginPath(); g.moveTo(0.031, 0); g.lineTo(0.05, -0.0125); g.quadraticCurveTo(0.066, -0.0195, 0.0735, -0.009); g.quadraticCurveTo(0.0765, 0, 0.0735, 0.009); g.quadraticCurveTo(0.066, 0.0195, 0.05, 0.0125); g.closePath(); g.fill(); g.restore(); g.fillStyle = '#a93350'; g.beginPath(); g.arc(x + Math.cos(a + PI / 10) * 0.0755, y + Math.sin(a + PI / 10) * 0.0755, 0.0042, 0, 7); g.fill(); }
    poly(Array.from({ length: 20 }, (_, i) => { const a = i * PI / 10, q = i % 2 ? 0.0195 : 0.0275; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), '#9c2850'); }
  // the lines
  g.strokeStyle = NAVY; g.lineWidth = 0.0062; g.lineCap = 'round'; for (const [x, y] of P) { for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(...mid(x, y, i)); g.lineTo(...mid(x, y, i + 3)); g.stroke(); }
    // in the bow-tie to the right of each: across its corners, and twice through its middle
    const cx = x + STAR.dx / 2, L = mid(x, y, 9), U = mid(x, y, 0), E = [[cx * 2 - L[0], L[1]], [cx * 2 - U[0], U[1]]]; g.beginPath(); g.moveTo(...L); g.lineTo(...E[1]); g.moveTo(...U); g.lineTo(...E[0]); g.stroke(); const top = [cx, y - STAR.dy], bot = [cx, y + STAR.dy], tl = mid(...top, 3), tr = mid(...top, 1), tm = mid(...top, 2), bl = mid(...bot, 6), br = mid(...bot, 8), bm = mid(...bot, 7); void tl; void tr; void bl; void br; g.beginPath(); g.moveTo(...tm); g.lineTo(...bm); if (Math.hypot(tm[0] - bm[0], tm[1] - bm[1]) < 0.001) g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.4; joints(g, W, H, 4, 5, R); const t = tex(c); t.repeat.set(1 / STAR.w, 1 / STAR.h); return t;
}
// the border, 0.11 m wide (u across), one repeat 0.105 m: half flowers of white petals on turquoise from both edges, between them a chain of yellow lozenges, green kites and navy drops, thin navy lines at the sides
export function flowerBorder(k = 1) {
  const S = Math.round(1500 * k), w = 0.11, h = 0.21, [c, g] = canvas(Math.round(w * S), Math.round(h * S)); g.scale(c.width / w, c.height / h); g.fillStyle = '#4b9cb8'; g.fillRect(0, 0, w, h);
  for (let j = -1; j < 5; j++) for (const s of [0, 1]) { const y = (j + s / 2) * 0.0525, x = s ? w - 0.006 : 0.006; for (let i = -2; i <= 2; i++) { const a = (s ? PI : 0) + i * 0.62; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = i % 2 ? '#3a86aa' : '#e8ecec'; g.beginPath(); g.ellipse(0.024, 0, 0.012, 0.0052, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#3d7a42'; g.beginPath(); g.arc(x, y, 0.0085, 0, 7); g.fill(); g.fillStyle = '#e8ecec'; g.beginPath(); g.arc(x + (s ? -0.036 : 0.036), y, 0.0035, 0, 7); g.fill(); }
  for (let j = 0; j < 5; j++) { const y = j * 0.0525, x = w / 2; g.save(); g.translate(x, y); g.fillStyle = '#e0bd42'; g.beginPath(); g.moveTo(-0.0105, 0); g.lineTo(0, -0.012); g.lineTo(0.0105, 0); g.lineTo(0, 0.012); g.fill(); for (const s of [-1, 1]) { g.fillStyle = '#3f7f3c'; g.beginPath(); g.ellipse(s * 0.012, 0.0132, 0.0075, 0.0055, s * 0.8, 0, 7); g.fill(); } g.fillStyle = NAVY; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(0, 0.026 + s * 0.0062, 0.0042, 0.0058, 0, 0, 7); g.fill(); } g.fillStyle = '#b0344c'; g.beginPath(); g.arc(0, 0.026, 0.0028, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = NAVY; for (const x of [0, w - 0.005]) g.fillRect(x, 0, 0.005, h); const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
// the window's field: six-sided rings, yellow in pale blue, a dark eye; 0.113 m apart
export function hexRings(k = 1) {
  const q = 0.113, w = q * 4, h = q * 1.7320508 * 2, S = Math.round(900 * k), [c, g] = canvas(Math.round(w * S), Math.round(h * S)); g.scale(c.width / w, c.height / h); g.fillStyle = '#8fb2cc'; g.fillRect(0, 0, w, h); const hex = (x, y, r, f, t = 0) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(t + i * PI / 3) * r, y + Math.sin(t + i * PI / 3) * r); g.fill(); };
  for (let j = -1; j < 6; j++) for (let i = -1; i < 6; i++) { const x = (i + (((j % 2) + 2) % 2) / 2) * q, y = j * q * 0.8660254; for (const s of [1, -1]) { g.save(); g.translate(x + q / 2, y + s * q * 0.2886751); g.fillStyle = '#d9b93e'; g.beginPath(); for (let e = 0; e < 3; e++) g.lineTo(Math.sin(e * 2.0944) * 0.026, -s * Math.cos(e * 2.0944) * 0.026); g.fill(); g.fillStyle = '#5a2440'; g.beginPath(); for (let e = 0; e < 3; e++) g.lineTo(Math.sin(e * 2.0944) * 0.013, -s * Math.cos(e * 2.0944) * 0.013); g.fill(); g.restore(); } hex(x, y, 0.053, '#7fa6c4'); hex(x, y, 0.043, '#dcbc42'); hex(x, y, 0.031, '#4c5a34'); hex(x, y, 0.028, '#d8ce78'); hex(x, y, 0.017, '#241c30'); }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
export function zigzag(k = 1) { const W = Math.round(96 * k), H = W * 2, [c, g] = canvas(W, H); g.fillStyle = '#e4e2ea'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2b2c8a'; g.lineWidth = W * 0.3; g.beginPath(); for (let i = -1; i < 6; i++) g.lineTo(i % 2 ? W * 0.76 : W * 0.24, i * H / 4); g.stroke(); g.fillStyle = '#3f7a4a'; for (const x of [0, W * 0.93]) g.fillRect(x, 0, W * 0.07, H); const t = tex(c); t.repeat.set(1 / 0.075, 1 / 0.15); return t; }
// the relief of the marble's two corners and side strips (a height picture in greys: context.js turns it into a normal map): scrolls inside a plain moulded edge; the whole frame, 2.52 x 3.67 m
export const FRAME = { w: 2.52, h: 3.67 };
export function carvedCorners(k = 1) {
  const S = 330 * k, P = tilePainter({ W: Math.round(FRAME.w * S), H: Math.round(FRAME.h * S), w: FRAME.w, h: FRAME.h, seed: 37 }), R = P.rect, o = { ground: '#6a6a6a', line: '#d8d8d8', line2: '#a8a8a8', cols: ['#eeeeee', '#c8c8c8', '#f8f8f8'], grid: false, weight: 1.3 };
  P.fill(R(0, 0, FRAME.w, FRAME.h), '#bdbdbd'); for (const x of [0.03, FRAME.w - 0.21]) arab(P, R(x, 0.2, x + 0.18, FRAME.h - 0.16), { ...o, rep: 0.36 }); arab(P, R(0.24, FRAME.h - 0.14, FRAME.w - 0.24, FRAME.h - 0.03), { ...o, rep: 0.3 }); arab(P, R(0.25, 2.5, FRAME.w - 0.25, FRAME.h - 0.2), { ...o, rep: 0.62, weight: 1.6 }); return P.cv;
}
// lays the light of a height picture on a coloured one, as from above left: the slope along that way, brighter or darker than the middle
export function emboss(g, height, step, much) {
  const W = height.width, H = height.height, h = height.getContext('2d').getImageData(0, 0, W, H).data, I = g.getImageData(0, 0, W, H), d = I.data, s = Math.max(1, Math.round(step)), at = (x, y) => h[(Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))) * 4];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const e = (at(x + s, y + s) - at(x - s, y - s)) / 255, k = 1 + much * Math.max(-0.62, Math.min(0.4, e)) - 0.12 * much * (1 - h[i] / 255); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } g.putImageData(I, 0, 0);
}
// one strand of the twisted marble rolls: u + v is the place across it, dark in the groove, pale on the ridge (bl11)
export function ropeMarble() { const n = 128, [c, g] = canvas(n, n), I = g.createImageData(n, n), R = rng(8), N = Array.from({ length: n }, () => R()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const t = ((x + (n - y)) % n) / n * 2 * PI, q = 0.5 + 0.5 * Math.cos(t), l = 0.6 + 0.4 * Math.pow(q, 0.55) + (Math.sin(t) > 0 ? -0.05 : 0.05) + (N[y] - 0.5) * 0.05, i = (y * n + x) * 4; I.data[i] = 226 * l; I.data[i + 1] = 226 * l; I.data[i + 2] = 208 * l; I.data[i + 3] = 255; } g.putImageData(I, 0, 0); return tex(c); }
// one leaf, 0.76 x 2.25 m: in a frame of navy cartouches with fine white writing-like scrolls (their words are not legible: scrolls) a sunk field of silver flowers, on it a lobed gilt shield with enamels: small, large, small
export function goldLeaf(k = 1) {
  const w = 0.76, h = 2.25, P = tilePainter({ W: Math.round(460 * k), H: Math.round(1362 * k), w, h, seed: 41 }), R = P.rect, g = P.g; P.fill(R(0, 0, w, h), '#a87a26');
  const cart = (x, y, a, b) => { shamsa(P, x, y, a, b, { ground: '#2c3c9c', line: '#cfd8f0', cols: ['#e6ebf8', '#9fb0e0'], edge: '#e2c064', n: 2, rep: 0.12, w: 0.006 }); };
  for (const x of [0.055, w - 0.055]) { P.fill(R(x - 0.045, 0.04, x + 0.045, h - 0.04), '#c4962f'); for (let i = 0; i < 7; i++) arab(P, R(x - 0.032, 0.1 + i * 0.302, x + 0.032, 0.36 + i * 0.302), { ground: '#2a3a9a', line: '#c6d0ee', cols: ['#e6ebf8', '#aab8e4'], rep: 0.09, weight: 0.7, grid: false }); }
  for (const y of [0.05, h - 0.05]) for (const x of [0.25, 0.51]) arab(P, R(x - 0.11, y - 0.028, x + 0.11, y + 0.028), { ground: '#2a3a9a', line: '#c6d0ee', cols: ['#e6ebf8'], rep: 0.09, weight: 0.7, grid: false });
  arab(P, R(0.12, 0.1, w - 0.12, h - 0.1), { ground: '#8f9cae', line: '#e2e4e2', cols: ['#eef0ee', '#b8c0c8', '#d8b45a'], rep: 0.14, grid: false });
  const lob = Array.from({ length: 181 }, (_, i) => { const t = i / 180, y = 0.13 + t * (h - 0.26), v = Math.abs(Math.cos(t * PI * 5)), end = Math.min(1, Math.min(t, 1 - t) / 0.07); return [(0.15 + 0.085 * v) * Math.sqrt(end), y]; }), pts = [...lob.map(([x, y]) => [w / 2 + x, y]), ...lob.reverse().map(([x, y]) => [w / 2 - x, y])]; arab(P, R(0.12, 0.1, w - 0.12, h - 0.1), { ground: '#c8962c', line: '#f2d98c', line2: '#8a5f18', cols: ['#f6e2a0', '#e2b84c', '#a87420'], rep: 0.16, weight: 1.1, pts, grid: false }); P.outline(pts, '#f0d584', 0.012);
  cart(w / 2, h / 2, 0.115, 0.185); shamsa(P, w / 2, h / 2, 0.08, 0.145, { ground: '#2c2a3c', line: '#7f9a7a', cols: ['#c0607a', '#d8c0a0', '#6f94b0'], edge: '#e2c064', n: 8, rep: 0.1, w: 0.006 }); for (const s of [-1, 1]) { cart(w / 2, h / 2 + s * 0.88, 0.075, 0.075); shamsa(P, w / 2, h / 2 + s * 0.66, 0.13, 0.085, { ground: '#b9bec2', line: '#f0f0ea', cols: ['#ffffff', '#d8c078'], edge: '#e2c064', n: 4, rep: 0.1, w: 0.006 }); shamsa(P, w / 2, h / 2 + s * 0.43, 0.06, 0.06, { ground: '#9aa2ac', line: '#f0f0ea', cols: ['#d8b45a'], edge: '#7c5418', n: 4, rep: 0.08, w: 0.006 }); }
  P.outline([[0.112, 0.092], [w - 0.112, 0.092], [w - 0.112, h - 0.092], [0.112, h - 0.092]], '#6d4a14', 0.012); void g; return P.texture();
}
