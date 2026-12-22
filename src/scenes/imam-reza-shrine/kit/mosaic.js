// Mosaic tile of the interiors, painted after a photo of a shrine vault (cei4): cobalt and turquoise grounds, yellow and
// ochre scrolls, white strapwork; and the inside of a dome as a net of kites that narrow to the crown.
import { CanvasTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { painter, rectPts } from '../paint.js';
import { mats } from './mats.js';
import { sheet } from './aine.js';
import { scrolls as eslimi } from './scrolls.js';
export const meta = {
  id: 'imam-reza-shrine/mosaic-inside', name: { fa: 'کاشی معرق درون', en: 'Mosaic tile of the interiors' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#materials'],
};
const star = (a, x, y, R, q, n, col, w) => { a.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i * Math.PI / n, r = i % 2 ? R * q : R; a.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } a.closePath(); if (w) { a.strokeStyle = col; a.lineWidth = w; a.stroke(); } else { a.fillStyle = col; a.fill(); } };
const flower = (a, x, y, r, c1, c2) => { for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; a.fillStyle = c1; a.beginPath(); a.ellipse(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6, r * 0.42, r * 0.2, t, 0, 7); a.fill(); } a.fillStyle = c2; a.beginPath(); a.arc(x, y, r * 0.24, 0, 7); a.fill(); };
const scrolls = (a, x0, y0, x1, y1, s, c1, c2) => { for (let y = y0 + s / 2, j = 0; y < y1; y += s, j++) for (let x = x0 + (j % 2 ? s : s / 2); x < x1; x += s) { a.strokeStyle = c1; a.lineWidth = s * 0.05; for (const d of [1, -1]) { a.beginPath(); a.arc(x + d * s * 0.25, y, s * 0.24, 0, d > 0 ? 5 : -5, d < 0); a.stroke(); a.fillStyle = c2; a.beginPath(); a.arc(x + d * s * 0.25, y, s * 0.075, 0, 7); a.fill(); } } };
// the grounds of cei4: ochre with turquoise leaves, cobalt with yellow stems, turquoise with white and yellow
const GROUNDS = [
  { bg: '#96601f', stem: '#efe6cf', leaves: ['#efe6cf', '#2aa0b0', '#d9a63a', '#1f3f98'], flower: ['#e2c05c', '#1f3f98', '#efe6cf'] },
  { bg: '#1a2f92', stem: '#e0c052', leaves: ['#e0c052', '#efe9d6', '#2aa3b4', '#e0c052'], flower: ['#efe9d6', '#a8482e', '#e0c052'] },
  { bg: '#17899c', stem: '#17306f', leaves: ['#efe9d6', '#e0c052', '#17306f', '#efe9d6'], flower: ['#e0c052', '#a8482e', '#efe9d6'] },
  { bg: '#d0a035', stem: '#8c4a24', leaves: ['#17306f', '#efe9d6', '#1b8496', '#8c4a24'], flower: ['#1b8496', '#efe9d6', '#17306f'] },
];
const BAND = { bg: '#22387f', stem: '#a9b6cf', leaves: ['#efe9d6', '#5fa3b8', '#d0ab58', '#efe9d6'], flower: ['#d8b75c', '#22387f', '#efe9d6'] };   // between the mirror work
export function interiorTile(K, wrap, i) {
  let c; if (i === 0) { // eight-point girih, white straps, each star another flower
    const N = 1024; c = document.createElement('canvas'); c.width = c.height = N; const a = c.getContext('2d'), k = N / 4; a.fillStyle = '#1f3f8e'; a.fillRect(0, 0, N, N); scrolls(a, 0, 0, N, N, 64, '#3d6fc0', '#8fb6d8');
    for (let x = 0; x <= 4; x++) for (let y = 0; y <= 4; y++) { const o = (x % 4 + 2 * (y % 4)) % 4, X = x * k, Y = y * k; star(a, X, Y, k * 0.46, 0.765, 8, ['#16306f', '#1b7f92', '#16306f', '#22509c'][o]); flower(a, X, Y, k * 0.26, ['#e8c35a', '#f0ead8', '#5cb8c4', '#e0d6b8'][o], '#a8482e'); star(a, X, Y, k * 0.46, 0.765, 8, '#efe9d6', 9); const u = X + k / 2, v = Y + k / 2; star(a, u, v, k * 0.2, 0.55, 4, '#dca93c'); star(a, u, v, k * 0.2, 0.55, 4, '#efe9d6', 6); }
  } else { const p = painter(1024, 1024, 4, 4, 0, 61 + i * 7); eslimi(p, 0, 4, 0, 4, { ...(i === 3 ? BAND : GROUNDS[i - 1]), S: [0.3, 0.34, 0.26][i - 1], seed: 20 + i }); c = p.ca; }
  return K.lit(new MeshStandardMaterial({ map: wrap(c), roughness: 0.3, side: DoubleSide, envMap: K.S.env.room, envMapIntensity: 0.35 }), 0.36, true);
}
export function domeInside(K, S, wrap, rich) {
  const c = document.createElement('canvas'), W = 512, H = 2048; c.width = W; c.height = H; const a = c.getContext('2d'), rows = 7; a.fillStyle = rich ? '#c4c8cb' : '#1c3a8a'; a.fillRect(0, 0, W, H);
  if (rich) { const m = sheet('wall').image; a.globalAlpha = 0.5; for (let y = 0; y < H; y += W) a.drawImage(m, 0, 0, 512, 512, 0, y, W, W); a.globalAlpha = 1; for (let i = 0; i < 3600; i++) { const h = (n) => Math.abs(Math.sin(i * n) * 43758.5) % 1, x = h(12.9) * W, y = h(78.2) * H, s = 8 + h(3.3) * 12, v = 90 + h(5.7) * 165; a.fillStyle = `rgba(${v},${v},${v * 0.97},0.75)`; a.beginPath(); a.moveTo(x, y); a.lineTo(x + s, y + s * 0.3); a.lineTo(x + s * 0.4, y + s); a.fill(); } } else scrolls(a, 0, 0, W, H, 50, '#3f78c4', '#e2c05c');
  // y runs from the crown (0) to the foot; kites staggered by half a width, lower rows taller
  const cl = [], cloth = (j) => (cl[j % 4] ||= (() => { const p = painter(256, 512, 2, 4, -1, 80 + j); eslimi(p, -1, 1, 0, 4, { ...GROUNDS[j % 4], S: 0.42, seed: 40 + j }); return p.ca; })());
  let y = H; for (let j = 0; j < rows; j++) { const h = H * [0.2, 0.18, 0.16, 0.14, 0.12, 0.1, 0.1][j], pal = rich ? ['#1d3478', '#d2a950', '#d9dde0'][j % 3] : ['#d8a636', '#1b8496', '#17306f', '#a44a30'][j % 4];
    for (const x of j % 2 ? [0, W] : [W / 2]) { const kite = (s) => { a.beginPath(); a.moveTo(x, y - h * 0.5 - h * 0.62 * s); a.lineTo(x + W * 0.47 * s, y - h * 0.5); a.lineTo(x, y - h * 0.5 + h * 0.62 * s); a.lineTo(x - W * 0.47 * s, y - h * 0.5); a.closePath(); }; kite(1); a.fillStyle = pal; a.fill(); if (!rich) { a.save(); a.clip(); a.drawImage(cloth(j), 0, 0, 256, 512, x - W / 2, y - h * 1.12, W, h * 1.24); a.restore(); } kite(1); a.strokeStyle = rich ? '#d0a654' : '#f0ead8'; a.lineWidth = 9; a.stroke(); kite(0.62); if (rich) { a.fillStyle = '#e4e7e9'; a.fill(); } else { a.save(); a.clip(); a.drawImage(cloth(j + 2), 0, 0, 256, 512, x - W / 2, y - h * 1.12, W, h * 1.24); a.restore(); a.strokeStyle = '#efe9d6'; a.lineWidth = 5; a.stroke(); } flower(a, x, y - h * 0.5, Math.min(W, h) * 0.2, rich ? '#27468f' : '#a44a30', '#e0b64e'); }
    y -= h * 0.92; }
  a.fillStyle = rich ? '#d2a950' : '#e2c05c'; a.fillRect(0, 0, W, 60); a.fillStyle = '#1d3478'; a.fillRect(0, H - 90, W, 90); a.fillStyle = '#e8d9a8'; a.fillRect(0, H - 96, W, 8);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8;
  return K.lit(new MeshStandardMaterial({ map: t, roughness: rich ? 0.2 : 0.32, metalness: rich ? 0.45 : 0, envMap: S.env.room, envMapIntensity: rich ? 1 : 0.35, side: DoubleSide }), 0.36, true);
}
export function build(ctx) { return mats(ctx).mosaicIn(0); }
