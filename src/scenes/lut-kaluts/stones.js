// Blocks of silt fallen from the castles, lying on the ramps under them (n28, n03), and the pebbles and clods of the floor
// near the viewpoint. Each block is flat-bedded like the wall it came from.
import { Group, InstancedMesh, IcosahedronGeometry, Matrix4, Quaternion, Euler, Vector3, Color } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { brickMaterial } from './caravanserai/bricks.js';
import { castleShape } from './castle.js';
import { simplex2 } from './noise.js';
import { rng } from '../../tex.js';
import { A, B, D as SE } from './caravanserai/plan.js';

export const meta = {
  id: 'lut-kaluts/stones', name: { fa: 'تکه‌های فروریختهٔ سیلت', en: 'Fallen silt blocks' }, kind: 'prop', place: 'lut-kaluts', made: 'code',
  size: { w: 1.4, d: 1.2, h: 0.9 }, sources: ['places/lut-kaluts/NOTES.md#the-castles'], budget: { tris: 260000 },
};
const n = simplex2(611), n2 = simplex2(613);
function rock(k, detail) {   // a worn block: a squared lump with level beds eaten into it
  const src = new IcosahedronGeometry(1, detail); src.deleteAttribute('normal'); src.deleteAttribute('uv'); const g = mergeVertices(src, 1e-4), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const m = Math.max(Math.abs(x), Math.abs(y) * 1.05, Math.abs(z)), s = 0.62 / m * 0.6 + 0.4; const f = s * (1 + 0.16 * n(x * 1.3 + k * 7, z * 1.3 + y) + 0.07 * n2(x * 3 + k, z * 3 - y * 2)) * (1 + 0.075 * Math.sign(n(y * 4.2 + k * 3, 0.5))); x *= f; z *= f * 0.86; y *= s * 0.78; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}
export function makeStones(P, ground, { phone = false } = {}) {
  const r = rng(77), list = [], group = new Group(), big = []; group.name = 'stones';
  for (const k of P.K) { if (Math.hypot(k.cx, k.cz) - k.r > 420) continue; const S = castleShape(k, ground), m = Math.round(S.per * (phone ? 0.25 : 0.55)); for (let i = 0; i < m; i++) { const a = S.P[Math.floor(r() * S.P.length)], j = r() * Math.PI * 2, d = k.H * (0.12 + 0.75 * r() * r()), x = a[0] + Math.cos(j) * d, z = a[1] + Math.sin(j) * d, s = S.sd(x, z); if (s > -k.H * 0.1) continue; list.push([x, z, Math.min(1.5, 0.10 / Math.pow(r() + 0.004, 0.62)) * (r() < 0.5 ? 0.7 : 1)]); } }
  for (let i = 0; i < (phone ? 260 : 900); i++) { const a = r() * Math.PI * 2, d = 2.5 + 60 * r() * r(), x = Math.cos(a) * d, z = Math.sin(a) * d; if (n(x * 0.06, z * 0.06) + r() * 0.7 < 0.25) continue; list.push([x, z, 0.012 + 0.05 * r() ** 4]); }
  for (const [p, q, N] of [[A, [-3.2, -0.5], 90], [B, [2.5, -1.5], 80], [SE, [-2, 2], 40]]) for (let i = 0; i < N; i++) { const a = r() * 6.28, d = 3.4 * Math.sqrt(r()), x = p[0] + q[0] + Math.cos(a) * d, z = p[1] + q[1] + Math.sin(a) * d; if (Math.hypot(x - p[0], z - p[1]) > 1.4) list.push([x, z, 0.05 + 0.2 * r() ** 3]); }
  const mat = brickMaterial(), M = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), s = new Vector3(), c = new Color();
  for (const [lo, hi, det] of [[0, 0.25, 1], [0.25, 9, 3]]) for (let k = 0; k < 3; k++) {
    const L = list.filter((t, i) => t[2] >= lo && t[2] < hi && i % 3 === k), m = new InstancedMesh(rock(k + det * 5, det), mat, L.length);
    L.forEach(([x, z, h], i) => { const f = h > 0.25 ? 0.25 : 0.9; e.set((r() - 0.5) * f, r() * 6.28, (r() - 0.5) * f); s.set(h * (0.8 + r() * 0.7), h * (0.7 + r() * 0.5), h * (0.8 + r() * 0.5)); v.set(x, ground(x, z) + s.y * 0.28, z); m.setMatrixAt(i, M.compose(v, q.setFromEuler(e), s)); const t = 0.92 + r() * 0.25; m.setColorAt(i, c.setRGB(0.50 * t, 0.325 * t, 0.225 * t)); if (h > 0.55) big.push([x, z, h * 0.75]); });
    m.castShadow = det > 1; m.receiveShadow = true; m.computeBoundingSphere(); m.name = 'stones-' + det + k; group.add(m);
  }
  return { group, at: (x, z) => big.some(([a, b, d]) => Math.abs(x - a) < d && Math.abs(z - b) < d), count: list.length };
}
export function build() { const g = new Group(); for (let k = 0; k < 3; k++) { const m = new InstancedMesh(rock(k + 15, 3), brickMaterial(), 1); m.setMatrixAt(0, new Matrix4().makeTranslation(k * 2 - 2, 0.6, 0)); m.setColorAt(0, new Color().setRGB(0.5, 0.325, 0.225)); g.add(m); } return g; }
