// The banna'i band on the arches along the two rows of columns (Nasir al-Mulk): fifteen bricks across the 0.74 m, copied brick by
// brick from r02 and r03. Buff bricks lie flat in broken bond; the glazed ones stand on end, two courses tall, black and turquoise,
// stepping in crossed lozenges; in the great lozenge of each half arch smaller ones of single bricks, as on the nearest arch in r39. On other arches of
// the hall that place holds a panel of square Kufic (r02, r03, r39), not read yet and so not set (the traced drawing is in NOTES.md#inscriptions). A thin black
// edge with a yellow wave runs down both sides and across the foot.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, TON, BLK, TUR, BUFF } from "./vault-kit.js";

const N = 15, ROWS = 53;        // bricks across; courses from the springing to the crown (4.5 cm each)
export function bandTexture() {
  const W = 640, H = 2048, EDGE = 26, [c, g] = canvas(W, H), R = rng(7), bw = (W - 2 * EDGE) / N, bh = H / ROWS;
  g.fillStyle = '#b3a080'; g.fillRect(0, 0, W, H);
  const X = (x) => EDGE + (x + 0.5) * bw, Y = (y) => H - (y + 0.5) * bh;    // the middle of column x, course y
  const brick = (x, y, w, h, k) => { g.fillStyle = TON(R, k) || BUFF(R); g.fillRect(X(x) - w * bw / 2 + 1.7, Y(y) - h * bh / 2 + 1.7, w * bw - 3.4, h * bh - 3.4); if (k) { g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(X(x) - w * bw / 2 + 4, Y(y) - h * bh / 2 + 4, w * bw * 0.22, h * bh - 8); } };
  for (let y = 0; y < ROWS; y++) for (let x = -1; x < N; x += 2) brick(x + 0.5 + (y % 2), y, 2, 1);
  // the figure is symmetrical about the panel (course 29), and again half way to the next (course 11)
  const PC = 29, HALF = 18, put = (x, d, h, k) => {   // x from the middle, d courses from the panel's middle
    for (const s of x ? [-1, 1] : [1]) for (const q of [-1, 1]) for (const e of d === HALF ? [d] : [d, 2 * HALF - d]) { const y = PC + q * e; if (y > -1.2 && y < ROWS + 1) { g.fillStyle = '#c9b794'; g.fillRect(X(7 + s * x) - bw / 2, Y(y) - h * bh / 2, bw, h * bh); brick(7 + s * x, y, 1, h, k); } } };
  for (let x = 1; x <= 6; x++) put(x, 7 - x + 0.3, 2, TUR);                                    // round the panel
  put(7, 0, 1, TUR); put(0, 6.9, 1, BLK); put(1, 7, 1, TUR); put(0, 8.6, 2, TUR); put(1, 9.2, 2, TUR); put(0, 10.8, 2, TUR); put(2, 9, 1, TUR);
  put(7, 3.6, 2, BLK); put(6, 4.6, 2, BLK); put(5, 5, 1, BLK); put(6, 6.2, 1, BLK); put(3, 7, 1, BLK); put(5, 7, 1, BLK); put(4, 6, 1, BLK); put(4, 8, 1, BLK);
  for (let x = 0; x <= 7; x++) put(x, 15 - x, 2, BLK);                                         // the great crossed lines
  put(1, 16, 2, BLK); put(2, 17, 2, BLK); put(3, HALF, 1, BLK); put(0, HALF, 1, TUR);
  put(4, 15, 2, TUR); put(5, 14, 2, TUR); put(6, 13, 2, TUR); put(7, 12, 2, TUR); put(5, 16, 2, TUR); put(6, 17, 2, TUR); put(7, HALF, 1, TUR); put(3, 15, 1, TUR); put(7, 15, 1, BLK);
  // in the great lozenge smaller ones of single bricks, one in the other, as on the nearest arch in r39, which has no writing
  for (let d = -5; d <= 5; d++) for (let x = -5; x <= 5; x++) { const q = Math.abs(x) + Math.abs(d); if (q > 5) continue; const k = q === 5 || q === 1 ? BLK : q === 3 ? (x % 2 ? TUR : BLK) : q === 0 ? TUR : q === 4 && x === 0 ? TUR : null; g.fillStyle = '#c9b794'; g.fillRect(X(7 + x) - bw / 2, Y(PC + d) - bh / 2, bw, bh); brick(7 + x, PC + d, 1, 1, k); }
  // the edges: black, a yellow wave with a dot in each bend
  const wave = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 36), dx = (x1 - x0) / L, dy = (y1 - y0) / L; g.strokeStyle = '#d9b44e'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= n * 10; i++) { const t = i / (n * 10) * L, o = Math.sin(i / 10 * TAU) * 6.5; g.lineTo(x0 + dx * t - dy * o, y0 + dy * t + dx * o); } g.stroke(); g.fillStyle = '#e8dcc0'; for (let i = 0; i < n * 2; i++) { const t = (i + 0.5) / (n * 2) * L, o = i % 2 ? 6 : -6; g.beginPath(); g.arc(x0 + dx * t - dy * o, y0 + dy * t + dx * o, 2.2, 0, TAU); g.fill(); } };
  g.fillStyle = '#17161c'; g.fillRect(0, 0, EDGE - 3, H); g.fillRect(W - EDGE + 3, 0, EDGE - 3, H); g.fillRect(0, H - 24, W, 24);
  wave((EDGE - 3) / 2, 0, (EDGE - 3) / 2, H); wave(W - (EDGE - 3) / 2, 0, W - (EDGE - 3) / 2, H); wave(0, H - 12, W, H - 12);
  return tex(c, true, false);
}
