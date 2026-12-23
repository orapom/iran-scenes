// The ring beds round old trees (spring-00): an inner kerb about 0.4 m high, once painted yellow, and a lower outer one, grey-blue, not quite round,
// both cast in lengths with open joints, chipped and stained; earth heaped inside, weeds along the kerbs; green and yellow steel seats turned to
// them, and a rug with a family's bags, flask and box. Which trees have such beds is not known (D); that they stand in the garden is seen.
import { DoubleSide, Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { joint, kerbPaint, stone } from './kerbstone.js';
import { tuft, weedStuff } from './weeds.js';
import { slatted } from './furniture.js';
import { LAWN_NOW as LAWN, PLANTERS } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/planter', name: { fa: 'باغچهٔ گرد دور درخت', en: 'Ring bed round an old tree' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7.4, d: 7.4, h: 0.9 }, sources: ['places/bagh-e-nazar/NOTES.md#tree-beds'], budget: { tris: 200000 },
};
function ring(M, W, r, x, z, R, w, y0, y1, cols, wob, seed, foot) {
  const rad = (a) => R * (1 + wob * Math.sin(a * 2 + seed) + wob * 0.6 * Math.sin(a * 3 + seed * 2)) - w / 2, n = Math.round(6.283 * R / 1.55), at = (a, o = 0) => [x + Math.sin(a) * (rad(a) + o), z + Math.cos(a) * (rad(a) + o)]; let a0 = r();
  for (let i = 0; i < n; i++) { const a1 = a0 + 6.2832 / n, b = a0, h = (r() - 0.5) * 0.035; stone(M, (t) => at(b + (a1 - b) * t), (a1 - b) * R, { w, y0, y1: y1 + h, col: cols[Math.floor(r() * cols.length)], r, gap: 0.006 + 0.014 * r(), k: 0.028, lump: 0.007, step: 0.085, chips: 1.2 }); const p = at(b), q = at(b + 0.02); joint(M, p, [q[0] - p[0], q[1] - p[1]], w, y0, y1 - 0.04);
    if (r() < 0.6) { const o = at(b, (r() < 0.6 ? 1 : -1) * (w / 2 + 0.03)); tuft(W, o[0], foot, o[1], 0.08 + 0.1 * r(), r); } a0 = a1; }
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), K = new Mould(), E = new Mould(), B = new Mould(), W = new Mould(), D = new Mould(), T = new Mould(), r = rng(2100), L = LAWN;
  PLANTERS.forEach(({ x, z, r: q, R }, n) => {
    ring(K, T, r, x, z, R, 0.14, L - 0.2, L + 0.2, ['#7d93a0', '#8b9ca3', '#74899a'], 0.03, n + 1, L + 0.02); ring(K, T, r, x, z, q, 0.15, L - 0.1, L + 0.42, ['#c9ba72', '#cfc07c', '#bfaf69'], 0.012, n + 4, L + 0.13);
    // leafy clumps along both kerbs and in patches between them (spring-00)
    { const v = rng(2300 + n); for (let i = 0; i < 270; i++) { const a = v() * 6.283, c = v(), d = c < 0.42 ? q + 0.1 + 0.35 * v() * v() : c < 0.75 ? R * 0.96 - 0.25 - 0.4 * v() * v() : R + 0.08 + 0.3 * v(), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (Math.sin(a * 3 + n) + 0.6 * Math.sin(a * 7.3 + d) < -0.25) continue; tuft(T, X, L + (c < 0.75 ? 0.14 : 0.0), Z, 0.1 + 0.18 * v() * v(), v); } }
    // earth: heaped in the inner ring, a step lower between the two
    const N = 32, c = E.vert([x, L + 0.36, z], [0, 1, 0], [0, 0], [0.24, 0.185, 0.12]); let was = null; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = [Math.sin(a), Math.cos(a)], P = [[q * 0.6, 0.33], [q - 0.08, 0.27], [q + 0.02, 0.15], [R * 0.955 - 0.05, 0.12]].map(([d, y]) => E.vert([x + s[0] * d, L + y + 0.018 * Math.sin(a * 5 + d * 3), z + s[1] * d], [0, 1, 0], [s[0] * d, s[1] * d], [0.27, 0.205, 0.135])); if (was) { E.i.push(c, was[0], P[0]); for (const k of [0, 2]) E.i.push(was[k], was[k + 1], P[k + 1], was[k], P[k + 1], P[k]); } was = P; }
    // weeds, thickest along the kerbs
    // rosettes of 5 to 12 rounded leaves of 3 to 6 cm on short stalks, lying low, over about half the inner ring; a few stalks stand up (spring-00)
    for (let i = 0; i < 760; i++) {
      const inn = i < 560, a = r() * 6.283, d = inn ? (q - 0.12) * Math.sqrt(0.03 + 0.97 * r()) : q + 0.14 + (R - q - 0.36) * (r() < 0.5 ? r() * 0.35 : 1 - r() * 0.35), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (Math.sin(X * 3.1 + n) * Math.sin(Z * 2.7 - n) + 0.3 * Math.sin(X * 7.3 + Z * 5.1) < (inn ? -0.12 : 0)) continue;
      const y = L + (inn ? 0.275 + 0.05 * (1 - d / q) : 0.13), leaves = 5 + Math.floor(r() * 8), g = 0.75 + r() * 0.5, pale = r() < 0.25 ? 1.3 : 1, a0 = r() * 6.283, high = r() < 0.16 ? 0.05 + 0.08 * r() : 0;
      for (let k = 0; k < leaves; k++) {
        const b = a0 + k * 2.4, l = 0.03 + 0.03 * r(), u = [Math.cos(b), Math.sin(b)], w = l * (0.42 + 0.12 * r()), o = 0.012 + 0.0065 * k * (0.7 + 0.6 * r()), h = 0.012 + 0.022 * (1 - k / 12) + high * (k % 3 ? 0.5 : 1), v = g * (0.75 + 0.5 * r()), c0 = [0.10 * v * pale, 0.18 * v * pale, 0.045 * v], c1 = [0.13 * v * pale, 0.22 * v * pale, 0.06 * v], pt = (t, s, e) => [X + u[0] * (o + l * t) - u[1] * s * w, y + h + e, Z + u[1] * (o + l * t) + u[0] * s * w];
        const N0 = pt(0, 0, 0), T = pt(1, 0, -0.004), M0 = pt(0.55, 0, 0.002), A1 = pt(0.25, 0.75, 0.005), A2 = pt(0.72, 0.85, 0.006), B1 = pt(0.25, -0.75, 0.005), B2 = pt(0.72, -0.85, 0.006); W.quad(N0, A1, A2, M0, c0).quad(M0, A2, T, T, c0).quad(N0, M0, B2, B1, c1).quad(M0, T, T, B2, c1); if (k % 3 === 0) W.quad([X, y - 0.01, Z], [X + 0.002, y - 0.01, Z + 0.002], N0, N0, [0.14 * v, 0.17 * v, 0.06 * v]);
      }
    }
    // and small ones between them, so that leaves cover about half to 60 % of the inner ring; bare earth stays near the trunk and in patches
    const e = rng(2200 + n); for (let i = 0; i < 1000; i++) {
      const a = e() * 6.283, d = (q - 0.1) * Math.sqrt(0.06 + 0.94 * e()), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (Math.sin(X * 3.1 + n) * Math.sin(Z * 2.7 - n) + 0.3 * Math.sin(X * 7.3 + Z * 5.1) < -0.42) continue;
      const y = L + 0.285 + 0.05 * (1 - d / q), a0 = e() * 6.283, g = 0.8 + 0.5 * e(), high = 0.02 + 0.07 * e() * e(); for (let k = 0; k < 7; k++) { const b = a0 + k * 2.4, l = 0.045 + 0.035 * e(), u = [Math.cos(b), Math.sin(b)], w = l * 0.34, o = 0.01 + 0.009 * k, v = g * (0.7 + 0.6 * e()), h = high * (0.5 + 0.5 * e()), pt = (t, s, up) => [X + u[0] * (o + l * t) - u[1] * s, y + up, Z + u[1] * (o + l * t) + u[0] * s], A = pt(0, 0, h * 0.4), T = pt(1, 0, h * 0.85); W.quad(A, pt(0.35, w, h + 0.006), pt(0.75, w * 0.8, h + 0.006), T, [0.11 * v, 0.2 * v, 0.05 * v]).quad(A, T, pt(0.75, -w * 0.8, h + 0.006), pt(0.35, -w, h + 0.006), [0.135 * v, 0.23 * v, 0.06 * v]); }
    }
    // seats round it: a long one behind, two narrow ones face to face at the side
    const at = (a, d) => [x + Math.sin(a) * d, z + Math.cos(a) * d]; for (const [a, d, turn, h, col] of [[2.5 + n, R + 1.3, 0, 0.75, '#3d6b41'], [1.0 + n, R + 0.9, 0.9, 0.3, '#93a83a'], [1.35 + n, R + 1.7, -2.2, 0.3, '#93a83a']]) { const [X, Z] = at(a, d), Y = new Mould(); slatted(Y, X, Z, a + Math.PI + turn, col, h); for (let i = 1; i < Y.p.length; i += 3) Y.p[i] += L; const o = B.p.length / 3; for (const k of ['p', 'n', 'u', 'c']) for (const v of Y[k]) B[k].push(v); for (const v of Y.i) B.i.push(v + o); }
  });
  // two families' things on their rugs (the people themselves: life.js)
  for (const [x, z, a, c] of [[-20.3, 16.9, 0.4, '#7d2f2a'], [25, -14.4, 1.1, '#2f4f6b']]) { const y = L + 0.035; D.turned(x, z, a, 2.7, 2, L - 0.05, y, c).turned(x, z, a, 2.5, 1.8, y, y + 0.003, '#b89a6a').turned(x, z, a, 2.3, 1.6, y + 0.003, y + 0.006, c); D.turned(x + 0.15, z + 0.1, a + 0.4, 0.42, 0.28, y, y + 0.26, '#d9ae1e').turned(x + 0.15, z + 0.1, a + 0.4, 0.44, 0.3, y + 0.26, y + 0.31, '#e4e0d2').lathe(x - 0.22, z + 0.12, [[0.06, y], [0.065, y + 0.02], [0.065, y + 0.24], [0.045, y + 0.27], [0.05, y + 0.33], [0.001, y + 0.34]], '#4fa79b', 14).lathe(x - 0.1, z - 0.25, [[0.1, y], [0.15, y + 0.05], [0.155, y + 0.055], [0.14, y + 0.055], [0.09, y + 0.015], [0.001, y + 0.015]], '#d5d2c6', 16); for (const [p, q] of [[-0.3, -0.12], [0.1, -0.3], [0.32, -0.2]]) D.lathe(x + p, z + q, [[0.022, y], [0.03, y + 0.07], [0.027, y + 0.07], [0.02, y + 0.01], [0.001, y + 0.01]], '#b5562a', 9); }
  const k = K.mesh(kerbPaint(S, 'planter', 0.42, L), { name: 'kerbs' }), t = T.mesh(weedStuff(S), { cast: false, name: 'clumps' }), e = E.mesh(matt(S, 'planterearth', { grain: 0.7, size: 0.5 }), { cast: false, name: 'earth' }), b = B.mesh(matt(S, 'planterseats', { grain: 0.22, size: 0.7, stain: 0.2 }), { name: 'seats' }), w = W.mesh(matt(S, 'planterweeds', { grain: 0.3, size: 0.3, sway: 0 }, { side: DoubleSide }), { cast: false, name: 'weeds' }), d = D.mesh(matt(S, 'picnic', { grain: 0.12, size: 0.4 }), { name: 'picnic' });
  G.add(k, e, b, w, d, t); G.userData.update = (_, __, c) => { const p = c.position, far = p.y > 25; t.visible = w.visible = !far && PLANTERS.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 26); d.visible = !far; }; G.userData.solids = [k, b]; return G;
}
