// The climber: a bronze mountaineer 3.4 m tall with a rucksack, one foot up on the rock, a stick in the right hand,
// looking out over the city. Shaped as one smooth body from rounded limbs (a distance field, turned into a mesh at
// start-up by surface nets), with the photographs of his back as the guide (NOTES.md, "Climber").
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit } from './kit.js';
import { shared } from './shared.js';
import { readyAhead } from '../../through.js';

export const meta = {
  id: 'pishkuh/climber', name: { fa: 'تندیس کوهنورد', en: 'The climber statue' }, kind: 'statue', place: 'pishkuh', made: 'code',
  size: { w: 2.4, d: 1.9, h: 4.15 }, sources: ['places/pishkuh/NOTES.md#climber'], budget: { tris: 16000 },
};
const len = Math.hypot, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const cone = (p, a, b, r0, r1) => { const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy + (p[2] - a[2]) * vz) / (vx * vx + vy * vy + vz * vz))); return len(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t, p[2] - a[2] - vz * t) - (r0 + (r1 - r0) * t); };
const ell = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2]; return (len(x, y, z) - 1) * Math.min(...r); };
const rbox = (p, c, h, r) => { const q = [0, 1, 2].map((i) => Math.abs(p[i] - c[i]) - h[i] + r); return len(...q.map((v) => Math.max(v, 0))) + Math.min(0, Math.max(...q)) - r; };
// the body at 1 : 1.9 of its height (1.8 units tall), facing -z, its left at -x
function field(p) {
  const [x, y, z] = p; let d = 9;
  const fold = 0.006 * Math.sin(y * 46 + x * 14) * Math.sin(x * 23 + z * 17 + y * 9);
  // legs: the left straight, the right knee bent with its foot on the higher rock
  d = Math.min(d, smin(cone(p, [-0.1, 0.95, 0], [-0.17, 0.52, -0.02], 0.115, 0.08), cone(p, [-0.17, 0.52, -0.02], [-0.21, 0.1, 0.03], 0.078, 0.052), 0.06));
  d = smin(d, smin(cone(p, [0.1, 0.95, 0], [0.13, 0.62, -0.17], 0.115, 0.085), cone(p, [0.13, 0.62, -0.17], [0.13, 0.27, -0.08], 0.08, 0.055), 0.06), 0.05);
  d = smin(d, ell(p, [0, 0.95, 0.01], [0.2, 0.14, 0.14]), 0.08) + fold;
  for (const [fx, fy, fz] of [[-0.215, 0.045, -0.03], [0.13, 0.215, -0.15]]) d = smin(d, rbox(p, [fx, fy, fz], [0.05, 0.045, 0.13], 0.035), 0.03);
  d = smin(d, cone(p, [-0.2, 0.2, 0.02], [-0.21, 0.09, 0.03], 0.062, 0.06), 0.02); d = smin(d, cone(p, [0.13, 0.36, -0.1], [0.13, 0.26, -0.08], 0.064, 0.062), 0.02);
  // trunk, shoulders, neck, head
  let t = smin(cone(p, [0, 1.0, 0], [0, 1.3, 0.0], 0.15, 0.17), ell(p, [0, 1.36, 0.0], [0.23, 0.13, 0.13]), 0.1); t = smin(t, cone(p, [0, 1.42, 0], [0.0, 1.55, -0.02], 0.065, 0.055), 0.05); d = smin(d, t, 0.05);
  let h = smin(ell(p, [-0.01, 1.67, -0.02], [0.082, 0.11, 0.1]), ell(p, [-0.02, 1.61, -0.055], [0.058, 0.07, 0.06]), 0.04); h = smin(h, ell(p, [-0.02, 1.64, -0.128], [0.014, 0.03, 0.022]), 0.02);
  h = Math.min(h, smin(ell(p, [-0.005, 1.7, 0.005], [0.093, 0.095, 0.1]), h, 0.02) + 0.006 * Math.sin(x * 90 + y * 30) * Math.cos(y * 70 + z * 40) * (z > -0.07 ? 1 : 0)); for (const s of [-1, 1]) h = smin(h, ell(p, [s * 0.088 - 0.01, 1.655, 0], [0.013, 0.032, 0.02]), 0.012); d = smin(d, h, 0.02);
  // arms: the left down with its hand in the pocket, the right down to the stick
  const arm = (a, b, c) => smin(cone(p, a, b, 0.07, 0.056), cone(p, b, c, 0.048, 0.036), 0.03); d = smin(d, arm([-0.21, 1.4, 0], [-0.33, 1.13, 0.05], [-0.22, 0.92, 0]) + fold * 0.6, 0.04); d = smin(d, arm([0.21, 1.4, 0], [0.32, 1.15, 0.04], [0.33, 0.92, -0.1]) + fold * 0.6, 0.04);
  d = Math.min(d, cone(p, [-0.325, 1.16, 0.045], [-0.335, 1.11, 0.05], 0.066, 0.066)); d = smin(d, ell(p, [0.33, 0.88, -0.12], [0.036, 0.045, 0.045]), 0.02); d = smin(d, cone(p, [0.33, 0.9, -0.12], [0.37, 0.16, -0.17], 0.016, 0.013), 0.01);
  // the rucksack: body, lid roll on top, pockets, straps
  let r = rbox(p, [0.01, 1.2, 0.22], [0.19, 0.25, 0.1], 0.075) + 0.004 * Math.sin(y * 30 + x * 11); r = Math.min(r, cone(p, [-0.13, 1.475, 0.2], [0.15, 1.475, 0.2], 0.062, 0.062)); r = smin(r, rbox(p, [0.02, 1.2, 0.33], [0.12, 0.14, 0.035], 0.03), 0.015); d = Math.min(d, smin(r, d, 0.012));
  for (const s of [-1, 1]) d = smin(d, cone(p, [s * 0.12, 1.47, 0.08], [s * 0.13, 1.3, -0.14], 0.022, 0.022), 0.015);
  return d;
}
// surface nets over a box: one vertex per crossed cell, quads across crossed edges
export const netMesh = readyAhead(netMeshSteps);
export function* netMeshSteps(f, lo, hi, s) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / s) + 1); yield; const [nx, ny, nz] = n; const V = new Float32Array(nx * ny * nz); const at = (i, j, k) => (k * ny + j) * nx + i; yield;
  for (let k = 0; k < nz; k++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = f([lo[0] + i * s, lo[1] + j * s, lo[2] + k * s]); yield; } yield;
  const id = new Int32Array(nx * ny * nz).fill(-1); yield; const P = []; const I = []; yield;
  for (let k = 0; k < nz - 1; k++) { for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let c = 0, x = 0, y = 0, z = 0; const e = (a, b, p, q) => { const u = V[a], v = V[b]; if ((u < 0) === (v < 0)) return; const t = u / (u - v); x += p[0] + (q[0] - p[0]) * t; y += p[1] + (q[1] - p[1]) * t; z += p[2] + (q[2] - p[2]) * t; c++; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e(at(i, j + a, k + b), at(i + 1, j + a, k + b), [0, a, b], [1, a, b]); e(at(i + a, j, k + b), at(i + a, j + 1, k + b), [a, 0, b], [a, 1, b]); e(at(i + a, j + b, k), at(i + a, j + b, k + 1), [a, b, 0], [a, b, 1]); }
    if (c) { id[at(i, j, k)] = P.length / 3; P.push(lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s); }
  } yield; } yield;
  for (let k = 1; k < nz - 1; k++) { for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v = V[at(i, j, k)] < 0, q = (b, c, d, e2, w) => { if (v === w) return; if (v) I.push(b, c, d, b, d, e2); else I.push(b, d, c, b, e2, d); };
    q(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], V[at(i + 1, j, k)] < 0);
    q(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], V[at(i, j + 1, k)] < 0);
    q(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], V[at(i, j, k + 1)] < 0);
  } yield; } yield;
  const g = new BufferGeometry(); yield; g.setAttribute('position', new Float32BufferAttribute(P, 3)); yield; g.setIndex(I); yield;
  const N = [], e = s * 0.7; yield; for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], d = [0, 1, 2].map((a) => { const q = p.slice(), r = p.slice(); q[a] += e; r[a] -= e; return f(q) - f(r); }), l = len(...d) || 1; N.push(d[0] / l, d[1] / l, d[2] / l);  yield; } yield;
  g.setAttribute('normal', new Float32BufferAttribute(N, 3)); yield; g.setAttribute('color', new Float32BufferAttribute(P.map(() => 1), 3)); yield; g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); yield; return g;
}
const BODY = [field, [-0.46, -0.03, -0.36], [0.46, 1.84, 0.42], 0.026]; export const ahead = () => netMesh.ahead(...BODY);
export function build(ctx) {
  const { M } = shared(ctx), g = new Group(), m = new Mesh(netMesh(...BODY), M.bronze); m.scale.setScalar(1.92); m.castShadow = m.receiveShadow = true; g.add(m);
  const K = new Kit(); K.cyl('stone', -0.4, -0.7, 0, 0.85, 0.52, 0.71, 7, { rot: 0.4, smooth: false }); K.cyl('stone', 0.27, -0.7, -0.27, 0.72, 0.42, 1.03, 6, { rot: 0.9, smooth: false }); const b = K.group(M); g.add(b); return g;      // the rock under each foot
}
