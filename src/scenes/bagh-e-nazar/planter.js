// The ring beds round old trees (spring-00): an inner kerb about 0.4 m high, once painted yellow, and a lower outer one, grey-blue, not quite round,
// both cast in lengths with open joints, chipped and stained; earth heaped inside, weeds along the kerbs; green and yellow steel seats turned to
// them, and a rug with a family's bags, flask and box. Which trees have such beds is not known (D); that they stand in the garden is seen.
import { DoubleSide, Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { slatted } from './furniture.js';
import { LAWN_NOW as LAWN, PLANTERS } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/planter', name: { fa: 'باغچهٔ گرد دور درخت', en: 'Ring bed round an old tree' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 7.4, d: 7.4, h: 0.9 }, sources: ['places/bagh-e-nazar/NOTES.md#tree-beds'], budget: { tris: 60000 },
};
function ring(M, r, x, z, R, w, y0, y1, cols, wob, seed) {
  const N = 72, joint = 9 + Math.floor(r() * 3), rad = (a) => R * (1 + wob * Math.sin(a * 2 + seed) + wob * 0.6 * Math.sin(a * 3 + seed * 2)); let col = 0, h = 0;
  for (let i = 0; i < N; i++) {
    if (i % joint === 0) { col = Math.floor(r() * cols.length); h = (r() - 0.5) * 0.03; } const e = i % joint === joint - 1 ? 0.012 / R : 0, a = i / N * Math.PI * 2, b = (i + 1) / N * Math.PI * 2 - e, p = (t, o, y) => [x + Math.sin(t) * (rad(t) + o), y, z + Math.cos(t) * (rad(t) + o)], c = cols[col], t = y1 + h - (r() < 0.12 ? 0.025 : 0), k = 0.025;
    M.quad(p(a, 0, y0), p(b, 0, y0), p(b, 0, t - k), p(a, 0, t - k), c).quad(p(a, 0, t - k), p(b, 0, t - k), p(b, -k, t), p(a, -k, t), c).quad(p(a, -k, t), p(b, -k, t), p(b, k - w, t), p(a, k - w, t), c).quad(p(a, k - w, t), p(b, k - w, t), p(b, -w, t - k), p(a, -w, t - k), c).quad(p(a, -w, t - k), p(b, -w, t - k), p(b, -w, y0), p(a, -w, y0), '#9c9482');
    if (e) M.quad(p(b, 0, y0), p(b, -w, y0), p(b, -w, t - k), p(b, 0, t - k), '#5d574b');
  }
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), K = new Mould(), E = new Mould(), B = new Mould(), W = new Mould(), D = new Mould(), r = rng(2100), L = LAWN;
  PLANTERS.forEach(({ x, z, r: q, R }, n) => {
    ring(K, r, x, z, R, 0.13, L - 0.2, L + 0.2, ['#8f9793', '#99a09a', '#868f8c'], 0.03, n + 1); ring(K, r, x, z, q, 0.14, L - 0.1, L + 0.42, ['#c9b85f', '#d1c26f', '#bfae58'], 0.012, n + 4);
    // earth: heaped in the inner ring, a step lower between the two
    const N = 32, c = E.vert([x, L + 0.36, z], [0, 1, 0], [0, 0], [0.24, 0.185, 0.12]); let was = null; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = [Math.sin(a), Math.cos(a)], P = [[q * 0.6, 0.33], [q - 0.08, 0.27], [q + 0.02, 0.15], [R * 0.955 - 0.05, 0.12]].map(([d, y]) => E.vert([x + s[0] * d, L + y + 0.018 * Math.sin(a * 5 + d * 3), z + s[1] * d], [0, 1, 0], [s[0] * d, s[1] * d], [0.27, 0.205, 0.135])); if (was) { E.i.push(c, was[0], P[0]); for (const k of [0, 2]) E.i.push(was[k], was[k + 1], P[k + 1], was[k], P[k + 1], P[k]); } was = P; }
    // weeds, thickest along the kerbs
    // low leafy ones, 5 to 20 cm: rosettes of broad leaves that rise and bend over, in clumps (spring-00)
    for (let i = 0; i < 600; i++) {
      const inn = i < 390, a = r() * 6.283, d = inn ? (q - 0.12) * Math.sqrt(0.06 + 0.94 * r()) : q + 0.14 + (R - q - 0.36) * (r() < 0.5 ? r() * 0.35 : 1 - r() * 0.35), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (Math.sin(X * 3.1 + n) * Math.sin(Z * 2.7 - n) < (inn ? -0.6 : -0.05)) continue;
      const y = L + (inn ? 0.29 + 0.05 * (1 - d / q) : 0.13), h = 0.04 + 0.13 * r() * r() + 0.02, leaves = 6 + Math.floor(r() * 3), g = 0.75 + r() * 0.55, pale = r() < 0.25 ? 1.35 : 1, a0 = r() * 6.283;
      for (let k = 0; k < leaves; k++) { const b = a0 + k * 2.4, l = 0.06 + 0.08 * r(), u = [Math.cos(b), Math.sin(b)], w = l * (0.32 + 0.12 * r()), up = h * (0.5 + 0.6 * r()), o = 0.012 + 0.03 * r(), v = g * (0.8 + 0.4 * r()), c0 = [0.115 * v * pale, 0.19 * v * pale, 0.05 * v], c1 = [0.15 * v * pale, 0.235 * v * pale, 0.065 * v], pt = (t, s, e) => [X + u[0] * (o + l * t) - u[1] * s, y + e, Z + u[1] * (o + l * t) + u[0] * s];
        const A = pt(0, 0, up * 0.55), T = pt(1, 0, up * 0.78), S0 = pt(0.42, w, up * 1.12), S1 = pt(0.42, -w, up * 1.12); W.quad(A, S0, T, T, c0).quad(A, T, S1, S1, c1); }
    }
    // seats round it: a long one behind, two narrow ones face to face at the side
    const at = (a, d) => [x + Math.sin(a) * d, z + Math.cos(a) * d]; for (const [a, d, turn, h, col] of [[2.5 + n, R + 1.3, 0, 0.75, '#3d6b41'], [1.0 + n, R + 0.9, 0.9, 0.3, '#93a83a'], [1.35 + n, R + 1.7, -2.2, 0.3, '#93a83a']]) { const [X, Z] = at(a, d), Y = new Mould(); slatted(Y, X, Z, a + Math.PI + turn, col, h); for (let i = 1; i < Y.p.length; i += 3) Y.p[i] += L; const o = B.p.length / 3; for (const k of ['p', 'n', 'u', 'c']) for (const v of Y[k]) B[k].push(v); for (const v of Y.i) B.i.push(v + o); }
  });
  // two families' things on their rugs (the people themselves: life.js)
  for (const [x, z, a, c] of [[-20.3, 16.9, 0.4, '#7d2f2a'], [25, -14.4, 1.1, '#2f4f6b']]) { const y = L + 0.035; D.turned(x, z, a, 2.7, 2, L - 0.05, y, c).turned(x, z, a, 2.5, 1.8, y, y + 0.003, '#b89a6a').turned(x, z, a, 2.3, 1.6, y + 0.003, y + 0.006, c); D.turned(x + 0.15, z + 0.1, a + 0.4, 0.42, 0.28, y, y + 0.26, '#d9ae1e').turned(x + 0.15, z + 0.1, a + 0.4, 0.44, 0.3, y + 0.26, y + 0.31, '#e4e0d2').lathe(x - 0.22, z + 0.12, [[0.06, y], [0.065, y + 0.02], [0.065, y + 0.24], [0.045, y + 0.27], [0.05, y + 0.33], [0.001, y + 0.34]], '#4fa79b', 14).lathe(x - 0.1, z - 0.25, [[0.1, y], [0.15, y + 0.05], [0.155, y + 0.055], [0.14, y + 0.055], [0.09, y + 0.015], [0.001, y + 0.015]], '#d5d2c6', 16); for (const [p, q] of [[-0.3, -0.12], [0.1, -0.3], [0.32, -0.2]]) D.lathe(x + p, z + q, [[0.022, y], [0.03, y + 0.07], [0.027, y + 0.07], [0.02, y + 0.01], [0.001, y + 0.01]], '#b5562a', 9); }
  const k = K.mesh(matt(S, 'planterkerb', { grain: 0.42, size: 0.8, stain: 0.35, map: '{ float chip = smoothstep(0.62, 0.7, texture2D(uNoise, vWp.xz * 1.7 + vWp.y * 1.3).g * 0.6 + texture2D(uNoise, vWp.xz * 0.4).b * 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.33), chip * 0.75); }' }), { name: 'kerbs' }), e = E.mesh(matt(S, 'planterearth', { grain: 0.7, size: 0.5 }), { cast: false, name: 'earth' }), b = B.mesh(matt(S, 'planterseats', { grain: 0.22, size: 0.7, stain: 0.2 }), { name: 'seats' }), w = W.mesh(matt(S, 'planterweeds', { grain: 0.3, size: 0.3, sway: 0 }, { side: DoubleSide }), { cast: false, name: 'weeds' }), d = D.mesh(matt(S, 'picnic', { grain: 0.12, size: 0.4 }), { name: 'picnic' });
  G.add(k, e, b, w, d); G.userData.update = (_, __, c) => { const p = c.position, far = p.y > 25; w.visible = !far && PLANTERS.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 26); d.visible = !far; }; G.userData.solids = [k, b]; return G;
}
