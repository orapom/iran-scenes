// What ties the neighbours to the ground: the soft shade close in at their feet (the sun's shadow map starts a hand's breadth too far out)
// and the grass and weeds that grow against them (f278, f099).
import { Color, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry } from 'three';
import { Shade } from '../city/contact-shade.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { MAD, BASES, LAID, POST, TOWER, PDOOR, madGround, landY } from './plan.js';
import { madWalls, lowWalls, blockParts } from './masses.js';

export const meta = {
  id: 'bishapur/neighbours-feet', name: { fa: 'سایه و علف پای بناهای پیرامون کاخ', en: 'Shade and weeds at the feet of the buildings round the palace' },
  kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 1, d: 0.5, h: 0.3 },
  sources: ['f278', 'f099', 'f249'],
  budget: { tris: 40000 },
};
const quadOf = (x, z, l, w, b) => { const s = Math.sin(b), c = -Math.cos(b); return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) => [x + s * l / 2 * p - c * w / 2 * q, z + c * l / 2 * p + s * w / 2 * q]); };
export function feet() {
  const G = new Group(), A = new Shade((x, z) => madGround(...MAD.to(x, z))[0]), B = new Shade(landY); G.name = 'neighbours-feet';
  // round a quad, a little in under its faces; the sides turned away from its middle
  const ring = (S, q, w, k) => { const m = [0, 1].map((i) => q.reduce((s, p) => s + p[i], 0) / 4); q.forEach((a, i) => { const b = q[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if ((a[0] - m[0]) * nx + (a[1] - m[1]) * nz < 0) { nx = -nx; nz = -nz; } S.foot(a[0] - nx * 0.05, a[1] - nz * 0.05, b[0] - nx * 0.05, b[1] - nz * 0.05, nx, nz, w, k); }); };
  for (const w of madWalls()) ring(A, w.q, 0.6, 0.55);
  for (const [a, b, c, d, t] of lowWalls()) { const [x0, z0] = MAD.at(a, b), [x1, z1] = MAD.at(c, d); ring(A, quadOf((x0 + x1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), t, Math.atan2(x1 - x0, -(z1 - z0))), 0.3, 0.42); }
  for (const [u, v, w, t] of BASES) { const [x, z] = MAD.at(u, v); ring(A, quadOf(x, z, w, w, Math.atan2(MAD.c, -MAD.s) - t), 0.32, 0.7); }
  for (const p of blockParts()) ring(B, p.q, 0.8, 0.6); for (const s of LAID) ring(B, quadOf(s[0], s[1], s[2], s[3], s[5]), 0.36, 0.8);
  for (const s of [-1, 1]) ring(B, [[s * PDOOR.w, -TOWER.half], [s * TOWER.r, -TOWER.half], [s * TOWER.r, TOWER.half], [s * PDOOR.w, TOWER.half + 4.6]].map((p) => POST.at(...p)), 0.6, 0.5);
  for (const S of [A, B]) { const m = S.mesh(); m.renderOrder = 3; m.name = 'neighbours-shade'; G.add(m); }
  // weeds round the dressed blocks and at the piers' and the tower's feet
  const r = mulberry(417), T = [], c = new Color(), M = new Matrix4(), side = (q, n, d) => { for (let i = 0; i < n; i++) { const e = Math.floor(r() * 4), f = r(), a = q[e], b = q[(e + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = (r() - 0.15) * d, m = q.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if ((x - m[0]) * nx + (z - m[1]) * nz < 0) { nx = -nx; nz = -nz; } const X = x + nx * k, Z = z + nz * k; T.push([X, landY(X, Z) - 0.02, Z]); } };
  for (const s of LAID) side(quadOf(s[0], s[1], s[2], s[3], s[5]), s[0] < 460 ? 4 : 26, 0.35); for (const p of blockParts()) side(p.q, 90, 0.7);
  const im = new InstancedMesh(tuftGeometry(r, 12, 0.06, 0.26, 0.011, 0.26), swayMat(), T.length); T.forEach(([x, y, z], i) => { const s = 0.6 + r() * 0.8, a = r() * 6.3; im.setMatrixAt(i, M.set(Math.cos(a) * s, 0, Math.sin(a) * s, x, 0, s * (0.7 + r() * 0.6), 0, y, -Math.sin(a) * s, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); im.setColorAt(i, c.setRGB(0.34, 0.42, 0.14).lerp(new Color(0.76, 0.62, 0.34), r() < 0.35 ? 0.85 : r() * 0.3).multiplyScalar(0.75 + r() * 0.4)); });
  im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); im.name = 'neighbours-weeds'; G.add(im); return G;
}
export function build(ctx = {}) { const s = new Shade(() => 0), G = new Group(); for (const [a, b, c, d, x, z] of [[-1, -1, 1, -1, 0, -1], [1, -1, 1, 1, 1, 0], [1, 1, -1, 1, 0, 1], [-1, 1, -1, -1, -1, 0]]) s.foot(a, b, c, d, x, z, 0.4, 0.8); G.add(new Mesh(new PlaneGeometry(4, 4).rotateX(-Math.PI / 2), ctx.mat), s.mesh()); return G; }
