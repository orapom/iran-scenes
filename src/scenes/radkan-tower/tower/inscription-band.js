// The band under the eave. Its square Kufic is too broken for a confirmed reading, so NO letters are shown: only worn raised
// brickwork with losses, and small remains of blue glaze. From about 245 round by north to 45 degrees it was made good in plain
// brick (photos c06, c23, c22, c12, a04).
import { Geo, pol, pt, lines, dirOf, tanOf } from './geo.js';
import { T } from '../frame.js';
import { build as loose } from './mat/loose-brick.js';
import { build as plain, TILE as PT } from './mat/plain-brick.js';
import { mesh, group, where, tone } from './parts.js';
import { softAt } from './mat/shared.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/inscription-band', name: { fa: 'نوار کتیبهٔ آسیب‌دیده', en: 'Damaged inscription band' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 12.1, d: 12.1, h: 1.5 }, sources: ['places/radkan-tower/NOTES.md#inscription', 'photos c06, c23, a04'], budget: { tris: 26000 },
};
const R = T.band.r, D = Math.PI / 180;
const old = (az) => az > 45 && az < 245 && !(az > 206 && az < 216) && !(az > 88 && az < 95);
export function build(ctx) {
  const W = new Geo(4000), L = new Geo(24000), r = rng(404), B0 = T.band.y0, hy0 = B0 + 0.02, hy1 = B0 + 0.13, hw = 0.5, holes = [], us = [];
  for (let i = 0; i < 36; i++) if (r() < 0.8) holes.push({ az: i * 10 + (r() - 0.5) * 1.2, u0: 0, u1: 0, v0: hy0, v1: hy1 });
  for (const h of holes) { h.u0 = h.az - hw; h.u1 = h.az + hw; us.push(h.u0, h.u1); }
  W.grid(lines(-5, 355, 2.5, us), [B0 - 0.04, hy0, hy1, B0 + 0.7, T.band.y1 - 0.02], (a, y) => pol(a, R, y), (a) => { const d = dirOf(a); return [d[0], 0, d[1]]; }, { holes, uv: (a, y) => [a * D * R / PT.w, y / PT.h], uv1: where, tint: (a) => (old((a + 360) % 360) ? [0.9, 0.87, 0.84] : [1.02, 0.95, 0.9]), amb: (p, n, a, y) => 1 - 0.35 * Math.max(0, (y - T.band.y1 + 0.5) / 0.46) });
  for (const h of holes) { const d = dirOf(h.az); W.pocket([pol(h.u0, R, hy0), pol(h.u0, R, hy1), pol(h.u1, R, hy1), pol(h.u1, R, hy0)], [d[0], 0, d[1]], 0.3, { amb: 0.06, uv1: where(h.az, B0), tint: [0.8, 0.75, 0.7] }); }
  const put = (az, y, hx, hy, out, dep, o) => { const [ox, oz] = dirOf(az), [tx, tz] = tanOf(az); L.box(pt(az, 0, y, R + out - dep), [tx, 0, tz], [0, 1, 0], [ox, 0, oz], hx, hy, dep, { uv1: where(az, y), side: 0.7, ...o }); };
  // the moulding along its foot: two thin courses, broken at the putlog holes
  for (const [y, out, n] of [[B0 - 0.005, 0.085, 164], [B0 + 0.052, 0.055, 160]]) for (let k = 0; k < n; k++) { const az = (k + (y > B0 ? 0.5 : 0)) * 360 / n; if (r() < 0.07 || (y > B0 && holes.some((h) => Math.abs(((az - h.az + 540) % 360) - 180) < 1.5))) continue; put(az, y + (r() - 0.5) * 0.006, 0.107, 0.022, out - r() * 0.02, 0.05, { tint: tone(r, 0.26) }); }
  // raised brickwork, what is left of it: blotches of courses, their edges ragged; a few tiny square bricks laid as nets
  for (let j = 0; j < 14; j++) for (let k = 0; k < 172; k++) {
    const az = (k + (j % 2) / 2 + (r() - 0.5) * 0.12) * 360 / 172, y = B0 + 0.21 + j * 0.066; if (!old(az)) continue;
    const a = softAt((k * 4) | 0, j * 7), b = softAt((k * 11 + 60) | 0, j * 17 + 30), edge = j === 0 || j === 13 ? 0.22 : 0; if (a + b * 0.7 + edge < -0.03) continue;
    if (b > 0.13) { for (let q = -1; q <= 1; q++) if (r() < 0.85) put(az + q * 0.68, y, 0.024, 0.02, 0.024 + r() * 0.008, 0.03, { tint: tone(r, 0.3) }); }
    else put(az, y, 0.092 + r() * 0.012, 0.0235, 0.03 + a * 0.05 + r() * 0.022, 0.045, { tint: tone(r, 0.3).map((v) => v * 1.04) });
  }
  // blue glaze: small chips in the joints just under the moulding and on the band (photo a04)
  const glaze = () => { const v = 0.75 + r() * 0.5; return [0.22 * v, 1.02 * v, 1.62 * v]; };
  for (let k = 0; k < 62; k++) { const az = 48 + r() * 196, low = r() < 0.6; put(az, low ? B0 - 0.045 - r() * 0.02 : B0 + 0.2 + r() * 0.9, 0.012 + r() * 0.022, 0.009 + r() * 0.008, low ? 0.052 : 0.03, 0.02, { tint: glaze() }); }
  return group('band', mesh(W, plain(ctx), 'band wall', { noCollide: true }), mesh(L, loose(ctx), 'band bricks', { noCollide: true }));
}
