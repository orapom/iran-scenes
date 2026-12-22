// The ground of Masuleh: real elevation (dem.js, SRTM), with the river's bed, the roads' benches and their cut, the
// gullies and crags on the slope above, and in the town the level pads, lanes and terraces the houses stand on.
// Heights are metres above BASE (950 m above sea level). x is east, z is south (n = -z is north).
import { MathUtils } from 'three';
import { near as DN, wide as DW } from './dem.js';
import { ROADS, RIVER, GULLIES, CRAGS, PATHS, OPEN, PARKING } from './plan.js';
import { lineIndex, sample, inPoly } from './lines.js';

export const BASE = 950;
const S = (a, b, x) => { const t = MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function dem(g, x, n) {
  const fx = MathUtils.clamp((x - g.x0) / g.step, 0, g.nx - 1.001), fy = MathUtils.clamp((n - g.n0) / g.step, 0, g.nn - 1.001), i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
  const row = (jj) => { const o = Math.max(0, Math.min(g.nn - 1, jj)) * g.nx, z = g.z; return cr(z[o + Math.max(0, i - 1)], z[o + i], z[o + i + 1], z[o + Math.min(g.nx - 1, i + 2)], tx); };
  return cr(row(j - 1), row(j), row(j + 1), row(j + 2), ty);
}
export const rawDem = (x, n) => {
  const e = Math.min(x - DN.x0, DN.x0 + (DN.nx - 1) * DN.step - x, n - DN.n0, DN.n0 + (DN.nn - 1) * DN.step - n);
  if (e <= 0) return dem(DW, x, n) - BASE;
  const a = dem(DN, x, n); return (e < 120 ? MathUtils.lerp(dem(DW, x, n), a, e / 120) : a) - BASE;
};

export function makeGround({ noise2, fbm }) {
  const hn = noise2(1201, 256), vn = noise2(1202, 64);
  // the river: its water falls steadily eastward, never rising, whatever the noise of the elevation data
  const rs = sample(RIVER, 8), water = []; { let lo = Infinity; for (const [x, n] of rs) { lo = Math.min(lo, Math.min(rawDem(x, n), rawDem(x + 6, n + 6), rawDem(x - 6, n - 6)) - 1.2); water.push(lo); } for (let p = 0; p < 6; p++) for (let i = 1; i < water.length - 1; i++) water[i] = (water[i - 1] + water[i] * 2 + water[i + 1]) / 4; }
  const river = { p: RIVER }, nearRiver = lineIndex([river], 34);
  const waterAt = (s) => { const f = MathUtils.clamp(s / river.len, 0, 1) * (water.length - 1), i = Math.min(water.length - 2, Math.floor(f)); return MathUtils.lerp(water[i], water[i + 1], f - i); };
  // each road's own even profile, eased from the ground along it
  for (const R of ROADS) { const q = sample(R.p, 6); let h = q.map(([x, n]) => rawDem(x, n)); for (let k = 0; k < 14; k++) h = h.map((v, i) => (h[Math.max(0, i - 1)] + v * 2 + h[Math.min(h.length - 1, i + 1)]) / 4); R.h = h; }
  const nearRoad = lineIndex(ROADS, 26), alongH = (R, s) => { const f = MathUtils.clamp(s / R.len, 0, 1) * (R.h.length - 1), i = Math.min(R.h.length - 2, Math.floor(f)); return MathUtils.lerp(R.h[i], R.h[i + 1], f - i); };
  const nearGully = lineIndex(GULLIES, 40), nearPath = lineIndex(PATHS, 8);

  function natural(x, n) {
    let h = rawDem(x, n); const far = Math.hypot(x, n);
    // what 30 m data cannot hold: hummocks near, ribs and hollows on the big slopes
    h += (fbm(hn, x * 0.045, n * 0.045, 3) - 0.5) * 2.2 + (fbm(hn, x * 0.008 + 3, n * 0.008, 4) - 0.5) * 34 * S(330, 900, far);
    const g = nearGully(x, n, 40); if (g) h -= g.item.d * Math.exp(-Math.pow(g.d / g.item.w, 2) * 1.6) * (0.7 + 0.6 * fbm(vn, g.s * 0.03, 1.7, 2));
    for (const [cx, cn, hl, ch] of CRAGS) { const a = Math.abs(x - cx) / hl; if (a < 1.3) { const d = n - cn - 14 * Math.sin(x * 0.05), e = S(1.3, 0.7, a) * (0.6 + 0.8 * fbm(hn, x * 0.04, 2.2, 3)); h += ch * e * (S(-7, 2, d) * Math.exp(-Math.max(0, d) / 70)) ; } }
    const r = nearRoad(x, n, 16), rv = nearRiver(x, n, 26);
    if (rv) { const w = waterAt(rv.s), d = rv.d + (fbm(vn, x * 0.09, n * 0.09, 2) - 0.5) * 3, bed = w - 0.7 + Math.max(0, d - 3) * 0.75; h = d < 9 ? MathUtils.lerp(bed, h, S(5, 9, d)) : h; h = Math.min(h, Math.max(bed, w - 0.7) + Math.max(0, d - 9) * 1.2 + S(6, 26, d) * 6); if (d < 9) h = Math.min(h, bed + 0.4); }
    if (r && !(rv && rv.d < 7)) { const R = r.item, hw = R.w / 2, rh = alongH(R, r.s); h = MathUtils.lerp(rh, h, S(hw + 0.4, hw + (R.cut ? 7 : 5), r.d)); }
    return h;
  }
  // the land's cover: 0 bare or grass ... 1 closed forest, with ragged edges; village: how much inside the town
  function wood(x, n) {
    const jx = (fbm(vn, x * 0.02 + 5, n * 0.02, 3) - 0.5) * 70, jn = (fbm(vn, x * 0.02, n * 0.02 + 9, 3) - 0.5) * 70;
    const f = fbm(vn, x * 0.028 + 9, n * 0.028, 4);
    for (const P of OPEN) if (inPoly(P, x + jx, n + jn)) return f > 0.55 ? 0.62 : f > 0.5 ? 0.25 : 0.04;
    return f < 0.36 ? 0.45 : 0.95;
  }
  return { fbm, natural, wood, nearRoad, nearRiver, nearPath, waterAt, alongH, hn, vn, S, parking: (x, n) => PARKING.some((P) => inPoly(P, x, n)), river, rs, water };
}
