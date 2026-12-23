// Dripstone in the dark: a spiky white mass of flowstone, columns under a low dripstone roof, stumps and fallen stones round them (cave-2016-a and -b).
// Where in the hall they stand is not known from any source: placed by us against its east side.
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2 } from '../../tex.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/flowstone', name: { fa: 'چکیده‌ها و ستون‌های آهکی', en: 'Flowstone and stalagmites' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 21, d: 20, h: 11 }, sources: ['places/shapur-cave/NOTES.md#cave'], budget: { tris: 110000 },
};
// a body of revolution pulled out of round by vertical curtains and drips; col(v, n) its colour
function body(x, y, z, H, rad, seed, col, nu = 72, nv = 70) {
  const P = new Float32Array((nu + 1) * (nv + 1) * 3), C = new Float32Array(P.length), I = [], n = noise2(seed, 64);
  for (let j = 0, k = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) {
    const a = i / nu * Math.PI * 2, v = j / nv, ca = Math.cos(a), sa = Math.sin(a), f = n(ca * 3.1 + 20, sa * 3.1 + 20), curt = Math.abs(Math.sin(a * 7 + 3 * n(ca * 2 + 9, sa * 2 + 9 + v))) ** 2, d = n(ca * 9 + 30, sa * 9 + 30 + v * 7), [r, top] = rad(v, a, f);
    const q = r * (1 + 0.30 * (f - 0.5) + 0.09 * (curt - 0.5) + 0.26 * (d - 0.5)), c = col(v, d, curt); P.set([x + ca * q, y + H * v * top, z + sa * q], k * 3); C.set(c, k * 3);
    if (j < nv && i < nu) I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const p = j * (nu + 1), q = p + nu, x = N.getX(p) + N.getX(q), u = N.getY(p) + N.getY(q), w = N.getZ(p) + N.getZ(q), l = Math.hypot(x, u, w) || 1; N.setXYZ(p, x / l, u / l, w / l); N.setXYZ(q, x / l, u / l, w / l); } return g;
}
const mix = (a, b, t) => a.map((v, i) => Math.sqrt(v + (b[i] - v) * Math.min(1, Math.max(0, t)))), CREAM = [0.78, 0.72, 0.60], RUST = [0.46, 0.22, 0.09], GREY = [0.36, 0.32, 0.28];
export function build(ctx) {
  const g = new Group(), y = -12, L = []; g.name = 'flowstone';
  // the mass: spires of many heights grown together, creamy above, rusty at the foot
  const spire = (p, q) => (v, a, f) => [p * ((1 - v) ** 0.8 * (0.8 + 0.35 * f) + 0.10 * Math.sin(v * q + 5 * f) * (1 - v)) + 0.02, 0.85 + 0.3 * f], cream = (v, d, c) => mix(CREAM, RUST, 1.6 * d - 0.85 + 0.75 * (1 - v) ** 2);
  for (const [x, z, h, r, sd] of [[9.4, -72, 3.3, 1.5, 3], [8.6, -71.6, 2.5, 1.1, 5], [10.3, -72.2, 2.8, 1.25, 6], [8.0, -72.3, 1.8, 0.95, 7], [11.1, -71.9, 2.0, 1.0, 8], [9.8, -71.1, 1.7, 1.1, 9], [9.0, -72.9, 2.6, 1.1, 10], [10.5, -73, 1.9, 1.05, 12], [8.9, -70.9, 1.1, 0.8, 13], [10.9, -71.0, 1.0, 0.8, 14]]) L.push(body(x, y - 0.15, z, h, spire(r, 17 + sd), sd, cream, 44, 44));
  const pillar = (r0) => (v, a, f) => [r0 * (0.55 + 1.1 * Math.max(0, 0.16 - v) * 5 + 0.5 * (1 - v) + 0.12 * Math.sin(v * 21)) * (1 - v ** 7) + 0.02, 1];
  L.push(body(6.4, y, -76.6, 4.6, pillar(0.5), 11, (v, d, c) => mix(RUST, CREAM, 0.2 + 1.1 * v * c + 0.6 * (d - 0.5)), 48, 60), body(12.8, y, -75.6, 6.2, pillar(0.95), 17, (v, d) => mix(GREY, RUST, 1.2 * d - 0.3), 56, 70));
  for (const [x, z, h, r, s] of [[6.2, -70.5, 0.9, 0.8, 21], [12, -69, 1.5, 0.75, 23], [7.4, -74.2, 0.6, 1, 27], [11.2, -73.6, 1.1, 0.6, 31], [4.2, -73, 0.45, 0.7, 33]]) L.push(body(x, y - 0.1, z, h, (v, a, f) => [r * (1 - v ** 1.6) ** 0.6 + 0.02, 1 - 0.3 * f * (1 - v)], s, (v, d) => mix(CREAM, RUST, 1.3 * d - 0.5 + 0.3 * (1 - v)), 36, 24));
  // a low roof of dripstone juts from the east wall over them, carried by two columns, a fringe of stalactites along its edge
  const wall = (v, d, c) => mix(GREY, RUST, 1.3 * d - 0.35 + 0.3 * c), shelf = (R) => (v, a, f) => [R * Math.sqrt(Math.max(0.0004, 1 - (2 * v - 1) ** 2)) * (0.85 + 0.35 * f), 1];
  L.push(body(13.8, -6.3, -73.4, 3.6, shelf(8.4), 41, wall, 80, 40), body(15.5, -5.2, -67.5, 4.2, shelf(6), 43, wall, 60, 30));
  const column = (r0) => (v, a, f) => [r0 * (0.75 + 0.9 * Math.max(0, 0.2 - v) * 4 + 1.5 * Math.max(0, v - 0.75) * 3 + 0.10 * Math.sin(v * 26 + 3 * f)), 1];
  L.push(body(7.3, y - 0.1, -75.4, 7.2, column(0.55), 45, (v, d, c) => mix(RUST, CREAM, 0.1 + 1.0 * v + 0.7 * (d - 0.5)), 44, 70), body(12.4, y - 0.1, -74.4, 7.2, column(1.0), 47, wall, 52, 70));
  let q = 7; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 70; i++) { const a = 1.7 + rnd() * 2.9, r = 5.2 + rnd() * 2.4, h = 0.3 + 1.3 * rnd() ** 2, w = 0.05 + 0.09 * h, t = body(0, 0, 0, h, (v) => [w * (1 - v) ** 0.8 + 0.006, 1], 60 + (i % 9), (v, d) => mix(CREAM, RUST, 1.2 * d - 0.3), 9, 6); t.scale(1, -1, -1); t.translate(13.8 + Math.cos(a) * r, -5.75 + 0.25 * rnd(), -73.4 + Math.sin(a) * r); L.push(t); }
  // fallen stones all over the floor there
  for (let i = 0; i < 130; i++) { const a = rnd() * 6.283, r = 7.5 * Math.sqrt(rnd()), k = 0.08 + 0.3 * rnd() ** 3; L.push(body(8.6 + Math.cos(a) * r, y + 0.02, -72 + Math.sin(a) * r, k * 1.1, (v, b, f) => [k * Math.sqrt(Math.max(0.001, 1 - v ** 3)) * (0.7 + 0.6 * f), 0.8], 80 + (i % 13), (v, d) => mix(GREY, CREAM, 1.1 * d - 0.35), 10, 5)); }
  const m = new Mesh(mergeGeometries(L), rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.45 })); g.add(m); return g;
}
