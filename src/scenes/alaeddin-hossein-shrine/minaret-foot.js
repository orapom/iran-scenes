// What frames the written band and the shaft's tiles at the foot of each minaret: white lines over and under the writing (and, east, between its two storeys), and where the shaft meets a wall the
// strips turn upward: the vine beside the writing, the stars and the yellow roll beside the lozenges (dh-east-lower, dh-front-day, v-e73jxx9). Angles are degrees from the front, to the east.
import { CylinderGeometry, LatheGeometry, Vector2 } from 'three';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minaret-foot', name: { fa: 'قاب کتیبهٔ پای گلدسته', en: "Frame of the writing at a minaret's foot" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.7, d: 2.7, h: 18.5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#minarets', 'reference photos dh-east-lower, dh-front-day, v-e73jxx9 (SOURCES.md)'], budget: { tris: 3000 },
};
// where the strips stand: [from, to]; the writing lies between them. East: the wall is met at 160 degrees on the pictures, at 186 here: the rest is brick (NOTES.md, open)
export const ENDS = { west: [[80, 87], [-185, -178]], east: [[154, 161], [-88, -81]] };
const R = Math.PI / 180;
export function feet(ctx, s) {
  const { M } = shared(ctx), B = new Bag('minaret-foot'), Q = MINARET, r = Q.r0 + 0.018, [y0, y1] = Q.low, white = M.footWhite;
  const patch = (mat, a0, a1, h0, h1, rad, uv) => { const g = new LatheGeometry([new Vector2(rad, h0), ...(h1 > 6 ? [new Vector2(rad, 6), new Vector2(rad - 0.03, 12), new Vector2(Q.r1 + (rad - Q.r0), h1)] : [new Vector2(rad, h1)])], Math.max(2, Math.round((a1 - a0) / 5)), a0 * R, (a1 - a0) * R), t = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < t.count; i++) { const [u, v] = uv(t.getX(i), p.getY(i)); t.setXY(i, u, v); } B.add(mat, g); }, one = (u, v) => [u, v];
  const line = (y, h = 0.016) => B.add(white, new CylinderGeometry(r, r, h, 56, 1, true).translate(0, y, 0)); line(y0 + 0.002); line(y1 - 0.002); if (s > 0) line((y0 + y1) / 2, 0.028);
  const E = s < 0 ? ENDS.west : ENDS.east;
  E.forEach(([a, b], i) => { const inner = i ? b : a, d = i ? -1 : 1, seg = (x0, x1) => (d > 0 ? [inner + x0, inner + x1] : [inner - x1, inner - x0]);   // x: degrees from the writing outward to the wall
    patch(white, ...seg(-0.35, 0.35), y0, y1, r + 0.001, one); patch(M.budVine, ...seg(0.35, 7.4), 1.55, 2.51, r, (u, y) => [y / 0.415, u]);
    const top = Q.band[0] - 0.19; patch(M.starStrip, ...seg(-0.6, 6.4), 2.66, top, Q.r0 + 0.013, (u, y) => [y / 0.16, u]); patch(M.footYellow, ...seg(6.4, 8.6), 2.54, top, Q.r0 + 0.02, one); });
  if (s > 0) patch(M.mold, 161.4, 187, 1.45, 11.9, Q.r0 + 0.03, (u, y) => [u, y]);
  return B.group(false);
}
export function build(ctx) { return feet(ctx, 1); }
