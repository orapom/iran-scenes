// The forms of a kind of tree (src/lib/plants: broadleaf, pine, orange: `kinds()`), grown beside the page like the walls (shapes.js): each form's shapes by distance, and its twigs, which the page needs one by one
// for the trees close to the eye (foliage/near.js), as sixteen numbers each. The same trees to the last bit; without an answer the page grows them itself (31 Dec 2026).
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { CAME, OPEN } from './shapes.js';

const T = 16, shape = (g) => ({ A: Object.entries(g.attributes).map(([k, a]) => [k, a.array, a.itemSize, a.normalized]), I: g.index?.array, u: g.userData });
export function packKinds(K) {
  return K.map(({ lods, twigs, ...o }) => { const W = new Float64Array(twigs.length * T); twigs.forEach((t, i) => W.set([t.v, t.p.x, t.p.y, t.p.z, t.a.x, t.a.y, t.a.z, t.s, t.o.x, t.o.y, t.o.z, t.open, ...t.tint, t.k], i * T));
    return { ...o, W, lods: lods.map((L) => Object.fromEntries(Object.entries(L).map(([n, g]) => [n, g && shape(g)]))) }; });
}
export function unpackKinds(D) {
  const one = new Map(), attr = (a, n, u) => { if (!one.has(a)) one.set(a, new BufferAttribute(a, n, u)); return one.get(a); }, geo = (d) => { const g = new BufferGeometry(); for (const [k, a, n, u] of d.A) g.setAttribute(k, attr(a, n, u)); if (d.I) g.setIndex(attr(d.I, 1, false)); g.userData = d.u; return g; };   // (an attribute that two distances share stays one)
  return D.map(({ W, lods, ...o }) => ({ lods: lods.map((L) => Object.fromEntries(Object.entries(L).map(([n, d]) => [n, d && geo(d)]))), twigs: Array.from({ length: W.length / T }, (_, i) => { const j = i * T; return { v: W[j], p: new Vector3(W[j + 1], W[j + 2], W[j + 3]), a: new Vector3(W[j + 4], W[j + 5], W[j + 6]), s: W[j + 7], o: new Vector3(W[j + 8], W[j + 9], W[j + 10]), open: W[j + 11], tint: [W[j + 12], W[j + 13], W[j + 14]], k: W[j + 15] }; }), ...o }));
}
export const TREES = ['broadleaf', 'pine', 'orange'].map((k) => `trees ${k}`);
// grown('pine', pine): the forms of pine.js
export function grown(id, mod) { const k = `trees ${id}`, d = CAME.get(k); CAME.delete(k); OPEN.delete(k); return d ? unpackKinds(d) : mod.kinds(); }
