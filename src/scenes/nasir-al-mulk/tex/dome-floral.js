// A dome of the middle aisle from below (Nasir al-Mulk; r13, r16, r02): from a dark star in the crown, tier on tier of petals drawn in
// yellow lines, each with a rose; a ring of twenty-four heart-shaped cartouches, blue, three roses in each, a yellow leaf between
// them; outside it a wide band of pale ground crowded with roses and dark green sprays; the rim small yellow arches between
// turquoise lines. u, v: the crown at (0.5, 0.5), the rim at radius 0.5.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, glaze, rose } from "./vault-kit.js";

export function domeFloralTexture(S = 2048) {
  const [c, g] = canvas(S, S), R = rng(41), M = S / 2, P = (r, a) => [M + Math.cos(a) * r * M, M + Math.sin(a) * r * M], N = 24;
  const bg = g.createRadialGradient(M, M, 0, M, M, M); for (const [t, k] of [[0, '#3c3a5e'], [0.18, '#5d3f63'], [0.42, '#7d4a68'], [0.7, '#8a5a78'], [0.74, '#cdb9bb'], [1, '#d2b3b0']]) bg.addColorStop(t, k); g.fillStyle = bg; g.fillRect(0, 0, S, S);
  g.lineCap = g.lineJoin = 'round';
  const scroll = (r, a, q, col, lw) => { const [x, y] = P(r, a), s = R() < 0.5 ? 1 : -1, o = R() * TAU; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 12; i++) { const t = i / 12, k = q * M * (1 - t * 0.8); g.lineTo(x + Math.cos(o + s * t * 5) * k, y + Math.sin(o + s * t * 5) * k); } g.stroke(); };
  const leafA = (x, y, l, w, a, k) => { g.fillStyle = k; g.beginPath(); g.ellipse(x, y, l, w, a, 0, TAU); g.fill(); };
  // the outer band: stems, sprays, roses in three staggered rows
  for (let k = 0; k < 1500; k++) scroll(0.72 + R() * 0.2, R() * TAU, 0.008 + R() * 0.012, ['#3d5e8f', '#8f4a62', '#2f6a5c', '#b98a3a'][k % 4], 1.6);
  for (let k = 0; k < N * 2; k++) { const a = (k + 0.5) / (N * 2) * TAU; for (let q = -3; q <= 3; q++) { const [x, y] = P(0.845 + 0.012 * (3 - Math.abs(q)), a + q * 0.011); leafA(x, y, M * 0.024, M * 0.0045, a + q * 0.24, '#1f4f43'); } }
  for (const [r, n, q, o] of [[0.768, 48, 0.018, 0.5], [0.812, 48, 0.0235, 0], [0.872, 72, 0.0165, 0.5], [0.905, 96, 0.011, 0]]) for (let k = 0; k < n; k++) { const a = (k + o) / n * TAU, [x, y] = P(r, a); for (const s of [-1, 1]) { const [lx, ly] = P(r + 0.004, a + s * q * 1.35 / r); leafA(lx, ly, M * q * 0.62, M * q * 0.26, a + s * 0.9, k % 2 ? '#2f7a68' : '#35589a'); } rose(g, x, y, M * q, R, k); }
  // the ring of hearts
  const heart = (r0, r1, a, d) => { g.beginPath(); g.moveTo(...P(r1, a)); for (const s of [1, -1]) { const Q = s > 0 ? [[r1 - 0.03, a + d * 0.25], [r1 - 0.045, a + d], [(r0 + r1) / 2, a + d]] : null; if (Q) { g.bezierCurveTo(...P(...Q[0]), ...P(...Q[1]), ...P(...Q[2])); g.bezierCurveTo(...P(r0 + 0.012, a + d), ...P(r0 - 0.012, a + d * 0.55), ...P(r0 + 0.02, a)); } else { g.bezierCurveTo(...P(r0 - 0.012, a - d * 0.55), ...P(r0 + 0.012, a - d), ...P((r0 + r1) / 2, a - d)); g.bezierCurveTo(...P(r1 - 0.045, a - d), ...P(r1 - 0.03, a - d * 0.25), ...P(r1, a)); } } g.closePath(); };
  const ring = (r0, r1, n, o, fill, q, roses) => { const d = Math.PI / n * 0.93; for (let k = 0; k < n; k++) { const a = (k + o) / n * TAU; heart(r0, r1, a, d); g.fillStyle = fill[k % fill.length]; g.fill(); g.save(); g.clip(); for (let i = 0; i < 16; i++) scroll(r0 + (r1 - r0) * R(), a + (R() - 0.5) * 2 * d, q * 0.75, i % 2 ? '#c9a54a' : '#7fb0c8', 1.6); g.restore(); heart(r0, r1, a, d); g.strokeStyle = '#1d2f66'; g.lineWidth = M * 0.0075; g.stroke(); g.strokeStyle = '#e0bc4e'; g.lineWidth = M * 0.004; g.stroke(); for (const [t, s, z] of roses) { const [x, y] = P(r0 + (r1 - r0) * t, a + s * d); rose(g, x, y, M * q * z, R, k + (s ? 1 : 0)); } } };
  // yellow pointed leaves behind the hearts reach out into the pale band
  for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * TAU; g.fillStyle = '#efe2c8'; g.strokeStyle = '#d9ae3e'; g.lineWidth = M * 0.005; g.beginPath(); g.moveTo(...P(0.6, a - 0.1)); g.quadraticCurveTo(...P(0.7, a - 0.07), ...P(0.765, a)); g.quadraticCurveTo(...P(0.7, a + 0.07), ...P(0.6, a + 0.1)); g.fill(); g.stroke(); rose(g, ...P(0.7, a), M * 0.016, R, 1); }
  ring(0.55, 0.735, N, 0, ['#2b4fa6'], 0.03, [[0.62, 0, 0.95], [0.32, 0.45, 0.78], [0.32, -0.45, 0.78]]);
  ring(0.415, 0.565, N, 0.5, ['#6d3f6e', '#3f5592'], 0.026, [[0.6, 0, 0.95], [0.28, 0, 0.6]]);
  ring(0.305, 0.43, N, 0, ['#8a4460'], 0.021, [[0.6, 0, 0.9]]); ring(0.22, 0.32, N, 0.5, ['#5b3a68', '#8a4460'], 0.0145, [[0.58, 0, 0.9]]); ring(0.155, 0.235, N, 0, ['#a4853c'], 0.0105, [[0.6, 0, 0.8]]);
  // the star in the crown: rings of black-blue petals with cream and rose ends
  for (const [r, n, a, b] of [[0.165, 24, '#1f2140', '#c9b48c'], [0.125, 24, '#8f4a62', '#23264a'], [0.085, 16, '#17182c', '#5f93a6'], [0.045, 12, '#c98a96', '#17182c'], [0.018, 8, '#17182c', '#17182c']]) for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * TAU, d = Math.PI / n; g.fillStyle = k % 2 ? a : b; g.beginPath(); g.moveTo(M, M); g.lineTo(...P(r * 0.86, t - d)); g.quadraticCurveTo(...P(r * 1.12, t), ...P(r * 0.86, t + d)); g.fill(); }
  // the rim
  const line = (r, w, k) => { g.strokeStyle = k; g.lineWidth = w * M; g.beginPath(); g.arc(M, M, r * M, 0, TAU); g.stroke(); };
  line(0.968, 0.075, '#23407e'); for (let k = 0; k < 96; k++) { const a = k / 96 * TAU, d = Math.PI / 96; g.strokeStyle = '#e0bc4e'; g.lineWidth = M * 0.0045; g.beginPath(); g.moveTo(...P(0.952, a - d)); g.quadraticCurveTo(...P(0.93, a - d * 0.6), ...P(0.922, a)); g.quadraticCurveTo(...P(0.93, a + d * 0.6), ...P(0.952, a + d)); g.stroke(); rose(g, ...P(0.94, a + d), M * 0.0075, R, k); }
  line(0.958, 0.008, '#efe3c6'); line(0.968, 0.012, '#2f98a0'); line(0.982, 0.016, '#17182c'); line(0.995, 0.012, '#2f98a0');
  glaze(g, S, S, R); return tex(c, true, false);
}
