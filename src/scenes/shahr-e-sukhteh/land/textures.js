// Four tiling surfaces made in canvases, RGB = tone (0.5 = as it is), A = height: mud-and-straw plaster (photos c2016-05,
// -12), the gravelly crust of the mound (c2016-08, -09) trodden soil, and salty mud dried into plates (c2016-05, -12).
import { CanvasTexture, DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three';
import { rng, noise2, fbm } from '../../../tex.js';
const canvas = (S) => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); };
function pack(A, B, S) {   // two canvases: tones and heights
  const a = A.getImageData(0, 0, S, S).data, b = B.getImageData(0, 0, S, S).data; for (let i = 3; i < a.length; i += 4) a[i] = b[i - 3];
  const t = new DataTexture(new Uint8Array(a.buffer), S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const wrap = (S, x, y, m, f) => { for (const a of [0, -S, S]) for (const b of [0, -S, S]) if (x + a > -m && x + a < S + m && y + b > -m && y + b < S + m) f(x + a, y + b); };
const base = (g, S, n, f, lo, hi) => { const im = g.createImageData(S, S), d = im.data; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = lo + (hi - lo) * fbm(n, x / S * f, y / S * f, 5), i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0); };
// 1.1 m square: chopped straw pressed into rough mud, pits and small stones (photo c2016-12)
export function plaster(S = 512) {
  const r = rng(31), z = S / 512, A = canvas(S), B = canvas(S); base(A, S, noise2(5, 128), 128, 98, 160); base(B, S, noise2(8, 128), 128, 50, 190);
  const dot = (n, lo, hi, ca, cb) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = (lo + r() * (hi - lo)) * z; for (const [g, c] of [[A, ca], [B, cb]]) { g.fillStyle = c; wrap(S, x, y, 6, (u, v) => { g.beginPath(); g.ellipse(u, v, q, q * (0.6 + 0.4 * Math.sin(i)), i, 0, 6.3); g.fill(); }); } } };
  dot(9000, 0.5, 1.3, 'rgba(74,52,28,0.36)', 'rgba(0,0,0,0.4)'); dot(7000, 0.5, 1.4, 'rgba(240,222,180,0.36)', 'rgba(255,255,255,0.35)');
  for (let i = 0; i < 6400; i++) {
    const x = r() * S, y = r() * S, l = (2 + r() * r() * 13) * z, a = r() * 6.28, w = (0.5 + r() * 0.7) * z, up = r() < 0.7;
    for (const [g, c] of [[A, up ? `rgba(${214 + r() * 30},${194 + r() * 30},${146 + r() * 30},${0.18 + r() * 0.34})` : `rgba(74,54,30,${0.14 + r() * 0.26})`], [B, up ? `rgba(255,255,255,${0.25 + r() * 0.4})` : `rgba(0,0,0,${0.25 + r() * 0.35})`]]) { g.strokeStyle = c; g.lineWidth = w; wrap(S, x, y, 24, (u, v) => { g.beginPath(); g.moveTo(u, v); g.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); g.stroke(); }); }
  }
  dot(46, 1.4, 2.8, 'rgba(84,66,48,0.8)', 'rgba(255,255,255,0.8)');
  return pack(A, B, S);
}
// 2.17 m square: mud laid on with the hand in sweeps of a forearm's length, the fingers' grooves side by side, each sweep over the last (the old city's walls)
export function strokes(S = 512) {
  const r = rng(907), A = canvas(S), B = canvas(S), z = S / 512; for (const g of [A, B]) { g.fillStyle = '#808080'; g.fillRect(0, 0, S, S); g.lineCap = 'round'; }
  for (let i = 0; i < 760; i++) {
    const x = r() * S, y = r() * S, R = (70 + r() * 150) * z, a0 = (r() < 0.7 ? -1.57 : 1.57) + (r() - 0.5) * 1.1, da = (0.22 + r() * 0.3) * (110 * z / R + 0.35), w = 3.6 * z, k = r(), up = k > 0.5, cx = x - Math.cos(a0) * R, cy = y - Math.sin(a0) * R;
    wrap(S, cx, cy, R + 60 * z, (u, v) => { A.lineWidth = 19 * z; A.strokeStyle = up ? `rgba(168,160,150,${0.1 + r() * 0.12})` : `rgba(84,78,70,${0.08 + r() * 0.1})`; A.beginPath(); A.arc(u, v, R, a0 - da, a0 + da); A.stroke(); B.lineWidth = 20 * z; B.strokeStyle = `rgba(${up ? 170 : 105},0,0,0.35)`.replace(/(\d+),0,0/, '$1,$1,$1'); B.beginPath(); B.arc(u, v, R, a0 - da, a0 + da); B.stroke();
      for (let f = -2; f < 3; f++) { if (r() < 0.42) continue; const q = R + (f + r() * 0.8 - 0.4) * w * 1.15, e = da * (0.35 + 0.6 * r()); A.lineWidth = 1.25 * z; A.strokeStyle = 'rgba(62,52,42,0.26)'; A.beginPath(); A.arc(u, v, q, a0 - e, a0 + e); A.stroke(); A.strokeStyle = 'rgba(214,204,188,0.2)'; A.beginPath(); A.arc(u, v, q + 1.5 * z, a0 - e, a0 + e); A.stroke(); B.lineWidth = 1.7 * z; B.strokeStyle = 'rgba(40,40,40,0.5)'; B.beginPath(); B.arc(u, v, q, a0 - e, a0 + e); B.stroke(); B.strokeStyle = 'rgba(220,220,220,0.4)'; B.beginPath(); B.arc(u, v, q + 1.9 * z, a0 - e, a0 + e); B.stroke(); } });
  }
  return pack(A, B, S);
}
// 1.4 m square: trodden silt of the floors: crumbs, clods, dark specks, bits of straw (photos c2016-11, -12)
export function soil(S = 512) {
  const r = rng(57), z = S / 512, A = canvas(S), B = canvas(S), n = noise2(23, 64), m = noise2(29, 32), a = A.createImageData(S, S), b = B.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const o = (y * S + x) * 4, u = x / S, v = y / S, f = fbm(n, u * 64, v * 64, 4), g = 1 - Math.abs(2 * fbm(m, u * 32, v * 32, 4) - 1), t = 84 + f * 60 + (g - 0.6) * 60, h = f * 130 + g * 90; a.data[o] = a.data[o + 1] = a.data[o + 2] = t; b.data[o] = b.data[o + 1] = b.data[o + 2] = h; a.data[o + 3] = b.data[o + 3] = 255; }
  A.putImageData(a, 0, 0); B.putImageData(b, 0, 0); const C = ['#5a4a3a', '#6e5a44', '#b9a182', '#d9c7a4', '#8a5c42', '#3c3630'];
  for (let i = 0; i < 1500; i++) { const x = r() * S, y = r() * S, q = (0.5 + Math.pow(r(), 9) * 3.6) * z, e = 0.5 + r() * 0.45, k = r() * 3.1, c = r() < 0.6 ? '#a89070' : C[(r() * C.length) | 0]; wrap(S, x, y, 9, (u, v) => { A.fillStyle = 'rgba(50,34,18,0.22)'; A.beginPath(); A.ellipse(u + q * 0.3, v + q * 0.35, q * 1.1, q * e * 1.1, k, 0, 6.3); A.fill(); A.fillStyle = c; A.beginPath(); A.ellipse(u, v, q, q * e, k, 0, 6.3); A.fill(); B.fillStyle = 'rgba(255,255,255,0.4)'; B.beginPath(); B.ellipse(u, v, q, q * e, k, 0, 6.3); B.fill(); }); }
  for (let i = 0; i < 420; i++) { const x = r() * S, y = r() * S, l = (4 + r() * 14) * z, k = r() * 6.28; A.strokeStyle = `rgba(226,206,158,${0.3 + r() * 0.4})`; A.lineWidth = 0.9 * z; wrap(S, x, y, 24, (u, v) => { A.beginPath(); A.moveTo(u, v); A.lineTo(u + Math.cos(k) * l, v + Math.sin(k) * l); A.stroke(); }); }
  return pack(A, B, S);
}
// 1.6 m square: silt crust, grit of many colours, small stones
export function gravel(S = 512) {
  const r = rng(77), A = canvas(S), B = canvas(S); base(A, S, noise2(15, 8), 8, 98, 152); base(B, S, noise2(18, 32), 32, 0, 225);
  const C = ['#c9b08c', '#8a6a52', '#a98a6a', '#6c645c', '#4e4a46', '#ddd5c6', '#9b8a74', '#7d6c5a', '#b89c78', '#97705a'];   // (grit in the crust's own tones: the coloured pieces are real ones, sherds.js)
  for (let i = 0; i < 4600; i++) {
    const x = r() * S, y = r() * S, q = (0.5 + Math.pow(r(), 10) * 4.5) * S / 512, a = r() * 6.28, e = 0.6 + r() * 0.4, c = C[(r() * C.length) | 0], al = q > 1.4 ? 0.75 : 0.5;
    wrap(S, x, y, 10, (u, v) => { A.globalAlpha = 0.3; A.fillStyle = '#1c140c'; A.beginPath(); A.ellipse(u + q * 0.25, v + q * 0.3, q * 1.12, q * e * 1.12, a, 0, 6.3); A.fill(); A.globalAlpha = al; A.fillStyle = c; A.beginPath(); A.ellipse(u, v, q, q * e, a, 0, 6.3); A.fill();
      B.globalAlpha = 1; const m = B.createRadialGradient(u, v, 0, u, v, q); m.addColorStop(0, '#fff'); m.addColorStop(0.7, '#d0d0d0'); m.addColorStop(1, 'rgba(120,120,120,0)'); B.fillStyle = m; B.beginPath(); B.ellipse(u, v, q, q * e, a, 0, 6.3); B.fill(); });
  }
  return pack(A, B, S);
}
// 1.8 m square: plates 4-9 cm wide with curled rims, and thin dark cracks between them, many of them not closed
export function cracks(S = 512) {
  const r = rng(13), K = 30, p = [], A = canvas(S), B = canvas(S), n = noise2(3, 32), w = noise2(9, 64), gap = noise2(41, 16); for (let i = 0; i < K * K; i++) p.push([r() * 0.92 + 0.04, r() * 0.92 + 0.04, r()]);
  const a = A.createImageData(S, S), b = B.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * K + (w(x / S * 64, y / S * 64) - 0.5) * 0.35, v = y / S * K + (w(y / S * 64 + 9, x / S * 64) - 0.5) * 0.35, i = Math.floor(u), j = Math.floor(v); let d1 = 9, d2 = 9, id = 0;
    for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const q = p[((j + k + K) % K) * K + (i + l + K) % K], dx = i + l + q[0] - u, dy = j + k + q[1] - v, d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; id = q[2]; } else if (d < d2) d2 = d; }
    const e = Math.sqrt(d2) - Math.sqrt(d1), open = Math.min(1, Math.max(0, (gap(x / S * 16, y / S * 16) - 0.4) * 3.5)), c = 1 - open * (1 - Math.min(1, Math.max(0, (e - 0.016 * open) / 0.07))), g = fbm(n, x / S * 32, y / S * 32, 3), o = (y * S + x) * 4;
    const t = 58 + c * (66 + id * 14 + (g - 0.5) * 44); a.data[o] = t; a.data[o + 1] = t; a.data[o + 2] = t; a.data[o + 3] = 255; b.data[o] = b.data[o + 1] = b.data[o + 2] = c * (150 + 70 * Math.max(0, 0.35 - e) / 0.35 + g * 30); b.data[o + 3] = 255;
  }
  A.putImageData(a, 0, 0); B.putImageData(b, 0, 0); return pack(A, B, S);
}
export function clouds(S = 256) {   // slow variation, four different noises
  const N = [1, 2, 3, 4].map((k) => noise2(k * 71, 8)), d = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) for (let k = 0; k < 4; k++) d[i * 4 + k] = 255 * Math.min(1, Math.max(0, (fbm(N[k], (i % S) / S * 8, Math.floor(i / S) / S * 8, 5) - 0.5) * 1.9 + 0.5));
  const t = new DataTexture(d, S, S, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}
