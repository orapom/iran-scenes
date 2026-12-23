// The mountain closed round the cave: the measured cliff and slope (cliff.js) were made to be seen from before the mouth, and the 30 m land stops short of them.
// This sheet, 2.5 m fine, lies just under both where they are, meets the land at its own rim, and is drawn between the two like a stretched skin, so that the
// cave can be seen from the valley and from the air without a gap. Open before the mouth. No source for the ground between: smooth, and no more.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { lipZ } from './plan.js';
export const COLLAR = [-125, 145, -125, 95];      // x0, x1, z0, z1 in the cave's frame
const D = 2.5, [X0, X1, Z0, Z1] = COLLAR, NX = (X1 - X0) / D + 1, NZ = (Z1 - Z0) / D + 1;
export function* steps({ sheets, height, uvAt, mat }) {      // height(x, z): the land's, as it is drawn
  const n = NX * NZ, E = new Float32Array(n).fill(NaN);
  for (const m of sheets) { const p = m.geometry.attributes.position, I = m.geometry.index.array; for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t], I[t + 1], I[t + 2]], ax = (p.getX(a) - X0) / D, az = (p.getZ(a) - Z0) / D, bx = (p.getX(b) - X0) / D, bz = (p.getZ(b) - Z0) / D, cx = (p.getX(c) - X0) / D, cz = (p.getZ(c) - Z0) / D, S = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(S) < 1e-9) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(az, bz, cz))); j <= Math.min(NZ - 1, Math.max(az, bz, cz)); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); i <= Math.min(NX - 1, Math.max(ax, bx, cx)); i++) { const u = ((bx - i) * (cz - j) - (cx - i) * (bz - j)) / S, v = ((cx - i) * (az - j) - (ax - i) * (cz - j)) / S, w = 1 - u - v; if (u < -1e-3 || v < -1e-3 || w < -1e-3) continue; const y = p.getY(a) * u + p.getY(b) * v + p.getY(c) * w, k = j * NX + i; if (!(E[k] >= y)) E[k] = y; }
  } yield; }
  // known: the sheets, and the land at the rim; between them the mean of the neighbours, over and over
  const H = new Float32Array(n), free = []; const roof = (x, z) => x > -17 && x < 34 && z < lipZ(x) + 1 && z > -60;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * D, z = Z0 + j * D, rim = Math.min(i, j, NX - 1 - i, NZ - 1 - j), far = Math.hypot(Math.max(0, x - 100, -78 - x), Math.max(0, z - 62, -62 - z)); H[k] = height(x, z); if (rim < 3 || far > 34) continue; if (E[k] === E[k]) H[k] = E[k]; else if (z < lipZ(x) + 14) free.push(k); }      // (below the mouth the land itself goes on)
  for (let r = 0; r < 150; r++) { for (const k of free) H[k] += ((H[k - 1] + H[k + 1] + H[k - NX] + H[k + NX]) / 4 - H[k]) * 1.6; if (r % 40 === 39) yield; }
  const P = new Float32Array(n * 3), U = new Float32Array(n * 2), I = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * D, z = Z0 + j * D, inn = E[k] === E[k] && [k - 1, k + 1, k - NX, k + NX].every((q) => E[q] === E[q]); let y = H[k] - (inn ? 0.35 : 0.05); if (roof(x, z)) y = Math.max(y, 15); P.set([x, y, z], k * 3); U.set(uvAt(x, z), k * 2); }
  const open = (k) => { const x = P[k * 3], z = P[k * 3 + 2]; return x > -18 && x < 35 && z > lipZ(x) - 2.6 && z < lipZ(x) + 8; };
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; if (open(a) || open(b) || open(c) || open(d)) continue; I.push(a, c, b, b, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('uv', new BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new Mesh(g, mat); m.name = 'collar'; return m;
}
