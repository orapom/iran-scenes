// The two white marble lions lying on green stone plinths at the portal's foot, heads towards the door (green-palace-012, 109, 116, 140): a solid field of soft bodies and mane locks, meshed.
import { whole } from '../slices.js';
import { Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { Soup } from '../white-palace/geo.js';
import { materials } from './stone.js';
import { placed, ZB } from './plan.js';

export const meta = {
  id: 'saadabad-palace/green-palace-lions', name: { fa: 'شیرهای مرمر کاخ سبز', en: 'Green Palace: marble lions' },
  kind: 'statue', place: 'saadabad-palace', made: 'code', size: { w: 1.35, d: 0.6, h: 0.95 },
  sources: ['places/saadabad-palace/refs/green-palace (012, 109, 116, 140)'], budget: { tris: 40000 },
};
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
const cap = (x, y, z, a, b, r0, r1) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - (r0 + (r1 - r0) * t); };
// lying along +x, 1.28 m long, the head turned a little outward
export function lion(x, y, z) {
  let d = cap(x, y, z, [-0.40, 0.20, 0], [0.12, 0.23, 0], 0.17, 0.165); d = smin(d, cap(x, y, z, [0.12, 0.26, 0], [0.30, 0.42, 0.01], 0.17, 0.13), 0.1); for (const s of [-1, 1]) { d = smin(d, cap(x, y, z * 1.25, [-0.44, 0.19, s * 0.13], [-0.26, 0.15, s * 0.19], 0.15, 0.11), 0.05); d = smin(d, cap(x, y, z, [-0.27, 0.06, s * 0.21], [-0.02, 0.045, s * 0.21], 0.052, 0.045), 0.04); d = smin(d, cap(x, y, z, [0.20, 0.22, s * 0.12], [0.26, 0.07, s * 0.14], 0.085, 0.055), 0.06); d = smin(d, cap(x, y, z, [0.24, 0.055, s * 0.14], [0.56, 0.05, s * 0.13], 0.05, 0.052), 0.04); }
  d = smin(d, cap(x, y, z, [-0.56, 0.10, 0.02], [-0.42, 0.05, 0.27], 0.03, 0.028), 0.04); d = smin(d, cap(x, y, z, [-0.42, 0.05, 0.27], [-0.20, 0.30, 0.17], 0.024, 0.036), 0.03);
  const hx = x - 0.38, hy = y - 0.60, hz = z - 0.03, a = Math.atan2(hy, hx * 0.6 + Math.abs(hz)), lock = 0.016 * Math.sin(a * 9 + y * 18) * Math.sin(z * 34 + x * 21) + 0.010 * Math.sin(y * 62 + x * 25 + z * 17); let m = Math.hypot(hx * 1.05, hy * 0.95, hz * 1.12) - 0.185; m = smin(m, cap(x, y, z, [0.28, 0.44, 0.01], [0.36, 0.30, 0.02], 0.155, 0.10), 0.08) - lock; d = smin(d, m, 0.03);
  let f = cap(x, y, z, [0.45, 0.60, 0.04], [0.575, 0.565, 0.05], 0.105, 0.066); f = smin(f, cap(x, y, z, [0.52, 0.515, 0.045], [0.575, 0.51, 0.05], 0.05, 0.042), 0.02); f = smin(f, cap(x, y, z, [0.52, 0.665, 0.045], [0.60, 0.60, 0.05], 0.034, 0.03), 0.02); for (const s of [-1, 1]) { f = Math.max(f, 0.02 - Math.hypot(x - 0.565, y - 0.635, z - 0.045 - s * 0.045) + 0.0); f = smin(f, cap(x, y, z, [0.40, 0.735, 0.03 + s * 0.11], [0.42, 0.765, 0.03 + s * 0.115], 0.036, 0.022), 0.02); } f = Math.max(f, -(Math.hypot((x - 0.63) * 0.5, (y - 0.540) * 2.4, (z - 0.05) * 0.7) - 0.022)); return Math.max(smin(d, f, 0.02), -y); }
// surface nets over a box of cells e wide
export function nets(fn, lo, hi, e) {
  const N = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / e) + 1), id = (i, j, k) => (k * N[1] + j) * N[0] + i, F = new Float32Array(N[0] * N[1] * N[2]); for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) F[id(i, j, k)] = fn(lo[0] + i * e, lo[1] + j * e, lo[2] + k * e);
  const V = new Int32Array(F.length).fill(-1), P = [], I = [], E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) { const c = Array.from({ length: 8 }, (_, q) => F[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]); let n = 0, x = 0, y = 0, z = 0; for (const [a, b] of E) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; } if (n) { V[id(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / n) * e, lo[1] + (j + y / n) * e, lo[2] + (k + z / n) * e); } }
  const Q = (a, b, c, d, f) => (f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c)); for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const a = F[id(i, j, k)] < 0; if (a !== F[id(i + 1, j, k)] < 0) Q(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a); if (a !== F[id(i, j + 1, k)] < 0) Q(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], a); if (a !== F[id(i, j, k + 1)] < 0) Q(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a); }
  const g = new BufferGeometry(), A = []; for (let i = 0; i < P.length; i += 3) { let o = 0; const [x, y, z] = [P[i], P[i + 1], P[i + 2]], h = 0.02, n = [fn(x + h, y, z) - fn(x - h, y, z), fn(x, y + h, z) - fn(x, y - h, z), fn(x, y, z + h) - fn(x, y, z - h)], L = Math.hypot(...n) || 1; for (const s of [0.03, 0.07]) o += Math.max(0, s - fn(x + (n[0] / L) * s, y + (n[1] / L) * s, z + (n[2] / L) * s)) / s; A.push(Math.max(0.3, 1 - o * 0.4), 0); }
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(P.flatMap((v, i) => (i % 3 === 2 ? [] : [v])), 2)); g.setAttribute('aLit', new Float32BufferAttribute(A, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function* steps() {
  const M = materials(), g = placed('green-palace-lions'), G = nets(lion, [-0.70, -0.03, -0.36], [0.72, 0.86, 0.40], 0.0165), p = new Soup(); for (const s of [-1, 1]) { yield; const m = new Mesh(G, M.marble); m.position.set(s * 3.02, 0.26, ZB + 0.40); m.rotation.y = s > 0 ? Math.PI : 0; m.name = 'gp-lion'; m.castShadow = m.receiveShadow = true; yield; g.add(m); yield; p.box(s * 3.02 - 0.72, -0.05, ZB, s * 3.02 + 0.72, 0.26, ZB + 0.78, 'y'); } yield; g.add(p.mesh(M.dado, 'gp-lion-plinths')); g.userData.solids = [g]; return g;
}
export function build() { return whole(steps()); }
