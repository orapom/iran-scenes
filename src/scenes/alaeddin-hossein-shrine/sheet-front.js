// The painted tile of the front: its right half on one sheet (the left half is its mirror image, as on the building),
// x from the middle outward, y up from the paving, metres. Field by field after photo c2017-1: turquoise scrolls over
// the great iwan, violet and turquoise pier strips (their medallions: medallions.js), ochre, red-brown and cobalt spandrels by turns, long panels between the storeys, the column of
// panels beside the minaret with its star lattice.
import { TILE, tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts, girih } from '../../lib/shrine/ornament.js';
import { STRIP, cartouche, corners, ogee, rosettes, square, vineStrip } from './tile-fields.js';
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
  const F = FRONT, W = 13.05, H = 12, P = tilePainter({ W: Math.round(3072 * k), H: Math.round(2825 * k), w: W, h: H, seed: 41 }), R = P.rect, t = F.tile0;
  P.brick(R(0, 0, W, H), COL.brick);
  P.fill(R(0, 0, W, t), '#cbb091');
  // the great iwan's corners: broad white ribbons on turquoise, a red and violet flower; every other field by its own drawing (tile-fields.js)
  const top = 10.02, rust = { ground: '#8a5040', kind: 'round', n: 110, pack: 0.8, r: [0.05, 0.095], line: '#efe2cc', leaf: '#5fa8a8', cols: ['#c98f78', '#dcc3a4', '#b8705c'], heart: '#7a3a34', fCol: '#2f8f98', fEdge: '#7fc4bc', fIn: '#8fd0c4' };
  corners(P, 0, 2.47, 7.2, top, { x: 0, w: F.iwan.hw * 2, spring: F.iwan.spring, apex: F.iwan.apex }, { ground: '#3a94a0', kind: 'ribbon', n: 150, pack: 0.72, r: [0.08, 0.14], line: '#ece8dc', shade: '#256a7c', cols: ['#a8573a', '#d8c08c'], heart: '#4a2c60', flower: [0.52, 0.62, 0.27], fCol: '#c04a3a', fEdge: '#e0924c', fIn: '#4a3c80', half: true, seed: 12, lip: '#2f6fa4' });
  vineStrip(P, 2.66, 3.3, t, top, STRIP.violet);
  const [b1, b2] = F.bays, U = { w: F.bw, ...F.up }, L = { w: F.bw, ...F.low };
  corners(P, b1 - 1.32, b1 + 1.32, 8.1, top, { ...U, x: b1 }, { ground: '#b98a42', kind: 'sprig', n: 70, pack: 0.76, r: [0.065, 0.11], line: '#efe6d0', stem: '#8d6630', cols: ['#dcc8a0', '#8fb8ac', '#d8a874'], heart: '#7a5a22', flower: [0.36, 0.32, 0.2], fCol: '#7fbcc4', fEdge: '#4a8f9c', fIn: '#d9ece4', seed: 21 });
  corners(P, b2 - 1.32, b2 + 1.32, 8.1, top, { ...U, x: b2 }, { ...rust, flower: [0.38, 0.36, 0.17], seed: 22 });
  corners(P, b1 - 1.32, b1 + 1.32, 3.2, 5.32, { ...L, x: b1 }, { ground: '#2d4fa6', kind: 'ribbon', n: 90, pack: 0.72, r: [0.075, 0.125], line: '#eef0ee', shade: '#1d3478', cols: ['#7fb8d0', '#dfe6ee'], heart: '#a85a3a', flower: [0.38, 0.36, 0.2], fCol: '#2f86a8', fEdge: '#8fd0d4', fIn: '#24407c', seed: 23 });
  corners(P, b2 - 1.32, b2 + 1.32, 3.2, 5.32, { ...L, x: b2 }, { ...rust, ground: '#84483a', flower: [0.36, 0.4, 0.21], fCol: '#2f7fa4', fEdge: '#8fd0cc', fIn: '#d9a06a', seed: 24, n: 120 });
  cartouche(P, b1 - 1.32, b1 + 1.32, 5.46, 6.02, { ground: '#6d5060', rim: ['#e9e2cf', '#3a3440', '#e9e2cf', '#8d4a38'], core: '#2f7a5c', sprays: true, seed: 9 }); cartouche(P, b2 - 1.32, b2 + 1.32, 5.46, 6.02, { ground: '#7c5650', rim: ['#a89a78', '#5f8878', '#a89a78'], core: '#34305e', seed: 10 });
  vineStrip(P, 6.28, 7.24, t, top, STRIP.turq); vineStrip(P, 10.24, 11.0, t, top, STRIP.outer);
  // the column of panels beside the minaret, from the top down
  const a = 11.2, b = 12.16, m = (a + b) / 2; square(P, a, b, 9.12, top, 'suns');
  const lat = (y0, sp, ap, o) => { arab(P, R(a, y0, b, ap + 0.14), { ground: '#7d7468', line: '#e2d8c0', cols: ['#7fa8b0', '#a86a58'], rep: 0.3, weight: 1.1 }); const p = arch({ x: m, w: b - a - 0.1, y0, spring: sp, apex: ap }); P.g.save(); P.g.beginPath(); p.forEach(([x, y], i) => (i ? P.g.lineTo(P.X(x), P.Y(y)) : P.g.moveTo(P.X(x), P.Y(y)))); P.g.clip(); rosettes(P, R(a, y0, b, ap), o); P.g.restore(); P.outline(p, COL.brick, 0.07); };
  lat(6.24, 8.2, 8.92, { ground: '#a07a60', net: '#dccfb2', hex: '#d8c6a2', kite: '#b0563c', star: '#8fb6ac', eye: '#dfe4d2' }); lat(1.7, 3.55, 4.1, { ground: '#c4b795', net: '#e2dac2', hex: '#d9cfb0', kite: '#b8a878', star: '#a4b8a4', eye: '#e4e2d0' });
  ogee(P, a, b, 5.5, 6.0); square(P, a, b, 4.3, 5.32, 'petals');
  strip(P, 12.4, 12.72, t, top, { ground: COL.turq, cart: false, rep: 0.36, guard: 0.03 });
  return { P, W, H };
}
void TILE;
