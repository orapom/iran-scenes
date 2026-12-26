// Grass on the palace today: low dense mats in ragged patches on the floors and along the wall feet with taller blades
// among them (b052, f110, f219), leafy weeds rooted in the walls' joints (b017, f219), grass on the broken tops (f003,
// f219: thick on the SE side). Drawn only from near by.
import { Group, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Object3D, Color, Vector3, Quaternion } from 'three';
import { WIND } from '../landscape.js';
import { fbm, groundY } from '../site.js';
import { mulberry, FLOORS, TEMPLE, PF, toWorld } from './plan.js';
import { scatterSteps } from './scatter.js';
import { bankRise } from './banks.js';
import { pathDist } from './paths.js';

export const meta = {
  id: 'bishapur/palace-plants', name: { fa: 'علف‌های کف و دیوارهای کاخ', en: 'Palace: grass on floors and wall tops' },
  kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 160, d: 108, h: 0.4 },
  sources: ['b052', 'f110', 'f219', 'f003', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 1500000 },
};

// a tuft of blades; low: a mat's tuft, short, dense and spreading; leaf: a weed's broad leaves, drooping
function tuft(r, blades, { low = false, leaf = false } = {}) {
  const P = [], T = [], R = low ? 0.17 : leaf ? 0.03 : 0.1;
  for (let b = 0; b < blades; b++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * R, x = Math.cos(a) * d, z = Math.sin(a) * d, h = leaf ? 0.02 + r() * 0.07 : low ? 0.022 + Math.pow(r(), 2) * 0.05 : 0.07 + r() * 0.15, l = low ? 0.7 + r() * 1.3 : leaf ? 0.9 + r() * 1.2 : 0.3 + r() * 0.8, w = leaf ? 0.007 + r() * 0.008 : 0.0025 + r() * 0.003, e = a + (r() - 0.5) * 1.6;
    const ca = -Math.sin(e) * w, sa = Math.cos(e) * w, mx = x + Math.cos(e) * h * l * 0.4, mz = z + Math.sin(e) * h * l * 0.4, tx = x + Math.cos(e) * h * l, tz = z + Math.sin(e) * h * l, my = h * (leaf ? 0.8 : 0.65), ty = leaf ? h * 0.7 : h;
    P.push(x - ca, 0, z - sa, x + ca, 0, z + sa, mx + ca, my, mz + sa, x - ca, 0, z - sa, mx + ca, my, mz + sa, mx - ca, my, mz - sa, mx - ca, my, mz - sa, mx + ca, my, mz + sa, tx, ty, tz); T.push(0, 0, 0.6, 0, 0.6, 0.6, 0.6, 0.6, 1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aT', new Float32BufferAttribute(T, 1)); const n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new Float32BufferAttribute(n, 3)); return g;
}

// a high tussock: thin blades and stalks standing up and arching out
function tussock(r, n) {
  const P = [], T = [], N = [];
  for (let b = 0; b < n; b++) {
    const e = r() * 6.283, d = Math.sqrt(r()) * 0.09, x = Math.cos(e) * d, z = Math.sin(e) * d, h = 0.24 + r() * 0.36, l = 0.06 + r() * 0.3, w = 0.0018 + r() * 0.0022, q = e + (r() - 0.5), c = -Math.sin(q) * w, s = Math.cos(q) * w;
    const [A, B, C] = [[0, 0, 1], [0.55, l * 0.3, 0.8], [1, l, 0]].map(([t, o, k]) => [x + Math.cos(q) * o, h * (t - (t === 1 ? l * 0.35 : 0)), z + Math.sin(q) * o, k]);
    const p = (v, sg) => P.push(v[0] + c * sg * v[3], v[1], v[2] + s * sg * v[3]);
    p(A, -1); p(A, 1); p(B, 1); p(A, -1); p(B, 1); p(B, -1); p(B, -1); p(B, 1); p(C, 0); T.push(0, 0, 0.55, 0, 0.55, 0.55, 0.55, 0.55, 1); for (let i = 0; i < 9; i++) N.push(0, 1, 0);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aT', new Float32BufferAttribute(T, 1)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); return g;
}

export function build(ctx = {}) { const it = steps(ctx); let q; while (!(q = it.next()).done); return q.value; }
export function* steps(ctx = {}) {
  const G = new Group(); G.name = 'palace-plants'; if (ctx.era === 'complete') return G;
  const r = mulberry(2917), mats = [], tall = [], weeds = [], green = [0.27, 0.4, 0.1], fresh = [0.36, 0.5, 0.13], dry = [0.95, 0.82, 0.5], turfG = [0.32, 0.44, 0.1];
  const hall = (x, z) => Math.abs(x) < 11.3 && Math.abs(z) < 11.4 || Math.abs(x) < 18.2 && Math.abs(z) < 4.4 || Math.abs(z) < 19 && Math.abs(x) < 4.1;
  let n0 = 0; for (const f of ctx.faces || []) {
    if (++n0 % 60 === 0) yield;
    const l = f.u1 - f.u0, s = f.n[0] + f.n[1], w = (o, u) => (f.n[0] ? [f.c + s * o, u] : [u, f.c + s * o]); if (f.kind === 'back') continue;
    if (f.lo0 > -0.1 && f.lo0 < 0.05) {   // the wall feet: a ragged green strip, tall grass where it is thickest
      const [fx, fz] = w(0.3, (f.u0 + f.u1) / 2), n = Math.max(0, fbm(fx * 0.28 + 11, fz * 0.28, 2) * 3.4 - 1.25);
      for (let k = Math.floor(l * n * 16 + r()); k > 0; k--) { const [x, z] = w(0.02 + Math.pow(r(), 1.6) * 0.8 * n, f.u0 + r() * l); mats.push([x, -0.01, z, 0.8 + r() * 0.7, r() < 0.85 ? green : dry]); }
      for (let k = Math.floor(l * n * 3.5 + r()); k > 0; k--) { const [x, z] = w(0.02 + Math.pow(r(), 2) * 0.35, f.u0 + r() * l); tall.push([x, -0.02, z, 0.7 + r() * 0.9, r() < 0.65 ? green : dry]); }
    }
    // weeds rooted in the joints (b017, f219: tens of them on the SE side, few on the sunny NE wall)
    const hi = Math.min(f.hi0, f.hi1); if (f.kind !== 'jamb' && hi > 1) for (let k = Math.floor(l * hi * (f.c > 9 && f.n[1] ? 0.42 : 0.2) + r()); k > 0; k--) { const [x, z] = w(0.02, f.u0 + r() * l); weeds.push([x, Math.max(f.lo0, 0) + 0.2 + r() * (hi - Math.max(f.lo0, 0) - 0.3), z, 0.35 + Math.pow(r(), 2) * 0.8, r() < 0.7 ? [0.4, 0.5, 0.2] : [0.5, 0.5, 0.27], f.n]); }
  }
  for (const [x0, z0, x1, z1, h0, h1, h2, h3] of ctx.tops || []) {   // the tops, thick on the SE side
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, n = (x1 - x0) * (z1 - z0) * Math.max(0, fbm(cx * 0.35 + 5, cz * 0.35, 2) + (cz > 8 ? 0.1 : 0) - 0.47) * 2, y = (h0 + h1 + h2 + h3) / 4;
    for (let k = Math.floor(n * 16 + r()); k > 0; k--) tall.push([x0 + (x1 - x0) * r(), y - 0.03, z0 + (z1 - z0) * r(), 0.8 + r() * 1.1, r() < 0.25 ? fresh : dry]);
    for (let k = Math.floor(n * 16 + r()); k > 0; k--) mats.push([x0 + (x1 - x0) * r(), y + 0.01, z0 + (z1 - z0) * r(), 1 + r() * 0.8, r() < 0.5 ? green : dry]);
  }
  // high dry tussocks and fresh ones among them, in clumps at the walls' feet (f110: 0.4-0.8 m, left of the great door)
  const straw = []; for (const [x, z, n, R] of [[12.6, -4.0, 26, 1.3], [14.4, -3.9, 16, 0.9], [17.6, 3.7, 14, 0.9], [16, 4.1, 9, 0.8], [10.7, -7.5, 9, 0.8], [-10.8, 9, 10, 1], [3.6, 17.8, 10, 0.8], [-3.7, 14, 8, 0.8], [-17.6, -3.8, 9, 0.8], [10.6, 10.4, 12, 1], [-26.4, -20, 14, 1.2], [-43.2, -8, 12, 1.2]]) for (let k = 0; k < n; k++) { const a = r() * 6.283, d = Math.pow(r(), 0.7) * R; straw.push([x + Math.cos(a) * d * 1.5, -0.02, z + Math.sin(a) * d * 0.5, 0.7 + r() * 0.75, r() < 0.78 ? [1.75, 1.45, 0.92] : [0.8, 0.95, 0.36]]); }
  // the floors' mats: patches of all sizes with ragged edges, more of them away from the hall's middle (b052, f219)
  for (let i = 0; i < 330; i++) {
    if (i % 40 === 0) yield;
    const court = i > 210, x = court ? -44 + r() * 18.6 : (r() - 0.5) * 37, z = court ? -30 + r() * 44 : (r() - 0.5) * 38; if (!court && !hall(x, z)) continue;
    if (!court && r() > 0.2 + Math.hypot(x, z) / 15) continue; const R = 0.12 + Math.pow(r(), 3.2) * 1.9, sq = 0.4 + r() * 0.6, a = r() * 3.1, cs = Math.cos(a), sn = Math.sin(a);
    for (let k = Math.ceil(R * R * sq * 75); k > 0; k--) { const q = Math.pow(r(), 0.65) * R, t = r() * 6.283, u = Math.cos(t) * q, v = Math.sin(t) * q * sq, px = x + u * cs - v * sn, pz = z + u * sn + v * cs; if (fbm(px * 1.7, pz * 1.7, 2) < 0.4 || !court && !hall(px, pz)) continue; mats.push([px, -0.01, pz, 0.7 + r() * 0.7, r() < 0.88 ? (r() < 0.4 ? fresh : green) : dry]); if (R > 0.7 && r() < 0.12) tall.push([px, -0.01, pz, 0.6 + r() * 0.6, r() < 0.7 ? green : dry]); }
  }
  // the turf outside: blades over the mounds round the palace (turf.js colours the ground under them), none on the floors,
  // in the walls or in the temple's pit
  const field = [], built = [...FLOORS, [-26, -31, 32, 27], [28, -16, 70, 9], [-47, -34, -23, 25], [-69, -42.6, -46, 22], [-30, 26, -8, 49]];
  for (let i = 0; i < 130000 && field.length < 34000; i++) {
    if (i % 4000 === 0) yield;
    const x = -78 + r() * 160, z = -48 + r() * 108; if (built.some((b) => x > b[0] - 0.3 && x < b[2] + 0.3 && z > b[1] - 0.3 && z < b[3] + 0.3)) continue;
    if (Math.abs(x - TEMPLE.x) < 13 && Math.abs(z - TEMPLE.z) < 16) continue; if (pathDist(x, z) < 0.25 || Math.hypot(x + 35, z - 45) < 13) continue; const [wx, wz] = toWorld(x, z); if (wx < 448 || wx > 634 || wz < -228 || wz > -112) continue;
    if (fbm(wx * 0.21, wz * 0.21, 3) < 0.4 + r() * 0.14) continue; field.push([x, groundY(wx, wz) - PF - 0.03 + bankRise(x, z), z, 0.55 + r() * 1.0, r() < 0.72 ? turfG : dry]);
  }
  // the iwan's floor is meadow now (b105)
  for (let i = 0; i < 5200; i++) { const x = 25.9 + r() * 21, z = -6.7 + r() * 14.6; if (x > 30.2 && x < 33 || fbm(x * 0.22 + 3, z * 0.22, 3) < 0.4 + r() * 0.1) continue; (r() < 0.6 ? mats : tall).push([x, -0.02, z, 0.6 + r() * 0.8, r() < 0.8 ? turfG : dry]); }
  const mat = new MeshStandardMaterial({ roughness: 0.9, side: 2 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uWind = WIND; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT; varying float vT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvT = aT; vec3 rW = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float sw = (sin(uWind * 2.1 + rW.x * .6 + rW.z * .4) * .6 + sin(uWind * 3.7 + rW.z) * .4) * .035 * aT; transformed.x += sw; transformed.z += sw * .5;`); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.5 + 0.6 * vT;'); };
  mat.customProgramCacheKey = () => 'bsp-palace-grass';
  const o = new Object3D(), c = new Color(), up = new Vector3(0, 1, 0), v = new Vector3(), q4 = new Quaternion();
  const set = ([x, y, z, s, k, n], i, m) => {
    o.position.set(x, y, z); o.quaternion.setFromAxisAngle(up, r() * 6.3); if (n) o.quaternion.premultiply(q4.setFromUnitVectors(up, v.set(n[0], 0.7, n[1]).normalize()));
    o.scale.set(s, s * (0.75 + r() * 0.5), s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const b = 0.75 + r() * 0.5; m.setColorAt(i, c.setRGB(k[0] * b, k[1] * b, k[2] * b));
  };
  G.add(yield* scatterSteps(mats, tuft(r, 16, { low: true }), mat, set, { cell: 8, range: 30, name: 'palace-grass' })); yield; G.add(yield* scatterSteps(tall, tuft(r, 11), mat, set, { cell: 10, range: 44, name: 'palace-grass' })); yield; G.add(yield* scatterSteps(weeds, tuft(r, 26, { leaf: true }), mat, set, { cell: 10, range: 34, name: 'palace-weeds' })); yield; G.add(yield* scatterSteps(straw, tussock(r, 90), mat, set, { cell: 10, range: 50, name: 'palace-tussocks' })); yield; G.add(yield* scatterSteps(field, tuft(r, 14), mat, set, { cell: 12, range: 34, name: 'palace-field' }));
  G.userData.near = (cam) => { for (const g of G.children) g.userData.near(cam); };
  return G;
}
