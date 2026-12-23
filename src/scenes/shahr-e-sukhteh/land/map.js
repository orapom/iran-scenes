// The ground of the whole site as one picture seen from above, painted at start-up from the traced lines (../plan/gullies.js) and the tones read on the
// satellite image (../relief-today.js, 10 m cells): what the mesh is too coarse to hold from afar. R = silt of the stream beds and gullies, G = their
// broken sides, B = tone (0 dark crust .. 1 white with salt), A = how thick the sherds lie. material-today.js reads it, sherds.js asks litter().
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RedFormat } from 'three';
import { TONES } from '../relief-today.js';
import { AREAS } from '../plan/index.js';
import { height as land } from './height.js';
import { lines } from './gullies.js';
import { noise2 } from '../../../tex.js';
const nA = noise2(733, 128), ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const MAP = { x: -60, z: 20, half: 1100 };   // its middle and half its side, metres
let T = null; const { x0, z0, d, n } = TONES;
function tones() { const b = atob(TONES.b64); T = new Uint8Array(n * n); for (let i = 0; i < b.length; i++) { const v = b.charCodeAt(i); T[i * 4] = v & 3; T[i * 4 + 1] = v >> 2 & 3; T[i * 4 + 2] = v >> 4 & 3; T[i * 4 + 3] = v >> 6; } return T; }
export function toneAt(x, z) { T || tones(); const u = Math.min(n - 1.01, Math.max(0, (x - x0) / d)), v = Math.min(n - 1.01, Math.max(0, (z - z0) / d)), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * n + i; return ((T[q] * (1 - a) + T[q + 1] * a) * (1 - b) + (T[q + n] * (1 - a) + T[q + n + 1] * a) * b) / 3; }
const BOX = AREAS.flatMap((a) => a.plans.map((p) => p.box));
// how thick the sherds lie, 0..1: thickest on the slopes and the earth round the digs, thin on the level crust, none on the silt of the plain (photos c2019-13, -18, c2016-26; c2016-20)
export function litter(x, z) {
  let e = 1e9; for (const b of BOX) { const dx = Math.max(b[0] - x, 0, x - b[2]), dz = Math.max(b[1] - z, 0, z - b[3]); e = Math.min(e, dx * dx + dz * dz); } e = Math.sqrt(e);
  const y = land(x, z, 9), s = Math.hypot(land(x + 4, z, 9) - land(x - 4, z, 9), land(x, z + 4, 9) - land(x, z - 4, 9)) / 8, p = nA(x * 0.045, z * 0.045) * 0.6 + nA(x * 0.17 + 9, z * 0.17) * 0.4;
  return ss(0.8, 3, y) * Math.min(1, 0.04 + ss(0.55, 0.75, p) * 0.28 + ss(46, 4, e) * (0.25 + 0.6 * ss(0.36, 0.6, p)) + ss(0.05, 0.16, s) * ss(0.3, 0.55, p) * 0.6);
}
export function* landMap(S = 2048) {
  T || tones(); const L = lines(); yield; const k = S / (2 * MAP.half), px = (v) => (v - MAP.x + MAP.half) * k, pz = (v) => (v - MAP.z + MAP.half) * k, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
  const draw = (l, w, col, e = 0) => { g.strokeStyle = col; g.lineWidth = Math.max(0.7, w * k); g.beginPath(); l.p.forEach((p, i) => (i ? g.lineTo(px(p[0] + e), pz(p[1] + e)) : g.moveTo(px(p[0] + e), pz(p[1] + e)))); g.stroke(); };
  for (const l of L) if (!l.small) { draw(l, l.w * 2 + 1.8, 'rgb(0,110,0)', 0.9); draw(l, l.w * 2 + 6, 'rgb(0,34,0)', 1.5); } yield;
  for (const l of L) if (l.small) draw(l, l.w * 2 + 0.7, 'rgb(20,80,0)', 0.3); else { draw(l, l.w * 1.5 + (l.bed ? 0 : 0.6), l.bed ? 'rgb(105,0,0)' : 'rgb(95,0,0)'); if (l.bed) draw(l, l.w * 2.6, 'rgb(40,0,0)'); } yield;
  const D = g.getImageData(0, 0, S, S).data, q = 8, W = S / q + 1, A = new Float32Array(W * W), B = new Float32Array(W * W);
  for (let j = 0; j < W; j++) { for (let i = 0; i < W; i++) { const x = i * q / k + MAP.x - MAP.half, z = j * q / k + MAP.z - MAP.half; A[j * W + i] = litter(x, z); B[j * W + i] = toneAt(x, z); } if ((j & 63) === 63) yield; }
  for (let j = 0; j < S; j++) { const b = (j % q) / q, J = (j / q | 0) * W; for (let i = 0; i < S; i++) { const a = (i % q) / q, o = J + (i / q | 0), w0 = (1 - a) * (1 - b), w1 = a * (1 - b), w2 = (1 - a) * b, w3 = a * b, p = (j * S + i) * 4; D[p + 2] = 255 * (B[o] * w0 + B[o + 1] * w1 + B[o + W] * w2 + B[o + W + 1] * w3); D[p + 3] = 255 * (A[o] * w0 + A[o + 1] * w1 + A[o + W] * w2 + A[o + W + 1] * w3); } if ((j & 255) === 255) yield; }
  const t = new DataTexture(new Uint8Array(D.buffer), S, S, RGBAFormat); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export function* farTones() {   // the tones alone, 4.4 km square, for the plain round the map
  T || tones(); const D = new Uint8Array(n * n); for (let i = 0; i < D.length; i++) D[i] = T[i] * 85; const t = new DataTexture(D, n, n, RedFormat); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
