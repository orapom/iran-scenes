// The gold minarets, two at each shrine, each pair from its own sizes in plan.js: shaft, flare, gallery with its roof,
// the thin upper part and a pointed cap. Plain forms; dark diamonds on the Abbas pair; no lettering.
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, SphereGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { materials } from './mats.js';
import { metres } from './tiles.js';
import { platesMaterial } from './plates.js';
import { finial, lampMaterial } from './dome.js';
import { frontMaterials } from './front-tiles.js';
import { ABBAS, ABBAS_MINARET, HUSAYN, HUSAYN_MINARET } from './plan.js';

export const meta = {
  id: 'bayn-al-haramayn/minaret', name: { fa: 'مناره‌های طلایی دو حرم', en: 'The gold minarets of the two shrines' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 395, d: 99, h: 44 }, sources: ['plan.js'], budget: { tris: 12000 },
};

// the Husayn pair as measured on p02 and ho105-ho107: shaft, ring, scroll band's bed, four tiers of faceted stalactites, a bossed parapet,
// a gallery of small arches under a wide thin eave, the slender upper shaft and a ribbed onion cap
function detailed(T) {
  const v = (r, y) => new Vector2(r, y), geos = [], add = (g) => { const n = g.index ? g.toNonIndexed() : g; geos.push(n); }, lathe = (l, n = 64) => add(new LatheGeometry(l.map(([r, y]) => v(r, y)), n));
  const [b0, b1] = T.band, R = T.r; lathe([[R + 0.15, T.foot], [R, b0 - 0.2]]); lathe([[R, b0 - 0.2], [R + 0.09, b0 - 0.17], [R + 0.09, b0 - 0.03], [R, b0]]); lathe([[R, b0], [R, b1]]); lathe([[R, b1], [R + 0.09, b1 + 0.02], [R + 0.09, T.corbel], [R - 0.05, T.corbel]]);
  const N = 24, tiers = 4, th = (T.parapet - T.corbel) / tiers, rad = (t) => R + (T.parapetR - R) * t;
  for (let t = 0; t < tiers; t++) {      // each cell: a wedge that leans out to a point, half a cell turned in the next tier
    const P = [], y0 = T.corbel + t * th, y1 = y0 + th, r0 = rad(t / tiers), r1 = rad((t + 1) / tiers) + 0.05, da = Math.PI / N, at = (r, a, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    for (let k = 0; k < N; k++) { const a = (k + (t % 2) / 2) * 2 * da, l = at(r1 - 0.05, a - da, y1), c = at(r1 + 0.1, a, y1), r = at(r1 - 0.05, a + da, y1), lo = at(r0, a, y0), ll = at(r0 - 0.04, a - da, y0), lr = at(r0 - 0.04, a + da, y0), m = at(r1 + 0.1, a, y0 + th * 0.62), il = at(r0 - 0.1, a - da, y1), ir = at(r0 - 0.1, a + da, y1);
      P.push(...ll, ...m, ...l, ...ll, ...lo, ...m, ...lo, ...lr, ...m, ...lr, ...r, ...m, ...l, ...m, ...c, ...m, ...r, ...c, ...l, ...c, ...il, ...c, ...ir, ...il, ...c, ...r, ...ir); }
    const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); add(g);
  }
  const p = T.parapetR, g0 = T.parapet, g1 = T.gallery, e = T.eave; lathe([[p - 0.3, g0], [p + 0.1, g0], [p + 0.1, g0 + 0.1], [p, g0 + 0.12], [p, g1 - 0.1], [p + 0.08, g1 - 0.08], [p + 0.08, g1], [T.upR, g1]]);
  for (let k = 0; k < 20; k++) for (const y of [0.35, 0.7]) { const a = (k + (y > 0.5 ? 0.5 : 0)) * Math.PI / 10; add(new SphereGeometry(0.085, 8, 6).translate(Math.sin(a) * p, g0 + y * (g1 - g0), Math.cos(a) * p)); }
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; add(new BoxGeometry(0.2, e - g1, 0.16).translate(0, (e + g1) / 2, p - 0.1).rotateY(a)); for (const s of [-1, 1]) add(new BoxGeometry(0.42, 0.13, 0.1).rotateZ(s * 0.62).translate(s * 0.3, e - 0.27, p - 0.1).rotateY(a + (s < 0 ? Math.PI / 6 : 0) )); }
  lathe([[T.upR, e - 0.12], [p, e - 0.1], [T.eaveR, e - 0.05], [T.eaveR + 0.04, e], [T.eaveR, e + 0.04], [T.upR, e + 0.16]]); lathe([[T.upR, g1], [T.upR, T.neck - 0.1], [T.upR + 0.1, T.neck - 0.08], [T.upR + 0.1, T.neck]]);
  const H = T.top - T.neck, cap = [[0.84, 0], [0.97, 0.12], [1, 0.27], [0.95, 0.42], [0.8, 0.58], [0.56, 0.74], [0.3, 0.88], [0.12, 0.97], [0.07, 1]], c = new LatheGeometry(cap.map(([r, y]) => v(r * T.capR, T.neck + y * H)), 144), q = c.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = 0.94 + 0.09 * Math.abs(Math.sin(Math.atan2(q.getZ(i), q.getX(i)) * 12)); q.setX(i, q.getX(i) * k); q.setZ(i, q.getZ(i) * k); } c.computeVertexNormals(); add(c);
  add(finial(T.finial).translate(0, T.top - 0.05, 0)); return mergeGeometries(geos);
}

// dark tile on the shaft below the balcony: a ring, then rows of diamonds, each a frame round a smaller diamond (ab70). The
// photo's diamonds hold square lettering; it is left out.
function panels(T) {
  const P = [], R = T.r + 0.025, at = (a, y) => [Math.sin(a) * R, y, Math.cos(a) * R], W = 0.62, H = 1.35, tri = (...v) => { for (const q of v) P.push(...q); };
  const top = T.band[0] - 0.3, quad = (a, b, c, d) => tri(at(...a), at(...b), at(...c), at(...a), at(...c), at(...d));
  for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, b = (i + 1) * Math.PI / 24; quad([a, top - 0.7], [b, top - 0.7], [b, top], [a, top]); }
  for (let r = 0; r < T.panels; r++) for (let k = 0; k < 4; k++) {
    const a0 = (k + (r % 2) / 2) * Math.PI / 2, y0 = top - 2.3 - r * 1.55, ring = (t, s) => { const q = Math.floor(t) % 4, f = t - Math.floor(t), c = [[1, 0], [0, 1], [-1, 0], [0, -1]], u = c[q], v = c[(q + 1) % 4]; return [a0 + W * s * (u[0] + (v[0] - u[0]) * f), y0 + H * s * (u[1] + (v[1] - u[1]) * f)]; };
    for (const [s0, s1] of [[1, 0.84], [0.68, 0.5], [0.34, 0]]) for (let i = 0; i < 24; i++) quad(ring(i / 6, s0), ring((i + 1) / 6, s0), ring((i + 1) / 6, s1), ring(i / 6, s1));
  }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(P.map((v, i) => (i % 3 === 1 ? 0 : v / R)), 3)); return g;
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(); g.name = 'minarets';
  for (const [name, S, T] of [['husayn', HUSAYN, HUSAYN_MINARET], ['abbas', ABBAS, ABBAS_MINARET]]) {
    const gold = platesMaterial(ctx, `${name}-minaret`, { net: true, lamps: [[T.foot, 6, 0.3], [T.corbel, 0.7, 0.9], [T.eave, 2.6, 1.25], [T.neck, 0.5, 0.6]], shade: [[T.eave - 1.2, T.eave - 0.02], [T.corbel - 1, T.corbel - 0.02]] }).m;
    const geo = detailed(T), dark = T.panels && panels(T);
    S.minarets.forEach((k, i) => { const m = new Mesh(geo, gold); m.name = `${name}-minaret-${i}`; m.position.set(k.c[0], 0, k.c[1]); m.castShadow = m.receiveShadow = true; g.add(m); if (T.band) { const b = new Mesh(metres(new CylinderGeometry(T.r + 0.03, T.r + 0.03, T.band[1] - T.band[0], 64, 1, true), 3, 1).translate(0, (T.band[0] + T.band[1]) / 2, 0), frontMaterials().M.minaretBand); b.position.copy(m.position); b.name = `${name}-band-${i}`; g.add(b); } { const at = (q, mat, n) => { const v = new Mesh(q, mat); v.position.copy(m.position); v.name = `${name}-${n}-${i}`; g.add(v); }; at(new CylinderGeometry(T.upR + 0.25, T.upR + 0.25, T.eave - T.gallery - 0.1, 24, 1, true).translate(0, (T.eave + T.gallery) / 2, 0), lampMaterial('gallery', '#3a3020', '#2fe08a', 1.3), 'gallery-light'); at(new SphereGeometry(0.11, 10, 8).translate(0, T.top + T.finial - 0.1, 0), lampMaterial(), 'beacon'); }
      if (dark) { const d = new Mesh(dark, M.panel); d.position.copy(m.position); d.name = `${name}-panels-${i}`; g.add(d); } });
  }
  return g;
}
