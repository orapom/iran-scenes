// The lamp columns of the south plaza, from tasnim13, tasnim17, day02 and night01: a moulded octagonal foot, an
// octagonal shaft of speckled brown-grey granite in drums, a capital of arabesque panels widening to a square, a
// blue-grey carved block with stars and a scalloped lip, and a granite head from which four gilded lanterns lean out,
// one to a side, under a hipped brass roof with a ball and spike. 11.3 m in all, the head 2.6 m across. By night the
// lanterns burn cold white (night01).
import { SphereGeometry, ConeGeometry, CylinderGeometry, InstancedMesh, Object3D, Mesh, BufferGeometry, BufferAttribute } from 'three';
import { K, tag } from './surface.js';
import { at, box, drum, lathe, merge } from './kit.js';
import { LAMPS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/lamps', name: { fa: 'ستون‌های چراغ', en: 'The lamp columns' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 2.7, d: 2.7, h: 11.3 }, sources: ['places/prophets-mosque/NOTES.md#lamps'], budget: { tris: 1800 },
};

// a frustum between a regular octagon (apothem ra) and a chamfered square (half side rb): the capital's shape
function loft(ra, rb, cut, y0, y1, k, prism = false) {
  const A = [], B = [], v = [], uv = [], t = prism ? (ra - cut) / ra : Math.tan(Math.PI / 8);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), rot = (x, z) => [x * c + z * s, -x * s + z * c]; A.push(rot(-ra * t, ra), rot(ra * t, ra)); B.push(rot(-(rb - cut), rb), rot(rb - cut, rb)); }
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, a = A[i], b = A[j], c = B[i], d = B[j]; const q = [[a, y0, 0, 0], [b, y0, 1, 0], [d, y1, 1, 1], [a, y0, 0, 0], [d, y1, 1, 1], [c, y1, 0, 1]]; for (const [p, y, u, w] of q) { v.push(p[0], y, p[1]); uv.push(u, w); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.computeVertexNormals();
  return tag(g, k);
}

// the head both the lamp columns and the umbrellas carry: capital, carved block, granite core and four lanterns; y0: the
// top of the shaft, s: scale
export function head(y0, s = 1, roof = true) {
  const G = [], c = Math.cos(Math.PI / 8);
  G.push(drum(0.52 * s / c, 0.52 * s / c, y0 - 0.06, y0 + 0.08, 8, K.GRANITE, Math.PI / 8), loft(0.47 * s, 0.82 * s, 0.16 * s, y0 + 0.08, y0 + 1.25 * s, K.ARAB));
  const y1 = y0 + 1.25 * s, y2 = y1 + 0.72 * s;
  G.push(loft(0.84 * s, 0.84 * s, 0.16 * s, y1, y2, K.SLATE, true), loft(0.88 * s, 0.88 * s, 0.17 * s, y1 - 0.02, y1 + 0.06, K.SLATE, true), loft(0.86 * s, 0.93 * s, 0.18 * s, y2 - 0.05 * s, y2 + 0.08 * s, K.SLATE, true), loft(0.93 * s, 0.6 * s, 0.18 * s, y2 + 0.08 * s, y2 + 0.081 * s, K.SLATE, true));
  if (roof) for (let i = 0; i < 4; i++) {   // in relief: the boss on each shield, three stars on each block, a row of teeth over it
    const a = i * Math.PI / 2, g = new SphereGeometry(0.105 * s, 8, 5); g.scale(1, 1, 0.6); g.rotateX(-0.27); G.push(tag(at(g, Math.sin(a) * 0.675 * s, y0 + 0.08 + 0.72 * s, Math.cos(a) * 0.675 * s, a), K.GRANITE));
    for (const u of [-0.36, 0, 0.36]) { const c2 = new ConeGeometry(0.125 * s, 0.07 * s, 6, 1, true); c2.rotateX(Math.PI / 2); G.push(tag(at(c2, Math.sin(a) * 0.86 * s + Math.cos(a) * u * s, y1 + 0.36 * s, Math.cos(a) * 0.86 * s - Math.sin(a) * u * s, a), K.GREYSTAR)); }
    for (let j = -3; j <= 3; j++) { const u = j * 0.21 * s; G.push(box(0.13 * s, 0.10 * s, 0.07 * s, Math.sin(a) * 0.93 * s + Math.cos(a) * u, y2 - 0.02 * s, Math.cos(a) * 0.93 * s - Math.sin(a) * u, K.GREYSTAR, a)); }
  }
  G.push(loft(0.88 * s, 0.64 * s, 0.14 * s, y2 + 0.08 * s, y2 + 0.42 * s, K.GRANITE, true), box(1.16 * s, 1.5 * s, 1.16 * s, 0, y2 + 1.1 * s, 0, K.GRANITE));
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, L = [], h = 1.36 * s, y = y2 + 0.34 * s;
    // a lantern: a leaning box of glass in a gilded frame, wider and further out at the top
    const g = new CylinderGeometry(0.52 * s, 0.4 * s, h, 4, 1); g.rotateY(Math.PI / 4); g.scale(1.06, 1, 0.95); g.translate(0, y + h / 2, 0.76 * s); L.push(tag(g, K.LANTERN));
    for (const [yy, w] of [[y, 0.64], [y + h, 0.84]]) L.push(box(w * s, 0.085 * s, w * 0.92 * s, 0, yy, 0.76 * s, K.GOLD));
    L.push(box(0.74 * s, 0.13 * s, 0.03, 0, y + h - 0.16 * s, 1.24 * s, K.GOLD));
    for (const [sx, sz] of [[1, 1], [-1, 1]]) { const p = box(0.05 * s, h, 0.05 * s, 0, 0, 0, K.GOLD); p.rotateX(0.064); p.rotateZ(-sx * 0.064); p.translate(sx * 0.345 * s, y + h / 2, 0.76 * s + sz * 0.305 * s); L.push(p); }
    for (const l of L) { l.rotateY(a); G.push(l); }
  }
  const y3 = y2 + 1.76 * s;
  if (roof) {
    G.push(drum(1.3 * s / c, 1.42 * s / c, y3, y3 + 0.09 * s, 8, K.GOLD, Math.PI / 8), drum(1.42 * s / c, 0.42 * s, y3 + 0.09 * s, y3 + 0.42 * s, 8, K.GOLD, Math.PI / 8));
    G.push(lathe([[0.42, 0.4], [0.44, 0.5], [0.24, 0.56], [0.15, 0.66], [0.13, 0.72], [0.24, 0.8], [0.29, 0.95], [0.24, 1.1], [0.11, 1.18], [0.1, 1.24], [0.16, 1.32], [0.17, 1.42], [0.09, 1.7], [0.0, 2.05]].map(([r, y]) => [r * s, y3 + y * s]), 12, K.GOLD));
  }
  return { G, top: y3 + (roof ? 2.05 * s : 0.05) };
}

export function shaft(h, r, foot = true) {
  const c = Math.cos(Math.PI / 8), G = [];
  if (foot) G.push(box(1.9, 0.12, 1.9, 0, 0.06, 0, K.GRANITE), drum(0.95 / c, 0.92 / c, 0.12, 0.55, 8, K.GRANITE, Math.PI / 8), drum(0.92 / c, 0.62 / c, 0.55, 0.78, 8, K.GRANITE, Math.PI / 8), drum(0.6 / c, 0.62 / c, 0.78, 0.92, 8, K.GRANITE, Math.PI / 8), drum(0.62 / c, r / c, 0.92, 1.05, 8, K.GRANITE, Math.PI / 8));
  for (let y = foot ? 1.05 : 0; y < h - 0.01; y += 1.35) G.push(drum((r + 0.02) / c, r / c, y, Math.min(h, y + 1.335), 8, K.GRANITE, Math.PI / 8));
  return G;
}

export function lampGeometry() { return merge([shaft(5.4, 0.46), head(5.4).G]); }

export function lamps(mat) {
  const im = new InstancedMesh(lampGeometry(), mat, LAMPS.length), o = new Object3D();
  LAMPS.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(lampGeometry(), U.mat)); }
