// The rock round relief III as the photos show it (w01-w08, w12, w14, t02): a great smooth brow bulging over the hollow, grey with orange and cream
// runs, black under its edge; to the left a broad cheek dressed with the pick, eaten into a cave low down; to the right a narrow rough
// one; at the foot a pale knobbly shelf that hides the horses' hooves from below.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { n3, f3, chunk } from './rock-form.js';
import { sm, mix, RELIEFS, hollowAt } from './plan.js';

export const meta = {
  id: 'bishapur/relief-3-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ سوم', en: 'Brow, cheeks and shelf of relief III' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 13, d: 4, h: 13 },
  sources: ['w01', 'w02', 'w03', 'w08', 'w14'], budget: { tris: 135000 },
};
const spline = (P, k) => { const n = P.length - 1, x = Math.min(n - 1e-6, k * n), i = x | 0, t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)); };

export function rock(open, mat, whole = false) {
  const { r, t, y0, plane } = open, G = new Group(), W = r.w, cut = whole ? 0.5 : 1; G.name = 'relief-3-rock';
  // u: metres to the right along the chord from the panel's left edge, v: over its lower edge, d: out of the chord's plane
  const at = (u, v, d) => { const x = u - W / 2, o = plane + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; }, wall = (u) => hollowAt(r, Math.max(-W / 2, Math.min(W / 2, u - W / 2)));
  const sheet = (nu, nv, f, flip, name) => {
    const P = [], C = [], S = [], B = [], K = [], O = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv), p = at(q.u, q.v, q.d); P.push(...p); C.push(...q.c); S.push(q.u + q.d * 0.6); B.push(p[1] + 0.32 * p[0] + q.d * 0.5); K.push(q.k ?? 0.3); O.push(q.ao); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['color', C, 3], ['aS', S, 1], ['aB', B, 1], ['aK', K, 1], ['aO', O, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, n)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; G.add(m);
  };
  const low = (u) => (0.10 * Math.sin(u * 0.7 + 0.6) + (f3(u * 0.45, 5.7, 5, 3) - 0.5) * 0.42) * cut + 0.02 - 0.22 * sm(2.8, 0.2, u) * cut;      // the brow's lower edge, a little lower at the left (w02, w08)
  sheet(190, 84, (a, b) => {
    const u = -2.0 + a * (W + 3.6), e = low(u), z = wall(u), ends = sm(-2.0, -0.7, u) * sm(W + 1.6, W + 0.4, u), lift = open.lean * r.h / 2;
    const [d0, v0] = spline([[z + lift - 0.12, -0.03], [z * 0.62 + 0.15, -0.05 + e * 0.2], [z * 0.25 + 0.45, -0.09 + e * 0.5], [1.05, Math.min(e, 0) - 0.12], [1.62, e], [1.98, e + 0.32], [2.14, e + 0.95], [2.02, 1.9], [1.62, 2.9], [0.3, 3.7]], b);
    const k = sm(0.04, 0.3, b), n = chunk(u, v0 * 1.2, d0, 1.6) * 0.30 + (f3(u * 0.6, v0 * 0.7, d0 + 3, 4) - 0.5) * 0.60 + chunk(u + 9, v0, d0, 0.5) * 0.13 * sm(0.42, 0.6, b) + chunk(u + 2, v0 + 1, d0, 0.18) * 0.035, d = mix(Math.min(d0, 0.9), d0, ends) + n * k * cut, v = r.h + v0 + (f3(u * 1.4, d0 * 1.7, 8, 4) - 0.5) * 0.24 * sm(0, 0.12, b) * sm(0.6, 0.35, b) * cut;
    const under = sm(0.46, 0.18, b), face = sm(0.42, 0.52, b), warm = 0.75 * sm(0.56, 0.68, n3(u * 1.1, v0 * 0.22, 9) * 0.7 + n3(u * 3.2, v0 * 0.5, 4) * 0.3), run = sm(0.60, 0.70, n3(u * 1.7, v0 * 0.16, 19) * 0.75 + n3(u * 5, v0 * 0.5, 4) * 0.25), soot = whole ? 0 : sm(0.40, 0.25, b) * sm(0.35, 0.6, n3(u * 0.8, d0 * 1.5, 3) + 0.35 * sm(4, 1, u));
    const c = [mix(mix(0.92, 0.88, face), 1.18, warm), mix(mix(0.94, 1.04, face), 1.06, warm), mix(mix(0.98, 1.32, face), 1.00, warm)].map((x, m) => mix(mix(x, [1.5, 1.42, 1.28][m], run * face * 0.8), [0.22, 0.19, 0.17][m], soot * 0.85)); return { u, v, d, c, ao: 1 - 0.6 * under };
  }, false, 'relief-3-brow');
  // the sides: a wall cut straight back with the pick, a sharp corner, and the broken face of the cliff beyond it; a from the carved edge outwards, b from the top down
  const cheek = (left) => sheet(76, 190, (a, b) => {
    const v = r.h + 0.9 - b * (r.h + 3.6), foot = sm(-0.2, -2.2, v), up = Math.max(0, Math.min(1, v / r.h)), z = wall(left ? 0 : W) + open.lean * (Math.min(v, r.h) - r.h / 2), S = left ? 2 : 6;
    const cave = left && !whole ? Math.exp(-(((v - 1.75) / 0.60) ** 2)) * sm(0.10, 0.28, a) * sm(0.60, 0.44, a) : 0, flare = left ? 0.62 : 0.24, rag = (n3(v * 2.1, S, 3) - 0.5) * 0.30 * cut + (n3(v * 6.3, S, 9) - 0.5) * 0.10 * cut;
    const out = mix(mix(left ? 0.95 : 0.80, 1.50, Math.pow(up, 0.8)), 0.45, foot) + rag * 0.5, C = 0.42;   // (a < C: the cut wall; past it the cliff's face)
    if (a <= C) { const e = a / C, pick = whole ? 0 : (n3(v * 7 + e * 9, e * 9 - v * 4, 3) - 0.5) * 0.05 * sm(0, 0.1, e) * sm(1, 0.9, e), s = mix(-0.07, flare + rag, Math.pow(e, 1.12)), n = (chunk(v, e * 1.4, S, 0.55) * 0.07 + (f3(v * 0.8, e * 1.6, S, 3) - 0.5) * 0.26) * sm(0.04, 0.4, e) * sm(1, 0.8, e) * cut, warm = sm(0.45, 0.62, n3(v * 0.9, e * 1.3, left ? 7 : 13) + (left ? 0.05 : 0)); return { u: left ? -s - n - cave * 0.45 : W + s + n, v, d: mix(z - 0.12, out, e) + pick - cave * 0.3, c: [mix(0.98, 1.34, warm), mix(1.04, 1.24, warm), mix(1.16, 1.10, warm)].map((x) => x * (1 - 0.6 * cave)), k: 0.3, ao: mix(0.55, 0.96, sm(0, 0.8, e)) * (1 - 0.6 * cave) }; }
    const e = (a - C) / (1 - C), s = flare + rag + e * 1.9, brk = chunk(s * 1.1, v * 1.2, S, 1.0) * 0.42 + chunk(s + 5, v, S, 0.42) * 0.16 + chunk(s, v + 3, S, 0.17) * 0.05 + (f3(s * 0.7, v * 0.6, S, 4) - 0.5) * 0.7, grey = sm(0.42, 0.62, n3(v * 0.7, s * 0.9, S + 4)); return { u: left ? -s - cave * 0.45 : W + s, v: v + brk * 0.10 * sm(0, 0.1, e), d: out + brk * sm(0, 0.10, e) * mix(0.6, 1, cut) - 0.10 * e - 2.0 * Math.pow(sm(0.62, 1, e), 1.6) - cave * 0.3, c: [mix(1.26, 0.98, grey), mix(1.24, 1.06, grey), mix(1.20, 1.20, grey)], k: 0.35, ao: Math.max(0.6, Math.min(1, 0.92 + brk * 0.35)) };
  }, !left, left ? 'relief-3-cheek-w' : 'relief-3-cheek-e'); cheek(true); cheek(false);
  sheet(260, 84, (a, b) => {   // the shelf at the foot
    const u = -3.4 + a * (W + 6.6), ends = sm(-3.4, -0.9, u) * sm(W + 3.2, W + 0.7, u), wide = 1.02 + (f3(u * 0.5, 1, 27, 3) - 0.5) * 0.9 * cut, z = wall(u) - open.lean * r.h / 2, up = (0.03 + 0.11 * sm(1.8, 4.2, u) + (f3(u * 0.9, 4, 3, 3) - 0.5) * 0.20) * cut;
    const [d0, v0] = spline([[z - 0.12, 0.03], [z * 0.7, -0.03], [z * 0.35, -0.02 + up * 0.4], [0.12, up * 0.8], [wide * 0.7, up], [wide, up - 0.16], [wide + 0.14, -0.62], [wide + 0.02, -1.25], [0.75, -1.9], [0.15, -2.6]], b);
    const k = sm(0.02, 0.22, b), n = (f3(u * 0.9, d0 * 1.1 + v0, 34, 4) - 0.5) * 0.36 + chunk(u, d0 + v0, 2, 0.8) * 0.20 + chunk(u, d0 - v0, 6, 0.3) * 0.075 + chunk(u + 3, d0 - v0, 9, 0.12) * 0.024, pale = sm(0.75, 0.45, b) * 0.8 + 0.2;
    return { u, v: v0 + n * k * sm(0.95, 0.55, b), d: mix(d0 * 0.6 - 0.95, d0, ends) + (n3(u * 1.5, v0 * 2.6, 3) - 0.5) * 0.4 * sm(0.45, 0.65, b) + n * 0.6 * sm(0.5, 0.7, b), c: [mix(1.02, 1.62, pale), mix(1.05, 1.62, pale), mix(1.14, 1.62, pale)], k: 0.5, ao: mix(0.66, 1, sm(0.04, 0.34, b)) * mix(1, 0.8, sm(0.62, 0.95, b)) };
  }, true, 'relief-3-shelf');
  return G;
}
export async function build(ctx = {}) { const r = { ...RELIEFS[2], at: [0, 0], n: [0, 1] }; return rock({ r, t: [1, 0], y0: r.sill, plane: 0, lean: r.lean }, (await import('./cliff-material.js')).build(), ctx.era === 'complete'); }
