// The wall behind the statue's pool, blue, with its painted relief (shapur-1 to -4), simplified: pale stone hills, banks of coloured river
// cobbles with dark openings, an arched bridge and a small ruin before ochre hills, two thick columns on stepped feet, a big stone king at the
// left, dark shrubs with pink flowers along the foot; at the right end the framed black panel with its pale relief of a rider and people
// before and behind the horse. The figures are only drawn in the rough: their dress and faces cannot be made out in the photos.
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { cv, done, speck } from './tex.js';
import { MURAL as W } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/mural', name: { fa: 'دیوار نقاشی کنار استخر', en: 'Painted wall by the pool' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 0.4, d: 27, h: 3 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 3000 },
};
const STONE = ['#4b4234', '#7d705a', '#a4957a', '#c6b89b', '#ded2b8'];
// a rounded limb or fold, lit from the upper left: dark edge, body, light
const limb = (g, w, ...p) => { for (const [k, c, o] of [[1.3, STONE[0], 0], [1, STONE[2], 0], [0.55, '#b5a68a', -w * 0.14], [0.14, '#cfc2a6', -w * 0.24]]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + o, y + o) : g.moveTo(x + o, y + o))); if (p.length === 1) g.lineTo(p[0][0] + o + 0.1, p[0][1] + o); g.stroke(); } };
function column(g, x, y, H, r) {
  for (const [w, a, b] of [[66, 0, 9], [54, 9, 18], [44, 18, 27]]) { g.fillStyle = '#4a4336'; g.fillRect(x - w / 2 - 1, y - b, w + 2, b - a); g.fillStyle = '#a99b80'; g.fillRect(x - w / 2, y - b + 1, w, b - a - 3); }
  const q = g.createLinearGradient(x - 17, 0, x + 17, 0); q.addColorStop(0, '#8d8068'); q.addColorStop(0.35, '#e0d5bc'); q.addColorStop(0.7, '#bdb096'); q.addColorStop(1, '#6d614d'); g.fillStyle = q; g.fillRect(x - 16, y - H + 18, 32, H - 45); g.fillRect(x - 22, y - H, 44, 20); g.fillStyle = 'rgba(50,42,32,.8)'; g.fillRect(x - 16, y - H + 20, 32, 2.5); for (const k of [0.34, 0.62]) { g.beginPath(); g.ellipse(x + 3, y - H * (1 - k), 4.5, 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,50,38,${0.35 * r()})`; g.fillRect(x - 16 + r() * 28, y - H + 20 + r() * (H - 50), 2 + r() * 4, 1.5); }
}
function bridge(g, x, y, w) { g.fillStyle = '#9b6b48'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 44, x + w, y - 6); g.lineTo(x + w, y + 34); g.lineTo(x, y + 34); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#8fb2c4' : '#6d97b0'; g.beginPath(); g.ellipse(x + w * (0.16 + i * 0.22), y + 34, 15, 38, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#5c3b26'; g.lineWidth = 3; g.stroke(); } g.fillStyle = '#4f7f98'; g.beginPath(); g.ellipse(x + w * 0.6, y + 44, w * 0.5, 13, 0.1, 0, 7); g.fill(); }
function ruin(g, x, y) { g.fillStyle = '#c4a26c'; g.fillRect(x - 26, y - 26, 52, 34); g.beginPath(); g.ellipse(x, y - 24, 14, 12, 0, Math.PI, 0); g.fill(); g.fillStyle = '#3c2c1c'; for (const [a, w, h] of [[0, 9, 24], [-17, 5, 15], [17, 5, 15]]) { g.beginPath(); g.ellipse(x + a, y - h + 14, w / 1.5, 7, 0, Math.PI, 0); g.fill(); g.fillRect(x + a - w / 1.5, y - h + 14, w * 1.33, h - 6); } }
// the king at the left, seen from the thighs up, looking to the right: crown, long hair, one arm bent to the belt
function king(g, x, y, H, r) {
  const s = H / 238, P = (a, b) => [x + a * s, y - b * s], L = (w, ...p) => limb(g, w * s, ...p.map(([a, b]) => P(a, b)));
  L(54, [-6, 24], [-4, 60]); L(50, [-3, 66], [0, 96]); L(62, [-6, 112], [2, 138]); L(24, [-36, 144], [-42, 112], [-14, 84]); L(20, [28, 142], [34, 108], [30, 78]); for (let i = 0; i < 7; i++) L(5, [-26 + i * 8, 150 - (i % 2) * 6], [-22 + i * 7, 96], [-26 + i * 8, 20]); L(7, [-30, 78], [24, 74]);
  L(17, [-14, 192], [-26, 172], [-24, 156]); L(13, [-6, 188], [-18, 160], [-10, 150]); L(34, [4, 176], [6, 190]); L(9, [20, 184], [25, 176]); L(12, [12, 164], [16, 154]); g.fillStyle = STONE[0]; for (const [a, b, w] of [[16, 186, 4], [17, 170, 5]]) { g.beginPath(); g.ellipse(...P(a, b), w * s, 1.8 * s, 0, 0, 7); g.fill(); }
  L(15, [-16, 206], [24, 206]); for (const a of [-16, 3, 22]) L(11, [a, 212], [a + (a - 3) * 0.12, 226]); for (let i = 0; i < 260; i++) { const [a, b] = P(-34 + r() * 62, 20 + r() * 130); g.fillStyle = `rgba(${r() < 0.5 ? '50,42,32' : '235,226,205'},${0.22 * r()})`; g.fillRect(a, b, 2 + r() * 4, 1.5); }
}
// the panel's relief on black, 6.4 m by 2.7 m: a rider crowned with a globe, a figure before the horse, others standing, a winged one above
function relief() {
  const w = 768, h = 340, [c, g] = cv(w, h, '#0f0f12'), r = rng(603), man = (x, k, a = 0, crown = 0) => { const L = (s, ...p) => limb(g, s * k, ...p.map(([u, v]) => [x + u * k, 306 - v * k])); L(15, [-9, 2], [-7, 40]); L(15, [10, 2], [7, 40]); L(40, [0, 34], [1, 70]); L(33, [1, 70], [0, 112]); L(12, [-17, 114], [-21, 88], [-4, 80]); L(12, [16, 114], [24 + a * 0.6, 94], [34 + a, 108]); L(17, [1, 140]); L(11, [-7, 142], [-11, 128]); L(8, [5, 128]); if (crown) L(9, [-5, 154], [6, 154]); for (const u of [-13, -5, 4, 12]) { g.strokeStyle = 'rgba(40,33,24,.75)'; g.lineWidth = 2.2 * k; g.beginPath(); g.moveTo(x + u * 0.8 * k, 306 - 104 * k); g.quadraticCurveTo(x + (u * 0.6 + 4) * k, 306 - 70 * k, x + u * 1.25 * k, 306 - 18 * k); g.stroke(); } };
  man(92, 1.2, 12); man(500, 1.02, 4); man(560, 1.24, 0, 1); man(634, 1.16, -6); man(700, 1.12, -10, 1);
  // the horse, its rider, the kneeling man at its head
  const L = (s, ...p) => limb(g, s, ...p); for (const [a, b, e] of [[206, 188, 200], [234, 226, 214], [330, 352, 338], [352, 384, 372]]) L(15, [a, 226], [b, 262], [e, 304]); L(66, [212, 200], [340, 200]); L(38, [344, 184], [378, 134]); L(24, [380, 126], [414, 146]); L(7, [366, 112], [350, 158]); L(12, [190, 190], [172, 230], [176, 262]);
  L(40, [262, 160], [264, 112]); L(20, [270, 172], [286, 216], [276, 252]); L(13, [246, 124], [230, 148], [258, 160]); L(13, [282, 124], [312, 138], [336, 128]); L(26, [268, 82]); L(18, [250, 74], [236, 92]); L(40, [268, 42]); L(10, [252, 64], [284, 64]); L(26, [196, 96], [160, 76]); L(16, [444, 296], [434, 262]); L(30, [440, 254], [446, 214]); L(11, [436, 222], [410, 190]); L(18, [444, 186]);
  L(20, [356, 64], [396, 78]); L(15, [350, 56]); L(24, [400, 58], [430, 34]); L(9, [346, 74], [318, 84]); L(9, [200, 310], [700, 310]); speck(g, r, w, h, 2600, 0.2); return done(c);
}
function paint() {
  const w = 2048, h = 256, [c, g] = cv(w, h, '#1479b5'), r = rng(270); speck(g, r, w, h, 5000, 0.12); const X = (q) => q * w, Y = (q) => (1 - q) * h;
  const hill = (a, b, top, fill, f = 1) => { g.fillStyle = fill; g.beginPath(); g.moveTo(X(a), Y(0)); for (let i = 0; i <= 60; i++) { const t = i / 60; g.lineTo(X(a + (b - a) * t), Y(top * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.86 + 0.14 * Math.sin(t * 17 * f) + 0.03 * Math.sin(t * 61)))); } g.lineTo(X(b), Y(0)); g.fill(); };
  hill(-0.05, 0.3, 0.62, '#b58d58'); hill(0.02, 0.24, 0.5, '#c39d68', 2); hill(0.2, 0.66, 0.78, '#a9bcb6'); hill(0.5, 0.95, 0.66, '#9fb3af', 2); hill(0.78, 1.08, 0.5, '#b8bfb8'); g.globalAlpha = 0.25; for (let i = 0; i < 2600; i++) { const x = r() * w, y = h * (0.3 + r() * 0.4); g.fillStyle = r() < 0.5 ? '#fff' : '#5e7672'; g.fillRect(x, y, 2 + r() * 5, 1.5); } g.globalAlpha = 1;
  // the cobble banks
  const bank = (a, b, top) => { for (let i = 0; i < 2400 * (b - a) * 2.6; i++) { const t = r(), x = a + (b - a) * t, y = r() * top * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.9)), 0.6), s = 3.2 + r() * 4.2; g.fillStyle = '#15120f'; g.beginPath(); g.ellipse(X(x), Y(y), s * 1.35, s, 0, 0, 7); g.fill(); g.fillStyle = ['#b9a07c', '#a58266', '#c7bba0', '#8d9a8a', '#b78f7c', '#d3c9b4', '#7f7768'][Math.floor(r() * 7)]; g.beginPath(); g.ellipse(X(x), Y(y), s * 1.1, s * 0.78, r() - 0.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X(x) - s * 0.5, Y(y) - s * 0.4, s * 0.7, 1.6); } };
  bank(0.24, 0.62, 0.52); bank(0.66, 0.9, 0.36); for (const [x, y, a, b] of [[0.3, 0.2, 14, 18], [0.42, 0.16, 26, 12], [0.55, 0.24, 18, 20], [0.76, 0.15, 24, 14]]) { g.fillStyle = '#1c1a18'; g.beginPath(); g.ellipse(X(x), Y(y), a, b, 0, 0, 7); g.fill(); }
for (const x of [0.785, 0.845]) column(g, X(x), Y(0.08), h * 0.68, r);
  bridge(g, X(0.1), Y(0.3), 190); ruin(g, X(0.325), Y(0.52)); king(g, X(0.225), Y(0.03), h * 0.93, r);
  for (let i = 0; i < 3600; i++) { const x = r() * w, y = h * (1 - r() * r() * (0.18 + 0.06 * Math.sin(x * 0.02))); g.fillStyle = ['#1f3a18', '#2e5220', '#486b27', '#12240f'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x, y, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 170; i++) { g.fillStyle = r() < 0.7 ? '#c46a86' : '#e6d8d8'; g.beginPath(); g.arc(r() * w, h * (0.84 + r() * 0.13), 3.2, 0, 7); g.fill(); }
  return done(c);
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), B = new Mould(), t = paint(), t2 = relief(), R = new Mould(), n = W.panel, h = W.h;
  const X = W.x - 0.03; M.quad([X, 0, W.z0], [X, 0, n], [X, h, n], [X, h, W.z0], '#ffffff', [[0, 0], [1, 0], [1, 1], [0, 1]]);
  B.box(W.x, W.x + 0.22, -0.3, h, W.z0, n, '#1672aa').box(W.x - 0.05, W.x + 0.25, h, h + 0.05, W.z0, n, '#2a86bd').box(W.x - 0.05, W.x + 0.25, -0.3, h + 0.42, n, W.z1 + 1, '#1c78b0').box(W.x - 0.12, W.x - 0.02, 0.35, h + 0.1, n + 0.5, W.z1 + 0.5, '#8a8078').box(W.x - 0.14, W.x - 0.02, 0.22, 0.36, n + 0.4, W.z1 + 0.6, '#b9b2a2').box(W.x - 0.14, W.x - 0.02, h + 0.1, h + 0.2, n + 0.4, W.z1 + 0.6, '#b9b2a2');
  { const X = W.x - 0.135, a = n + 0.75, b = W.z1 + 0.25; R.quad([X, 0.38, a], [X, 0.38, b], [X, h + 0.08, b], [X, h + 0.08, a], '#ffffff', [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  G.add(R.mesh(matt(S, 'relief', { grain: 0.12, size: 1.2 }, { map: t2, bumpMap: t2, bumpScale: 3 }), { cast: false, name: 'relief' }));
  const m = M.mesh(matt(S, 'mural', { grain: 0.1, size: 1.2, stain: 0.12 }, { map: t, bumpMap: t, bumpScale: 2.2 }), { cast: false, name: 'mural' }), b = B.mesh(matt(S, 'muralwall', { grain: 0.15, size: 1.5, stain: 0.2 }), { name: 'wall' }); G.add(m, b); S.lamps.push({ x: W.x - 4, z: -82, r: 9, k: 0.5 }, { x: W.x - 4, z: -66, r: 9, k: 0.5 }); G.userData.solids = [b]; return G;
}
