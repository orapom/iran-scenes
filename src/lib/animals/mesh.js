// Unpacks the sculpted animals (meshes/<animal>.js, made by sculpt/convert.mjs) into three.js geometries: colour is the baked
// ambient occlusion, which the animal's painter multiplies.
import { BufferGeometry, BufferAttribute } from 'three';

const LOAD = { donkey: () => import('./meshes/donkey.js'), mule: () => import('./meshes/mule.js'), camel: () => import('./meshes/camel.js') };
const PARTS = {};
export const loadMesh = async (name) => { if (!PARTS[name]) Object.assign(PARTS, (await LOAD[name]()).PARTS); };

function unvarint(s, n) {
  const b = atob(s), out = new Int32Array(n); let k = 0, v = 0, sh = 1;
  for (let i = 0; i < b.length && k < n; i++) { const c = b.charCodeAt(i); v += (c & 127) * sh; if (c & 128) sh *= 128; else { out[k++] = v & 1 ? -(v + 1) / 2 : v / 2; v = 0; sh = 1; } }
  return out;
}
// paints: one (x, y, z) → [r, g, b] (linear) for each coat worn, at most four: the first is `color`, the others aCoatB, aCoatC, aCoatD (hide.js picks)
export function animalGeometry(name, paints, { aoMin = 0.42, aoPow = 1.1 } = {}) {
  const P = PARTS[name], n = P.n, nt = P.tris * 3, dq = unvarint(P.p, n * 3), da = unvarint(P.a, n), di = unvarint(P.i, nt);
  const pos = new Float32Array(n * 3), cols = paints.map(() => new Float32Array(n * 3)), idx = new Uint16Array(nt), q = [0, 0, 0]; let a = 0, hw = 0;
  for (let i = 0; i < n; i++) {
    a += da[i]; for (let k = 0; k < 3; k++) { q[k] += dq[i * 3 + k]; pos[i * 3 + k] = P.lo[k] + q[k] / 32767 * P.sz[k]; }
    const ao = aoMin + (1 - aoMin) * Math.pow(a / 255, aoPow); paints.forEach((paint, m) => { const c = paint(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); for (let k = 0; k < 3; k++) cols[m][i * 3 + k] = c[k] * ao; });
  }
  for (let t = 0; t < nt; t++) { const v = hw - di[t]; idx[t] = v; if (v === hw) hw++; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); cols.forEach((c, m) => g.setAttribute(['color', 'aCoatB', 'aCoatC', 'aCoatD'][m], new BufferAttribute(c, 3))); g.setIndex(new BufferAttribute(idx, 1)); g.computeVertexNormals(); return g;
}
