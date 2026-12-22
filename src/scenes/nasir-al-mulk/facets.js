// Facets: surfaces made of many small flat tiles, each with its own border and picture (the Nasir al-Mulk muqarnas and the
// star vault; r33, r34, r35). A facet is { kind, seed, p: [[x, y, z], ...] } (a convex outline). Every vertex of a triangle on
// it carries its distance to the facet's edges (straight-line distances are linear, so they stay true on any triangulation),
// its place on the facet (metres from the middle, v along the facet's axis), the kind and the facet's inner radius: enough for
// ./mat/facet-tile.js to draw crisp borders and a centred pattern without a texture per tile.
// tag(): a mesh cut elsewhere (sculta), triangle by triangle, by the facet it lies on; geo(): the facets themselves as a mesh.
import { BufferGeometry, Float32BufferAttribute } from 'three';

export const KIND = { wall: 0, kite: 1, star: 2, tip: 3, cap: 4, panel: 5, dome: 6, plain: 7 };
export const meta = {
  id: 'nasir-al-mulk/facets', name: { fa: 'ترک‌های کاشی', en: 'Tiled facets (shared builder)' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 1, d: 0.2, h: 1 }, sources: ['SOURCES.md r33 r34 r35'], budget: { tris: 12 },
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };

// what the shader needs to know of one facet: its plane, axes, edge lines, inner radius
function prepare(f, apex) {
  const p = f.p, n = p.length, m = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / n); let N = [0, 0, 0];
  for (let i = 0; i < n; i++) { const c = cross(sub(p[i], m), sub(p[(i + 1) % n], m)); N = N.map((v, k) => v + c[k]); } N = unit(N);
  // the facet's upright axis: up on a wall; on a soffit from its outer corner to the opposite one
  let Y = f.kind === 'wall' ? [0, 1, 0] : f.axis || sub(p[n > 3 ? 2 : 1], p[0]); Y = unit(sub(Y, N.map((v) => v * dot(Y, N)))); const X = cross(Y, N), C = f.kind === 'cap' && apex ? apex : m;
  const E = (f.ed || p.map((a, i) => [a, p[(i + 1) % n]])).map(([a, b]) => { const d = unit(sub(b, a)); let q = unit(cross(N, d)); if (dot(sub(m, a), q) < 0) q = q.map((v) => -v); return len(sub(b, a)) < 1e-4 ? null : { a, q }; }).filter(Boolean);
  const rho = Math.min(...E.map((e) => dot(sub(m, e.a), e.q)));
  return { f, N, X, Y, m: C, E, rho, dist: (x) => E.map((e) => dot(sub(x, e.a), e.q)) };
}
function put(A, F, x) {
  const d = F.dist(x), r = sub(x, F.m), big = F.f.kind === 'cap' || F.f.kind === 'dome'; for (let k = 0; k < 4; k++) A.e.push(big || k >= d.length ? 9 : d[k]);
  const s = Math.sin(F.f.seed * 12.9898 + F.f.p[0][0] * 3.1) * 43758.5453; A.t.push(dot(r, F.X), dot(r, F.Y), KIND[F.f.kind] ?? 0, s - Math.floor(s)); A.r.push(big ? F.f.R || Math.max(...F.f.p.map((q) => len(sub(q, F.m)))) : F.rho);
}
const finish = (g, A) => { g.setAttribute('aEdge', new Float32BufferAttribute(A.e, 4)); g.setAttribute('aTile', new Float32BufferAttribute(A.t, 4)); g.setAttribute('aRho', new Float32BufferAttribute(A.r, 1)); return g; };

// tag a non-indexed mesh; the triangles on no facet (its back) are left out
export function tag(g, facets, apex = null) {
  const F = facets.filter((f) => !f.own).map((f) => prepare(f, apex)), pos = g.attributes.position, col = g.attributes.color, nor = g.attributes.normal, A = { e: [], t: [], r: [] }, P = [], C = [], N = [];
  for (let i = 0; i < pos.count; i += 3) {
    const t = [0, 1, 2].map((k) => [pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)]), m = [0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3), tn = unit(cross(sub(t[1], t[0]), sub(t[2], t[0])));
    let best = null, bd = 0.02; for (const q of F) { if (Math.abs(dot(tn, q.N)) < 0.985) continue; const h = Math.abs(dot(sub(m, q.E[0].a), q.N)); if (h > 0.012) continue; const out = q.f.kind === 'cap' ? 0.001 : Math.max(0, -Math.min(...q.dist(m))) + h; if (out < bd) { bd = out; best = q; } }
    if (!best) continue;
    for (let k = 0; k < 3; k++) { P.push(...t[k]); N.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k)); if (col) C.push(col.getX(i + k), col.getY(i + k), col.getZ(i + k)); else C.push(1, 1, 1); put(A, best, t[k]); }
  }
  // the facets that lie edge to edge in one plane (a cutter's triangles would run across them) are laid as they are drawn, facing down
  for (const f of facets) if (f.own) { const q = prepare(f), n = f.p.length, up = q.N[1] > 0; for (let i = 0; i < n - 2; i++) for (const x of up ? [f.p[0], f.p[i + 2], f.p[i + 1]] : [f.p[0], f.p[i + 1], f.p[i + 2]]) { P.push(...x); N.push(0, -1, 0); C.push(0.72, 0.72, 0.72); put(A, q, x); } }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('normal', new Float32BufferAttribute(N, 3)); o.setAttribute('color', new Float32BufferAttribute(C, 3)); return finish(o, A);
}
// the facets as fans; `toward`: the side they are seen from (a point)
export function geo(facets, toward = [0, 0, 0]) {
  const A = { e: [], t: [], r: [] }, P = [], C = [];
  for (const f of facets) {
    const F = prepare(f), T = f.tris || Array.from({ length: f.p.length - 2 }, (_, i) => [f.p[0], f.p[i + 1], f.p[i + 2]]);
    for (const t of T) { const flip = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), sub(toward, t[0])) < 0; for (const x of flip ? [t[0], t[2], t[1]] : t) { P.push(...x); C.push(1, 1, 1); put(A, F, x); } }
  }
  const o = new BufferGeometry(); o.setAttribute('position', new Float32BufferAttribute(P, 3)); o.setAttribute('color', new Float32BufferAttribute(C, 3)); o.computeVertexNormals(); return finish(o, A);
}
// standalone: one kite and one star tile
import { Mesh } from 'three';
import * as tileMat from './mat/facet-tile.js';
export function build(ctx = {}) { const k = (kind, x) => ({ kind, seed: x, p: [[x - 0.3, 0.6, 0], [x, 0, 0], [x + 0.3, 0.6, 0], [x, 0.9, 0]] }); return new Mesh(geo([k('kite', -0.35), k('star', 0.35)], [0, 0, 5]), tileMat.build(ctx)); }
