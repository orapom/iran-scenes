// The muqarnas under a minaret's balcony (photo c2015-minaret at full size; by night c2018), twelve times round, each part
// standing free: at the foot a ring of flat panels, white flowers on navy; over it deep dark cells with round heads, and between
// them hanging tongues with a flat, turquoise-edged foot; on top 24 niches, a proud one with a golden shield over every tongue
// and one set back, white scrolls on navy, over every cell. Counted by the angle between neighbours at the foot (28.5 degrees: C).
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
  budget: { tris: 12000, textures: 1 },
};
const N = 12, TURN = Math.PI * 2 / N;
// the sheet: four fields side by side (u in quarters): foot panel, dark cell, golden shield, white scrolls; turquoise round each
const FIELDS = [
  { ground: '#262a55', cols: ['#ece6d6', '#c8963a', '#a8573a'], shield: ['#e9e0c8', '#a8492e', '#c8963a'], k: 1, shade: 0.12 },
  { ground: '#39436a', cols: ['#a8803a', '#7a7460', '#8a4a34'], shield: ['#3a2f2c', '#b98a38', '#8a6a34'], k: 1.1, shade: 0.4 },
  { ground: '#343d6c', cols: ['#d8a63c', '#ece6d6', '#b8872e'], shield: ['#d8a02c', '#5a3a1c', '#ece6d6'], k: 1.25, shade: 0.24 },
  { ground: '#36406a', cols: ['#e4dcc8', '#b8a070', '#e4dcc8'], shield: ['#2a2a50', '#e4dcc8', '#a8573a'], k: 0.8, shade: 0.32 },
];
export function muqSheet(k = 1) {
  const H = Math.round(512 * k), W = H * 4, P = tilePainter({ W, H, w: 4, h: 1, seed: 47 }), { g, X, Y } = P, turq = '#7d999a';
  P.fill(P.rect(0, 0, 4, 1), turq);
  FIELDS.forEach((f, i) => { const o = i + 0.5, pts = [[o - 0.42, 0.03]]; for (let a = 0; a <= 16; a++) { const t = Math.PI * (1 - a / 16); pts.push([o + Math.cos(t) * 0.42, 0.64 + Math.sin(t) * 0.3]); } pts.push([o + 0.42, 0.03]);
    arab(P, P.rect(i, 0, i + 1, 1), { ground: f.ground, line: f.cols[1], line2: '#3f7f88', cols: f.cols, rep: 0.5, weight: 1.0, pts, grid: false });
    shamsa(P, o, 0.5, 0.25 * f.k, 0.3 * f.k, { ground: f.shield[0], line: f.shield[1], cols: [f.shield[2], f.shield[1]], edge: f.cols[1], n: 4, rep: 0.32, w: 0.02 }); shamsa(P, o, 0.48, 0.09, 0.13, { ground: f.shield[1], line: f.shield[2], edge: f.shield[2], n: 4, rep: 0.2, w: 0.012 });
    P.outline(pts, '#5b8f8b', 0.02);
    // shade in the hollow: deepest in the crown and along the sides
    const x0 = X(i + 0.08), w = X(0.84), s = f.shade, q = g.createLinearGradient(0, Y(0.95), 0, Y(0.1)); q.addColorStop(0, `rgba(6,8,16,${s * 1.3})`); q.addColorStop(0.45, `rgba(6,8,16,${s * 0.75})`); q.addColorStop(1, `rgba(6,8,16,${s * 0.45})`); g.fillStyle = q; g.fillRect(x0, Y(0.94), w, Y(0.03) - Y(0.94));
    const h = g.createLinearGradient(x0, 0, x0 + w, 0); h.addColorStop(0, `rgba(6,8,16,${s})`); h.addColorStop(0.3, 'rgba(6,8,16,0)'); h.addColorStop(0.7, 'rgba(6,8,16,0)'); h.addColorStop(1, `rgba(6,8,16,${s})`); g.fillStyle = h; g.fillRect(x0, Y(0.94), w, Y(0.03) - Y(0.94)); });
  return P.texture();
}
const RIM = [0.005, 0.5];   // a spot of plain turquoise in the sheet
class Mesh3 {
  constructor() { this.P = []; this.U = []; this.I = []; }
  at(a, r, y, u, v) { this.P.push(Math.sin(a) * r, y, Math.cos(a) * r); this.U.push(u, v); return this.P.length / 3 - 1; }
  quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }
  // four corners [angle, radius, height], in the rim's turquoise (or its shaded underside)
  rim(...L) { const [a, b, c, d] = L.map(([t, r, y]) => this.at(t, r, y, ...RIM)); this.quad(a, b, c, d); }
  geometry() { let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.U, 2)); g.setIndex(this.I); g.computeVertexNormals(); g = g.toNonIndexed(); return g; }
}
// a hollow round the angle a, w wide (angle): its edge leans from r0 out to r1, its back lies `d` behind; field f of the sheet
function niche(T, a, w, r0, r1, y0, y1, d, f, nx = 8, ny = 7) {
  const V = []; for (let j = 0; j <= ny; j++) for (let k = 0; k <= nx; k++) { const x = k / nx - 0.5, v = j / ny, q = Math.abs(x) / 0.44, R = r0 + (r1 - r0) * v, top = 0.64 + 0.3 * Math.sqrt(Math.max(0, 1 - q * q)), side = q < 1 ? Math.pow(1 - q * q, 0.42) : 0, crown = v < 0.64 ? 1 : v < top ? Math.sqrt(1 - Math.pow((v - 0.64) / (top - 0.639), 2)) : 0; V.push(T.at(a + x * w, R - d * side * crown, y0 + (y1 - y0) * v, (f + 0.5 + x * 0.98) / 4, 0.02 + 0.96 * v)); }
  const row = nx + 1; for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) { const b = V[j * row + k]; T.quad(b, b + 1, b + row + 1, b + row); }
}
// a ledge h high under a niche, and its underside back to radius `back`
function ledge(T, a, w, r, y, h, back) { const A = a - w / 2, B = a + w / 2; T.rim([A, r, y - h], [B, r, y - h], [B, r, y], [A, r, y]); T.rim([A, back, y - h], [B, back, y - h], [B, r, y - h], [A, r, y - h]); T.rim([A, back, y - h], [A, r, y - h], [A, r, y], [A, back, y]); T.rim([B, r, y - h], [B, back, y - h], [B, back, y], [B, r, y]); }
export function rings(B, m, y) {
  const T = new Mesh3(), Q = MINARET, r = Q.r1, R = Q.rb;
  for (let i = 0; i < N; i++) {
    const c = (i + 0.5) * TURN, p = i * TURN, cw = TURN * 0.7, pw = TURN * 0.3;
    niche(T, c, TURN, r + 0.05, r + 0.09, y(0), y(0.27), 0.03, 0, 6, 5);   // the foot panel
    for (const [a, b, u0, u1] of [[p, p + TURN / 2, 1.1, 1.5], [p + TURN / 2, p + TURN, 1.5, 1.9]]) { const q = [[a, r + 0.06, y(0.27), u0, 0.1], [b, r + 0.06, y(0.27), u1, 0.1], [b, r + 0.38, y(0.35), u1, 0.5], [a, r + 0.38, y(0.35), u0, 0.5]].map(([t, e, h, u, v]) => T.at(t, e, h, u / 4, v)); T.quad(...q); }   // the slope out to the cells
    niche(T, c, cw, r + 0.4, r + 0.54, y(0.31), y(0.68), 0.27, 1); ledge(T, c, cw, r + 0.4, y(0.32), 0.03, r + 0.1);   // the dark cell
    niche(T, p, pw, r + 0.56, r + 0.68, y(0.2), y(0.68), 0.035, 2, 4, 5); ledge(T, p, pw, r + 0.56, y(0.21), 0.045, r + 0.12);   // the tongue
    for (const s of [-1, 1]) { const a = p + s * pw / 2, L = [[a, r + 0.12, y(0.2)], [a, r + 0.56, y(0.2)], [a, r + 0.68, y(0.68)], [a, r + 0.12, y(0.68)]]; T.rim(...(s < 0 ? L : L.reverse())); }
    niche(T, p, TURN * 0.5, R - 0.13, R - 0.03, y(0.66), y(1), 0.12, 2); ledge(T, p, TURN * 0.5, R - 0.13, y(0.67), 0.05, r + 0.3);   // over the tongue, proud
    niche(T, c, TURN * 0.5, R - 0.24, R - 0.05, y(0.69), y(1), 0.15, 3); ledge(T, c, TURN * 0.5, R - 0.24, y(0.7), 0.05, r + 0.3);   // over the cell, set back
    for (const s of [-1, 1]) { const a = p + s * TURN * 0.25, L = [[a, R - 0.4, y(0.66)], [a, R - 0.13, y(0.66)], [a, R - 0.03, y(1)], [a, R - 0.4, y(1)]]; T.rim(...(s < 0 ? L : L.reverse())); }
  }
  B.add(m, T.geometry());
}
export function build(ctx) { const B = new Bag('muqarnas'); rings(B, shared(ctx).M.muq, (k) => 0.1 + 1.85 * k); return B.group(); }
