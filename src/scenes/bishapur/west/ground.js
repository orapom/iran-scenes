// The ground of the three places in the W, drawn finely in squares of the land's 10 m ring (as bank/ground.js does it by the river), so that the seams close:
// the mosque's hall and court with the undug earth, the pit at the N tower, the trodden way; the sunk rooms of the bath; the rubble under the arches.
import { BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Uint32BufferAttribute } from 'three';
import { groundY, fbm } from '../site.js';
import { groundLook } from '../landscape.js';
import { PATCHES, MQ, BATH, FIRE, patchAt, trod, sm } from './plan.js';

export const meta = {
  id: 'bishapur/west-ground', name: { fa: 'زمین مسجد جامع، گرمابه و چهارتاقی', en: 'Ground of the mosque, the bath and the four arches' }, kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 160, d: 170, h: 6 }, sources: ['u-map-69', 'i02-mosque-piers', 'sat-mosque', 'sat-octbath', 'sat-fire-temple'], budget: { tris: 190000 },
};
const K = { dust: new Color(0.62, 0.56, 0.46), earth: new Color(0.42, 0.35, 0.25), grass: new Color(0.3, 0.295, 0.165), straw: new Color(0.5, 0.425, 0.275), spoil: new Color(0.56, 0.485, 0.37) }, T = new Color();
// the colour over the land's own: i02 (green and straw between the piers, pale gypsum dust on the way), the satellite picture (pale spoil along the SE wall)
function tint(x, z, whole, c) {
  const f = fbm(x * 0.9, z * 0.9, 3), n = fbm(x * 0.16 + 7, z * 0.16, 3), g = fbm(x * 2.7, z * 2.7, 2);
  if (z > 440) {
    if (whole) return; const [u, v] = MQ.to(x, z), out = Math.max(-u, u - MQ.L, -v, v - MQ.W), near = sm(14, 2, out); if (near <= 0) return;
    T.copy(K.earth).lerp(K.grass, sm(0.4, 0.58, n + (f - 0.45) * 0.5)).lerp(K.straw, sm(0.5, 0.7, f) * 0.6); c.lerp(T, near * 0.85);
    const sp = v > MQ.W - 1 ? sm(9, 3, v - MQ.W) * sm(-3, 3, u) * sm(50, 44, u) : v < 1 ? sm(6, 1, -v) * 0.6 * sm(20, 26, u) * sm(56, 48, u) : 0; if (sp > 0) c.lerp(K.spoil, sp * (0.55 + f * 0.6));
    if (out < 0) { const w = trod(u, v); c.lerp(K.dust, Math.max(sm(1.7, 0.4, w + (f - 0.45) * 1.8) * 0.95, sm(0.42, 0.6, f + (u < 30 ? 0.03 : -0.06)) * 0.7)); }
    if (Math.hypot(u - 93.8, v + 2.9) < 4.6) c.lerp(K.earth, 0.8);
  } else if (x < -400) { const [a, b] = FIRE.to(x, z), m = Math.max(Math.abs(a), Math.abs(b)); c.lerp(whole ? K.dust : T.copy(K.spoil).lerp(K.straw, sm(0.42, 0.6, f) * 0.7), sm(whole ? 12 : 9, whole ? 9 : 4, m) * 0.85); }
  else if (!whole) { const [a, b] = BATH.to(x, z), m = Math.max(Math.abs(a), Math.abs(b)); c.lerp(m < BATH.half ? K.spoil : T.copy(K.earth).lerp(K.straw, f), sm(9, 6, m) * 0.85); }
  c.multiplyScalar(0.84 + g * 0.35);
}
// one patch, in steps; whole: 270
export function* patch(i, mat, whole = false) {
  const [x0, x1, z0, z1, N] = PATCHES[i], CELL = 10, st = CELL / N, nx = (x1 - x0) / st + 1, nz = (z1 - z0) / st + 1, H = new Float32Array(nx * nz); let t = performance.now(); const late = () => { if (performance.now() - t < 6) return false; t = performance.now(); return true; };
  const node = (x, z) => groundY(x, z) - 0.3, line = (v, F) => { const a = Math.floor(v / CELL + 1e-6) * CELL, k = (v - a) / CELL; return k < 1e-5 ? F(a) : F(a) * (1 - k) + F(a + CELL) * k; };
  for (let j = 0; j < nz; j++) { for (let q = 0; q < nx; q++) { const x = x0 + q * st, z = z0 + j * st; H[j * nx + q] = q === 0 || q === nx - 1 ? line(z, (a) => node(x, a)) : j === 0 || j === nz - 1 ? line(x, (a) => node(a, z)) : groundY(x, z) - 0.3 * sm(3, 0, Math.min(x - x0, x1 - x, z - z0, z1 - z)); } if (late()) yield; }
  const P = new Float32Array(nx * nz * 3), Q = new Float32Array(nx * nz * 3), C = new Float32Array(nx * nz * 3), R = new Float32Array(nx * nz * 2), B = new Float32Array(nx * nz), c = new Color(), h = (a, b) => H[Math.min(nz - 1, Math.max(0, b)) * nx + Math.min(nx - 1, Math.max(0, a))];
  for (let j = 0; j < nz; j++) { for (let q = 0; q < nx; q++) {
    const k = j * nx + q, x = x0 + q * st, z = z0 + j * st, hx = (h(q + 1, j) - h(q - 1, j)) / (2 * st), hz = (h(q, j + 1) - h(q, j - 1)) / (2 * st), l = Math.hypot(hx, 1, hz), curv = Math.max(-1, Math.min(1, ((h(q + 1, j) + h(q - 1, j) + h(q, j + 1) + h(q, j - 1)) / 4 - H[k]) * 5));
    const L = groundLook(x, z, H[k], Math.min(0.35, Math.hypot(hx, hz)), 0, c); tint(x, z, whole, c); P.set([x, H[k], z], k * 3); Q.set([-hx / l, 1 / l, -hz / l], k * 3); C.set([c.r, c.g, c.b], k * 3); R.set([0, L.ao * (1 - Math.max(0, curv) * 0.35)], k * 2); B[k] = 0;
  } if (late()) yield; }
  const I = new Uint32Array((nx - 1) * (nz - 1) * 6); let n = 0; for (let j = 0; j < nz - 1; j++) for (let q = 0; q < nx - 1; q++) { const a = j * nx + q; I.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], n); n += 6; }
  const g = new BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', Q, 3], ['aCol', C, 3], ['aRock', R, 2], ['aBed', B, 1]]) g.setAttribute(k, new Float32BufferAttribute(a, s)); g.setIndex(new Uint32BufferAttribute(I, 1));
  const m = new Mesh(g, mat); m.receiveShadow = true; m.name = 'west-ground-' + i; return m;
}
// takes a patch's squares out of the coarse ring for good, in place (whoever holds one of its index lists has them out too)
export function cut(mesh, lists, i) {
  const p = mesh.geometry.attributes.position, done = new Set(); for (const I of [...lists, mesh.geometry.index]) { if (done.has(I)) continue; done.add(I); const a = I.array; for (let t = 0; t < a.length; t += 3) { const x = (p.getX(a[t]) + p.getX(a[t + 1]) + p.getX(a[t + 2])) / 3, z = (p.getZ(a[t]) + p.getZ(a[t + 1]) + p.getZ(a[t + 2])) / 3; if (patchAt(x, z) === i) a[t + 1] = a[t + 2] = a[t]; } I.needsUpdate = true; }
}
export function build(ctx = {}) { const G = new Group(), g = patch(2, ctx.mat || new MeshStandardMaterial({ color: 0xa8977a, roughness: 0.95 })); let q; do q = g.next(); while (!q.done); q.value.position.set(-BATH.A[0], -BATH.floor, -BATH.A[1]); G.add(q.value); return G; }
