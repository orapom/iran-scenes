// How much of the open sky's light reaches a point inside the tower: worked out once for every vertex of the inner walls. Each
// opening is a lit panel at the wall's outer face, seen only as far as its own passage lets it be seen; light thrown back by
// the passage's bricks and the floor adds a weak second share. 1 = as much as outside. So the inside is dark by itself.
import { T } from '../frame.js';
import { pt, sub, dot, pol } from './geo.js';
import { DOORS, DOOR, PLINTH_R, IN_R, WINDOWS, CONE_HOLES, coneR, coneInR, SLITS, STRIP, STAIR, DRUM } from './plan.js';

// { c: middle of its outer mouth, m: of its inner mouth, a: outward, t: sideways, u: up, A: area, hw, hh: half sizes of the inner mouth, k: how bright what it looks at is }
const make = (az, yo, ro, wo, ho, yi, ri, wi, hi, k = 1) => { const a = pol(az, 1, 0), t = [-a[2], 0, a[0]]; return { c: pt(az, 0, yo, ro), m: pt(az, 0, yi, ri), a, t, A: wo * ho, Ai: wi * hi, hw: wi / 2, hh: hi / 2, D: ro - ri, k }; };
const OPEN = [
  ...DOORS.map((az) => make(az, 1, PLINTH_R, DOOR.half * 2, T.door.h, 1, IN_R, DOOR.half * 2, T.door.h, 0.9)),
  ...WINDOWS.map((w) => make(w.az, (w.out.y0 + w.out.y1) / 2, w.out.r, w.out.half * 2, w.out.y1 - w.out.y0, (w.in.y0 + w.in.y1) / 2, w.in.r, w.in.half * 2, w.in.y1 - w.in.y0)),
  ...CONE_HOLES.map((h) => { const y = (h.y0 + (h.apex || h.y1)) / 2, ro = coneR(y), ri = coneInR(y), s = h.half * Math.PI / 90; return make(h.az, y, ro, s * ro, (h.apex || h.y1) - h.y0, y, ri, s * ri, (h.apex || h.y1) - h.y0); }),
  ...SLITS.filter((s) => s.to === 'dome').map((s) => make(s.az, (s.y0 + s.y1) / 2, STRIP.r, STRIP.half * 2, s.y1 - s.y0, (s.y0 + s.y1) / 2, DRUM.r, STRIP.half * 2, s.y1 - s.y0)),
];
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export function inside(p, n) {
  let s = 0.006 + 0.003 * clamp(p[1] / 14);
  for (const o of OPEN) {
    const d = sub(o.c, p), r2 = dot(d, d), r = Math.sqrt(r2) || 1e-3, cs = dot(d, o.a) / r;
    if (cs > 0.02) {
      const depth = dot(sub(o.m, p), o.a); let see = 1;       // behind the inner mouth: does the line to the outer one pass it?
      if (depth > 0) { const f = depth / dot(d, o.a), q = [p[0] + d[0] * f - o.m[0], p[1] + d[1] * f - o.m[1], p[2] + d[2] * f - o.m[2]], x = Math.abs(dot(q, o.t)), y = Math.abs(q[1]); see = clamp((o.hw * 1.45 - x) / (o.hw * 0.9)) * clamp((o.hh * 1.45 - y) / (o.hh * 0.9)); }
      const cr = dot(d, n) / r, near = o.A / (Math.PI * r2 + o.A); s += o.k * see * cs * near * Math.max(cr, near * 0.35);
      const e = sub(o.m, p), q2 = dot(e, e), q = Math.sqrt(q2) || 1e-3, c2 = dot(e, o.a) / q; if (c2 > 0) s += 0.09 * o.k * o.A * c2 * Math.max(0.12, dot(e, n) / q) / (Math.PI * q2 + o.Ai);
    }
  }
  return 1 - Math.exp(-8 * s);   // (the bricks pass the light on among themselves)
}
// in the stair: only its doorway, its slits and the open end above
const HOLES = [{ c: pt(STAIR.az0, 0, STAIR.door.y0 + 0.86, STAIR.r1), A: 1.0 }, ...SLITS.filter((s) => s.to === 'stair').map((s) => ({ c: pt(s.az, 0, (s.y0 + s.y1) / 2, STAIR.r1), A: 0.05 })), { c: pol(352, 4.8, 12), A: 0.05 }];
export function inStair(p, n) {
  let s = 0.002; for (const h of HOLES) { const d = sub(h.c, p), r2 = dot(d, d), r = Math.sqrt(r2) || 1e-3; if (r < 4) s += h.A / (Math.PI * r2 + h.A) * (0.25 + 0.75 * Math.max(0, dot(d, n) / r)) * 0.6; } return 1 - Math.exp(-5 * s);
}
