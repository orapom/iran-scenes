// What both iwans are built from: the tunnel of the vault, a carved back wall cut to the arch, the ring round the mouth.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';
import { noise2, fbm } from '../../tex.js';
import { YB } from './site.js';
const n = noise2(5311, 64);

// the inside of an iwan: a rough-dressed vault over plain walls, darker toward the back and the crown; world metres, the mouth at z0
export function tunnel({ x: cx, ow, spring }, z0, depth, { segs = 40, nz = 22, dado = 0, sooty = 0.5 } = {}) {
  const R = [], r = ow / 2, ys = YB + spring; for (let k = 0; k <= 8; k++) R.push([cx - r, YB - 0.05 + (spring + 0.05) * k / 8]);
  for (let k = 1; k < segs; k++) { const a = Math.PI * (1 - k / segs); R.push([cx + Math.cos(a) * r, ys + Math.sin(a) * r]); } for (let k = 8; k >= 0; k--) R.push([cx + r, YB - 0.05 + (spring + 0.05) * k / 8]);
  const N = R.length, P = [], C = [], I = [];
  for (let j = 0; j <= nz; j++) for (let k = 0; k < N; k++) {
    const z = z0 - depth * j / nz, [x, y] = R[k], up = Math.max(0, y - ys) / r, s = k / N * 26, f = fbm(n, s * 0.8 + 3, z * 0.8, 4) - 0.5, q = Math.max(0.06, 1 - Math.max(0, y - ys) / r * 0.3);
    const ledge = dado && Math.abs(y - (YB + dado)) < 0.2 ? 0.05 : 0, d = (j && j < nz ? f * 0.10 * (y > ys ? 1 : 0.35) : 0) + ledge, ex = (cx - x) / r, ey = y > ys ? (ys - y) / r : 0;
    P.push(x + ex * d, y + ey * d, z);
    const seam = Math.abs(((z * 0.55 + f * 0.8) % 1 + 1) % 1 - 0.5) < 0.012 ? 0.7 : 1, soot = 1 - sooty * up * (0.55 + 0.8 * (f + 0.5)), ao = (0.95 - 0.35 * j / nz) * q * soot * seam * (0.86 + 0.5 * f);
    C.push(0.80 * ao, 0.70 * ao, 0.58 * ao);
  }
  for (let j = 0; j < nz; j++) for (let k = 0; k < N - 1; k++) { const a = j * N + k, b = a + 1, c = a + N, d = c + 1; I.push(a, d, b, a, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); return g;
}
// a moulding round the arch: radius r from the springing, tube t, beads: how many pearls it is cut into
export function ring(cx, ys, z, r, t, beads = 0, col = [0.86, 0.76, 0.64]) {
  const P = [], C = [], I = [], M = beads ? beads * 5 : 72, K = 8;
  for (let i = 0; i <= M; i++) for (let k = 0; k <= K; k++) { const a = Math.PI * i / M, b = Math.PI * 2 * k / K, q = beads ? 0.55 + 0.5 * Math.sqrt(Math.abs(Math.sin(Math.PI * i / 5))) : 1, rr = r + Math.cos(b) * t * q; P.push(cx - Math.cos(a) * rr, ys + Math.sin(a) * rr, z + Math.sin(b) * t * q); const s = beads ? 0.6 + 0.4 * q : 1; C.push(col[0] * s, col[1] * s, col[2] * s); }
  for (let i = 0; i < M; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + 1, c = a + K + 1, d = c + 1; I.push(a, b, d, a, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// keep / snap functions that cut a carved panel (its own frame: x from its middle, y from its foot) to an arch
export function cutTo(A, cx, inside, cell) {
  const s = inside ? 1 : -1;
  return {
    keep: (x, y) => A.depth(x + cx, y + YB) * s > -0.04,
    snap: (x, y) => { const d = A.depth(x + cx, y + YB) * s; if (d >= 0 || d < -cell * 1.45) return [x, y]; const e = A.edge(x + cx, y + YB); return [e[0] - cx, Math.max(0, e[1] - YB)]; },
  };
}
