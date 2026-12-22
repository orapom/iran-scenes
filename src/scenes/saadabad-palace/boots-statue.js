// The bronze boots by the entrance stair's south cheek wall: all that is left of a great standing statue, cut off above the
// knees; a dark patina, the toes rubbed bright, folds in the breeches, creases at the ankles (boots-statue-002, 015, 018, 027, 030).
// ~2.6 m high, against visitors in 002 and the wall in white-palace-167; their place from 167's solved camera. Modelled as
// a solid (rounded cones joined smoothly, folds as displacement) and meshed here with surface nets.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, Group } from 'three';
import { noise2 } from '../../tex.js';
import { U } from './white-palace/stone.js';
import { placed, G_EAST } from './white-palace/plan.js';

export const meta = {
  id: 'saadabad-palace/boots-statue', name: { fa: 'چکمه‌های برنزی', en: 'The bronze boots' },
  kind: 'statue', place: 'saadabad-palace', made: 'code', size: { w: 1.9, d: 1.9, h: 2.65 },
  sources: ['places/saadabad-palace/NOTES.md#the-boots-and-the-archer', 'places/saadabad-palace/refs/boots-statue'], budget: { tris: 40000 },
};
export const BOOTS = { x: 29.3, z: 11.0, face: 0.62 };   // the building's frame; facing east-south-east to south
const n = noise2(77, 64);
const cone = (x, y, z, a, b, ra, rb, sz = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], px = x - a[0], py = y - a[1], t = Math.min(1, Math.max(0, (px * dx + py * dy) / (dx * dx + dy * dy))), r = ra + (rb - ra) * t; return Math.hypot(px - dx * t, py - dy * t, z / sz) - r; };
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
const bump = (y, a, b) => { const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return Math.sin(t * Math.PI); };
function sdf(x, y, z, k) {
  const ang = Math.atan2(z, x);
  let shaft = cone(x, y, z, [0.0, 0.36], [-0.05, 1.05], 0.19, 0.265, 0.95); shaft = smin(shaft, cone(x, y, z, [-0.05, 1.05], [0.0, 1.62], 0.265, 0.25, 0.96), 0.06);
  let foot = smin(cone(x, y, z, [-0.12, 0.17], [0.02, 0.42], 0.165, 0.18), cone(x, y, z, [0.06, 0.34], [0.48, 0.17], 0.18, 0.145, 1.02), 0.14); foot = smin(foot, cone(x, y, z, [0.44, 0.16], [0.70, 0.13], 0.155, 0.12, 1.12), 0.1);
  shaft = smin(shaft, foot, 0.1); shaft += 0.010 * Math.sin(y * 46 + 1.7 * Math.sin(ang + k)) * bump(y, 0.32, 0.62) + 0.004 * (n(ang * 5 + 9, y * 14) - 0.5);
  // the breeches: wider, hanging a little over the boot's top edge
  let br = cone(x, y, z, [0.015, 1.66], [0.05, 1.95], 0.27, 0.33, 0.94); br = smin(br, cone(x, y, z, [0.05, 1.95], [0.05, 2.9], 0.33, 0.49, 0.88), 0.1); br = Math.max(br, 1.58 - y);
  br += 0.034 * Math.sin(y * 11 + 2.2 * Math.sin(ang * 1.0 + k * 2) + 3 * n(ang * 1.3 + 5, y * 1.5)) * (0.35 + 0.65 * bump(y, 1.6, 2.5)) + 0.012 * Math.sin(ang * 7 + 3 * n(ang + 3, y * 2)) * Math.min(1, Math.max(0, (y - 1.9) / 0.5));
  let d = Math.min(shaft, br); d = Math.max(d, y - 2.6 - 0.05 * Math.sin(ang * 2 + k)); d = Math.max(d, -Math.max(br + 0.085, 2.4 - y));       // cut above the knee, hollow inside
  const sole = Math.max(Math.hypot((x - 0.27) / 0.58, z / (0.195 - 0.025 * Math.cos((x - 0.1) * 6))) - 1, 0) * 0.15 + Math.max(y - 0.055, 0) * 1; d = Math.min(Math.max(d, 0.03 - y), Math.max(sole - 0.004, -1)); return d;
}
function boot(k) {
  const h = 0.038, X0 = -0.52, Y0 = -0.07, Z0 = -0.52, nx = 38, ny = 74, nz = 28, V = new Float32Array(nx * ny * nz), id = (i, j, l) => (l * ny + j) * nx + i;
  for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[id(i, j, l)] = sdf(X0 + i * h, Y0 + j * h, Z0 + l * h, k);
  const vid = new Int32Array(V.length).fill(-1), P = [], N = [], C = [], I = [], g = (x, y, z) => { const e = 0.012; return [sdf(x + e, y, z, k) - sdf(x - e, y, z, k), sdf(x, y + e, z, k) - sdf(x, y - e, z, k), sdf(x, y, z + e, k) - sdf(x, y, z - e, k)]; };
  for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, x = 0, y = 0, z = 0, c = 0; const v = []; for (let q = 0; q < 8; q++) { const a = V[id(i + (q & 1), j + ((q >> 1) & 1), l + (q >> 2))]; v.push(a); if (a < 0) m |= 1 << q; } if (!m || m === 255) continue;
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b) && (v[q] < 0) !== (v[q | b] < 0)) { const t = v[q] / (v[q] - v[q | b]); x += (q & 1) + (b === 1 ? t : 0); y += ((q >> 1) & 1) + (b === 2 ? t : 0); z += (q >> 2) + (b === 4 ? t : 0); c++; }
    const p = [X0 + (i + x / c) * h, Y0 + (j + y / c) * h, Z0 + (l + z / c) * h], G = g(...p), L = Math.hypot(...G) || 1; vid[id(i, j, l)] = P.length / 3; P.push(...p); N.push(G[0] / L, G[1] / L, G[2] / L);
    // polish: a dark patina, nearly black from afar (167); toes and insteps rubbed bright by hands (018)
    const rub = Math.min(1, Math.max(0, (p[0] - 0.02) * 2.4) * Math.max(0, 1 - Math.max(0, p[1] - 0.3) * 5)) * (0.1 + 1.0 * n(p[0] * 15, p[2] * 15 + p[1] * 8)) * Math.min(1, Math.max(0, (p[1] - 0.05) * 14)), w = 0.7 + 0.5 * n(Math.atan2(p[2], p[0]) * 9 + 4, p[1] * 2.2), a = [0.052 * w, 0.050 * w, 0.045 * w], b = [0.30, 0.205, 0.10]; C.push(...a.map((s, q) => s + (b[q] - s) * Math.min(1, rub)));
  }
  for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[id(i, j, l)] < 0;
    for (const [e, q] of [[id(i + 1, j, l), [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]]], [id(i, j + 1, l), [[0, 0, 0], [0, 0, -1], [-1, 0, -1], [-1, 0, 0]]], [id(i, j, l + 1), [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]]]]) { if ((V[e] < 0) === a) continue; const f = q.map(([u, v, w]) => vid[id(i + u, j + v, l + w)]); if (f.some((s) => s < 0)) continue; if (a) I.push(f[0], f[1], f[2], f[0], f[2], f[3]); else I.push(f[0], f[2], f[1], f[0], f[3], f[2]); } }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('normal', new Float32BufferAttribute(N, 3)); G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.setIndex(I); return G;
}
export function build() {
  const g = placed('boots-statue'), s = new Group(), m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12, side: 2 });
  for (const [k, z, turn] of [[0.3, -0.38, 0.3], [2.1, 0.38, -0.55]]) { const b = new Mesh(boot(k), m); b.position.set(0, 0, z); b.rotation.y = turn; b.castShadow = b.receiveShadow = true; b.name = `boot-${k}`; s.add(b); }
  s.position.set(BOOTS.x, G_EAST + 0.02, BOOTS.z); s.rotation.y = -BOOTS.face; g.add(s); g.userData.solids = [s];
  g.userData.applyColors = () => { m.emissive.copy(U.uFlood.value).multiplyScalar(0.03 * U.uNight.value); };   // the front's floodlight on the bronze
  return g;
}
