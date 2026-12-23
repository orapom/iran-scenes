// The painted bands of the halls as built. The pattern is attested: round doorways of the Treasury's northern court and of three of its rooms ran a solid blue band, a white strip, and sixteen-petalled rosettes
// between bordering triangles in blue, white and red, painted on the plaster (the 1953 report, pp. 158 ff.). That the other palaces' halls carried such bands along their walls and beams is a judgement (A):
// so they are few, narrow and pale. No figure and no writing is painted anywhere: none is attested on these walls.
import { CanvasTexture, Float32BufferAttribute, BufferGeometry, RepeatWrapping, SRGBColorSpace } from 'three';
import { rnd } from './tachara-geo.js';

const INK = { blue: '#4a6b93', red: '#9c5140', white: '#d9d3c0', ochre: '#b98f55', grey: '#a5a28e' };
function rose(g, x, y, r, n, col, eye) { g.fillStyle = col; for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(i / n * 6.2832); g.beginPath(); g.ellipse(0, -r * 0.64, r * 1.9 / n, r * 0.36, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = eye; g.beginPath(); g.arc(x, y, r * 0.24, 0, 7); g.fill(); }
const TILE = {};
// one tile, twice as long as it is high: 'frame' the Treasury's; 'beam' rosettes on bare wood between lines; 'lotus' an open file of buds and rosettes
function tile(kind) {
  if (TILE[kind]) return TILE[kind];
  const c = document.createElement('canvas'), W = c.width = 512, H = c.height = 256, g = c.getContext('2d'), r = rnd(kind.length * 3.1 + 2);
  const F = (col, y, h) => { g.fillStyle = INK[col]; g.fillRect(0, y, W, h); }, tri = (y, h, col, up) => { g.fillStyle = INK[col]; for (let i = 0; i < 16; i++) { const x = i * 32; g.beginPath(); g.moveTo(x, y + (up ? h : 0)); g.lineTo(x + 16, y + (up ? 0 : h)); g.lineTo(x + 32, y + (up ? h : 0)); g.fill(); } };
  if (kind === 'beam') { g.fillStyle = '#8a6a48'; g.fillRect(0, 0, W, H); F('red', 0, 34); F('white', 34, 9); F('white', 213, 9); F('red', 222, 34); for (let i = 0; i < 4; i++) rose(g, 64 + i * 128, 128, 58, 12, i & 1 ? INK.white : '#7f94ad', i & 1 ? INK.red : INK.ochre); }
  else { F('blue', 0, 40); F('white', 40, 12); F('white', 52, 26); tri(52, 26, 'red', false); F(kind === 'lotus' ? 'grey' : 'white', 78, 104); F('white', 182, 26); tri(182, 26, 'blue', true); F('white', 208, 12); F('blue', 220, 36);
    for (let i = 0; i < 4; i++) { if (kind === 'lotus' && i & 1) { g.strokeStyle = INK.red; g.lineWidth = 6; g.beginPath(); g.moveTo(64 + i * 128, 178); g.lineTo(64 + i * 128, 120); g.stroke(); for (const a of [-0.5, 0, 0.5]) { g.save(); g.translate(64 + i * 128, 128); g.rotate(a); g.fillStyle = a ? INK.blue : INK.red; g.beginPath(); g.ellipse(0, -20, 8, 26, 0, 0, 7); g.fill(); g.restore(); } } else { g.fillStyle = i & 1 ? INK.red : INK.blue; g.beginPath(); g.arc(64 + i * 128, 130, 48, 0, 7); g.fill(); rose(g, 64 + i * 128, 130, 44, 16, INK.white, INK.ochre); } } }
  // a brush's unevenness, rubbed places where the ground comes through
  const im = g.getImageData(0, 0, W, H), d = im.data, base = kind === 'beam' ? [138, 106, 72] : [186, 180, 160], N = Array.from({ length: 24 }, () => [r() * W, r() * H, 14 + r() * 46]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; let k = 0.1 + 0.12 * r(); for (const [a, b, q] of N) { const dx = Math.min(Math.abs(x - a), W - Math.abs(x - a)), e = 1 - (dx * dx + (y - b) ** 2) / (q * q); if (e > 0) k += 0.28 * e * (0.5 + r()); } k = Math.min(0.75, k); const v = 0.93 + 0.1 * r(); for (let j = 0; j < 3; j++) d[i + j] = (d[i + j] * (1 - k) + base[j] * k) * v; }
  g.putImageData(im, 0, 0); const t = TILE[kind] = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 8; return t;
}
export const bandMap = tile;
// strips of a band as one geometry: add(a, b, n, w): from point a to b (the middle line), n the way it looks, w its height; the height runs along up
export class Bands {
  constructor() { this.p = []; this.n = []; this.uv = []; }
  add(a, b, n, w, up = [0, 1, 0]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 0.05) return this; const k = Math.max(1, Math.round(L / (2 * w))), U = L / (2 * w) > 1 ? k : L / (2 * w), P = (q, s) => q.map((v, i) => v + up[i] * s * w / 2);
    const dx = b.map((v, i) => v - a[i]), cr = [dx[1] * up[2] - dx[2] * up[1], dx[2] * up[0] - dx[0] * up[2], dx[0] * up[1] - dx[1] * up[0]], ok = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0, Q = [[P(a, -1), 0, 0], [P(b, -1), U, 0], [P(b, 1), U, 1], [P(a, 1), 0, 1]];
    for (const i of ok ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { this.p.push(...Q[i][0]); this.n.push(...n); this.uv.push(Q[i][1], Q[i][2]); } return this;
  }
  // round a room's four walls (u0, u1, v0, v1) at height y, e off the plaster; cuts { n: [[a, b], ...], s, e, w }: where stone or an opening breaks it
  ring([u0, u1, v0, v1], y, w, cuts = {}, e = 0.006) {
    const run = (a0, a1, C = []) => { const O = []; let a = a0; for (const [c, d] of [...C].sort((x, z) => x[0] - z[0])) { if (c > a) O.push([a, Math.min(c, a1)]); a = Math.max(a, d); } if (a < a1) O.push([a, a1]); return O; };
    for (const [a, b] of run(u0, u1, cuts.n)) this.add([a, y, v0 + e], [b, y, v0 + e], [0, 0, 1], w); for (const [a, b] of run(u0, u1, cuts.s)) this.add([a, y, v1 - e], [b, y, v1 - e], [0, 0, -1], w);
    for (const [a, b] of run(v0, v1, cuts.w)) this.add([u0 + e, y, a], [u0 + e, y, b], [1, 0, 0], w); for (const [a, b] of run(v0, v1, cuts.e)) this.add([u1 - e, y, a], [u1 - e, y, b], [-1, 0, 0], w); return this;
  }
  get size() { return this.p.length; }
  build() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.uv, 2)); return g; }
}
// where the stone frames of a room's walls break a band between the heights y0 and y1 (over the floor)
export function cutsOf(frames, room, half, span, y0, y1) {
  const C = { n: [], s: [], e: [], w: [] }, [u0, u1, v0, v1] = room;
  for (const f of frames) { const [a, b] = span(f); if (b < y0 || a > y1) continue; const h = half(f) + 0.04, near = (x) => Math.abs(f.t - x) < 2.6, k = f.ax === 'u' ? (near(v0) ? 'n' : near(v1) ? 's' : null) : near(u0) ? 'w' : near(u1) ? 'e' : null; if (!k) continue; const [e0, e1] = f.ax === 'u' ? [u0, u1] : [v0, v1]; if (f.c + h > e0 && f.c - h < e1) C[k].push([Math.max(e0, f.c - h), Math.min(e1, f.c + h)]); }
  return C;
}
export const meta = {
  id: 'persepolis-site/hall-bands', name: { fa: 'نوارهای نقاشی‌شدهٔ گچ', en: 'Painted bands on plaster' }, kind: 'material', place: 'persepolis-site', made: 'code',
  size: { w: 4, d: 0.01, h: 0.5 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
};
export async function build() { const { Group, Mesh, MeshStandardMaterial } = await import('three'), g = new Group(); ['frame', 'lotus', 'beam'].forEach((k, i) => g.add(new Mesh(new Bands().add([-2, 0.3 + i * 0.7, 0], [2, 0.3 + i * 0.7, 0], [0, 0, 1], 0.5).build(), new MeshStandardMaterial({ map: tile(k), roughness: 0.95 })))); return g; }
