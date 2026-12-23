// Baked writing as geometry: letters standing out of a wall (cut stone, gilt metal, wood) or lying flat on it, sharp from any distance.
//   const geo = letters(T, 'iwan', { depth: 0.012 });     // metres; the text's left foot is at 0, 0; its back at z = 0
//   new Mesh(geo, material)                               // gold: goldMaterial of ../shrine/gold.js; mirror: mirror-cut.js; stone: marble.js
//   depth 0: flat letters, for painted or inlaid ones (lay them 1-2 mm before the wall); signs: false leaves the gap signs out
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { rings } from './ink.js';
const CUT = new WeakMap();
function cut(T, i) {
  let P = CUT.get(T.FORMS); if (!P) CUT.set(T.FORMS, P = []);
  return P[i] ||= rings(T.FORMS[i]).map((R) => { const V = R.map((r) => r.map(([x, y]) => new Vector2(x, y))); if (ShapeUtils.isClockWise(V[0])) V[0].reverse(); for (const h of V.slice(1)) if (!ShapeUtils.isClockWise(h)) h.reverse(); return { V, F: ShapeUtils.triangulateShape(V[0], V.slice(1)), all: V.flat() }; });
}
export function letters(T, id, { depth = 0.01, signs = true } = {}) {
  const l = T.LINES[id], kx = l.k[0] * 1e-6, ky = l.k[1] * 1e-6, pos = [], nor = [], uv = [], idx = [];
  const put = (x, y, z, a, b, c) => { pos.push(x, y, z); nor.push(a, b, c); uv.push(x, y); return pos.length / 3 - 1; };
  for (const list of signs && l.o ? [l.g, l.o] : [l.g]) for (let j = 0; j < list.length; j += 3) for (const { V, F, all } of cut(T, list[j])) {
    const X = (p) => (list[j + 1] + p.x) * kx, Y = (p) => (list[j + 2] + p.y) * ky, n = pos.length / 3;
    for (const p of all) put(X(p), Y(p), depth, 0, 0, 1); for (const f of F) idx.push(n + f[0], n + f[1], n + f[2]);
    if (depth > 0) for (const r of V) for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length], x0 = X(p), y0 = Y(p), x1 = X(q), y1 = Y(q), m = Math.hypot(x1 - x0, y1 - y0) || 1, a = (y1 - y0) / m, b = (x0 - x1) / m;
      const i0 = put(x0, y0, 0, a, b, 0), i1 = put(x1, y1, 0, a, b, 0), i2 = put(x1, y1, depth, a, b, 0), i3 = put(x0, y0, depth, a, b, 0); idx.push(i0, i1, i2, i0, i2, i3);
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
