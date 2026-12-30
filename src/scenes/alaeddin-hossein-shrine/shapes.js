// Walls and vaults made beside the page (src/beside.js), on the device's other cores. A part keeps what is arithmetic alone in a function `shape(M, N, L)` that gives its bags, merged (kit.js: `group`, `halves`):
// M the outside's materials, N the inside's, L the garden's, which it only passes on. In a worker names stand in for them (`names`), and what comes back are bare numbers (`pack`), which the page puts
// into meshes with the real materials (`unpack`). On the page the same function runs with the materials themselves when no answer lies there: the same shapes to the last bit (31 Dec 2026).
import { Box3, BufferAttribute, BufferGeometry, Color, Group, Mesh, Sphere, Vector3 } from 'three';

// what stands for a set of materials; `flats`: the plain colours, [red, green, blue, roughness, metal, the shared material they are drawn with], and `plain`, what is no material (the phone's mark)
// names a builder only asks after (`if (M.rib)`, `M.cream2 ?? M.white`) and that these sets do not have. One forgotten here is found by `shaped`, which then makes the part on the page and says so
const NONE = { S: ['rib'], I: ['cream2'], L: [] };
export function names({ flats = {}, plain = {} } = {}, set = 'S') {
  const T = {}, of = (k) => { const t = T[k] = { isMaterial: true, name: k, set, userData: {} }, f = flats[k]; if (f) { t.color = { r: f[0], g: f[1], b: f[2] }; t.roughness = f[3]; t.metalness = f[4]; t.userData.flat = () => P[f[5]]; } return t; };
  const P = new Proxy(T, { get: (_, k) => (typeof k === 'symbol' ? undefined : k in plain ? plain[k] : NONE[set].includes(k) ? undefined : T[k] ??= of(k)) }); return P;
}
// what `names` has to know of the page's own materials; no material is made by asking
export function told(C) { const plain = {}; for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(C.M))) if ('value' in d && typeof d.value !== 'object') plain[k] = d.value; plain.phone = C.M.phone; return { flats: C.flats, plain }; }
export const flatOf = (col, rough, metal = 0, by) => { const c = new Color(col); return [c.r, c.g, c.b, rough, metal, by]; };

const BUILT = 6;
export function pack(o) {
  const at = { p: o.position.toArray(), q: o.quaternion.toArray() };
  if (!o.isMesh) return { n: o.name, c: o.children.map(pack), ...at, u: Object.keys(o.userData).length ? o.userData : undefined };
  const g = o.geometry, A = {}; for (const [k, a] of Object.entries(g.attributes)) A[k] = [a.array, a.itemSize, a.normalized]; g.computeBoundingSphere(); const s = g.boundingSphere, b = g.userData.boxes, B = b && new Float64Array(b.length * BUILT); b?.forEach((q, i) => { q.min.toArray(B, i * BUILT); q.max.toArray(B, i * BUILT + 3); });
  return { m: [o.material.set, o.material.name], n: o.name, A, I: g.index?.array, B, ...at, s: [...s.center.toArray(), s.radius], f: [o.castShadow, o.receiveShadow] };
}
export function unpack(d, of) {
  const placed = (o) => { o.name = d.n; o.position.fromArray(d.p); o.quaternion.fromArray(d.q); return o; };
  if (d.c) { const G = placed(new Group()); if (d.u) G.userData = d.u; for (const c of d.c) G.add(unpack(c, of)); return G; }
  const g = new BufferGeometry(); for (const [k, [a, n, u]] of Object.entries(d.A)) g.setAttribute(k, new BufferAttribute(a, n, u)); if (d.I) g.setIndex(new BufferAttribute(d.I, 1)); g.boundingSphere = new Sphere(new Vector3(d.s[0], d.s[1], d.s[2]), d.s[3]);
  if (d.B) g.userData.boxes = Array.from({ length: d.B.length / BUILT }, (_, i) => new Box3(new Vector3().fromArray(d.B, i * BUILT), new Vector3().fromArray(d.B, i * BUILT + 3))); const m = placed(new Mesh(g, of(...d.m))); [m.castShadow, m.receiveShadow] = d.f; return m;
}

// the answers that have come, and the promise of each that is still waited for (early.js fills them)
export const CAME = new Map(), OPEN = new Map();
const lacks = (L, by) => { for (const q of L) { const m = q.c ? lacks(q.c, by) : by[q.m[0]]?.[q.m[1]] ? null : q.m.join(' '); if (m) return m; } return null; };
// shaped('hall', shape, M, N, L): the part's bags, from the answer when it is there, else made now
export function shaped(id, shape, M, N, L) { const d = CAME.get(id); CAME.delete(id); OPEN.delete(id); const by = { S: M, I: N, L }, miss = d && lacks(d, by); if (miss) console.warn(`shapes: ${id} asks for a material that is not there: ${miss}`); if (!d || miss) return shape(M, N, L); return d.map((q) => unpack(q, (set, name) => by[set][name])); }
