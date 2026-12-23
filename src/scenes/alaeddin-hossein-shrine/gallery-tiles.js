// The star mosaics inside the front's upper galleries, read off mh-04 and c2018 enlarged: close rows of rosettes about 17 cm apart, a ring of
// ivory petals round a coloured eye, small stars between; the vault on navy, the back wall and lunettes on olive green, the side arches in rows of blue.
// Each field is edged by a line of white dots, and between the fields stand ribs of yellow brick.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/gallery-tiles', name: { fa: 'کاشی غرفه‌های بالا', en: 'Tiles of the upper galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.68, d: 0, h: 0.68 },
  sources: ['reference photos mh-04, c2018 (SOURCES.md)'],
  budget: { tris: 0, textures: 4 },
};
// 'iwan': the great iwan's walls (mh-04, bl09), warm grey with rust and blue eyes; 'porch': the walls and vaults of the ground floor's porch (mh-04, bl09, bl14): violet-grey, ivory rings round plum eyes, small pale stars
const SETS = { iwan: { g: '#6e6a66', p: '#e0d8c4', in: '#5f6c74', eyes: ['#a04a30', '#456690', '#b8863c', '#456690'], s: '#93a39e', l: '#35302c' }, porch: { g: '#5c5a70', p: '#ddd6c6', in: '#74606c', eyes: ['#8a3440', '#8a3440', '#6a8f98', '#b88a3c'], s: '#8fa09c', l: '#1f1d30' }, vault: { g: '#33485a', p: '#d9ceaa', in: '#25364f', eyes: ['#9c4a2c', '#c0923a', '#2f8a8a', '#9c4a2c'], s: '#5d8f8c', l: '#141f30' }, wall: { g: '#5b7059', p: '#dfd3ac', in: '#3d6a63', eyes: ['#c39a3e', '#8f4a2e', '#c39a3e', '#2b4a70'], s: '#a98a44', l: '#22301f' }, side: { g: '#2f6f86', p: '#e2dbc2', in: '#223a66', eyes: ['#c08a35', '#c08a35', '#a34a30', '#c08a35'], s: '#efe6cc', l: '#15263c' } };
export const REP = 0.68;
export function rosettes(kind) {
  const N = 768, n = 4, p = N / n, C = SETS[kind], [c, g] = canvas(N, N), r = rng(kind.length * 7); g.fillStyle = C.g; g.fillRect(0, 0, N, N);
  const poly = (x, y, R, m, k, a0 = 0) => { g.beginPath(); for (let i = 0; i < m * 2; i++) { const a = a0 + i * Math.PI / m, q = i % 2 ? R * k : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const x = (i + 0.5 + (((j % 2) + 2) % 2) / 2) * p, y = (j + 0.5) * p, e = C.eyes[(((i * 2 + j * 3) % 4) + 4) % 4];
    // small stars and lozenges in the gaps, joined by ivory lines
    g.strokeStyle = C.p; g.lineWidth = p * 0.022; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * p * 0.4, y + Math.sin(a) * p * 0.4); g.lineTo(x + Math.cos(a) * p * 0.6, y + Math.sin(a) * p * 0.6); g.stroke(); }
    for (const [a, b] of [[p / 2, 0], [0, p * 0.56], [p * 0.26, p / 2], [-p * 0.26, p / 2]]) { poly(x + a, y + b, p * 0.085, 4, 0.5, Math.PI / 4); g.fillStyle = C.s; g.fill(); g.strokeStyle = C.l; g.lineWidth = p * 0.012; g.stroke(); }
    // the rosette: twelve petals, a dark ring, the eye
    g.fillStyle = C.in; g.beginPath(); g.arc(x, y, p * 0.41, 0, 7); g.fill(); for (let k = 0; k < 12; k++) { const a = (k + 0.5) * Math.PI / 6; g.save(); g.translate(x + Math.cos(a) * p * 0.31, y + Math.sin(a) * p * 0.31); g.rotate(a); g.beginPath(); g.moveTo(-p * 0.085, 0); g.lineTo(-p * 0.02, -p * 0.062); g.lineTo(p * 0.075, -p * 0.05); g.lineTo(p * 0.095, 0); g.lineTo(p * 0.075, p * 0.05); g.lineTo(-p * 0.02, p * 0.062); g.closePath(); g.fillStyle = C.p; g.fill(); g.strokeStyle = C.l; g.lineWidth = p * 0.014; g.stroke(); g.restore(); }
    poly(x, y, p * 0.19, 12, 0.78); g.fillStyle = e; g.fill(); g.strokeStyle = C.l; g.lineWidth = p * 0.014; g.stroke(); poly(x, y, p * 0.1, 6, 0.6); g.fillStyle = C.p; g.fill(); g.fillStyle = C.in; g.beginPath(); g.arc(x, y, p * 0.03, 0, 7); g.fill(); }
  // each tile its own tone, joints 17 cm apart, the glaze a little uneven
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = r() < 0.5 ? `rgba(10,14,18,${r() * 0.14})` : `rgba(255,250,235,${r() * 0.08})`; g.fillRect(i * p, j * p, p, p); } g.fillStyle = 'rgba(20,18,14,0.35)'; for (let i = 0; i < n; i++) { g.fillRect(i * p, 0, 1.6, N); g.fillRect(0, i * p, N, 1.6); }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.55 ? 'rgba(14,14,12,0.14)' : 'rgba(255,250,235,0.09)'; g.fillRect(r() * N, r() * N, 2, 2); } return tex(c);
}
// the edging, 7 cm wide: ivory dots on navy between two thin turquoise lines; u across (0..1), v 0.28 m a repeat
export function dots() { const W = 64, H = 256, [c, g] = canvas(W, H); g.fillStyle = '#1c2b4d'; g.fillRect(0, 0, W, H); for (const x of [3, 53]) { g.fillStyle = '#3c98a0'; g.fillRect(x, 0, 8, H); } for (let i = 0; i < 8; i++) { g.fillStyle = '#ece4cb'; g.beginPath(); g.arc(32, 16 + i * 32, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(80,60,30,0.35)'; g.beginPath(); g.arc(34, 19 + i * 32, 6, 0, 1.6); g.fill(); } return tex(c); }
