// The ceilings' real depth, one bay at a time, hung under the flat drawn ceiling: the King Fahd coffers between their
// cornice and beams with a shell in each (halls-11, -21, -23), the older halls' lit trays with their tubes (halls-03, -75) and
// the third expansion's stepped, gilt-lined cornice round a field of stars (halls-64, -69). Top at y = 0, hanging down.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { box, merge } from './geo.js';
import { flag } from './arcade.js';

export const meta = {
  id: 'masjid-al-haram/halls-coffer', name: { fa: 'قاب‌بندی سقف شبستان‌ها', en: 'Coffered ceilings of the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 6.7, d: 6.7, h: 0.8 }, sources: ['places/masjid-al-haram/notes/halls2.md#ceilings'], budget: { tris: 700 },
};
export const BAYS = { fahd: 20 / 3, first: 5.6, north: [12, 10.2] };
function maker(P) {
  const pos = [], nor = [], uv = [];
  const tri = (a, b, c, n, ua, ub, uc) => { const x = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (x * n[0] + y * n[1] + z * n[2] < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; } for (const [p, u] of [[a, ua], [b, ub], [c, uc]]) { pos.push(...p); nor.push(...n); uv.push(...u); } };
  const quad = (p, n, u) => { tri(p[0], p[1], p[2], n, u[0], u[1], u[2]); tri(p[0], p[2], p[3], n, u[0], u[2], u[3]); }, plan = ([x, , z]) => [x / P + 0.5, z / P + 0.5];
  return {
    // looking up at y between two rectangles about (cx, cz), of half sizes a (outer) and b (inner)
    under(cx, cz, a, b, y, f) { for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], v = (k, r) => [cx + C[k][0] * r[0], y, cz + C[k][1] * r[1]], p = [v(i, a), v(j, a), v(j, b), v(i, b)]; quad(p, [0, -1, 0], f === undefined ? p.map(plan) : p.map(() => [f, 0])); } },
    // the four sides of a well, from y0 up to y1, facing its middle; `f` the frieze's row, or a flag
    well(cx, cz, r, y0, y1, f = 20) { const s = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (const [a, b] of s) { const w = a ? r[1] : r[0], d = a ? r[0] : r[1], at = (t, y) => (a ? [cx + a * d, y, cz + t * w] : [cx + t * w, y, cz + b * d]); quad([at(-1, y0), at(1, y0), at(1, y1), at(-1, y1)], [-a, 0, -b], f < 0 ? [[f, 0], [f, 0], [f, 0], [f, 0]] : [[f, 0], [f + 2 * w, 0], [f + 2 * w, 1], [f, 1]]); } },
    shell(cx, cz, r, y, n = 16) { const c = [cx, y - 0.07, cz], at = (i) => { const a = i / (n * 2) * 6.28319, k = i % 2 ? 0.93 : 1; return [cx + Math.cos(a) * r * k, y + (i % 2 ? 0.02 : -0.05), cz + Math.sin(a) * r * k]; }; for (let i = 0; i < n * 2; i++) { const p = at(i), q = at(i + 1), m = (i + 0.5) / (n * 2) * 6.28319, s = i % 2 ? -0.45 : 0.45, l = 1 / Math.hypot(1, s); tri(c, p, q, [-Math.sin(m) * s * l, -l, Math.cos(m) * s * l], [-1, 0], [-1, 0], [-1, 0]); } },
    geo() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; },
  };
}
function fahd() {
  const m = maker(BAYS.fahd), s = (r) => [r, r];
  m.under(0, 0, s(2.82), s(2.56), -0.78, -1); m.well(0, 0, s(2.56), -0.78, -0.5); m.under(0, 0, s(2.56), s(2.4), -0.5, -1); m.well(0, 0, s(2.4), -0.5, -0.4, -1);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = a * 1.42, z = b * 1.42; m.well(x, z, s(0.97), -0.4, -0.2); m.under(x, z, s(0.97), s(0.79), -0.2); m.well(x, z, s(0.79), -0.2, 0, -1); m.shell(x, z, 0.48, -0.06); }
  // the beams: a cross, and the rim outside the coffers
  m.under(0, 0, s(2.4), s(2.39), -0.4, -1); for (const v of [0, 1]) { const r = v ? [0.45, 2.39] : [2.39, 0.45]; m.under(0, 0, r, [v ? 0 : 0.001, v ? 0.001 : 0], v ? -0.4 : -0.401); }
  const star = []; for (const a of [0, Math.PI / 4]) star.push(flag(box(0.6, 0.07, 0.6, 0, -0.43, 0).rotateY(a), -1)); star.push(flag(box(0.26, 0.12, 0.26, 0, -0.5, 0).rotateY(0.4), -1));
  return merge([m.geo(), ...star]);
}
function first() {
  const m = maker(BAYS.first), s = (r) => [r, r], tubes = [];
  m.under(0, 0, s(2.44), s(2.12), -0.72, -1); m.well(0, 0, s(2.12), -0.72, -0.5, -1); m.under(0, 0, s(2.12), s(1.72), -0.5); m.well(0, 0, s(1.72), -0.5, 0, -1);
  for (let i = 0; i < 4; i++) for (const q of [-0.72, 0.72]) tubes.push(flag(box(1.3, 0.07, 0.07, q, -0.2, 1.6).rotateY(i * Math.PI / 2), -5));
  return merge([m.geo(), ...tubes]);
}
function north() {   // sides stretch with the bay: 12 m across, 10.2 m along the nave
  const m = maker(1), [w, d] = [6, 5.1], r = (k) => [w - k, d - k];
  m.under(0, 0, r(0.4), r(0.85), -1.0, -1); m.well(0, 0, r(0.85), -1.0, -0.78); m.under(0, 0, r(0.85), r(0.95), -0.78, -3); m.well(0, 0, r(0.95), -0.78, -0.68, -3);
  m.under(0, 0, r(0.95), r(1.35), -0.68, -1); m.well(0, 0, r(1.35), -0.68, -0.4); m.under(0, 0, r(1.35), r(1.42), -0.4, -3); m.well(0, 0, r(1.42), -0.4, -0.3, -1); m.under(0, 0, r(1.42), r(1.62), -0.3, -1); m.well(0, 0, r(1.62), -0.3, 0, -1);
  return m.geo();
}
export const parts = () => ({ cofFahd: fahd(), cofFirst: first(), cofNorth: north() });
export function build({ M } = {}) { const G = new Group(), P = parts(); Object.values(P).forEach((g, i) => { const o = new Mesh(g, M?.plaster); o.position.set((i - 1) * 9, 4, 0); G.add(o); }); return G; }
