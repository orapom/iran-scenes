// The ornament of the kiswa, the curtain and the door, drawn on a canvas: scrolling vines with leaves and lotus
// blossoms, cartouches, roundels, rosettes. The real work is mostly Quranic writing: its exact layout is not verified
// (notes/kaaba-inside.md), so every written field here carries plain vine ornament of the same density, never letters.
import { rng } from '../../../tex.js';

const T = Math.PI * 2;
export function leaf(g, x, y, a, l, w) {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -w, l, 0); g.quadraticCurveTo(l * 0.45, w, 0, 0); g.fill(); g.restore();
}
export function lotus(g, x, y, a, s) { for (const k of [-1.0, -0.5, 0, 0.5, 1.0]) leaf(g, x, y, a + k * 0.75, s * (1 - Math.abs(k) * 0.25), s * 0.17); }
function spiral(g, x, y, r, a, dir) {
  g.beginPath(); for (let i = 0; i <= 16; i++) { const t = i / 16, q = a + dir * t * 4.4, k = r * (1 - t * 0.78); const px = x + Math.cos(q) * k, py = y + Math.sin(q) * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
}
// a vine along a band from (x, y) w by h, horizontal; use vineV for an upright one
export function vine(g, x, y, w, h, { seed = 1, lw = 0.06, rows = 1 } = {}) {
  const r = rng(seed * 7919 + 13); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineCap = g.lineJoin = 'round';
  const rh = h / rows;
  for (let j = 0; j < rows; j++) {
    // the stem swings from edge to edge; every bay it leaves is filled by a scroll with a blossom at its heart, leaves
    // along its back, and buds in the corners, so the ground nearly disappears as in the raised gold work
    const mid = y + rh * (j + 0.5), amp = rh * 0.36, n = Math.max(1, Math.round(w / (rh * 1.5))), per = w / n, ph = j % 2 ? 0.5 : 0;
    g.lineWidth = Math.max(1, rh * lw * 1.15); g.beginPath();
    for (let i = 0; i <= n * 16; i++) { const px = x + i / 16 * per, py = mid + Math.sin((i / 16 + ph) * T) * amp; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    g.lineWidth = Math.max(1, rh * lw);
    for (let k = -2; k < n * 2 + 2; k++) {
      const cx = x + (k / 2 + 0.25 - ph) * per, up = k % 2 === 0 ? 1 : -1, sr = Math.min(rh * 0.3, per * 0.21), cy = mid - up * amp * 0.28;
      spiral(g, cx, cy, sr, up > 0 ? 0.3 : 3.44, up);
      if ((k & 3) === 1) lotus(g, cx, cy + up * sr * 0.4, -up * 1.57, sr * 0.8); else for (const q of [0, 2.1, 4.2]) leaf(g, cx, cy, q + r(), sr * 0.62, sr * 0.17);
      for (const q of [-0.9, 0, 0.9]) leaf(g, cx + Math.sin(q) * sr * 1.05, cy - up * Math.cos(q) * sr * 1.05, -up * 1.57 + q * up + 0.5, rh * 0.17, rh * 0.05);
      for (const q of [-1, 1]) { const bx = cx + q * per * 0.215, by = mid + up * amp * 0.86; leaf(g, bx, by, up > 0 ? 1.57 + q * 1.1 : -1.57 - q * 1.1, rh * 0.18, rh * 0.055); g.beginPath(); g.arc(bx - q * rh * 0.07, by - up * rh * 0.06, rh * 0.032, 0, T); g.fill(); }
    }
  }
  g.restore();
}
export function vineV(g, x, y, w, h, o) { g.save(); g.translate(x + w, y); g.rotate(Math.PI / 2); vine(g, 0, 0, h, w, o); g.restore(); }
// a field with rounded, ogee or lobed ends
export function cartouchePath(g, x, y, w, h, kind = 'round') {
  const r = h / 2; g.beginPath();
  if (kind === 'round') { g.roundRect(x, y, w, h, Math.min(r, w / 2)); return; }
  const q = Math.min(r, w * 0.2);
  g.moveTo(x + q, y); g.lineTo(x + w - q, y); g.quadraticCurveTo(x + w - q * 0.9, y + r * 0.6, x + w - q * 0.3, y + r * 0.62); g.quadraticCurveTo(x + w - q * 0.1, y + r * 0.8, x + w, y + r);
  g.quadraticCurveTo(x + w - q * 0.1, y + r * 1.2, x + w - q * 0.3, y + r * 1.38); g.quadraticCurveTo(x + w - q * 0.9, y + r * 1.4, x + w - q, y + h); g.lineTo(x + q, y + h);
  g.quadraticCurveTo(x + q * 0.9, y + r * 1.4, x + q * 0.3, y + r * 1.38); g.quadraticCurveTo(x + q * 0.1, y + r * 1.2, x, y + r); g.quadraticCurveTo(x + q * 0.1, y + r * 0.8, x + q * 0.3, y + r * 0.62); g.quadraticCurveTo(x + q * 0.9, y + r * 0.6, x + q, y); g.closePath();
}
export function pendantPath(g, cx, cy, w, h) {   // the lamp-shaped pendants: pointed top and foot, a round belly
  const a = w / 2, b = h / 2; g.beginPath(); g.moveTo(cx, cy - b);
  g.bezierCurveTo(cx + a * 0.25, cy - b * 0.7, cx + a * 0.9, cy - b * 0.55, cx + a, cy + b * 0.05); g.bezierCurveTo(cx + a, cy + b * 0.55, cx + a * 0.45, cy + b * 0.62, cx, cy + b);
  g.bezierCurveTo(cx - a * 0.45, cy + b * 0.62, cx - a, cy + b * 0.55, cx - a, cy + b * 0.05); g.bezierCurveTo(cx - a * 0.9, cy - b * 0.55, cx - a * 0.25, cy - b * 0.7, cx, cy - b); g.closePath();
}
export function rosette(g, x, y, r, n = 12) {
  g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, r * 0.06); const w = r * 1.5 / n;
  for (let k = 0; k < n; k++) { const a = k / n * T, b = a + T / n / 2; leaf(g, x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36, a, r * 0.62, w); leaf(g, x + Math.cos(b) * r * 0.62, y + Math.sin(b) * r * 0.62, b, r * 0.36, w * 0.7); spiral(g, x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5, w * 0.75, a, 1); }
  g.beginPath(); g.arc(x, y, r * 0.17, 0, T); g.fill(); g.lineWidth = r * 0.05; g.beginPath(); g.arc(x, y, r * 0.29, 0, T); g.stroke();
  g.restore();
}
export function ring(g, x, y, r, lw) { g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, T); g.stroke(); }
// the corner pieces between a round field and its square frame
export function corners(g, x, y, w, h, s) { for (const [cx, cy, a] of [[x, y, 0.785], [x + w, y, 2.356], [x + w, y + h, -2.356], [x, y + h, -0.785]]) { lotus(g, cx, cy, a, s); } }
export function field(g, x, y, w, h, { ink, line, bg, kind = 'round', seed = 1, rows = 1, lw = 2, pad = 0.12, thick = 0.07 }) {
  g.fillStyle = bg; cartouchePath(g, x, y, w, h, kind); g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.stroke();
  g.save(); cartouchePath(g, x + lw * 1.5, y + lw * 1.5, w - lw * 3, h - lw * 3, kind); g.clip(); g.fillStyle = g.strokeStyle = ink;
  vine(g, x + h * 0.12, y + h * pad, w - h * 0.24, h * (1 - pad * 2), { seed, rows: rows + 1, lw: thick * 1.3 }); g.restore();
}
