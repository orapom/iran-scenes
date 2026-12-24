// The star mosaics of the upper galleries, every surface its own (dh-front-low, dh-front-low2, 5472 px, laid beside the bay's width of 2.64 m: 322 px a metre):
//  'turq'   the jambs of the arch between the bays: turquoise twelve-petalled rosettes 0.28 m across, white rays, navy eyes, arcs of navy buds with ochre ones; navy and yellow dashes along the edge; 0.65 wide
//  'close'  the jambs of the outer end's arch: navy, turquoise and rust ten-rayed stars 0.155 m apart on a net of white; an edge of white chevrons; 0.65 wide
//  'olive'  the outer bay's back wall: olive, wine and navy rosettes 0.2 m apart on a pale net;   'cluster'  the inner bay's: navy and white rosettes 0.17 m apart, among them flowers of aqua with a rust eye in threes
//  'bands'  the underside of the inner bay's front arch: bands across, grey-blue with navy stars and pale frets by turns, lines of rust and navy between, 0.47 m a pair; 0.75 wide
//  'pale'   the outer bay's: a close white net with navy lines and ochre eyes, a zigzag at both edges; 0.75 wide
//  'check'  the edging of the back walls: black and white squares set aslant, 0.07 wide
//  galleryDome()  the little vault from below, laid out from its crown like a map of the pole: rings of rosettes between radiating lines of white beads, a scalloped seam, greener corners with red eyes
import { rng } from '../../tex.js';
import { C, H3, T, bead, done, poly, rosette, sheet, stagger, star } from './porch-girih.js';
import { tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/gallery-girih', name: { fa: 'گره‌چینی غرفه‌های بالا', en: 'Star mosaics of the upper galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.65, d: 0, h: 0.56 },
  sources: ['reference photos dh-front-low, dh-front-low2 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#upper-galleries-pass-23'], budget: { tris: 0, textures: 8 },
};
const HX = 0.8660254;   // not H3 of porch-girih.js: the two files load in a circle, and it is not there yet when this line runs
export const GSIZE = { turq: [0.65, 0.58], close: [0.65, 0.155 * HX * 4], olive: [0.6, 0.2 * HX * 4], cluster: [0.68, 0.17 * HX * 6], bands: [0.75, 0.47], pale: [0.75, 0.52], check: [0.07, 0.14] };
const AQUA = '#4f94a6', PALE = '#d9d9d2', DUSK = '#9fada6';
// a net of small white stars and dark bits that fills the ground between great rosettes
function net(g, w, h, s, ground, a, b) { g.fillStyle = ground; g.fillRect(0, 0, w, h); const n = Math.round(w / s), m = Math.max(2, Math.round(h / s / H3 / 2) * 2); for (let j = 0; j < m; j++) for (let i = -1; i <= n; i++) { const x = (i + (j % 2) / 2) * w / n, y = (j + 0.5) * h / m; star(g, x, y, s * 0.46, 0.5, 6, a); star(g, x, y, s * 0.2, 0.8, 6, b[((i + j * 2) % b.length + b.length) % b.length]); } }
// the turquoise rosette with its long white rays
function rays(g, x, y, R, body, eye) { star(g, x, y, R * 1.03, 0.93, 12, PALE); star(g, x, y, R * 0.97, 0.93, 12, body); star(g, x, y, R * 0.62, 0.42, 12, PALE); star(g, x, y, R * 0.27, 0.92, 10, eye); for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12 * T; g.strokeStyle = 'rgba(214,226,226,0.55)'; g.lineWidth = R * 0.02; g.beginPath(); g.moveTo(x + Math.sin(t) * R * 0.55, y - Math.cos(t) * R * 0.55); g.lineTo(x + Math.sin(t) * R * 0.95, y - Math.cos(t) * R * 0.95); g.stroke(); } }
export function galleryGirih(kind, k = 1) {
  const [w, h] = GSIZE[kind], [c, g] = sheet(w, h, 1150 * k), clip = (x0, x1, f) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, h); g.clip(); f(); g.restore(); };
  if (kind === 'turq') {
    const e = 0.045, a = 0.28, ry = h / 2; net(g, w, h, 0.03, '#8f98a0', PALE, ['#7d6a78', C.navy, '#8a3a46']);
    clip(e, w - e, () => { for (let j = -1; j <= 2; j++) for (let i = -1; i <= 3; i++) { const x = w / 2 + (i - 1 + (((j % 2) + 2) % 2 ? 0.5 : 0)) * a, y = (j + 0.5) * ry;
      for (const s of [-1, 1]) for (let q = -3; q <= 3; q++) { const t = q * 0.27, r = a * 0.52, X = x + Math.sin(t) * r, Y = y + s * Math.cos(t) * r; bead(g, X, Y, 0.0135, s > 0 ? Math.PI - t : t, q % 2 ? '#2b2150' : Math.abs(q) === 2 ? '#c98a2c' : '#2b2150', 1.2, true); }
      for (const q of [-1, 0, 1]) bead(g, x + a / 2, y + q * 0.036, 0.0125, 0, '#2f5a3c', 1.4, true); } for (let j = -1; j <= 2; j++) for (let i = -1; i <= 3; i++) rays(g, w / 2 + (i - 1 + (((j % 2) + 2) % 2 ? 0.5 : 0)) * a, (j + 0.5) * ry, a * 0.445, AQUA, '#2b2150'); });
    for (const s of [0, 1]) { const x0 = s ? w - e : 0; g.fillStyle = '#5aa0aa'; g.fillRect(x0, 0, e, h); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#25224e' : '#b99a2c'; g.fillRect(x0 + 0.008, (i + 0.08) * h / 12, e - 0.016, h / 12 * 0.84); } }
  } else if (kind === 'close') {
    const e = 0.055, a = 0.155; net(g, w, h, 0.026, '#52666a', '#d2d4cc', ['#8f3f2c', '#1f2c48', '#3e6a64', '#1f2c48']); clip(e, w - e, () => { g.translate(e, 0); const W = 0.62; stagger(g, W, h, a, [['#1f2b4c', PALE, '#3a6a78', PALE, 10], ['#2f6f7c', PALE, '#223050', PALE, 10], ['#8c5a30', '#d8c48a', '#7c2c28', PALE, 10]], (i, j) => (i * 2 + j) % 3, { R: 0.4, gap: 'rgba(0,0,0,0)', gap2: 'rgba(0,0,0,0)', gap3: 'rgba(0,0,0,0)' }); });
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = '#2c4a4a'; g.fillRect(0, 0, e, h); for (let i = -1; i < 14; i++) { const y = i * h / 13; poly(g, [[0.004, y], [e - 0.012, y + 0.02], [0.004, y + 0.03], [0.02, y + 0.02]], '#e4e6de'); } g.fillStyle = '#5aa0aa'; g.fillRect(e - 0.006, 0, 0.004, h); g.restore(); }
  } else if (kind === 'olive') {
    net(g, w, h, 0.03, '#8b968c', '#dcdccf', ['#a8643a', '#3f5a6a', '#8d8a4a', '#40304e']); stagger(g, w, h, 0.2, [['#6f7a42', '#c9c48e', '#77854a', '#c4a24a', 12], ['#6a2c34', '#e2ddcc', '#2b2546', '#a8683a', 12], ['#6f9a98', '#dcdccf', '#5b8a8c', '#c4a24a', 12]], (i, j) => (i + j) % 3, { R: 0.4, gap: 'rgba(0,0,0,0)', gap2: 'rgba(0,0,0,0)', gap3: 'rgba(0,0,0,0)' });
  } else if (kind === 'cluster') {
    net(g, w, h, 0.0283, '#8d9ba0', '#d6d8d4', ['#40304e', '#6b8a90', '#2c2850', '#7a3b34']); const L = [[AQUA, '#b9cfc6', AQUA, '#a8552a', 12], ['#7f8848', '#b9c0a0', '#7f8848', '#4f94a6', 12], ['#2c2850', '#e2e2dc', '#e2e2dc', '#2c2850', 12]];
    stagger(g, w, h, 0.17, L, (i, j) => { const q = (i + (j >> 1)) % 4; return j % 6 < 2 && (q === 0 || (q === 1 && j % 2 === 0)) ? 0 : j % 6 === 3 && i % 4 === 2 ? 1 : 2; }, { R: 0.42, gap: 'rgba(0,0,0,0)', gap2: 'rgba(0,0,0,0)', gap3: 'rgba(0,0,0,0)', beads: (G, x, y, a, K) => { if (K === L[2]) { for (let q = 0; q < 10; q++) { const t = (q + 0.5) / 10 * T; bead(G, x + Math.sin(t) * a * 0.38, y - Math.cos(t) * a * 0.38, a * 0.075, t, K[0], 1.2, true); } star(G, x, y, a * 0.3, 0.52, 10, K[1]); star(G, x, y, a * 0.125, 0.9, 10, K[0]); } else { star(G, x, y, a * 0.44, 0.95, 12, K[1]); star(G, x, y, a * 0.41, 0.93, 12, K[0]); star(G, x, y, a * 0.2, 0.75, 12, '#c4a24a'); star(G, x, y, a * 0.14, 0.85, 8, K[3]); } } });
  } else if (kind === 'bands') {
    const e = 0.035, b = [0, 0.18, 0.235, 0.415], line = (y0, y1) => { const n = 5, q = (y1 - y0) / n; [C.white, '#8a3a24', '#c98a2c', '#2b2546', C.white].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, y0 + i * q, w, q); }); for (let x = 0; x < w; x += 0.0187) { g.fillStyle = PALE; g.fillRect(x, y0 + q, 0.004, q * 3); } };
    net(g, w, h, 0.03, '#7d96a8', '#c8d4da', ['#2b2a56', '#5e7a94']); clip(0, w, () => { for (let i = 0; i < 7; i++) for (const y of [0.05, 0.13]) { const x = (i + (y > 0.1 ? 0.75 : 0.25)) * w / 6; star(g, x, y, 0.036, 0.75, 8, '#e4e8e8'); star(g, x, y, 0.026, 0.7, 8, '#6f8ca4'); star(g, x, y, 0.012, 0.8, 6, '#25224e'); } });
    g.save(); g.beginPath(); g.rect(0, b[2], w, b[3] - b[2]); g.clip(); g.fillStyle = '#d6d5c6'; g.fillRect(0, b[2], w, b[3] - b[2]); g.lineWidth = 0.0055; for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const x = (i + 0.5) * w / 9, y = b[2] + (j + 0.5) * 0.09; for (const [r, col] of [[0.037, '#4c5a4a'], [0.024, '#8a6a34']]) { g.strokeStyle = col; g.beginPath(); for (let q = 0; q <= 8; q++) { const t = (q + 0.5) / 8 * T; g.lineTo(x + Math.sin(t) * r, y - Math.cos(t) * r); } g.stroke(); } star(g, x, y, 0.013, 0.6, 6, i % 2 ? '#7a2c28' : '#3a5a64'); star(g, x + w / 18, y, 0.014, 0.5, 4, '#33414a'); star(g, x, b[2] + (j ? 0.09 : 0), 0.013, 0.5, 4, '#4c5a4a'); } g.restore(); line(b[1], b[2]); line(b[3], h);
    for (const s of [0, w - e]) { g.fillStyle = '#e4e6e2'; g.fillRect(s, 0, e, h); for (let i = 0; i < 20; i++) poly(g, [[s, (i + 0.1) * h / 20], [s + e, (i + 0.5) * h / 20], [s, (i + 0.9) * h / 20]], '#38365e'); }
  } else if (kind === 'pale') {
    const e = 0.05; net(g, w, h, 0.0325, '#59627a', '#cfd3d0', ['#33385e', '#7a8a9a', '#33385e']); stagger(g, w, h, 0.125, [['#cdd2d0', '#2f3560', '#cdd2d0', '#3b4470', 8], ['#cdd2d0', '#2f3560', '#a9812c', '#7a5a1c', 8]], (i, j) => (j % 2 === 0 && i % 3 === 1 ? 1 : 0), { R: 0.4, ry: h / 4, gap: '#2f3560', gap2: '#e6e8e4', gap3: '#e6e8e4' });
    for (const s of [0, 1]) { g.save(); if (s) { g.translate(w, 0); g.scale(-1, 1); } g.fillStyle = '#e6e8e4'; g.fillRect(0, 0, e, h); for (let i = 0; i < 13; i++) poly(g, [[0, i * h / 13], [e - 0.01, (i + 0.5) * h / 13], [0, (i + 1) * h / 13]], '#3a3f68'); g.restore(); }
  } else { g.fillStyle = '#e4e5df'; g.fillRect(0, 0, w, h); for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) { const x = (i + 0.5) * w / 2, y = (j + (i ? 0.5 : 0)) * h / 4; poly(g, [[x, y - 0.0175], [x + 0.0165, y], [x, y + 0.0175], [x - 0.0165, y]], '#1d2230'); } g.fillStyle = '#7f8c8c'; g.fillRect(0, 0, 0.002, h); g.fillRect(w - 0.002, 0, 0.002, h); return done(c, g, w, h, 9, 0.07); }
  return done(c, g, w, h, kind.length * 17 + 3);
}
export const DOME_R = 2.75;   // metres along the vault from its crown to the sheet's edge
export function galleryDome(k = 1) {
  const W = DOME_R * 2, [c, g] = sheet(W, W, 280 * Math.max(0.75, k)), o = DOME_R, P = (r, a) => [o + Math.sin(a) * r, o - Math.cos(a) * r], N = 16; g.fillStyle = '#6b7680'; g.fillRect(0, 0, W, W); const R = rng(8);
  for (let j = 0; j < W / 0.045; j++) for (let i = 0; i < W / 0.052; i++) { const x = (i + (j % 2) / 2) * 0.052, y = j * 0.045, r = Math.hypot(x - o, y - o); if (r > o) continue; const far = r > 1.42; star(g, x, y, 0.024, 0.5, 6, far ? '#aab4a0' : '#a7b0b8'); star(g, x, y, 0.011, 0.8, 6, R() < 0.3 ? '#7a3b34' : far ? '#3f5648' : '#39445c'); }
  const ros = (x, y, r, dark, eye) => { for (let q = 0; q < 10; q++) { const t = (q + 0.5) / 10 * T; bead(g, x + Math.sin(t) * r * 0.82, y - Math.cos(t) * r * 0.82, r * 0.17, t, dark, 1.2, true); } star(g, x, y, r * 0.66, 0.5, 10, '#d6d6d0'); star(g, x, y, r * 0.28, 0.9, 10, eye); };
  // rings: one rosette in each of the sixteen fields, then two
  for (const [r, n, s] of [[0.36, 8, 0.075], [0.66, 16, 0.08], [0.95, 16, 0.088], [1.22, 32, 0.08]]) for (let i = 0; i < n; i++) ros(...P(r, (i + 0.5) / n * T), s, '#39425c', i % 2 ? '#4a5570' : '#5a3f4e');
  for (let i = 0; i < N; i++) for (let r = 0.3; r < 1.36; r += 0.042) { const [x, y] = P(r, i / N * T); star(g, x, y, 0.015, 0.8, 6, '#dfe0da'); }
  for (let i = 0; i < 150; i++) { const a = i / 150 * T; for (const [d, s] of [[0, 0.02], [0.05, 0.016]]) { const [x, y] = P(1.44 + d + 0.055 * Math.abs(Math.sin(a * N / 2)), a); bead(g, x, y, s, a, '#dcdcd4'); } }
  for (const [r, n, s] of [[1.68, 40, 0.1], [1.95, 44, 0.115], [2.25, 52, 0.115], [2.52, 58, 0.11]]) for (let i = 0; i < n; i++) ros(...P(r, (i + (r > 1.9 && r < 2.1 ? 0.5 : 0)) / n * T), s, i % 3 ? '#4c3a3c' : '#35504c', i % 3 === 1 ? '#5d7a52' : '#a04a3c');
  star(g, o, o, 0.24, 0.72, 16, '#dfe0da'); rosette(g, o, o, 0.2, 12, C.turq, PALE, '#39425c', '#c4a24a'); const t = tex(c); return t;
}
export function build() { return galleryGirih('turq'); }
