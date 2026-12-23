// The one room whose vault still stands, at the head of the lane S of the columns: from outside a low mound of rubble and turf, in its front a
// round-headed hole 0.76 m wide looking down the lane at the columns (b041, b023, b069 of the plan's NW side), inside a barrel vault, open to the
// hall beside it (plan 9). Sill 2.1, crown 3.6 m over the paving, measured on b023.
import { fbm } from '../site.js';
import { xz, K, VAULT as V } from './plan.js';
import { archWall } from './arch.js';
import { alone } from './assemble.js';

export const meta = { id: 'bishapur/rooms-vault', name: { fa: 'اتاق طاق‌دار جنوب ستون‌ها', en: 'The vaulted room S of the columns' }, kind: 'building-part', place: 'bishapur', made: 'code', size: { w: 3.8, d: 3.9, h: 2.2 }, sources: ['b041', 'b023', 'NOTES.md#round-the-columns'], budget: { tris: 25000 } };
export function vault(B) {
  const W = (V.x1 - V.x0) / K, D = (V.y1 - V.y0) / K, mid = (V.mid - V.x0) / K, floor = 1.5, P = (u, d) => xz(V.x0 + u * K, V.y0 + d * K), up = (u) => 3.06 + 0.58 * Math.pow(Math.max(0, Math.cos((u - mid) / (W * 0.62) * Math.PI / 2)), 0.8) + (fbm(u * 1.7, 5, 2) - 0.5) * 0.22;
  // the front (seen from the lane: its left end is the NE one)
  archWall(B, { a: P(W, 0), b: P(0, 0), y0: 1.0, top: (u) => up(W - u), holes: [{ x: W - mid, sill: 2.12, w: 0.76, spring: 0.42, rise: 0.38, depth: 0.75, open: true }], seed: 11, earth: 0.4 });
  // the mound over it: turf and washed-out stones, falling to the field at both sides
  const n = 30, m = 26; B.sheet(n, m, (i, j) => { const u = -0.3 + (W + 0.6) * i / n, d = (D + 0.5) * j / m, side = Math.min(i, n - i), e = Math.max(0, d - D * 0.7) / (D * 0.3 + 0.9), y = (side ? 0 : -1.5) + Math.max(2.5, up(Math.min(W + 0.4, Math.max(-0.4, u))) - Math.max(0, -u) * 0.5 - Math.max(0, u - W) * 0.5) - e * e * 0.75 + (d ? (fbm(u * 1.1 + 3, d * 1.1, 3) - 0.5) * 0.3 : 0), [x, z] = P(u, d); return [x, y, z, u + (side ? 0 : i ? 1.5 : -1.5), d + 20, side ? 0.95 : 0.7, Math.min(0.95, 0.45 + (fbm(u * 1.3, d * 1.3 + 8, 2) - 0.4) * 2)]; }, false, (i, j) => { const d = (D + 0.5) * (j + 0.5) / m; return i === 0 && d > 2.25 && d < 3.5; });
  // inside: the barrel, its ends closed by the walls round it
  const r0 = 1.62, sp = 2.25, N = 16; B.sheet(N, 14, (i, j) => { const a = Math.PI * (1 - i / N), k = -Math.cos(a), h = Math.sin(a), u = mid + k * (r0 - 0.05) + (fbm(i * 0.6, j * 0.5, 2) - 0.5) * 0.06, y = i === 0 || i === N ? sp - 0.05 : sp + h * 1.12, d = 0.72 + (D - 0.72) * j / 14, [x, z] = P(u, d); return [x, y, z, a * r0, d + 7, 0.2 - 0.08 * h, 0]; }, true, (i, j) => { const d = 0.72 + (D - 0.72) * (j + 0.5) / 14; return i > 9 && d > 2.3 && d < 3.45; });   // (open over the way in from the hall)
  // the underside of the mound over the way in, in the dark
  B.sheet(8, 8, (i, j) => { const u = -0.3 + 2.2 * i / 8, d = 2.0 + (D - 1.7) * j / 8, [x, z] = P(u, d); return [x, up(Math.max(-0.4, u)) - Math.max(0, -u) * 0.5 - 0.22 - Math.pow(Math.max(0, d - D * 0.7) / (D * 0.3 + 0.9), 2) * 0.75, z, u, d, 0.2]; }, true);
  B.sheet(6, 5, (i, j) => { const [x, z] = P(0.35 + (W - 0.7) * i / 6, D - 0.6); return [x, 1.4 + 2.0 * j / 5, z, i * 0.5, j * 0.4, 0.16, 0]; }, true); B.sheet(6, 5, (i, j) => { const [x, z] = P(0.35 + (W - 0.7) * i / 6, D - 0.6); return [x, 1.4 + 2.0 * j / 5, z, i * 0.5, j * 0.4, 0.16, 0]; });   // the dark at its back
  for (let k = 0; k < 90; k++) { const r = B.rnd, u = r() * W, d = -0.05 - Math.pow(r(), 1.6) * 0.7, [x, z] = P(u, d), s = 0.12 + Math.pow(r(), 1.6) * 0.3; if (Math.abs(u - mid) < 0.5 && r() < 0.6) continue; B.stone(x, B.g(x, z) + s * 0.2 + Math.max(0, 0.5 + d) * r() * 0.5, z, s); if (r() < 0.3) B.tuft(x, B.g(x, z), z, 0.7 + r(), r() < 0.5); }   // what has fallen from its front
  for (let k = 0; k < 150; k++) { const r = B.rnd, u = -0.6 + r() * (W + 1.2), d = 0.1 + r() * (D + 0.3), [x, z] = P(u, d), y = up(Math.min(W + 0.4, Math.max(-0.4, u))) - Math.max(0, -u) * 0.5 - Math.max(0, u - W) * 0.5; if (u < 1.2 && d > 2.1) continue; if (k % 3) B.tuft(x, y - 0.12, z, 0.7 + r() * 1.1, r() < 0.55); else B.stone(x, y - 0.03, z, 0.12 + r() * 0.2); }
}
export function build(ctx) { return alone(vault, ctx); }
