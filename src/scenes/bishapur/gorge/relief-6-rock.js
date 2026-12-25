// The rock round relief VI as the photos show it (rel6-context-24mp, rel6-front-24mp, rel6-front-shade, rel6-right-brow, f151, f162): a niche cut into a broad, calm, bulging face:
// at the left little more than a metre deep, at the right two, under a rough soffit; long cracks slant up over it, one of them the crack that runs down beside the king; two holes;
// below a sloping shelf and great worn boulders, piled so high at the right that they stand before the last men of the lower row; a level cut of the old water channel in them.
// u, v, d: metres from the drawn sheet's lower left corner and out of the wall (sheet: 11.0 x 4.6).
import { sheets, spline, way } from './rock-sheet.js';
import { rough, pits, tone, stains, mottle, tufts } from './relief-5-rock.js';
import { n3, f3 } from './rock-form.js';
import { sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/relief-6-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ ششم', en: 'Brow, sides and boulders of relief VI' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 18, d: 6, h: 14 },
  sources: ['rel6-context-24mp', 'rel6-front-24mp', 'rel6-front-shade', 'rel6-front-square', 'rel6-right-brow', 'rel6-side-light', 'f151', 'f162', 'b058'], budget: { tris: 150000 },
};
const PALE = [1.36, 1.26, 1.06], GREY = [1.02, 0.93, 0.76], DARK = [0.44, 0.40, 0.34], WARM = [1.24, 0.96, 0.62], LAND = [1.10, 0.90, 0.58], RUST = [1.06, 0.64, 0.36];
// cracks, as lines in metres on the face: the one beside the king, one over the nobles, one over the right end, a short one
const CRACKS = [[0.10, [[5.68, 4.5], [5.60, 5.0], [5.36, 5.5], [5.18, 6.1], [4.86, 6.8], [4.5, 7.6]]], [0.07, [[3.64, 4.4], [3.52, 4.9], [3.22, 5.5], [3.0, 6.0]]], [0.08, [[10.75, 4.7], [10.5, 5.4], [10.35, 6.2], [10.0, 7.1], [9.8, 8.0]]], [0.05, [[2.5, 4.6], [2.35, 5.2], [2.05, 5.7]]], [0.05, [[7.9, 5.6], [7.4, 6.1], [7.2, 6.8]]]];
const toLine = (u, v, L) => { let m = 9; for (let i = 0; i < L.length - 1; i++) { const [a, b] = L[i], x = L[i + 1][0] - a, y = L[i + 1][1] - b, t = Math.max(0, Math.min(1, ((u - a) * x + (v - b) * y) / (x * x + y * y))); m = Math.min(m, Math.hypot(u - a - x * t, v - b - y * t)); } return m; };
const cracks = (u, v) => { let k = 0; const j = 0.10 * (n3(u * 2.3, v * 2.3, 5) - 0.5) + 0.05 * (n3(u * 7, v * 7, 9) - 0.5); for (const [w, L] of CRACKS) k = Math.max(k, Math.pow(sm(w * 1.6, 0, Math.abs(toLine(u, v, L) + j)), 1.3)); return k; };
const HOLES = [[4.42, 5.55, 0.17, 0.30], [5.22, 4.98, 0.09, 0.08], [1.2, 5.6, 0.2, 0.15], [7.6, 7.4, 0.2, 0.14]], holes = (u, v) => HOLES.reduce((m, [a, b, w, h]) => Math.max(m, sm(1.15, 0.5, Math.hypot((u - a) / w, (v - b) / h) + 0.3 * (n3(u * 8, v * 8, 2) - 0.5))), 0);
// the face itself is calmer than the cliff beside relief V: broad swells, fine flaking
const calm = (u, v, d) => rough(u, v, d) * 0.66 + (f3(u * 0.35, v * 0.5, d + 21, 3) - 0.5) * 0.55 + (f3(u * 2.2, v * 3.1, d + 5, 3) - 0.5) * 0.14 - 0.10 * Math.pow(1 - Math.abs(n3(u * 0.9 - v * 0.4, v * 1.3 + u * 0.2, d + 33) * 2 - 1), 24);
// the great worn blocks below: middle (u, v), half breadth and height, how far they stand out; flat tops, bent sides, narrow joints between them
const STONES = [[2.9, -1.95, 3.5, 1.15, 0.80], [-2.2, -1.0, 2.6, 1.3, 0.55], [7.0, -1.15, 1.7, 0.55, 0.45], [9.9, -1.9, 2.9, 0.95, 0.85], [12.6, -0.1, 2.5, 1.05, 1.15], [9.2, -0.50, 1.0, 0.42, 0.5], [13.6, -2.2, 1.6, 0.9, 0.6], [2.0, -4.6, 3.8, 1.3, 0.55], [7.0, -4.1, 1.7, 1.2, 0.35], [11.3, -4.6, 3.2, 1.4, 0.65]];
const heap = (u, v) => { let h = 0, gap = 9; const wu = u + 1.1 * (n3(u * 0.55, v * 0.7, 3) - 0.5) + 0.35 * (n3(u * 1.7, v * 2.1, 8) - 0.5), wv = v + 0.8 * (n3(u * 0.5, v * 0.8, 13) - 0.5) + 0.25 * (n3(u * 1.9, v * 2.3, 18) - 0.5); for (const [a, b, w, k, o] of STONES) { const x = Math.abs((wu - a) / w), y = Math.abs((wv - b) / k), q = Math.pow(x * x * x + y * y * y, 1 / 3), t = o * Math.sqrt(Math.max(0, 1 - q * q * q)); gap = Math.min(gap, Math.abs(q - 1.0)); h = Math.max(h, t); } return [h, sm(0.055, 0.0, gap) * sm(0.35, 0.6, n3(u * 0.9, v * 0.9, 27))]; };
const slab = (u, v) => { const f = (v + 0.10 * u + 0.5 * (n3(u * 0.4, v * 0.5, 71) - 0.5)) / 0.62, i = Math.floor(f), x = f - i; return (n3(i * 7.3, u * 0.5, 4) - 0.45) * 0.36 * sm(0, 0.12, x) - 0.10 * sm(0.10, 0, x); };      // beds, each worn back a little more or less than the next
// how high the living rock stands against the carved field's foot: at the left end and, higher, at the right
const shelf = (u) => 0.03 + 0.62 * Math.pow(sm(1.1, -0.6, u), 1.4) + 0.20 * sm(8.6, 10.0, u) + 0.85 * Math.pow(sm(9.7, 11.6, u), 1.3) + 0.05 * Math.sin(u * 2.3);

export async function rock(frame, bounce, base = -6.5, whole = false) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-6-rock', skin: 1 });
  // the brow: its soffit runs back to the field's upper edge, deeper to the right
  const over = [[-0.05, 0], [0.30, 0.0], [0.66, 0.0], [0.93, 0.02], [1.0, 0.10], [1.04, 0.42], [1.06, 1.1], [1.02, 2.1], [0.86, 3.2], [0.55, 4.3], [0.0, 5.4], [-0.9, 6.3]], alongOver = way(over);
  await sheet(320, 124, (a, b) => {
    const u = -4.2 + a * 20.0, [d0, v0] = spline(over, b), in0 = sm(0.40, 0.28, b), out = sm(0.24, 0.42, b), D = 0.98 + 1.02 * sm(4.4, 10.2, u), V = mix(4.39, 4.52, sm(0, 11, u)) + (0.05 * Math.sin(u * 1.1 + 1) + 0.16 * sm(5.6, 7.4, u) * sm(11.4, 8.4, u)) * sm(0.12, 0.34, b), end = sm(-4.2, -2.4, u) * sm(15.8, 13.2, u), edge = Math.min(sm(0, 0.12, end), sm(1, 0.92, b));
    const v = V + v0, crack = whole ? 0 : cracks(u, v) * sm(0.14, 0.36, b), hole = holes(u, v) * out, lip = (f3(u * 0.9, 2, 8, 4) - 0.5) * 0.34, n = calm(u, v, 1), inner = (f3(u * 1.4, d0 * D * 2, 4, 4) - 0.5) * 0.10;
    const stain = stains(u, v, 9), warm = sm(0.40, 0.66, n3(u * 0.45, v * 0.5, 33)), run = sm(0.54, 0.72, n3(u * 1.7, 3, 19)) * in0, seep = sm(0.56, 0.7, n3(u * 1.1, v * 0.28, 41)) * out;
    let c = tone(tone(tone(GREY, WARM, warm * 0.5), DARK, stain * 0.55), PALE, seep * 0.55); c = tone(c, mix(0, 1, n3(u * 1.3, d0 * 3, 7)) > 0.5 ? RUST : [0.98, 0.72, 0.46], in0 * 0.8); c = tone(c, [0.40, 0.29, 0.20], run * 0.6); c = tone(c, LAND, (1 - edge) * 0.7); c = tone(c, [0.17, 0.15, 0.13], Math.max(crack * 0.9, hole * 0.75));
    return { u: u + n * 0.05 * out, v: v + lip * sm(0.2, 0.36, b) * sm(0.8, 0.5, b) + inner * in0 * sm(0.0, 0.1, b), d: mix(-2.6, d0 * D, Math.sqrt(end)) + lip * 0.4 * out + n * 0.62 * out - crack * 0.34 - hole * 0.6, c: mottle(c, u, v, d0), m: [u + 4, alongOver(b) + 0.4], ao: (1 - 0.62 * in0 * sm(0.0, 0.08, b) - 0.1 * in0) * (1 - hole * 0.4) };
  }, false, 'relief-6-brow', 0.8);
  // the left side: a clean cut a good metre deep, then the face going on, bellied and pitted
  const west = [[-0.06, 0.03], [0.28, 0.01], [0.60, -0.01], [0.84, -0.06], [0.98, -0.32], [1.04, -1.0], [1.02, -1.9], [1.0, -2.8], [0.1, -3.5], [-2.2, -4.1]], alongWest = way(west);
  await sheet(92, 96, (a, b) => {
    const [d0, u0] = spline(west, a), lo = shelf(Math.min(u0, 0)) - 0.45, v = lo + b * (5.3 - lo), cut = sm(0.40, 0.30, a), n = calm(u0 + 30, v, 3) * sm(0.10, 0.42, a), hole = pits(u0 + 3, v, d0) * sm(0.36, 0.5, a), slope = 0.10 * (1 - b) * (1 - cut);
    const stain = stains(u0, v, 31), warm = sm(0.42, 0.66, n3(v * 0.6, u0 * 0.5, 12)); let c = tone(tone(GREY, WARM, warm * 0.5), DARK, stain * 0.6); c = tone(c, [0.86, 0.66, 0.46], cut * 0.8);
    return { u: u0 + n * 0.10 * (1 - cut) + 0.03 * (n3(v * 2, d0 * 3, 1) - 0.5), v: v + n * 0.08, d: d0 + slope + n * 0.7 * (1 - cut) - hole, c: mottle(c, u0 + d0, v, 8), m: [7 - alongWest(a), v], ao: mix(0.74, 1, sm(0, 0.35, a)) * (1 - hole * 3) };
  }, true, 'relief-6-pier', 0.8);
  // the right side: the deep return wall, orange, picked; its edge slants out to the foot
  const east = [[-0.06, 10.98], [0.45, 11.0], [1.0, 11.03], [1.5, 11.06], [1.82, 11.2], [1.95, 11.9], [1.86, 12.9], [1.5, 13.9], [0.5, 14.8], [-2.2, 15.4]], alongEast = way(east);
  await sheet(130, 100, (a, b) => {
    const [d0, u0] = spline(east, a), v = -0.5 + b * 5.8, cut = sm(0.44, 0.34, a), low = sm(3.8, 0.4, v), n = calm(u0, v, 7) * sm(0.10, 0.46, a), crack = whole ? 0 : cracks(u0, v) * (1 - cut), hole = pits(u0, v, 2) * sm(0.4, 0.6, a) * 0.7, pick = (f3(d0 * 5, v * 5, 3, 3) - 0.5) * 0.05 * cut;
    const stain = stains(u0, v, 13), warm = sm(0.35, 0.6, n3(u0 * 0.5, v * 0.5, 17)), run = sm(0.60, 0.72, n3(d0 * 4 + 2, v * 0.25, 5)) * cut * sm(3.6, 2.0, v); let c = tone(tone(GREY, WARM, warm * 0.6), DARK, stain * 0.5); c = tone(c, tone(RUST, [1.16, 0.80, 0.50], n3(d0 * 2, v, 3)), cut * 0.85); c = tone(c, [0.36, 0.32, 0.28], run * 0.8); c = tone(c, [0.24, 0.22, 0.20], crack * 0.85);
    return { u: u0 + pick + 0.34 * low * sm(0.10, 0.40, a) * cut + 0.30 * low * (1 - cut) + n * 0.08, v: v + n * 0.08, d: d0 * mix(0.86, 1, sm(0.4, 3.6, v)) + n * 0.66 - crack * 0.3 - hole, c: mottle(c, u0, v, 3), m: [alongEast(a), v + 1], ao: mix(0.70, 1, sm(0, 0.36, a)) * (1 - hole * 3) };
  }, false, 'relief-6-edge', 0.8);
  // below: a shelf, then the pile of boulders down to the path; the channel's level bed cuts through them
  const foot = [[-0.05, 0.02], [0.42, 0.0], [0.86, -0.10], [1.28, -0.46], [1.66, -1.05], [2.12, -1.8], [2.62, -2.55], [3.0, -3.2], [3.5, -4.0], [4.2, -4.95], [5.0, base * 0.93], [5.7, base - 0.45]], alongFoot = way(foot);
  await sheet(280, 190, (a, b) => {
    const u = -4.0 + a * 19.2, [d0, v0] = spline(foot, b), end = sm(-4.0, -2.6, u) * sm(15.2, 13.6, u), top = shelf(u) * sm(0.44, 0.0, b), [h, seam] = heap(u, v0), k = sm(0.03, 0.2, b), n = (calm(u + 9, v0 * 1.2, d0) * 1.3 + slab(u, v0)) * k, bed = whole ? 0 : sm(0.34, 0.20, Math.abs(v0 + 2.98 + 0.05 * Math.sin(u))) * sm(-3.2, -2.2, u), hole = pits(u, v0 * 1.4, d0) * k;
    const stain = stains(u, v0 * 1.3, 5), warm = sm(0.46, 0.7, n3(u * 0.4, v0 * 0.6, 51)), pale = sm(0.45, 0.72, n3(u * 0.6, v0 * 0.9 + 4, 61)); let c = tone(tone(tone([1.10, 0.96, 0.76], PALE, pale * 0.7), WARM, warm * 0.55), DARK, stain * mix(0.5, 0.8, sm(-3.0, -3.6, v0))); c = tone(c, [0.34, 0.30, 0.25], seam * 0.75 * k); c = tone(c, [1.24, 1.12, 0.92], bed * 0.6); c = tone(c, LAND, (1 - end) * 0.8);
    return { u: u + n * 0.10, v: v0 + top + h * 0.34 * k + n * 0.16, d: Math.max(d0 + h * k * 0.95 + n * 0.62 * mix(1, 0.4, sm(0.3, 0, b)) - seam * 0.22 * k - bed * 0.46 - hole * 0.8, b > 0.10 ? 0.3 : -0.1), c: mottle(c, u, v0, d0), m: [u + 5, 9 - alongFoot(b)], ao: mix(0.80, 1, sm(0, 0.12, b)) * (1 - 0.4 * seam * k) * (1 - hole * 2) };
  }, true, 'relief-6-foot', 0.8);
  G.children.forEach((m) => { if (m.name === 'relief-6-foot') m.name = 'relief-6-foot-edge'; });   // (so that tufts take root on it too)
  G.add(tufts(G, whole ? 90 : 150, 6)); return G;
}
// the same rock before the niche was cut: the broad bulging face with its cracks, holes and boulders run on over it. What stood there is not known; its form is ours (D)
export async function bare(frame, bounce, base = -6.5) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-6-uncut', skin: 1 });
  const prof = [[5.7, base - 0.45], [5.0, base * 0.93], [4.2, -4.95], [3.5, -4.0], [3.0, -3.2], [2.62, -2.5], [2.2, -1.7], [1.86, -0.9], [1.62, 0.0], [1.52, 1.0], [1.60, 2.1], [1.78, 3.3], [1.92, 4.5], [1.90, 5.7], [1.74, 6.9], [1.4, 8.2], [0.7, 9.6], [-0.7, 10.8]], along = way(prof);
  await sheet(280, 230, (a, b) => {
    const u = -4.2 + a * 20.0, [d0, v0] = spline(prof, b), side = sm(-4.2, -2.4, u) * sm(15.8, 13.2, u), low = sm(0.4, -1.0, v0), n = mix(calm(u + 40, v0, 1) * 1.15 + (f3(u * 0.22, v0 * 0.28, 5, 3) - 0.5) * 0.8, calm(u + 9, v0 * 1.2, d0) * 1.3 + slab(u, v0), low), [h, seam] = heap(u, v0), k = low * sm(0, 0.06, b);
    const crack = Math.max(cracks(u, v0), 0.8 * Math.pow(sm(0.14, 0, Math.abs(u - 6.2 - (v0 - 3) * -0.45 - 0.12 * Math.sin(v0 * 2.7))), 1.5) * sm(0.2, 0.8, v0) * sm(5, 4.4, v0)), hole = Math.max(holes(u, v0), pits(u, v0, 2) * 5), stain = stains(u, v0, 9), pale = sm(0.45, 0.68, n3(u * 0.42, v0 * 0.4, 23)), warm = sm(0.42, 0.66, n3(u * 0.5, v0 * 0.5, 53)), seep = sm(0.58, 0.72, n3(u * 1.5, v0 * 0.2, 15)) * sm(0.35, 0.55, b);
    let c = tone(tone(tone(GREY, PALE, pale), WARM, warm * 0.5), DARK, stain * 0.55); c = tone(c, [1.14, 1.10, 1.02], seep * 0.4); c = tone(c, [0.30, 0.27, 0.23], Math.min(0.85, Math.max(crack, seam * 0.6 * k, hole * 0.5))); c = tone(c, LAND, 1 - sm(0, 0.12, side));
    return { u: u + n * 0.08, v: v0 + n * 0.10 + h * 0.34 * k, d: mix(-2.6, d0 + n * 0.62 + h * k * 0.95 - crack * 0.36 - seam * 0.22 * k - hole * 0.12, Math.sqrt(side)), c: mottle(c, u, v0, d0), m: [u + 5, along(b)], ao: 1 - Math.min(0.5, crack * 0.5 + seam * 0.3 * k) };
  }, false, 'relief-6-uncut', 0.8);
  G.add(tufts(G, 150, 9)); return G;
}
export async function build(ctx = {}) { return (ctx.era === 'complete' ? bare : rock)({ at: (u, v, d) => [u - 5.5, v + 6.5, d], right: [1, 0], out: [0, 1] }); }
