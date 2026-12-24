// The four-arched building in the W, on the guides' map the "great fire temple". In 1931 two arches still stood, "a dome on an open square, the sides bridged by large elliptical
// arches", rubble within, squared stones on the face (survey of 1931, p. 187 and fig. 12: that view is from inside to the N corner, the NW arch on the left, the NE one on the right).
// today: that corner with its two arches, stumps of the other piers, the rubble at their feet. whole: 270, with squinches, dome and a stepped fire altar, all of which are assumed;
// the survey itself held the building for rather late Sasanian, and nobody has proved that it was a fire temple.
import { Group } from 'three';
import { groundY, fbm } from '../site.js';
import { WestWork } from './masonry.js';
import { FIRE, frame, along } from './plan.js';

export const meta = {
  id: 'bishapur/fire-temple', name: { fa: 'چهارتاقی غرب شهر (شاید آتشکدهٔ بزرگ)', en: 'The four arches in the west (perhaps the great fire temple)' }, kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 9.6, d: 9.6, h: 10.6 }, sources: ['r35-fig12-13', 'r35-fig10-11', 'sat-fire-temple', 'survey of 1931, p. 187', 'places/bishapur/NOTES.md#the-mosque-the-bath-and-the-four-arches'], budget: { tris: 700000 },
};
const { A, half: H, thick: T, span: W, spring, rise, floor: F } = FIRE, I = H - T, WALL = 6.5;
const arch = (s) => F + spring + rise * Math.sqrt(Math.max(0, 1 - (s / W) ** 2));
// how high the masonry stands at (a, b) today; NW wall b < -I, NE wall a > I, then the returns at the E and W corner, the S stump
const NW = [[-4.8, 4.0], [-4.2, 4.9], [-2.6, 5.15], [0, 5.35], [2.6, 5.6], [4.8, 5.9]], NE = [[-4.8, 5.9], [-2.6, 5.75], [0, 6.05], [2.6, 6.5], [4.2, 6.6], [4.8, 5.8]];
function left(a, b) {
  const n = (fbm(a * 1.1 + 5, b * 1.1 + 3, 3) - 0.45) * 0.7; if (a > I - 0.01) return along(NE, b) + n; if (b < -I + 0.01) return along(NW, a) + n;
  if (b > I - 0.01) return (a > 0 ? along([[2.0, -1], [2.5, 2.7], [3.3, 5.1]], a) : along([[-4.8, 0.7], [-3, 1.1], [-2.3, 0.6], [-1.9, -1]], a)) + n; if (a < -I + 0.01) return (b < 0 ? along([[-3.3, 4.2], [-2.5, 2.6], [-2, -1]], b) : along([[1.9, -1], [2.3, 0.6], [3, 1.1]], b)) + n; return -1;
}
export function fireTemple({ core, stone }, whole = false) {
  const S = new WestWork(whole ? 211 : 197), Q = frame(A, 55), G0 = (a, b) => groundY(...Q.at(a, b)) - 0.35;
  for (let k = 0; k < 4; k++) {      // k: 0 NW, 1 NE, 2 SE, 3 SW. s along the wall, clockwise; t out of it
    const B = { ...frame(A, 235 + 90 * k), spring: F + spring, ring: whole ? 0.42 : 0.32 }, ab = (s, t) => Q.to(...B.at(s, t)), top = (t) => (s) => (whole ? F + WALL : F + left(...ab(s, t))), hole = (o) => (u, y, m) => Math.abs(u - o) < W + m * 0.35 && y < (Math.abs(u - o) < W ? arch(u - o) : F + spring) + (m > 0 ? 0.4 : 0), stands = whole || k < 2;
    const side = (o, t, n, lift, st) => S.face(2 * o, (u) => { const [x, z] = B.at(u - o, t); return [x, z, ...B.n(0, n)]; }, (u) => G0(...ab(u - o, t)), (u) => Math.max(G0(...ab(u - o, t)) + 0.04, top(t - n * 0.02)(u - o) + lift), { step: 0.2, dressed: true, seed: k * 7 + n, hole: hole(o), open: { a: o - W, b: o + W, top: (u) => arch(u - o) }, bed: 0.03, ...st });
    side(H, H, 1, 0, { style: whole ? 'neat' : 'bedded' }); side(I, I, -1, 0, { style: whole ? 'mixed' : 'bedded', mud: whole ? -0.1 : 0.02 });
    // the jambs, then the arch: its ring on both faces, its underside
    for (const g of [-1, 1]) { const y = (u) => Math.min(F + spring + 0.1, top(I + u)(g * (W + 0.1))); S.face(T, (u) => { const [x, z] = B.at(g * W, I + u); return [x, z, ...B.n(-g, 0)]; }, (u) => G0(...ab(g * W, I + u)), (u) => Math.max(G0(...ab(g * W, I + u)) + 0.04, y(u)), { style: 'mixed', step: 0.25, seed: 31 + k + g }); }
    if (!stands) continue; S.soffit(B, [-W, W, rise], I, H); S.ring(B, [-W, W, rise], H, 0); S.ring({ spring: B.spring, ring: B.ring, at: (s, t) => B.at(-s, I - t), n: (a, b) => B.n(-a, -b) }, [-W, W, rise], 0.0001, 0);
  }
  if (!whole) {
    const strip = (a0, b0, a1, b1, o = {}) => S.top((s, t) => { const a = a0 + (a1 - a0) * s, b = b0 + (b1 - b0) * t, [x, z] = Q.at(a, b); return [x, Math.max(G0(a, b) - 0.2, F + left(a, b) - 0.06), z]; }, Math.abs(a1 - a0), Math.abs(b1 - b0), { many: 17, big: 0.26, rim: 0.7, step: 0.25, ...o });
    strip(-H, -H, I, -I); strip(I, -H, H, H); strip(W - 0.5, I, I, H, { many: 150, big: 0.2, step: 0.18 }); strip(-H, I, -W + 0.6, H); strip(-H, -I, -I, -W + 0.5, { many: 150, big: 0.2, step: 0.18 }); strip(-H, W - 0.6, -I, I);
    // the fallen dome and arches: angular stones, thick under the lost sides, thin over the rest (fig. 12)
    const r = S.r; for (let i = 0; i < 2100; i++) { const m = r(), a = m < 0.72 ? (r() - 0.6) * 9 : (r() - 0.5) * 17, b = m < 0.72 ? (r() - 0.35) * 9 : (r() - 0.5) * 17, k = Math.max(Math.abs(a), Math.abs(b)); if (Math.min(Math.abs(a), Math.abs(b)) > W && k > I - 0.2 && k < H + 0.2) continue; const [x, z] = Q.at(a, b), s = 0.09 + r() ** 2.2 * 0.42; S.loose(x, groundY(x, z) - s * 0.15, z, s, undefined, 0.9); }
  } else {
    S.plain = 1.0; const at = (r, y, t) => { const [x, z] = Q.at(r * Math.cos(t), r * Math.sin(t)); return [x, y, z]; }, a = I * Math.tan(Math.PI / 8), Y0 = F + 4.85, YS = F + 6.1, YD = F + 6.35, N = 64, R = I - 0.02;
    // four squinches, half cones out of the corners; the octagon over them; then the round
    for (let c = 0; c < 4; c++) { const L = (p, q) => { const t = c * Math.PI / 2, [x, z] = Q.at(p * Math.cos(t) - q * Math.sin(t), p * Math.sin(t) + q * Math.cos(t)); return [x, z]; }, C = [...L(I, I)], on = (t) => { const s = (1 + t) / 2, [x, z] = L(I + (a - I) * s, a + (I - a) * s); return [x, Y0 + (YS - Y0) * Math.sqrt(Math.max(0, 1 - t * t)), z]; }, P0 = [C[0], Y0, C[1]];
      for (let i = 0; i < 16; i++) { const p = on(i / 8 - 1), q = on((i + 1) / 8 - 1); for (let m = 0; m < 3; m++) { const e = (o, f) => o.map((v, j) => P0[j] + (v - P0[j]) * f); S.quad(e(p, m / 3), e(q, m / 3), e(q, (m + 1) / 3), e(p, (m + 1) / 3), 0.5 + 0.13 * m); } S.quad(p, q, [q[0], YD, q[2]], [p[0], YD, p[2]], 0.82); } }
    const oct = (t) => { const c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)); return 1 / Math.max(c / I, s / I, (c + s) / (I + a)); }, sq = (t) => H / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))), M = 14, inR = (i) => [(R - 0.08) * Math.cos(i / M * Math.PI / 2), YD + 0.35 + 3.5 * Math.sin(i / M * Math.PI / 2)], outR = (i) => [(R + 0.72) * Math.cos(i / M * Math.PI / 2), YD + 0.45 + 3.95 * Math.sin(i / M * Math.PI / 2)];
    for (let j = 0; j < N; j++) { const t = j / N * 2 * Math.PI, u = (j + 1) / N * 2 * Math.PI, ring = (f, g, tone) => S.quad(at(f(t)[0], f(t)[1], t), at(f(u)[0], f(u)[1], u), at(g(u)[0], g(u)[1], u), at(g(t)[0], g(t)[1], t), tone); ring((v) => [oct(v) * 1.004, YD - 0.02], () => inR(0), 0.8);
      for (let i = 0; i < M; i++) { ring(() => inR(i), () => inR(i + 1), 0.78 - i * 0.012); ring(() => outR(i), () => outR(i + 1), 1.02); } ring((v) => [sq(v), F + WALL], () => [R + 0.72, F + WALL + 0.12], 0.98); ring(() => [R + 0.72, F + WALL + 0.1], () => outR(0), 0.94); }
    // the paved floor and, in the middle, the altar as the coins of the first kings have it: steps, a square shaft, steps spreading to the bowl (D)
    S.plain = 0; S.paving((s, t) => { const [x, z] = Q.at(s, t); return [x, F + 0.02 - Math.max(0, Math.max(Math.abs(s), Math.abs(t)) - H - 0.3) * 0.3, z]; }, -H - 0.7, H + 0.7, -H - 0.7, H + 0.7);
    // ash and charred wood in the bowl
    { const c = [[-0.44, -0.44], [0.44, -0.44], [0.44, 0.44], [-0.44, 0.44]].map(([a, b]) => { const [x, z] = Q.at(a, b); return [x, F + 1.452, z]; }); S.quad(...c, 0.28); for (let i = 0; i < 26; i++) { const d = S.r() * 0.33, t = S.r() * 6.283, [x, z] = Q.at(Math.cos(t) * d, Math.sin(t) * d); S.loose(x, F + 1.47 + (0.33 - d) * 0.35, z, 0.05 + S.r() * 0.06, S.r() < 0.4 ? [0.5, 0.48, 0.45] : [0.07, 0.06, 0.055], 0.7); } }
    for (const [w, y0, y1] of [[0.75, 0, 0.18], [0.6, 0.18, 0.36], [0.45, 0.36, 0.52], [0.29, 0.52, 1.02], [0.37, 1.02, 1.14], [0.47, 1.14, 1.26], [0.57, 1.26, 1.42]]) { const c = [[-w, -w], [w, -w], [w, w], [-w, w]].map((p) => Q.at(...p)), v = (i, y) => [c[i % 4][0], F + 0.02 + y, c[i % 4][1]]; for (let i = 0; i < 4; i++) S.quad(v(i, y0), v(i + 1, y0), v(i + 1, y1), v(i, y1), 0.95); S.quad(v(0, y1), v(1, y1), v(2, y1), v(3, y1), 1.04); S.quad(v(0, y0), v(1, y0), v(2, y0), v(3, y0), 0.6); }
  }
  return S.finish(whole ? 'fire-temple-270' : 'fire-temple', core, stone);
}
export function build(ctx = {}) { const G = fireTemple({ core: ctx.mat, stone: ctx.mat }, ctx.whole), R = new Group(); G.position.set(-A[0], -F, -A[1]); G.userData.near({ position: { x: A[0], y: F, z: A[1] + 9 } }); R.add(G); return R; }
