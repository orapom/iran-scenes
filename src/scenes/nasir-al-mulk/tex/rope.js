// The rope of cut bricks (r14, r30, r35, r37): buff bricks set on edge across the band, their corners rounded, every joint a slip of turquoise
// glaze; and plain brick courses for the soffits of arches. Drawn. ROPE, COURSE: metres to a repeat.
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
export const ROPE = 0.52, COURSE = 1.1;
export function ropeTex() {
  const W = 128, H = 640, n = 8, s = H / n, [c, g] = canvas(W, H), R = rng(19); g.fillStyle = '#6d7a66'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) {
    const y = i * s, v = 0.9 + R() * 0.16, q = g.createLinearGradient(0, y, 0, y + s); q.addColorStop(0.0, `rgb(${168 * v | 0},${146 * v | 0},${104 * v | 0})`); q.addColorStop(0.3, `rgb(${232 * v | 0},${212 * v | 0},${168 * v | 0})`); q.addColorStop(0.62, `rgb(${222 * v | 0},${200 * v | 0},${154 * v | 0})`); q.addColorStop(0.8, `rgb(${150 * v | 0},${128 * v | 0},${92 * v | 0})`);
    g.fillStyle = q; g.beginPath(); g.roundRect(3, y + 4, W - 6, s * 0.76, 12); g.fill(); g.fillStyle = i % 2 ? '#3f8f92' : '#4a7f7c'; g.fillRect(6, y + s * 0.84, W - 12, s * 0.12);
  }
  for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '70,54,34' : '255,244,216'},${R() * 0.16})`; g.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 2); }
  return tex(c);
}
// 1.1 m square: 20 courses along v (the arch), bricks 22 cm along u (its depth)
export function courseTex() {
  const S = 880, [c, g] = canvas(S, S), R = rng(29), h = S / 20, w = S / 5; g.fillStyle = '#c9bb9c'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 20; j++) for (let i = -1; i < 5; i++) { const v = 0.88 + R() * 0.17, t = R() * 14; g.fillStyle = `rgb(${234 * v | 0},${(214 - t) * v | 0},${(172 - t) * v | 0})`; g.fillRect(i * w + (j % 2) * w / 2 + 3, j * h + 3, w - 6, h - 6); g.fillStyle = 'rgba(90,70,40,0.16)'; g.fillRect(i * w + (j % 2) * w / 2 + 3, j * h + h - 9, w - 6, 5); }
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${R() < 0.6 ? '96,76,48' : '255,246,222'},${R() * 0.14})`; g.fillRect(R() * S, R() * S, 1 + R() * 3, 1 + R() * 2); }
  return tex(c);
}
