// The barriers before the south front (day02, day09, night01, night06): a line of white expanding lattice gates on
// castors, crossed bars between posts 1.25 m high, and behind it green moulded plastic barriers, pierced with upright
// slots, end to end in a slightly uneven line, with gaps where people pass.
import { BoxGeometry, InstancedMesh, Object3D, Shape, Path, ExtrudeGeometry, Group } from 'three';
import { K, tag } from './surface.js';
import { box, merge } from './kit.js';
import { OTT } from './plan.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'prophets-mosque/barriers', name: { fa: 'نرده‌های تاشو', en: 'The crowd barriers' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 2.1, d: 0.5, h: 1.25 }, sources: ['places/prophets-mosque/NOTES.md#barriers'], budget: { tris: 60000 },
};

// one span of the white lattice gate, 1.3 m: a post with its castor and two crossings of thin flat bars
function gate() {
  const G = [box(0.07, 1.2, 0.05, 0, 0.66, 0, K.STEEL), box(0.09, 0.07, 0.07, 0, 1.28, 0, K.HOLE), box(0.12, 0.1, 0.1, 0, 0.05, 0, K.HOLE)];
  for (let i = 0; i < 2; i++) for (const s of [-1, 1]) { const g = new BoxGeometry(0.045, 1.22, 0.02); g.rotateZ(s * 0.52); g.translate(0.33 + i * 0.65, 0.66, s * 0.015); G.push(tag(g, K.STEEL)); }
  G.push(box(0.035, 1.1, 0.03, 0.65, 0.66, 0, K.STEEL));
  return merge(G);
}
// one green plastic barrier, 2.05 m
function plastic() {
  const s = new Shape(); s.moveTo(-0.98, 0.18); s.lineTo(0.98, 0.18); s.quadraticCurveTo(1.04, 0.6, 0.98, 0.95); s.quadraticCurveTo(0.9, 1.05, 0.7, 1.05); s.lineTo(-0.7, 1.05); s.quadraticCurveTo(-0.9, 1.05, -0.98, 0.95); s.quadraticCurveTo(-1.04, 0.6, -0.98, 0.18);
  for (let i = 0; i < 7; i++) { const x = -0.72 + i * 0.24, a = i === 3 ? 0.72 : 0.62, p = new Path(); p.moveTo(x - 0.065, 0.36); p.lineTo(x + 0.065, 0.36); p.lineTo(x + 0.065, a + 0.2); p.lineTo(x - 0.065, a + 0.2); p.lineTo(x - 0.065, 0.36); s.holes.push(p); }
  const g = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -0.035);
  return merge([tag(g, K.FENCE), ...[-0.72, 0.72].map((x) => box(0.16, 0.2, 0.52, x, 0.1, 0, K.FENCE))]);
}

export function barriers(mat) {
  const r = rng(77), g = new Group(), o = new Object3D(), z0 = OTT.zS + 8.5, A = [], B = [];
  const gap = (x) => Math.abs(x - 3.7) < 3 || Math.abs(x + 22) < 1.6 || Math.abs(x - 31) < 1.6;
  for (let x = OTT.x0 + 1; x < OTT.x1 + 12; x += 1.3) if (!gap(x)) A.push([x, z0 + 0.5 * Math.sin(x * 0.21) + (r() - 0.5) * 0.12, (r() - 0.5) * 0.16]);
  for (let x = OTT.x0 + 2; x < OTT.x1 + 8; x += 2.12) if (!gap(x)) B.push([x, z0 - 1.5 + 0.4 * Math.sin(x * 0.17) + (r() - 0.5) * 0.2, (r() - 0.5) * 0.2]);
  for (const [geo, L] of [[gate(), A], [plastic(), B]]) {
    const im = new InstancedMesh(geo, mat, L.length); L.forEach(([x, z, a], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow = true; im.receiveShadow = true; g.add(im);
  }
  return g;
}

// alone: two of each
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, barriers(U.mat)); }
