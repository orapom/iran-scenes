// Eslimi scrollwork, mirrored about the middle: coils of different sizes packed into the field, each a stem that winds in
// to a blossom, with split leaves along it, joined by stems to its neighbours (the spandrels of the iwans, photos
// emam-reza-holy-shrine-mashad-2020, jom6 and qud3; white scrolls on a dark band under the gold vault).
import { Group, Mesh, MeshStandardMaterial, CanvasTexture, PlaneGeometry, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { painter, rectPts } from '../paint.js';
export const meta = {
  id: 'imam-reza-shrine/scrolls', name: { fa: 'اسلیمی لچکی‌ها', en: 'Arabesque scrolls of the spandrels' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans', 'places/imam-reza-shrine/SOURCES.md'],
};
const cache = new Map();
// coils [x, y, r, turn] packed in 0..w, 0..h: large ones first, small ones in what is left
function pack(w, h, S, seed) {
  const key = [w.toFixed(2), h.toFixed(2), S, seed].join(); if (cache.has(key)) return cache.get(key); const r = rng(seed), L = [];
  for (const q of [1, 0.72, 0.5, 0.34, 0.22]) for (let i = 0, n = Math.ceil(w * h / (q * q * S * S) * 5); i < n; i++) { const R = S * q, x = r() * w, y = r() * h; if (L.every((c) => Math.hypot(c[0] - x, c[1] - y) > (c[2] + R) * 0.93)) L.push([x, y, R, r() < 0.5 ? 1 : -1, r() * 6.283]); }
  cache.set(key, L); return L;
}
// o: bg, stem, leaves [colours], flower [petal, heart], S: the largest coil's radius in metres
export function scrolls(p, x0, x1, y0, y1, o) {
  const a = p.a, mid = (x0 + x1) / 2, w = (x1 - x0) / 2, L = pack(w, y1 - y0, o.S, o.seed ?? 7), field = rectPts(x0, x1, y0, y1); p.fill(field, o.bg);
  p.clip(field, () => { for (const s of [-1, 1]) { const X = (x) => p.X(mid + s * x), Y = (y) => p.Y(y0 + y), leaf = (x, y, t, l, col) => { const c = Math.cos(t), n = Math.sin(t), P = (u, v) => [X(x + c * u - n * v), Y(y + n * u + c * v)]; a.fillStyle = col; a.beginPath(); a.moveTo(...P(0, 0)); a.quadraticCurveTo(...P(l * 0.35, l * 0.5), ...P(l, l * 0.28)); a.quadraticCurveTo(...P(l * 0.55, l * 0.12), ...P(l * 0.72, -l * 0.22)); a.quadraticCurveTo(...P(l * 0.25, -l * 0.2), ...P(0, 0)); a.fill(); };
    a.lineCap = 'round'; a.lineJoin = 'round';
    for (const [x, y, R] of L) { let best = null, b = 1e9; for (const c of L) { const d = Math.hypot(c[0] - x, c[1] - y); if (c[2] > R && d < b) { b = d; best = c; } } if (best && b < (best[2] + R) * 1.5) { a.strokeStyle = o.stem; a.lineWidth = Math.max(1, 0.05 * o.S * p.P); a.beginPath(); a.moveTo(X(x), Y(y + R * 0.9)); a.quadraticCurveTo(X((x + best[0]) / 2 + R * 0.6), Y((y + best[1]) / 2), X(best[0]), Y(best[1] - best[2] * 0.9)); a.stroke(); } }
    L.forEach(([x, y, R, d, t0], k) => { const T = R > o.S * 0.4 ? 10 : 7, at = (t) => { const q = R * 0.92 * (1 - t * 0.8), n = t0 + d * t * T; return [x + Math.cos(n) * q, y + Math.sin(n) * q, n]; };
      a.strokeStyle = o.stem; a.lineWidth = Math.max(1, (0.035 * o.S + 0.045 * R) * p.P); a.beginPath(); for (let i = 0; i <= 40; i++) { const [u, v] = at(i / 40); i ? a.lineTo(X(u), Y(v)) : a.moveTo(X(u), Y(v)); } a.stroke();
      const n = Math.max(4, Math.round(R / o.S * 16)); for (let i = 0; i < n; i++) { const [u, v, q] = at((i + 0.3) / n * 0.86); leaf(u, v, q + d * (i % 2 ? 0.5 : 2.3), (0.1 * o.S + R * 0.2) * (1 - i / n * 0.35), o.leaves[(i + k) % o.leaves.length]); }
      const f = Math.max(0.09 * o.S, R * 0.26), m = R > o.S * 0.4 ? 8 : 5; a.fillStyle = o.flower[k % 3 === 2 && o.flower[2] ? 2 : 0]; for (let i = 0; i < m; i++) { const t = i / m * 6.283; a.beginPath(); a.arc(X(x + Math.cos(t) * f * 0.62), Y(y + Math.sin(t) * f * 0.62), f * 0.42 * p.P, 0, 7); a.fill(); } a.fillStyle = o.flower[1]; a.beginPath(); a.arc(X(x), Y(y), f * 0.4 * p.P, 0, 7); a.fill(); }); } });
}
export const SCROLL = {
  gold: { stem: '#b9a9cf', leaves: ['#efeadd', '#c99a4a', '#8f7fb4', '#efeadd', '#7fa6b8'], flower: ['#d8b24e', '#6b3b4c', '#efeadd'], S: 0.62 },
  tile: { stem: '#c9d3e2', leaves: ['#efeadd', '#5aa9bb', '#efeadd', '#d0a64e'], flower: ['#e3bd55', '#8a3f4a', '#efeadd'], S: 0.72 },
  abbasi: { stem: '#cda233', leaves: ['#2f55a4', '#cda233', '#2f55a4', '#5f86c0'], flower: ['#2f55a4', '#e8c65a', '#cda233'], S: 0.62 },
  mosaic: { stem: '#e6d9ae', leaves: ['#efe6c6', '#3fa9b4', '#d3a544', '#efe6c6'], flower: ['#d3a544', '#1d3a78', '#efe6c6'], S: 0.8 },
  pale: { stem: '#e8e6dc', leaves: ['#f0ece0', '#4f93a2', '#33447c', '#f0ece0'], flower: ['#d9b65a', '#33447c', '#f0ece0'], S: 0.75 },
  brick: { stem: '#d9d5cc', leaves: ['#efece4', '#5f9aa2', '#c49a5a', '#efece4'], flower: ['#c49a5a', '#2f3a5c', '#efece4'], S: 0.75 },
};
export function build() { const p = painter(1024, 512, 8, 4, -4, 3), G = new Group(); scrolls(p, -4, 4, 0, 4, { bg: '#4a4478', ...SCROLL.gold }); const t = new CanvasTexture(p.ca); t.colorSpace = SRGBColorSpace; G.add(new Mesh(new PlaneGeometry(8, 4).translate(0, 2, 0), new MeshStandardMaterial({ map: t, roughness: 0.4 }))); G.name = meta.id; return G; }
