// The painted-tile walls of the prayer hall (drawn, after r01, r08, r10, r11, r13): the qibla wall's field of interlocked
// pointed medallions on deep blue, rose, gold and turquoise, and the calmer blue-and-yellow grid of the north wall's panel.
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
const TAU = Math.PI * 2;
const ogee = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w * 0.25, y - h * 0.6, x + w, y - h * 0.55, x + w, y); g.bezierCurveTo(x + w, y + h * 0.55, x + w * 0.25, y + h * 0.6, x, y + h); g.bezierCurveTo(x - w * 0.25, y + h * 0.6, x - w, y + h * 0.55, x - w, y); g.bezierCurveTo(x - w, y - h * 0.55, x - w * 0.25, y - h * 0.6, x, y - h); };
const finish = (g, W, H, R, n) => { g.strokeStyle = 'rgba(30,24,30,0.35)'; g.lineWidth = 1.4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * W / n, 0); g.lineTo(i * W / n, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / n); g.lineTo(W, i * H / n); g.stroke(); } for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '40,24,20'},${0.03 + R() * 0.06})`; g.fillRect(R() * W, R() * H, 2, 2); } };
// 1.2 x 1.2 m per repeat
export function qiblaTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(61); g.fillStyle = '#24386c'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 230; k++) { const x = R() * S, y = R() * S, r = 7 + R() * 9, k5 = k % 5; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) flower(g, x + dx, y + dy, r, 6, ['#c65f80', '#d9b04e', '#e9dcbc', '#8fb8c4', '#a03c5e'][k5], '#f1e4c0', k); }
  g.lineWidth = 5; for (const s of [0, 1]) for (let i = 0; i < 4; i++) { g.strokeStyle = s ? '#3f8a7a' : '#c99b3e'; g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, (i + 0.5) * S / 4 + Math.sin(x / S * TAU * 2 + s * Math.PI) * S / 10); g.stroke(); }
  const med = (x, y, w, h, f, e) => { ogee(g, x, y, w, h); g.fillStyle = f; g.fill(); g.strokeStyle = '#e9dcbc'; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#33a0aa'; g.lineWidth = 3; g.stroke(); flower(g, x, y, w * 0.42, 9, e, '#f0cc5a'); for (const s of [-1, 1]) { flower(g, x, y + s * h * 0.52, w * 0.2, 6, '#d9b04e', '#8a2f4e'); flower(g, x + s * w * 0.55, y, w * 0.18, 6, '#d9b04e', '#8a2f4e'); for (const t of [-1, 1]) { g.fillStyle = '#3f7a5a'; g.beginPath(); g.ellipse(x + s * w * 0.36, y + t * h * 0.36, w * 0.2, w * 0.07, s * t * 0.8, 0, TAU); g.fill(); } } };
  for (const [x, y, f, e] of [[0.5, 0.5, '#a8506c', '#f0d2d4'], [0, 0, '#3a6a94', '#dc8ca0'], [1, 0, '#3a6a94', '#dc8ca0'], [0, 1, '#3a6a94', '#dc8ca0'], [1, 1, '#3a6a94', '#dc8ca0']]) med(x * S, y * S, S * 0.17, S * 0.25, f, e);
  for (const [x, y] of [[0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) med(x * S, y * S, S * 0.1, S * 0.13, '#c39a48', '#8a2f4e');
  finish(g, S, S, R, 6); return tex(c);
}
// 0.62 x 0.8 m per repeat: one medallion
export function panelGridTexture() {
  const W = 512, H = 660, [c, g] = canvas(W, H), R = rng(67); g.fillStyle = '#8fa9b4'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 150; k++) { const x = R() * W, y = R() * H, r = 6 + R() * 8; for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) flower(g, x + dx, y + dy, r, 5, ['#d9b04e', '#e9dcbc', '#45669a', '#c98a98'][k % 4], '#7a5a2a', k); }
  ogee(g, W / 2, H / 2, W * 0.36, H * 0.38); g.fillStyle = '#d3b45e'; g.fill(); g.strokeStyle = '#2d4a86'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#efe4c4'; g.lineWidth = 3; g.stroke();
  flower(g, W / 2, H / 2, 74, 10, '#c98a98', '#f0dc9a'); flower(g, W / 2, H / 2, 34, 8, '#2d4a86', '#efe4c4');
  for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) { flower(g, x, y, 70, 8, '#45669a', '#d9b04e'); flower(g, x, y, 32, 6, '#efe4c4', '#c98a98'); }
  finish(g, W, H, R, 4); return tex(c);
}
