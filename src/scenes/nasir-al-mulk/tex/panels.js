// The painted-tile panels of the Nasir al-Mulk fronts, each drawn for its own place at its own size (r14, r19, r23, r30, r35,
// r37, r38): the spandrels over the arches (a half drawn, mirrored by the material), the pier strips, the tall niche and
// recess panels, the square panels. y runs up in the drawings' metres.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { archPts } from "../arch-profile.js";
import { TAU, INK, PAL, rose, blossom, scroll, scrolls, medallion, vase, chain, brickRope, glaze } from "./arabesque.js";

// a canvas w x h metres at px per metre, its context scaled to metres with y up
function sheet(w, h, px) { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height); return [c, g]; }

// the right half of a spandrel: x from the arch's axis (0) to hw, y from y0 to y1; a: the arch { w, spring, crown }
export function spandrelHalf(a, hw, y0, y1, ground = 'lav', px = 230) {
  const H = y1 - y0, P = PAL[ground], [c, g] = sheet(hw, H, Math.min(px, 1000 / Math.max(hw, H))), R = rng(83), big = Math.min(1.6, Math.max(0.75, a.w / 3.1));
  g.translate(0, -y0); g.fillStyle = P.ground; g.fillRect(0, y0, hw, H);
  scrolls(g, 0.02, y0, hw + 0.1, y1 + 0.1, 0.088 * big, P, 3);
  // the leading motif: a cusped medallion in the corner, two great scrolls falling from it along the arch
  const m = Math.min(hw * 0.185, 0.36 * big), mx = hw - m * 1.02 - 0.1, my = y1 - m * 0.92 - 0.1;
  for (const [x, y, r, s] of [[mx - m * 1.62, my + m * 0.3, m * 0.62, 1], [mx + m * 0.36, my - m * 1.62, m * 0.62, -1]]) { g.fillStyle = P.ground; g.beginPath(); g.arc(x, y, r * 1.08, 0, TAU); g.fill(); scroll(g, x, y, r, s > 0 ? 0 : 1.6, s, P, s > 0 ? 1 : 0); }
  const alt = PAL[ground === 'gold' ? 'cobalt' : ground === 'lav' ? 'gold' : 'cream']; medallion(g, mx, my, m, m * 0.92, alt.ground, INK.white, () => { scrolls(g, mx - m, my - m, mx + m, my + m, m * 0.3, alt, 1); rose(g, mx, my, m * 0.34, undefined, 0.3); });
  // the borders: a chain along the frame and along the arch, then the rope of glazed bricks on the arch's edge
  const arch = archPts(a.w, a.spring, a.crown, y0 - 0.3, 40).filter(([u]) => u >= -1e-6), off = (d) => archPts(a.w + 2 * d, a.spring, a.crown + d * 1.15, y0 - 0.3, 40).filter(([u]) => u >= -1e-6);
  const bw = 0.075; chain(g, off(0.06 + bw / 2 + 0.015), bw, ground === 'cobalt' ? INK.rose : INK.cobalt, INK.pink, INK.cream);
  chain(g, [[-0.1, y1 - bw / 2], [hw - bw / 2, y1 - bw / 2], [hw - bw / 2, y0 - 0.1]], bw, INK.turq, INK.cream, INK.pink);
  brickRope(g, off(0.03), 0.07); void arch; glaze(g, hw, y1, R); return tex(c, true, false);
}
// a pier strip, 0.42 x 1.1 m, repeating upward: a chain of cusped medallions and small cartouches on lavender (r14, r38)
export function stripTex() {
  const W = 0.42, H = 1.1, [c, g] = sheet(W, H, 420), R = rng(97), P = PAL.lav; g.fillStyle = P.ground; g.fillRect(0, 0, W, H);
  for (const s of [0, 1]) for (let j = -1; j < 7; j++) scroll(g, s ? W * 0.76 : W * 0.24, j * H / 6 + 0.09, 0.088, 0, s ? 1 : -1, P, j + 6 + s);
  for (const [y, w, h, p] of [[H / 2, 0.125, 0.23, 'rose'], [0, 0.1, 0.14, 'gold'], [H, 0.1, 0.14, 'gold']]) medallion(g, W / 2, y, w, h, PAL[p].ground, INK.white, () => { for (const k of [-1, 0, 1]) scroll(g, W / 2, y + k * h * 0.6, w * 0.5, k, k % 2 ? 1 : -1, PAL[p], k + 1); rose(g, W / 2, y, w * 0.34); });
  for (const x of [0.021, W - 0.021]) chain(g, [[x, -0.02], [x, H + 0.02]], 0.042, INK.turq, INK.cream, INK.gold);
  glaze(g, W, H, R, 0.21); return tex(c);
}
// a square panel: a great medallion on a scrolled ground (r23 between the storeys of the south iwan's sides; there it carries
// writing, whose text is not sourced: a plain rose here)
export function squarePanel(w, h, ground = 'gold', px = 260) {
  const [c, g] = sheet(w, h, px), R = rng(31), P = PAL[ground], cx = w / 2, cy = h / 2, m = Math.min(w, h) * 0.36; g.fillStyle = P.ground; g.fillRect(0, 0, w, h);
  scrolls(g, 0, 0, w, h, Math.min(w, h) * 0.085, P, 1);
  medallion(g, cx, cy, Math.min(m, w * 0.36), Math.min(h * 0.38, m * 1.5), PAL.cobalt.ground, INK.white, () => { scrolls(g, cx - m, cy - m * 1.5, cx + m, cy + m * 1.5, m * 0.26, PAL.cobalt, 0); for (let i = 0; i < 8; i++) blossom(g, cx + Math.cos(i / 8 * TAU) * m * 0.4, cy + Math.sin(i / 8 * TAU) * m * 0.4, m * 0.1, INK.pink, INK.gold, 5); rose(g, cx, cy, m * 0.3); });
  const b = 0.06; chain(g, [[b / 2, b / 2], [w - b / 2, b / 2], [w - b / 2, h - b / 2], [b / 2, h - b / 2], [b / 2, b / 2]], b, INK.turq, INK.cream, INK.pink); glaze(g, w, h, R); return tex(c, true, false);
}
// the all-over floral ground of small faces and side walls (repeats every 1.2 m)
export function groundTex(ground = 'rose') {
  const S = 1.2, [c, g] = sheet(S, S, 640), R = rng(47), P = PAL[ground], n = 6, r = S / n / 2, m = 8, st = S / m; g.fillStyle = P.ground; g.fillRect(0, 0, S, S);
  for (let j = 0; j <= m; j++) for (let i = -1; i <= n; i++) { const jj = j % m, ii = (i + n) % n; scroll(g, (i + (j % 2) / 2 + 0.25) * 2 * r, j * st, r * 0.97, (jj % 2 ? 0.5 : 0) + (ii % 3) * 2.1, (ii + jj) % 2 ? 1 : -1, P, ii * 3 + jj * 5); }
  glaze(g, S, S, R); return tex(c);
}
