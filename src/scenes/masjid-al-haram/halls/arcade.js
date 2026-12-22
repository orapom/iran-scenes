// The halls' arches and columns: the shape of each hall's arch bay, and the King Fahd and older halls' column with its
// square capital, niches, lattice and zigzag brackets (halls-09, -11, -21, -54, -61; halls-03, -36, -78 for the older halls).
// The third expansion's own column and lintel are in arcade-north.js. Made once for a bay of BAY metres and a storey of
// STOREY metres, then stretched to each hall's own bay and storey.
// What a corner's uv means to the materials (indoor.js): 0..1 a relief map; u -1 plain, -2 black stone or a dark hollow,
// -3 gilt, -5 a lit tube; u 2..3 the underside of an arch (v metres along it); u 10..11 the pierced foot; u 20.. a frieze.
import { LatheGeometry, Vector2, Shape, Path, ExtrudeGeometry, CylinderGeometry, Group, Mesh } from 'three';
import { box, merge } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-arcade', name: { fa: 'ستون و طاق شبستان‌ها', en: 'Column and arch of the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 7.2, d: 1.7, h: 12.3 }, sources: ['places/masjid-al-haram/notes/halls2.md#modules'], budget: { tris: 11000 },
};
export const BAY = 7.2, STOREY = 12.3, SPRING = 6.4, HF = STOREY - SPRING;
// W half the opening, foot the straight leg, rise of the two arcs above it, thick through the wall
export const STYLE = {
  fahd: { bay: 7.2, W: 2.6, foot: 1.5, rise: 2.85, thick: 1.1 },
  first: { bay: 7.2, W: 2.62, foot: 0.75, rise: 3.9, thick: 0.95 },
  north: { bay: 5.1, W: 1.75, foot: 0.75, rise: 2.0, thick: 0.9 },
};
const arcOf = (k) => { const s = STYLE[k], e = (s.rise * s.rise - s.W * s.W) / (2 * s.W); return { ...s, e, R: s.W + e }; };
// how far a point (x from the middle, y above the springing) lies outside the opening
export function archDist(k, x, y) { const s = arcOf(k), a = Math.abs(x); return y < s.foot ? a - s.W : Math.hypot(a + s.e, y - s.foot) - s.R; }
// the opening's edge moved out by d metres, from the left foot over the point to the right foot
export function archCurve(k, d = 0, n = 14) {
  const s = arcOf(k), R = s.R + d, a1 = Math.acos(s.e / R), L = [];
  for (let i = 0; i <= n; i++) { const a = a1 * i / n; L.push([-(R * Math.cos(a) - s.e), s.foot + R * Math.sin(a)]); }
  return [[L[0][0], 0], ...L, ...L.slice(0, -1).reverse().map(([x, y]) => [-x, y]), [-L[0][0], 0]];
}
const along = (k, x, y) => { const s = arcOf(k); return y < s.foot ? y : s.foot + Math.atan2(y - s.foot, Math.abs(x) + s.e) * s.R; };
export const flag = (g, u, v = 0) => { const q = g.index ? g.toNonIndexed() : g, a = q.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, u, v); return q; };
// faces carry the bay's carved map, edges the scroll of the arch's underside
export function dress(g, k, bay, thick) {
  const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal, uv = q.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); if (Math.abs(n.getZ(i)) > 0.7) uv.setXY(i, x / bay + 0.5, y / HF); else uv.setXY(i, 2.5 + Math.max(-0.5, Math.min(0.5, p.getZ(i) / thick)), along(k, x, y)); } return q;
}
export function archBay(k, n, near) {
  const { bay, thick } = STYLE[k], s = new Shape(), H = bay / 2;
  s.moveTo(-H, 0); for (const [x, y] of archCurve(k, 0, n)) s.lineTo(x, y); s.lineTo(H, 0); s.lineTo(H, HF); s.lineTo(-H, HF);
  const g = new ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); g.translate(0, 0, -thick / 2); const L = [dress(g, k, bay, thick)];
  if (near) for (const z of [-1, 1]) for (const [d0, d1, dep, out] of [[-0.06, 0.15, 0.2, 0.07], [-0.12, 0.05, 0.14, -0.14]]) {   // two orders of moulding on each face, standing out of it
    const A = archCurve(k, d0, n), B = archCurve(k, d1, n).reverse(), t = new Shape(); A.forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); B.forEach(([x, y]) => t.lineTo(x, y));
    const m = new ExtrudeGeometry(t, { depth: dep, bevelEnabled: false }); m.translate(0, 0, z * (thick / 2 + out) - (z > 0 ? dep : 0)); L.push(flag(m, -1));
  }
  const o = merge(L); o.translate(0, SPRING, 0); return o;
}
export const lathe = (P, n) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n);
export const flatten = (g) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };

function shaft(k, n, pier) {
  if (pier) return k === 'fahd' ? merge([box(1.5, 4.0, 1.5, 0, 2.75, 0), box(1.62, 0.3, 1.62, 0, 0.6, 0), box(1.7, 0.45, 1.7, 0, 0.225, 0)]) : box(1.5, 4.25, 1.5, 0, 2.62, 0);
  if (n < 12) return lathe(k === 'fahd' ? [[0.8, 0.36], [0.77, 0.6], [0.58, 0.86], [0.55, 4.4]] : [[0.78, 0.46], [0.7, 0.7], [0.56, 1.04], [0.52, 4.4]], n);
  return lathe(k === 'fahd' ? [[0.8, 0.36], [0.8, 0.42], [0.75, 0.46], [0.79, 0.54], [0.78, 0.62], [0.7, 0.68], [0.64, 0.72], [0.62, 0.8], [0.575, 0.86], [0.57, 2.6], [0.55, 4.3], [0.6, 4.33], [0.6, 4.4]]
    : [[0.78, 0.46], [0.78, 0.52], [0.7, 0.62], [0.72, 0.72], [0.62, 0.84], [0.6, 0.9], [0.62, 0.96], [0.56, 1.04], [0.55, 1.5], [0.57, 1.52], [0.55, 1.56], [0.52, 4.3], [0.57, 4.33], [0.57, 4.4]], n);
}
// a morph from the round shaft to the square capital, its edge cut in scallops
function scallop(r0, half, y0, y1, seg) {
  const g = new CylinderGeometry(1, 1, 1, seg, 3, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = p.getY(i) + 0.5, a = Math.atan2(z, x), sq = half / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), q = Math.min(1, t * 1.02), r = r0 + (Math.min(sq, half * 1.3) - r0) * q * q * (3 - 2 * q) - 0.05 * Math.abs(Math.cos(a * 4)) * Math.sin(t * 3.14); p.setXYZ(i, Math.cos(a) * r, y0 + (y1 - y0) * t, Math.sin(a) * r); }
  g.computeVertexNormals(); return flag(g, -1);
}
const niche = (C, x, y, w, h) => { const p = new C(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, y + h * 0.6); p.lineTo(x + w * 0.32, y + h * 0.82); p.lineTo(x, y + h); p.lineTo(x - w * 0.32, y + h * 0.82); p.lineTo(x - w / 2, y + h * 0.6); p.closePath(); return p; };
const four = (g, L) => { for (let i = 0; i < 4; i++) L.push(g.clone().rotateY(i * Math.PI / 2)); };
function capital(k, near, pier) {
  const h = pier ? 0.86 : 0.72, L = [], P = (w, y0, y1, f = -1) => L.push(flag(box(w * 2, y1 - y0, w * 2, 0, (y0 + y1) / 2, 0), f));
  if (!pier) L.push(scallop(0.57, h - 0.04, 4.36, 4.76, near ? 32 : 8)); else P(h - 0.06, 4.6, 4.78);
  P(h + 0.03, 4.74, 4.8); P(h + 0.05, 5.74, 5.8); L.push(flag(box(h * 2 + 0.13, 0.035, h * 2 + 0.13, 0, 5.815, 0), -3));
  if (near) {   // pierced plates in front of the dark
    P(h - 0.09, 4.8, 5.74, -2); const s = new Shape(); s.moveTo(-h, 4.8); s.lineTo(h, 4.8); s.lineTo(h, 5.74); s.lineTo(-h, 5.74); s.closePath();
    const c = 0.176; for (let i = 0; i < Math.floor(2 * h / c - 0.4); i++) { const x = (i - (Math.floor(2 * h / c - 0.4) - 1) / 2) * c, q = new Path(); q.moveTo(x - 0.066, 5.1); q.lineTo(x, 5.034); q.lineTo(x + 0.066, 5.1); q.lineTo(x, 5.166); q.closePath(); s.holes.push(q); }
    const n = pier ? 5 : 4, w = 2 * h / (n + 0.35); for (let i = 0; i < n; i++) s.holes.push(niche(Path, (i - (n - 1) / 2) * w, 5.32, w * 0.55, 0.31));
    const g = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }); g.translate(0, 0, h - 0.07); four(flag(g, -1), L);
    for (const y of [4.96, 5.235]) P(h + 0.025, y, y + 0.035);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; four(flag(merge([box(0.018, 0.27, 0.03, x, 5.45, h - 0.04), box(w * 0.5, 0.016, 0.03, x, 5.5, h - 0.04)]), -1), L); }
  } else { const b = box(h * 2, 0.94, h * 2, 0, 5.27, 0), q = b.toNonIndexed(), u = q.attributes.uv, nn = q.attributes.normal; for (let i = 0; i < u.count; i++) if (Math.abs(nn.getY(i)) > 0.5) u.setXY(i, -1, 0); L.push(q); }
  // over the capital: a hollow between two stepped zigzag brackets on each side, carrying the arches' legs
  const T = STYLE[k].thick / 2; P(0.6, 5.8, 6.42);
  if (near) {
    for (const x of [-T + 0.17, T - 0.17]) for (let j = 0; j < 4; j++) four(flag(box(0.34, 0.15, 0.2 + j * 0.095, x, 5.93 + j * 0.15, 0.6 + (0.2 + j * 0.095) / 2 - 0.02), j % 2 ? -1 : -4), L);
    const q = new Shape(); q.moveTo(-0.24, 5.82); q.lineTo(0.24, 5.82); q.lineTo(0.24, 6.42); q.lineTo(-0.24, 6.42); q.closePath(); q.holes.push(niche(Path, 0, 5.84, 0.3, 0.46)); const e = new ExtrudeGeometry(q, { depth: 0.09, bevelEnabled: false }); e.translate(0, 0, 0.6); four(flag(e, -1), L);
    // twisted colonnettes in the corners between the legs, on little brackets under a cap
    const t = new CylinderGeometry(0.075, 0.075, 2.3, 9, 22, true), p = t.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = 0.066 + 0.017 * Math.cos(a * 3 + p.getY(i) * 11); p.setX(i, Math.cos(a) * r); p.setZ(i, Math.sin(a) * r); } t.computeVertexNormals();
    const c = T + 0.12, col = [flag(t.translate(c, 8.05, c), -1), flag(box(0.24, 0.2, 0.24, c, 6.8, c), -1), flag(box(0.17, 0.14, 0.17, c, 6.64, c), -1), flag(box(0.12, 0.12, 0.12, c, 6.52, c), -1), flag(box(0.25, 0.16, 0.25, c, 9.26, c), -1), flag(box(0.3, 1.55, 0.3, c - 0.02, 10.1, c - 0.02), -1)]; four(merge(col), L);
  }
  // the foot: a pierced octagon under the King Fahd columns, a black block under the older ones
  if (!pier && k === 'fahd') { const f = new CylinderGeometry(0.84, 0.98, 0.33, 8, 1, true).rotateY(Math.PI / 8).toNonIndexed(), u = f.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 10 + u.getX(i), u.getY(i)); L.push(flatten(f), flag(new CylinderGeometry(0.86, 0.86, 0.05, 8).rotateY(Math.PI / 8).translate(0, 0.17, 0), -1)); f.translate(0, 0.165, 0); L.at(-1).translate(0, 0.175, 0); }
  if (k === 'first') L.push(flag(pier ? box(1.62, 0.5, 1.62, 0, 0.25, 0) : new CylinderGeometry(0.82, 0.84, 0.46, near ? 24 : 10).translate(0, 0.23, 0), -2));
  return merge(L);
}
let made = null;
export function parts() {
  if (made) return made; const o = {};
  for (const k of ['fahd', 'first']) Object.assign(o, { ['shaftN_' + k]: shaft(k, 26), ['shaftF_' + k]: shaft(k, 9), ['pier_' + k]: shaft(k, 0, true), ['capN_' + k]: capital(k, true), ['capF_' + k]: capital(k, false), ['pcapN_' + k]: capital(k, true, true), ['pcapF_' + k]: capital(k, false, true), ['archN_' + k]: archBay(k, 14, true), ['archF_' + k]: archBay(k, 5, false) });
  return (made = o);
}
// one column of each kind and one bay, for the part viewer
export function build({ M } = {}) {
  const G = new Group(), P = parts(), add = (g, m, x) => { const o = new Mesh(g, m); o.position.x = x; G.add(o); };
  for (const x of [-BAY / 2, BAY / 2]) { add(P.shaftN_fahd, M?.marble, x); add(P.capN_fahd, M?.stoneW, x); }
  add(P.archN_fahd, M?.stoneW, 0); return G;
}
