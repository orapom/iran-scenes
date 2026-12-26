// The karan: the belt of tuff cones the homes are dug into, one fused mass on the true ground, made by gen/karan.mjs and
// unpacked here into a few meshes along the slope (so what is out of view is not drawn).
import { BufferGeometry, BufferAttribute, Group, Mesh } from 'three';
import { GRID, DATA } from './karan-data.js';
import { tuffMaterial, lampLit, bakeLamps } from './mats.js';
import { through } from '../../through.js';

export const meta = {
  id: 'kandovan/karan', name: { fa: 'کران‌ها', en: 'The rock cones (karan)' }, kind: 'terrain', place: 'kandovan', made: 'code',
  generator: 'src/scenes/kandovan/gen/karan.mjs', size: { w: 440, d: 98, h: 75 }, sources: ['places/kandovan/NOTES.md#the-rock'], budget: { tris: 600000 },
};
const CHUNKS = 9;

export function unpack() {
  const s = atob(DATA), n = GRID.n, B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i);
  const { nx, ny, nd, cell, x0, y0, d0 } = GRID, q = new Int32Array(n), map = new Int32Array(nx * ny * nd).fill(-1);
  let p = 0, last = 0; for (let i = 0; i < n; i++) { let v = 0, sh = 0, b; do { b = B[p++]; v |= (b & 127) << sh; sh += 7; } while (b > 127); last += v; q[i] = last; map[last] = i; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ao = new Uint8Array(n), U = p, D = p + n, Y = p + 2 * n, E = p + 3 * n, A = p + 4 * n;
  for (let i = 0; i < n; i++) {
    const k = q[i] % ny, c = (q[i] - k) / ny, ix = c % nx, id = (c - ix) / nx;
    pos[i * 3] = x0 + (ix + B[U + i] / 63) * cell; pos[i * 3 + 1] = y0 + (k + B[Y + i] / 63) * cell; pos[i * 3 + 2] = -(d0 + (id + B[D + i] / 63) * cell); ao[i] = B[A + i] * 4;
  }
  // the quads: round each edge of the grid that crosses the surface
  const idx = Array.from({ length: CHUNKS }, () => []), sx = ny, sd = nx * ny, sk = 1, NB = [[-sd, -sd - sk, -sk], [-sk, -sx - sk, -sx], [-sx, -sx - sd, -sd]];
  for (let i = 0; i < n; i++) {
    const e = B[E + i]; if (!e) continue;
    const L = idx[Math.min(CHUNKS - 1, Math.floor((pos[i * 3] - x0) / (nx * cell) * CHUNKS))];
    for (let z = 0; z < 3; z++) {
      const f = (e >> (z * 2)) & 3; if (!f) continue;
      const a = i, b = map[q[i] + NB[z][0]], c = map[q[i] + NB[z][1]], d = map[q[i] + NB[z][2]]; if (b < 0 || c < 0 || d < 0) continue;
      const t = f === 1 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]; L.push(...t);
      for (const [u, v, w] of [[t[0], t[1], t[2]], [t[3], t[4], t[5]]]) {
        const ux = pos[v * 3] - pos[u * 3], uy = pos[v * 3 + 1] - pos[u * 3 + 1], uz = pos[v * 3 + 2] - pos[u * 3 + 2], vx = pos[w * 3] - pos[u * 3], vy = pos[w * 3 + 1] - pos[u * 3 + 1], vz = pos[w * 3 + 2] - pos[u * 3 + 2];
        const X = uy * vz - uz * vy, Yy = uz * vx - ux * vz, Z = ux * vy - uy * vx;
        for (const o of [u, v, w]) { nor[o * 3] += X; nor[o * 3 + 1] += Yy; nor[o * 3 + 2] += Z; }
      }
    }
  }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; nor[i] /= l; nor[i + 1] /= l; nor[i + 2] /= l; }
  return { pos, nor, ao, idx, n };
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx, env = { lamps: [] }) {
  const { pos, nor, ao, idx, n } = unpack(); yield; const g = new Group(); const mat = lampLit(tuffMaterial({ ao: 1 }), 1.7); yield;
  for (const L of idx) {   // each part of the belt gets its own vertices
    const re = new Int32Array(n).fill(-1), vs = []; const ix = new Uint32Array(L.length);
    for (let i = 0; i < L.length; i++) { let v = re[L[i]]; if (v < 0) { v = re[L[i]] = vs.length; vs.push(L[i]); } ix[i] = v; }
    const P = new Float32Array(vs.length * 3), N = new Float32Array(vs.length * 3), A = new Uint8Array(vs.length);
    vs.forEach((v, i) => { for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[v * 3 + k]; N[i * 3 + k] = nor[v * 3 + k]; } A[i] = ao[v]; });
    const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(P, 3)); b.setAttribute('normal', new BufferAttribute(N, 3)); b.setAttribute('aAO', new BufferAttribute(A, 1, true)); b.setIndex(new BufferAttribute(ix, 1));
    bakeLamps(b, env.lamps); b.computeBoundingSphere();
    const m = new Mesh(b, mat); m.castShadow = m.receiveShadow = true; g.add(m);
   yield; } yield;
  g.userData.applyColors = (col, night) => { mat.color.setScalar(1 - 0.45 * night); }; yield;
  return g;
}
