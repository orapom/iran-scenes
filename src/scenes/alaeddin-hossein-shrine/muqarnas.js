// The muqarnas under a minaret's balcony (photo c2015-minaret at full size): three rings of cells stepping outward. Each cell
// is a real hollow: two tiled cheeks run back to a dark crease, a faceted hood leans over them to the point of the cell's
// arch, and between two cells a narrow foot widens upward into the ring above. Navy tile with fine gold and white flowers,
// edged in deep turquoise; the hollows are painted darker toward the crease, as they lie in shade by day and by night.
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
  budget: { tris: 1200, textures: 1 },
};
// the sheet: left half the outer faces, right half the hollows (u = 0.5 at the lip, 1 at the crease)
export function muqSheet(k = 1) {
  const W = Math.round(640 * k), H = Math.round(320 * k), P = tilePainter({ W, H, w: 2, h: 1, seed: 47 }), { g } = P, edge = '#2d9096';
  P.fill(P.rect(0, 0, 2, 1), edge);
  arab(P, P.rect(0.1, 0.09, 0.9, 0.9), { ground: '#2b3264', line: '#d9d3bd', line2: '#2f7f88', cols: ['#d0a03e', '#e6e0cc', '#8d4a38'], rep: 0.43, weight: 1.0, grid: false }); shamsa(P, 0.5, 0.5, 0.2, 0.26, { ground: '#c9973a', line: '#2a2350', edge: '#e6e0cc', n: 4, rep: 0.3, w: 0.025 });
  arab(P, P.rect(1.11, 0.04, 2, 0.96), { ground: '#262b58', line: '#cfc8b0', line2: '#2f7f88', cols: ['#d0a03e', '#dcd6c0', '#2f7f88'], rep: 0.5, weight: 1.1, grid: false });
  const q = g.createLinearGradient(W / 2, 0, W, 0); q.addColorStop(0, 'rgba(8,9,16,0.12)'); q.addColorStop(0.45, 'rgba(8,9,16,0.5)'); q.addColorStop(1, 'rgba(6,7,12,0.93)'); g.fillStyle = q; g.fillRect(W / 2, 0, W / 2, H);
  return P.texture();
}
// one ring of n cells from radius r0 at y0 out to r1 at y1; back: how far the crease lies inside r0
export function ring(r0, r1, y0, y1, n, shift = 0, back = 0.05) {
  const P = [], U = [], h = y1 - y0, ym = y0 + h * 0.48, yc = y0 + h * 0.62, yt = y1 - h * 0.1, e = 0.34, tri = (a, b, c, ua, ub, uc) => { P.push(...a, ...b, ...c); U.push(...ua, ...ub, ...uc); };
  for (let i = 0; i < n; i++) { const at = (x, r, y) => { const a = (i + shift + 0.5 + x) / n * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, out = (x, y) => [0.25 + x * 0.42, 0.05 + 0.9 * (y - y0) / h];
    for (const s of [-1, 1]) { const T = (a, b, c, ua, ub, uc) => (s > 0 ? tri(a, b, c, ua, ub, uc) : tri(a, c, b, ua, uc, ub));
      const A = at(s * 0.5, r0 + 0.02, y0), B = at(0, r0 - back, y0 - 0.02), C = at(0, r0 - back, yc), D = at(s * e, r1, ym), F = at(s * e * 0.62, r1, y0 + h * 0.76), E = at(0, r1, yt), T1 = at(s * 0.5, r1, y1), T0 = at(0, r1, y1);
      // the cheek, the hood in two facets; the foot between two cells; the corner over the arch
      T(B, A, C, [1, 0.05], [0.56, 0.05], [1, 0.62]); T(A, D, C, [0.56, 0.05], [0.52, 0.5], [1, 0.62]); T(C, D, F, [1, 0.62], [0.52, 0.5], [0.53, 0.78]); T(C, F, E, [1, 0.62], [0.53, 0.78], [0.54, 0.95]);
      T(A, T1, D, out(s * 0.5, y0), out(s * 0.5, y1), out(s * e, ym)); T(D, T1, F, out(s * e, ym), out(s * 0.5, y1), out(s * e * 0.62, y0 + h * 0.76)); T(F, T1, E, out(s * e * 0.62, y0 + h * 0.76), out(s * 0.5, y1), out(0, yt)); T(E, T1, T0, out(0, yt), out(s * 0.5, y1), out(0, y1)); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// the three rings under a balcony, y from the foot of the lowest
export function rings(B, m, y) { const Q = MINARET; B.add(m, ring(Q.r1 + 0.01, Q.r1 + 0.2, y(-0.02), y(0.3), 16, 0, 0.02)); B.add(m, ring(Q.r1 + 0.1, Q.r1 + 0.52, y(0.24), y(0.68), 16, 0.5, 0.08)); B.add(m, ring(Q.r1 + 0.42, Q.rb - 0.02, y(0.62), y(1), 16, 0, 0.1)); }
export function build(ctx) { const B = new Bag('muqarnas'); rings(B, shared(ctx).M.muq, (k) => 0.1 + 1.85 * k); return B.group(); }
