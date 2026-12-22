// The textures of the arcades, all made in code: the Ottoman arcade's ochre, tan and brown-violet stone in courses and as
// voussoirs, the expansion's carved arabesque (its height, turned into a normal map and a soft shading) and the roundels
// (ornament only: the photos' written names are not copied). Colours read off arcades-07 and arcades-09; notes/arcades.md.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { dataTex, normalTex } from './tex.js';

const TONES = [[216, 184, 134, 6], [206, 168, 114, 5], [226, 200, 156, 5], [198, 152, 104, 3], [222, 190, 142, 4], [184, 144, 112, 2], [168, 138, 120, 1.6], [204, 180, 148, 4], [208, 156, 112, 2], [152, 130, 120, 0.8]];
const picker = (r) => { const W = TONES.reduce((a, t) => a + t[3], 0); return () => { let x = r() * W; for (const t of TONES) { x -= t[3]; if (x <= 0) return t; } return TONES[0]; }; };

export const BRICK_M = 6;
export function brickTextures(S = 1024) {
  const r = rng(1577), pick = picker(r), nA = noise2(71, 32), nB = noise2(72, 128), rows = 24, rh = S / rows, px = new Uint8Array(S * S * 4), h = new Float32Array(S * S);
  const R = Array.from({ length: rows }, () => { const w = []; let x = 0; while (x < 0.96) { const l = 0.05 + r() * 0.07; w.push([x, Math.min(1, x + l), pick(), 0.9 + r() * 0.18]); x += l; } w[w.length - 1][1] = 1; return w; });
  for (let y = 0; y < S; y++) { const j = Math.floor(y / rh), fy = y - j * rh; let k = 0; for (let x = 0; x < S; x++) {
    const u = x / S, row = R[j]; while (u >= row[k][1] && k < row.length - 1) k++; const b = row[k], d = Math.min(fy, rh - fy, (u - b[0]) * S, (b[1] - u) * S), m = Math.min(1, Math.max(0, (d - 0.6) / 1.6));
    const n = fbm(nA, u * 32, y / S * 32, 3), g = nB(u * 128, y / S * 128), v = b[3] * (0.86 + n * 0.22 + (g - 0.5) * 0.08), i = (y * S + x) * 4;
    for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, (b[2][c] * 0.72 + [212, 178, 126][c] * 0.28) * v * m + [196, 172, 138][c] * 0.86 * (1 - m)); px[i + 3] = 255; h[y * S + x] = m * 0.7 + n * 0.12 + r() * 0.03;
  } }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.1), S) };
}
// voussoirs: u runs 6 m along the arch, v across the ring (0 at the opening, 1 at the outer edge with its small moulding)
export function voussoirTexture(W = 1024, H = 64) {
  const r = rng(77), pick = picker(r), n = 24, px = new Uint8Array(W * H * 4), nA = noise2(73, 64), B = Array.from({ length: n }, () => [pick(), 0.98 + r() * 0.16]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = x / W * n, k = Math.floor(f), d = Math.min(f - k, 1 - f + k) * W / n, m = Math.min(1, Math.max(0, (d - 0.7) / 1.4)), v = y / H, e = v > 0.8 ? (v > 0.9 ? 1.0 : 0.5) : 1, t = B[k], g = 0.9 + nA(x / 16, y / 16) * 0.16, i = (y * W + x) * 4;
    for (let c = 0; c < 3; c++) px[i + c] = Math.min(255, (t[0][c] * 0.35 + [238, 208, 158][c] * 0.65) * t[1] * g * e * (0.6 + 0.4 * m)); px[i + 3] = 255;
  }
  return dataTex(px, W, H, true);
}

// the carved arabesque: spiralling stems with leaves, two mirrored scrolls to a tile, seamless; one tile = 3 m
export const CARVED_M = 3;
export function carvedTextures(S = 512) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.lineCap = 'round'; const q = S / 4;
  const wrap = (f) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(ox, oy); f(); g.restore(); } };
  const scroll = (cx, cy, dir, a0) => wrap(() => {
    const at = (t) => { const rr = q * 0.98 * (1 - t * 0.84), a = a0 + dir * t * Math.PI * 3.3; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, a, rr]; };
    for (const [w, s] of [[13, '#777'], [8, '#ddd']]) { g.strokeStyle = s; g.lineWidth = w * S / 512; g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = at(i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    for (let i = 1; i < 11; i++) { const [x, y, a, rr] = at(i / 11.5), l = rr * 0.42 + 6, side = i % 2 ? 1 : -1; g.save(); g.translate(x, y); g.rotate(a + dir * 0.9 + (side > 0 ? 0 : Math.PI)); g.fillStyle = '#8a8a8a'; g.beginPath(); g.ellipse(l * 0.5, 0, l * 0.62, l * 0.27, 0, 0, 7); g.fill(); g.fillStyle = '#f4f4f4'; g.beginPath(); g.ellipse(l * 0.5, -l * 0.05, l * 0.48, l * 0.15, 0, 0, 7); g.fill(); g.restore(); }
    const [x, y] = at(1); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, S / 34, 0, 7); g.fill();
  });
  scroll(q, q, 1, 0); scroll(3 * q, q, -1, Math.PI); scroll(q, 3 * q, -1, 0); scroll(3 * q, 3 * q, 1, Math.PI);
  const d = g.getImageData(0, 0, S, S).data; let h = new Float32Array(S * S); for (let i = 0; i < S * S; i++) h[i] = d[i * 4] / 255;
  for (let k = 0; k < 2; k++) { const o = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += h[((y + j + S) % S) * S + (x + i + S) % S]; o[y * S + x] = s / 9; } h = o; }
  const px = new Uint8Array(S * S * 4), nA = noise2(74, 32); for (let i = 0; i < S * S; i++) { const v = 0.9 + 0.07 * Math.min(1, h[i] * 1.3) + (fbm(nA, (i % S) / S * 32, Math.floor(i / S) / S * 32, 2) - 0.5) * 0.06; px.set([v * 255, v * 252, v * 246, 255], i * 4); }
  return { map: dataTex(px, S, S, true), normalMap: dataTex(normalTex(h, S, 1.6), S) };
}

// a roundel of interlaced petals inside rings: [ring, inner ring, ground, ornament]
export function roundelTexture([ring, inner, ground, orn], S = 256) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2, disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(m, m, r * m, 0, 7); g.fill(); };
  g.fillStyle = ring; g.fillRect(0, 0, S, S); disc(0.88, inner); disc(0.8, ground); g.strokeStyle = orn; g.lineWidth = S / 40;
  for (let k = 0; k < 8; k++) { g.save(); g.translate(m, m); g.rotate(k * Math.PI / 4); g.beginPath(); g.ellipse(0, -m * 0.36, m * 0.19, m * 0.34, 0, 0, 7); g.stroke(); g.restore(); }
  disc(0.12, orn); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

// the pierced strip along the roof's edge: a fret of dark slots; 1.6 m a tile
export function fretTexture(W = 256, H = 64) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8f8b84'; g.lineWidth = 5;
  for (const x of [0, W / 2]) { g.beginPath(); g.moveTo(x + 8, 52); g.lineTo(x + 8, 12); g.lineTo(x + 84, 12); g.lineTo(x + 84, 40); g.lineTo(x + 40, 40); g.lineTo(x + 40, 26); g.lineTo(x + 58, 26); g.stroke(); g.beginPath(); g.moveTo(x + 24, 52); g.lineTo(x + 112, 52); g.lineTo(x + 112, 12); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
