// The wall behind the statue's pool, blue, with its painted relief (shapur-1 to -4), simplified: pale stone hills, banks of coloured river
// cobbles with dark openings, two standing columns, dark shrubs with pink flowers along the foot. The real wall also has a carved head,
// small figures and a dark panel of a relief: they are left out (the panel is plain), because no picture shows them clearly enough.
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
function paint() {
  const w = 2048, h = 256, [c, g] = cv(w, h, '#1479b5'), r = rng(270); speck(g, r, w, h, 5000, 0.12); const X = (q) => q * w, Y = (q) => (1 - q) * h;
  const hill = (a, b, top, fill, f = 1) => { g.fillStyle = fill; g.beginPath(); g.moveTo(X(a), Y(0)); for (let i = 0; i <= 60; i++) { const t = i / 60; g.lineTo(X(a + (b - a) * t), Y(top * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.86 + 0.14 * Math.sin(t * 17 * f) + 0.03 * Math.sin(t * 61)))); } g.lineTo(X(b), Y(0)); g.fill(); };
  hill(-0.05, 0.3, 0.62, '#b58d58'); hill(0.02, 0.24, 0.5, '#c39d68', 2); hill(0.2, 0.66, 0.78, '#a9bcb6'); hill(0.5, 0.95, 0.66, '#9fb3af', 2); hill(0.78, 1.08, 0.5, '#b8bfb8'); g.globalAlpha = 0.25; for (let i = 0; i < 2600; i++) { const x = r() * w, y = h * (0.3 + r() * 0.4); g.fillStyle = r() < 0.5 ? '#fff' : '#5e7672'; g.fillRect(x, y, 2 + r() * 5, 1.5); } g.globalAlpha = 1;
  // the cobble banks
  const bank = (a, b, top) => { for (let i = 0; i < 2400 * (b - a) * 2.6; i++) { const t = r(), x = a + (b - a) * t, y = r() * top * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.9)), 0.6), s = 3.2 + r() * 4.2; g.fillStyle = '#15120f'; g.beginPath(); g.ellipse(X(x), Y(y), s * 1.35, s, 0, 0, 7); g.fill(); g.fillStyle = ['#b9a07c', '#a58266', '#c7bba0', '#8d9a8a', '#b78f7c', '#d3c9b4', '#7f7768'][Math.floor(r() * 7)]; g.beginPath(); g.ellipse(X(x), Y(y), s * 1.1, s * 0.78, r() - 0.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X(x) - s * 0.5, Y(y) - s * 0.4, s * 0.7, 1.6); } };
  bank(0.24, 0.62, 0.52); bank(0.66, 0.9, 0.36); for (const [x, y, a, b] of [[0.3, 0.2, 14, 18], [0.42, 0.16, 26, 12], [0.55, 0.24, 18, 20], [0.76, 0.15, 24, 14]]) { g.fillStyle = '#1c1a18'; g.beginPath(); g.ellipse(X(x), Y(y), a, b, 0, 0, 7); g.fill(); }
  for (const x of [0.688, 0.712]) { g.fillStyle = '#c9bd9f'; g.fillRect(X(x) - 7, Y(0.72), 14, h * 0.56); g.fillStyle = '#e3dac2'; g.fillRect(X(x) - 4, Y(0.72), 4, h * 0.56); g.fillStyle = '#b3a685'; g.fillRect(X(x) - 11, Y(0.76), 22, 12); g.fillRect(X(x) - 13, Y(0.18), 26, 10); }
  for (let i = 0; i < 3600; i++) { const x = r() * w, y = h * (1 - r() * r() * (0.18 + 0.06 * Math.sin(x * 0.02))); g.fillStyle = ['#1f3a18', '#2e5220', '#486b27', '#12240f'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x, y, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 170; i++) { g.fillStyle = r() < 0.7 ? '#c46a86' : '#e6d8d8'; g.beginPath(); g.arc(r() * w, h * (0.84 + r() * 0.13), 3.2, 0, 7); g.fill(); }
  return done(c);
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), B = new Mould(), t = paint(), n = W.panel, h = W.h;
  const X = W.x - 0.03; M.quad([X, 0, W.z0], [X, 0, n], [X, h, n], [X, h, W.z0], '#ffffff', [[0, 0], [1, 0], [1, 1], [0, 1]]);
  B.box(W.x, W.x + 0.22, -0.3, h, W.z0, n, '#1672aa').box(W.x - 0.05, W.x + 0.25, h, h + 0.05, W.z0, n, '#2a86bd').box(W.x - 0.05, W.x + 0.25, -0.3, h + 0.42, n, W.z1 + 1, '#1c78b0').box(W.x - 0.12, W.x - 0.02, 0.35, h + 0.1, n + 0.5, W.z1 + 0.5, '#8a8078').box(W.x - 0.14, W.x - 0.02, 0.22, 0.36, n + 0.4, W.z1 + 0.6, '#b9b2a2').box(W.x - 0.14, W.x - 0.02, h + 0.1, h + 0.2, n + 0.4, W.z1 + 0.6, '#b9b2a2');
  const m = M.mesh(matt(S, 'mural', { grain: 0.1, size: 1.2, stain: 0.12 }, { map: t, bumpMap: t, bumpScale: 2.2 }), { cast: false, name: 'mural' }), b = B.mesh(matt(S, 'muralwall', { grain: 0.15, size: 1.5, stain: 0.2 }), { name: 'wall' }); G.add(m, b); S.lamps.push({ x: W.x - 4, z: -82, r: 9, k: 0.5 }, { x: W.x - 4, z: -66, r: 9, k: 0.5 }); G.userData.solids = [b]; return G;
}
