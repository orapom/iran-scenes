// The tiling of the vaults (drawn, after r01, r05, r08, r11, r13, r16, r24, r25): the banna'i band on the arches along the
// rows, the floral band on the middle aisle's cross arches, the scattered glazed bricks of the side aisles' arches, the
// floral and the brick domes seen from below, and the panels of the lozenge net between the arches and the domes.
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
import { TAU, TON, BLK, TUR, BUFF, arabesque, glaze, rose } from "./vault-kit.js";
export { bandTexture } from "./band.js";
export { domeFloralTexture } from "./dome-floral.js";
export { netTexture } from "./net.js";
// ---- the middle aisle's cross arches, springing to apex: old gold ground under a dense blue-green arabesque, at the crown
// a turquoise-blue field, medallions of roses under it, a border of cobalt with a chain of small flowers and a turquoise line (r13, r16)
export function archFloralTexture() {
  const W = 384, H = 1280, [c, g] = canvas(W, H), [hc, q] = canvas(W / 2, H), R = rng(19);
  q.fillStyle = '#b48c3c'; q.fillRect(0, 0, W / 2, H);
  arabesque(q, R, 30, 0, W / 2 - 30, H, 1150, ['#2b5a6e', '#e2cd96', '#3f7a55', '#33508c'], ['#c0506e', '#efe0c0', '#d890a0', '#8f3052', '#2f4f8c'], 0.66);
  // over it yellow-ground scrolls in dark line, a rose in every bend (r13)
  for (let k = 0; k < 150; k++) { const x = 34 + R() * (W / 2 - 34), y = R() * H, r = 12 + R() * 16, o = R() * TAU, s = R() < 0.5 ? 1 : -1; for (const [lw, st] of [[5, '#d2a742'], [1.8, '#2a2a4c']]) { q.strokeStyle = st; q.lineWidth = lw; q.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20, e = r * (1 - 0.8 * t); q.lineTo(x + Math.cos(o + s * t * 5.5) * e, y + Math.sin(o + s * t * 5.5) * e); } q.stroke(); } rose(q, x, y, r * 0.42, R, k); }
  // on the band's middle line, half of each: at the crown a great turquoise-blue field, under it a pale lobed one round a dark oval, then
  // two small medallions of a single rose, one over the other, down to the foot
  const X = W / 2, half = (y, w, h, lobes, fill, line) => { q.beginPath(); for (let i = 0; i <= 60; i++) { const t = Math.PI / 2 + i / 60 * Math.PI, e = 1 - 0.16 * Math.abs(Math.sin(t * lobes)); q.lineTo(X + Math.cos(t) * w * e, y - Math.sin(t) * h * e); } q.closePath(); q.fillStyle = fill; q.fill(); q.strokeStyle = line; q.lineWidth = 5; q.stroke(); };
  const fillIn = (n, w, h, y, stems, r) => { q.save(); q.clip(); arabesque(q, R, X - w, y - h, w, 2 * h, n, stems, ['#e39aa6', '#efe2c2', '#d9778f'], 0.7); for (let k = 0; k < n / 7; k++) rose(q, X - R() * w, y + (R() - 0.5) * 2 * h, r * (0.7 + R() * 0.5), R, k); q.restore(); };
  half(0, 150, 215, 5, '#3a8fb4', '#1f3f86'); fillIn(150, 150, 215, 0, ['#bfe0e6', '#1f3f86', '#2f7a68'], 11);
  half(330, 118, 130, 4, '#d9cfc0', '#6d3f6e'); fillIn(60, 118, 130, 330, ['#8a4460', '#35589a'], 9); half(330, 48, 78, 3, '#26324f', '#d9b04a'); for (const y of [300, 335, 368]) rose(q, X - 10, y, 17, R, y);
  for (const [y, r, f, l] of [[560, 66, '#7d3a56', '#2c4f98'], [760, 56, '#cfc4b4', '#a23f5c'], [980, 66, '#2c4470', '#d9b04a'], [1170, 50, '#7d3a56', '#2c4f98']]) { half(y, r, r * 1.35, 3, f, l); rose(q, X, y, r * 0.55, R, y); for (const s of [-1, 1]) rose(q, X - r * 0.35, y + s * r * 0.75, r * 0.22, R, 1); }
  g.drawImage(hc, 0, 0); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(hc, 0, 0); g.restore();
  for (const s of [0, 1]) { const x = s ? W - 40 : 0; g.fillStyle = '#1f3358'; g.fillRect(x, 0, 40, H); g.fillStyle = '#3b8088'; g.fillRect(s ? x : 34, 0, 6, H); g.fillStyle = '#d9c79a'; g.fillRect(s ? W - 5 : 0, 0, 5, H); for (let y = 12; y < H; y += 24) flower(g, x + 20, y, 7, 6, y % 48 < 24 ? '#d98a9d' : '#cfae5c', '#efe2c2', y); }
  glaze(g, W, H, R); return tex(c, true, false);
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

