// The great iwan's green vault as rows of small scalloped cells (mhr-48, mh-04, bl09, v-xpq8k2c-192: deep green tile, every cell a shallow shell
// with a pointed head and a yellow line round it), laid over any surface P(u, v); and the star mosaics of the iwan's walls and of all the
// arches' undersides, small as they are.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { rng } from '../../tex.js';
import { mosaic } from './octagon-sheet.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-cells', name: { fa: 'مقرنس سبز ایوان بزرگ', en: "The green cells of the great iwan's vault" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.7, d: 5.2, h: 2.6 },
  sources: ['reference photos mhr-48, mh-04, bl09, v-xpq8k2c-192 (SOURCES.md)'],
  budget: { tris: 16000, textures: 3 },
};
// n cells across the lowest row, m rows; d: how deep a shell goes; toward: a point the shells open to
export function cells(P, n, m, d, toward, taper = false) {
  const V = [], N = [], U = [], q = 5, w = 4, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (let j = 0; j < m; j++) { const k = taper ? Math.max(4, Math.round(n * Math.cos(j / m * 1.25))) : n, o = (j % 2) / 2; for (let i = -1; i < k; i++) { const u0 = (i + o) / k, u1 = u0 + 1 / k; if (u1 <= 0.001 || u0 >= 0.999) continue; const G = [], cl = (x) => Math.min(1, Math.max(0, x)); for (let a = 0; a <= q; a++) { G.push([]); for (let b = 0; b <= w; b++) { const s = a / q, t = b / w, u = cl(u0 + (u1 - u0) * s), v = Math.min(0.999, (j + t) / m), p = P(u, v), e = 0.002, nn = norm(cross(sub(P(cl(u + e), v), P(cl(u - e), v)), sub(P(u, Math.min(1, v + e)), P(u, Math.max(0, v - e))))), dir = sub(toward, p), f = nn[0] * dir[0] + nn[1] * dir[1] + nn[2] * dir[2] > 0 ? -1 : 1, x = 2 * s - 1, h = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x) / (1 - 0.72 * Math.pow(t, 1.7)), 2))) * (1 - t * t * 0.86) * d; G[a].push([p[0] + nn[0] * f * h, p[1] + nn[1] * f * h, p[2] + nn[2] * f * h]); } }
    const nor = (a, b) => { const c = norm(cross(sub(G[Math.min(q, a + 1)][b], G[Math.max(0, a - 1)][b]), sub(G[a][Math.min(w, b + 1)], G[a][Math.max(0, b - 1)]))), dir = sub(toward, G[a][b]), s = c[0] * dir[0] + c[1] * dir[1] + c[2] * dir[2] < 0 ? -1 : 1; return c.map((x) => x * s); };
    for (let a = 0; a < q; a++) for (let b = 0; b < w; b++) { const I = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]], A = I.map(([x, y]) => G[x][y]), c = cross(sub(A[1], A[0]), sub(A[2], A[0])), dir = sub(toward, A[0]), fl = c[0] * dir[0] + c[1] * dir[1] + c[2] * dir[2] < 0; for (const k2 of fl ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { V.push(...A[k2]); N.push(...nor(...I[k2])); U.push(I[k2][0] / q, I[k2][1] / w); } } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(V, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); return g;
}
// one cell's tile: deep green, a yellow line along its edge, a pale palmette
export function cellTile() { const N = 256, [c, g] = canvas(N, N), R = rng(9); g.fillStyle = '#2f6354'; g.fillRect(0, 0, N, N); g.strokeStyle = '#1d4238'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(128, 256, 30 + i * 26, 60 + i * 46, 0, Math.PI, 0); g.stroke(); } g.strokeStyle = '#d2b765'; g.lineWidth = 9; g.beginPath(); g.moveTo(4, 256); g.quadraticCurveTo(6, 60, 128, 6); g.quadraticCurveTo(250, 60, 252, 256); g.stroke(); g.fillStyle = '#d9d3b4'; for (let i = -3; i <= 3; i++) { g.save(); g.translate(128, 214); g.rotate(i * 0.4); g.beginPath(); g.ellipse(0, -58, 9, 44 - Math.abs(i) * 5, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#b8862e'; g.beginPath(); g.arc(128, 214, 15, 0, 7); g.fill(); for (let i = 0; i < 1500; i++) { g.fillStyle = R() < 0.5 ? 'rgba(10,20,16,0.12)' : 'rgba(240,245,225,0.08)'; g.fillRect(R() * N, R() * N, 2, 2); } return tex(c); }
// star mosaics, 0.72 m a repeat: 'wall' grey, ochre and blue; 'under' of the arches, ivory ground with teal, ochre and navy
export function starWall(kind) { const N = 768, [c, g] = canvas(N, N), C = kind === 'wall' ? { ground: '#77796f', line: '#d9d0b2', a: '#b98a34', b: '#2d6f78', star: '#b7a878', star2: '#27395f', eye: '#efe7cd' } : { ground: '#cdbf98', line: '#6d5a34', a: '#b98a34', b: '#1f7f86', star: '#efe6cc', star2: '#27395f', eye: '#8a3b2a' }; mosaic(g, 0, 0, N, N, N / 4, C); return tex(c); }
