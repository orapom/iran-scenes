// The rock round relief V as the photos show it (rel5-context-front, rel5-context-right, rel5-oblique-left, rel5-side-king): over it a level soffit more than a
// metre deep under a massive brow, cut up in an arch round the king's globe; at the left a heavy pier, the bed of the old channel running on under it; at the
// right the cliff almost flush, leaning out as it goes down; below the ledge a rough dark face, pale and sloping under the dead man.
// u, v, d: metres from the drawn sheet's lower left corner and out of the wall (sheet: 10.2 x 6.4; ledge at v 0.9).
import { Color, InstancedMesh, Object3D, Vector3 } from 'three';
import { sheets, spline, way } from './rock-sheet.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { n3, f3, chunk } from './rock-form.js';
import { sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/relief-5-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ پنجم', en: 'Brow, pier and foot of relief V' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 17, d: 2.6, h: 9 },
  sources: ['rel5-context-front', 'rel5-context-right', 'rel5-oblique-left', 'rel5-side-king', 'rel5-side-from-right', 'f152', 'f153'], budget: { tris: 78000 },
};
export const rough = (u, v, d) => chunk(u, v * 0.9, d, 2.3) * 0.46 + (f3(u * 0.3, v * 0.4, d + 3, 2) - 0.5) * 0.5 + chunk(u + 9, v, d, 0.9) * 0.18 + chunk(u + 2, v + 1, d, 0.36) * 0.06 - Math.pow(1 - Math.abs(n3(u * 0.5 + v * 0.3, v * 0.8, d + 60) * 2 - 1), 30) * 0.20;   // broad broken planes, cracks between them, metres
export const pits = (u, v, d) => sm(0.62, 0.84, n3(u * 1.3, v * 2.9, d * 1.9 + 7) * 0.8 + n3(u * 4, v * 6, d * 4) * 0.2) * 0.13;
export const tone = (a, b, k) => a.map((q, i) => mix(q, b[i], k)), PALE = [1.38, 1.28, 1.08], GREY = [0.98, 0.90, 0.74], DARK = [0.40, 0.37, 0.32], WARM = [1.20, 0.97, 0.64], LAND = [1.10, 0.90, 0.58];
export const stains = (x, y, z) => sm(0.42, 0.60, n3(x * 0.55, y * 0.5, z) * 0.55 + n3(x * 1.7, y * 0.7, z + 4) * 0.25 + n3(x * 4.1, y * 3.1, z + 8) * 0.20);
// lichen and bare patches a hand broad, on every sheet
export const mottle = (c, x, y, z) => { const a = n3(x * 5.3, y * 5.3, z + 3) * 0.6 + n3(x * 11, y * 11, z) * 0.4, b = n3(x * 7.7, y * 7.7, z + 40) * 0.6 + n3(x * 15, y * 15, z + 9) * 0.4; return tone(tone(c, c.map((q) => q * 0.74), sm(0.56, 0.80, a)), c.map((q, i) => q * 0.85 + [0.22, 0.21, 0.19][i]), sm(0.58, 0.80, b)); };
// the great crack right of the panel, from the brow down to the slope (c63: 11.6 m from the sheet's left edge at v 8.2, 13.7 m at v 5)
const great = (u, v) => Math.pow(sm(0.30, 0.0, Math.abs(u - 13.6 + (v - 5) * 0.62 + 0.16 * Math.sin(v * 1.7) + 0.08 * Math.sin(v * 5.1))), 1.4);
export async function rock(frame, bounce, base = -2.3) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-5-rock', skin: 1 });
  // the brow
  const over = [[-0.05, 0], [0.35, 0.0], [0.80, 0.0], [1.14, 0.02], [1.30, 0.20], [1.36, 0.62], [1.44, 1.15], [1.56, 1.8], [1.60, 2.5], [1.2, 3.1], [-0.6, 3.5]], alongOver = way(over);
  await sheet(290, 84, (a, b) => {
    const u = -2.6 + a * 17, arch = Math.sqrt(Math.max(0, 1 - ((u - 6.56) / 0.47) ** 2)) * 0.46 + 0.10 * sm(0.95, 0.4, Math.abs(u - 6.56)), [d0, v0] = spline(over, b), in0 = sm(0.42, 0.30, b), out = sm(0.24, 0.42, b), V = 5.50 - 0.05 * sm(7, 9.6, u) + 0.08 * sm(2.6, 0.4, u);
    const end = sm(-2.6, -1.0, u) * sm(14.4, 13.0, u), edge = Math.min(end, sm(1, 0.8, b));
    const rift = great(u, V + v0) * out;
    const lip = (f3(u * 0.8, 2, 8, 4) - 0.5) * 0.42, n = rough(u, v0 + 6, d0), deep = mix(1, 0.72 + 0.28 * out, sm(8.4, 10.6, u)) * mix(1, 1.12, sm(2, 0, u)), hole = pits(u, v0 + 3, d0) * out, k = mix(0.05, 1, out);
    const stain = stains(u, v0 + d0, 9), run = sm(0.56, 0.72, n3(u * 2.1, 3, 19)) * in0, seep = sm(0.55, 0.7, n3(u * 1.3, v0 * 0.3, 41)) * out;
    let c = tone(tone(GREY, DARK, stain * 0.75), PALE, seep * 0.6); c = tone(c, [0.60, 0.44, 0.30], in0 * 0.85); c = tone(c, [0.30, 0.23, 0.17], run * 0.7); c = tone(c, LAND, (1 - edge) * 0.75); c = tone(c, [0.16, 0.15, 0.14], rift * 0.9);
    return { u, v: V + v0 + (arch * in0 + 0.30 * arch * sm(0.5, 0.36, b)) + lip * sm(0.2, 0.38, b) * sm(0.8, 0.5, b) + n * 0.18 * k, d: mix(Math.min(d0, 0.4), d0 * deep, sm(0, 0.35, end)) + lip * 0.35 * out + n * k * 0.62 - hole - rift * 0.8, c: mottle(c, u, v0, d0), m: [u + 4, alongOver(b) + 0.4], ao: (1 - 0.42 * in0) * (1 - hole * 3) };
  }, false, 'relief-5-brow', 0.8);
  // the pier at the left, from the channel's bed up: its inner side in shadow, its face bellied out
  const round = [[-0.06, 0.44], [0.26, 0.42], [0.60, 0.34], [0.92, 0.20], [1.14, -0.06], [1.26, -0.6], [1.30, -1.4], [1.15, -2.4], [0.5, -3.7]], alongRound = way(round);
  await sheet(104, 92, (a, b) => {
    const v = 1.66 + b * 4.5, [d0, u0] = spline(round, a), cut = sm(0.36, 0.26, a), n = rough(v + 4, u0, d0) * sm(0.05, 0.36, a) * 0.62, belly = 1 + 0.20 * Math.sin(Math.PI * Math.min(1, b * 1.05)) - 0.10 * b, hole = pits(u0 + 3, v, d0) * sm(0.3, 0.5, a), under = sm(0.10, 0.0, b);
    const stain = stains(u0, v, 31), warm = sm(0.5, 0.7, n3(v * 0.6, u0 * 0.5, 12)); let c = tone(tone(GREY, WARM, warm * 0.5), DARK, stain * 0.7); c = tone(c, [0.42, 0.42, 0.44], cut * 0.8);
    return { u: u0 - 0.05 * sm(3, 0.5, v) + n * 0.16 * (1 - cut), v: v + n * 0.12 + 0.10 * under * n3(u0 * 2, 1, 1), d: d0 * belly * (1 - 0.35 * under * (1 - cut)) + n * (1 - cut) - hole, c: mottle(c, u0 + d0, v, 8), m: [7 - alongRound(a), v], ao: mix(0.66, 1, sm(0, 0.3, a)) * (1 - 0.5 * under) * (1 - hole * 3) };
  }, true, 'relief-5-pier', 0.8);
  // the bed of the channel under the pier: a level cut going on to the left
  const bed = [[0.62, 0.96], [0.42, 0.98], [0.16, 1.02], [0.08, 1.18], [0.12, 1.46], [0.36, 1.68], [0.74, 1.76], [1.1, 1.74]], alongBed = way(bed);
  await sheet(60, 34, (a, b) => { const u = -4.2 + a * 4.68, [d0, v0] = spline(bed, b), n = (f3(u * 1.1, v0 * 2, 5, 4) - 0.5) * 0.22; return { u, v: v0 + n * 0.3, d: d0 + n + 0.15 * sm(0.2, -0.6, u) * sm(0.2, 0.6, b), c: tone([0.96, 0.82, 0.64], DARK, sm(0.45, 0.8, b) * 0.6), m: [u + 5, alongBed(b)], ao: mix(0.95, 0.5, sm(0.2, 0.7, b)) }; }, false, 'relief-5-bed', 0.5);
  // the right side: a shallow cut face, then the cliff itself, standing farther out towards the foot
  const edge = [[-0.06, 9.62], [0.18, 9.64], [0.40, 9.70], [0.62, 9.95], [0.95, 10.6], [1.14, 11.6], [1.22, 12.8], [1.05, 13.9], [-0.3, 15.2]], alongEdge = way(edge);
  await sheet(110, 104, (a, b) => {
    const v = -0.35 + b * 6.6, [d0, u0] = spline(edge, a), low = sm(3.4, 0.3, v), n = rough(u0, v, 7) * sm(0.05, 0.4, a) * 0.52, cleft = great(u0, v), hole = pits(u0, v, 2) * sm(0.3, 0.6, a) * 0.7;
    const stain = stains(u0, v, 13), pale = sm(0.40, 0.65, n3(u0 * 0.5, v * 0.5, 17)); let c = tone(tone(GREY, PALE, pale), DARK, stain * 0.6 * (1 - low * 0.5)); c = tone(c, [0.28, 0.26, 0.24], cleft * 0.85);
    return { u: u0 + 0.10 * low * sm(0.4, 0, a) + n * 0.12, v: v + n * 0.1, d: d0 * mix(1.25, 1, sm(5, 3, v)) + low * 0.34 * sm(0.02, 0.5, a) + n - cleft * 0.55 - hole, c: mottle(c, u0, v, 3), m: [alongEdge(a), v + 1], ao: mix(0.72, 1, sm(0, 0.3, a)) * (1 - 0.6 * cleft) * (1 - hole * 3) };
  }, false, 'relief-5-edge', 0.7);
  // under the drawn sheet, down to the ground: dark and broken at the left, a pale worn slope at the right; at both ends it stands up to the ledge
  const foot = [[0.30, 0.10], [0.47, 0.04], [0.54, -0.16], [0.60, -0.6], [0.72, -1.15], [0.98, base * 0.76], [1.5, base * 0.94], [2.5, base - 0.25]], alongFoot = way(foot);
  await sheet(220, 74, (a, b) => {
    const u = -4.2 + a * 17.6, [d0, v0] = spline(foot, b), left = sm(5.02, 4.84, u + 0.08 * (n3(v0 * 3, 2, 9) - 0.5)), right = sm(9.15, 9.75, u), pale = sm(4.4, 6.4, u + 0.6 * (n3(v0 * 1.4, 2, 3) - 0.5)), top = sm(0.42, 0.0, b), k = sm(0.02, 0.18, b), n = rough(u, v0, d0) * k;
    const stain = stains(u, v0 * 1.4, 5), warm = sm(0.5, 0.72, n3(u * 0.4, v0 * 0.7, 51)), slope = pale * sm(-0.3, base * 0.7, v0) * 0.55; let c = tone(tone([0.84, 0.77, 0.68], WARM, warm * 0.4), DARK, stain * 0.85); c = tone(c, LAND, 1 - sm(-4.2, -1.8, u) * sm(13.4, 11.4, u)); c = tone(c, tone([1.62, 1.50, 1.28], [1.05, 0.94, 0.78], stain * 0.6), pale);
    return { u, v: v0 + top * (0.22 + left * 0.56 + right * 0.8) + n * 0.25, d: Math.max(d0 + slope + right * 0.12 * top + n * mix(0.36, 0.46, pale) * mix(1, 0.4, top) + 0.10 * sm(0.0, 0.12, b), top > 0.02 ? 0.45 : 0), c: mottle(c, u, v0, d0), m: [u + 5, 3.2 - alongFoot(b)], ao: mix(0.86, 1, sm(0, 0.2, b)) };
  }, true, 'relief-5-foot', 0.7);
  G.add(tufts(G, 90, 5)); return G;
}
// the same rock before Bahram's men cut into it: the massive steep face that stands beside the panel run on over it, the long crack and the holes kept. What stood
// there is not known; its form is ours (D)
export async function bare(frame, bounce, base = -2.3) {
  const { G, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-5-uncut', skin: 1 });
  const prof = [[2.7, base - 0.25], [1.9, base * 0.85], [1.42, -0.9], [1.24, 0.2], [1.16, 1.5], [1.36, 2.8], [1.66, 4.2], [1.92, 5.6], [2.02, 7.0], [1.85, 8.1], [1.1, 8.9], [-0.9, 9.3]], along = way(prof);
  await sheet(250, 176, (a, b) => {
    const u = -4.4 + a * 18.6, [d0, v0] = spline(prof, b), side = sm(-4.4, -3.4, u) * sm(14.2, 13.2, u), n = rough(u + 40, v0, 1) + (f3(u * 0.22, v0 * 0.28, 5, 3) - 0.5) * 1.0, line = (c, w, bend) => Math.pow(sm(w, 0, Math.abs(u - c - (v0 - 3) * bend - 0.35 * Math.sin(v0 * 0.8 + c))), 1.6);
    const crack = great(u, v0) + line(3.1, 0.12, 0.22) * 0.5 * sm(0.3, 0.6, n3(v0, 1, 1)) + line(7.8, 0.10, -0.16) * 0.45 * sm(0.3, 0.6, n3(v0, 5, 1)), hole = pits(u, v0, 2) * 0.8, stain = stains(u, v0, 9), pale = sm(0.45, 0.68, n3(u * 0.42, v0 * 0.4, 23)), warm = sm(0.5, 0.7, n3(u * 0.5, v0 * 0.5, 53)) * sm(3, 0.5, v0), seep = sm(0.60, 0.74, n3(u * 1.9, v0 * 0.22, 15)) * sm(0.35, 0.55, b);
    let c = tone(tone(tone(GREY, PALE, pale), WARM, warm * 0.45), DARK, stain * 0.65); c = tone(tone(c, [1.12, 1.10, 1.05], seep * 0.35), [0.26, 0.24, 0.22], Math.min(0.85, crack));
    return { u, v: v0 + n * 0.12, d: Math.max(mix(-0.4, d0 + n * 0.52 - crack * 0.6 - hole, side), (0.75 + 0.75 * sm(2, 7, v0)) * sm(0.35, 0.8, side) * sm(8.8, 8.3, v0)), c: mottle(c, u, v0, d0), m: [u + 5, along(b)], ao: 1 - Math.min(0.6, crack * 0.6 + hole * 2.4) };
  }, false, 'relief-5-uncut', 0.8);
  G.add(tufts(G, 110, 9)); return G;
}
// caper and dry grass rooted where the rock makes a little shelf (rel5-side-king, c63); which plants they are is read off the photos only
export function tufts(G, n, seed) {
  const r = mulberry(seed), geo = tuftGeometry(mulberry(3), 16, 0.10, 0.24, 0.011, 0.42), M = new InstancedMesh(geo, swayMat(0.6), n), o = new Object3D(), c = new Color(), P = new Vector3(), N = new Vector3(), up = new Vector3(0, 1, 0), S = G.children.filter((m) => /brow|edge|uncut/.test(m.name)); let k = 0;
  for (let i = 0; i < n * 60 && k < n; i++) {
    const m = S[(r() * S.length) | 0].geometry, j = (r() * m.attributes.position.count) | 0; N.fromBufferAttribute(m.attributes.normal, j); if (N.y < 0.35 || r() > N.y * 1.4) continue; P.fromBufferAttribute(m.attributes.position, j);
    const s = 0.5 + r() * r() * 1.6, dry = r() < 0.45; o.position.copy(P).addScaledVector(N, -0.02); o.quaternion.setFromUnitVectors(up, N.lerp(up, 0.5).normalize()); o.rotateY(r() * 6.28); o.scale.set(s, s * (dry ? 1.3 : 0.75), s); o.updateMatrix(); M.setMatrixAt(k, o.matrix); M.setColorAt(k, dry ? c.setRGB(0.50 + r() * 0.1, 0.40, 0.20) : c.setRGB(0.13 + r() * 0.06, 0.20 + r() * 0.06, 0.07)); k++;
  }
  M.count = k; M.castShadow = false; M.receiveShadow = true; M.name = 'relief-5-tufts'; M.frustumCulled = false; return M;
}
export async function build(ctx = {}) { return (ctx.era === 'complete' ? bare : rock)({ at: (u, v, d) => [u - 5.1, v + 2.3, d], right: [1, 0], out: [0, 1] }); }
