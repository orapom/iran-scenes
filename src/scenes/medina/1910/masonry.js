// Tools for hand-made masonry: panels with openings, drums, domes, turrets, flying quarter-arches; cut fine enough that `waver`
// can put every edge a little out of true. All of it is plain geometry with `aK` (materials.js), merged into one mesh a building.
import { ExtrudeGeometry, LatheGeometry, Shape, Path, Vector2, Float32BufferAttribute, Mesh, BoxGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { shared, KIND } from './materials.js';
import { rad } from './plan.js';

// tag(geometry, kind, a, b): plain triangles with position, normal and aK. `uv`: aK takes the place on the panel instead
export function tag(g, kind = 0, a = 0, b = 0, uv = false) {
  if (g.index) g = g.toNonIndexed(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.morphAttributes = {}; g.clearGroups();
  const p = g.attributes.position, K = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { K[i * 3] = kind; K[i * 3 + 1] = uv ? p.getX(i) : a; K[i * 3 + 2] = uv ? p.getY(i) : b; } g.setAttribute('aK', new Float32BufferAttribute(K, 3)); return g;
}
export const cut = (g, len) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute('uv'); return new TessellateModifier(len, 12).modify(g); };
// the ground's level under a piece built at its true height, for the stain at the foot
export const stand = (g, y) => { const K = g.attributes.aK; for (let i = 0; i < K.count; i++) K.setZ(i, typeof y === 'function' ? y(i) : y); return g; };
// put a piece drawn facing +z on a face looking to compass bearing b, r metres from the middle
export const face = (g, b, r, y = 0, x = 0) => g.translate(x, y, r).rotateY(Math.PI - rad(b));
// a radial piece drawn with +x outward
export const radial = (g, b) => g.rotateY(Math.PI / 2 - rad(b));
// an opening: straight sides from y0 to the spring, then a round (k = 1) or pointed (k > 1) head
export function arch(p, w, y0, spring, k = 1, x = 0) {
  const r = w / 2; p.moveTo(x - r, y0); p.lineTo(x + r, y0); p.lineTo(x + r, spring); const n = 9, top = r * k;
  for (let i = 1; i < n * 2; i++) { const t = i / (n * 2) * Math.PI, c = Math.cos(t); p.lineTo(x + r * c, spring + top * (k > 1 ? Math.pow(Math.sin(t), 0.92) * (1 - 0.12 * Math.abs(c)) : Math.sin(t))); }
  p.lineTo(x - r, spring); p.lineTo(x - r, y0); return p;
}
export const rect = (p, x0, y0, x1, y1) => { p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); p.lineTo(x0, y0); return p; };
// a wall panel, its face at z = 0 and its thickness behind, with worn arrises
export function panel(shape, depth, { kind = 0, a = 0, len = 0.9, bevel = 0.05, seg = 2, uv = false } = {}) {
  let g = new ExtrudeGeometry(shape, { depth: depth - bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 8 }).translate(0, 0, -depth);
  if (len) g = cut(g, len); return tag(g, kind, a, 0, uv);
}
export const slab = (w, h, d, kind = 0, a = 0, len = 0) => { let g = new BoxGeometry(w, h, d); if (len) g = cut(g, len); return tag(g, kind, a); };
export function turned(pts, n = 24, kind = 0, a = 0) {
  const g = new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), n), m = pts.length; for (const k of ['position', 'normal']) { const p = g.attributes[k]; for (let i = 0; i < m; i++) p.setXYZ(n * m + i, p.getX(i), p.getY(i), p.getZ(i)); } return tag(g, kind, a);   // the last column exactly on the first: no seam
}
// an upright prism of n sides, open below: a flat roof or a dark inside
export const prism = (n, r, y0, y1, turn, kind = 0, a = 0) => { const s = new Shape(); for (let i = 0; i < n; i++) { const t = rad(turn) + i / n * Math.PI * 2; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r, Math.cos(t) * r); } return tag(cut(new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0), 1.6), kind, a); };
// a pointed plaster dome through measured [radius, height] pairs, smoothed
export function dome(P, n = 48, a = 0) {
  const pts = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4, h = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); pts.push([Math.max(0.01, h(0)), h(1)]); } }
  pts.push(P.at(-1)); return turned(pts, n, KIND.wash, a);
}
// the common dome, scaled: radius r at the spring y0, crown at y1 (the outline is that of old-commons-khalili)
export const OUTLINE = [[0.985, 0], [1, 0.12], [0.975, 0.34], [0.885, 0.50], [0.70, 0.69], [0.435, 0.85], [0.215, 0.95], [0.03, 1]];
export const domeOf = (r, y0, y1, n = 36, a = 0) => dome(OUTLINE.map(([u, v]) => [u * r, y0 + v * (y1 - y0)]), n, a);
// a metal finial of bulbs, h metres high, with an open crescent
export function finial(y, h, s = 1, moon = true) {
  const L = [turned([[0.30, 0], [0.20, 0.05], [0.07, 0.11], [0.05, 0.17], [0.13, 0.23], [0.14, 0.27], [0.04, 0.33], [0.035, 0.40], [0.10, 0.45], [0.10, 0.49], [0.03, 0.55], [0.025, 0.63], [0.065, 0.67], [0.02, 0.73], [0.012, 0.84], [0, 0.85]].map(([r, v]) => [r * s, y + v * h]), 10, KIND.lead)];
  if (moon) for (let i = 0; i < 9; i++) { const t = -1.15 + i / 8 * 5.44, r = 0.075 * h; L.push(slab(0.035 * s, 0.3 * r * 1.9, 0.05 * s, KIND.lead).rotateZ(-t + Math.PI / 2 + Math.PI / 2).translate(Math.cos(t) * r, y + 0.92 * h + Math.sin(t) * r, 0)); } return L;
}
// the quarter-arch from a turret or corner (r1, spring y2) up against the drum (r0): top standing high, then rounding down from y0 to y1, underside y3 at the drum
export function flyer(r0, r1, y0, y1, y2, y3, thick) {
  const s = new Shape(); s.moveTo(r0, y3); s.lineTo(r0, y0); for (let i = 1; i <= 8; i++) { const t = i / 8; s.lineTo(r0 + (r1 - r0) * t, y1 + (y0 - y1) * Math.sqrt(1 - Math.pow(t, 2.3))); } s.lineTo(r1, y2);
  for (let i = 1; i < 10; i++) { const t = i / 10 * Math.PI / 2; s.lineTo(r1 - (r1 - r0) * 0.92 * (1 - Math.cos(t)), y2 + (y3 - y2) * Math.sin(t)); } s.lineTo(r0, y3);
  return panel(s, thick, { len: 1, a: 0.3 }).translate(0, 0, thick / 2);
}
// the whole building a little out of true: a smooth drift of a few centimetres, the same wherever two pieces meet
export function finish(ctx, list, { amp = 0.045, seed = 0 } = {}) {
  const g = mergeGeometries(list), p = g.attributes.position, s = Math.sin;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = s(x * 0.9 + 1.7 * s(y * 0.7 + z * 0.5) + seed), v = s(z * 1.1 + 1.5 * s(y * 0.8 - x * 0.6) + seed * 2), w = s(y * 2.3 + x * 1.9 + seed) * s(z * 2.1 - y); p.setXYZ(i, x + amp * (0.6 * u + 0.4 * w), y + amp * 0.5 * v * Math.min(1, Math.abs(y) / 2), z + amp * (0.6 * v - 0.4 * w)); }
  g.computeBoundingSphere(); const m = new Mesh(g, shared(ctx).build); m.castShadow = m.receiveShadow = true; return m;
}
export { Shape, Path };
