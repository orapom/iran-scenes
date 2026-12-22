// Drawing helpers shared by the vaults' tile pictures (Nasir al-Mulk): glazed-brick colours with their own firing, a dense
// arabesque, a rose, the speckle of old glaze. (Helpers, not a part.)
import { flower } from "./canvas.js";
export const TAU = Math.PI * 2;
// (every glazed brick its own tone: the blacks run to brown and blue, the turquoises from green to near cobalt)
export const TON = (R, k) => { if (!k || k[0] !== '#') return k; const f = 0.78 + R() * 0.45, p = parseInt(k.slice(1), 16), h = (R() - 0.5) * 26, q = (v, d) => Math.max(0, Math.min(255, v * f + d)) | 0; return `rgb(${q(p >> 16, k === BLK ? h * 0.4 : 0)},${q(p >> 8 & 255, k === BLK ? 0 : h * 0.6)},${q(p & 255, h)})`; };
export const BLK = '#17171d', TUR = '#2b8ea6', COB = '#20357f', BUFF = (R, k = 1) => { const v = (0.92 + R() * 0.12) * k; return `rgb(${224 * v | 0},${204 * v | 0},${170 * v | 0})`; };

// a dense arabesque: many small curling stems with leaves and flowers in the given colours, over a rectangle
export const arabesque = (g, R, x0, y0, w, h, n, stems, blooms, size = 1) => {
  g.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const x = x0 + R() * w, y = y0 + R() * h, r = (9 + R() * 12) * size, a = R() * TAU, s = R() < 0.5 ? 1 : -1;
    g.strokeStyle = stems[k % stems.length]; g.lineWidth = (1.6 + R() * 1.4) * size; g.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12, q = r * (1 - t * 0.75); g.lineTo(x + Math.cos(a + s * t * 5) * q, y + Math.sin(a + s * t * 5) * q); } g.stroke();
    flower(g, x, y, (4 + R() * 5) * size, 5 + (k % 3), blooms[k % blooms.length], blooms[(k + 2) % blooms.length], a);
    for (let i = 0; i < 2; i++) { g.fillStyle = stems[(k + 1) % stems.length]; g.beginPath(); g.ellipse(x + Math.cos(a + i * 2) * r, y + Math.sin(a + i * 2) * r, 5 * size, 2 * size, a + i * 2 + 1, 0, TAU); g.fill(); }
  }
};

export const glaze = (g, W, H, R) => { for (let k = 0; k < W * H / 260; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '50,30,20'},${0.03 + R() * 0.06})`; g.fillRect(R() * W, R() * H, 2, 2); } };

// a rose as the Shiraz tiles paint it: a round pink bloom, darker folds, a pale heart (r13)
export const rose = (g, x, y, r, R, tone = 0) => {
  const [a, b, c] = [['#d9778f', '#b4405f', '#f3d3cf'], ['#e39aa6', '#c25872', '#f8e4da'], ['#c65f7c', '#8f2f4c', '#eebfc0']][tone % 3];
  g.fillStyle = a; g.beginPath(); for (let k = 0; k <= 30; k++) { const t = k / 30 * TAU, q = r * (0.93 + 0.1 * Math.cos(5 * t + x)); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.fill();
  g.strokeStyle = b; g.lineWidth = Math.max(0.7, r * 0.11); for (const [q, s] of [[0.72, 0], [0.5, 2], [0.28, 4]]) { const o = s + R() * 2; g.beginPath(); g.arc(x, y, r * q, o, o + 4.4); g.stroke(); }
  g.fillStyle = c; g.beginPath(); g.arc(x - r * 0.12, y - r * 0.12, r * 0.2, 0, TAU); g.fill();
};
