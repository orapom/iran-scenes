// The tiles of the courtyard fronts and the north iwan's vault (drawn, after r14, r19, r23, r30, r33, r38).
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
const TAU = Math.PI * 2;
// small curling stems with leaves and flowers all over a repeating square
function vines(g, S, R, n, stems, blooms, k = 1) {
  for (let i = 0; i < n; i++) {
    const X = R() * S, Y = R() * S, r = (14 + R() * 16) * k, a = R() * TAU, s = R() < 0.5 ? 1 : -1, f = (4.5 + R() * 6) * k;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      const x = X + dx, y = Y + dy; if (x < -60 || y < -60 || x > S + 60 || y > S + 60) continue;
      g.strokeStyle = stems[i % stems.length]; g.lineWidth = 2.4 * k; g.beginPath(); for (let t = 0; t <= 12; t++) { const q = r * (1 - t / 12 * 0.75); g.lineTo(x + Math.cos(a + s * t * 0.42) * q, y + Math.sin(a + s * t * 0.42) * q); } g.stroke();
      flower(g, x, y, f, 6, blooms[i % blooms.length], blooms[(i + 1) % blooms.length], a);
    }
  }
}
const joints = (g, W, H, sx, sy) => { g.strokeStyle = 'rgba(70,58,50,0.4)'; g.lineWidth = 1.5; for (let x = 0; x <= W; x += sx) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += sy) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } };
// a ground filled with arabesque: broad quiet scrolls below, small dense ones over them, soft patches of another hue
function field(S, seed, ground, patch, stems, blooms, dens = 1) {
  const [c, g] = canvas(S, S), R = rng(seed); g.fillStyle = ground; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, r = 60 + R() * 110; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, patch); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r); } }
  vines(g, S, R, 60 * dens | 0, stems, blooms, 2.1); vines(g, S, R, 620 * dens | 0, stems, blooms, 0.95); joints(g, S, S, S / 8, S / 8); return c;
}
// the spandrels: pale gold with blue and rose scrolls (r14). 1.6 m per repeat
export function spandrelTexture(S = 1024) { return tex(field(S, 83, '#c5ab78', 'rgba(150,110,130,0.35)', ['#2f5276', '#48787a', '#6d7349', '#8a6a3c'], ['#a2566a', '#34507f', '#e0d0a8', '#c0929a', '#b98a3c'])); }
// rose tiles: old rose under blue-green and cream scrolls (r35, r37, r38). 1.2 m per repeat
export function roseTexture(S = 1024) { return tex(field(S, 47, '#a66a6a', 'rgba(60,70,120,0.4)', ['#2f5276', '#4d7f80', '#d8c598', '#6b3a48'], ['#e0d0a8', '#c98a96', '#34507f', '#c39a4a', '#7c3450'])); }
// the band along the top of every front: white scrollwork on cobalt between two thin borders. In the building this
// band is an inscription; its text is not established here, so no letters (NOTES.md#inscriptions). 1.6 x 0.66 m
export function friezeTexture() {
  const W = 1024, H = 424, [c, g] = canvas(W, H), R = rng(89); g.fillStyle = '#1e3878'; g.fillRect(0, 0, W, H);
  for (const [cl, ph, lw] of [['#e4dcc4', 0, 8], ['#6f9fae', Math.PI, 5], ['#e4dcc4', Math.PI / 2, 6]]) { g.strokeStyle = cl; g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= W; x += 6) g.lineTo(x, H / 2 + Math.sin(x / W * TAU * 3 + ph) * H * 0.2); g.stroke();
    for (let i = 0; i < 12; i++) { const x = (i + 0.25) * W / 12, y = H / 2 + Math.sin(x / W * TAU * 3 + ph) * H * 0.2; g.beginPath(); g.arc(x, y + (i % 2 ? 34 : -34), 26, 0, 4.6); g.stroke(); flower(g, x, y + (i % 2 ? 34 : -34), 10, 6, cl, '#c99b3e'); } }
  for (let k = 0; k < 120; k++) { g.fillStyle = ['#8fb0c0', '#d9cda8', '#c08a94'][k % 3]; g.beginPath(); g.ellipse(R() * W, 70 + R() * (H - 140), 8, 3, R() * 6, 0, TAU); g.fill(); }
  for (const y of [0, H - 48]) { g.fillStyle = '#c7a660'; g.fillRect(0, y, W, 48); g.fillStyle = '#2b7a84'; g.fillRect(0, y + 6, W, 36); for (let x = 16; x < W; x += 32) flower(g, x, y + 24, 12, 6, x % 64 < 32 ? '#efe3c4' : '#c06a80', '#1e3878', x); }
  joints(g, W, H, W / 8, H / 2); return tex(c);
}
// the narrow strips on the piers: a chain of rose and turquoise pointed medallions on blue. 0.42 x 1.1 m
export function stripTexture() {
  const W = 256, H = 670, [c, g] = canvas(W, H), R = rng(97); g.fillStyle = '#34507f'; g.fillRect(0, 0, W, H);
  vines(g, W, R, 60, ['#cdbf98', '#4c8a8a'], ['#c98a96', '#e0d0a8', '#c39a4a'], 0.7); g.save(); g.translate(0, W); vines(g, W, R, 60, ['#cdbf98', '#4c8a8a'], ['#c98a96', '#e0d0a8', '#c39a4a'], 0.7); g.restore(); g.save(); g.translate(0, H - W); vines(g, W, R, 60, ['#cdbf98', '#4c8a8a'], ['#c98a96', '#e0d0a8', '#c39a4a'], 0.7); g.restore();
  for (const [y, h, f, e] of [[H * 0.5, 170, '#97505f', '#d8c598'], [0, 110, '#bfa671', '#34507f'], [H, 110, '#bfa671', '#34507f']]) { g.save(); g.beginPath(); g.moveTo(W / 2, y - h); g.bezierCurveTo(W / 2 + 30, y - h * 0.6, W * 0.84, y - h * 0.5, W * 0.84, y); g.bezierCurveTo(W * 0.84, y + h * 0.5, W / 2 + 30, y + h * 0.6, W / 2, y + h); g.bezierCurveTo(W / 2 - 30, y + h * 0.6, W * 0.16, y + h * 0.5, W * 0.16, y); g.bezierCurveTo(W * 0.16, y - h * 0.5, W / 2 - 30, y - h * 0.6, W / 2, y - h); g.fillStyle = f; g.fill(); g.strokeStyle = '#d8c598'; g.lineWidth = 5; g.stroke(); g.clip();
    for (let k = 0; k < 46; k++) { const x = W * 0.16 + R() * W * 0.68, y2 = y - h + R() * 2 * h; flower(g, x, y2, 7 + R() * 8, 6, ['#d8c598', '#c98a96', '#4d7f80', e][k % 4], '#7c3450', k); g.fillStyle = '#4d7f80'; g.beginPath(); g.ellipse(x + 12, y2 + 8, 9, 3, R() * 6, 0, TAU); g.fill(); } g.restore(); flower(g, W / 2, y, 26, 10, e, '#c39a4a'); flower(g, W / 2, y, 12, 8, '#a2566a', '#e0d0a8'); }
  for (const x of [0, W - 20]) { g.fillStyle = '#d9c793'; g.fillRect(x, 0, 20, H); g.fillStyle = '#2b7a84'; for (let y = 0; y < H; y += 22) g.fillRect(x + 6, y + 4, 8, 13); }
  joints(g, W, H, W / 2, H / 5); return tex(c);
}
// the north iwan's vault from below (r33): five round floral medallions in a cross, star-ribbed fields of rose arabesque
// lozenges between them, turquoise and gold ribs. The whole ceiling in one picture
export function starVaultTexture(S = 1536) {
  const [c, g] = canvas(S, S), R = rng(71), m = S / 2; g.fillStyle = '#a07a6c'; g.fillRect(0, 0, S, S); vines(g, S, R, 2600, ['#5f7f86', '#d9c08a', '#7a4a4a'], ['#a94f6a', '#dcc79a', '#c98a90', '#3f5f8a'], 0.8);
  const line = (p, w, cl) => { g.strokeStyle = cl; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y]) => g.lineTo(m + x * m, m + y * m)); g.stroke(); };
  const rib = (p) => { line(p, 24, '#3a5560'); line(p, 16, '#b9a467'); line(p, 6, '#4a7f7c'); };
  for (let k = 0; k < 4; k++) for (const s of [1, -1]) {
    const t = ([x, y]) => { y *= s; for (let i = 0; i < k; i++) [x, y] = [-y, x]; return [x, y]; };
    // the great kite in each corner, its two inner folds, the frame between the medallions (r33)
    for (const p of [[[1, 1], [0.46, 0.72], [0.17, 0.2]], [[0.46, 0.72], [0.72, 0.46]], [[0.46, 0.72], [0.36, 1]], [[1, 1], [0.6, 0.6], [0.2, 0.2]], [[0.3, 0.52], [0.52, 0.3]], [[0.3, 0.52], [0.46, 0.72]], [[0, 0.72], [0.36, 1]], [[0.24, 0.47], [0.36, 1]]]) rib(p.map(t));
  }
  for (const [x, y, r] of [[0, 0, 0.235], [0, -0.47, 0.235], [0, 0.47, 0.235], [-0.47, 0, 0.235], [0.47, 0, 0.235]]) {
    const X = m + x * m, Y = m + y * m, Q = r * m; g.fillStyle = '#9d5a58'; g.beginPath(); g.arc(X, Y, Q, 0, TAU); g.fill();
    for (let i = 7; i >= 1; i--) { const q = Q * i / 7.4, n = i > 4 ? 32 : 16; for (let k = 0; k < n; k++) { const a = (k + (i % 2) / 2) / n * TAU; flower(g, X + Math.cos(a) * q, Y + Math.sin(a) * q, Math.min(TAU * q / n * 0.55, 18), 6, ['#dcc79a', '#b35a72', '#4a6f96', '#cfa23e'][(i + (k % 2) * 2) % 4], '#efe3c4', a); } }
    g.strokeStyle = '#39606a'; g.lineWidth = 13; g.beginPath(); g.arc(X, Y, Q, 0, TAU); g.stroke(); g.strokeStyle = '#cbb56a'; g.lineWidth = 5; g.stroke(); flower(g, X, Y, 26, 12, '#cfa23e', '#7a2f4c');
  }
  return tex(c, true, false);
}
