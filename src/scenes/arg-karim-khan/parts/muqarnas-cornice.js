// The plaster muqarnas cornice between a talar's walls and its plank ceiling: a row of small pointed cells under a row
// of big concave shells that carry the cove out to the boards, mitred at the corners (r0105, r0416, r0212).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { limePlaster } from '../materials/lime-plaster.js';
import { basis } from './ranges.js';
import { merge } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/muqarnas-cornice', name: { fa: 'قطاربندی مقرنس', en: 'Muqarnas cornice' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 5, d: .85, h: 1.08 },
  sources: ['inventory #34: r0105 (shell pitch about 0.55 m), r0416 (the small pointed row below), r0212 (it also runs along the lintel)'],
  budget: { tris: 9000 },
};
// one row of cells on a wall `len` long: from (y0, out0) to (y1, out1); `dent` deep; pointed: the cells' feet drop to a tip
function row(len, count, y0, y1, out0, out1, dent, pointed, NS = 8, NT = 6) {
  const pos = [], uv = [], idx = [], w = len / count;
  for (let c = 0; c < count; c++) {
    const base = pos.length / 3, mid = -len / 2 + (c + .5) * w;
    for (let j = 0; j <= NT; j++) for (let i = 0; i <= NS; i++) {
      const s = i / NS * 2 - 1, t = j / NT, q = t * Math.PI / 2, hollow = dent * (1 - s * s) * Math.sin(Math.PI * Math.pow(t, .75));
      const out = out0 + (out1 - out0) * (1 - Math.cos(q)) - hollow * .8;
      const y = y0 + (y1 - y0) * Math.sin(q) + hollow * .45 - (pointed ? (y1 - y0) * .5 * Math.abs(s) * (1 - t) : 0);
      const x = (mid + s * w / 2) * (len / 2 - Math.max(0, out)) / (len / 2);
      pos.push(x, y, out + .004); uv.push(x / 1.2, y / 1.2);
    }
    for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) { const a = base + j * (NS + 1) + i, b = a + NS + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g.toNonIndexed();
}
// `coarse`: a sixth of the triangles, for the small cornices of the passages
// geometry on a wall of length len standing in the plane z = 0; y0..y1 its height, out how far it reaches
export function corniceGeometry(len, { y0 = 7.28, y1 = 8.34, out = .85, pitch = .6, coarse = false } = {}) {
  const n = Math.max(3, Math.round(len / pitch)), ys = y0 + (y1 - y0) * .3;
  return { small: row(len, n * 2, y0, ys, .0, .12, .05, true, coarse ? 2 : 8, coarse ? 2 : 6), big: row(len, n, ys - .02, y1, .1, out, .15, false, coarse ? 4 : 8, coarse ? 3 : 6) };
}
export function build(ctx) {
  const g = corniceGeometry(5, { y0: 0, y1: 1.06 }), root = new Group(), m = new Mesh(merge([g.small, g.big]), limePlaster());
  m.geometry.applyMatrix4(basis({ o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] })); m.castShadow = m.receiveShadow = true; root.add(m); return root;
}
