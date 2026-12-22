// The shapes both shrine fronts are cut from: pointed and flat-headed openings, slabs with holes, boxes with uvs in metres, small stalactite tiers.
import { BoxGeometry, ExtrudeGeometry, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = { id: 'bayn-al-haramayn/front-geo', name: { fa: 'شکل‌های پایهٔ نما', en: 'Basic shapes of the fronts' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md#front'], budget: { tris: 0 } };

export const curve = (w, y1) => ({ r: w / 2, s: y1 - w * 0.56 });
export function arch(P, w, y0, y1) {      // a softly pointed arch
  const { r, s } = curve(w, y1); P.moveTo(-r, y0); P.lineTo(r, y0); P.lineTo(r, s); P.bezierCurveTo(r, s + w * 0.3, r * 0.5, y1 - w * 0.07, 0, y1); P.bezierCurveTo(-r * 0.5, y1 - w * 0.07, -r, s + w * 0.3, -r, s); P.closePath(); return P;
}
// a low pointed head on a straight sill, for windows wider than high
export const lowArch = (P, w, y0, y1) => { const r = w / 2, h = y1 - y0; P.moveTo(-r, y0); P.lineTo(r, y0); P.bezierCurveTo(r, y0 + h * 0.62, r * 0.5, y1 - w * 0.05, 0, y1); P.bezierCurveTo(-r * 0.5, y1 - w * 0.05, -r, y0 + h * 0.62, -r, y0); P.closePath(); return P; };
export const rect = (P, x0, x1, y0, y1) => { P.moveTo(x0, y0); P.lineTo(x1, y0); P.lineTo(x1, y1); P.lineTo(x0, y1); P.closePath(); return P; };
export const flatArch = (P, w, y1, c = 0.55) => { const r = w / 2; P.moveTo(-r, 0); P.lineTo(r, 0); P.lineTo(r, y1 - c); P.quadraticCurveTo(r, y1, r - c, y1); P.lineTo(-r + c, y1); P.quadraticCurveTo(-r, y1, -r, y1 - c); P.closePath(); return P; };
// the ground-floor openings of the Husayn front: shoulders rounded in, a small step, and a flat head (p04)
export const stepArch = (P, w, y1, c = 0.44, d = 0.24) => { const r = w / 2; P.moveTo(-r, 0); P.lineTo(r, 0); P.lineTo(r, y1 - d - c); P.quadraticCurveTo(r, y1 - d, r - c, y1 - d); P.lineTo(r - c, y1); P.lineTo(c - r, y1); P.lineTo(c - r, y1 - d); P.quadraticCurveTo(-r, y1 - d, -r, y1 - d - c); P.closePath(); return P; };
export const hole = (P, w, y0, y1, flat) => (flat ? rect(P, -w / 2, w / 2, y0 + 0.001, y1) : arch(P, w, y0, y1));
export const slab = (s, holes, depth, z = 0, seg = 9) => { s.holes = holes; return new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg }).translate(0, 0, z); };
export const sheet = (s, holes, z) => { s.holes = holes; return new ShapeGeometry(s, 12).translate(0, 0, z); };
export const scaleUV = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
export const box = (w, h, d, x, y, z) => { const g = new BoxGeometry(w, h, d), u = g.attributes.uv; for (let i = 0; i < 24; i++) { const f = i >> 2; u.setXY(i, u.getX(i) * (f < 2 ? d : w), u.getY(i) * (f === 2 || f === 3 ? d : h)); } return g.translate(x, y, z); };      // uv in metres on every face
export const fitPlane = (w, h, x, y, z) => new PlaneGeometry(w, h).translate(x, y, z);      // uv 0..1: the drawing once over the whole
export const plane = (w, h, x, y, z) => scaleUV(new PlaneGeometry(w, h), w, h).translate(x, y, z);
export const join = (l) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));

// a stalactite hood: tiers of small pointed cells filling the arch's head, each deeper tier hanging lower
export function hood(w, y1, tiers, drop, z0, dz) {
  const { r, s } = curve(w, y1), out = [];
  for (let t = 0; t < tiers; t++) {
    const y = y1 - w * 0.16 - drop * (t + 1) / tiers, n = 6 + t * 2, cw = w / n, S = new Shape(), low = Math.max(y, s);
    // half width of the arch at height y, found by walking the curve
    let hw = r; if (y > s) for (let i = 0; i <= 60; i++) { const k = i / 60, a = 1 - k, Y = a ** 3 * s + 3 * a * a * k * (s + w * 0.3) + 3 * a * k * k * (y1 - w * 0.07) + k ** 3 * y1; if (Y >= y) { hw = a ** 3 * r + 3 * a * a * k * r + 3 * a * k * k * r * 0.5; break; } }
    const N = Math.max(2, Math.round(2 * hw / cw)), c = 2 * hw / N; S.moveTo(-hw, low === y ? y : y); for (let i = 0; i < N; i++) { const X = -hw + i * c; S.lineTo(X + c * 0.12, y); S.quadraticCurveTo(X + c * 0.2, y + c * 0.5, X + c / 2, y + c * 0.72); S.quadraticCurveTo(X + c * 0.8, y + c * 0.5, X + c * 0.88, y); S.lineTo(X + c, y); }
    if (y < s) S.lineTo(r, s);
    for (let i = 0; i <= 14; i++) { const k = i / 14, a = 1 - k, X = a ** 3 * r + 3 * a * a * k * r + 3 * a * k * k * r * 0.5, Y = a ** 3 * s + 3 * a * a * k * (s + w * 0.3) + 3 * a * k * k * (y1 - w * 0.07) + k ** 3 * y1; if (Y > y) S.lineTo(X, Y); }
    for (let i = 14; i >= 0; i--) { const k = i / 14, a = 1 - k, X = a ** 3 * r + 3 * a * a * k * r + 3 * a * k * k * r * 0.5, Y = a ** 3 * s + 3 * a * a * k * (s + w * 0.3) + 3 * a * k * k * (y1 - w * 0.07) + k ** 3 * y1; if (Y > y) S.lineTo(-X, Y); }
    if (y < s) S.lineTo(-r, s); S.closePath(); out.push(slab(S, [], dz, z0 - (t + 1) * dz, 2));
  }
  return out;
}

