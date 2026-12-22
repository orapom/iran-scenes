// The pictures on the exhibition stands of the east prayer hall (the photo in p02 shows framed pictures, too small to make out): made up, about the
// building itself: 0 its ground plan, drawn from this scene's own measured layout; 1 the front of the south iwan in line; 2 the court with its pool.
import { canvas, tex } from "./canvas.js";
import { archPts } from "../arch.js";
import { HALL, SITE, colX } from "../layout.js";
export function boardTex(kind = 0) {
  const W = 420, H = 600, [c, g] = canvas(W, H); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, W, H); g.fillStyle = '#33455c'; g.fillRect(0, 0, W, 54); g.fillStyle = '#c9a45a'; g.fillRect(0, 54, W, 5); g.lineCap = 'round';
  const C = SITE.CY, arch = (x, y, w, s, r, k = 1) => { g.beginPath(); archPts(w, s, r, 0, 14).forEach(([u, v]) => g.lineTo(x + u * k, y - v * k)); };
  if (kind === 0) {
    const k = 9.6, X = (z) => W / 2 + (z + 19.35) * k * 0.86, Y = (x) => 330 + (x + 2) * k, wall = (x0, z0, x1, z1, w = 5) => { g.lineWidth = w; g.beginPath(); g.moveTo(X(z0), Y(x0)); g.lineTo(X(z1), Y(x1)); g.stroke(); }; g.strokeStyle = '#2b2a2c';
    for (const [x0, x1, z0, z1] of [[-HALL.END_X, HALL.END_X, -HALL.WALL_Y - 0.8, HALL.WALL_Y], [C.x0, C.x1, C.z0 - 14, C.z0 - 5.8]]) { wall(x0, z0, x1, z0); wall(x1, z0, x1, z1); wall(x1, z1, x0, z1); wall(x0, z1, x0, z0); }
    wall(C.x0, C.z0, C.x1, C.z0, 3); wall(C.x0, C.z0, C.x0, C.z1, 6); wall(C.x1, C.z0, C.x1, C.z1, 6); g.fillStyle = '#2b2a2c'; for (const x of colX) for (const z of [-2.05, 2.05]) { g.beginPath(); g.arc(X(z), Y(x), 3, 0, 7); g.fill(); } for (let i = 1; i < 8; i++) { g.fillRect(X(C.z0) - 4, Y(C.x1 - i * 4.125) - 3, 8, 6); g.beginPath(); g.arc(X(C.z0 - 10), Y(C.x1 - i * 4.125), 2.6, 0, 7); g.fill(); }
    g.fillStyle = '#9fc0cc'; g.fillRect(X(-19.35) - 2.25 * k * 0.86, Y(-2) - 8.25 * k, 4.5 * k * 0.86, 16.5 * k); g.strokeRect(X(-19.35) - 2.25 * k * 0.86, Y(-2) - 8.25 * k, 4.5 * k * 0.86, 16.5 * k);
  } else if (kind === 1) {
    const k = 34, x = W / 2, y = 480; g.strokeStyle = '#5c4a3a'; g.lineWidth = 2; g.fillStyle = '#d9c6a2'; g.fillRect(x - 5.35 * k * 0.95, y - 8.6 * k, 10.7 * k * 0.95, 8.6 * k); g.strokeRect(x - 5.35 * k * 0.95, y - 8.6 * k, 10.7 * k * 0.95, 8.6 * k); g.fillStyle = '#4f6c94'; g.fillRect(x - 5 * k, y - 8.4 * k, 10 * k, 0.6 * k);
    for (const [u, y0, w, s, r] of [[0, 0, 5.1, 4.4, 6.95], [-3.8, 0, 1.4, 2, 2.8], [3.8, 0, 1.4, 2, 2.8], [-3.8, 5, 1.4, 1.4, 2.1], [3.8, 5, 1.4, 1.4, 2.1]]) { arch(x + u * k, y - y0 * k, w, s, r, k); g.fillStyle = '#7d8aa8'; g.fill(); g.stroke(); } for (const e of [-1, 1]) { g.fillStyle = '#d9c6a2'; g.fillRect(x + e * 3.6 * k - 22, y - 8.6 * k - 74, 44, 74); g.strokeRect(x + e * 3.6 * k - 22, y - 8.6 * k - 74, 44, 74); }
  } else {
    const q = g.createLinearGradient(0, 80, 0, 330); q.addColorStop(0, '#7fa6cc'); q.addColorStop(1, '#dfe6e6'); g.fillStyle = q; g.fillRect(24, 84, W - 48, 460); g.fillStyle = '#d8c49c'; g.fillRect(24, 260, W - 48, 100); g.fillRect(130, 180, 160, 180); g.fillStyle = '#8088a8'; for (const x of [52, 92, 328, 368]) { arch(x, 360, 30, 50, 68); g.fill(); } arch(210, 360, 84, 100, 144); g.fillStyle = '#5f6890'; g.fill(); g.fillStyle = '#d3c8b0'; g.fillRect(24, 360, W - 48, 184); g.fillStyle = '#7d9c92'; g.beginPath(); g.moveTo(180, 372); g.lineTo(240, 372); g.lineTo(310, 544); g.lineTo(110, 544); g.fill(); g.fillStyle = 'rgba(216,196,156,0.5)'; g.fillRect(180, 380, 60, 90);
  }
  g.strokeStyle = '#6a5a48'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.35; g.fillStyle = '#8a8070'; g.fillRect(60, 562 + i * 8, W - 120 - (i === 3 ? 90 : 0), 2.5); } g.globalAlpha = 1; return tex(c, true, false);
}
