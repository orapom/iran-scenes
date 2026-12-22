// The pieces of the expansion's front, each in one bay's frame (x along the front, y up, z = 0 its face, + into the building):
// the deep arch with its plain border, the panelled pier with its stepped cap, and the two galleries' fronts with raised
// frames round a sunk, carved panel (arcades-05, -22, -23). `lo`: the light cut for the far side of the court.
import { Group, Mesh } from 'three';
import { RING } from './plan.js';
import { archRing, archSoffit, block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';

export const meta = {
  id: 'masjid-al-haram/expansion-parts', name: { fa: 'طاق و پایهٔ توسعهٔ مطاف', en: 'Arch, pier and gallery front of the expansion' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 13.85, d: 1.9, h: 22 }, sources: ['places/masjid-al-haram/notes/fronts.md#relief'], budget: { tris: 1400 },
};
export const DEEP = 1.6;                                  // the arched wall's thickness: what one sees of its jambs
export const CROWN = 20.7, WIDE = 0.37;                  // the arch's crown; half its opening in bays
export const openOf = (bay) => bay * WIDE;
const RISE = 1.04;
// full haunches drawn up to a clear point (arcades-05): a round arch and a straight-sided one, mixed
export function curveOf(bay, n) { const w = openOf(bay), P = []; for (let i = 0; i <= 2 * n; i++) { const a = Math.PI * i / (2 * n), u = -Math.cos(a), k = 0.3; P.push([u * w, CROWN - RISE * w + RISE * w * ((1 - k) * Math.sin(a) + k * (1 - Math.abs(u)))]); } return P; }

const shift = (g, by) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + by); return g; };   // so that the lamps' light falls by the piers
export function arch(bay, foot, lo) {
  const cv = curveOf(bay, lo ? 7 : 14), w = openOf(bay), s = CROWN - RISE * w, L = [archSoffit(cv, foot, 0, DEEP), archRing(cv, 0.5, 0, 0.09), block(-w - 0.5, -w, foot, s, -0.09, 0), block(w, w + 0.5, foot, s, -0.09, 0)];
  if (!lo) L.push(archRing(cv.map(([x, y]) => [x * 0.985, y - 0.06]), 0.12, 0.1, 0.04));
  return shift(merge(L), bay / 2);
}
export function pier(bay, foot, lo) {
  const p = Math.min(bay * 0.2, 2.6) / 2, i = p * 0.56, o = -0.14, L = [block(-p, p, 0, foot, 0.06, DEEP + 0.05)];
  for (const [a, b] of [[-p, -i], [i, p]]) L.push(block(a, b, 0.7, foot - 0.9, o, 0.06));
  L.push(block(-i, i, 0.7, 2.0, o, 0.06), block(-i, i, foot - 2.0, foot - 0.9, o, 0.06), block(-i, i, 5.2, 6.1, o, 0.06));
  if (!lo) L.push(block(-i + 0.16, i - 0.16, 2.2, 5.0, -0.02, 0.06), block(-i + 0.16, i - 0.16, 6.3, foot - 2.2, -0.02, 0.06));
  // the cap: three steps out, the middle one a row of small brackets, up to the foot of the arch's jambs
  const c = bay * (0.5 - WIDE) + 0.02; L.push(block(-p - 0.06, p + 0.06, foot - 0.9, foot - 0.72, o - 0.06, DEEP + 0.1), block(-c, c, foot - 0.3, foot + 0.08, o - 0.2, DEEP + 0.1), block(-p - 0.02, p + 0.02, foot - 0.72, foot - 0.3, o, DEEP));
  if (!lo) for (let k = 0; k < 9; k++) { const x = -p - 0.1 + (k + 0.5) * (2 * p + 0.2) / 9; L.push(block(x - 0.09, x + 0.09, foot - 0.7, foot - 0.3, o - 0.17, o), block(x - 0.05, x + 0.05, foot - 0.8, foot - 0.7, o - 0.1, o)); }
  return merge(L);
}
export const pierFoot = (bay) => { const p = Math.min(bay * 0.2, 2.6) / 2; return block(-p - 0.08, p + 0.08, 0, 0.7, -0.24, DEEP + 0.12); };
// what stands out of a gallery's front inside one opening: end stiles, a middle joint cover, the raised border of the panel
export function frontFrame(bay, y0, y1, z, lo) {
  const w = bay * 0.5 - Math.min(bay * 0.2, 2.6) / 2, t = 0.09, L = []; for (const s of [-1, 1]) L.push(block(Math.min(s * w, s * (w - 0.55)), Math.max(s * w, s * (w - 0.55)), y0, y1, z - 0.1, z + 0.05));
  if (!lo) { const a = w - 0.75, b0 = y0 + 0.14, b1 = y1 - 0.14; L.push(block(-a, a, b0, b0 + t, z - 0.05, z), block(-a, a, b1 - t, b1, z - 0.05, z), block(-a, -a + t, b0, b1, z - 0.05, z), block(a - t, a, b0, b1, z - 0.05, z)); }
  return merge(L);
}
// on its own: one bay
export function build(M) {
  const A = arcadeMats(M), G = new Group(), bay = RING.bay; G.name = 'expansion-parts';
  for (const [g, m, x] of [[arch(bay, 11.2), A.white, 0], [pier(bay, 11.2), A.white, -bay / 2], [pier(bay, 11.2), A.white, bay / 2], [pierFoot(bay), A.granite, -bay / 2], [pierFoot(bay), A.granite, bay / 2], [frontFrame(bay, 11.6, 12.9, 0.85), A.white, 0]]) { const o = new Mesh(g, m); o.position.x = x; G.add(o); }
  return G;
}
