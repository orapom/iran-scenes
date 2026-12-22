// The Green Palace's white doors: two leaves in a moulded casing, each leaf a tall panel in a silver leaf border with a gilt and silver scroll at its head, a
// cartouche with two standing gilt guards at hand height, a brass lever (green-palace-113, 129, 136, 154, 194).
import { Group } from 'three';
import { bench, put, meshes } from '../../white-palace/rooms/props/kit.js';
import { ring, rect, CREAM } from './kit.js';
import { goods, env } from './materials.js';

export const meta = {
  id: 'saadabad-palace/green-palace-white-door', name: { fa: 'در سفید کاخ سبز', en: 'Green Palace: white door' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 1.7, d: 0.2, h: 3.1 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (113, 129, 136, 154, 194)'], budget: { tris: 6000 },
};
const scroll = (S, u, v, R, dir, t0, r, d) => { const P = []; for (let i = 0; i <= 11; i++) { const t = i / 11, a = t0 + dir * t * 5.2, q = R * (1 - t * 0.75); P.push([u + Math.cos(a) * q, v + Math.sin(a) * q, d]); } S.tube(P, P.map((_, i) => r * (1 - i * 0.05)), 5); };
// one leaf w x h, its hinge at the origin, running along +x, its carved face to +z and to -z
export function leaf(B, w, h) { const S = B.paint; S.paint(CREAM).box(0, 0.01, -0.024, w, h, 0.024); const m = 0.12;
  for (const s of [1, -1]) { const at = (u, v, d) => [s > 0 ? u : w - u, v, s * (0.024 + d)], gold = B.gilt, q = (u, v, d) => at(u, v, d); const T = { tube: (P, r, n) => gold.tube(P.map(([u, v, d]) => q(u, v, d)), r, n) };
    for (const [a, b] of [[0.14, h * 0.2], [h * 0.23, h - 0.14]]) { ring(S.paint(0xdedacc), at, rect(m, w - m, a, b), 0, 0.022, 0.016); ring(B.aqua.paint(0xe8e6dc), at, rect(m, w - m, a, b), 0.022, 0.05, 0.01, { row: 3, unit: 0.55 }); }
    const c = w / 2; gold.paint(0xa39a80); for (const k of [-1, 1]) { const top = h - 0.3; scroll(T, c + k * w * 0.13, top, w * 0.12, k, 1.6, 0.012, 0.012); scroll(T, c + k * w * 0.2, top - w * 0.2, w * 0.07, -k, 1.2, 0.009, 0.012); const y = h * 0.36; for (const e of [-1, 1]) { scroll(T, c + k * w * 0.17, y + e * w * 0.2, w * 0.1, k * e, -e * 1.2, 0.013, 0.012); scroll(T, c + k * w * 0.22, y + e * w * 0.08, w * 0.08, -k * e, e * 1.2, 0.012, 0.012); } T.tube([[c, y + w * 0.36, 0.014], [c + k * w * 0.1, y + w * 0.29, 0.014], [c + k * w * 0.17, y + w * 0.12, 0.014], [c + k * w * 0.17, y - w * 0.12, 0.014], [c + k * w * 0.08, y - w * 0.29, 0.014], [c, y - w * 0.36, 0.014]], 0.009, 5); }
    gold.paint(0xb58a3c); const y = h * 0.36; for (const k of [-1, 1]) { const u = c + k * w * 0.065; T.tube([[u, y - 0.1, 0.012], [u, y - 0.02, 0.016], [u, y + 0.045, 0.016], [u, y + 0.055, 0.012]], [0.02, 0.016, 0.018, 0.006], 6); T.tube([[u, y + 0.055, 0.014], [u, y + 0.07, 0.016], [u, y + 0.1, 0.014]], [0.007, 0.013, 0.009], 6); T.tube([[u + k * 0.028, y - 0.1, 0.012], [u + k * 0.028, y + 0.12, 0.012]], 0.004, 4); }
    const u = s > 0 ? w - 0.05 : 0.05, k = s > 0 ? -1 : 1; gold.paint(0x9a7a3a); gold.slab(at, u - 0.02, u + 0.02, h * 0.33, h * 0.33 + 0.24, 0, 0.012); T.tube([[u, h * 0.33 + 0.15, 0.012], [u, h * 0.33 + 0.15, 0.05], [u + k * 0.12, h * 0.33 + 0.145, 0.055]], 0.009, 6); } }
// the casing round an opening centred at u = 0, its foot at v = 0, clear w x h; T: how deep the reveal behind it goes
export function casing(B, at, w, h, { T = 0, cw = 0.13, hex = CREAM } = {}) { const S = B.paint, a = w / 2; S.paint(hex); for (const [e0, e1, d] of [[0, cw * 0.4, 0.035], [cw * 0.4, cw * 0.72, 0.05], [cw * 0.72, cw, 0.075]]) { for (const k of [-1, 1]) S.slab(at, Math.min(k * (a + e0), k * (a + e1)), Math.max(k * (a + e0), k * (a + e1)), 0, h + e1, -0.005, d); S.slab(at, -a - e0, a + e0, h + e0, h + e1, -0.005, d); }
  if (T) { S.ao = 0.75; for (const k of [-1, 1]) S.quad(at(k * a, 0, k > 0 ? 0 : -T), at(k * a, 0, k > 0 ? -T : 0), at(k * a, h, k > 0 ? -T : 0), at(k * a, h, k > 0 ? 0 : -T)); S.quad(at(-a, h, -T), at(a, h, -T), at(a, h, 0), at(-a, h, 0)); S.ao = 1; } }
export function build() { const B = bench(), g = new Group(), M = goods(env({ box: [-3, 0, -3, 3, 4, 3], ambK: 0.5, lamps: [[1.5, 2.6, 2, 5], [-2, 2, 1.5, 3]] })); casing(B, (u, v, d) => [u, v, d], 1.3, 2.95); put(B, -0.65, 0, -0.03, 0, (Q) => leaf(Q, 0.645, 2.94)); put(B, 0.65, 0, -0.03, Math.PI, (Q) => leaf(Q, 0.645, 2.94)); g.add(...meshes(B, M, 'door')); return g; }
