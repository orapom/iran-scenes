// The wavy benches of Salman Park: a bowed slab of brick-red tiles that rises out of the ground, carried by steel legs, with a pale edge
// (salman-park-of-kazerun-9.jpg, -10.jpg, -11.jpg, -13.jpg). Only those round the place stand where photographs show them.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { groundAt } from './parts.js';
import { WAVES, PBINS, TRUNKS, PLACE_TREE } from './salman-plan.js';
export const meta = {
  id: 'tang-e-tikab/salman-benches', name: { fa: 'نیمکت‌های موجی', en: 'Wavy benches, bins and pollarded trunks' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 4.8, d: 1, h: 0.52 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 12000 },
};
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), ring = Array.from({ length: 5 }, (_, i) => { const a = i / 5 * 6.283 + 0.4; return [PLACE_TREE[0] + Math.cos(a) * 2.5, PLACE_TREE[1] + Math.sin(a) * 2.5, -a + 1.571, 2.3]; });
  for (const [x, z, t, L] of [...WAVES, ...ring]) { const y = groundAt(x, z), N = 18, W = L < 3 ? 0.4 : 0.52, h = (u) => (L < 3 ? 0.46 : 0.05 + 0.5 * (u < 0.4 ? (u / 0.4) ** 2 * (3 - 2 * u / 0.4) : 1) - 0.05 * Math.max(0, u - 0.7) / 0.3), b = (u) => 0.32 * Math.sin(u * 3.1416) * (L < 3 ? 1.2 : 1), P = (i, e, d = 0) => { const u = i / N; return [(u - 0.5) * L, h(u) + d, b(u) + e]; };
    for (const m of [s, k]) m.at(x, y, z, t); for (let i = 0; i < N; i++) { const l = L / N; s.of(6); s.col = [0.46, 0.34, 0.56]; s.quad(P(i, W - 0.1), P(i + 1, W - 0.1), P(i + 1, 0.1 - W), P(i, 0.1 - W), [i * l, 0], [(i + 1) * l, 2 * W - 0.2]); s.col = [0.62, 0.36, 0.45]; for (const e of [1, -1]) s.quad(P(i, e > 0 ? W : 0.1 - W, 0.012), P(i + 1, e > 0 ? W : 0.1 - W, 0.012), P(i + 1, e > 0 ? W - 0.1 : -W, 0.012), P(i, e > 0 ? W - 0.1 : -W, 0.012), [i * l, 0], [(i + 1) * l, 0.1]); k.of(0).color('#8d9296'); for (const e of [W - 0.01, 0.01 - W]) { const a = P(i, e, -0.08), c = P(i + 1, e, -0.08), d = P(i + 1, e, -0.24), f = P(i, e, -0.24); if (e > 0) k.quad(f, d, c, a); else k.quad(d, f, a, c); } s.of(6); s.col = [0.62, 0.36, 0.45]; for (const e of [W, -W]) { const a = P(i, e), c = P(i + 1, e), d = P(i + 1, e, -0.1), f = P(i, e, -0.1); if (e > 0) s.quad(f, d, c, a); else s.quad(d, f, a, c); } k.quad(P(i + 1, W, -0.24), P(i, W, -0.24), P(i, -W, -0.24), P(i + 1, -W, -0.24)); }
    k.of(0).color('#868b8f'); for (const u of [0.42, 0.68, 0.97]) for (const e of [-0.36, 0.36]) { const q = P(u * N, e, -0.22), o = u > 0.9 ? 0.16 : 0; k.tube([[q[0] + o, -0.02, q[2], 0.035], [q[0], q[1], q[2], 0.035]], 4); } }
  // green bins under a tin roof
  for (const [x, z] of PBINS) { k.at(x, groundAt(x, z), z, x).of(0).color('#33402f'); for (const e of [-0.24, 0.24]) k.tube([[e, 0, 0, 0.018], [e, 1.12, 0, 0.018]], 6); k.box(0, 1.13, 0.02, 0.66, 0.03, 0.44); k.color('#7d7a45').tube([[0, 0.32, 0, 0.14], [0, 0.86, 0, 0.2]], 12); k.color('#23251c').tube([[0, 0.85, 0, 0.18], [0, 0.865, 0, 0.18]], 12); }
  // two old trunks cut back to stumps and painted white
  for (const [x, z, h] of TRUNKS) { k.at(x, groundAt(x, z), z, x * 2).of(2).color('#e9e6dc').tube([[0, -0.2, 0, 0.27], [0, 0.4, 0, 0.21], [0.05, h * 0.6, 0.02, 0.185], [0.02, h, 0.03, 0.17]], 11); k.tube([[0.05, h * 0.62, 0.02, 0.11], [0.45, h * 0.82, 0.1, 0.095], [0.8, h * 0.94, 0.16, 0.085]], 8); k.color('#9c8260').tube([[0.02, h, 0.03, 0.165], [0.02, h + 0.02, 0.03, 0.165]], 11); }
  g.add(s.mesh(stone(ctx), 'salman-benches'), k.mesh(plain(ctx), 'salman-bench-legs')); return g;
}
