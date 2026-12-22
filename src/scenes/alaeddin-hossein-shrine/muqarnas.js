// The muqarnas under a minaret's balcony (photo c2015-minaret at full size; by night c2018): three rings of niches stepping
// outward. Each niche is a shallow hollow with a round-headed top, a flower panel painted on its curved back, gold on navy and
// white on navy by turns; between the niches stand narrow ribs edged in turquoise, drawn down to a point below the ring.
// Counted on the photo by the angle between neighbours: 14 niches in the two lower rings, 24 in the upper one (C).
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa } from '../../lib/shrine/ornament.js';
import { shared } from './context.js';
import { Bag } from './kit.js';
import { MINARET } from './plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/muqarnas', name: { fa: 'مقرنس گلدسته', en: 'The muqarnas of the minaret' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.1, d: 4.1, h: 1.85 },
  sources: ['reference photo c2015-minaret (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 10500, textures: 1 },
};
// the sheet: two niches side by side, 1 x 1 each (u across, v up); the outer 9 % on both sides is the rib
export function muqSheet(k = 1) {
  const W = Math.round(1024 * k), H = W / 2, P = tilePainter({ W, H, w: 2, h: 1, seed: 47 }), { g, X, Y } = P, turq = '#2b7480', deep = '#17434e', navy = '#262c5e';
  P.fill(P.rect(0, 0, 2, 1), turq);
  for (const i of [0, 1]) {
    const o = i + 0.5, pts = [[o - 0.43, 0.02]]; for (let a = 0; a <= 16; a++) { const t = Math.PI * (1 - a / 16); pts.push([o + Math.cos(t) * 0.43, 0.62 + Math.sin(t) * 0.31]); } pts.push([o + 0.43, 0.02]);
    arab(P, P.rect(i, 0, i + 1, 1), { ground: navy, line: '#ddd6c2', line2: '#3f8f98', cols: i ? ['#ece6d6', '#c8963a', '#ece6d6'] : ['#d8a63c', '#ece6d6', '#a8573a'], rep: 0.5, weight: 1.0, pts, grid: false });
    if (i) { shamsa(P, o, 0.5, 0.2, 0.27, { ground: '#e6dfcc', line: navy, cols: ['#b06a3a', navy], edge: '#3a2450', n: 4, rep: 0.3, w: 0.018 }); shamsa(P, o, 0.5, 0.09, 0.13, { ground: '#a8573a', line: '#e6dfcc', edge: navy, n: 4, rep: 0.2, w: 0.012 }); }
    else { shamsa(P, o, 0.5, 0.26, 0.33, { ground: '#d8a63c', line: '#3a2450', cols: ['#ece6d6', '#8d4a38'], edge: '#ece6d6', n: 4, rep: 0.34, w: 0.022 }); shamsa(P, o, 0.48, 0.11, 0.16, { ground: navy, line: '#ece6d6', edge: '#ece6d6', n: 6, rep: 0.2, w: 0.012 }); }
    P.outline(pts, '#4f9ca0', 0.018); P.outline(pts.map(([x, y]) => [o + (x - o) * 1.07, y * 1.02]), deep, 0.014);
  }
  // only the crown of each hollow lies in shade (the light comes from below and in front)
  for (const i of [0, 1]) { const q = g.createLinearGradient(0, Y(0.97), 0, Y(0.62)); q.addColorStop(0, 'rgba(8,10,24,0.55)'); q.addColorStop(1, 'rgba(8,10,24,0)'); g.fillStyle = q; g.fillRect(X(i + 0.11), Y(0.94), X(0.78), Y(0.62) - Y(0.94)); }
  return P.texture();
}
// one ring of n niches from radius r0 at y0 out to r1 at y1, `d` deep; the ribs' feet hang `foot` below y0
export function ring(r0, r1, y0, y1, n, shift = 0, d = 0.12, foot = 0.08) {
  const nx = 10, ny = 8, P = [], U = [], I = [], h = y1 - y0, row = nx + 1;
  for (let i = 0; i < n; i++) { const b = P.length / 3;
    for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) { const x = k / nx - 0.5, v = j / ny, q = Math.abs(x) / 0.445, R = r0 + (r1 - r0) * Math.pow(v, 1.5), top = Math.sqrt(Math.max(0, 1 - q * q)) * 0.31 + 0.62;
      const side = q < 1 ? Math.pow(1 - q * q, 0.45) : 0, crown = v < 0.62 ? 1 : v < top ? Math.sqrt(1 - Math.pow((v - 0.62) / (top - 0.62 + 1e-6), 2)) : 0, r = R - d * side * crown, a = (i + shift + 0.5 + x) / n * Math.PI * 2, y = y0 + h * v - (j === 0 ? foot * Math.pow(Math.min(1, Math.abs(x) * 2), 5) : 0);
      P.push(Math.sin(a) * r, y, Math.cos(a) * r); U.push(((i % 2) + 0.5 + x) / 2, 0.02 + 0.96 * v); }
    for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const a = b + j * row + k; I.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); } }
  // the underside, back to the ring below
  for (let i = 0; i < n * 4; i++) { const at = (t, r) => { const a = (t / 4 + shift) / n * Math.PI * 2; return [Math.sin(a) * r, y0, Math.cos(a) * r]; }, b = P.length / 3; P.push(...at(i, r0 - 0.3), ...at(i + 1, r0 - 0.3), ...at(i + 1, r0), ...at(i, r0)); U.push(0.01, 0.5, 0.012, 0.5, 0.012, 0.52, 0.01, 0.52); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g.toNonIndexed();
}
// the three rings under a balcony, y from the foot of the lowest
export function rings(B, m, y) { const Q = MINARET; B.add(m, ring(Q.r1 + 0.06, Q.r1 + 0.24, y(0), y(0.29), 14, 0, 0.05, 0.02)); B.add(m, ring(Q.r1 + 0.26, Q.r1 + 0.56, y(0.28), y(0.63), 14, 0.5, 0.13, 0.1)); B.add(m, ring(Q.r1 + 0.6, Q.rb - 0.01, y(0.6), y(1), 24, 0, 0.13, 0.12)); }
export function build(ctx) { const B = new Bag('muqarnas'); rings(B, shared(ctx).M.muq, (k) => 0.1 + 1.85 * k); return B.group(); }
