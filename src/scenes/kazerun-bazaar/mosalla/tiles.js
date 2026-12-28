// The painted sheets of the Friday prayer hall, in metres: a bay of the qibla wall, a pointed panel, a face of the tomb, its dome.
// The real bands carry lettering that has not been read whole yet: here they are plain scrolls (NOTES.md#prayer-hall).
import { CanvasTexture, MeshStandardMaterial, DoubleSide, SRGBColorSpace } from 'three';
import { tilePainter } from '../../../lib/shrine/tiles.js';
import { arab, band, spandrels, brickEdge, shamsa } from '../../../lib/shrine/ornament.js';
import { archPts } from '../../../lib/shrine/arch.js';
import { patch } from '../mats.js';
import { QPAINT, QCOL } from './qibla.js';
import { envOf } from '../env.js';
export const meta = { id: 'kazerun-bazaar/mosalla-tiles', name: { fa: 'کاشی‌های مصلا و بقعهٔ درون آن', en: 'Tiles of the prayer hall and the tomb in it' }, kind: 'material', place: 'kazerun-bazaar', made: 'code', sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'] };
export const BAY = { w: 6, h: 7.6 }, PANEL = { w: 2.4, h: 3.2 }, FACE = { w: 2.75, h: 3.45 };
const CREAM = ['#d9c793', '#8a7446'], TURQ = '#2b9aa0', NAVY = '#1b2a78', PALE = '#8fc0c4', scroll = { ground: NAVY, line: '#f1ecdc', line2: '#5f86d8', cols: ['#f4efe0', '#e3bd55', '#4fb3c4'], rep: 0.5 };
const belt = (P, r) => band(P, r, { ground: NAVY, guard: 0.05, gcol: '#e3bd55', gdot: NAVY, line2: '#3450b8', cols: ['#f4efe0', '#3450b8', '#e3bd55'], rep: 0.5, weight: 1.5 });
const area = (P, pts, col) => { const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]); P.fill(P.rect(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)), col, pts); };
const LIT = '#d8cfae', GLAZED = new Set(['bay', 'panel', 'face', 'dome', 'qyellow', 'qpict', 'qpict2', 'qwin', 'qlow', 'qglass']);
const pane = (P, x, hw, y0, sp, ap, glass) => {   // an arched window: pale frame, fanlight of coloured panes
  area(P, archPts(x - hw, x + hw, y0, sp, ap, 14), '#dfe3dc'); P.fill(P.rect(x - hw + 0.07, y0 + 0.07, x - 0.04, sp - 0.05), glass); P.fill(P.rect(x + 0.04, y0 + 0.07, x + hw - 0.07, sp - 0.05), glass);
  if (glass === LIT) {   // pale metal frame, a beige obscured pane with cut corners above, clear glass below: the zarih behind it, silver-pink lattice under a gold band, lit (photos of 2024)
    const a = x - hw + 0.05, b = x + hw - 0.05, y1 = sp - 0.06, m = y1 - 0.42, zt = m - 0.12; P.fill(P.rect(a, y0 + 0.05, b, y1), '#d6d8d2'); P.fill(P.rect(a + 0.05, y0 + 0.1, b - 0.05, m - 0.05), '#4c3a2e');
    area(P, [[a + 0.12, m], [b - 0.12, m], [b - 0.04, m + 0.08], [b - 0.04, y1 - 0.12], [b - 0.12, y1 - 0.04], [a + 0.12, y1 - 0.04], [a + 0.04, y1 - 0.12], [a + 0.04, m + 0.08]], '#9c8e79');
    P.fill(P.rect(a + 0.05, zt - 0.09, b - 0.05, zt), '#d9ad4e'); P.fill(P.rect(a + 0.05, y0 + 0.1, b - 0.05, zt - 0.1), '#b08a7c'); const n = 11, H = zt - 0.1 - y0 - 0.1, k = Math.round(H / 0.065); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const w = (b - a - 0.1) / n, h = H / k; P.fill(P.rect(a + 0.05 + (i + 0.24) * w, y0 + 0.1 + (j + 0.24) * h, a + 0.05 + (i + 0.76) * w, y0 + 0.1 + (j + 0.76) * h), (i + j) % 2 ? '#54302a' : '#63392f'); }
    P.fill(P.rect(x - 0.022, y0 + 0.05, x + 0.022, m), '#d6d8d2'); }
  const n = 5; for (let i = 0; i < n; i++) { const a = Math.PI * (i + 0.08) / n, b = Math.PI * (i + 0.92) / n, r = hw - 0.09, c = (t, q) => [x + Math.cos(t) * q, sp + 0.03 + Math.sin(t) * q * (ap - sp) / hw]; area(P, [c(a, 0.1), c(a, r), c((a + b) / 2, r), c(b, r), c(b, 0.1)], i % 2 ? '#d9a93a' : '#3f8a4c'); }
};
const paint = {
  bay() { const { w, h } = BAY, P = tilePainter({ W: 1344, H: 1696, w, h, seed: 11 }), R = P.rect, c = w / 2; P.fill(R(0, 0, w, h), CREAM[0]);
    arab(P, R(0.2, 0.9, w - 0.2, 3.3), { ground: TURQ, line: '#24368f', line2: '#d8c36a', cols: ['#24368f', '#f1ecdc'], rep: 0.5 }); belt(P, R(0.2, 3.4, w - 0.2, 3.95));
    arab(P, R(0.2, 4.05, w - 0.2, h - 0.75), { ground: PALE, line: '#2b4a9a', line2: '#d8c36a', cols: ['#24368f', '#f1ecdc'], rep: 0.55 }); belt(P, R(0.2, h - 0.65, w - 0.2, h - 0.1));
    P.fill(R(0, 0, w, 0.9), '#b9ab93'); for (const x of [1.55, w - 1.55]) { pane(P, x, 0.95, 0.95, 2.2, 3.1, '#a9c2b8'); brickEdge(P, archPts(x - 1.04, x + 1.04, 0.95, 2.2, 3.22, 14), 0.1, CREAM); }
    pane(P, c, 1.35, 4.15, 5.55, 6.75, '#b9d0c6'); brickEdge(P, archPts(c - 1.46, c + 1.46, 4.1, 5.55, 6.88, 14), 0.12, CREAM);
    for (const x of [0.85, w - 0.85]) { area(P, archPts(x - 0.55, x + 0.55, 4.25, 5.6, 6.5, 12), NAVY); arab(P, R(x - 0.42, 4.35, x + 0.42, 5.6), { ...scroll, rep: 0.35 }); brickEdge(P, archPts(x - 0.6, x + 0.6, 4.2, 5.6, 6.58, 12), 0.07, CREAM); }
    for (const x of [0.1, w - 0.1]) brickEdge(P, [[x, 0.9], [x, h]], 0.18, CREAM); for (const y of [3.35, 4, h - 0.7, h - 0.05]) brickEdge(P, [[0, y], [w, y]], 0.09, CREAM); return P; },
  panel() { const { w, h } = PANEL, P = tilePainter({ W: 640, H: 848, w, h, seed: 12 }), c = w / 2, A = archPts(0.16, w - 0.16, 0.12, 1.75, h - 0.18, 16); P.fill(P.rect(0, 0, w, h), CREAM[0]);
    area(P, A, '#2f55ad'); arab(P, P.rect(0.5, 0.25, w - 0.5, 1.9), { ground: '#2f55ad', line: '#cfe0ea', line2: '#e3bd55', cols: ['#f1ecdc', '#7fb7d6'], rep: 0.55 }); shamsa(P, c, 2.2, 0.42, 0.36, { ground: NAVY, line: '#cfe0ea', edge: '#e3bd55', cols: ['#f1ecdc', TURQ], rep: 0.2 }); P.outline(A, '#f1ecdc', 0.035); brickEdge(P, archPts(0.08, w - 0.08, 0.05, 1.75, h - 0.08, 16), 0.1, CREAM); return P; },
  face() { const { w, h } = FACE, P = tilePainter({ W: 896, H: 1120, w, h, seed: 13 }), R = P.rect; P.fill(R(0, 0, w, h), '#cdb692');
    { const C = ['#a89a80', '#979a8a', '#a1846a', '#b9ab8d', '#8b9286', '#ab9372', '#c2b08c', '#9a8b74'], k = (i, j) => { const q = Math.sin(i * 12.9 + j * 78.2) * 43758.5; return q - Math.floor(q); }; P.fill(R(0, 0, w, h), '#6f6350');   // long thin stone-faced bricks, grey-green, rust and buff mixed (photos of 2024)
      for (let j = 0; j * 0.062 < h; j++) for (let i = -1; i < 14; i++) { const x = i * 0.215 + (j % 2) * 0.107; P.fill(R(Math.max(0, x + 0.004), j * 0.062 + 0.005, Math.min(w, x + 0.211), j * 0.062 + 0.058), C[Math.floor(k(i, j) * 8)]); } }
    const a = 0.26, b = w - 0.26; arab(P, R(a, 0.3, b, 2.72), { ground: '#5fb0b2', line: '#1d5f86', line2: '#d8c36a', cols: ['#24368f', '#f1ecdc', '#e3bd55'], rep: 0.36 }); P.fill(R(a, 2.8, b, 3.2), '#1b2030'); arab(P, R(a + 0.02, 2.845, b - 0.02, 3.155), { ground: '#e6dcae', line: '#23305a', line2: '#5f9fb8', cols: ['#e3bd55', '#5f9fb8'], rep: 0.2 });
    { const W = b - a, U = (u) => a + u * W, V = (v) => 3 + (0.5 - v) * 0.29; area(P, [[0.052, 0.5], [0.08, 0.25], [0.115, 0.23], [0.14, 0], [0.875, 0], [0.9, 0.23], [0.935, 0.25], [0.953, 0.48], [0.935, 0.72], [0.9, 0.74], [0.875, 1], [0.14, 1], [0.115, 0.75], [0.08, 0.74]].map(([u, v]) => [U(u), V(v)]), '#202a62'); }   // the long navy cartouche with stepped ends on a cream ground (tomb-2024-DSC_9388-2); its text hangs before it (texts.js)
   
    for (const x of [w / 2, a + 0.2, b - 0.2]) shamsa(P, x, 2.42, 0.13, 0.13, { ground: '#e3bd55', line: '#8a5a1e', edge: '#f1ecdc', cols: ['#8a5a1e'], rep: 0.12 });
    for (const x of [w / 2 - 0.56, w / 2 + 0.56]) { pane(P, x, 0.43, 0.06, 1.55, 2, LIT); brickEdge(P, archPts(x - 0.49, x + 0.49, 0.03, 1.55, 2.09, 14), 0.1, ['#c9a878', '#6d5638']); }
    for (const e of [[[a, 0.3], [a, 3.22]], [[b, 0.3], [b, 3.22]], [[a, 3.23], [b, 3.23]], [[a, 2.76], [b, 2.76]]]) brickEdge(P, e, 0.05, ['#f1ecdc', NAVY]); return P; },
  clad() { const w = 1, h = 2.3, P = tilePainter({ W: 256, H: 592, w, h, seed: 8 }), k = (i) => { const q = Math.sin(i * 91.7) * 43758.5; return q - Math.floor(q); }; for (let b = 0; b < 8; b++) { P.fill(P.rect(b / 8, 0, (b + 1) / 8, h), ['#b48a63', '#a97f5a', '#bd946d', '#ae8560'][Math.floor(k(b) * 4)]); for (let i = 0; i < 9; i++) { const x = (b + 0.06 + k(b * 11 + i) * 0.86) / 8, y = k(b * 7 + i * 3) * h * 0.6; P.fill(P.rect(x, y, x + 0.0035, Math.min(h, y + 0.5 + k(i + b) * 1.5)), i % 3 ? 'rgba(110,72,42,.35)' : 'rgba(225,190,150,.35)'); } P.fill(P.rect(b / 8, 0, b / 8 + 0.004, h), '#80593a'); } return P; },   // wood-look boards, grain upright
  ceil() { const w = 2.4, h = 2.4, P = tilePainter({ W: 512, H: 512, w, h, seed: 5 }), R = P.rect; P.fill(R(0, 0, w, h), '#d8cdbb');   // pressed square panels, each with a fine raised net
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 0.6, y = j * 0.6; P.fill(R(x + 0.01, y + 0.01, x + 0.59, y + 0.59), ['#fbf6ec', '#f7f1e5', '#fdf9f0'][(i * 2 + j) % 3]); for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) P.fill(R(x + 0.045 + a * 0.108, y + 0.045 + b * 0.108, x + 0.045 + a * 0.108 + 0.08, y + 0.045 + b * 0.108 + 0.08), '#f0e8d9'); } return P; },
  stripe() { const w = 2.4, h = 3, P = tilePainter({ W: 512, H: 640, w, h, seed: 6 }), R = P.rect; P.fill(R(0, 0, w, h), '#6e3b24'); for (const [a, b, c] of [[0, 0.42, '#7a4227'], [0.42, 0.72, '#b08a62'], [0.72, 1.3, '#703a22'], [1.3, 1.48, '#a47c55'], [1.48, 1.95, '#7a4227'], [1.95, 2.25, '#b08a62']]) P.fill(R(a, 0, b, h), c);   // broad upright stripes, brown and buff
    for (let y = 0; y < h; y += 0.066) P.fill(R(0, y, w, y + 0.008), 'rgba(40,20,10,.35)'); return P; },
  brown() { const w = 1.6, h = 1.6, P = tilePainter({ W: 512, H: 512, w, h, seed: 7 }), T = ['#80492f', '#75422c', '#885338', '#6b3b27']; P.fill(P.rect(0, 0, w, h), '#4e2a1a'); for (let j = 0; j < 24; j++) for (let i = -1; i < 8; i++) { const x = i * 0.2 + (j % 2) * 0.1; P.fill(P.rect(Math.max(0, x + 0.004), j / 15 + 0.004, Math.min(w, x + 0.196), j / 15 + 0.062), T[(i * 3 + j * 5 + 40) % 4]); } return P; },
  carpet() { const w = 2, h = 3, P = tilePainter({ W: 768, H: 1152, w, h, seed: 21 }), R = P.rect; P.fill(R(0, 0, w, h), '#a89f86');   // machine-made carpet: beige ground, grey-green borders, scrolls and a medallion (photo of 2022; the exact pattern is ours)
    P.fill(R(0, 0, w, h), '#a5a48f'); arab(P, R(0.03, 0.03, w - 0.03, h - 0.03), { ground: '#aeab95', line: '#cfc8b1', line2: '#9a9a86', cols: ['#d8d0ba', '#b39c84'], rep: 0.26 }); P.fill(R(0.25, 0.25, w - 0.25, h - 0.25), '#d3cbb6'); arab(P, R(0.28, 0.28, w - 0.28, h - 0.28), { ground: '#c9c0a9', line: '#a9a38b', line2: '#ddd5c0', cols: ['#e2dbc8', '#b39a82', '#a1a48f'], rep: 0.3 });
    shamsa(P, w / 2, h / 2, 0.62, 0.5, { ground: '#b4b19b', line: '#d6ceb8', edge: '#c4bca5', cols: ['#ddd5c0', '#b0967d'], rep: 0.2 }); return P; },
  brick() { const w = 2, h = 2, P = tilePainter({ W: 768, H: 768, w, h, seed: 15 }), T = ['#d3bf9a', '#ccb68f', '#dac7a5', '#c4ad86', '#d6c19d']; P.fill(P.rect(0, 0, w, h), '#b5a383');   // buff bricks, 20 x 5.5 cm faces in running bond
    for (let j = 0; j < 32; j++) for (let i = -1; i < 10; i++) { const x = i * 0.2 + (j % 2) * 0.1, y = j * 0.0625, a = Math.max(0, x + 0.004), b = Math.min(w, x + 0.196); if (b > a) P.fill(P.rect(a, y + 0.004, b, y + 0.057), T[(((i + 10) % 10) * 7 + j * 3 + (j % 5)) % 5]); } return P; },
  dome() { const w = 4, h = 4, P = tilePainter({ W: 1024, H: 1024, w, h, seed: 14 }); P.fill(P.rect(0, 0, w, h), TURQ); arab(P, P.rect(0, 0.55, w, h), { ground: '#8fbdb8', line: '#2b4a9a', line2: '#d9b85a', cols: ['#f1ecdc', '#2b9aa0', '#24368f', '#e3bd55'], rep: 1.35, weight: 1.6 }); belt(P, P.rect(0, 0.02, w, 0.52)); return P; },
};
const blankOf = (col) => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 4, 4); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; };
export function mosallaMats(M, renderer) {   // returns: paint one sheet more, how many are left
  const env = renderer ? envOf(renderer) : null, todo = [];
  for (const [k, col] of [['bay', '#8fae9f'], ['panel', '#5a78b4'], ['face', '#7da39a'], ['dome', '#4f9fa4'], ['brick', '#c9aa70'], ['carpet', '#aaa28a'], ['ceil', '#d9cebb'], ['clad', '#b0875f'], ['stripe', '#80502f'], ['brown', '#82462a'], ...QCOL]) {
    const m = (M[`mz-${k}`] = patch(new MeshStandardMaterial({ map: blankOf(col), vertexColors: true, roughness: !GLAZED.has(k) ? 0.9 : 0.4, side: k === 'dome' ? DoubleSide : 0 }))); if (env && GLAZED.has(k)) { m.envMap = env; m.envMapIntensity = 0.22; }
    todo.push(() => { m.map = (paint[k] || QPAINT[k])().texture(k === 'dome' || !GLAZED.has(k)); if (k === 'brick') m.map.repeat.set(0.5, 0.5); m.needsUpdate = true; });
  }
  return () => { const f = todo.shift(); if (f) f(); return todo.length; };
}
export function build() { return new MeshStandardMaterial({ map: paint.face().texture(), roughness: 0.4 }); }
