// The east and west faces (20 m deep, photos c2017-4, bl18, ts01): beside the minaret a blind panel with a flower
// medallion in each storey, then a two-storey bay, the side iwan in dark blue tile with its pierced window, another
// bay (the iwan and the galleries from inside: side-iwan.js, made a moment later). The west face has the same bays the other way round (dh-west-dusk, dh-west-day); its long band is sura 62 (side-band.js, westBand).
import { shaped } from './shapes.js';
import { DoubleSide, Group } from 'three';
import { SIDE } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, box, face, mirrorX, moulding, reveal } from './kit.js';
import { edge, eave, hline, line } from './facade.js';
import { sideTiles } from './sheet-side.js';
import { longBand, sideBand, westBand } from './side-band.js';
import { build as panels } from './side-panels.js';
import { build as shields } from './side-shields.js';
import { bayPanel, bayWords } from './bay-panels.js';
import { backLine, vault } from './iwan-vault.js';
import { sideVault } from './side-vault.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/sides', name: { fa: 'نماهای شرقی و غربی', en: 'The east and west faces' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 29.6, d: 20, h: 12.9 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-side-faces', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
  budget: { tris: 80000 },
};

function wall(M, west = false) {   // local x = 11.5 - z along the wall, the face at z = 0
  const B = new Bag('side'), S = SIDE, T = 0.9, W = 20.0, u = (z) => 11.5 - z, t = S.tile0, I = { x: u(S.iwan.z), w: S.iwan.hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex };
  const ups = S.bays.map((z) => ({ x: u(z), w: S.bw, ...S.up, rail: S.rail })), lows = S.bays.map((z) => ({ x: u(z), w: S.bw, ...S.low, y0: 0.02 }));
  B.add(M.brick, face([[0, 0], [W, 0], [W, S.top], [0, S.top]], [arch(I, 16), ...ups.map((o) => arch(o)), ...lows.map((o) => arch(o))])); sideTiles(B, M, west);
  for (const o of [I, ...ups, ...lows]) { if (o !== I) { B.add(M.brick, reveal(arch(o), 0, -0.15, o.y0 > 1)); if (o.y0 < 1) B.add(M.underArch, reveal(arch(o), -0.15, -T, false)); } edge(B, M, o); }
  const PN = west ? S.panelW : S.panel, px = u(PN.z), pw = PN.w; for (const [y0, sp, ap] of [[6.24, 8.7, 10.1], [1.62, 4.0, 5.36]]) B.add(M.mold, moulding(arch({ x: px, w: pw - 0.1, y0, spring: sp, apex: ap }), 0.07, 0.07));
  const piers = [[0, I.x - I.w / 2 - 3.4 - 0.98], [u(3.5) - 0.16, I.x - I.w / 2], [I.x + I.w / 2, u(-4.55)], [u(-8.0), W]];
  piers[0][1] = lows[0].x - S.bw / 2; for (const [a, b] of piers) { B.add(M.plinth, box(a, b, 0, t - 0.06, -T, 0.09)); B.add(M.plinth, box(a, b, t - 0.06, t, -0.1, 0.12)); }
  for (const [a, b] of [[u(S.slim[west ? 1 : 0]) + 0.21, px - pw / 2 - 0.01], [px + pw / 2 + 0.01, u(S.strips[0]) - 0.48], ...S.strips.map((z) => [u(z) + 0.48, u(z) + 0.6]), ...S.strips.slice(1).map((z) => [u(z) - 0.6, u(z) - 0.48]), [u(S.slim[2]) - 0.33, u(S.slim[2]) - 0.21], ...(west ? [[u(S.slim[1]) - 0.33, u(S.slim[1]) - 0.21]] : [])]) line(B, M, a, b, t, 10.5);
  hline(B, M, 0, W, 10.46, 10.62, 0.09); hline(B, M, 0, W, 11.74, 11.9, 0.09);
  for (const [a, b] of [[px - pw / 2, px + pw / 2], ...ups.map((o) => [o.x - S.bw / 2, o.x + S.bw / 2])]) { hline(B, M, a, b, 6.12, 6.22, 0.09); hline(B, M, a, b, 5.55, 5.62, 0.06); }
  // the lower bays, closed today by printed blue panels and framed boards (bay-panels.js); the words of the west one toward the halls: bayWords
  lows.forEach((o, k) => bayPanel(B, M, o, west ? (k ? null : 2) : k, west && !k, -0.26, west));
  for (const o of lows) B.add(M.plinth, box(o.x - o.w / 2, o.x + o.w / 2, -0.06, 0.03, -T, 0.03));
  eave(B, M, 0.2, W + 0.6, 12.1, 0.85);
  return B;
}
// until the part side-iwans stands, a plain closed hollow in its colours behind each opening, so that nobody sees the sky through the wall (the owner's phone, 29 Dec 2026); the scene takes it away then
function shell(M) {
  const S = SIDE, u = 11.5 - S.iwan.z, hw = S.iwan.hw, d = S.iwan.d - 0.05, B = new Bag('side-shell'), W = new Bag(), o = { x: u, w: hw * 2, y0: 0.02, spring: S.iwan.spring, apex: S.iwan.apex }, two = (m) => { m.side = DoubleSide; return m; };
  W.add(two(M.shellIwan), vault(o, 0.12, d, 12, 8).translate(u, 0, 0)); W.add(two(M.shellBack), face([[u - hw, 0], ...backLine(hw, 16).map(([x, y]) => [u + x, y]), [u + hw, 0]]).translate(0, 0, -d)); for (const s of [-1, 1]) W.add(M.shellIwan, face([[0.12, 0], [d, 0], [d, 8.1], [d * 0.5, 9.6], [0.12, 7.6]]).rotateY(Math.PI / 2).translate(u + s * hw, 0, 0));
  for (const z of S.bays) sideVault(W, { galBack: two(M.shellBay) }, { x: 11.5 - z, w: S.bw, ...S.up });
  for (const [m, L] of W.m) for (const g of L) for (const s of [-1, 1]) B.add(m, (s < 0 ? mirrorX(g) : g.clone()).rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5)); const G = B.group(false); G.traverse((q) => { q.userData.noCollide = true; }); return G;
}
export function shape(M) {   // numbers alone (shapes.js)
  const S = SIDE, B = new Bag('sides'), t = (g, s) => g.rotateY(s * Math.PI / 2).translate(s * S.x, 0, 11.5);
  for (const [m, L] of wall(M, true).m) for (const g of L) B.add(m, t(mirrorX(g), -1)); for (const [m, L] of wall(M).m) for (const g of L) B.add(m, t(g, 1));
  { const E = new Bag('side-band'); sideBand(E, M.sideBand); for (const [m, L] of E.m) for (const g of L) { B.add(m, t(mirrorX(g), -1)); B.add(m, t(g, 1)); } }   // the bands' ground, the same on both faces; the words stand before it
  return [B.group((m) => ![M.globe, M.strands, M.sideBand].includes(m)), shell(M)];
}
export function build(ctx) {
  const G = new Group(), [b, H] = shaped('sides', shape, shared(ctx).M); G.name = 'sides'; G.add(b, longBand(ctx), westBand(ctx), panels(ctx), shields(ctx), bayWords(ctx), H); G.userData.shell = H; return G;
}
