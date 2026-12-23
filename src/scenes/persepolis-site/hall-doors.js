// The great halls' door leaves as built, one builder for all palaces. Found: bronze sheets with rosettes, pierced round the edge for small nails, one of them lying before a doorway of the Hall of a
// Hundred Columns; 21 bronze nails with gold caps and bands with rosettes in the Apadana and that hall; pivot stones in the sills (NOTES.md, "Paint, furniture and people"). The leaf's division, long panels
// between level rails, is that of the stone doors of the royal tombs; that the bands lay on the rails, and their number, is a judgement (A).
import { SB } from './tachara-geo.js';
import { taPlain } from './tachara-ground.js';

// a raised rosette of n petals in the metal builder, on the face d looking along out (+1 | -1)
export function rosette(m, s, y, d, out, r, n = 12) {
  const h = r * 0.16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = 2.6 / n, P = (q, t, z) => [s + Math.cos(t) * q, y + Math.sin(t) * q, d + out * z]; m.q(P(r * 0.2, a, h), P(r * 0.82, a - e, h * 0.3), P(r, a, h * 0.45), P(r * 0.82, a + e, h * 0.3), [0, 0, out], 0.5, 0); }
  for (let i = 0; i < 6; i++) { const P = (t, q, z) => [s + Math.cos(t) * q, y + Math.sin(t) * q, d + out * z], a = i * 1.0472; m.q(P(a, r * 0.22, h * 0.6), P(a + 1.0472, r * 0.22, h * 0.6), P(a, 0, h * 1.9), P(a, 0, h * 1.9), [0, 0, out], 0.5, 0); }
}
// one leaf: b timber, m bronze, g gold caps (all SB, already set to the leaf's own frame: s from the pivot 0..w, y up, d through it); half its thickness t
export function palaceLeaf(b, m, g, w, y0, y1, t = 0.05) {
  const H = y1 - y0, n = Math.max(3, Math.round(H / 1.35)), bar = Math.min(0.24, H * 0.045), st = Math.min(0.16, w * 0.09), core = t * 0.55;
  b.box(0, w, y0, y1, -core, core, { id: 0.42 });
  for (const o of [-1, 1]) { const D = (a, c) => (o > 0 ? [a, c] : [-c, -a]);
    for (const x of [0, w - st, ...(w > 1.6 ? [w / 2 - st / 2] : [])]) b.box(x, x + st, y0, y1, ...D(core, t), { id: 0.55, skip: o > 0 ? '-d' : '+d' });
    for (let i = 0; i <= n; i++) { const y = y0 + (H - bar) * i / n; b.box(0, w, y, y + bar, ...D(core, t + 0.008), { id: 0.3 + 0.05 * (i % 3), skip: o > 0 ? '-d' : '+d' });
      const f = o * (t + 0.008); m.box(0.02, w - 0.02, y + bar * 0.14, y + bar * 0.86, ...D(t + 0.008, t + 0.012), { skip: o > 0 ? '-d' : '+d' });
      const k = Math.max(3, Math.round(w / (bar * 1.7))); for (let j = 0; j < k; j++) { const x = (j + 0.5) * w / k; rosette(m, x, y + bar / 2, f + o * 0.004, o, bar * 0.33); if (j) nail(g, x - w / k / 2, y + bar / 2, f + o * 0.004, o); } } }
}
const nail = (g, s, y, d, o, r = 0.016) => { for (let i = 0; i < 4; i++) { const a = i * 1.5708, P = (t, q, z) => [s + Math.cos(t) * q, y + Math.sin(t) * q, d + o * z]; g.q(P(a, r, 0), P(a + 1.5708, r, 0), P(a, 0, 0.012), P(a, 0, 0.012), [0, 0, o], 0.5, 0); } };
export const bronzeLook = () => taPlain(0x9c7440, 0.44), goldLook = () => taPlain(0xd4a448, 0.36);
export const meta = {
  id: 'persepolis-site/hall-doors', name: { fa: 'لنگهٔ در با روکش مفرغ', en: 'A door leaf with bronze bands' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 1.74, d: 0.12, h: 4.7 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 4000 },
};
export async function build() { const { Group, Mesh } = await import('three'), { gateGroundMaterial } = await import('./gate-ground.js'), G = new Group(), b = new SB(), m = new SB(), g = new SB(); palaceLeaf(b, m, g, 1.74, 0, 4.7); G.add(new Mesh(b.build(), gateGroundMaterial('door')), new Mesh(m.build(), bronzeLook()), new Mesh(g.build(), goldLook())); return G; }
