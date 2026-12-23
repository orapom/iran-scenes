// The open ground on the town side of the garden in 1891, before the house by the entrance: stones, broken plaster and dry tufts on trodden earth; the worn ways to the two doors are in the
// ground's own colours (ground.js, WAYS). Nothing of it is told but that a road passed the garden here (1892, "from the road into the garden"); all else is a guess (D).
import { DoubleSide, Group, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { matt, shared } from './context.js';
import { Mould } from './geom.js';
import { Crown } from './leaf.js';
import { ENTRANCE as E, LAWN } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/town-side', name: { fa: 'زمین جلوی باغ در سوی شهر، حدود ۱۲۷۰', en: 'Ground before the garden on the town side, about 1891' }, kind: 'terrain', place: 'bagh-e-nazar', made: 'code',
  size: { w: 96, d: 34, h: 0.4 }, sources: ['places/bagh-e-nazar/NOTES.md#what-stands-in-which-state-and-why-23-dec-2026'], budget: { tris: 30000 },
};
// how far from the middle of the nearest worn way: the road along the wall, the ways to the house's door and to the gate
export const wayAt = (x, z) => Math.min(Math.abs(z + 105 + 1.2 * Math.sin(x * 0.07)) - 1.5, z > -104 ? Math.abs(x - (E.x - 0.6 + (z + 92) * 0.35)) : 99, z > -104 ? Math.abs(x + (z + 92) * 0.3) : 99);
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), C = new Crown('blade'), r = rng(1892), up = new Vector3(0, 1, 0.01), tone = ['#cdbd9e', '#c0af90', '#d8ccb0', '#ae9e82', '#e0d5bc'];
  const spot = () => [-62 + r() * 96, -93.2 - 31 * Math.pow(r(), 1.3)];
  for (let i = 0, n = 0; i < 2600 && n < (S.phone ? 260 : 700); i++) { const [x, z] = spot(), near = z > -95.5, s = 0.025 + 0.13 * r() ** 5; if (wayAt(x, z) < 0.75 || (!near && r() < 0.35)) continue; const N = 6, h = s * (0.25 + 0.4 * r()), a0 = r() * 6, c = tone[Math.floor(r() * 5)], R = Array.from({ length: N }, () => 0.75 + 0.5 * r()), ring = (f, y) => R.map((q, k) => { const a = a0 + k / N * 6.283; return [x + Math.cos(a) * s * q * f, LAWN - 0.05 + y, z + Math.sin(a) * s * q * 0.8 * f]; }), L = [ring(1, 0), ring(0.92, 0.05 + h * 0.6), ring(0.45, 0.05 + h)]; for (let j = 0; j < 2; j++) for (let k = 0; k < N; k++) { const e = (k + 1) % N; M.quad(L[j][e], L[j][k], L[j + 1][k], L[j + 1][e], c); } M.quad(L[2][3], L[2][2], L[2][1], L[2][0], c).quad(L[2][5], L[2][4], L[2][3], L[2][0], c); n++; }
  const p = new Vector3(), d = new Vector3(); for (let i = 0, n = 0; i < 2600 && n < (S.phone ? 110 : 420); i++) { const [x, z] = spot(), wild = Math.sin(x * 0.31 + 1.3 * Math.sin(z * 0.4)) * Math.sin(z * 0.37 - x * 0.12); if (wayAt(x, z) < 1 || wild < -0.05) continue; const k = 9 + Math.floor(r() * 14), big = 0.1 + 0.2 * r(), dry = r(); for (let j = 0; j < k; j++) { const a = r() * 6.283, l = 0.25 + r() * 0.9, q = 0.8 + 0.4 * r(); p.set(x + Math.cos(a) * 0.06 * r(), LAWN - 0.07, z + Math.sin(a) * 0.06 * r()); d.set(Math.cos(a) * l, 1, Math.sin(a) * l); C.leaf(p, d, up, big * (0.6 + 0.8 * r()), 0.02, dry < 0.75 ? [0.42 * q, 0.34 * q, 0.18 * q] : [0.2 * q, 0.23 * q, 0.1 * q], 0.8); } n++; }
  const t = matt(S, 'town-tufts', { grain: 0.2, size: 0.4 }, { side: DoubleSide }), m = M.mesh(matt(S, 'town-stones', { grain: 0.3, size: 0.4 }), { name: 'stones' }); G.add(m); const g = m.clone(false); g.geometry = C.geometry(); g.material = t; g.name = 'tufts'; g.castShadow = false; G.add(g);
  G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
