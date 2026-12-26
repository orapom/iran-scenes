// The mosaic band round the vestibule's arch (r32), 0.34 m wide, one repeat 1.02 m along it: on white, a long cartouche of six lobes and a round one of four by
// turns, drawn in thick black lines and filled with ochre, in it stepped lozenges of black, white and turquoise bricks with a red heart; between them
// black and turquoise stairs that meet at a small ring; on both edges a row of black diamonds between turquoise lines. Laid brick by brick.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
export const KNOT = { w: 0.34, h: 1.02 };
export function knotTex() {
  const nx = 44, ny = 132, k = 8, [c, g] = canvas(nx * k, ny * k), R = rng(7), OC = '#dba94f', WH = '#dcd8ca', BK = '#17181c', TQ = '#2f8798', RD = '#a23a4a', cx = nx / 2;
  g.fillStyle = '#b9b3a2'; g.fillRect(0, 0, c.width, c.height);
  // the two cartouches as distances: the long one's middle at a quarter of the repeat, the round one's at three quarters (measured: 46 and 27 % of it long)
  const lobe = (x, y) => { const L = [[0, -21, 7.5], [0, 21, 7.5], [-6.5, -11.5, 8], [6.5, -11.5, 8], [-6.5, 11.5, 8], [6.5, 11.5, 8]]; let d = 1e9; for (const [a, b, r] of L) d = Math.min(d, Math.hypot(x - a, y - b) - r); const bx = Math.abs(x) - 13.6, by = Math.abs(y) - 13; return Math.min(d, Math.max(bx, by)); };
  const quad = (x, y) => Math.min(Math.hypot(x, y - 7.5) - 7.2, Math.hypot(x, y + 7.5) - 7.2, Math.hypot(x - 7, y) - 7.2, Math.hypot(x + 7, y) - 7.2, Math.max(Math.abs(x) - 7, Math.abs(y) - 7));
  // bricks: two cells high, one wide, staggered
  for (let j = 0; j < ny / 2; j++) for (let i = 0; i < nx; i++) {
    const x = i + 0.5 - cx, y = j * 2 + 1 + (i % 2), Y = ((y % ny) + ny) % ny, a = lobe(x, Y - 33), b = quad(x, Y - 98), d = Math.min(a, b), long = a < b, yy = long ? Y - 33 : Y - 98, s = Math.abs(x) + Math.abs(yy) * (long ? 0.62 : 0.8);
    let col; if (Math.abs(x) > 16.6) continue;
    if (d < -1.4) col = long ? (s < 1.6 ? TQ : s < 3.4 ? BK : s < 5.4 ? WH : s < 7.2 ? BK : s < 8.6 ? WH : s < 10 ? BK : (Math.abs(x) + Math.abs(Math.abs(yy) - 17)) < 1.4 ? RD : (Math.abs(x) + Math.abs(Math.abs(yy) - 17)) < 3.2 ? BK : (s < 14.5 && i % 3 !== 0) ? TQ : OC) : (s < 1.4 ? OC : s < 3 ? BK : s < 4.6 ? WH : s < 6 ? OC : s < 9.5 && i % 3 ? TQ : OC);
    else { const m = Math.min(Math.abs(Y - 65.5), Math.abs(Y - 0.5), Math.abs(Y - 131.5)), t = Math.abs(x) - m * 0.8; col = Math.abs(x) > 3 && t > 2 && t < 5.2 ? BK : t >= 5.2 && t < 9.5 ? ((i + j) % 3 ? TQ : OC) : WH; }
    const v = 0.9 + R() * 0.14; g.globalAlpha = 1; g.fillStyle = col; const yp = y * k - k; for (const o of [0, -c.height]) { g.fillRect(i * k + 1, yp + o + 1, k - 1.6, 2 * k - 1.6); g.fillStyle = v < 0.97 ? `rgba(0,0,0,${(0.97 - v) * 2})` : `rgba(255,255,255,${(v - 0.97) * 1.6})`; g.fillRect(i * k + 1, yp + o + 1, k - 1.6, 2 * k - 1.6); g.fillStyle = col; }
  }
  // the thick black outlines and the ring between
  const outline = (f, y0) => { const im = g.getImageData(0, 0, c.width, c.height), D = im.data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const d = f((x + 0.5) / k - cx, (y + 0.5) / k - y0); if (d > -0.85 && d < 0.7) { const i = (y * c.width + x) * 4, e = Math.min(1, Math.min(d + 0.85, 0.7 - d) * k * 0.6); D[i] += (24 - D[i]) * e; D[i + 1] += (25 - D[i + 1]) * e; D[i + 2] += (29 - D[i + 2]) * e; } } g.putImageData(im, 0, 0); };
  outline(lobe, 33); outline(quad, 98);
  for (const y of [0, 65.5, 132]) { g.fillStyle = WH; g.beginPath(); g.arc(cx * k, y * k, 3.4 * k, 0, 7); g.fill(); g.strokeStyle = BK; g.lineWidth = 1.7 * k; g.beginPath(); g.arc(cx * k, y * k, 1.9 * k, 0, 7); g.stroke(); }
  // the edges: turquoise, diamonds on white, turquoise
  for (const e of [-1, 1]) { const X = (u) => (cx + e * u) * k, bar = (a, b, col) => { g.fillStyle = col; g.fillRect(Math.min(X(a), X(b)), 0, Math.abs(X(b) - X(a)), c.height); }; bar(16.6, 22, WH); bar(16.6, 17.6, TQ); bar(21, 22, TQ); for (let j = 0; j < ny / 3; j++) { const y = (j + 0.5) * 3 * k, m = X(19.3), r = 1.25 * k; g.fillStyle = BK; g.beginPath(); g.moveTo(m - r, y); g.lineTo(m, y - r * 1.05); g.lineTo(m + r, y); g.lineTo(m, y + r * 1.05); g.fill(); if (j % 6 === 0) { g.fillStyle = 'rgba(60,60,60,0.35)'; g.fillRect(Math.min(X(16.6), X(22)), y + r * 1.15, 5.4 * k, 1.2); } } }
  return tex(c);
}
