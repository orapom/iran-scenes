// The cloth and plastic of the tea house (os2214 by night, eitaa-2899-3 and -4 near by): white tent cloth with dull folds and welds; the valance's black print, an eight-pointed star in a beaded rim, between small lozenges, over a hem of
// hanging bows of beads, and on the front the dark stepped field for the name; its fringe of pale threads; the navy printed cloth under the counter. The star's own small words cannot be read: only their grey.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tea-house-sheets', name: { fa: 'پارچه‌های چای‌خانه', en: "The tea house's cloths" }, kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.75, d: 0, h: 0.5 }, sources: ['reference photos os2214, eitaa-2899-3, eitaa-2899-4 (SOURCES.md)'], budget: { tris: 0, textures: 5 },
};
const TAU = Math.PI * 2, INK = '#2c2824';
function folds(g, W, H, R, n, a) { for (let i = 0; i < n; i++) { const x = R() * W, w = W * (0.01 + R() * 0.05), d = R() < 0.55, q = g.createLinearGradient(x - w, 0, x + w, 0), k = d ? '92,84,72' : '255,254,248'; q.addColorStop(0, `rgba(${k},0)`); q.addColorStop(0.5, `rgba(${k},${a * (0.4 + R())})`); q.addColorStop(1, `rgba(${k},0)`); g.save(); g.translate(0, H / 2); g.rotate((R() - 0.5) * 0.25); g.translate(0, -H / 2); g.fillStyle = q; g.fillRect(x - w, -H, 2 * w, 3 * H); g.restore(); } }
// one gore of the roof: u across the eave, v from the eave (0) to the peak (1)
export function roofSheet() {
  const N = 512, [c, g] = canvas(N, N), R = rng(211); g.fillStyle = '#e4dfd2'; g.fillRect(0, 0, N, N); folds(g, N, N, R, 26, 0.1); for (let i = 0; i < 60; i++) { const x = R() * N, y = R() * N, r = 20 + R() * 70, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${R() < 0.6 ? '120,104,82' : '255,252,244'},${0.03 + R() * 0.05})`); q.addColorStop(1, 'rgba(120,104,82,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.fillStyle = 'rgba(96,86,70,0.35)'; for (const x of [0, N * 0.5]) g.fillRect(x, 0, 2, N); g.fillStyle = 'rgba(255,255,250,0.4)'; g.fillRect(N * 0.5 + 3, 0, 3, N); const q = g.createLinearGradient(0, N, 0, N * 0.8); q.addColorStop(0, 'rgba(96,82,60,0.28)'); q.addColorStop(1, 'rgba(96,82,60,0)'); g.fillStyle = q; g.fillRect(0, 0, N, N); return tex(c, false);
}
const star = (g, x, y, r, r1 = 0.72, n = 8) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + TAU / 16 * 0, q = i % 2 ? r * r1 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
const gem = (g, x, y, r) => { g.lineWidth = r * 0.34; g.strokeStyle = INK; g.beginPath(); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) g.lineTo(x + a * r, y + b * r); g.closePath(); g.stroke(); g.fillStyle = INK; g.fillRect(x - r * 0.24, y - r * 0.24, r * 0.48, r * 0.48); };
const beads = (g, P, r, step) => { let s = 0; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; s < l; s += step) { g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, r, 0, TAU); g.fill(); } s -= l; } };
// the valance of one side, w by h metres; name: { x, y, w, h }, the dark field of the front in the same measure from the left and the foot
export function valanceSheet(w, h, name) {
  const px = 372, W = Math.round(w * px), H = Math.round(h * px), [c, g] = canvas(W, H), R = rng(name ? 217 : 218); g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, W, H); g.save(); g.translate(0, H); g.scale(px, -px);
  const starAt = (x, y, r) => { g.fillStyle = INK; star(g, x, y, r); g.fill(); g.fillStyle = '#e8e3d6'; star(g, x, y, r * 0.9); g.fill(); g.fillStyle = INK; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, q = r * (0.735 + 0.06 * Math.cos(a * 8)); g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, r * 0.032, 0, TAU); g.fill(); } star(g, x, y, r * 0.62); g.fill();
    g.strokeStyle = 'rgba(214,204,182,0.75)'; g.lineWidth = r * 0.035; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + (R() - 0.5) * r * 0.5, y + (R() - 0.5) * r * 0.5, r * (0.07 + R() * 0.1), R() * 6, R() * 6 + 3.4); g.stroke(); } for (const s of [-1, 1]) { gem(g, x, y + s * r * 1.28, r * 0.13); gem(g, x + s * r * 1.28, y, r * 0.1); } };
  const m = 0.26; if (name) { starAt(0.33, m, 0.1); starAt(0.8, m, 0.1); } else for (let i = 0; i < 3; i++) starAt(w * (i + 0.5) / 3, m, 0.1);
  // small lozenges strewn in two rows
  for (let i = 0; i < 15; i++) for (const y of [m + 0.135, m - 0.125]) { const x = (i + (y > m ? 0.3 : 0.75)) * w / 15; gem(g, x, y, 0.011); }
  // the hem: a double line of beads, under it bows of beads with a lozenge in each
  g.fillStyle = INK; for (const y of [0.108, 0.09]) g.fillRect(0, y, w, 0.0028); beads(g, [[0, 0.0995], [w, 0.0995]], 0.0036, 0.0125); const n = Math.round(w / 0.17), q = w / n; for (let i = 0; i < n; i++) { const P = (r, d) => Array.from({ length: 17 }, (_, k) => { const t = k / 16; return [(i + t) * q, 0.09 - d - r * Math.sin(Math.PI * t)]; }); g.fillStyle = INK; beads(g, P(0.052, 0), 0.0036, 0.0105); beads(g, P(0.04, 0), 0.0024, 0.009); gem(g, (i + 0.5) * q, 0.066, 0.008); gem(g, i * q, 0.034, 0.007); }
  if (name) { const { x, y, w: a, h: b } = name, s = b * 0.24, F = (o) => { const A = o, L = [[x - A, y + s], [x - s - A, y + s], [x - s * 2 - A, y + b / 2], [x - s - A, y + b - s], [x - A, y + b - s], [x - A, y + b + A], [x + a + A, y + b + A], [x + a + A, y + b - s], [x + a + s + A, y + b - s], [x + a + s * 2 + A, y + b / 2], [x + a + s + A, y + s], [x + a + A, y + s], [x + a + A, y - A], [x - A, y - A]]; return L; }, path = (L) => { g.beginPath(); L.forEach(([p, r]) => g.lineTo(p, r)); g.closePath(); };
    path(F(0.03)); g.fillStyle = '#e8e3d6'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.003; g.stroke(); g.fillStyle = INK; const O = F(0.017); beads(g, [...O, O[0]], 0.0048, 0.02); path(F(0.004)); g.fillStyle = '#26221f'; g.fill(); }
  g.restore(); folds(g, W, H, R, 22, 0.13); g.fillStyle = 'rgba(120,100,70,0.25)'; g.fillRect(0, 0, W, 5); return tex(c, false);
}
// how the valance is lit from behind by night: the red strip under the eave, dying downward, white light at the hem
export function valanceGlow() { const [c, g] = canvas(128, 64), R = rng(3), q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#ff5a40'); q.addColorStop(0.3, '#e8604e'); q.addColorStop(0.65, '#cf7a6c'); q.addColorStop(1, '#dcaa9e'); g.fillStyle = q; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 9; i++) { const x = R() * 128, w = 5 + R() * 14, k = g.createLinearGradient(x - w, 0, x + w, 0); k.addColorStop(0, 'rgba(60,10,8,0)'); k.addColorStop(0.5, `rgba(60,10,8,${0.2 + R() * 0.3})`); k.addColorStop(1, 'rgba(60,10,8,0)'); g.fillStyle = k; g.fillRect(x - w, 0, 2 * w, 64); } return tex(c, false); }
export function fringeSheet() { const W = 512, H = 96, [c, g] = canvas(W, H), R = rng(8); g.clearRect(0, 0, W, H); g.fillStyle = '#cdbf9c'; g.fillRect(0, 0, W, 11); g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const x = (i + 0.5) / 150 * W, v = 0.8 + R() * 0.25; g.strokeStyle = `rgb(${226 * v | 0},${216 * v | 0},${190 * v | 0})`; g.lineWidth = 1.5 + R() * 1.2; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + (R() - 0.5) * 5, 50, x + (R() - 0.5) * 9, 80 + R() * 14); g.stroke(); } return tex(c); }
// the cloth under the counter: navy, a gold guard, white and rust palmettes in two rows (eitaa-2899-2)
export function skirtSheet() {
  const N = 512, [c, g] = canvas(N, N), R = rng(12); g.fillStyle = '#17203c'; g.fillRect(0, 0, N, N); g.fillStyle = '#a5683a'; g.fillRect(0, 0, N, 22); g.fillStyle = '#c9a65c'; g.fillRect(0, 22, N, 4);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const x = (i + (j % 2) / 2) * 128, y = 98 + j * 150; for (const X of [x, x + N]) { g.strokeStyle = '#8a7444'; g.lineWidth = 3; g.beginPath(); g.arc(X, y, 46, 0.4 + j, 5.2 + j); g.stroke(); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; g.save(); g.translate(X, y + 12); g.rotate(a + Math.PI / 2); g.fillStyle = k % 2 ? '#d9d3c4' : '#c98a4c'; g.beginPath(); g.ellipse(0, -24, 6.5, 19, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#7e2f2c'; g.beginPath(); g.arc(X, y + 12, 8, 0, TAU); g.fill(); } }
  folds(g, N, N, R, 14, 0.12); return tex(c);
}
