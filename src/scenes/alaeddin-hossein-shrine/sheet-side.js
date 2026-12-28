// The painted tile of the side faces (photos c2017-4, bl18; the west face mirrors it, ts01): lilac and white, quieter
// than the front. Metres along the wall from the minaret, u = 11.5 - z; y up from the paving. The drawing of each field is in
// tile-fields-side.js; the words of the band and the panels are laid over it on the east face (side-band.js).
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, band } from '../../lib/shrine/ornament.js';
import { SIDE } from './plan.js';
import { COL } from './sheet-front.js';
import { bouquet, flowerPanel, guard, rosetteCorners, scrollCorners, sunStrip } from './tile-fields-side.js';

export function sideSheet(k = 1) {
  const S = SIDE, W = 20.1, H = 12.3, P = tilePainter({ W: Math.round(2880 * k), H: Math.round(1762 * k), w: W, h: H, seed: 43 }), R = P.rect, u = (z) => 11.5 - z, t = S.tile0, top = 10.42;
  P.brick(R(0, 0, W, H), COL.brick); P.fill(R(0, 0, W, t), '#cbb091');
  sunStrip(P, 0.0, 0.42, t, top, 11);
  const px = u(S.panel.z), pa = px - S.panel.w / 2, pb = px + S.panel.w / 2;
  for (const [y0, sp, ap, yt, n] of [[6.24, 8.7, 10.1, top, 5], [1.62, 4.0, 5.36, 5.55, 8]]) { scrollCorners(P, pa, pb, sp - 0.2, yt, { x: px, w: S.panel.w - 0.1, spring: sp, apex: ap }); bouquet(P, px, S.panel.w, y0, sp, ap, n); }
  flowerPanel(P, pa, pb, 5.62, 6.14, 0.36); sunStrip(P, u(7.98), u(7.2), t, top); sunStrip(P, u(3.5), u(2.52), t, top); sunStrip(P, u(-3.4), u(-4.4), t, top); sunStrip(P, u(-8.02), u(-8.46), t, top);
  const I = S.iwan; rosetteCorners(P, u(2.4), u(-3.3), 7.1, top, { x: u(I.z), w: I.hw * 2, spring: I.spring, apex: I.apex });
  for (const z of S.bays) { const x = u(z), a = x - S.bw / 2, b = x + S.bw / 2; scrollCorners(P, a, b, 8.1, top, { x, w: S.bw, ...S.up }); flowerPanel(P, a, b, 5.62, 6.14); scrollCorners(P, a, b, 3.3, 5.55, { x, w: S.bw, ...S.low }); }
  // the inscription band: scrolls run in it on the west (no photo near enough); a square of small flowers at the minaret's end
  const [b0, b1] = S.band; guard(P, 0.12, W - 0.5, b0, b1, 0.13); band(P, R(0.25, b0 + 0.13, W - 0.63, b1 - 0.13), { ground: '#1d2278', line: COL.white, line2: '#6a76c4', guard: 0.001, rep: 0.34, weight: 1.5, grid: false }); arab(P, R(0.25, b0 + 0.13, 1.1, b1 - 0.13), { ground: '#7f9ca4', line: '#b9cdc4', cols: ['#d8a860', '#3f6f94', '#c07a84'], rep: 0.36, weight: 0.8, grid: false });
  return { P, W, H };
}
