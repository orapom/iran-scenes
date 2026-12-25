// The vertex store of a measured bird. Skins come first (their colours sit in a table by vertex number), then the feathers.
// Per vertex: position / normal   in flight (kinds 0, 1, 2, 5), in the ring's own frame (3), on the standing leg (4)
//             aRest / aRestN      at rest
//             aPart  [a, b, c, kind]   kind 0 trunk; 1 wing: side, share of the hand, distance along it; 2 feathers on the body beside the wing;
//                                      3 neck and head: ring; 4 leg: side, segment 0 thigh 1 shank 2 foot, reach; 5 tail: how far it fans
//             aWing  [x, y, look, id]  look 1 feather, 2 strip of feathers (far), 3 plumage skin, 4 horn (bill, claws), 5 eye, 6 scaled leg, 7 web
import { BufferGeometry, Float32BufferAttribute, Color, SRGBColorSpace } from 'three';
import { sub, cross, dot, norm, add, clamp } from './shape.js';

const C = new Color();
export const lin = (c) => { if (typeof c === 'string') C.set(c); else C.setRGB(c[0], c[1], c[2], SRGBColorSpace); return [C.r, C.g, C.b]; };

export function store() {
  const PF = [], NF = [], PR = [], NR = [], PT = [], WG = [], idx = [], skins = [];
  let nv = 0;
  const vert = (p, n, r, rn, part, wing) => { PF.push(p[0], p[1], p[2]); NF.push(n[0], n[1], n[2]); PR.push(r[0], r[1], r[2]); NR.push(rn[0], rn[1], rn[2]); PT.push(...part); WG.push(...wing); return nv++; };
  // a skin: points with { p, r (rest, if it differs), out (roughly outward), part, wing, q (for painting), fix (into its own frame) }
  function mesh(V, T, smooth = null) {
    const N = V.map(() => [0, 0, 0]), NRr = V.map(() => [0, 0, 0]), two = V[0].r != null, tri = [];
    for (let [a, b, c] of T) {
      const n0 = cross(sub(V[b].p, V[a].p), sub(V[c].p, V[a].p)), l = Math.hypot(...n0); if (l < 1e-14) continue;
      const h = add(add(V[a].out, V[b].out), V[c].out);
      if (dot(n0, h) < 0) [b, c] = [c, b];
      tri.push([a, b, c]); const n = cross(sub(V[b].p, V[a].p), sub(V[c].p, V[a].p)), m = two ? cross(sub(V[b].r, V[a].r), sub(V[c].r, V[a].r)) : n;
      for (const i of [a, b, c]) { N[i] = add(N[i], n); NRr[i] = add(NRr[i], m); }
    }
    if (smooth) for (const g of smooth) { let s = [0, 0, 0], t = [0, 0, 0]; for (const i of g) { s = add(s, N[i]); t = add(t, NRr[i]); } for (const i of g) { N[i] = s; NRr[i] = t; } }
    const b = nv;
    V.forEach((v, i) => {
      let n = norm(N[i]), m = norm(NRr[i]), p = v.p, r = v.r || v.p; if (Math.hypot(...N[i]) < 1e-16) { n = m = norm(v.out); }
      if (v.fix) { p = v.fix.o; n = m = v.fix.turn(n); r = p; }
      vert(p, n, r, m, v.part, v.wing); skins.push(v.q);
    });
    for (const t of tri) idx.push(b + t[0], b + t[1], b + t[2]);
  }
  function geometry() {
    const g = new BufferGeometry(); g.setIndex(idx);
    for (const [k, a, n] of [['position', PF, 3], ['normal', NF, 3], ['aRest', PR, 3], ['aRestN', NR, 3], ['aPart', PT, 4], ['aWing', WG, 4]]) g.setAttribute(k, new Float32BufferAttribute(a, n));
    g.computeBoundingSphere(); return g;
  }
  // colours of the skins: for each colour form a row block of [base rgb, strength of the marks], [marks rgb, sheen]
  function paintSkins(forms, W = 512) {
    const n = skins.length, rows = Math.max(1, Math.ceil(n * 2 / W)), data = new Float32Array(W * rows * forms.length * 4);
    forms.forEach((paint, m) => skins.forEach((q, i) => { const c = paint(q.part, q) || {}, o = (m * rows * W + i * 2) * 4; data.set([...lin(c.c || '#ff00ff'), c.k ?? 0, ...lin(c.m || c.c || '#ff00ff'), c.sheen ?? 0], o); }));
    return { data, w: W, h: rows * forms.length, rows };
  }
  return { mesh, vert, tri: (a, b, c) => idx.push(a, b, c), geometry, paintSkins, get tris() { return idx.length / 3; }, get nSkin() { return skins.length; } };
}

// a tube or closed loft: rings of points (each { p, r?, ... }), closed round, capped at the ends when asked
export function tube(st, rings, { caps = [1, 1], open = false } = {}) {
  const V = [], T = [], M = rings[0].length;
  for (const r of rings) V.push(...r);
  const at = (i, j) => i * M + (open ? j : j % M);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < (open ? M - 1 : M); j++) { T.push([at(i, j), at(i, j + 1), at(i + 1, j)], [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]); }
  for (const [e, i] of [[0, 0], [1, rings.length - 1]]) if (caps[e]) {
    const R = rings[i], mid = (k) => R.reduce((s, v) => add(s, v[k]), [0, 0, 0]).map((x) => x / M), c = { ...R[0], p: mid('p') }; if (R[0].r) c.r = mid('r');
    const other = rings[i ? i - 1 : 1], o = other.reduce((s, v) => add(s, v.p), [0, 0, 0]).map((x) => x / M); c.out = norm(sub(c.p, o)); if (R[0].fixer) c.fix = R[0].fixer(c.p);
    if (Array.isArray(R[0].wing)) c.wing = [R.reduce((s, v) => s + v.wing[0], 0) / M, R[0].wing[1], R[0].wing[2], R[0].wing[3]];
    const k = V.push(c) - 1; for (let j = 0; j < (open ? M - 1 : M); j++) T.push([k, at(i, j), at(i, j + 1)]);
  }
  st.mesh(V, T);
}
export { clamp };
