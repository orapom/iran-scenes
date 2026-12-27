// The two white entrance cabins on the square (photos bl07, bl08, samanu-20): sandwich panels in a blue frame under shallow
// white corrugated roofs; on the left the women's, its door a tall grille of slanting bars, on the right the men's with
// its open doorway; windows behind diagonal bars, the blue signs above the doors, printed panels on their stands.
import { BoxGeometry } from 'three';
import { Bag, box, face, quads } from './kit.js';
import { shared } from './context.js';
import { cabinSigns } from './cabin-signs.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/cabins', name: { fa: 'کانکس‌های ورودی خواهران و برادران', en: "The women's and men's entrance cabins" },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 20.6, d: 3, h: 3.3 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#court', 'reference photos bl07, bl08, samanu-20, os1990 (SOURCES.md)'],
  budget: { tris: 4000 },
};
const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
// a flat bar from a to b, w wide, t thick, its middle at depth z
const bar = (B, m, [x0, y0], [x1, y1], w, z, t = 0.03) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l > 0.02) B.add(m, new BoxGeometry(l, w, t).rotateZ(Math.atan2(y1 - y0, x1 - x0)).translate((x0 + x1) / 2, (y0 + y1) / 2, z)); };
const frame = (B, m, x0, x1, y0, y1, w, z, t = 0.05) => { for (const r of [[x0, x1, y0, y0 + w], [x0, x1, y1 - w, y1], [x0, x0 + w, y0, y1], [x1 - w, x1, y0, y1]]) B.add(m, box(...r, z, z + t)); };
// one window pane: a wide bar across the corner, level bars on one side of it
function pane(B, M, x0, x1, y0, y1, z, dir) {
  B.add(M.dark, box(x0, x1, y0, y1, z, z + 0.012)); frame(B, M.cabin, x0, x1, y0, y1, 0.045, z, 0.06); const a = x0 + 0.045, b = x1 - 0.045, c = y0 + 0.045, d = y1 - 0.045, X = (y) => { const f = (y - c) / (d - c); return dir > 0 ? a + f * (b - a) : b - f * (b - a); };
  bar(B, M.cabin, [X(c), c], [X(d), d], 0.075, z + 0.04); for (let i = 1; i < 6; i++) { const y = c + (d - c) * i / 6, x = X(y); bar(B, M.cabin, [dir > 0 ? x : a, y], [dir > 0 ? b : x, y], 0.026, z + 0.035, 0.02); }
}
// a printed panel on a stand, leaning back a little against the wall; which: 0, 1, 2 in the sheet
function panel(B, M, x0, x1, z, which, h = 2.05) { const u = [which / 3, (which + 1) / 3], y0 = 0.16; B.add(M.print, quads([[[x0, y0, z + 0.22], [x1, y0, z + 0.22], [x1, h, z + 0.08], [x0, h, z + 0.08], [0, 0.07, 1], [[u[0], 0], [u[1], 0], [u[1], 1], [u[0], 1]]]])); B.add(M.iron, box(x0 - 0.02, x1 + 0.02, h, h + 0.035, z + 0.06, z + 0.1)); B.add(M.iron, box(x0, x1, 0.1, 0.16, z + 0.18, z + 0.26)); for (const x of [x0 + 0.08, x1 - 0.08]) B.add(M.iron, box(x - 0.025, x + 0.025, 0, 0.1, z + 0.05, z + 0.42)); }
// the sheet of cabin-signs.js in place of the older one the material was made with
const signs = (M) => { if (M.sign.map?.name !== 'cabin-signs') { const t = cabinSigns(); M.sign.map?.dispose(); M.sign.map = M.sign.emissiveMap = t; } };
function sign(B, M, x0, x1, z, men) { const y0 = 2.7, y1 = 3.342; signs(M); B.add(M.blue, box(x0, x1, y0, y1, z - 0.1, z)); B.add(M.sign, face([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], [], { u0: x0, su: x1 - x0, v0: men ? y0 : y0 - (y1 - y0), sv: (y1 - y0) * 2 }).translate(0, 0, z + 0.004)); for (const x of [x0 + 0.15, x1 - 0.15]) B.add(M.iron, box(x - 0.02, x + 0.02, 2.5, y0, z - 0.08, z - 0.04)); }
// the shallow gable roof: ribbed white sheets from the front eave over a low ridge to the back, white fascia, closed ends
function roof(B, M, x0, x1, z0, z1, y) {
  const a = x0 - 0.14, b = x1 + 0.14, f = z1 + 0.3, k = z0 - 0.2, m = (f + k) / 2, r = y + 0.34, n = Math.round((b - a) / 0.2), L = [];
  for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 0.5) / n, s = a + (b - a) * (i + 1) / n; for (const [u, v, e, g, nx] of [[p, q, 0, 0.03, -0.3], [q, s, 0.03, 0, 0.3]]) { L.push([[u, y + 0.1 + e, f], [v, y + 0.1 + g, f], [v, r + g, m], [u, r + e, m], [nx, 1, 0.15], UV]); L.push([[u, r + e, m], [v, r + g, m], [v, y + 0.1 + g, k], [u, y + 0.1 + e, k], [nx, 1, -0.15], UV]); } }
  B.add(M.cabin, quads(L)); B.add(M.cabin, box(a, b, y, y + 0.11, f - 0.03, f)); B.add(M.cabin, box(a, b, y, y + 0.11, k, k + 0.03)); B.add(M.cabin, box(a, b, y - 0.01, y + 0.02, k, f)); for (const x of [a, b]) B.add(M.cabin, quads([[[x, y, f], [x, y, k], [x, r, m], [x, r, m], [x < b ? -1 : 1, 0, 0], UV]]));
}
// the side toward the court (mhr-33, mh-16): the same panels and blue frame; near one end a white door with a pane, beside it a window behind slanting bars, and the outer box of a cooler on brackets with its hose
function courtSide(B, M, door, win, box0, z) {
  const T = { add: (m, g) => B.add(m, g.rotateY(Math.PI).translate(0, 0, z)) }, X = (x) => -x;
  if (door != null) { const a = X(door + 0.92), b = X(door); frame(T, M.blue, a - 0.06, b + 0.06, 0.14, 2.3, 0.06, 0, 0.045); frame(T, M.cabin, a, b, 0.2, 2.24, 0.09, 0, 0.035); T.add(M.cabin, box(a, b, 0.2, 2.24, 0, 0.02)); T.add(M.dark, box(a + 0.16, b - 0.16, 1.25, 2.05, 0.02, 0.028)); frame(T, M.cabin, a + 0.12, b - 0.12, 1.21, 2.09, 0.045, 0.02, 0.03); T.add(M.iron, box(b - 0.1, b - 0.06, 1.0, 1.16, 0.03, 0.08)); }
  pane(T, M, X(win + 0.6), X(win), 1.4, 2.12, 0, 1); pane(T, M, X(win + 1.2), X(win + 0.6), 1.4, 2.12, 0, -1);
  { const a = X(box0 + 0.85), b = X(box0); T.add(M.cabin, box(a, b, 1.5, 2.1, 0.12, 0.44)); T.add(M.louvre, box(a + 0.06, b - 0.24, 1.56, 2.04, 0.44, 0.447)); for (let i = 1; i < 4; i++) T.add(M.cabin, box(a + 0.06, b - 0.24, 1.56 + i * 0.12 - 0.006, 1.56 + i * 0.12 + 0.006, 0.447, 0.455)); for (const x of [a + 0.1, b - 0.13]) T.add(M.iron, box(x, x + 0.03, 1.46, 1.5, 0, 0.44)); T.add(M.cabin, box(b + 0.02, b + 0.05, 0.3, 1.75, 0, 0.03)); }
}
// x0..x1 with an open doorway d0..d1 through its front
export function cabins(B, M) {
  const z0 = 34.2, z1 = 36.7, h = 2.5, wall = (x0, x1) => { B.add(M.cabin, box(x0, x1, 0.12, h, z0, z1)); for (let x = Math.ceil(x0 / 1.15) * 1.15; x < x1 - 0.1; x += 1.15) { B.add(M.iron, box(x - 0.006, x + 0.006, 0.2, h, z1, z1 + 0.004)); B.add(M.iron, box(x - 0.006, x + 0.006, 0.2, h, z0 - 0.004, z0)); } }, trim = (x0, x1) => { B.add(M.blue, box(x0 - 0.03, x1 + 0.03, 0, 0.2, z0 - 0.02, z1 + 0.03)); B.add(M.blue, box(x0 - 0.03, x1 + 0.03, h - 0.1, h, z0 - 0.02, z1 + 0.03)); for (const x of [x0 - 0.03, x1 - 0.09]) for (const z of [z0 - 0.02, z1 - 0.09]) B.add(M.blue, box(x, x + 0.12, 0, h, z, z + 0.12)); roof(B, M, x0, x1, z0, z1, h); };
  // the women's: the grilled door on the left
  { const x0 = -18.7, x1 = -11.8, a = x0 + 0.2, b = x0 + 1.3, z = z1; wall(x0, x1); trim(x0, x1); frame(B, M.blue, a - 0.07, b + 0.07, 0.14, 2.36, 0.07, z, 0.05); frame(B, M.cabin, a, b, 0.2, 2.3, 0.12, z, 0.045); B.add(M.cabin, box(a, b, 0.2, 0.75, z, z + 0.03)); const p = a + 0.2, q = b - 0.2, lo = 0.78, hi = 2.12, w = q - p; B.add(M.dark, box(p, q, lo, hi, z, z + 0.012)); frame(B, M.cabin, p - 0.05, q + 0.05, lo - 0.05, hi + 0.05, 0.05, z, 0.06);
    for (let y = lo - w; y < hi; y += 0.17) { const s = 0.75, xa = p + Math.max(0, (lo - y) / s), xb = Math.min(q, p + (hi - y) / s); if (xb > xa) bar(B, M.cabin, [xa, y + (xa - p) * s], [xb, y + (xb - p) * s], 0.05, z + 0.035); } B.add(M.iron, box(b - 0.1, b - 0.06, 1.0, 1.16, z + 0.045, z + 0.09)); sign(B, M, x0 - 0.05, x0 + 1.62, z + 0.36, false);
    pane(B, M, x0 + 2.55, x0 + 3.1, 1.35, 2.0, z, 1); pane(B, M, x0 + 3.1, x0 + 3.65, 1.35, 2.0, z, -1); panel(B, M, x0 + 4.55, x0 + 5.65, z, 2); }
  courtSide(B, M, -13.4, -15.3, -17.2, z0); courtSide(B, M, null, -4.2, -2.4, z0);
  // the men's: the doorway stands open on the right, a passage right through
  { const x0 = -5.0, x1 = 1.8, a = x1 - 1.35, b = x1 - 0.2, z = z1; wall(x0, a); B.add(M.cabin, box(b, x1, 0.12, h, z0, z1)); B.add(M.cabin, box(a, b, 2.25, h, z0, z1)); B.add(M.doorway, box(a, b, 0.12, 2.25, z0, z0 + 0.04)); B.add(M.concrete, box(a, b, 0.02, 0.12, z0, z1 - 0.04)); trim(x0, x1); frame(B, M.blue, a - 0.06, b + 0.06, 0.12, 2.34, 0.06, z, 0.05); B.add(M.white, box(b - 0.1, b - 0.04, 0.2, 2.2, z - 1.0, z - 0.03));
    sign(B, M, x1 - 1.62, x1 + 0.05, z + 0.36, true); panel(B, M, x0 + 0.2, x0 + 1.25, z, 0); for (const i of [0, 1, 2]) pane(B, M, x0 + 1.55 + i * 0.55, x0 + 2.1 + i * 0.55, 1.35, 2.0, z, i % 2 ? -1 : 1); panel(B, M, x0 + 3.75, x0 + 4.75, z, 1); }
}
export function build(ctx) { const { M } = shared(ctx), B = new Bag('cabins'); cabins(B, M); return B.group(); }
