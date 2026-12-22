// The Ottoman arcade's single pieces, each in its own frame at true size: the shaft with its base and flared capital, the
// granite pedestal, the masonry pier, the trefoil merlons, the shallow pointed dome with its finial, the plastered vault and the
// lamp under it (arcades-02, -03, -04, -07, -08, -09).
import { BufferGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, PlaneGeometry, Shape, SphereGeometry, TorusGeometry } from 'three';
import { block, merge, turned } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';

export const meta = {
  id: 'masjid-al-haram/ottoman-parts', name: { fa: 'ستون و گنبد رواق عثمانی', en: 'Column, pier and dome of the Ottoman arcade' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 4.6, d: 4.6, h: 12.6 }, sources: ['places/masjid-al-haram/notes/arcades.md#ottoman-arcade'], budget: { tris: 1500 },
};
export const PED = 1.35;   // the granite pedestals set under the columns when the floor was lowered

// base mouldings, a shaft drawn in upward with a gilt band under the capital, and the capital flaring to a square slab
export const column = (spring) => merge([
  turned([[0.36, PED], [0.36, PED + 0.12], [0.31, PED + 0.17], [0.34, PED + 0.26], [0.27, PED + 0.42], [0.255, PED + 0.5], [0.215, spring - 0.72], [0.25, spring - 0.68], [0.215, spring - 0.62], [0.25, spring - 0.5], [0.36, spring - 0.22], [0.4, spring - 0.14]], 10),
  block(-0.41, 0.41, spring - 0.16, spring, -0.41, 0.41)]);
export const pedestal = () => merge([block(-0.46, 0.46, 0, PED - 0.14, -0.46, 0.46), block(-0.53, 0.53, PED - 0.14, PED, -0.53, 0.53), block(-0.52, 0.52, 0, 0.12, -0.52, 0.52)]);
// the light cuts of these for the far side of the court
export const columnFar = (spring) => turned([[0.34, PED], [0.27, PED + 0.45], [0.215, spring - 0.7], [0.4, spring - 0.15], [0.44, spring]], 6);
export const pedestalFar = () => block(-0.48, 0.48, 0, PED, -0.48, 0.48);
export function merlonsFar(bay, n = 7, h = 0.95) {   // flat leaves, seen from both sides
  const w = bay / n, pos = [], nor = [], uv = [], half = [[0.47, 0], [0.45, 0.38], [0.18, 0.49], [0.3, 0.66], [0, 1]];
  for (let k = 0; k < n; k++) { const x0 = -bay / 2 + (k + 0.5) * w; for (const z of [-1, 1]) for (let i = 0; i < 4; i++) { const [a, y0] = half[i], [b, y1] = half[i + 1], Q = [[-a, y0], [a, y0], [b, y1], [-a, y0], [b, y1], [-b, y1]].slice(0, b ? 6 : 3); if (z < 0) for (let j = 0; j < Q.length; j += 3) Q.splice(j, 3, Q[j], Q[j + 2], Q[j + 1]); for (const [x, y] of Q) { pos.push(x0 + x * w, y * h, z * 0.06); nor.push(0, 0, z); uv.push(x0 + x * w, y * h); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export const finialFar = () => turned([[0.1, 0], [0.08, 0.4], [0, 0.75]], 3);
export const lampFar = (drop) => ({ metal: block(-0.02, 0.02, 0, drop + 0.3, -0.02, 0.02), glass: new CylinderGeometry(0.5, 0.42, 0.24, 6, 1).translate(0, -0.03, 0) });
export const pier = (top) => merge([block(-0.46, 0.46, PED, top, -0.42, 0.42)]);
export const pierFoot = () => merge([block(-0.54, 0.54, 0, PED + 0.1, -0.52, 0.52), block(-0.6, 0.6, PED - 0.02, PED + 0.12, -0.58, 0.58)]);

// one bay's row of merlons: a broad foot, a waist, a leaf drawn up to a point (arcades-05)
export function merlons(bay, n = 7, h = 0.95, t = 0.2) {
  const w = bay / n, half = [[0.47, 0], [0.47, 0.3], [0.42, 0.4], [0.3, 0.47], [0.17, 0.49], [0.27, 0.57], [0.31, 0.66], [0.25, 0.75], [0.12, 0.83], [0.05, 0.92]], L = [];
  for (let k = 0; k < n; k++) {
    const s = new Shape(), x0 = -bay / 2 + (k + 0.5) * w; half.forEach(([x, y], i) => (i ? s.lineTo(x0 + x * w, y * h) : s.moveTo(x0 + x * w, y * h))); s.lineTo(x0, h);
    for (let i = half.length - 1; i >= 0; i--) s.lineTo(x0 - half[i][0] * w, half[i][1] * h);
    L.push(new ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2));
  }
  return merge(L);
}
// the dome: a shallow swelling cap drawn up to a point, on a low ring
export const dome = (r, seg = 16, skip = 1) => turned([[1.0, -0.12], [1.0, 0.1], [0.96, 0.32], [0.85, 0.57], [0.66, 0.8], [0.42, 0.98], [0.19, 1.1], [0, 1.2]].filter((_, i) => skip === 1 || i === 7 || i % skip === 1).map(([a, b]) => [a * r, b * r * 0.76]), seg);
export const finial = () => merge([turned([[0.09, 0], [0.05, 0.1], [0.12, 0.22], [0.05, 0.32], [0.08, 0.42], [0, 0.52]], 5), new TorusGeometry(0.11, 0.03, 3, 7, Math.PI * 1.5).rotateZ(Math.PI * 0.75).translate(0, 0.62, 0)]);

// the plastered vault over one bay, seen from below: part of a sphere through the four springings
export function vault(w, d, spring, crown, n = 8) {
  const g = new PlaneGeometry(w, d, n, n).rotateX(Math.PI / 2), p = g.attributes.position, c = (w * w + d * d) / 4, h = crown - spring, R = (c + h * h) / (2 * h);
  for (let i = 0; i < p.count; i++) p.setY(i, crown - R + Math.sqrt(Math.max(0, R * R - p.getX(i) ** 2 - p.getZ(i) ** 2)));
  g.computeVertexNormals(); return g;
}
// a ring of six glass bells round a boss on a thin rod
export function lamp(drop) {
  const rod = new CylinderGeometry(0.018, 0.018, drop, 4).translate(0, drop / 2 + 0.3, 0), boss = turned([[0, -0.15], [0.12, 0], [0.16, 0.12], [0.05, 0.3], [0, 0.3]], 6), ring = new TorusGeometry(0.42, 0.02, 3, 12).rotateX(Math.PI / 2).translate(0, 0.1, 0), bells = [];
  for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; bells.push(new SphereGeometry(0.12, 9, 6).scale(1, 1.2, 1).translate(Math.cos(a) * 0.42, -0.03, Math.sin(a) * 0.42)); }
  return { metal: merge([rod, boss, ring]), glass: merge(bells) };
}
// where the tie rods run between two columns
export const tie = (len, y, far) => merge(far ? [block(-len / 2, len / 2, y, y + 0.12, -0.06, 0.06)] : [block(-len / 2, len / 2, y, y + 0.12, -0.06, 0.06), block(-len / 2, len / 2, y - 0.62, y - 0.55, -0.035, 0.035)]);
export function disc(r, seg = 20) {   // a flat roundel facing the court
  const pos = [], nor = [], uv = []; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2; for (const [x, y] of [[0, 0], [Math.cos(b), Math.sin(b)], [Math.cos(a), Math.sin(a)]]) { pos.push(x * r, y * r, 0); nor.push(0, 0, -1); uv.push(0.5 - x / 2, 0.5 + y / 2); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}

// on its own: one column on its pedestal, one pier, a dome with its finial, a lamp
export function build(M) {
  const A = arcadeMats(M), G = new Group(), L = lamp(1), add = (g, m, x, y = 0) => { const o = new Mesh(g, m); o.position.set(x, y, 0); G.add(o); }; G.name = 'ottoman-parts';
  add(column(5.45), A.column, 0); add(pedestal(), A.granite, 0); add(pier(5.45), A.brick, 2); add(pierFoot(), A.granite, 2); add(dome(2.2), A.dome, 6, 0.3); add(finial(), M.brass, 6, 2.25); add(L.metal, M.brass, 9.5, 1); add(L.glass, A.lamp, 9.5, 1);
  return G;
}
