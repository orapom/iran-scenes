// The Dome of Soltaniyeh: its measured plan, and the small geometry helpers every part uses.
// Frame: metres; the ground at the building's foot is y = 0, the hall's middle the origin, +z the north front (the one
// the classic photo looks at), so +x is west, -x east, -z south. Face k of the octagon looks along the angle k * 45
// degrees from +z toward +x: 0 north, 2 west, 4 south, 6 east.
// Published: outer side of the octagon about 17 m, hall about 25.6 m across, walls about 7 m thick, apex about 48.5 m,
// burial chapel 17.6 x 7.8 m and 16 m high, minarets 2.4 m across. The levels between are read off the published
// section and the classic photo (eye level with the building's foot). The classic photo stands at the citadel's north wall:
// OpenStreetMap's wall is about 280 m from the dome on that bearing, and the photo's ratio of the front's width to the
// whole width (0.43) fits about 290 m.
import { BufferGeometry, Float32BufferAttribute, Shape, Path, ExtrudeGeometry, CylinderGeometry, BoxGeometry, Matrix4, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const T8 = Math.tan(Math.PI / 8), C8 = Math.cos(Math.PI / 8);
export const ROT = 2.7 * Math.PI / 180;       // the building's turn against the classic view
export const A = 20.2;                        // apothem of the outside faces
export const H8 = A * T8;                     // half a side of the octagon (8.37)
export const NX = 16.1;                       // the north front's half width: it runs past the octagon, its corners cut
export const HG = 17.9;                       // the gallery's floor, the top of the lower storeys
export const AG = 20.1;                       // apothem of the gallery's face
export const GT = 1.4, CORR = 3.4;            // the gallery's front wall and its corridor
export const ACORE = AG - GT - CORR;
export const HC = 24.8, HM = 26.35, HR = 26.8; // the muqarnas cornice's foot and top, the roof
export const DOME = { r: 13.7, y0: 29.8, y1: 31.9, h: 16.7 };   // tile band y0..y1, then the pointed profile
DOME.top = DOME.y1 + DOME.h;
const DE = 0.62, DR = 1 + DE, DTOP = Math.acos(DE / DR), DHU = DR * Math.sin(DTOP);
// the dome's outline at fraction t (0 foot .. 1 apex) of the arc: [radius, height]
export function domeAt(t, r = DOME.r, y1 = DOME.y1, h = DOME.h) { const th = DTOP * t; return [Math.max(0, (-DE + DR * Math.cos(th)) * r), y1 + DR * Math.sin(th) / DHU * h]; }
export const AH = 12.8;                       // the hall's apothem
export const IW = 3.6, ID = 4.6;              // an iwan's half width and depth
export const ABACK = AH + ID;                 // the iwans' back walls
export const HT = 10.1;                       // the tribunes' floor
export const DOOR = { w: 0.85, h: 2.9 };      // the north door
export const CH = { z0: -21.6, z1: -29.4, hx: 8.8, ox: 11.9, oz: -33.8, h: 16.9, spring: 12.2, top: 16.0 };   // the burial chapel

// a pointed (two-centred) arch: half-width a, springing at y0, centres e*a past the middle; points left to right
export function archPts(cx, y0, a, ef = 0.32, n = 12, bottom = null) {
  const e = a * ef, R = a + e, top = Math.acos(e / R), pts = [];
  if (bottom !== null) pts.push(new Vector2(cx - a, bottom));
  for (let i = 0; i <= n; i++) { const t = Math.PI - (Math.PI - (Math.PI - top)) * i / n; pts.push(new Vector2(cx + e + R * Math.cos(t), y0 + R * Math.sin(t))); }
  for (let i = n - 1; i >= 0; i--) { const t = Math.PI - top * i / n; pts.push(new Vector2(cx - e - R * Math.cos(t), y0 + R * Math.sin(t))); }
  if (bottom !== null) pts.push(new Vector2(cx + a, bottom));
  return pts;
}
export const archRise = (a, ef = 0.32) => a * Math.sqrt((1 + ef) ** 2 - ef * ef);
export const rect = (x0, y0, x1, y1) => [new Vector2(x0, y0), new Vector2(x0, y1), new Vector2(x1, y1), new Vector2(x1, y0)];

export const flat = (g) => { const h = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k); if (!h.attributes.normal) h.computeVertexNormals(); return h; };
export const merge = (list) => mergeGeometries(list.map(flat));
export const faceM = (k, ap) => new Matrix4().makeRotationY(k * Math.PI / 4).multiply(new Matrix4().makeTranslation(0, 0, ap));
export const at = (m, x, y, z) => m.clone().multiply(new Matrix4().makeTranslation(x, y, z));
export const box = (w, h, d, m) => flat(new BoxGeometry(w, h, d)).applyMatrix4(m);
// a wall between x0 and x1, y0 and y1, its front at z = 0, `depth` thick, with holes
export function wall(x0, x1, y0, y1, depth, holes = []) {
  const s = new Shape([new Vector2(x0, y0), new Vector2(x1, y0), new Vector2(x1, y1), new Vector2(x0, y1)]);
  for (const h of holes) s.holes.push(new Path(h));
  return flat(new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -depth));
}
// the same with its two ends mitred to the octagon's corners
export function slab(w, y0, y1, depth, holes = []) {
  const g = wall(-w / 2, w / 2, y0, y1, depth, holes), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (Math.abs(x) > w / 2 - 1e-3) p.setX(i, Math.sign(x) * (w / 2 + p.getZ(i) * T8)); }
  g.computeVertexNormals();
  return g;
}
export function plate(outer, holes, depth) {
  const s = new Shape(outer); for (const h of holes || []) s.holes.push(new Path(h));
  return flat(new ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 1 }));
}
export function prism(ap, y0, y1, sides = 8, caps = true) {
  const g = new CylinderGeometry(ap / Math.cos(Math.PI / sides), ap / Math.cos(Math.PI / sides), y1 - y0, sides, 1, !caps, Math.PI / sides).translate(0, (y0 + y1) / 2, 0);
  const h = g.toNonIndexed(); h.computeVertexNormals(); return flat(h);
}
// a flat octagonal ring between two apothems at height y, facing up (1) or down (-1)
export function ring(a0, a1, y, dir) {
  const pos = [];
  for (let k = 0; k < 8; k++) {
    const t0 = (k - 0.5) * Math.PI / 4, t1 = (k + 0.5) * Math.PI / 4, P = (r, t) => [Math.sin(t) * r / C8, y, Math.cos(t) * r / C8];
    const a = P(a0, t0), b = P(a0, t1), c = P(a1, t1), d = P(a1, t0);
    if (dir > 0) pos.push(...a, ...c, ...b, ...a, ...d, ...c); else pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  return fromPos(pos);
}
export function fromPos(pos) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
// a flat polygon [[x, z], ...] at height y, facing up
export function deck(poly, y) {
  const pos = [], c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]);
  poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], cr = (a[0] - c[0]) * (b[1] - c[1]) - (a[1] - c[1]) * (b[0] - c[0]); const [p, q] = cr > 0 ? [b, a] : [a, b]; pos.push(c[0], y, c[1], p[0], y, p[1], q[0], y, q[1]); });
  return fromPos(pos);
}
// the outline of the lower storeys (x, z): an octagon whose north side is a wide front with cut corners
export const OUTLINE = [[-NX, A], [NX, A], [A, NX], [A, -H8], [H8, -A], [-H8, -A], [-A, -H8], [-A, NX]];
// planar UVs in metres (times scale) from each triangle's own facing
export function worldUV(g, scale = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.abs(ny) > 0.7) { uv[i * 2] = x * scale; uv[i * 2 + 1] = z * scale; }
    else { const l = Math.hypot(nx, nz) || 1; uv[i * 2] = (x * nz - z * nx) / l * scale; uv[i * 2 + 1] = y * scale; }
  }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  return g;
}

// ---- the site: OpenStreetMap's points (metres east and north of 36.43395 N, 48.79605 E) into the scene's x, z.
// The octagon's north side looks 13.7 degrees east of north (mean of its outline's sides); with ROT, +z is 16.4 degrees.
export const BEAR = 16.4, NORTH = 180 + BEAR, OSM0 = { lat: 36.43395, lon: 48.79605, e: 0.45, n: -2.6 };
const SB = Math.sin(BEAR * Math.PI / 180), CB = Math.cos(BEAR * Math.PI / 180);
export const osm = (e, n) => { const a = e - OSM0.e, b = n - OSM0.n; return [-a * CB + b * SB, a * SB + b * CB]; };
// a point of the building's own frame in the scene's
export const world = (x, z) => [x * Math.cos(ROT) + z * Math.sin(ROT), -x * Math.sin(ROT) + z * Math.cos(ROT)];
export const EYE = [0, 0.1, 293];              // the classic viewpoint
