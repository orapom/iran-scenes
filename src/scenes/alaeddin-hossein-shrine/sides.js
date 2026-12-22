// The east and west faces (20 m deep, photos c2017-4, bl18, ts01): beside the minaret a blind panel with a flower
// medallion in each storey, then a two-storey bay, the side iwan in dark blue tile with its pierced window, another
// bay. The west face is the east one's mirror image. Lower bays are closed by glass screens (offices, shoe rooms).
import { CylinderGeometry, Group } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { SIDE } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, mirrorX, moulding, reveal } from './kit.js';
import { edge, eave, gallery, gate, hline, line } from './facade.js';
import { iwanChandelier } from './chandelier.js';
import { sideBand } from './side-band.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/sides', name: { fa: 'نماهای شرقی و غربی', en: 'The east and west faces' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 29.6, d: 20, h: 12.9 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-side-faces', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
  budget: { tris: 80000 },
};

function wall(M) {   // local x = 11.5 - z along the wall, the face at z = 0
  const B = new Bag('side'), S = SIDE, T = 0.9, W = 20.0, u = (z) => 11.5 - z, t = S.tile0, I = { x: u(S.iwan.z), w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex };
  const ups = S.bays.map((z) => ({ x: u(z), w: S.bw, ...S.up, rail: S.rail })), lows = S.bays.map((z) => ({ x: u(z), w: S.bw, ...S.low, y0: 0.02 }));
  B.add(M.side, face([[0, 0], [W, 0], [W, S.top], [0, S.top]], [arch(I, 16), ...ups.map((o) => arch(o)), ...lows.map((o) => arch(o))], { su: 20.1, sv: 12.3 }));
  for (const o of [I, ...ups, ...lows]) { B.add(M.brick, reveal(arch(o), 0, -T, o.y0 > 1)); edge(B, M, o); }
  const px = u(S.panel.z), pw = S.panel.w; for (const [y0, sp, ap] of [[6.24, 8.7, 10.1], [1.62, 4.0, 5.36]]) B.add(M.mold, moulding(arch({ x: px, w: pw - 0.1, y0, spring: sp, apex: ap }), 0.07, 0.07));
  const piers = [[0, I.x - I.w / 2 - 3.4 - 0.98], [u(3.5) - 0.16, I.x - I.w / 2], [I.x + I.w / 2, u(-4.55)], [u(-8.0), W]];
  piers[0][1] = lows[0].x - S.bw / 2; for (const [a, b] of piers) { B.add(M.plinth, box(a, b, 0, t - 0.06, -T, 0.09)); B.add(M.plinth, box(a, b, t - 0.06, t, -0.1, 0.12)); }
  for (const x of [0.44, px + pw / 2 + 0.02, u(7.2) + 0.02, u(3.5) - 0.12, u(2.52) + 0.02, u(-3.4) - 0.12, u(-4.4) + 0.02, u(-8.02) - 0.12]) line(B, M, x, x + 0.1, t, 10.5);
  hline(B, M, 0, W, 10.46, 10.62, 0.09); hline(B, M, 0, W, 11.74, 11.9, 0.09);
  for (const [a, b] of [[px - pw / 2, px + pw / 2], ...ups.map((o) => [o.x - S.bw / 2, o.x + S.bw / 2])]) { hline(B, M, a, b, 6.12, 6.22, 0.09); hline(B, M, a, b, 5.55, 5.62, 0.06); }
  for (const o of ups) gallery(B, M, o, M.deep, T);
  lows.forEach((o, k) => {   // closed by metal doors under a glazed lunette (c2017-4): cream with upright ribs by the minaret, pale green with a small blue sign by the halls
    const a = o.x - o.w / 2, b = o.x + o.w / 2, z = -0.35, h = 3.6, m = k ? M.doorGreen : M.doorCream; B.add(M.glass, face(arch({ ...o, y0: h })).translate(0, 0, z)); B.add(M.iron, box(a, b, h - 0.09, h + 0.03, z - 0.03, z + 0.07)); B.add(m, box(a, b, 0.04, h - 0.09, z - 0.05, z)); for (const x of [a + 0.03, b - 0.03]) B.add(M.iron, box(x - 0.03, x + 0.03, 0, h, z - 0.03, z + 0.06));
    if (!k) { for (let i = 1; i < 18; i++) { const x = a + i * o.w / 18; B.add(m, box(x - 0.018, x + 0.018, 0.06, h - 0.1, z, z + 0.022)); } B.add(M.shade, box(o.x - 0.006, o.x + 0.006, 0.05, 2.35, z + 0.004, z + 0.026)); }
    else { B.add(M.iron, box(a, b, 2.62, 2.7, z, z + 0.05)); for (const f of [0.25, 0.5, 0.75]) B.add(M.shade, box(a + f * o.w - 0.008, a + f * o.w + 0.008, 0.05, f === 0.5 ? 2.62 : h - 0.1, z, z + 0.006)); B.add(M.signBox, box(o.x - 0.48, o.x + 0.48, 2.8, 3.42, z, z + 0.03)); B.add(M.cabin, box(o.x - 0.3, o.x + 0.3, 3.08, 3.13, z + 0.03, z + 0.034)); }
    for (const s of [-1, 1]) { B.add(M.iron, box(o.x + s * 0.09 - 0.012, o.x + s * 0.09 + 0.012, 0.95, 1.4, z + 0.05, z + 0.075)); for (const y of [0.97, 1.38]) B.add(M.iron, box(o.x + s * 0.09 - 0.012, o.x + s * 0.09 + 0.012, y - 0.012, y + 0.012, z, z + 0.07)); } });
  // the side iwan: tile from floor to vault, a pierced window over a dark doorway
  const d = S.iwan.d, y5 = 5.05; B.add(M.deep, nicheGeometry({ w: I.w, spring: I.spring, apex: I.apex, y0: y5, d, n: 14 }).translate(I.x, 0, 0)); B.add(M.deep, face([[I.x - I.w / 2, 0], [I.x + I.w / 2, 0], [I.x + I.w / 2, y5], [I.x - I.w / 2, y5]]).translate(0, 0, -d));
  B.add(M.plinth, box(I.x - I.w / 2, I.x + I.w / 2, 0, 1.1, -d, -d + 0.05));
  const win = { x: I.x, w: 1.7, y0: 5.4, spring: 6.9, apex: 7.9 }, dr = { x: I.x, w: 2.2, y0: 0.02, spring: 2.7, apex: 3.7 }; B.add(M.lattice, face(arch(win), [], { su: 1.2, sv: 1.2 }).translate(0, 0, -d + 0.03)); B.add(M.wood, face(arch(dr)).translate(0, 0, -d + 0.07)); for (const o of [win, dr]) B.add(M.mold, moulding(arch(o), 0.1, 0.08).translate(0, 0, -d + 0.02)); for (const s of [-1, 1]) for (const [y0, y1] of [[0.3, 1.1], [1.3, 2.4]]) B.add(M.soffit, box(I.x + s * 0.55 - 0.36, I.x + s * 0.55 + 0.36, y0, y1, -d + 0.07, -d + 0.095)); B.add(M.gold, box(I.x - 0.05, I.x + 0.05, 1.1, 1.5, -d + 0.07, -d + 0.13));
  // both side walls open below in wide arches: the tiled portico runs through the iwan (porticos.js; c2017-4, bl14)
  for (const s of [-1, 1]) { const sd = { x: s < 0 ? (0.9 + d) / 2 : (d - 0.9) / 2, w: 3.0, y0: 0, spring: 3.5, apex: 4.9 }; for (const [mt, q] of [[M.deep, face([[0, 0], [d, 0], [d, y5], [0, y5]], [arch({ ...sd, y0: 0.001 })])], [M.mold, moulding(arch(sd), 0.09, 0.06)]]) { if (s < 0) { q.rotateY(Math.PI / 2).translate(I.x - I.w / 2, 0, 0); } else { q.translate(-d, 0, 0).rotateY(-Math.PI / 2).translate(I.x + I.w / 2, 0, 0); } B.add(mt, q); } }
  iwanChandelier(B, M, I.x, 4.5, -2.2, 9.5);
  gate(B, M, I.x - I.w / 2, I.x + I.w / 2, 1.8, -0.4, 3); B.add(M.paving, box(I.x - I.w / 2, I.x + I.w / 2, -0.06, 0.023, -d, 0.015)); for (const o of lows) B.add(M.plinth, box(o.x - o.w / 2, o.x + o.w / 2, -0.06, 0.03, -T, 0.03));
  eave(B, M, 0.2, W + 0.6, 12.1, 0.85);
  return B;
}
export function build(ctx) {
  const { M } = shared(ctx), S = SIDE, W = wall(M), B = new Bag('sides'), t = (g, s) => g.rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5);
  for (const [m, L] of W.m) for (const g of L) { B.add(m, t(mirrorX(g), -1)); B.add(m, t(g, 1)); }
  { const E = new Bag('side-band'); sideBand(E, M.sideBand); for (const [m, L] of E.m) for (const g of L) B.add(m, t(g, 1)); }   // the words, on the east only
  const G = new Group(); G.name = 'sides'; G.add(B.group((m) => ![M.globe, M.strands, M.sideBand].includes(m))); return G;
}
