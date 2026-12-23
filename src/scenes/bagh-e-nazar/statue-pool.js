// The pool of the east corner (shapur-1, -4): yellow-green water a hand below a blue rim, pale tiles round it, two dark rocks rising out of
// it, the statue towards its far side.
import { Group, IcosahedronGeometry, Mesh, Float32BufferAttribute } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould, offset, signed } from './geom.js';
import { water } from './water.js';
import { build as statue } from './statue.js';
import { CORNER, SPOOL as P, STATUE } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/statue-pool', name: { fa: 'استخر تندیس شاپور', en: 'Pool of the statue' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 23, d: 26, h: 4.8 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 70000 },
};
function rock(seed, s) {
  let g = new IcosahedronGeometry(1, 14); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, c = [], f = (x, y, z) => Math.sin(x * 3.1 + seed) * Math.sin(y * 4.3 + seed * 2) * Math.sin(z * 3.7) * 0.22 + Math.abs(Math.sin(x * 7 + z * 5 + seed)) * 0.12 + Math.sin(y * 13 + x * 9) * 0.05 - Math.pow(1 - Math.abs(Math.sin(x * 5.3 + y * 7.1 + seed) * Math.sin(z * 6.1 - y * 4.7 + seed * 1.7)), 6) * 0.17 + Math.abs(((x * 2.7 + y * 3.9 + z * 1.3 + seed) % 1 + 1) % 1 - 0.5) * 0.16;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = 1 + f(x, y, z), e = 0.6 + 0.9 * Math.max(0, k - 0.95); p.setXYZ(i, x * k * s[0], y * k * s[1], z * k * s[2]); c.push(0.052 * e, 0.045 * e, 0.041 * e); } g.computeVertexNormals(); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(p.count * 2), 2)); return g;
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), q = [[P.x0, P.z0], [P.x0, P.z1], [P.x1, P.z1], [P.x1, P.z0]], o = signed(q) < 0 ? q : q.slice().reverse();
  M.rim(offset(o, -0.55), 0.56, -0.6, P.rim, '#cfcfc6', '#c9cac3', '#4a93bd').rim(o, 0.16, 0.05, P.rim + 0.06, '#4a93bd', '#5fa6cc', '#3f86b0');
  for (const [a, b] of o.map((p, i) => [offset(o, -0.55)[i], offset(o, -0.55)[(i + 1) % 4]])) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let t = 0.5; t < L; t += 0.5) M.turned(a[0] + dx * t + dz * -0.27 * -1, a[1] + dz * t + dx * -0.27, Math.atan2(dz, dx) + Math.PI / 2, 0.5, 0.008, P.rim, P.rim + 0.002, '#8d8e88'); }
  const m = M.mesh(matt(S, 'spool', { grain: 0.18, size: 0.8, stain: 0.3 }), { name: 'rim' }); G.add(m); const st = statue(ctx); st.position.set(STATUE.x, 0, STATUE.z); st.rotation.y = -Math.PI / 2; G.add(st);
  const rm = matt(S, 'rock', { grain: 0.8, size: 0.7 }), rocks = [[-7.3, -4.7, 1, [0.66, 0.68, 0.9]], [-6.9, 3, 4, [0.7, 0.72, 0.86]], [-1.3, -11.6, 7, [0.45, 0.5, 0.5]], [-1.2, 11.4, 9, [0.35, 0.4, 0.45]]].map(([x, z, s, k]) => { const r = new Mesh(rock(s, k), rm); r.position.set(x, 0.18, z); r.castShadow = r.receiveShadow = true; r.name = 'rock'; return r; }); G.add(...rocks);
  // floating leaves and petals, drifted together in places (shapur-1, -3, -4)
  const L = new Mould(), lr = rng(75), hues = [[0.5, 0.44, 0.2], [0.4, 0.3, 0.12], [0.58, 0.54, 0.34], [0.3, 0.34, 0.1], [0.62, 0.6, 0.48]]; for (let i = 0; i < 900; i++) { const x = P.x0 + 0.3 + Math.pow(lr(), 1.3) * (P.x1 - P.x0 - 0.6), z = P.z0 + 0.3 + lr() * (P.z1 - P.z0 - 0.6), a = lr() * 6.283, s = 0.014 + lr() * lr() * lr() * 0.075, u = [Math.cos(a) * s, Math.sin(a) * s], v = [-u[1] * 0.42, u[0] * 0.42], y = P.water + 0.006; L.quad([x - u[0], y, z - u[1]], [x + v[0], y, z + v[1]], [x + u[0], y + 0.004, z + u[1]], [x - v[0], y, z - v[1]], hues[Math.floor(lr() * 5)]); }
  const lm = L.mesh(matt(S, 'floating', { grain: 0.2, size: 0.3 }, { side: 2 }), { cast: false, name: 'floating-leaves' }); G.add(lm);
  const w = water(S, ctx.renderer, o, [], P.water, { body: '#8b8a16', deep: '#4c5410', murk: 0.75 }, () => S.noMirror || []); G.add(w); G.userData.solids = [m, ...st.userData.solids]; G.userData.update = w.userData.update; G.userData.applyColors = w.userData.applyColors; G.position.set(CORNER.x, 0, CORNER.z); G.rotation.y = CORNER.lean - Math.PI / 2; return G;
}
