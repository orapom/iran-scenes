// The tall tile panels of the Nasir al-Mulk niches, recesses and iwan walls, w x h metres: a border of small blossoms, a cusped
// arch head, and in it one of six compositions, after the real ones (r23, r30, r35, r37, r38), so that no two neighbours are alike:
//   0 a bouquet in a small eight-sided cartouche between two medallions (r35)      1 a flowering tree of scrolls from the foot up
//   2 a chain of cusped medallions with baskets of roses (r30's strips)           3 pairs of small vases under white cusped arches (r30, above)
//   4 one great pointed medallion with quarter medallions in the corners (r30)     5 a tall dark panel with a bouquet of roses, no cartouche (r37)
// Drawn half and mirrored; no writing (the real cartouches that carry it are left with flowers, NOTES.md#inscriptions).
import { rng } from "../../../noise.js";
import { canvas, tex } from "./sheet.js";
import { TAU, INK, PAL, rose, blossom, leaf, scroll, scrolls, medallion, vase, chain, glaze } from "./arabesque.js";

export const DESIGNS = 6;
const ROSES = [INK.rose, INK.pink, INK.deep], PALE = [INK.pink, INK.white, INK.rose], GOLD = [INK.gold, INK.cream, INK.ochre];

// a low basket or footed bowl heaped with roses, w wide, its foot at (x, y)
export function basket(g, x, y, w, body = INK.cobalt) {
  for (let j = 0; j < 4; j++) { const n = 5 - j; for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * w * 0.2, Y = y + w * (0.36 + j * 0.15); for (const s of [-1, 1]) leaf(g, X, Y, w * 0.17, (s > 0 ? 0.6 : 2.5) + j * 0.1, j % 2 ? INK.turq : INK.green); rose(g, X, Y, w * 0.115, [ROSES, PALE, ROSES, GOLD][(i + j * 2) % 4], i + j); } }
  g.fillStyle = body; g.beginPath(); g.moveTo(x - w * 0.46, y + w * 0.36); g.quadraticCurveTo(x - w * 0.34, y + w * 0.08, x - w * 0.1, y + w * 0.07); g.lineTo(x - w * 0.18, y); g.lineTo(x + w * 0.18, y); g.lineTo(x + w * 0.1, y + w * 0.07); g.quadraticCurveTo(x + w * 0.34, y + w * 0.08, x + w * 0.46, y + w * 0.36); g.closePath(); g.fill();
  g.strokeStyle = INK.gold; g.lineWidth = w * 0.03; g.stroke();
}
const upright = (g, y, f) => { g.save(); g.translate(0, 2 * y); g.scale(1, -1); f(); g.restore(); };   // (the kit's vase is drawn with y down)
// a cusped pointed arch, its feet at y0, half width hw, springing at sp
function cusped(cx, hw, y0, sp, N = 5) { const p = [[cx - hw, y0], [cx - hw, sp]]; for (let i = 1; i < 60; i++) { const a = Math.PI * i / 60, c = 1 - 0.07 * Math.abs(Math.sin(N * a)); p.push([cx - hw * Math.cos(a) * c, sp + hw * (Math.sin(a) * 0.98 + 0.3 * Math.pow(Math.sin(a), 9)) * c]); } p.push([cx + hw, sp], [cx + hw, y0]); return p; }
const path = (g, P) => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y); g.closePath(); };

export function wallPanel(w, h, ground = 'lav', design = 0, px = 300) {
  const S = Math.min(px, 1300 / Math.max(w, h)), [c, g] = canvas(Math.round(w * S), Math.round(h * S)); g.setTransform(c.width / w, 0, 0, -c.height / h, 0, c.height);
  const R = rng(53 + design), cx = w / 2, b = Math.min(0.075, w * 0.08), iw = w - 2 * b, s = Math.max(0.036, Math.min(0.066, iw * 0.066));
  const P = PAL[design === 5 ? 'cobalt' : ground], out = PAL[ground === 'lav' ? 'gold' : ground === 'gold' || ground === 'cobalt' ? (design === 5 ? 'rose' : 'cobalt') : 'lav'];
  const half = (f) => { const one = () => { g.save(); g.beginPath(); g.rect(0, -1, cx + 0.001, h + 2); g.clip(); f(); g.restore(); }; one(); g.save(); g.translate(w, 0); g.scale(-1, 1); one(); g.restore(); };
  g.fillStyle = out.ground; g.fillRect(0, 0, w, h); half(() => scrolls(g, b, h * 0.5, cx + s, h, s, out, 2));
  // the arched field
  const hw = iw / 2 - 0.03, sp = h - b - hw * 1.42, arched = sp > h * 0.35, field = arched ? cusped(cx, hw, -0.1, sp, design % 2 ? 7 : 5) : [[b, b], [w - b, b], [w - b, h - b], [b, h - b]];
  g.save(); path(g, field); g.clip(); g.fillStyle = P.ground; g.fillRect(0, 0, w, h); half(() => scrolls(g, b, 0.03, cx + s, h, s, P, 5 + design)); g.restore();
  const top = arched ? sp + hw * 0.9 : h - b, bot = b + 0.03, H = top - bot, u = Math.min(iw * 0.5, H * 0.24);
  g.save(); path(g, field); g.clip();
  const med = (y, a, d, pal, f) => medallion(g, cx, y, a, d, PAL[pal = pal === ground ? (pal === 'gold' ? 'cream' : pal === 'cream' ? 'lav' : 'gold') : pal].ground, INK.white, () => { half(() => scrolls(g, cx - a, y - d, cx + a * 0.3, y + d, a * 0.17, PAL[pal], 1)); f?.(); });
  if (design === 0) {
    const y = bot + H * 0.46, k = u * 0.5, vh = k * 1.35, q = k * 0.32, oct = [[-k + q, -vh], [k - q, -vh], [k, -vh + q], [k, vh - q], [k - q, vh], [-k + q, vh], [-k, vh - q], [-k, -vh + q]].map(([a, d]) => [cx + a, y + d]);
    med(y + vh + k * 0.95, k * 0.62, k * 0.78, 'rose', () => basket(g, cx, y + vh + k * 0.6, k * 0.62)); med(y - vh - k * 0.95, k * 0.62, k * 0.78, 'gold', () => basket(g, cx, y - vh - k * 1.3, k * 0.62));
    path(g, oct); g.fillStyle = INK.cream; g.fill(); for (const [lw, col] of [[k * 0.15, INK.deep], [k * 0.08, INK.gold]]) { g.lineWidth = lw; g.strokeStyle = col; g.stroke(); }
    upright(g, y - vh * 0.84, () => vase(g, cx, y - vh * 0.84, vh * 1.72));
  } else if (design === 1) {   // the tree: a stem, branches curling out in pairs, a rose in every curl
    g.strokeStyle = INK.brown; g.lineWidth = 0.022; g.beginPath(); g.moveTo(cx, bot); g.lineTo(cx, bot + H * 0.9); g.stroke();
    const n = Math.max(4, Math.round(H / (u * 0.62))); half(() => { for (let i = 0; i < n; i++) { const y = bot + H * (0.1 + 0.8 * i / n), r = Math.min(hw * 0.42, H / n * 0.56) * (1 - 0.45 * i / n); g.fillStyle = P.ground; g.beginPath(); g.arc(cx - r * 1.12, y, r * 1.02, 0, TAU); g.fill(); scroll(g, cx - r * 1.12, y, r, 0, i % 2 ? 1 : -1, { ...P, stem: [P === PAL.cobalt ? INK.cream : INK.cobalt] }, i); rose(g, cx - r * 1.12, y, r * 0.4, [ROSES, GOLD, PALE][i % 3], i); } });
    for (let i = 0; i <= n; i++) blossom(g, cx, bot + H * (0.05 + 0.86 * i / n), 0.026, i % 2 ? INK.white : INK.gold, INK.rose, 6); basket(g, cx, bot, u * 0.62, INK.turq);
  } else if (design === 2) {
    const n = Math.max(2, Math.round(H / (u * 1.55))), d = H / n; for (let i = 0; i < n; i++) { const y = bot + d * (i + 0.5), a = Math.min(hw * 0.62, d * 0.42); med(y, a, d * 0.45, i % 2 ? 'gold' : 'cream', () => basket(g, cx, y - a * 0.5, a * 1.15, i % 2 ? INK.cobalt : INK.turq)); if (i) for (const e of [-1, 1]) medallion(g, cx + e * hw * 0.74, bot + d * i, hw * 0.17, d * 0.13, PAL.rose.ground, INK.white, () => rose(g, cx + e * hw * 0.74, bot + d * i, hw * 0.08)); }
  } else if (design === 3) {
    const n = Math.max(2, Math.round(H / (iw * 0.62))), d = H / n, a = hw * 0.4; half(() => { for (let i = 0; i < n; i++) { const y = bot + d * i + d * 0.08, A = cusped(cx - hw * 0.5, a, y, y + d * 0.42, 3); path(g, A); g.fillStyle = i % 2 ? PAL.lav.ground : PAL.rose.ground; g.fill(); g.save(); g.clip(); scrolls(g, cx - hw, y, cx, y + d, a * 0.2, i % 2 ? PAL.lav : PAL.rose, i); g.restore(); g.strokeStyle = INK.white; g.lineWidth = 0.026; path(g, A); g.stroke(); basket(g, cx - hw * 0.5, y + d * 0.06, a * 1.25, i % 2 ? INK.cobalt : INK.turq); } });
    for (let i = 0; i < n; i++) blossom(g, cx, bot + d * (i + 0.62), 0.05, INK.gold, INK.rose, 8);
  } else if (design === 4) {
    const y = bot + H * 0.5, a = Math.min(hw * 0.74, H * 0.3); med(y, a, Math.min(H * 0.4, a * 1.75), ground === 'gold' ? 'cobalt' : 'gold', () => { for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; blossom(g, cx + Math.cos(t) * a * 0.5, y + Math.sin(t) * a * 0.62, a * 0.075, INK.white, INK.rose, 5); } medallion(g, cx, y, a * 0.36, a * 0.5, PAL.rose.ground, INK.white, () => basket(g, cx, y - a * 0.24, a * 0.42)); });
    half(() => { for (const yy of [bot, arched ? sp + hw * 0.2 : top]) medallion(g, cx - hw, yy, a * 0.62, a * 0.72, PAL.rose.ground, INK.white, () => { scrolls(g, cx - hw - a, yy - a, cx - hw + a, yy + a, a * 0.17, PAL.rose, 2); rose(g, cx - hw + a * 0.24, yy + (yy === bot ? 1 : -1) * a * 0.24, a * 0.17); }); });
  } else {   // a tall bouquet straight on the dark ground
    const q = Math.min(H * 0.62, iw * 1.25), y = bot + H * 0.1; upright(g, y, () => vase(g, cx, y, q, { body: INK.turq })); for (const e of [-1, 1]) basket(g, cx + e * hw * 0.62, bot, hw * 0.42, INK.gold);
    med(Math.min(top - u * 0.42, y + q + u * 0.4), u * 0.36, u * 0.42, 'rose', () => rose(g, cx, Math.min(top - u * 0.42, y + q + u * 0.4), u * 0.16, PALE));
  }
  g.restore(); if (arched) chain(g, field, 0.042, INK.cobalt, INK.pink, INK.cream, INK.white);
  chain(g, [[b / 2, -0.1], [b / 2, h - b / 2], [w - b / 2, h - b / 2], [w - b / 2, -0.1]], b, design % 2 ? INK.cream : INK.gold, INK.rose, INK.cobalt); chain(g, [[0, b / 2], [w, b / 2]], b, design % 2 ? INK.cream : INK.gold, INK.rose, INK.cobalt);
  g.strokeStyle = INK.turq; g.lineWidth = 0.01; g.strokeRect(b, b, w - 2 * b, h - 2 * b); glaze(g, w, h, R); return tex(c);
}
