// The rivers, streams, lakes, roads and paths at their true places, ready for the land (heights.js carves them), for
// planting (how far is the water?) and for the water's own surface (water.js).
import { WATER, WAYS, LAKES } from './data/lines.js';
import { line } from './data/decode.js';

export const LAKE_Y = -21;              // the Lar reservoir's surface: 2,479 m (the mapped shore's height in the elevation data)
const HALF = { 316529257: 4.6, 157452570: 7, 205608153: 7 };   // half widths, metres: the Delichai, the Lar

export function makeLines() {
  const waters = WATER.map(([kind, id, b]) => ({ kind, id, p: line(b, 3, [0.5, 0.5, 0.1]), hw: HALF[id] || (kind === 0 ? 4 : 0.9) }));
  const ways = WAYS.map(([kind, id, b]) => ({ kind, id, p: line(b, 2, [0.5, 0.5]), hw: [4.5, 3, 1.7, 0.35][kind] }));
  const lakes = LAKES.map(([id, b]) => ({ id, p: line(b, 2, [0.5, 0.5]), y: id === 205608156 ? LAKE_Y : null }));
  // every segment of the water in 64 m cells, for "the nearest water"
  const C = 64, grid = new Map(), key = (i, j) => i * 100003 + j;
  waters.forEach((w, wi) => { for (let s = 0; s + 5 < w.p.length; s += 3) {
    const i0 = Math.floor((Math.min(w.p[s], w.p[s + 3]) - 40) / C), i1 = Math.floor((Math.max(w.p[s], w.p[s + 3]) + 40) / C);
    const j0 = Math.floor((Math.min(w.p[s + 1], w.p[s + 4]) - 40) / C), j1 = Math.floor((Math.max(w.p[s + 1], w.p[s + 4]) + 40) / C);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = key(i, j); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(wi, s); }
  } });
  const R = { d: 1e3, hw: 1, y: 0, w: null };
  // the nearest water within 40 m: the distance to its middle, its half width, its surface's height
  function near(x, z) {
    R.d = 1e3; R.w = null; const c = grid.get(key(Math.floor(x / C), Math.floor(z / C))); if (!c) return R;
    for (let q = 0; q < c.length; q += 2) {
      const w = waters[c[q]], p = w.p, s = c[q + 1], ax = p[s], az = p[s + 1], bx = p[s + 3] - ax, bz = p[s + 4] - az;
      const t = Math.min(1, Math.max(0, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1))), d = Math.hypot(x - ax - bx * t, z - az - bz * t);
      if (d - w.hw < R.d - R.hw) { R.d = d; R.hw = w.hw; R.y = p[s + 2] + (p[s + 5] - p[s + 2]) * t; R.w = w; }
    }
    return R;
  }
  return { waters, ways, lakes, near };
}
