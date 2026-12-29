// A plain vaulted hollow of the size of a side iwan: what stands behind the opening until the real inside (side-iwan.js, iwan-net.js) has come. It rises over four wall arches. Until 29 Dec 2026 it bore the iwans' tile
// too; the real vault, a net of ribs, was then solved on a photo. Local frame as in sides.js: x along the wall, the face at z = 0, the iwan behind it.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { arch } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-vault', name: { fa: 'جای خالی ایوان‌های کناری پیش از آمدنشان', en: 'The plain hollow of a side iwan while it loads' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.82, d: 3.15, h: 5.2 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-great-band'], budget: { tris: 2200 },
};
const FOOT = { front: 7.5, back: 5.6 }, HB = 3.85, HS = 2.45, lerp = (a, b, t) => a + (b - a) * t;
const backBump = (a) => HB * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 1.75)), 0.6), sideBump = (t) => HS * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.1)), 0.6);
export const backLine = (hw, n = 32) => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.cos(i / n * Math.PI); return [a * hw, FOOT.back + backBump(a)]; });   // the back wall's arch, from left to right
const sideTop = (t) => lerp(FOOT.front, FOOT.back, t) + sideBump(t);   // t: 0 behind the broad arch, 1 at the back wall
// the vault over x = -hw..hw, z = -z0 .. -z1; o: the broad arch before it
export function vault(o, z0, z1, n = 36, m = 24) {
  const hw = o.w / 2, A = arch({ ...o, x: 0 }, 16).filter((p) => p[1] >= o.spring - 1e-6), front = (x) => { for (let i = 1; i < A.length; i++) if (x <= A[i][0] + 1e-9) { const [p, q] = [A[i - 1], A[i]]; return q[0] - p[0] < 1e-9 ? q[1] : lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0])); } return o.spring; };
  const P = [], U = [], I = [], S = (q) => Math.sin(q * Math.PI / 2); for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / m * 2 - 1, a = S(u), t = (S(v) + 1) / 2, bx = lerp(Math.max(0, front(a * hw) - FOOT.front), backBump(a), t), bz = sideBump(t); P.push(a * hw, lerp(FOOT.front, FOOT.back, t) + Math.cbrt(bx ** 3 + bz ** 3) + 0.01, -lerp(z0, z1, t)); U.push((u + 1) / 2, (v + 1) / 2); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, c, b, d, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); const q = g.toNonIndexed(); g.computeVertexNormals(); const N = g.attributes.normal, nn = []; for (const k of I) nn.push(N.getX(k), N.getY(k), N.getZ(k)); q.setAttribute('normal', new Float32BufferAttribute(nn, 3)); return q;
}
export function build(ctx) { const o = { w: 5.82, y0: 0.02, spring: 7.5, apex: 10.0 }; return new Mesh(vault(o, 1.75, 4.9).translate(0, 0, 3.3), shared(ctx).M.shellIwan); }
