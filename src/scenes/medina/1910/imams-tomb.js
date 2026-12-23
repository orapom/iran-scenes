// The tomb of the four Imams and al-Abbas as the photographs of about 1910 show it: eight limewashed walls, a round turret with
// a sheeted cone at each corner, an openwork parapet, a drum in two storeys, flying quarter-arches from the turrets to the
// drum, a plain pointed dome, a square turret-room on the north-east wall. 20 m across the turrets (grade C). Main door
// north-west, second door south-west, spout and blank wall west: found by laying two photographs over each other. The four
// walls to the east are in no close photograph and are built like the blank western one (inferred).
import { IMAMS as T, rad } from './plan.js';
import { KIND } from './materials.js';
import { Shape, Path, panel, arch, rect, slab, turned, prism, dome, finial, flyer, face, radial, finish } from './masonry.js';
import { whole } from '../slices.js';
import { door } from './doors.js';
import { pieces as porch, HOLE } from './imams-porch.js';
export const meta = {
  id: 'baqi/old-imams-tomb', name: { fa: 'بقعهٔ امامان بقیع', en: "The Imams' tomb about 1910" }, kind: 'building', place: 'baqi', made: 'code', size: { w: 20.5, d: 20.5, h: 21.8 },
  sources: ['src/scenes/medina/PLAN-1910.md', 'src/scenes/baqi/PLAN.md#33-the-imams-tomb-outside-from-old-commons-khalili-c'], budget: { tris: 85000 },
};
const AP = T.flats / 2, W = T.flats * Math.tan(Math.PI / 8), RC = AP / Math.cos(Math.PI / 8), ROOF = 8.5, W2 = W / 2;
const D1 = 5.75, D2 = 6, side = (a) => a * 2 * Math.tan(Math.PI / 8);
const OPEN = [[0.05, 0.94], [0.09, 0.88], [0.15, 0.86], [0.16, 0.74], [0.24, 0.70], [0.24, 0.58], [0.31, 0.52], [0.31, 0.38], [0.23, 0.34], [0.21, 0.22], [0.09, 0.17], [0.08, -0.03]];   // half of an opening, from the top
// the parapet: merlons like stepped trefoils, joined at the arms, a cusped opening with a narrow foot between each two
function parapet() {
  const n = 7, p = (W - 1.45) / n, s = new Shape(), x0 = -n * p / 2, y = 9.62, H = []; s.moveTo(-W2, ROOF - 0.7); s.lineTo(W2, ROOF - 0.7); s.lineTo(W2, y); s.lineTo(-x0, y);
  for (let i = n - 1; i >= 0; i--) { const c = x0 + (i + 0.5) * p; for (const [u, v] of [[0.42, 0.02], [0.36, 0.16], [0.24, 0.16], [0.22, 0.30], [0.10, 0.33], [0, 0.43], [-0.10, 0.33], [-0.22, 0.30], [-0.24, 0.16], [-0.36, 0.16], [-0.42, 0.02]]) s.lineTo(c + u * p, y + v); s.lineTo(x0 + i * p, y - 0.02); } s.lineTo(-W2, y);
  for (let i = 1; i < n; i++) H.push(x0 + i * p); H.push(x0 + 0.07, -x0 - 0.07);
  for (const x of H) { const h = new Path(), q = Math.abs(x) > W2 - 0.9 ? 0.6 : 1; OPEN.forEach(([u, v], i) => h[i ? 'lineTo' : 'moveTo'](x + u * q, 8.62 + v)); [...OPEN].reverse().forEach(([u, v]) => h.lineTo(x - u * q, 8.62 + v)); h.closePath(); s.holes.push(h); }
  return panel(s, 0.42, { bevel: 0.03, seg: 1, len: 1.1, a: 0.25 });
}
function drumFace(k) {   // two storeys: a pair of large round-headed windows below, two pairs of small ones above on a jutting course
  const w1 = side(D1) + 0.06, w2 = side(D2) + 0.04, lo = new Shape(), up = new Shape(); rect(lo, -w1 / 2, ROOF - 0.2, w1 / 2, 10.75); rect(up, -w2 / 2, 10.62, w2 / 2, 12.55);
  for (const x of [-1.42, 1.42]) { const h = new Path(); arch(h, 0.68, 9.25, 10.15, 1, x); lo.holes.push(h); for (const d of [-0.44, 0.44]) { const q = new Path(); arch(q, 0.40, 11.05, 11.62, 1.25, x + d); up.holes.push(q); } }
  return [face(panel(lo, 0.6, { bevel: 0.03, seg: 1, len: 1.2, kind: KIND.shade }), k, D1), face(panel(up, 0.7, { bevel: 0.05, seg: 2, len: 1.2, a: 0.3 }), k, D2), ...[-1.42, 1.42].map((x) => face(slab(0.68, 0.05, 0.05, KIND.pale), k, D1 - 0.12, 9.75, x))];
}
// what the open leaf lets one see: the walls and floor of a plain whitewashed room in the light of its door, no more
function room() {
  const g = prism(8, 7.4, 0.03, 7.6, T.door + 22.5, KIND.room), p = g.attributes.position, n = g.attributes.normal, K = g.attributes.aK, b = rad(T.door), o = [Math.sin(b) * 7, -Math.cos(b) * 7];
  for (let i = 0; i < p.count; i += 3) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, x, y, z); }   // turned to face inward
  for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i) - o[0], p.getZ(i) - o[1], p.getY(i) - 1); n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); K.setY(i, (p.getY(i) < 0.1 ? 0.75 : 1) * (0.35 + 1.5 / (1 + d * d / 16))); } return g;
}
export function build(ctx) { return whole(steps(ctx)); }
export function* steps(ctx) {
  const L = [], wall = parapet();
  for (let i = 0; i < 8; i++) {
    if (i % 2) yield; const b = T.door + i * 45, main = i === 0, second = i === 6, s = new Shape(); rect(s, -W2, -1.6, W2, ROOF - 0.55);   // i = 7 is the blank western wall, i = 6 the south-western with the second door
    if (main) { const h = new Path(); arch(h, HOLE.w, -0.9, HOLE.spring); s.holes.push(h); } if (second) { const h = new Path(); arch(h, 2.3, -0.9, 3.1, 1.1); s.holes.push(h); }
    L.push(face(panel(s, 1.2, { len: 0.8, a: i % 2 ? 0.1 : 0.2 }), b, AP), face(wall.clone(), b, AP - 0.03), face(slab(W, 0.07, 0.12, KIND.wash, 0.6, 1), b, AP, 7.95));
    if (second) { const q = new Shape(), h = new Path(); rect(q, -1.3, -1.6, 1.3, 4.6); arch(h, 1.35, -0.9, 1.9, 1.1); q.holes.push(h); L.push(face(slab(0.95, 0.5, 0.08, KIND.dark), b, AP - 0.53, 3.25), face(panel(q, 0.4, { len: 0.9, a: 0.4 }), b, AP - 0.55), ...door(1.36, 1.95, { head: 0.8 }).map((g) => face(g, b, AP - 0.85, 0.02))); }
    L.push(...drumFace(b));
    // corner turret: a slightly swelling shaft, a course at the wall's head, the cone of lapped sheets with its spike
    const c = rad(b + 22.5), x = Math.sin(c) * RC, z = -Math.cos(c) * RC, f = 1 + 0.05 * Math.sin(i * 2.4), sh = []; for (const [r, y] of [[1.02, -1.4], [0.99, 0.3], [0.90, 1.0 * f], [0.86, 1.7], [0.845, 3], [0.835, 4.4], [0.83, 5.8], [0.82, 7.2], [0.82, 7.92], [0.86, 7.96], [0.86, 8.06], [0.81, 8.1], [0.80, 9.4], [0.79, 10.7], [0.78, 11.9], [0.78, 12.42], [0.60, 12.45]]) sh.push([r, y]);
    { const g = turned(sh, 22, KIND.wash), p = g.attributes.position, K = g.attributes.aK; for (let j = 0; j < p.count; j++) { const y = p.getY(j), u = 12.45 - y, v = 7.95 - y; K.setY(j, 0.28 + 0.5 * Math.exp(-u / (0.9 + 0.5 * Math.sin(i * 5))) + (v > 0 ? 0.45 * Math.exp(-v / (0.8 + 0.5 * Math.sin(i * 3 + 1))) : 0)); } L.push(g.translate(x, 0, z)); }   // rain runs under the cone and under the course
    L.push(turned([[0.84, 12.38], [0.86, 12.44], [0.68, 12.95], [0.30, 13.9], [0.05, 14.35], [0.035, 14.5], [0.07, 14.58], [0.03, 14.68], [0.015, 15.0], [0, 15.02]], 18, KIND.lead, -1).translate(x, 0, z));
    L.push(radial(flyer(D2 - 0.35, RC - 0.5, 12.5, 11.05, 9.2, 10.6, 0.62), b + 22.5));
  }
  L.push(prism(8, RC - 0.6, ROOF - 0.5, ROOF, T.door + 22.5, KIND.wash, 0.9), prism(8, 5.6, 8.3, 12.3, T.door + 22.5, KIND.black), room(), prism(8, 6.35, 12.35, 12.62, T.door + 22.5, KIND.wash, 0.3));
  L.push(dome([[5.62, 12.5], [5.78, 13.2], [5.68, 14.6], [5.16, 15.75], [4.1, 17.0], [2.55, 18.2], [1.25, 19.0], [0.12, 19.6]], 64, 0.15), ...finial(19.5, 2.4, 1.7));
  // the square turret-room on the north-east wall (both photographs)
  for (let k = 0; k < 4; k++) { const s = new Shape(), h = new Path(); s.moveTo(-1.3, 7); s.lineTo(1.3, 7); s.lineTo(1.3, 14.5); for (const [u, v] of [[1.05, 14.9], [0.8, 14.5], [0.45, 14.5], [0.2, 14.9], [-0.05, 14.5], [-0.4, 14.5], [-0.65, 14.9], [-0.9, 14.5], [-1.05, 14.9], [-1.3, 14.5]]) s.lineTo(u, v); s.lineTo(-1.3, 7); rect(h, -0.42, 12.5, 0.42, 13.75); s.holes.push(h); const g = face(panel(s, 0.4, { len: 1, a: 0.4 }), k * 90, 1.3); L.push(g.rotateY(-rad(T.door + 90)).translate(Math.sin(rad(T.door + 90)) * 7.5, 0, -Math.cos(rad(T.door + 90)) * 7.5)); }
  { const b = T.door + 90, box = slab(2.1, 7, 2.1, KIND.black).rotateY(-rad(b)).translate(Math.sin(rad(b)) * 7.5, 10.7, -Math.cos(rad(b)) * 7.5); L.push(box); }
  // wooden spouts: one on the western wall, two over the hood
  const spout = (b, x, y, l) => { const g = slab(0.24, 0.14, l, KIND.wood).rotateX(0.22); L.push(face(g, b, AP + l / 2 - 0.15, y, x)); }; spout(T.door - 45, 0.2, 7.75, 1.25); spout(T.door, -1.55, 8.22, 0.55); spout(T.door, 1.55, 8.22, 0.55);
  // rubble banked against the foot here and there
  for (let i = 0; i < 9; i++) { const b = rad(T.door + 30 + i * 37), r = AP + 0.2; L.push(turned([[1.1, -0.4], [0.8, 0.25], [0.3, 0.5], [0, 0.55]], 9, KIND.rubble, 0.9).scale(1.2, 0.8 + 0.3 * Math.sin(i * 3), 0.7).rotateY(-b).translate(Math.sin(b) * r, 0, -Math.cos(b) * r)); }
  yield; const m = finish(ctx, L, { amp: 0.05 }); yield; const P = finish(ctx, porch().map((g) => face(g, T.door, AP)), { amp: 0.02 }); m.add(P); m.name = 'imams-tomb'; m.position.set(T.x, T.floor, T.z); return m;
}
