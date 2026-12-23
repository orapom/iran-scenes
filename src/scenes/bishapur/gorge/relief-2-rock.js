// The rock round relief II as the photos show it (r01, r02, f159, f163): a heavy grey brow hanging uneven over the panel, dark with drip and
// striped with pale lime, a cheek of raw rock curling over its right upper corner, and the pale trodden shelf at its foot, one or two metres wide.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { n3, f3, chunk } from './rock-form.js';
import { sm, mix } from './plan.js';
import { groundY } from '../site.js';

export const meta = {
  id: 'bishapur/relief-2-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ دوم', en: 'Brow and shelf of relief II' }, kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 17, d: 3, h: 8 },
  sources: ['r01', 'r02', 'f159', 'f163'], budget: { tris: 40000 },
};
const spline = (P, k) => { const n = P.length - 1, x = Math.min(n - 1e-6, k * n), i = x | 0, t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)); };

export function rock(open, mat, whole = false) {
  const { r, t, y0 } = open, G = new Group(); G.name = 'relief-2-rock';
  const at = (u, v, d) => { const x = r.w / 2 - u, o = open.out(Math.max(-r.w / 2, Math.min(r.w / 2, x))) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  // f(a, b) -> { u, v, d, c, ao }: a sheet, a to the right, b as given; turned so that its front looks at the visitor
  const sheet = (nu, nv, f, flip, name) => {
    const P = [], C = [], S = [], B = [], K = [], O = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv), p = at(q.u, q.v, q.d); P.push(...p); C.push(...q.c); S.push(-q.u); B.push(p[1] + 0.32 * p[0]); K.push(q.k ?? 0.3); O.push(q.ao); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['color', C, 3], ['aS', S, 1], ['aB', B, 1], ['aK', K, 1], ['aO', O, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, n)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.name = name; m.castShadow = m.receiveShadow = true; G.add(m);
  };
  const cut = whole ? 0.55 : 1;   // freshly dressed the brow is trimmer
  const low = (u) => (0.10 * Math.sin(u * 0.55 + 1.2) + (f3(u * 0.45, 2.7, 5, 3) - 0.5) * 0.55) * cut - 0.10 - 0.08 * sm(3, 0, u) - 0.55 * Math.pow(sm(10.9, 13.0, u), 1.4) * cut;   // the brow's lower edge over the panel's top: sinking towards the right
  sheet(150, 44, (a, b) => {
    const u = -1.7 + a * 16, e = low(u), ends = sm(-1.7, -0.2, u) * sm(14.3, 13.2, u), [d0, v0] = spline([[-0.10, -0.03], [0.45, -0.07 + e * 0.35], [1.10, e * 0.9 - 0.06], [1.72, e + 0.02], [2.16, e + 0.38], [2.46, 1.0], [2.56, 1.7], [2.25, 2.5], [0.4, 3.1]], b);
    const k = sm(0.05, 0.35, b), big = chunk(u, v0 * 1.3, d0, 1.15) * 0.17 + (f3(u * 0.8, v0 * 0.9, d0 + 3, 4) - 0.5) * 0.55 + chunk(u + 9, v0, d0, 0.34) * 0.05, d = d0 * mix(0.55, 1, ends) + big * k * cut, v = r.h + v0 + (f3(u * 1.6, d0 * 2.1, 8, 4) - 0.5) * 0.30 * sm(0, 0.12, b) * sm(0.62, 0.35, b) * cut;
    const under = sm(0.40, 0.14, b), grey = sm(0.36, 0.5, b), run = sm(0.58, 0.68, n3(u * 1.3, 3, 9) * 0.7 + n3(u * 4.1, 1, 4) * 0.3), hole = whole ? 0 : sm(0.55, 1, Math.exp(-(((u - 5.0 - (d0 - 1.1) * 1.3) / 0.95) ** 2) - ((d0 - 1.1) / 0.36) ** 2) + (n3(u * 3, d0 * 4, 2) - 0.5) * 0.5);
    const c = [mix(mix(0.88, 0.72, grey), 1.45, run * grey), mix(mix(0.80, 0.76, grey), 1.55, run * grey), mix(mix(0.70, 0.80, grey), 1.68, run * grey)].map((x) => x * (1 - 0.8 * hole)); return { u, v: v + hole * 0.10, d, c, ao: (1 - 0.55 * under) * (1 - 0.93 * hole) };
  }, false, 'relief-2-brow');
  if (!whole) sheet(26, 60, (a, b) => {   // the raw rock that curls in over the right end
    const v = 5.1 - b * 5.9, w = 0.10 + 0.95 * Math.pow(sm(2.6, 4.9, v), 1.3) + (f3(3, v * 0.9, 2, 3) - 0.5) * 0.5, [d0, u0] = spline([[-0.10, 0], [0.6, -0.02], [1.4, -0.02], [2.2, 0.06], [2.65, 0.45], [2.85, 1.1], [2.5, 2.4]], a);
    return { u: 12.52 - w + u0 + (n3(v * 2.2, a * 3, 4) - 0.5) * 0.14, v, d: d0 + (f3(v * 0.9, a * 2, 6, 4) - 0.5) * 0.4 * sm(0.05, 0.4, a), c: [0.86, 0.90, 0.96], ao: mix(0.55, 1, sm(0, 0.5, a)) };
  }, true, 'relief-2-cheek');
  sheet(170, 34, (a, b) => {   // the shelf, washed pale, worn smooth by feet in the middle, broken off in front
    const u = -1.2 + a * 14.9, ends = sm(-1.2, 0.2, u) * sm(13.7, 12.4, u), wide = 1.75 + (f3(u * 0.35, 1, 7, 3) - 0.5) * 1.3, [d0, v0] = spline([[-0.10, 0.045], [0.30, 0.015], [0.9, -0.06], [wide * 0.75, -0.17], [wide, -0.34], [wide + 0.22, -0.72], [wide + 0.35, -1.35]], b);
    const k = sm(0, 0.2, b), n = (f3(u * 1.1, d0 * 1.3, 4, 4) - 0.5) * 0.24 + chunk(u, d0, 2, 0.6) * 0.045 + chunk(u, d0, 6, 0.17) * 0.014; return { u, v: v0 * mix(1.25, 1, ends) + n * k, d: d0 * mix(0.5, 1, ends) + (n3(u * 1.7, v0 * 3, 3) - 0.5) * 0.35 * sm(0.55, 0.8, b), c: [1.52, 1.42, 1.28], k: 0.62, ao: mix(0.62, 1, sm(0, 0.25, b)) };
  }, true, 'relief-2-shelf');
  // the trodden pale ground before it, stones and grit, falling away into the road's own gravel
  if (open.base != null) sheet(110, 40, (a, b) => { const u = -3.5 + a * 19.5, d = 1.2 + b * 6.6, p = at(u, 0, d), e = sm(0, 0.10, a) * sm(1, 0.90, a) * sm(1, 0.80, b), v = Math.min(groundY(p[0], p[2]), open.base + 0.08) - y0; return { u, d, v: v - 0.10 + e * (0.15 + (f3(u * 0.8, d * 0.8, 12, 4) - 0.5) * 0.10 + chunk(u, d, 1, 0.22) * 0.022), c: [1.34, 1.27, 1.16], k: 0.55, ao: 0.95 }; }, true, 'relief-2-ground');
  return G;
}
export async function build(ctx = {}) {   // by itself: the frame of an empty panel
  const r = { w: 12.46, h: 4.52, at: [0, 0], n: [0, -1] }, G = new Group(); G.rotation.y = Math.PI; G.add(rock({ r, t: [1, 0], y0: 0.7, out: () => 0 }, (await import('./cliff-material.js')).build(), ctx.era === 'complete')); return G;
}
