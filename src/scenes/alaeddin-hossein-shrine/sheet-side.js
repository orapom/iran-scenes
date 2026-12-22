// The painted tile of the side faces (photos c2017-4, bl18; the west face mirrors it, ts01): lilac and white, quieter
// than the front. Metres along the wall from the minaret, u = 11.5 - z; y up from the paving.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, band } from '../../lib/shrine/ornament.js';
import { SIDE } from './plan.js';
import { arch } from './kit.js';
import { COL, spandrel, longPanel } from './sheet-front.js';

const LIL = { ground: '#b7b2c6', line: '#54407c', line2: '#d9d6e2', cols: ['#8d4a5c', '#efe9da', '#5b86b8'] };

// a blind arch filled with a pointed medallion of flowers standing in a vase, on lilac scrolls
function medallion(P, x, w, y0, sp, ap) {
  const r = P.rect(x - w / 2, y0, x + w / 2, ap), pts = arch({ x, w: w - 0.1, y0: y0 + 0.05, spring: sp, apex: ap - 0.04 });
  arab(P, r, { ground: '#a9a3bf', line: '#efe9f2', line2: '#54407c', cols: ['#54407c', '#d9cfe0', '#8d4a5c'], rep: 0.86, weight: 1.1, pts });
  const cy = y0 + (ap - y0) * 0.52, H = (ap - y0) * 0.36, W = w * 0.27, m = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); m.push([x + c * W * (1 - 0.18 * Math.pow(Math.abs(s), 3)), cy + s * H * (1 + 0.16 * Math.pow(Math.abs(s), 9))]); }
  arab(P, r, { ground: '#d3d2b8', line: '#6d8268', line2: '#b9a24e', cols: ['#b0343f', '#d99a34', '#7a5a94'], rep: 0.52, weight: 1.0, pts: m, grid: false, heart: '#d9a44a' }); P.outline(m, '#54407c', 0.03);
  P.fill(P.rect(x - 0.17, cy - H * 1.5, x + 0.17, cy - H * 1.18), '#c9c08e', [[x - 0.1, cy - H * 1.5], [x + 0.1, cy - H * 1.5], [x + 0.17, cy - H * 1.3], [x + 0.06, cy - H * 1.16], [x - 0.06, cy - H * 1.16], [x - 0.17, cy - H * 1.3]]);
  P.outline(pts, COL.white, 0.05);
}
// a pier strip of lilac scrolls with turquoise suns, gold-rimmed by turns
function suns(P, x0, x1, y0, y1) {
  P.fill(P.rect(x0, y0, x1, y1), COL.white); arab(P, P.rect(x0 + 0.05, y0 + 0.05, x1 - 0.05, y1 - 0.05), { ...LIL, rep: (x1 - x0) * 0.9 });
  const n = Math.round((y1 - y0) / 0.78), x = (x0 + x1) / 2; for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) / n * (y1 - y0); if (i % 2) shamsa(P, x, y, 0.3, 0.33, { ground: COL.gold, line: '#7a5a20', cols: [COL.gold], edge: COL.white, rep: 0.4, w: 0.012 }); shamsa(P, x, y, 0.19, 0.22, { ground: '#2f86b8', line: '#174a7c', cols: ['#7fc0dc'], edge: '#efe9da', rep: 0.3, w: 0.014 }); }
}
export function sideSheet(k = 1) {
  const S = SIDE, W = 20.1, H = 12.3, P = tilePainter({ W: Math.round(2880 * k), H: Math.round(1762 * k), w: W, h: H, seed: 43 }), R = P.rect, u = (z) => 11.5 - z, t = S.tile0, top = 10.42;
  P.brick(R(0, 0, W, H), COL.brick); P.fill(R(0, 0, W, t), '#cbb091');
  suns(P, 0.0, 0.42, t, top);
  const px = u(S.panel.z), pa = px - S.panel.w / 2, pb = px + S.panel.w / 2;
  for (const [y0, sp, ap, yt] of [[6.24, 8.7, 10.1, top], [1.62, 4.0, 5.36, 5.55]]) { spandrel(P, pa, pb, sp - 0.2, yt, { x: px, w: S.panel.w - 0.1, spring: sp, apex: ap }, { ...LIL, corner: '#27378c' }); medallion(P, px, S.panel.w, y0, sp, ap); }
  longPanel(P, pa, pb, 5.62, 6.14, { edge: '#5b86b8', ground: '#8fa0b4', in: '#8fa0b4', core: '#27378c' });
  suns(P, u(7.98), u(7.2), t, top); suns(P, u(3.5), u(2.52), t, top); suns(P, u(-3.4), u(-4.4), t, top); suns(P, u(-8.02), u(-8.46), t, top);
  const I = S.iwan; spandrel(P, u(2.4), u(-3.3), 7.1, top, { x: u(I.z), w: I.hw * 2, spring: I.spring, apex: I.apex }, { ground: '#93a6bd', line: '#efe9da', line2: '#27378c', cols: ['#8d4a5c', '#efe9da', '#5b86b8'], rep: 0.3, corner: '#93a6bd', cornerEdge: '#93a6bd', lip: '#4a86b4' });
  for (const z of S.bays) { const x = u(z), a = x - S.bw / 2, b = x + S.bw / 2; spandrel(P, a, b, 8.1, top, { x, w: S.bw, ...S.up }, { ...LIL, corner: '#27378c' }); longPanel(P, a, b, 5.62, 6.14, { edge: '#5b86b8', ground: '#8fa0b4', in: '#8fa0b4', core: '#27378c' }); spandrel(P, a, b, 3.3, 5.55, { x, w: S.bw, ...S.low }, { ...LIL, corner: '#27378c', lip: '#4a86b4' }); }
  // the inscription band: its text is not read yet, so scrolls run in it
  P.fill(R(0, S.band[0], W, S.band[1]), COL.white); band(P, R(0.04, S.band[0] + 0.04, W, S.band[1] - 0.04), { ground: '#26349a', line: COL.white, line2: '#8fa0d8', guard: 0.13, gcol: '#b7b2c6', gdot: '#54407c', rep: 0.34, weight: 1.5, grid: false });
  return { P, W, H };
}
