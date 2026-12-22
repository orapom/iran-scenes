// The painted tile of the front: its right half on one sheet (the left half is its mirror image, as on the building),
// x from the middle outward, y up from the paving, metres. Field by field after photo c2017-1: turquoise scrolls over
// the great iwan, violet and turquoise pier strips with small lobed cartouches (the names written in them are not all
// read yet: PARTS.md), ochre, red-brown and cobalt spandrels by turns, long panels between the storeys, the column of
// panels beside the minaret with its star lattice.
import { TILE, tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts, girih } from '../../lib/shrine/ornament.js';
import { FRONT } from './plan.js';
import { arch } from './kit.js';

export const COL = { brick: '#c8ae7c', turq: '#2f98a4', turqD: '#1f7486', violet: '#454a9c', cobalt: '#2b469c', navy: '#1d2352', ochre: '#b98d3f', rust: '#8d4a38', white: '#efe9da', green: '#5f9c84', gold: '#d8a640', cream: '#d9cfb6', lilac: '#8a7fae' };

// glazed yellow brick: courses of 6.5 cm across a strip or up a wall
export function brickGround(P, r, col = COL.brick) { P.brick(r, col); }

// a strip of scrolls between fine guards, with cartouches every `step` metres
export function strip(P, x0, x1, y0, y1, o = {}) {
  const r = P.rect(x0, y0, x1, y1), w = x1 - x0, g = o.guard ?? 0.07;
  P.fill(r, o.edge ?? COL.white); P.fill(P.rect(x0 + 0.018, y0 + 0.018, x1 - 0.018, y1 - 0.018), o.guardCol ?? COL.rust);
  P.fill(P.rect(x0 + g - 0.012, y0 + g - 0.012, x1 - g + 0.012, y1 - g + 0.012), o.edge ?? COL.white);
  arab(P, P.rect(x0 + g, y0 + g, x1 - g, y1 - g), { ground: o.ground ?? COL.turq, line: o.line ?? COL.white, line2: o.line2 ?? COL.navy, cols: o.cols ?? [COL.gold, COL.white, COL.rust], rep: o.rep ?? (w - 2 * g), weight: o.weight ?? 0.9, tile: 0.2 });
  const n = Math.max(1, Math.round((y1 - y0) / (o.step ?? 1.32))), cx = (x0 + x1) / 2;
  if (o.cart !== false) for (let i = 0; i < n; i++) {
    const cy = y0 + (i + 0.5) / n * (y1 - y0), k = (i % 2 ? 0.28 : 0.36);
    shamsa(P, cx, cy, w * k, w * k * (i % 2 ? 0.62 : 1.05), { ground: o.cartCol ?? COL.navy, line: o.cartLine ?? COL.white, cols: [COL.white, COL.turq], edge: o.cartEdge ?? COL.white, w: 0.02, rep: 0.34 });
  }
}
// the two corners over an arch: a field of scrolls with a big blossom in each corner; `lip` a fine coloured line on the arch
export function spandrel(P, x0, x1, y0, y1, A, o = {}) {
  const r = P.rect(x0, y0, x1, y1);
  P.fill(r, o.edge ?? COL.white); arab(P, P.rect(x0 + 0.05, y0, x1 - 0.05, y1 - 0.05), { ground: o.ground, line: o.line ?? COL.white, line2: o.line2, cols: o.cols ?? [COL.gold, COL.white, COL.turq], rep: o.rep ?? 0.62, weight: o.weight ?? 0.85, cx: A.x });
  for (const s of o.half ? [1] : [-1, 1]) { const x = A.x + s * (x1 - A.x - 0.34 * (o.k ?? 1)), y = y1 - 0.36 * (o.k ?? 1); shamsa(P, x, y, 0.15 * (o.k ?? 1), 0.2 * (o.k ?? 1), { ground: o.corner ?? COL.turq, line: COL.white, cols: [COL.gold], edge: o.cornerEdge ?? COL.gold, w: 0.015, n: 4, rep: 0.3 }); }
  P.outline(arch({ ...A, w: A.w + 0.06, apex: A.apex + 0.04 }), o.lip ?? COL.navy, 0.05);
}
// the long panel between the storeys: a ground of small flowers, a long lobed cartouche in the middle
export function longPanel(P, x0, x1, y0, y1, o = {}) {
  P.fill(P.rect(x0, y0, x1, y1), COL.white); P.fill(P.rect(x0 + 0.02, y0 + 0.02, x1 - 0.02, y1 - 0.02), o.edge ?? COL.turq);
  const r = P.rect(x0 + 0.07, y0 + 0.07, x1 - 0.07, y1 - 0.07), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, h = (y1 - y0) / 2, w = (x1 - x0) / 2;
  arab(P, r, { ground: o.ground ?? COL.navy, line: COL.white, cols: [COL.gold, COL.rust, COL.white], rep: h * 1.72, weight: 0.8 });
  const pts = shamsaPts(cx, cy, w * 0.62, h * 0.66, 6, 0.1); arab(P, r, { ground: o.in ?? COL.rust, line: COL.white, cols: [COL.gold, COL.white, COL.turq], rep: h * 0.95, pts, grid: false }); P.outline(pts, COL.white, 0.02);
  shamsa(P, cx, cy, w * 0.23, h * 0.52, { ground: o.core ?? COL.turqD, line: COL.white, cols: [COL.white], edge: COL.gold, w: 0.014, n: 4, rep: 0.3 });
}
// a lattice of ten- and six-pointed stars in glazed pieces
export function starLattice(P, r, o = {}) { girih(P, r, { ground: o.ground ?? COL.rust, line: o.line ?? COL.cream, star: o.star ?? COL.turqD, rep: o.rep ?? 0.22, w: o.w ?? 0.035 }); }

export function frontSheet(k = 1) {
  const F = FRONT, W = 13.05, H = 12, P = tilePainter({ W: Math.round(2560 * k), H: Math.round(2360 * k), w: W, h: H, seed: 41 }), R = P.rect, t = F.tile0;
  P.brick(R(0, 0, W, H), COL.brick);
  P.fill(R(0, 0, W, t), '#cbb091');
  // the great iwan's corners
  const top = 10.02;
  spandrel(P, 0, 2.47, 7.2, top, { x: 0, w: F.iwan.hw * 2, spring: F.iwan.spring, apex: F.iwan.apex }, { ground: COL.turq, cols: [COL.white, COL.gold, COL.rust], corner: COL.rust, cornerEdge: COL.gold, rep: 0.72, half: true, k: 1.35 });
  strip(P, 2.66, 3.3, t, top, { ground: COL.violet, cartCol: COL.navy, line2: COL.turq, step: 1.12 });
  const [b1, b2] = F.bays, U = { w: F.bw, ...F.up }, L = { w: F.bw, ...F.low };
  for (const [x, up, low, inn] of [[b1, COL.ochre, COL.cobalt, COL.rust], [b2, COL.rust, COL.rust, COL.turqD]]) {
    const a = x - 1.32, b = x + 1.32;
    spandrel(P, a, b, 8.1, top, { ...U, x }, { ground: up, line2: up === COL.ochre ? '#7d5a22' : '#5c2c24', cols: [COL.white, COL.turq, COL.gold] });
    longPanel(P, a, b, 5.46, 6.02, { in: inn });
    spandrel(P, a, b, 3.2, 5.32, { ...L, x }, { ground: low, line2: low === COL.cobalt ? COL.navy : '#5c2c24', cols: [COL.white, COL.turq, COL.gold] });
  }
  strip(P, 6.28, 7.24, t, top, { ground: COL.turq, cartCol: COL.turqD, cartLine: '#e9f2c8', step: 1.2, rep: 0.62 });
  strip(P, 10.24, 11.0, t, top, { ground: COL.turq, cartCol: COL.navy, step: 1.2, rep: 0.6 });
  // the column of panels beside the minaret, from the top down
  const a = 11.2, b = 12.16, m = (a + b) / 2;
  P.fill(R(a, 9.12, b, top), COL.white); arab(P, R(a + 0.04, 9.16, b - 0.04, top - 0.04), { ground: COL.cream, line: COL.turqD, cols: [COL.navy, COL.gold, COL.turq], rep: 0.44 }); shamsa(P, m, 9.57, 0.27, 0.27, { ground: COL.navy, edge: COL.gold, rep: 0.34 });
  const lat = (y0, sp, ap, o) => { arab(P, R(a, y0, b, ap + 0.14), { ground: COL.cream, line: COL.navy, cols: [COL.turq, COL.rust], rep: 0.36 }); const p = arch({ x: m, w: b - a - 0.1, y0, spring: sp, apex: ap }); P.g.save(); P.g.beginPath(); p.forEach(([x, y], i) => (i ? P.g.lineTo(P.X(x), P.Y(y)) : P.g.moveTo(P.X(x), P.Y(y)))); P.g.clip(); starLattice(P, R(a, y0, b, ap), o); P.g.restore(); P.outline(p, COL.brick, 0.07); };
  lat(6.24, 8.2, 8.92, {}); lat(1.7, 3.55, 4.1, { ground: '#cfc6ad', line: '#8fa79a', star: '#a9b69f', w: 0.02 });
  P.fill(R(a, 5.5, b, 6.0), COL.turq); shamsa(P, m, 5.75, 0.38, 0.17, { ground: COL.navy, edge: COL.gold, rep: 0.3, n: 6 });
  P.fill(R(a, 4.3, b, 5.32), COL.white); arab(P, R(a + 0.04, 4.34, b - 0.04, 5.28), { ground: COL.turq, line: COL.navy, cols: [COL.rust, COL.gold, COL.white], rep: 0.46 }); shamsa(P, m, 4.81, 0.2, 0.2, { ground: COL.rust, edge: COL.gold, rep: 0.3 });
  strip(P, 12.4, 12.72, t, top, { ground: COL.turq, cart: false, rep: 0.36, guard: 0.03 });
  return { P, W, H };
}
void TILE;
