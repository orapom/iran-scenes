// What stands along the paths: benches of cast concrete painted orange (ammi-31), slatted steel benches in green, yellow and blue
// (commons-17, fawiki-garden, spring-00), red and orange bins hung on black frames (commons-01, -04), the white drinking stand by the
// pool (commons-30), the notice board (commons-28).
import { Group } from 'three';
import { rng } from '../../tex.js';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { PATHS, resampleLine } from './lamps-plan.js';
import { plan as lampPlan } from './lamps.js';

export const meta = {
  id: 'bagh-e-nazar/furniture', name: { fa: 'نیمکت، سطل و آبخوری', en: 'Benches, bins and drinking stand' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.7, d: 0.6, h: 0.85 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 30000 },
};
// rot: the way the bench faces (rotation about y of +z)
export function slatted(M, x, z, rot, col, h = 0.75) {
  const c = Math.cos(rot), s = Math.sin(rot), at = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c];
  for (let i = 0; i < 4; i++) { const b = -0.17 + i * 0.125; M.tube([[...at(-h, 0.44, b), 0.036], [...at(h, 0.44, b), 0.036]], 4, col, { flat: 0.45 }); }
  for (let i = 0; i < 3; i++) { const y = 0.58 + i * 0.12; M.tube([[...at(-h, y, -0.24 - i * 0.03), 0.034], [...at(h, y, -0.24 - i * 0.03), 0.034]], 4, col, { flat: 0.45 }); }
  for (const a of [0.13 - h, h - 0.13]) { M.tube([[...at(a, 0, 0.24), 0.02], [...at(a, 0.42, 0.2), 0.02], [...at(a, 0.42, -0.2), 0.02], [...at(a, 0.88, -0.32), 0.02]], 4, col); M.tube([[...at(a, 0, -0.3), 0.02], [...at(a, 0.42, -0.16), 0.02]], 4, col); }
}
function concrete(M, x, z, rot, col) { const c = Math.cos(rot), s = Math.sin(rot); M.turned(x, z, -rot, 1.7, 0.46, 0.33, 0.45, col); for (const a of [-0.72, 0.72]) M.turned(x + a * c, z - a * s, -rot, 0.2, 0.44, -0.05, 0.331, col); }
function bin(M, x, z, rot, col) { const c = Math.cos(rot), s = Math.sin(rot); M.tube([[x - 0.2 * c, 0, z + 0.2 * s, 0.025], [x - 0.2 * c, 0.9, z + 0.2 * s, 0.025], [x + 0.18 * c, 1.02, z - 0.18 * s, 0.025]], 5, '#22252a').tube([[x + 0.2 * c, 0, z - 0.2 * s, 0.025], [x + 0.2 * c, 0.62, z - 0.2 * s, 0.025]], 5, '#22252a'); M.lathe(x, z, [[0.13, 0.2], [0.17, 0.24], [0.2, 0.6], [0.215, 0.62], [0.19, 0.62], [0.15, 0.3], [0.01, 0.3]], col, 12); }

// one that stands beside the paving stands on the lawn, lower
function low(M, y, make, ...a) { const n = M.p.length; make(M, ...a); for (let i = n + 1; i < M.p.length; i += 3) M.p[i] += y; }
export function plan() {
  const r = rng(404), B = [], N = []; let i = 0;
  for (const p of PATHS) if (p.id !== 'avenue-mouth') for (const [x, z, nx, nz] of resampleLine(p.line, 12.5, 9)) { if (Math.hypot(x, z) < 15 || (Math.hypot(x - 3.3, z - 43) < 6) || (p.id === 'building-path' && Math.min(Math.abs(x), Math.abs(x - 40), Math.abs(x + 60)) < 6.5)) continue; const s = p.id === 'building-path' && x > 8 ? 1 : i++ % 2 ? 1 : -1, o = p.w / 2 - (p.w > 4 ? 0.38 : -0.42), rot = Math.atan2(-nx * s, -nz * s); if (r() < 0.62) B.push([x + nx * o * s, z + nz * o * s, rot, r() < (p.pat === 'strap' ? 0.25 : 0.6) ? 'concrete' : 'slat', p.w > 4 ? 0 : -0.25]); else if (r() < 0.6) N.push([x + nx * (p.w / 2 + 0.3) * s, z + nz * (p.w / 2 + 0.3) * s, rot]); }
  for (const [a, k] of [[52, 'slat'], [-60, 'slat'], [-95, 'concrete'], [88, 'slat']]) { const t = a / 57.2958, R = a === 88 ? 8.1 : 10.55; B.push([Math.sin(t) * R, Math.cos(t) * R, t + Math.PI, k, 0]); }
  // none stands round a lamp's post
  const L = lampPlan(); for (const q of [...B, ...N]) for (const [x, z] of L) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < 1.5) { const c = Math.cos(q[2]), s = Math.sin(q[2]), k = ((q[0] - x) * c - (q[1] - z) * s) >= 0 ? 1.7 : -1.7; q[0] += c * k; q[1] -= s * k; } }
  return { B, N };
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), r = rng(405), { B, N } = plan(), cols = ['#8fae3c', '#d9a51f', '#2f6c94', '#3f7d4a', '#8fae3c'];
  for (const [x, z, rot, k, y] of B) low(M, y, k === 'slat' ? slatted : concrete, x, z, rot, k === 'slat' ? cols[Math.floor(r() * 5)] : r() < 0.75 ? '#c8722a' : '#b98a3a');
  // yellow benches across the path from the building (fawiki-garden)
  for (const [x0, z, rot] of [[43.9, -68.5, Math.PI], [52.5, -68.5, Math.PI], [58.6, -68.5, Math.PI]].map(([x, z, t]) => { const l = lampPlan().find(([a, b]) => Math.hypot(a - x, b - z) < 1.6); return [l ? l[0] + (x < l[0] ? -1.8 : 1.8) : x, z, t]; })) low(M, -0.25, slatted, x0, z, rot, '#d9a51f');
  for (const [x, z, rot] of N) low(M, -0.22, bin, x, z, rot, r() < 0.55 ? '#c22a20' : '#d98a1c');
  // the drinking stand; the notice board
  M.turned(-4.3, 5.15, 0.5, 0.5, 0.34, 0.45, 1.15, '#dfe0dc').turned(-4.3, 5.15, 0.5, 0.06, 0.06, 0, 0.45, '#c9cac6').turned(-4.12, 5.25, 0.5, 0.05, 0.05, 0, 0.46, '#c9cac6').turned(-4.48, 5.05, 0.5, 0.05, 0.05, 0, 0.46, '#c9cac6');
  // the notice board at the round's edge: dark from the avenue, white from the other side (at the left in commons-28, very likely the same at the right in commons-03); what it says cannot be read
  for (const [x, z, a, front, back] of [[8.6, -7.6, -0.55, '#2c3431', '#e2e3de']]) { const c = Math.cos(a), k = Math.sin(a); M.turned(x, z, a, 1.7, 0.03, 0.95, 2.0, back).turned(x + k * 0.025, z - c * 0.025, a, 1.62, 0.02, 0.99, 1.96, front); for (const q of [-0.88, 0.88]) M.turned(x + q * c, z + q * k, a, 0.06, 0.06, -0.3, 2.08, '#cfd0cb'); }
  const m = M.mesh(matt(S, 'furniture', { grain: 0.22, size: 0.7, stain: 0.25 }), { name: 'furniture' }); G.add(m); G.userData.solids = [m]; G.userData.benches = B; return G;
}
