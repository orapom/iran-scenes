// Soft-joined round forms (distance fields) and the mesher that turns one into a smooth body by surface nets, a few milliseconds at a time (a generator).
// Only the cat is still made this way, when someone comes near it; statue, relief and beasts are shipped ready made (sculpt/).
import { BufferGeometry, Float32BufferAttribute } from 'three';

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb, sq = 1) => { const vx = bx - ax, vy = by - ay, vz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy + (z - az) * vz) / (vx * vx + vy * vy + vz * vz))), dx = x - ax - vx * t, dy = y - ay - vy * t, dz = (z - az - vz * t) / sq; return (Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * t) * Math.min(1, sq); };
export const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const X = (x - cx) / rx, Y = (y - cy) / ry, Z = (z - cz) / rz, k = Math.sqrt(X * X + Y * Y + Z * Z); return (k - 1) * Math.min(rx, ry, rz); };
// field(x, y, z): the distance to the surface; the grid is read coarse first, fine only near it
export function* net(step, [x0, y0, z0], [w, tall, deep], field) {
  const nx = Math.ceil(w / step / 4) * 4 + 1, ny = Math.ceil(tall / step / 4) * 4 + 1, nz = Math.ceil(deep / step / 4) * 4 + 1, D = new Float32Array(nx * ny * nz).fill(9), at = (i, j, k) => i + nx * (j + ny * k), X = (i) => x0 + i * step, Y = (j) => y0 + j * step, Z = (k) => z0 + k * step;
  for (let k = 0; k < nz - 1; k += 4) for (let j = 0; j < ny - 1; j += 4) { yield; for (let i = 0; i < nx - 1; i += 4) { const c = field(X(i + 2), Y(j + 2), Z(k + 2)); if (Math.abs(c) > step * 6.5) { if (c < 0) for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) for (let e = 0; e <= 4; e++) { const q = at(i + a, j + b, k + e); if (D[q] === 9) D[q] = c; } continue; } for (let e = 0; e <= 4; e++) for (let b = 0; b <= 4; b++) for (let a = 0; a <= 4; a++) { const q = at(i + a, j + b, k + e); if (D[q] === 9 || D[q] < -step * 5) D[q] = field(X(i + a), Y(j + b), Z(k + e)); } } }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++, yield) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = D[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[at(i, j, k)] = P.length / 3; P.push(X(i + sx / n), Y(j + sy / n), Z(k + sz / n));
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = D[at(i, j, k)] < 0;
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s); if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s); if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s); }
  const N = new Float32Array(P.length), C = new Float32Array(P.length), e = 0.004; for (let i = 0; i < P.length; i += 3) { if (i % 900 === 0) yield; const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), c = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; const o = Math.min(1, Math.max(0.35, 0.4 + field(x + a / l * 0.045, y + b / l * 0.045, z + c / l * 0.045) / 0.045 * 0.6)); C.fill(o, i, i + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
