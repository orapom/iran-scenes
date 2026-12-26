// Limestone boulders of Tang-e Chogan: fallen from the cliffs, washed white in the river, heaped along the orchard's bank and under the weir
// (f156, f138, f162). Broken blocks with flat faces, not pebbles; one mesh for all, in the cliffs' own material (cliff-material.js).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, IcosahedronGeometry, Mesh } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { build as rockMat } from './cliff-material.js';
import { chunk, n3, h3 } from './rock-form.js';

export const meta = {
  id: 'bishapur/gorge-boulder', name: { fa: 'تخته‌سنگ آهکی تنگ چوگان', en: 'Limestone boulder of the gorge' },
  kind: 'prop', place: 'bishapur', made: 'code', size: { w: 2.2, d: 2, h: 1.5 },
  sources: ['f156', 'f138', 'f162'], budget: { tris: 1300 },
};
const unit = [2, 3].map((d) => { const g = new IcosahedronGeometry(1, d); g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g, 1e-4); });
// list: [x, y, z, half size, flat?, washed (0 as the cliff .. 1 white)]
export function boulders(list, mat) { const g = boulderSteps(list, mat); for (;;) { const q = g.next(); if (q.done) return q.value; } }   // all at once
export function* boulderSteps(list, mat) {   // some stones at a time
  const P = [], C = [], O = [], S = [], I = [];
  for (const [i, [x, y, z, s, flat, white = 0.6]] of list.entries()) { if (i % 6 === 5) yield;
    const g = unit[s > 0.75 ? 1 : 0], p = g.attributes.position, ix = g.index, at = P.length / 3, a = h3(i, 3, 1) * 6.283, c = Math.cos(a), q = Math.sin(a), wx = 0.8 + h3(i, 1, 1) * 0.5, wy = flat ? 0.75 : 0.55 + h3(i, 2, 1) * 0.35, wz = 0.75 + h3(i, 4, 1) * 0.4, t = 0.72 + h3(i, 5, 1) * 0.4, o = i * 7.7;
    for (let k = 0; k < p.count; k++) {
      let u = p.getX(k), v = p.getY(k), w = p.getZ(k); const m = Math.max(Math.abs(u), Math.abs(v), Math.abs(w)), r = (0.62 + 0.38 / m * 0.8) * (0.86 + 0.24 * chunk(u + o, v, w, 0.95) + 0.09 * chunk(u + o, v + 5, w, 0.42) + 0.22 * (n3(u * 1.3 + o, v * 1.3, w * 1.3) - 0.5)); u *= r * wx * s; v *= r * wy * s; w *= r * wz * s;
      P.push(x + u * c - w * q, y + v, z + u * q + w * c); C.push(t * (1 + 0.16 * white), t * (1 + 0.24 * white), t * (1 + 0.42 * white)); O.push(0.55 + 0.45 * Math.min(1, Math.max(0, v / s + 0.45) * 1.6)); S.push(i * 3.1);
    }
    for (let k = 0; k < ix.count; k++) I.push(at + ix.getX(k));
  } yield;
  const g = new BufferGeometry(), n = O.length; for (const [k, v, m] of [['position', P, 3], ['color', C, 3], ['aS', S, 1], ['aB', new Float32Array(n).fill(1.5), 1], ['aK', new Float32Array(n), 1], ['aO', O, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(I, 1)); yield; g.computeVertexNormals();
  const o = new Mesh(g, mat || rockMat()); o.castShadow = o.receiveShadow = true; o.name = 'gorge-boulders'; return o;
}
export function build(ctx = {}) { return boulders([[0, 0.6, 0, 1.1]], ctx.rock); }
