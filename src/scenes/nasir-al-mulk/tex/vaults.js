// The tiling of the vaults (drawn, after r01, r05, r08, r11, r13, r16, r24, r25): the banna'i band on the arches along the
// rows, the floral band on the middle aisle's cross arches, the scattered glazed bricks of the side aisles' arches, the
// floral and the brick domes seen from below, and the panels of the lozenge net between the arches and the domes.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, TON, BLK, TUR, BUFF } from "./vault-kit.js";
import { scrolls, chain, leaf, rose as tileRose, glaze as tileGlaze } from "./arabesque.js";
import { OCHRE, PLUM, WHITE, DUST, cartouche } from "./strips.js";
export { bandTexture } from "./band.js";
export { domeFloralTexture } from "./dome-floral.js";
export { netTexture } from "./net.js";
// ---- the middle aisle's cross arches, crown to springing (r01, r08): a dusky rose ground under fine scrolls, ochre stems winding up it, small
// cusped fields along the middle, a blue border with a chain of blossoms on both edges
export function archFloralTexture() {
  const w = 0.74, h = 2.45, px = 560, [c, g] = canvas(Math.round(w * px), Math.round(h * px)), R = rng(19), x = w / 2; g.setTransform(c.width / w, 0, 0, c.height / h, 0, 0); g.fillStyle = '#a56b5e'; g.fillRect(0, 0, w, h);   // (y runs down from the crown)
  const half = (f) => { for (const s of [1, -1]) { g.save(); if (s < 0) { g.translate(w, 0); g.scale(-1, 1); } g.beginPath(); g.rect(0, 0, x + 0.001, h); g.clip(); f(); g.restore(); } };
  const P = { ...OCHRE, ground: '#a56b5e', stem: ['#d9b860', '#3f4f86', '#e8dcc0'], small: ['#e8c0b4', '#3f4f86', '#efe4cc', '#d0a045'] }; half(() => scrolls(g, 0.05, 0, x + 0.03, h, 0.034, P, 2));
  // bold ochre stems that wind up the band from curl to curl, a full rose in each
  half(() => { for (let i = 0; i < 15; i++) { const y = 0.1 + i * 0.165, X = i % 2 ? 0.155 : 0.245, r = 0.07, s = i % 2 ? 1 : -1; for (const [lw, col] of [[0.022, '#3a2a3c'], [0.014, '#d8ab48']]) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k / 26, q = r * (1 - 0.7 * t), a = i + s * t * 1.3 * TAU; g.lineTo(X + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); } tileRose(g, X, y, 0.026, DUST[i % 3 === 2 ? 1 : 0], i); leaf(g, X, y + 0.05, 0.07, i % 2 ? 0.6 : 2.4, '#4a6f86'); } });
  // up the middle small cusped fields by turns blue, pale and violet; at the crown a wide blue one
  for (const [y, a, b, f] of [[0, 0.2, 0.26, '#3f6f96'], [0.42, 0.085, 0.12, '#efe0c8'], [0.72, 0.07, 0.09, '#3a4a80'], [1.0, 0.085, 0.12, '#6a3550'], [1.3, 0.07, 0.09, '#efe0c8'], [1.58, 0.085, 0.12, '#3a4a80'], [1.88, 0.07, 0.09, '#6a3550'], [2.16, 0.085, 0.12, '#efe0c8']])
    cartouche(g, x, y, a, b, f, '#e0bc62', '#2a2440', () => { scrolls(g, x - a, y - b, x + a, y + b, 0.026, f === '#efe0c8' ? WHITE : { ...PLUM, ground: f }, 1); for (let k = 0; k < 6; k++) tileRose(g, x + Math.cos(k / 6 * TAU) * a * 0.55, y + Math.sin(k / 6 * TAU) * b * 0.55, a * 0.17, DUST[k % 2], k); tileRose(g, x, y, a * 0.27, DUST[0]); }, 3);
  for (const e of [0.03, w - 0.03]) chain(g, [[e, -0.02], [e, h + 0.02]], 0.056, '#2f3f78', '#d08d9c', '#d0a045', '#4f9298'); tileGlaze(g, w, h, R, 0.15); return tex(c, true, false);
}
// ---- the side aisles' cross arches: buff brick with single black and turquoise bricks in a loose diaper (r04, r11).
// 0.74 m across, repeats every 0.74 m along
export function dotsTexture() {
  const S = 512, [c, g] = canvas(S, S), R = rng(5), n = 16, b = S / n; g.fillStyle = '#a8916c'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) { const o = j % 2 ? 0.5 : 0, d = ((i * 2 + j) % 8 + 8) % 8, e = ((i * 2 - j) % 8 + 8) % 8, k = d === 0 && e === 0 ? BLK : (d === 4 && e === 4) ? TUR : (d === 0 || e === 0) && (j % 4 === 2) ? BLK : null; g.fillStyle = TON(R, k) || BUFF(R); g.fillRect((i + o) * b + 1.5, j * b + 1.5, b - 3, b - 3); }
  for (const x of [0, S - 14]) { g.fillStyle = BLK; g.fillRect(x, 0, 14, S); for (let y = 0; y < S; y += 16) { g.fillStyle = '#d9c48e'; g.fillRect(x + 3, y + 3, 8, 9); } }
  return tex(c);
}

// ---- a side dome from below (r04, r05, r25): courses of buff brick, in them black and turquoise bricks that step up and
// down in sixteen-fold nested lozenges, smaller toward the crown
export function domeBrickTexture(S = 1024) {
  const [c, g] = canvas(S, S), R = rng(9), M = S / 2, N = 26, h = M / N; g.fillStyle = '#9c865f'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < N + 11; j++) {
    const r = (j + 0.5) * h, per = j < 4 ? 2 : j < 9 ? 4 : j < 17 ? 8 : 12, n = 16 * per / (j < 4 ? 2 : 1), off = (j % 2) * 0.5;
    for (let k = 0; k < n; k++) {
      const a = (k + off) / n * TAU, q = (((k + off) / n * 16) % 1 + 1) % 1, u = Math.abs(q - 0.5) * 12, v = (j % 12) - 6, d = u + Math.abs(v);
      const K = j < 2 ? BLK : (d > 1.2 && d < 2.4) ? BLK : (d > 4 && d < 5.1) ? (j % 24 < 12 ? TUR : BLK) : (d > 7 && d < 8) ? BLK : (d < 0.8 || d > 10.2) ? TUR : null;
      g.save(); g.translate(M + Math.cos(a) * r, M + Math.sin(a) * r); g.rotate(a); const w = TAU * r / n; g.fillStyle = TON(R, K) || BUFF(R); g.fillRect(-h / 2 + 1.3, -w / 2 + 1.3, h - 2.6, w - 2.6); g.restore();
    }
  }
  return tex(c, true, false);
}

