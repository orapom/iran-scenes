// Unpacks the sculpted animals (meshes/<animal>.js, made by sculpt/convert.mjs) into three.js geometries: colour is the baked
// ambient occlusion, which the animal's painter multiplies.
import { BufferGeometry, BufferAttribute } from 'three';

const LOAD = { donkey: () => import('./meshes/donkey.js'), mule: () => import('./meshes/mule.js'), camel: () => import('./meshes/camel.js'),
  sheep: () => import('./meshes/sheep.js'), sheepLie: () => import('./meshes/sheepLie.js'), goat: () => import('./meshes/goat.js'), goatLie: () => import('./meshes/goatLie.js') };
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
// where a body bends it needs points: every edge there longer than `long` metres gets one in its middle, twice over (neighbours split alike, so nothing opens)
export function finer(M, long, where) {
  for (let pass = 0; pass < 2; pass++) {
    const pos = [...M.pos], nrm = [...M.nrm], ao = [...M.ao], idx = [], mid = new Map(), cut = (a, b) => {
      if (Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]) < long || !where((pos[a * 3 + 1] + pos[b * 3 + 1]) / 2, (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2)) return -1;
      const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (mid.has(k)) return mid.get(k); const i = ao.length, n = [0, 1, 2].map((q) => nrm[a * 3 + q] + nrm[b * 3 + q]), l = Math.hypot(...n) || 1; for (let q = 0; q < 3; q++) { pos.push((pos[a * 3 + q] + pos[b * 3 + q]) / 2); nrm.push(n[q] / l); } ao.push((ao[a] + ao[b]) / 2); mid.set(k, i); return i;
    };
    for (let t = 0; t < M.idx.length; t += 3) {
      const v = [M.idx[t], M.idx[t + 1], M.idx[t + 2]], m = [cut(v[0], v[1]), cut(v[1], v[2]), cut(v[2], v[0])], c = m.filter((e) => e >= 0).length;
      if (!c) idx.push(...v); else if (c === 3) idx.push(v[0], m[0], m[2], v[1], m[1], m[0], v[2], m[2], m[1], m[0], m[1], m[2]);
      else { let k = c === 1 ? m.findIndex((e) => e >= 0) : (m.findIndex((e) => e < 0) + 1) % 3; const [a, b, d] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]], p = m[k], q = m[(k + 1) % 3]; if (c === 1) idx.push(a, p, d, p, b, d); else idx.push(p, b, q, a, p, q, a, q, d); }
    }
    M = { pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), ao: Float32Array.from(ao), idx: Uint32Array.from(idx), n: ao.length };
  }
  return M;
}
// the bare numbers, for bodies that get wool or hair on them (coat.js): positions, smooth normals, occlusion 0..1, indices
export function meshData(name) {
  const P = PARTS[name], n = P.n, nt = P.tris * 3, dq = unvarint(P.p, n * 3), da = unvarint(P.a, n), di = unvarint(P.i, nt), pos = new Float32Array(n * 3), ao = new Float32Array(n), idx = new Uint32Array(nt), q = [0, 0, 0]; let a = 0, hw = 0;
  for (let i = 0; i < n; i++) { a += da[i]; ao[i] = a / 255; for (let k = 0; k < 3; k++) { q[k] += dq[i * 3 + k]; pos[i * 3 + k] = P.lo[k] + q[k] / 32767 * P.sz[k]; } }
  for (let t = 0; t < nt; t++) { const v = hw - di[t]; idx[t] = v; if (v === hw) hw++; }
  const nrm = new Float32Array(n * 3); for (let t = 0; t < nt; t += 3) { const [A, B, C] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], e = [0, 1, 2].map((k) => pos[B + k] - pos[A + k]), f = [0, 1, 2].map((k) => pos[C + k] - pos[A + k]), c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const v of [A, B, C]) for (let k = 0; k < 3; k++) nrm[v + k] += c[k]; }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nrm[i], nrm[i + 1], nrm[i + 2]) || 1; for (let k = 0; k < 3; k++) nrm[i + k] /= l; }
  return { pos, nrm, ao, idx, n };
}
