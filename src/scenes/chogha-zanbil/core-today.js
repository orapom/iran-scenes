// The mud-brick core of the ziggurat as it stands today: terraces of trodden mud behind the restored facings, slopes slumped
// over them, the scarp on the south-east where the upper stage broke away, the tall stump of the upper temple's mud walls,
// and the gullied mound behind it. A height field; heights measured in the classic photograph (NOTES.md#today).
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh } from 'three';
import { S1 } from './ziggurat-measures.js';
import { E, inDome } from './core-height.js';
import { coreGrid } from './made.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/core-today', name: { fa: 'هستهٔ خشتی فروریخته', en: 'Slumped mud-brick core' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 99, d: 99, h: 25.4 }, sources: ['NOTES.md#today'], budget: { tris: 90000 },
};
export { SE_OFF, CUTS, inDome, height } from './core-height.js';

export function coreMesh(material, step = 0.31) {
  const n = Math.round(2 * E / step), st = 2 * E / n, N = n + 1, H = coreGrid(step), P = new Float32Array(N * N * 3), Nn = new Float32Array(N * N * 3), A = new Float32Array(N * N * 4), uv = new Float32Array(N * N * 2), ix = new Uint32Array(n * n * 6);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = j * N + i, l = H[j * N + Math.max(0, i - 1)], r = H[j * N + Math.min(n, i + 1)], u = H[Math.max(0, j - 1) * N + i], d = H[Math.min(n, j + 1) * N + i];
    const nx = (l - r) / (2 * st), nz = (u - d) / (2 * st), L = Math.hypot(nx, 1, nz), i4 = 5;
    P[q * 3] = -E + i * st; P[q * 3 + 1] = H[q]; P[q * 3 + 2] = -E + j * st; Nn[q * 3] = nx / L; Nn[q * 3 + 1] = 1 / L; Nn[q * 3 + 2] = nz / L;
    const g = (a, b) => H[Math.min(n, Math.max(0, b)) * N + Math.min(n, Math.max(0, a))], cav = (g(i - i4, j) + g(i + i4, j) + g(i, j - i4) + g(i, j + i4)) / 4 - H[q];   // hollows are darker
    A[q * 4] = inDome(P[q * 3], P[q * 3 + 2]) ? 10 : 14; A[q * 4 + 1] = Math.min(1, Math.max(0.5, 1 - cav * 0.28)); A[q * 4 + 2] = -99; uv[q * 2] = P[q * 3] + P[q * 3 + 2]; uv[q * 2 + 1] = P[q * 3 + 1];
    if (i < n && j < n) { ix[k++] = q; ix[k++] = q + N; ix[k++] = q + 1; ix[k++] = q + 1; ix[k++] = q + N; ix[k++] = q + N + 1; }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('aM', new Float32BufferAttribute(A, 4)); g.setIndex(new Uint32BufferAttribute(ix, 1));
  const m = new Mesh(g, material); m.name = 'core-today'; m.castShadow = m.receiveShadow = true; return m;
}
export function build() { return coreMesh(masonry({ age: 1 })); }
export { S1 };
