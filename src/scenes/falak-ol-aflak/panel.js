// A flat wall face with arched holes cut in it, and the reveals (jambs, soffit, sill) of those holes: every facade,
// room wall and arcade of the castle is written with it.
//   panel(G, F, u0, u1, y0, y1, holes, col, tile)   F: a frame { o: [x, z], r: [x, z] (along, u), n: [x, z] (the way it faces) }
//   hole: { c (centre, u), w, y (sill), h (to the crown of the arch), rise (of the arch; 0: a flat head; default w/2), pt (pointed) }
import { Vector3 } from 'three';
const UP = new Vector3(0, 1, 0);
export const frame = (ax, az, bx, bz, flip = 1) => { const l = Math.hypot(bx - ax, bz - az) || 1, r = [(bx - ax) / l, (bz - az) / l]; return { o: [ax, az], r, n: [-r[1] * flip, r[0] * flip], len: l }; };
export function setF(G, F, off = 0) { G.setFrame(new Vector3(F.o[0] + F.n[0] * off, 0, F.o[1] + F.n[1] * off), new Vector3(F.r[0], 0, F.r[1]), UP, new Vector3(F.n[0], 0, F.n[1])); }
// the arch's height over its springing at t in -1..1
export const archY = (h, t) => { const rise = h.rise ?? h.w / 2; if (!rise) return 0; const a = Math.min(1, Math.abs(t)); return h.pt ? rise * (1 - Math.pow(a, 1.7)) * (1 + 0.12 * a) / 1 : rise * Math.sqrt(Math.max(0, 1 - a * a)); };
export const archTop = (h, t) => h.y + h.h - (h.rise ?? h.w / 2) + archY(h, t);
const hand = (F) => Math.sign(-F.r[1] * F.n[0] + F.r[0] * F.n[1]) || 1;
export function quadF(G, F, a, b, c, d, n, uv, col, ex) {   // a quad wound to face its normal whatever the frame's hand
  if (hand(F) > 0) G.quad(a, b, c, d, n, uv, col, ex); else G.quad(d, c, b, a, n, [uv[3], uv[2], uv[1], uv[0]], Array.isArray(col[0]) ? [col[3], col[2], col[1], col[0]] : col, ex);
}
export function panel(G, F, u0, u1, y0, y1, holes = [], col = () => [1, 1, 1], tile = 4, off = 0, step = 1.6, uo = 0) {
  setF(G, F, off);
  const put = (a0, a1, b0, b1, c0, c1) => {   // u a0..a1, from (b0 at a0, b1 at a1) up to (c0, c1)
    if (a1 - a0 < 1e-4 || (c0 - b0 < 1e-4 && c1 - b1 < 1e-4)) return;
    const n = Math.max(1, Math.ceil((Math.max(c0 - b0, c1 - b1)) / step));
    for (let k = 0; k < n; k++) {
      const q = [[a0, b0 + (c0 - b0) * k / n], [a1, b1 + (c1 - b1) * k / n], [a1, b1 + (c1 - b1) * (k + 1) / n], [a0, b0 + (c0 - b0) * (k + 1) / n]];
      quadF(G, F, ...q.map((p) => [p[0], p[1], 0]), [0, 0, 1], q.map((p) => [(p[0] + uo) / tile, p[1] / tile]), q.map((p) => col(p[0], p[1])));
    }
  };
  const strip = (a, b, lo, hi) => { const n = Math.max(1, Math.ceil((b - a) / step)); for (let k = 0; k < n; k++) put(a + (b - a) * k / n, a + (b - a) * (k + 1) / n, lo, lo, hi, hi); };
  const hs = holes.filter((h) => h.c + h.w / 2 > u0 && h.c - h.w / 2 < u1).sort((a, b) => a.c - b.c); let u = u0;
  for (const h of hs) {
    const a = h.c - h.w / 2, b = h.c + h.w / 2; strip(u, a, y0, y1);
    if (h.y > y0) strip(a, b, y0, h.y);
    const N = (h.rise ?? h.w / 2) ? 10 : 1;
    for (let k = 0; k < N; k++) { const t0 = -Math.cos(k / N * Math.PI), t1 = -Math.cos((k + 1) / N * Math.PI); put(h.c + t0 * h.w / 2, h.c + t1 * h.w / 2, archTop(h, t0), archTop(h, t1), y1, y1); }
    u = b;
  }
  strip(u, u1, y0, y1);
}
// the inside of a hole, `d` metres back from the face (into the wall); floor: also its sill
export function reveal(G, F, h, d, col = [0.8, 0.79, 0.77], tile = 4, off = 0, floor = true, floorCol = null) {
  setF(G, F, off);
  const w = h.w / 2, sp = h.y + h.h - (h.rise ?? w), q = (a, b, c, e, n, uv, cl = col) => quadF(G, F, a, b, c, e, n, uv, cl);
  const back = col.map((c) => c * 0.8), cc = [col, back, back, col], cd = [back, col, col, back];
  q([h.c - w, h.y, 0], [h.c - w, h.y, -d], [h.c - w, sp, -d], [h.c - w, sp, 0], [1, 0, 0], [[0, h.y / tile], [d / tile, h.y / tile], [d / tile, sp / tile], [0, sp / tile]], cc);
  q([h.c + w, h.y, -d], [h.c + w, h.y, 0], [h.c + w, sp, 0], [h.c + w, sp, -d], [-1, 0, 0], [[0, h.y / tile], [d / tile, h.y / tile], [d / tile, sp / tile], [0, sp / tile]], cd);
  const N = (h.rise ?? w) ? 10 : 1;
  for (let k = 0; k < N; k++) {
    const t0 = -Math.cos(k / N * Math.PI), t1 = -Math.cos((k + 1) / N * Math.PI), a = [h.c + t0 * w, archTop(h, t0)], b = [h.c + t1 * w, archTop(h, t1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    q([a[0], a[1], -d], [b[0], b[1], -d], [b[0], b[1], 0], [a[0], a[1], 0], [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0], [[k / 6, d / tile], [(k + 1) / 6, d / tile], [(k + 1) / 6, 0], [k / 6, 0]], [back, back, col, col]);
  }
  if (floor) q([h.c - w, h.y, 0], [h.c + w, h.y, 0], [h.c + w, h.y, -d], [h.c - w, h.y, -d], [0, 1, 0], [[0, 0], [h.w / tile, 0], [h.w / tile, d / tile], [0, d / tile]], floorCol || col);
}
