// The painted stone king at the left of the wall (shapur-4 laid flat at 480 px to the metre): seen to the hips, turned to the right, a broad crown of squared
// battlements, rows of curls behind the ear, a long lock before the breast, short beard, the right arm broken off above the elbow, the hand at the belt, a
// pleated skirt. Modelled as one body: rounded forms (in that picture's pixels) run into each other, lit from the upper left, and the light laid down in five
// tones with brushed edges, as the painter did; no outlines. P(px, py) takes the picture's pixels to the canvas.
export const meta = {
  id: 'bagh-e-nazar/painted-king', name: { fa: 'شاه سنگی نقاشی‌شده', en: 'Painted stone king' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.3, d: 0.01, h: 2.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 2 },
};
const RAMP = { stone: ['#2b2116', '#5e4b30', '#917749', '#bfa570', '#e2d2a4'], hair: ['#0c0a08', '#1d1711', '#3b3125', '#6d6250', '#b9ae94'], dull: ['#1c150d', '#40321f', '#66522f', '#8b7146', '#b39a68'] };
// x, y, radius at both ends; how far it stands out; how round (0 flat to 1); its colours
const FORMS = [
  [650, 960, 655, 1130, 150, 178, 0, 0.55, 'stone', 'pleat'], [625, 760, 640, 880, 128, 140, 6, 0.6, 'stone', 'fold'], [650, 520, 640, 740, 112, 138, 18, 0.7, 'stone', 'fold'], [745, 560, 790, 670, 78, 74, 34, 0.75, 'stone', 'fold'], [690, 440, 790, 560, 52, 48, 44, 0.8, 'stone', ''],
  [695, 380, 680, 450, 62, 70, 10, 0.8, 'stone', ''], [545, 415, 395, 500, 82, 70, 66, 0.95, 'stone', 'fold'], [350, 545, 335, 575, 50, 34, 40, 0.5, 'hair', ''],
  [400, 745, 470, 800, 34, 46, 70, 0.9, 'stone', ''], [480, 800, 590, 870, 52, 48, 78, 0.9, 'stone', ''], [560, 835, 655, 905, 20, 13, 104, 1, 'stone', ''], [548, 862, 640, 930, 20, 13, 106, 1, 'stone', ''], [532, 886, 612, 944, 19, 12, 104, 1, 'stone', ''],
  [440, 880, 405, 1015, 30, 36, 40, 0.7, 'dull', 'pleat'],
  [560, 260, 560, 350, 92, 100, 20, 0.6, 'hair', ''], [650, 260, 660, 390, 60, 40, 24, 0.6, 'hair', ''], [820, 410, 838, 500, 36, 44, 30, 0.8, 'hair', 'wave'],
  [745, 290, 752, 360, 80, 66, 58, 0.95, 'stone', ''], [752, 400, 758, 432, 56, 34, 60, 0.9, 'dull', 'curl'], [800, 285, 826, 322, 13, 14, 122, 0.9, 'stone', ''], [712, 345, 712, 345, 34, 34, 100, 0.6, 'stone', ''], [700, 262, 826, 262, 12, 9, 122, 0.8, 'stone', ''],
  [500, 215, 850, 232, 22, 20, 104, 0.9, 'hair', ''],
];
// the crown's battlements: squared blocks with a broken upper edge, their corners in the same pixels; how far each stands out, its colours (shapur-4)
const BLOCKS = [
  [[[486, 150], [520, 128], [528, 84], [572, 70], [604, 92], [640, 72], [688, 78], [694, 150], [704, 214], [520, 218], [500, 190]], 74, 'dull'], [[[690, 170], [716, 128], [742, 132], [742, 214], [694, 214]], 58, 'hair'],
  [[[738, 128], [752, 72], [838, 70], [848, 84], [876, 118], [880, 166], [856, 186], [838, 224], [744, 216], [732, 170]], 92, 'stone'],
];
for (const [x, y, s] of [[487, 275, 20], [545, 255, 21], [610, 258, 21], [525, 316, 24], [585, 338, 23], [622, 298, 18], [470, 322, 16], [575, 290, 14], [640, 340, 17], [500, 360, 17], [815, 420, 15], [850, 450, 17], [830, 490, 18], [866, 498, 13]]) FORMS.push([x, y, x, y, s, s, x > 800 ? 62 : 96, 0.9, 'hair', 'ring']);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function king(g, r, P, k) {
  const soft = (L) => { const n = L.length, m = (i) => P((L[i % n][0] + L[(i + 1) % n][0]) / 2, (L[i % n][1] + L[(i + 1) % n][1]) / 2); g.beginPath(); g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...P(...L[i % n]), ...m(i)); g.closePath(); };
  // the painter set him off with a soft darkness behind
  for (const a of [30, 18, 8, 0]) { g.save(); const c = [620, 600]; soft([[455, 120], [560, 40], [870, 40], [890, 160], [850, 260], [895, 440], [860, 560], [880, 680], [830, 780], [860, 1100], [370, 1100], [360, 960], [420, 860], [370, 780], [430, 690], [270, 520], [390, 360], [440, 300]].map(([x, y]) => [x + Math.sign(x - c[0]) * a, y + Math.sign(y - c[1]) * a])); g.fillStyle = 'rgba(12,14,12,.24)'; g.fill(); g.restore(); }
  const st = 2, W = 330, H = 555, X0 = 255, Y0 = 0, Z = new Float32Array(W * H).fill(-1), T = new Uint8Array(W * H);
  // the height of the figure at every point: the forms run into each other over some 12 px
  FORMS.forEach(([ax, ay, bx, by, ra, rb, dz, round, , mark], n) => {
    const m = Math.max(ra, rb) + 2, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    for (let j = Math.max(0, Math.floor((Math.min(ay, by) - m - Y0) / st)); j <= Math.min(H - 1, (Math.max(ay, by) + m - Y0) / st); j++) for (let i = Math.max(0, Math.floor((Math.min(ax, bx) - m - X0) / st)); i <= Math.min(W - 1, (Math.max(ax, bx) + m - X0) / st); i++) {
      const x = X0 + i * st, y = Y0 + j * st, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l)), R = ra + (rb - ra) * t, d = Math.hypot(x - ax - dx * t, y - ay - dy * t) + 2.5 * Math.sin(x * 0.05 + y * 0.03) * Math.sin(y * 0.06), q = d / R; if (q >= 1) continue;
      let h = dz + Math.sqrt(1 - q * q) * R * round; if (mark === 'fold') h += 4.5 * Math.sin((x * 0.75 - y * 0.2) * 0.075 + 2 * Math.sin(y * 0.012)) + 1.2 * Math.sin((x - y * 0.3) * 0.14); if (mark === 'pleat') h += 6 * Math.sin((x - (y - 900) * 0.16) * 0.27); if (mark === 'wave') h += 5 * Math.sin(x * 0.2 + 4 * Math.sin(y * 0.05)); if (mark === 'curl') h += 3.5 * Math.sin(x * 0.42) * Math.sin(y * 0.4); if (mark === 'chip') h += 1.6 * Math.sin(x * 0.05 + 2 * Math.sin(y * 0.03)) * Math.sin(y * 0.06); if (mark === 'ring') h = dz + R * 0.55 * (1 - Math.abs(q - 0.62) / 0.4) + 3 * Math.sin(Math.atan2(y - ay, x - ax) * 2 + q * 5);
      const o = j * W + i, z = Z[o]; if (z < 0) { Z[o] = h; T[o] = n; } else { const e = Math.max(0, 12 - Math.abs(h - z)) / 12; if (h > z) T[o] = n; Z[o] = Math.max(h, z) + e * e * 3; }
    }
  });
  BLOCKS.forEach(([L, dz], n) => {
    const xs = L.map((p) => p[0]), ys = L.map((p) => p[1]);
    for (let j = (Math.min(...ys) - Y0) / st | 0; j <= (Math.max(...ys) - Y0) / st; j++) for (let i = (Math.min(...xs) - X0) / st | 0; i <= (Math.max(...xs) - X0) / st; i++) {
      const x = X0 + i * st, y = Y0 + j * st; let d = 99, inn = false; for (let a = 0, b = L.length - 1; a < L.length; b = a++) { const [ax, ay] = L[a], [bx, by] = L[b], ux = bx - ax, uy = by - ay, t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))); d = Math.min(d, Math.hypot(x - ax - ux * t, y - ay - uy * t)); if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn; }
      if (!inn) continue; const o = j * W + i, h = dz + Math.min(d, 11) * 1.1 - (x - xs[0]) * 0.05 + 2.4 * Math.sin(x * 0.043 + 2 * Math.sin(y * 0.037)) * Math.sin(y * 0.05 + 1) + 0.9 * Math.sin(x * 0.11 + 3 * Math.sin(y * 0.06)) * Math.sin(y * 0.13 + x * 0.03); if (h > Z[o]) { Z[o] = h; T[o] = FORMS.length + n; }
    }
  });
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H), D = im.data, R = Object.fromEntries(Object.entries(RAMP).map(([n, v]) => [n, v.map(rgb)])), at = (i, j, z) => { const v = i < 0 || j < 0 || i >= W || j >= H ? -1 : Z[j * W + i]; return v < 0 ? z - 9 : v; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = j * W + i, z = Z[o]; if (z < 0) continue; const gx = (at(i + 1, j, z) - at(i - 1, j, z)) / (2 * st), gy = (at(i, j + 1, z) - at(i, j - 1, z)) / (2 * st), l = 1 / Math.hypot(gx, gy, 1), x = X0 + i * st, y = Y0 + j * st;
    // what stands higher to the upper left throws its shade here
    let s = 0; for (const e of [5, 10, 18, 28]) { const v = at(i - e * 0.75 | 0, j - e * 0.62 | 0, -99); if (v > -99) s = Math.max(s, (v - z - e * st * 0.75) / 40); }
    // weathered stone: dark runs down the body, scraped pale places, small pits
    const run = T[o] < 16 ? 0.5 + 0.5 * Math.sin(x * 0.043 + 2.6 * Math.sin(y * 0.011 + x * 0.02) + 1.3 * Math.sin(y * 0.027)) * Math.sin(x * 0.12 + 2.4 * Math.sin(y * 0.021 + 1)) : 0.4, wear = T[o] < 16 ? -0.34 * Math.max(0, run - 0.58) / 0.42 + 0.1 * Math.max(0, Math.sin(x * 0.06 + y * 0.045 + 2 * Math.sin(y * 0.03))) * Math.max(0, Math.sin(y * 0.071 - x * 0.03)) - (r() < 0.012 ? 0.2 : 0) + 0.09 * (r() - 0.5) : 0;
    const brush = wear + 0.05 * Math.sin(x * 0.19 + y * 0.31 + 3 * Math.sin(x * 0.043 - y * 0.061)) * Math.sin(y * 0.083 + x * 0.21) + 0.05 * (r() - 0.5), v = Math.max(0, (gx * 0.56 + gy * 0.6 + 0.58) * l) * 1.02 - Math.min(0.45, Math.max(0, s)) + 0.16 + brush, u = Math.min(3.999, Math.max(0, v * 4)), a = Math.floor(u), f = Math.min(1, Math.max(0, (u - a - 0.3) / 0.4)), K = R[FORMS[T[o]]?.[8] || BLOCKS[T[o] - FORMS.length][2]];
    for (let n = 0; n < 3; n++) D[o * 4 + n] = K[a][n] + (K[a + 1][n] - K[a][n]) * f; D[o * 4 + 3] = 255;
  }
  q.putImageData(im, 0, 0); const [x0, y0] = P(X0, Y0), [x1, y1] = P(X0 + W * st, Y0 + H * st); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, x1 - x0, y1 - y0); g.restore();
  // brow, eyes, moustache, mouth: a few soft strokes over the modelled face
  const line = (L, col, w) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P(...L[0])); for (let i = 1; i < L.length - 1; i++) g.quadraticCurveTo(...P(...L[i]), ...P((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2)); g.lineTo(...P(...L[L.length - 1])); g.stroke(); };
  for (const [x, y, w] of [[748, 288, 17], [809, 290, 10]]) { g.fillStyle = 'rgba(66,50,30,.55)'; g.beginPath(); g.ellipse(...P(x, y), w * 1.25 * k, 11 * k, 0.05, 0, 7); g.fill(); g.fillStyle = '#c9b98c'; g.beginPath(); g.ellipse(...P(x, y + 1), w * k, 6.5 * k, 0.05, 0, 7); g.fill(); g.fillStyle = '#2a1f14'; g.beginPath(); g.arc(...P(x + 3, y), 5 * k, 0, 7); g.fill(); }
  line([[722, 272], [752, 262], [780, 274]], 'rgba(58,42,25,.8)', 6); line([[800, 272], [816, 268], [826, 276]], 'rgba(58,42,25,.8)', 5); line([[728, 356], [765, 345], [782, 353], [800, 347], [814, 358]], 'rgba(70,53,32,.85)', 9); line([[756, 371], [788, 372]], 'rgba(112,66,48,.8)', 6);
}
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';
export function build() { const c = document.createElement('canvas'); c.width = 620; c.height = 1120; const g = c.getContext('2d'); g.fillStyle = '#156da9'; g.fillRect(0, 0, 620, 1120); king(g, rng(3), (x, y) => [x - 270, y], 1); return new Mesh(new PlaneGeometry(1.29, 2.33), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
