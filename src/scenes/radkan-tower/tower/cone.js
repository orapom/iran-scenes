// The smooth cornice and the cone: flat rough courses, upright rows of putlog holes with toothed bricks beside them, broken
// patches, the restored smooth tip, and all its openings cut right through (photos c04, c05, c32, c23).
import { Geo, pol, pt, lines, dirOf, tanOf } from './geo.js';
import { T } from '../frame.js';
import { CONE, coneR, coneInR, CONE_HOLES, coneTop, coneLoop } from './plan.js';
import { build as brick, TILE } from './mat/cone-brick.js';
import { build as loose } from './mat/loose-brick.js';
import { TILE as PT, build as plain } from './mat/plain-brick.js';
import { cornice } from './mat/plaster.js';
import { softAt, scar } from './mat/shared.js';
import { inside } from './ambient.js';
import { mesh, group, where, tone } from './parts.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'radkan-tower/cone', name: { fa: 'گنبد رک و رخ‌بام', en: 'Cone and cornice' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 12.3, d: 12.3, h: 12 }, sources: ['places/radkan-tower/NOTES.md#size', 'photos c04, c05, c32, c23, c49'], budget: { tris: 95000 },
};
const D = Math.PI / 180, SL = Math.atan2(CONE.r0, CONE.tip + 0.12 - CONE.y0), NY = Math.sin(SL), NR = Math.cos(SL), E = T.eave;
const PROFILE = [[T.band.r - 0.02, E.y - 0.24], [T.band.r + 0.012, E.y - 0.2], [T.band.r + 0.045, E.y - 0.12], [E.r - 0.06, E.y - 0.05], [E.r, E.y - 0.01], [E.r + 0.02, E.y + 0.03], [E.r, E.y + 0.07], [E.r - 0.1, E.y + 0.12]];
const wrap = (a) => ((a % 360) + 360) % 360, off = (a, b) => ((a - b + 540) % 360) - 180;
export function build(ctx) {
  const C = new Geo(16000), L = new Geo(60000), M = new Geo(2000), W = new Geo(3000), r = rng(505);
  // the cornice, turned
  const slope = PROFILE.map((p, i) => { const a = PROFILE[Math.max(0, i - 1)], b = PROFILE[Math.min(PROFILE.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  M.grid(lines(0, 360, 3), PROFILE.map((_, i) => i), (a, i) => pol(a, PROFILE[i][0] + softAt(a * 3, i) * 0.012, PROFILE[i][1] + softAt(a * 2, 77) * 0.02), (a, i) => { const d = dirOf(a), s = slope[i | 0]; return [d[0] * s[0], s[1], d[1] * s[0]]; }, { uv: (a, i) => [a * D * 6 / 1.6, i * 0.05], uv1: (a, i) => where(a, PROFILE[i][1]), amb: (p, n, a, i) => (i < 4 ? 0.62 : 1), tint: () => [1.06, 1.03, 1] });
  // putlog holes: eighteen upright rows, some short or lost; and the openings
  const holes = CONE_HOLES.map((h) => ({ ...h, u0: h.az - h.half, u1: h.az + h.half, v0: h.y0, v1: h.y1, top: coneTop(h) })), H = [...holes], rows = [];
  const HY = Array.from({ length: 11 }, (_, k) => 14.55 + k * 0.42), hh = 0.12;
  for (let i = 0; i < 18; i++) { const az = 10 + i * 20 + (r() - 0.5) * 2, n = 4 + Math.floor(r() * 7), s = r() < 0.25 ? 1 : 0; rows.push({ az, y0: HY[s], y1: HY[Math.min(10, s + n)] }); for (let k = s; k < s + n; k++) { if (r() < 0.26) continue; const y = HY[k], w = 0.95 + r() * 0.25; if (holes.some((h) => Math.abs(off(az, h.az)) < h.half + 1.6 && y + hh > h.y0 - 0.1 && y < (h.apex || h.y1) + 0.1)) continue; H.push({ u0: az - w, u1: az + w, v0: y, v1: y + hh, blind: true }); } }
  const us = lines(0, 360, 3, H.flatMap((h) => (h.apex ? [h.u0, h.az, h.u1] : [h.u0, h.u1]))), loops = [];
  // bands of courses: in each a whole number of bricks goes round
  const base = CONE.y0 - 0.02, cut = [base, 14.8, 16.6, 18.4, 20.1, 21.6, 22.9, 24, CONE.tip - 0.12], yb = H.flatMap((h) => [h.v0, h.v1]);
  const rough = (a, y) => { const k = y > CONE.smooth ? 0.15 : 1; return softAt((a * 2) | 0, (y * 40) | 0) * 0.075 * k + (y > CONE.smooth ? 0.035 : 0) - scar(a, y) * 0.1; };
  for (let b = 0; b < cut.length - 1; b++) {
    const rep = Math.max(1, Math.round(2 * Math.PI * coneR((cut[b] + cut[b + 1]) / 2) / TILE.w)), ub = b > 5 ? lines(0, 360, 10) : b > 3 ? lines(0, 360, 5, us.filter((u) => H.some((h) => (h.u0 === u || h.u1 === u) && h.v1 > cut[b]))) : us;
    C.grid(ub, lines(cut[b], cut[b + 1], 0.26, [...yb, CONE.smooth, CONE.smooth + 0.05]), (a, y) => pol(a, coneR(y) + rough(a % 360, y), y), (a) => { const d = dirOf(a); return [d[0] * NR, NY, d[1] * NR]; }, { holes: H, uv: (a, y) => [a / 360 * rep, y / NR / TILE.h], uv1: (a, y) => where(a, y) });
  }
  C.grid(lines(0, 360, 20), [0, 1, 2], (a, i) => pol(a, coneR(cut[8]) * [1.2, 0.8, 0.02][i] + [0.03, 0.02, 0][i], cut[8] + [0, 0.09, 0.12][i]), (a, i) => { const d = dirOf(a), k = [0.8, 0.5, 0.05][i | 0]; return [d[0] * k, Math.sqrt(1 - k * k), d[1] * k]; }, { uv: (a, i) => [a / 360, i * 0.05], uv1: (a) => where(a, 24.8) });
  for (const h of H) { // blind holes, and passages through the shell
    if (h.blind) { const a = (h.u0 + h.u1) / 2, d = dirOf(a), R = (y) => coneR(y) + 0.02; W.pocket([pol(h.u0, R(h.v0), h.v0), pol(h.u0, R(h.v1), h.v1), pol(h.u1, R(h.v1), h.v1), pol(h.u1, R(h.v0), h.v0)], [d[0], 0, d[1]], 0.26, { amb: 0.07, uv1: where(a, h.v0), tint: [0.8, 0.76, 0.72] }); }
    else { const A = coneLoop(h, (y) => coneR(y) + 0.01), B = coneLoop(h, coneInR), d = dirOf(h.az); W.sleeve(A, B, { segs: 3, w: PT.w, h: PT.h, uv1: where(h.az, h.y0), amb: (p, n) => Math.max(0.03, inside(p, n)) * (h.big ? 1 : 0.8), tint: [0.92, 0.88, 0.84] }); }
  }
  // rough bricks: teeth beside the rows of holes, edges of lost patches, the lip under the restored tip
  const put = (az, y, hx, hy, out, o) => { const [ox, oz] = dirOf(az), [tx, tz] = tanOf(az), dep = 0.06; L.box(pt(az, 0, y, coneR(y) + rough(wrap(az), y) + out - dep), [tx, 0, tz], [0, 1, 0], [ox, 0, oz], hx, hy, dep, { uv1: where(az, y), side: 0.6, ...o }); };
  const free = (az, y) => !H.some((h) => y > h.v0 - 0.03 && y < (h.apex || h.v1) + 0.03 && Math.abs(off(az, (h.u0 + h.u1) / 2)) < (h.u1 - h.u0) / 2 + 0.115 / coneR(y) / D);
  for (const w of rows) for (let y = w.y0 - 0.2; y < w.y1 + 0.3; y += 0.12) for (const s of [-1, 1]) { const az = w.az + s * (0.21 + r() * 0.05) / coneR(y) / D; if (r() < 0.72 && free(az, y)) put(az, y, 0.05 + r() * 0.05, 0.023, 0.02 + r() * 0.05, { tint: tone(r, 0.4) }); }
  for (let k = 0; k < 2100; k++) { const y = 13.4 + (1 - Math.sqrt(1 - r() * 0.93)) * (CONE.smooth - 13.4) * 1.35, az = r() * 360; if (y > CONE.smooth || !free(az, y)) continue; const b = softAt((az * 1.4) | 0, (y * 22) | 0); if (b < -0.02 && r() < 0.7) continue; put(az, Math.round(y * NR / 0.06) * 0.06 / NR, 0.05 + r() * 0.07, 0.022, 0.006 + r() * 0.024, { tint: tone(r, 0.42) }); }
  for (let k = 0; k < 500; k++) { const az = 228 + r() * 30, y = 15.3 + r() * 2.7, s = scar(az, y); if (s > 0.05 && free(az, y)) put(az, Math.round(y * NR / 0.06) * 0.06 / NR, 0.04 + r() * 0.07, 0.022, 0.02 + r() * 0.07, { tint: tone(r, 0.5).map((v, i) => v * [1.02, 0.88, 0.8][i]) }); }
  for (let k = 0; k < 70; k++) for (const dy of [0, 0.06]) if (r() < 0.7) put(k * 360 / 70 + r() * 3, CONE.smooth - 0.05 - dy + r() * 0.03, 0.05 + r() * 0.03, 0.022, 0.03 + r() * 0.04, { tint: tone(r, 0.4) });
  return group('cone', mesh(M, cornice(ctx), 'cornice', { noCollide: true }), mesh(C, brick(ctx), 'cone', { noCollide: true }), mesh(L, loose(ctx), 'rough bricks', { noCollide: true }), mesh(W, plain(ctx), 'cone holes', { noCollide: true }));
}
