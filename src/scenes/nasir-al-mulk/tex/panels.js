// The painted-tile panels of the Nasir al-Mulk fronts, each drawn for its own place at its own size (r14, r19, r23, r30, r35,
// r37, r38): the spandrels over the arches (a half drawn, mirrored by the material), the pier strips, the tall niche and
// recess panels, the square panels. y runs up in the drawings' metres.
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
import { archPts } from "../arch.js";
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
// a tall panel for a niche's or a recess's wall, w x h m (r23, r35, r37): borders, a cusped arch head, in it a cream eight-sided
// cartouche with a vase of roses between two medallions on a scrolled ground
export function wallPanel(w, h, ground = 'lav', px = 230) {
  const [c, g] = sheet(w, h, Math.min(px, 1100 / Math.max(w, h))), R = rng(53), P = PAL[ground], cx = w / 2, b = Math.min(0.085, w * 0.09), iw = w - 2 * b;
  const out = PAL[ground === 'lav' ? 'gold' : ground === 'gold' ? 'cobalt' : 'lav']; g.fillStyle = out.ground; g.fillRect(0, 0, w, h); const half = (f) => { f(); g.save(); g.translate(w, 0); g.scale(-1, 1); f(); g.restore(); };
  const clipHalf = (f) => half(() => { g.save(); g.beginPath(); g.rect(0, 0, cx + 0.001, h); g.clip(); f(); g.restore(); });
  const s = Math.min(0.1, iw * 0.09); clipHalf(() => scrolls(g, b, h * 0.6, cx + s, h, s, out, 2));
  const hw = iw / 2 - 0.03, sp = h - b - hw * 1.5, head = [[cx - hw, -0.1], [cx - hw, sp]], N = 5; for (let i = 1; i <= 60; i++) { const t = i / 60, a = Math.PI * t, cu = 1 - 0.07 * Math.abs(Math.sin(N * a)); head.push([cx - hw * Math.cos(a) * cu, sp + hw * (Math.sin(a) * 0.98 + 0.3 * Math.pow(Math.sin(a), 9)) * cu]); } head.push([cx + hw, sp], [cx + hw, -0.1]);
  if (sp > h * 0.35) { g.save(); g.beginPath(); head.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); g.fillStyle = P.ground; g.fillRect(0, 0, w, h); clipHalf(() => scrolls(g, b, 0.04, cx + s, h, s, P, 5)); g.restore(); chain(g, head, 0.045, INK.cobalt, INK.pink, INK.cream, INK.white); }
  const u = Math.min(iw * 0.3, h * 0.16), y0 = Math.max(b + 0.05, h * 0.36), yc = h * (sp > h * 0.35 ? 0.45 : 0.5), k = u * 0.32, vh = u * 1.35;
  medallion(g, cx, yc + vh + u * 0.85, u * 0.55, u * 0.68, PAL.rose.ground, INK.white, () => { scroll(g, cx, yc + vh + u * 0.85, u * 0.4, 0, 1, PAL.rose, 0); });
  medallion(g, cx, yc - vh - u * 0.8, u * 0.5, u * 0.6, PAL.cobalt.ground, INK.white, () => { scroll(g, cx, yc - vh - u * 0.8, u * 0.36, 0, 1, PAL.cobalt, 1); });
  g.beginPath(); for (const [x, y] of [[-u + k, -vh], [u - k, -vh], [u, -vh + k], [u, vh - k], [u - k, vh], [-u + k, vh], [-u, vh - k], [-u, -vh + k]]) g.lineTo(cx + x, yc + y); g.closePath(); g.fillStyle = INK.white; g.fill(); g.lineWidth = u * 0.13; g.strokeStyle = INK.deep; g.stroke(); g.lineWidth = u * 0.07; g.strokeStyle = INK.gold; g.stroke();
  g.save(); g.scale(1, -1); vase(g, cx, -(yc - vh * 0.86), vh * 1.72); g.restore(); void y0;
  chain(g, [[b / 2, -0.1], [b / 2, h - b / 2], [w - b / 2, h - b / 2], [w - b / 2, -0.1]], b, INK.gold, INK.rose, INK.cobalt); chain(g, [[0, b / 2], [w, b / 2]], b, INK.gold, INK.rose, INK.cobalt);
  g.strokeStyle = INK.turq; g.lineWidth = 0.012; g.strokeRect(b, b, w - 2 * b, h - 2 * b); glaze(g, w, h, R); return tex(c);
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
