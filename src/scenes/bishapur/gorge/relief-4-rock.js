// The rock round relief IV as the photos show it (rel4-f2, rel4-f5, rel4-wide): a rough brow over the right two thirds, a dark cleft and boulders behind the
// slab's slanting edge over the king's back; at the left a pier standing out more than a metre, its side cut down with picks, above the channel a rounded nose of
// rock; below a ledge one can stand on and the pale slab that leans out from it down to the path.
import { sheets, spline, way } from './rock-sheet.js';
import { n3, f3, chunk } from './rock-form.js';
import { sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/relief-4-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ چهارم', en: 'Brow, pier and slab of relief IV' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 13, d: 2.4, h: 7 },
  sources: ['rel4-f2', 'rel4-f5', 'rel4-wide', 'rel4-pan7'], budget: { tris: 62000 },
};
// the slab's upper edge: v over the sheet's lower edge, for u from its left (metres; the drawing's y down from 4.8)
const EDGE = [[-3.4, 3.2], [-1.6, 3.55], [0, 3.76], [0.4, 3.8], [1.18, 3.93], [1.55, 4.16], [1.9, 4.38], [2.1, 4.55], [2.42, 4.7], [2.7, 4.75], [12, 4.75]];
export const edgeAt = (u) => { let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] < u) i++; const [a, b] = [EDGE[i], EDGE[i + 1]]; return mix(a[1], b[1], Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0])))); };
const n1 = (u, v, d) => chunk(u, v * 1.3, d, 1.5) * 0.13 + (f3(u * 0.6, v * 0.8, d + 3, 3) - 0.5) * 0.46 + chunk(u + 9, v, d, 0.5) * 0.045 + chunk(u + 2, v + 1, d, 0.26) * 0.012;   // the shape of broken beds, metres
export async function rock(frame, bounce, base = -1.43) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-4-rock' });
  // over the envoys: the underside of the brow, its broken lip, the rock going back over it
  const over = [[-0.02, -0.03], [0.26, -0.04], [0.50, 0.02], [0.66, 0.10], [0.78, 0.34], [0.88, 0.75], [0.97, 1.3], [0.92, 2.0], [-0.2, 2.8]], alongOver = way(over);
  await sheet(150, 56, (a, b) => {
    const u = 2.15 + a * 8.7, V = 4.8 - (u < 2.9 ? mix(0.16, 0.68, sm(2.35, 2.9, u)) : u < 5 ? mix(0.68, 0.76, (u - 2.9) / 2.1) : 0.76), end = sm(2.2, 2.8, u) * sm(10.8, 9.6, u), [d0, v0] = spline(over, b), k = sm(0.05, 0.3, b), swell = 0.75 + 0.6 * n3(u * 0.55, 2, 3);
    const d = Math.max(mix(Math.min(d0, mix(0.22, 0.85, sm(0.2, 0.45, b))), d0 * swell, end) + n1(u, v0, d0) * k * 0.9, v0 > 0.5 ? 0.78 * sm(0.5, 0.75, v0) * sm(2.7, 2.0, v0) : 0), v = V + v0 + 0.10 * Math.sin(u * 1.1 + 0.6) * sm(0.1, 0.3, b) + (f3(u * 1.6, d0 * 2, 8, 4) - 0.5) * 0.22 * k;
    const under = sm(0.42, 0.2, b), stain = sm(0.44, 0.62, n3(u * 0.9, d0 + v0, 9) * 0.7 + n3(u * 3.4, d0 * 2, 4) * 0.3), run = sm(0.55, 0.68, n3(u * 1.8, 3, 19)) * under;
    return { u, v, d, c: [mix(mix(1.0, 0.60, stain), 0.62, under), mix(mix(0.96, 0.57, stain), 0.50, under), mix(mix(0.90, 0.54, stain), 0.40, under)].map((q, i) => mix(q, [0.5, 0.3, 0.2][i], run * 0.6)), m: [u + 2, alongOver(b) + 0.3], ao: 1 - 0.45 * under };
  }, false, 'relief-4-brow', 0.7);
  // over the king's back: behind the slab's edge a dark cleft, then boulders
  const back = [[0.02, 0.0], [-0.22, 0.02], [-0.5, 0.12], [-0.42, 0.42], [0.42, 0.62], [0.86, 1.0], [1.04, 1.6], [0.95, 2.3], [-0.2, 3.0]], alongBack = way(back);
  await sheet(112, 56, (a, b) => {
    const u = -3.4 + a * 6.3, [d0, v0] = spline(back, b), k = sm(0.1, 0.4, b), boul = Math.pow(Math.abs(Math.sin(u * 1.5 + 0.8)), 0.6), deep = sm(0.5, 0.25, b), stain = sm(0.44, 0.60, n3(u * 1.1, v0, 29) * 0.7 + n3(u * 3.1, v0 * 2, 14) * 0.3), end = sm(3.0, 2.8, u), shut = Math.max(sm(0.5, 0.0, u), sm(1.8, 2.15, u));
    return { u, v: edgeAt(u) - 0.35 * shut + v0 * mix(0.8, 1.1, boul) + (f3(u * 1.3, d0, 18, 4) - 0.5) * 0.3 * k, d: Math.max(mix(mix(-0.75, 0.85, sm(0, 0.3, b)), mix(d0, mix(-0.75, Math.max(d0, 0.55), sm(0, 0.14, b)), shut), end) + (boul * 0.36 - 0.06) * k + n1(u + 20, v0, d0) * k, 0.78 * sm(0.6, 0.95, v0) * sm(2.9, 2.2, v0)), c: [1.02, 0.98, 0.93].map((q) => q * mix(1, 0.5, stain)), m: [u + 3.7, alongBack(b) + 1.1], ao: 1 - 0.72 * deep };
  }, false, 'relief-4-boulders', 0.6);
  // the pier: b up from below the ledge to its flat top at the channel's bed, a from the cut side in the panel round its front and back into the cliff
  const round = [[-0.08, 0.92], [0.35, 0.80], [0.75, 0.66], [1.08, 0.50], [1.22, 0.10], [1.20, -0.45], [1.12, -1.1], [0.95, -1.9], [0.3, -2.9]], alongRound = way(round);
  await sheet(84, 76, (a, b) => {
    const v = -0.45 + b * 2.72, h = Math.max(0, v - 1.72) / 0.55, [d0, u0] = spline(round, a), cut = sm(0.40, 0.30, a), top = sm(0, 1, h), foot = sm(0.35, -0.3, v), d1 = mix(d0, d0 * 0.86 - 0.05, top * 0.6) + 0.10 * foot;
    const pick = (chunk(v * 1.6, d0 * 1.4, 4, 0.22) * 0.05 + (n3(v * 7, d0 * 9, 5) - 0.5) * 0.06) * cut, n = n1(v + 4, u0, d0) * (1 - cut * 0.8) * sm(0, 0.12, a);
    const vv = 1.72 + Math.min(1, h) * 0.30 + (n3(u0 * 1.4, d0 * 1.4, 2) - 0.5) * 0.14 * top, inn = Math.max(0, h - 0.35) * 0.55;   // over the top the sheet runs in to the bed of the channel
    const stain = sm(0.46, 0.60, n3(v * 1.1, u0 + d0, 31) * 0.7 + n3(v * 3.7, d0 * 3, 8) * 0.3), orange = cut * sm(0.3, 0.6, n3(v * 0.9, d0 * 2.5, 12));
    return { u: u0 + (v < 1.72 ? mix(0.04, -0.12, v / 1.72) : -0.12) * (a < 0.5 ? 1 : 0) + pick - inn * sm(0.6, 0, a) * 0.3 + n * 0.3, v: v < 1.72 ? v + n * 0.1 : vv, d: Math.max(0.02, d1 * (1 - inn * sm(0.12, 0.4, a) * 1.0)) + n * (1 - cut),
      c: [mix(mix(1.0, 0.52, stain), 1.12, orange), mix(mix(0.95, 0.48, stain), 0.80, orange), mix(mix(0.88, 0.44, stain), 0.56, orange)], m: [6 - alongRound(a), v + 1.3], ao: mix(0.62, 1, sm(0, 0.22, a)) * mix(0.8, 1, sm(-0.4, 0.2, v)) };
  }, true, 'relief-4-pier', 0.6);
  // the nose above the channel
  const nose = [[-0.08, 0.50], [0.28, 0.44], [0.56, 0.32], [0.80, 0.12], [0.92, -0.3], [0.94, -0.9], [0.86, -1.7], [0.3, -3.0]], alongNose = way(nose);
  await sheet(70, 54, (a, b) => {
    const q = b, v = 1.98 + q * 1.92, r = Math.sin(Math.PI * Math.min(1, 0.10 + q * 0.95)) ** 0.55, [d0, u0] = spline(nose, a), k = sm(0.05, 0.3, a), n = n1(v + 11, u0, d0) * k * 0.7, low = sm(0.25, 0.0, q), stain = sm(0.48, 0.62, n3(v * 1.2, u0 + d0, 41)), white = sm(0.55, 0.7, n3(v, u0 * 1.3, 17));
    return { u: u0 - 0.12 * sm(0.35, 1, q) + n * 0.25, v: v + n * 0.2, d: d0 * r * mix(1, 0.75, q) + n, c: [1.05, 0.99, 0.92].map((x, i) => mix(x * mix(1, 0.55, stain), [1.3, 1.26, 1.18][i], white * 0.5) * mix(1, 0.6, low)), m: [4 - alongNose(a), v + 2], ao: (1 - 0.5 * low) * mix(0.6, 1, sm(0, 0.25, a)) };
  }, true, 'relief-4-nose', 0.6);
  // the right edge: the cliff goes on almost flush with the figures
  const edge = [[-0.05, -0.01], [0.10, 0.02], [0.24, 0.10], [0.42, 0.5], [0.56, 1.1], [0.54, 1.8], [0.1, 2.8]], alongEdge = way(edge);
  await sheet(44, 72, (a, b) => {
    const v = -0.1 + b * 4.5, [d0, u0] = spline(edge, a), k = sm(0.05, 0.35, a), chan = sm(0.32, 0.12, Math.abs(v - 2.28)), n = n1(v * 1.1, u0, 7) * k * 0.6, pale = sm(0.40, 0.60, n3(v * 0.9, u0 * 0.9, 13)), pit = sm(0.62, 0.74, n3(v * 4, u0 * 4, 3)) * 0.05 * k;
    return { u: 7.95 + 0.09 * sm(2.0, 2.6, v) + 0.05 * (n3(v * 2.3, 4, 8) - 0.5) + u0, v, d: d0 + n - pit - chan * (0.30 + 0.1 * n3(u0 * 2, 1, 1)) * k, c: [1.08, 1.0, 0.9].map((x) => x * mix(0.62, 1.08, pale) * mix(1, 0.5, chan)), m: [alongEdge(a) + 1, v + 2.1], ao: 1 - 0.45 * chan };
  }, false, 'relief-4-edge', 0.6);
  // the ledge and the slab under it
  const foot = [[0.10, 0.02], [0.30, 0.0], [0.52, -0.03], [0.68, -0.14], [0.90, base * 0.42], [1.16, base * 0.72], [1.50, base * 0.98], [2.1, base - 0.18]], alongFoot = way(foot);
  await sheet(170, 60, (a, b) => {
    const u = -1.9 + a * 12.6, ends = sm(-1.9, -0.6, u) * sm(10.7, 9.4, u), wide = mix(1.25, 0.95, sm(1, 8, u)) + (f3(u * 0.4, 1, 27, 3) - 0.5) * 0.3, [d0, v0] = spline(foot, b), k = sm(0.04, 0.3, b), n = (f3(u * 0.6, d0 * 0.9 + v0, 34, 4) - 0.5) * 0.30 + chunk(u * 0.6, (d0 + v0) * 1.2, 2, 1.6) * 0.06 + chunk(u, d0 - v0, 6, 0.5) * 0.02;
    const dark = sm(0.50, 0.64, n3(u * 0.8, v0 * 2 + d0, 5) * 0.75 + n3(u * 3.5, v0 * 5, 2) * 0.25) * sm(0.25, 0.4, b), warm = sm(0.5, 0.7, n3(u * 0.35, v0 * 0.7, 51));
    return { u, v: 0.02 + v0 + n * 0.5 * k, d: mix(d0 * 0.75, d0 * wide, ends) + n * 0.6 * sm(0.3, 0.6, b), c: [mix(1.18, 0.66, dark), mix(1.12, 0.64, dark) * mix(1, 0.94, warm), mix(1.02, 0.60, dark) * mix(1, 0.80, warm)], m: [u + 2.2, 2.6 - alongFoot(b)], ao: mix(0.8, 1, sm(0, 0.2, b)) };
  }, true, 'relief-4-slab', 0.5);
  return G;
}
// the same rock before Bahram's men cut into it: the pier's front, the nose over it and the slab run on as one face. What stood there is not known; its
// form is ours, after what was left standing on both sides (D)
export async function bare(frame, bounce, base = -1.43) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-4-uncut' });
  const prof = [[2.0, base - 0.2], [1.55, base * 0.8], [1.22, -0.35], [1.02, 0.5], [0.96, 1.5], [0.86, 2.1], [1.0, 2.9], [1.02, 3.7], [1.05, 4.6], [1.0, 5.4], [0.6, 6.3], [-0.7, 7.2]], along = way(prof);
  await sheet(230, 150, (a, b) => {
    const u = -3.6 + a * 16, [d0, v0] = spline(prof, b), side = sm(-3.6, -1.4, u) * sm(12.4, 10.2, u), bed = v0 - 0.10 * u, step = (x) => x - Math.floor(x), ledge = Math.pow(step(bed / 1.35 + 0.35 * f3(u * 0.3, v0 * 0.3, 2, 2)), 7) * 0.42;
    const crack = Math.pow(1 - Math.abs(n3(u * 0.7 + v0 * 0.5, v0 * 0.35, 77) * 2 - 1), 22) * 0.45 + Math.pow(1 - Math.abs(n3(u * 0.4 - v0 * 0.2, v0 * 1.1, 57) * 2 - 1), 26) * 0.30, big = (f3(u * 0.35, v0 * 0.45, 5, 3) - 0.5) * 1.1, d = Math.max(mix(-0.35, d0 + big, side) - ledge - crack + n1(u + 40, v0, 1) * 0.55, (0.62 + 0.25 * sm(3.2, 4.6, v0)) * sm(0.6, 1, side) * sm(6.4, 5.6, v0));
    const stain = sm(0.45, 0.62, n3(u * 0.6, v0 * 0.8, 9) * 0.65 + n3(u * 2.9, v0 * 2.2, 4) * 0.35), warm = sm(0.5, 0.72, n3(u * 0.4, v0 * 0.35, 23)), run = sm(0.60, 0.74, n3(u * 2.2, v0 * 0.25, 15)) * sm(0.3, 0.5, b);
    return { u, v: v0 + (f3(u * 0.8, v0 * 0.8, 4, 3) - 0.5) * 0.3, d, c: [1.14, 1.08, 1.0].map((q, i) => mix(mix(q * mix(1, [1.0, 0.92, 0.76][i], warm), q * 0.56, stain), [1.2, 1.17, 1.1][i], run * 0.4)), m: [u + 4, along(b)], ao: 1 - Math.min(0.55, crack * 2.2 + ledge * 0.6) };
  }, false, 'relief-4-uncut', 0.6);
  return G;
}
export async function build() { return rock({ at: (u, v, d) => [u - 4.225, v + 1.43, d], right: [1, 0], out: [0, 1] }); }
