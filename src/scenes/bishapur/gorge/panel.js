// A relief's panel in the cliff: the dressed face at its true size, plane and height, and the rim cut from the rock's surface back to
// it (cliff.js leaves the opening and hands over its edge). What stands on the face comes from the relief's own file as a height over
// it, `surface(u, v, era)`: u metres from the left as one looks at it, v metres from its lower edge; it returns { d: metres out of the
// face, c: a tint }. Until a relief is carved its file gives the face, its registers and ledges, and today the scar of the old channel.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { CHANNEL, RELIEFS, floorY, sm, mix, sat } from './plan.js';
import { build as rockMat, cliffMat } from './cliff-material.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { f3, n3 } from './cliff.js';

export const meta = {
  id: 'bishapur/relief-panel', name: { fa: 'قاب تراشیدهٔ نقش‌برجسته', en: 'Dressed panel of a relief' },
  kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 9.4, d: 1, h: 5 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b130', 'f151', 'f158'], budget: { tris: 40000 },
};
// helpers for the relief files: a band standing out between a and b, its edges softened over e
export const band = (v, a, b, e = 0.05) => sm(a - e, a + e, v) * sm(b + e, b - e, v);
// what the channel of the N bank left of a face it ran across (removed in the 1970s): a rough shallow bed, its lower lip broken; c: its middle over the panel's edge
export const scar = (u, v, c, deep = 0.1) => -deep * sm(0.42, 0.24, Math.abs(v - c + (n3(u * 0.9, 1, 2) - 0.5) * 0.12)) * (0.75 + 0.5 * n3(u * 2.1, v * 2.1, 7));
export const channelAt = (o) => floorY(o.r.at[0]) + CHANNEL + 0.22 - o.y0;

export function panel(open, surface, mat, era = 'today', step = 0.09) {
  const { r, t, plane, y0, rim } = open, side = r.bank === 'n' ? 1 : -1, whole = era === 'complete', G = new Group(); G.name = 'relief-' + r.id;
  const P = [], C = [], S = [], B = [], K = [], O = [], I = [], bump = whole ? 0.012 : 0.035;
  const push = (p, c, s, k, o) => { P.push(...p); C.push(...c); S.push(s); B.push(0.6 * 3.1); K.push(k); O.push(o); return P.length / 3 - 1; };
  const face = (u, v, d) => { const o = open.out(u) + d + (open.lean || 0) * (v - r.h / 2); return [r.at[0] + t[0] * u + r.n[0] * o, y0 + v, r.at[1] + t[1] * u + r.n[1] * o]; };
  const nu = surface ? Math.round(r.w / step) : -1, nv = Math.round(r.h / step);   // (without a surface only the rim: relief-2.js brings a face of its own)
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = -r.w / 2 + r.w * i / nu, v = r.h * j / nv, q = surface(side > 0 ? u + r.w / 2 : r.w / 2 - u, v, era), edge = i === 0 || j === 0 || i === nu || j === nv;
    const x = r.at[0] + u, d = edge ? 0 : q.d + (f3(x * 1.3, v * 1.3, r.id, 3) - 0.5) * bump * 2;
    push(face(u, v, d), q.c || [1, 1, 1], u + r.at[0] * side, 1, (whole ? 1 : 0.97) * mix(0.5, 1, sm(0, 1.1, r.h - v)) * mix(0.72, 1, sm(0, 0.7, r.w / 2 - Math.abs(u))) * mix(0.85, 1, sm(0, 0.3, v)));
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; side > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); }
  // the rim: from the rock's edge back to the face
  const mid = face(0, r.h / 2, 0), N = 5;
  for (const [k, list] of Object.entries(rim)) {
    const base = P.length / 3;
    for (const q of list) { const b = face(q.u, q.y - y0, 0); for (let j = 0; j <= N; j++) { const e = j / N, w = whole || j === 0 || j === N ? 0 : 0.09, rough = [0, 1, 2].map((m) => (n3(q.u * 1.7 + m * 9, q.y * 1.7 + m, e * 2 + r.id) - 0.5) * w); push(q.p.map((p, m) => mix(p, b[m], e) + rough[m]), [1, 1, 1], q.s, 0.35 + 0.65 * e, k === 'top' ? mix(0.62, 0.34, e) : k === 'bottom' ? mix(0.9, 0.8, e) : mix(0.8, 0.6, e)); } }
    const tri = (a, b, c) => {   // turned to look into the opening
      const p = [a, b, c].map((q) => P.slice(q * 3, q * 3 + 3)), e = p[1].map((v, m) => v - p[0][m]), f = p[2].map((v, m) => v - p[0][m]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const h = [mid[0] + r.n[0] * 0.3 - p[0][0], mid[1] - p[0][1], mid[2] + r.n[1] * 0.3 - p[0][2]]; n[0] * h[0] + n[1] * h[1] + n[2] * h[2] > 0 ? I.push(a, b, c) : I.push(a, c, b);
    };
    for (let i = 0; i < list.length - 1; i++) for (let j = 0; j < N; j++) { const a = base + i * (N + 1) + j, b = a + N + 1; tri(a, b, a + 1); tri(a + 1, b, b + 1); }
  }
  const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['color', C, 3], ['aS', S, 1], ['aB', B, 1], ['aK', K, 1], ['aO', O, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, n));
  g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.name = G.name + '-face'; G.add(m); return G;
}
// a panel by itself, for the part viewer: a plain rim round it, its lower edge as high over the floor as it really hangs
export function alone(id, surface, ctx = {}) {
  const src = RELIEFS[id - 1], r = { ...src, at: [0, 0], n: src.bank === 'n' ? [0, 1] : [0, -1] }, side = src.bank === 'n' ? 1 : -1, t = [side > 0 ? 1 : 1, 0], out = (u) => -r.hollow * (1 - (u / (r.w / 2)) ** 2);
  const line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v) => ({ p: [u, r.sill + v, r.n[1] * r.back], u, y: r.sill + v, s: u }), W = r.w / 2;
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) };
  const G = panel({ r, t, plane: 0, y0: r.sill, y1: r.sill + r.h, out, rim }, surface({ r, y0: r.sill, scarAt: ctx.scarAt }), ctx.era === 'complete' ? cliffMat(stoneDetail(512), noiseTex(512), true) : rockMat(), ctx.era); if (side < 0) G.rotation.y = Math.PI; return G;
}
export const build = (ctx) => alone(5, () => () => ({ d: 0 }), ctx);
export { sm, mix, sat };
