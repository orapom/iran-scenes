// The face of Bab al-Shuhada, the plaza's main gate to the Husayn shrine (ho127 by day, ho135 straight on, p04 at night): two piers of pale medallion
// strips with a tall hollow niche between them; the field standing back under two rows of small niches; the great arch with its stalactite half-vault,
// the pointed glass with two crossing bars, the ochre band, the name band; the lit hall below. gate.js builds the block, the hall and the sign.
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, Mesh, Path, Shape, TubeGeometry, Vector3 } from 'three';
import { arch, box, fitPlane, join, plane, rect, sheet, slab } from './front-geo.js';
import { husaynTiles } from './husayn-tiles.js';
import { curve } from './front-geo.js';
import { rimmed } from './niche.js';

export const meta = {
  id: 'bayn-al-haramayn/shuhada', name: { fa: 'نمای باب‌الشهدا', en: 'Face of Bab al-Shuhada' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 11.8, d: 8, h: 9.8 }, sources: ['plans/husayn-gates.md', 'NOTES.md#gates', 'refs ho127, ho135, p02, p04'], budget: { tris: 16000 },
};
export const TOP = 9.75, NICHE = { w: 0.62, y0: 1.0, y1: 8.45 };      // top of the field; the piers' niches
const ROPE = 0.08, STRIP = 0.68, BACK = 0.45, DEEP = 1.75;             // m: rope edging, medallion strip, how far the field stands back, the half-vault's depth

// where the parts of a pier stand, from the opening outwards; iw: the opening's width, w: the block's
export function pier(iw, w) { const x = iw / 2, mid = w / 2 - x - 4 * ROPE - 2 * STRIP; return { ropes: [x + ROPE / 2, x + ROPE * 1.5 + STRIP, x + ROPE * 2.5 + STRIP + mid, w / 2 - ROPE / 2], strips: [x + ROPE + STRIP / 2, w / 2 - ROPE - STRIP / 2], mid, at: x + 2 * ROPE + STRIP + mid / 2 }; }
// a path at x: the niches cut into the block
export const nicheHole = (x) => { const { w, y0, y1 } = NICHE, r = w / 2, P = new Path(); P.moveTo(x - r, y0); P.lineTo(x + r, y0); P.lineTo(x + r, y1 - 0.45); P.quadraticCurveTo(x + r, y1 - 0.18, x, y1); P.quadraticCurveTo(x - r, y1 - 0.18, x - r, y1 - 0.45); P.closePath(); return P; };
// a row of small pointed niches between x0 and x1 standing out from the field
function cells(W, n, y, h, z, d) { const c = W / n, S = rect(new Shape(), -W / 2, W / 2, y, y + h), H = []; for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * c, r = c * 0.38, P = new Path(); P.moveTo(x - r, y + 0.001); P.lineTo(x + r, y + 0.001); P.lineTo(x + r, y + h * 0.42); P.quadraticCurveTo(x + r * 0.9, y + h * 0.74, x, y + h * 0.88); P.quadraticCurveTo(x - r * 0.9, y + h * 0.74, x - r, y + h * 0.42); P.closePath(); H.push(P); } return slab(S, H, d, z, 3); }

// add(geometry, material): the gate's own collector; iw, top: the great opening; dh: the door's height; O: the block's face
export function shuhada(add, { iw, top, dh, w, O }) {
  const M = husaynTiles(), Z = O - BACK, aw = iw - 0.45, q = pier(iw, w), both = (f) => { f(-1); f(1); }, y0 = 0.8, H = TOP - y0;
  // piers
  both((s) => {
    for (const x of q.strips) add(plane(STRIP, H, s * x, y0 + H / 2, O + 0.03), M.medal);
    for (const x of q.ropes) add(box(ROPE, H, 0.09, s * x, y0 + H / 2, O + 0.02), M.chevron);
    add(slab(nicheShape(0.14), [nicheHole(0)], 0.05, O).translate(s * q.at, 0, 0), M.chevron); add(slab(nicheShape(0.44), [nicheShape(0.14)], 0.02, O).translate(s * q.at, 0, 0), M.cloud);
    add(sheet(new Shape(nicheHole(0).getPoints(6)), [], O - 0.38).translate(s * q.at, 0, 0), M.niche);
    add(plane(q.mid - 0.12, 0.78, s * q.at, TOP - 0.44, O + 0.03), M.field); add(new CylinderGeometry(0.27, 0.27, 0.03, 16).rotateX(Math.PI / 2).translate(s * q.at, TOP - 0.44, O + 0.03), M.cloud); add(box(q.mid, ROPE, 0.06, s * q.at, TOP - 0.88, O + 0.02), M.chevron);
  });
  // the returns of the block: a medallion strip at the corner and a pointed panel behind it
  both((s) => { const side = (geo) => geo.rotateY(s * Math.PI / 2).translate(s * (w / 2 + 0.015), 0, 0), at = -s * (O - 1.45), P = (d, K) => arch(new K(), 0.8 + d, 1.4 - d / 2, 8.4 + d * 0.6);
    add(side(plane(0.62, H, -s * (O - 0.42), y0 + H / 2, 0)), M.medal); for (const d of [0.07, 0.77]) add(side(box(0.07, H, 0.04, -s * (O - d), y0 + H / 2, 0)), M.chevron);
    add(side(slab(P(0.14, Shape), [P(0, Path)], 0.03).translate(at, 0, 0)), M.chevron); add(side(sheet(P(0, Shape), [], 0.01).translate(at, 0, 0)), M.floral); });
  // the field, standing back, and the two rows of small niches over it
  add(slab(rect(new Shape(), -iw / 2, iw / 2, 5.2, TOP), [arch(new Path(), aw, 5.201, top)], 0.14, Z - 0.14), M.field);
  add(slab(arch(new Shape(), aw + 0.14, 5.2, top + 0.09), [arch(new Path(), aw, 5.201, top)], 0.07, Z), M.chevron); add(slab(arch(new Shape(), aw + 0.5, 5.2, top + 0.24), [arch(new Path(), aw + 0.36, 5.201, top + 0.17)], 0.02, Z), M.trim);
  add(box(iw, 0.05, 0.5, 0, top + 0.02 + 0.06, O - 0.3), M.chevron); add(box(iw, TOP - top - 0.1, 0.04, 0, (TOP + top) / 2 + 0.04, Z + 0.03), M.floral);
  add(cells(iw, 15, top + 0.1, 0.27, Z + 0.05, 0.12), M.field); add(cells(iw, 13, top + 0.36, 0.24, Z + 0.17, 0.12), M.field); add(box(iw, 0.24, 0.04, 0, top + 0.48, Z + 0.13), M.floral);
  both((s) => { for (const [r, a, b] of [[0.42, 0, 0], [0.24, 0.3, 0.12], [0.24, -0.3, 0.12], [0.24, 0.26, -0.18], [0.24, -0.26, -0.18]]) add(new CylinderGeometry(r, r, 0.03, 14).rotateX(Math.PI / 2).translate(s * (iw / 2 - 0.75) + a, 8.35 + b, Z + 0.015), M.cloud); });      // the ochre clouds
  // the half-vault, and in it the glass on its ledge
  add(rimmed({ W: aw + 0.04, D: DEEP, zs: curve(aw, top).s, zt: top + 0.02, start: 5.25, tiers: 7, cell: 0.6, phi: 6, psi: 3 }).translate(0, 0, Z - 0.1), M.vault);
  const gz = Z - 1.2, gw = 3.6, g0 = 5.82, g1 = 7.95, G = (d) => { const S = new (d ? Shape : Path)(), r = gw / 2 + d; S.moveTo(-r, g0 - d); S.lineTo(r, g0 - d); S.lineTo(r, g0 + 0.35); S.bezierCurveTo(r, g0 + 1.15, r * 0.6, g1 - 0.42, 0, g1 + d); S.bezierCurveTo(-r * 0.6, g1 - 0.42, -r, g0 + 1.15, -r, g0 + 0.35); S.closePath(); return S; };
  add(slab(G(0.16), [G(0)], 0.16, gz - 0.02), M.chevron); add(slab(G(0.1), [G(0)], 0.2, gz - 0.02), M.trim); add(sheet(new Shape(G(0).getPoints(10)), [], gz), M.glass);
  both((s) => add(new TubeGeometry(new CatmullRomCurve3([[0.1, 0], [0.16, 0.5], [0.45, 1.0], [0.95, 1.36], [1.3, 1.45]].map(([x, y]) => new Vector3(s * x, g0 + y, gz + 0.05))), 12, 0.035, 5), M.trim));
  add(box(iw, 0.1, DEEP + 0.1, 0, 5.2, Z - DEEP / 2), M.field); add(plane(gw + 0.4, 0.52, 0, 5.52, gz + 0.12), M.chain); add(box(gw + 0.4, 0.52, 0.3, 0, 5.52, gz - 0.05), M.field);
  // the name band and the green lintel under it
  add(fitPlane(iw, 1.0, 0, 4.7, Z + 0.06), M.lintel); add(box(iw, 1.0, 0.3, 0, 4.7, Z - 0.1), M.field); add(box(iw, 0.06, 0.12, 0, 5.22, Z + 0.04), M.chevron); add(box(iw, 0.1, 0.5, 0, dh, Z - 0.1), M.field); add(box(iw, 0.035, 0.05, 0, dh + 0.07, Z + 0.09), M.line);
  add(plane(iw - 0.3, 3, 0, 0, 0).rotateX(-Math.PI / 2).translate(0, 0.045, O + 1.3), M.mat);      // the dark mat before the hall
}
function nicheShape(d) { const { w, y0, y1 } = NICHE, r = w / 2 + d / 2, S = new Shape(); S.moveTo(-r, y0 - d / 2); S.lineTo(r, y0 - d / 2); S.lineTo(r, y1 - 0.45); S.quadraticCurveTo(r, y1 - 0.18, 0, y1 + d * 0.7); S.quadraticCurveTo(-r, y1 - 0.18, -r, y1 - 0.45); S.closePath(); return S; }

// the light white-legged canopy with a blue edge that stands before the gate (p02, ho144, p42); returns [geometry, material] pairs and its posts
export function awning(O) {
  const M = husaynTiles(), W = 7.4, D = 2.6, z = O + 6, h = 3.05, legs = [-1, 1].flatMap((s) => [-1, 1].map((q) => [s * (W / 2 - 0.1), z + q * (D / 2 - 0.1)]));
  return { legs, parts: [[join([box(W, 0.06, D, 0, h + 0.3, z), ...legs.map(([x, y]) => box(0.09, h, 0.09, x, h / 2, y))]), M.white], [join([[W, 0.05, 0, D / 2], [W, 0.05, 0, -D / 2], [0.05, D, W / 2, 0], [0.05, D, -W / 2, 0]].map(([a, b, x, y]) => box(a, 0.36, b, x, h + 0.12, z + y))), M.blue]] };
}
// the two arches one sees through at the back of the hall while the passage is not drawn: [geometry, material] pairs, hz: the hall's back wall
export function through(hz, ow, ot) {
  const M = husaynTiles(), d = 2.4; return [[join([box(0.1, ot + 0.6, d, -ow / 2 - 0.3, ot / 2, hz - d / 2), box(0.1, ot + 0.6, d, ow / 2 + 0.3, ot / 2, hz - d / 2), box(ow + 0.7, 0.1, d, 0, ot + 0.2, hz - d / 2)]), M.inner], [box(ow + 0.7, 0.05, d, 0, 0.03, hz - d / 2), M.marble], [fitPlane(ow + 0.7, ot + 0.3, 0, ot / 2 + 0.05, hz - d), M.vista]];
}
export function build() {
  const g = new Group(), O = 2.2, add = (geo, m) => g.add(new Mesh(geo, m)); shuhada(add, { iw: 5.95, top: 9.15, dh: 4.15, w: 11.8, O });
  const q = pier(5.95, 11.8); add(slab(rect(new Shape(), -5.9, 5.9, 0, 10.9), [rect(new Path(), -2.975, 2.975, 0.001, TOP), nicheHole(q.at), nicheHole(-q.at)], 2.7, -0.5), husaynTiles().field); for (const [a, m] of awning(O).parts) add(a, m); add(new BoxGeometry(6, 0.02, 3).translate(0, 0, 0), husaynTiles().marble); return g;
}
