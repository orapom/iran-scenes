// The platform of the complete era: 12 hectares held up by mud-brick walls with buttresses and a sloping foot, 15 m over the
// plain; the causeway over the ravine from the Gate to the Royal City (outline and parapet inferred: README.md).
import { Mesh, Group, InstancedMesh, Matrix4, ShapeGeometry, Shape } from 'three';
import { Geo } from './geo.js';
import { TERRACE } from './plan.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
export const meta = { id: 'apadana-of-susa/terrace', name: { fa: 'سکوی کاخ و پل راه', en: 'The palace platform and the causeway' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 342, d: 355, h: 17 }, sources: ['NOTES.md#terrace'], budget: { tris: 16000 } };
export function build(env) {
  env = standalone(env, 'complete');
  const G = new Group(), g = new Geo(), t = new Geo(), mer = [], stop = new Geo(); G.name = 'terrace'; const Y = -17, n = TERRACE.length;
  let area = 0; TERRACE.forEach((p, k) => { const q = TERRACE[(k + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); const sg = area > 0 ? 1 : -1;
  const face = (a, b, y1, y0, out, batter) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz * out, nz = -ux * out, P = (s, o, y) => [a[0] + ux * s + nx * o, y, a[1] + uz * s + nz * o], Q = (p, q, r, s) => (out * 1 > 0 ? g.quad(p, q, r, s) : g.quad(q, p, s, r));
    Q(P(L + batter, batter, y0), P(-batter, batter, y0), P(0, 0, y1), P(L, 0, y1)); const m = Math.max(1, Math.round(L / 12)), st = L / m;
    for (let k = 0; k < m; k++) { const s = (k + 0.5) * st, w = 2.4, d = 1.1; Q(P(s + w / 2, batter + d, y0), P(s - w / 2, batter + d, y0), P(s - w / 2, d, y1), P(s + w / 2, d, y1)); Q(P(s - w / 2, batter + d, y0), P(s - w / 2, batter - 0.2, y0), P(s - w / 2, -0.2, y1), P(s - w / 2, d, y1)); Q(P(s + w / 2, batter - 0.2, y0), P(s + w / 2, batter + d, y0), P(s + w / 2, d, y1), P(s + w / 2, -0.2, y1)); Q(P(s + w / 2, d, y1), P(s - w / 2, d, y1), P(s - w / 2, -0.6, y1), P(s + w / 2, -0.6, y1)); }
    return { L, ux, uz, P }; };
  g.tint(0.98, 0.95, 0.9);
  const parapet = (f, a, b) => { const Q = (p, q, r, s) => g.quad(p, q, r, s), box = (s0, s1, o0, o1, y0, y1) => { const A = [f.P(s0, o0, y0), f.P(s1, o0, y0), f.P(s1, o1, y0), f.P(s0, o1, y0)], up = (p) => [p[0], y1, p[2]]; for (let k = 0; k < 4; k++) { const p = A[k], q = A[(k + 1) % 4]; g.quad(q, p, up(p), up(q)); g.quad(p, q, up(q), up(p)); } const T = A.map(up); g.quad(T[0], T[1], T[2], T[3]); g.quad(T[3], T[2], T[1], T[0]); }; box(a, b, -0.7, 0.1, -0.3, 1.1); const m = Math.max(1, Math.round((b - a) / 1.9)), st = (b - a) / m; for (let k = 0; k < m; k++) { const p = f.P(a + (k + 0.5) * st, -0.3, 1.1); mer.push([p[0], p[1], p[2], Math.atan2(-f.uz, f.ux)]); } };
  for (let k = 0; k < n; k++) { const a = TERRACE[k], b = TERRACE[(k + 1) % n], f = face(a, b, 0, Y, sg, 2.4); // the gate's way out breaks the eastern parapet
    if (a[0] === 192 && b[0] === 192) { parapet(f, 0, 134.6 - 60); parapet(f, 145.4 - 60, f.L); } else parapet(f, 0, f.L); }
  // the causeway: a walled road 9.6 m wide on a solid core
  const c0 = [192, 135.2], c1 = [262, 135.2], d0 = [192, 144.8], d1 = [262, 144.8], fa = face(c0, c1, 0, Y, sg, 1.6), fb = face(d1, d0, 0, Y, sg, 1.6); parapet(fa, 0, 62); parapet(fb, 8, 70);
  const wm = surf(env.u, { tex: 'plaster', tile: [3.6, 3.6], color: 0xe2cdaa, stain: 0.45, far: true, streak: true, side: 2 }), w = new Mesh(g.build(), wm); w.castShadow = w.receiveShadow = true; w.name = 'terrace-walls'; G.add(w);
  const top = new Geo(); top.tint(1, 1, 1); const sh = new Shape(TERRACE.map(([x, z]) => ({ x, y: -z }))); const s = new ShapeGeometry(sh); s.rotateX(-Math.PI / 2); s.translate(0, -0.04, 0); const cn = new Float32Array(s.attributes.position.count * 3).fill(1); s.setAttribute('color', new (s.attributes.position.constructor)(cn, 3)); const fl = new Mesh(s, surf(env.u, { tex: 'earth', tile: [3.6, 3.6], color: 0xf3e6d0, far: true, stain: 0.35, bump: 0.6 })); fl.receiveShadow = true; fl.name = 'terrace-top'; G.add(fl);
  t.tint(1, 1, 1); t.box(191.8, -0.3, 135, 262, 0.0, 145); t.box(256, -0.3, 130, 287, 0.02, 159.2); t.box(256, -0.3, 159, 287, 0.02, 200); const pv = new Mesh(t.build(), surf(env.u, { tex: 'paving', tile: [2.88, 2.88], stain: 0.35, far: true })); pv.receiveShadow = true; pv.name = 'causeway-road'; G.add(pv);
  const m = new Geo(); m.tint(1, 1, 1); for (let k = 0; k < 4; k++) m.box(-0.72 + k * 0.18, k * 0.28 - 0.02, -0.27, 0.72 - k * 0.18, (k + 1) * 0.28, 0.27); const im = new InstancedMesh(m.build(), wm, mer.length), M = new Matrix4(); mer.forEach(([x, y, z, r], k) => im.setMatrixAt(k, M.makeRotationY(r).setPosition(x, y, z))); im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); G.add(im); G.userData.floors = [fl, pv]; G.userData.walls = w; return G;
}
