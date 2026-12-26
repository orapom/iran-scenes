// The qibla wall of the prayer hall, one drawing for the whole wall, its right half (the material mirrors it; r10, r11, r13): a
// tall framed panel on the pier between the aisles, in the side aisle a blind arch with its own borders and a panelled field,
// in the middle the great arch with nested borders and, over the mihrab's niche, a spandrel with two medallions.
// From z = 0 (the middle) to the side wall, y from the dado (0.96 m) to 4.62 m.
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { archPts } from "../arch-profile.js";
import { HALL } from "../layout.js";
import { INK, PAL, rose, scroll, scrolls, medallion, vase, chain, glaze } from "./arabesque.js";
export const Q = { w: HALL.WALL_Y, y0: 0.96, y1: 4.62 };
export function qiblaWallTexture(px = 200) {
  const W = Q.w, H = Q.y1 - Q.y0, [c, g] = canvas(Math.round(W * px), Math.round(H * px)), R = rng(61); g.setTransform(px, 0, 0, -px, 0, c.height + Q.y0 * px);
  const fillS = (path, pal, r, x0, y0, x1, y1, k) => { g.save(); path(); g.clip(); g.fillStyle = PAL[pal].ground; g.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2); scrolls(g, x0, y0, x1, y1, r, PAL[pal], k); g.restore(); };
  const rect = (x0, y0, x1, y1) => () => { g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); };
  const arch = (cx, w, s, cr) => archPts(w, s, cr, Q.y0 - 0.1, 32).map(([u, y]) => [cx + u, y]), arcPath = (P) => () => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  fillS(rect(0, Q.y0, W, Q.y1), 'lav', 0.075, 0, Q.y0, W, Q.y1, 1);
  // the pier's framed panel
  const p0 = 1.6, p1 = 2.5, pc = (p0 + p1) / 2; fillS(rect(p0, 1.06, p1, 3.0), 'gold', 0.07, p0, 1.06, p1, 3.0, 4);
  for (const [y, h, k] of [[2.0, 0.42, 'cobalt'], [2.68, 0.2, 'rose'], [1.33, 0.2, 'rose']]) medallion(g, pc, y, h * 0.72, h, PAL[k].ground, INK.white, () => { for (const j of [-1, 0, 1]) scroll(g, pc, y + j * h * 0.5, h * 0.3, j, j ? 1 : -1, PAL[k], j + 1); rose(g, pc, y, h * 0.2); });
  chain(g, [[p0, 1.06], [p1, 1.06], [p1, 3.0], [p0, 3.0], [p0, 1.02]], 0.085, INK.cobalt, INK.pink, INK.cream);
  // the side aisle's blind arch
  const sc = (HALL.WALL_Y + HALL.ROWS + HALL.IMP / 2) / 2, A = arch(sc, 2.84, 2.72, 4.14), A2 = arch(sc, 2.44, 2.68, 3.88);
  fillS(arcPath(A), 'rose', 0.07, sc - 1.42, Q.y0, sc + 1.42, 4.14, 2); fillS(arcPath(A2), 'lav', 0.08, sc - 1.2, Q.y0, sc + 1.2, 3.9, 5);
  for (const s of [-1, 0, 1]) { const x = sc + s * 0.76, a = s ? 0.3 : 0.36; fillS(rect(x - a, 1.1, x + a, 2.5), s ? 'gold' : 'cobalt', 0.06, x - a, 1.1, x + a, 2.5, s + 3); g.fillStyle = INK.white; g.fillRect(x - a * 0.6, 1.5, a * 1.2, 0.62); g.save(); g.scale(1, -1); vase(g, x, -1.54, 0.54); g.restore(); chain(g, [[x - a, 1.1], [x + a, 1.1], [x + a, 2.5], [x - a, 2.5], [x - a, 1.07]], 0.06, INK.turq, INK.cream, INK.pink); }
  medallion(g, sc, 3.12, 0.62, 0.44, PAL.gold.ground, INK.white, () => { scrolls(g, sc - 0.6, 2.7, sc + 0.6, 3.6, 0.09, PAL.gold, 2); rose(g, sc, 3.12, 0.13); });
  chain(g, A, 0.1, INK.turq, INK.cream, INK.gold); chain(g, A2, 0.07, INK.cobalt, INK.pink, INK.cream);
  // the middle arch: a broad rose border, a gold one, then the mihrab's surround
  const M1 = arch(0, 2.84, 2.72, 4.14), M2 = arch(0, 2.36, 2.66, 3.84), M3 = arch(0, 1.9, 2.5, 3.5), N = arch(0, 1.32, 1.95, 2.76);
  fillS(arcPath(M1), 'rose', 0.075, 0, Q.y0, 1.42, 4.14, 0); fillS(arcPath(M2), 'cobalt', 0.07, 0, Q.y0, 1.2, 3.86, 2); fillS(arcPath(M3), 'gold', 0.065, 0, Q.y0, 1, 3.5, 6);
  medallion(g, 0, 3.12, 0.3, 0.24, PAL.cobalt.ground, INK.white, () => { scrolls(g, -0.3, 2.85, 0.3, 3.4, 0.08, PAL.cobalt, 0); rose(g, 0, 3.12, 0.08); }); medallion(g, 0.62, 2.58, 0.17, 0.17, PAL.rose.ground, INK.white, () => scroll(g, 0.62, 2.58, 0.13, 0, 1, PAL.rose, 0));
  chain(g, M1, 0.1, INK.turq, INK.cream, INK.gold); chain(g, M2, 0.07, INK.gold, INK.rose, INK.cobalt); chain(g, M3, 0.07, INK.turq, INK.cream, INK.pink); chain(g, N, 0.08, INK.cobalt, INK.pink, INK.cream);
  g.save(); g.translate(0, Q.y0); glaze(g, W, H, R); g.restore(); return tex(c, true, false);
}
