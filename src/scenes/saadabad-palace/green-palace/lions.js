// The two white marble lions lying either side of the portal on green stone (green-palace-060, 109, 116, 140, 178): heads up and turned a little to the visitor, curled manes, one paw
// forward, the tail brought round over the haunch, a thin slab under each. Sculpted by script (blender/lion.mjs, lion.py), here only unpacked and set in place, the second the mirror of the first.
import { whole } from '../slices.js';
import { Mesh, BufferGeometry, Float32BufferAttribute, BufferAttribute } from 'three';
import { Soup } from '../white-palace/geo.js';
import { materials } from './stone.js';
import { placed, ZB } from './plan.js';
import { LION } from './lion-mesh.js';

export const meta = {
  id: 'saadabad-palace/green-palace-lions', name: { fa: 'شیرهای مرمر سفید کاخ سبز', en: 'Green Palace: white marble lions' },
  kind: 'statue', place: 'saadabad-palace', made: 'blender', generator: 'src/scenes/saadabad-palace/green-palace/blender/lion.mjs', size: { w: 1.28, d: 0.55, h: 0.84 },
  sources: ['places/saadabad-palace/refs/green-palace (060, 109, 116, 140, 178)'], budget: { tris: 34000 },
};
const bytes = (s) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };
// flip: mirrored in z, so that each lion turns its head the same way out
function geometry(flip) {
  const q = new Uint16Array(bytes(LION.p)), n = new Int8Array(bytes(LION.n)), a = new Uint8Array(bytes(LION.a)), I = new Uint16Array(bytes(LION.i)), k = flip ? -1 : 1, c = a.length, P = new Float32Array(c * 3), N = new Float32Array(c * 3), U = new Float32Array(c * 2), A = new Float32Array(c * 2);
  for (let i = 0; i < c; i++) { for (let d = 0; d < 3; d++) { const s = d === 2 ? k : 1; P[i * 3 + d] = s * (LION.lo[d] + ((LION.hi[d] - LION.lo[d]) * q[i * 3 + d]) / 65535); N[i * 3 + d] = (s * n[i * 3 + d]) / 127; } U[i * 2] = P[i * 3] + P[i * 3 + 2]; U[i * 2 + 1] = P[i * 3 + 1]; A[i * 2] = a[i] / 255; }
  if (flip) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('aLit', new Float32BufferAttribute(A, 2)); g.setIndex(new BufferAttribute(I, 1)); return g;
}
export function* steps() {
  const M = materials(), g = placed('green-palace-lions'), p = new Soup();
  for (const s of [-1, 1]) { yield; const m = new Mesh(geometry(s > 0), M.marble); m.position.set(s * 3.02, 0.26, ZB + 0.40); m.rotation.y = s > 0 ? Math.PI : 0; m.name = 'gp-lion'; m.castShadow = m.receiveShadow = true; g.add(m); p.box(s * 3.02 - 0.72, -0.05, ZB, s * 3.02 + 0.72, 0.26, ZB + 0.78, 'y'); }
  yield; g.add(p.mesh(M.dado, 'gp-lion-plinths')); g.userData.solids = [g]; return g;
}
export function build() { return whole(steps()); }
