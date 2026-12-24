// Dry grass and small green weeds that root in the earth between the stones: thin bent blades, one mesh a bay.
import { BufferGeometry, DoubleSide, Float32BufferAttribute, MeshLambertMaterial } from 'three';
import { rng } from './layout.js';
const DRY = [[0.62, 0.52, 0.34], [0.52, 0.43, 0.27], [0.70, 0.61, 0.42]], GREEN = [[0.27, 0.36, 0.13], [0.34, 0.42, 0.17], [0.22, 0.30, 0.12]];
// list: [s, y, z, size, green 0..1, seed]
export function tufts(face, list) {
  const P = [], N = [], C = [], I = []; for (const [s, y, z, size, green, seed] of list) {
    const r = rng(seed), [x, zz, nx, nz] = face.at(s), tx = nz, tz = -nx, weed = r() < green, n = 9 + Math.floor(r() * (weed ? 20 : 16)), X = x + nx * z, Z = zz + nz * z, big = weed ? Math.min(size, 0.13) : size;
    for (let b = 0; b < n; b++) { const a = (r() - 0.5) * 2.6, f = 0.15 + r() * 0.9, l = big * (0.35 + 0.75 * r()), w = l * (weed ? 0.10 : 0.022) * (0.6 + 0.8 * r()), c = (weed ? GREEN : DRY)[Math.floor(r() * 3)], k = 0.75 + 0.4 * r(), dx = tx * Math.sin(a) + nx * f, dz = tz * Math.sin(a) + nz * f, up = weed ? 0.6 + 0.5 * r() : 1.1 + r(), L = Math.hypot(dx, dz, up), i0 = P.length / 3, ox = (r() - 0.5) * size * 0.3;
      for (let j = 0; j <= 3; j++) { const t = j / 3, wj = w * (weed ? Math.sin(0.35 + t * 2.75) : 1 - t * 0.9), drop = t * t * l * (weed ? 0.35 : 0.45); for (const e of [-1, 1]) { P.push(X + tx * ox + dx / L * l * t + tx * wj * e, y + up / L * l * t - drop, Z + tz * ox + dz / L * l * t + tz * wj * e); N.push(nx * 0.6, 0.8, nz * 0.6); C.push(c[0] * k * (0.55 + 0.45 * t), c[1] * k * (0.55 + 0.45 * t), c[2] * k * (0.55 + 0.45 * t)); } if (j) { const q = i0 + j * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    }
  }
  if (!I.length) return null; const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C.map((v) => v ** 2.2), 3)); g.setIndex(I); return g;
}
export const tuftMaterial = () => new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
