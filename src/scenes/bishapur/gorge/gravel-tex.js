// The Shapur river's gravel (f156, f138, f312) and the gravelled path (b101, f158), drawn in code: rounded limestone pebbles of 2 to 35 cm,
// each with its own tone and its own shadow, sand between them. One tile of 6 m for the land's shader (landscape.js), asked for only when the
// gorge is built. R tone, G warm or cool; B, A how the stones slope, across and along.
import { DataTexture, RGBAFormat, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial } from 'three';
import { noise2, fbm, rng } from '../../../tex.js';

export const meta = {
  id: 'bishapur/gorge-gravel', name: { fa: 'شن و قلوه‌سنگ رود شاپور', en: 'Gravel of the Shapur river' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 6, d: 6, h: 0.1 },
  sources: ['f156', 'f138', 'f312', 'b101'], budget: { tris: 2 },
};
export const TILE = 6;
let one = null;
export const made = () => !!one;
export function* work(S = 1024) {      // the picture's numbers, in steps: here, or beside the page (jobs.js)
  const r = rng(8801), n1 = noise2(8802, 8), n2 = noise2(8803, 64), px = new Uint8Array(S * S * 4), H = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S).fill(0.5); let t = performance.now(); const rest = () => performance.now() - t > 7;
  for (let y = 0; y < S; y++) { for (let x = 0; x < S; x++) { const i = y * S + x, m = fbm(n2, x / S * 64, y / S * 64, 3); H[i] = 0.05 + 0.1 * m; G[i] = 0.4 + 0.3 * m; } if (rest()) { yield; t = performance.now(); } }
  const N = 15000; for (let k = 0; k < N; k++) {   // small ones first, the large ones lie on top; in drifts by size
    const q = k / N, R0 = (0.011 + 0.02 * r() + 0.11 * Math.pow(q, 40) * (0.4 + r()) + 0.03 * Math.pow(q, 7) * r()) / TILE * S, X = r() * S, Y = r() * S; if (R0 > 6 && fbm(n1, X / S * 8, Y / S * 8, 2) + r() * 0.3 < 0.56) continue;
    const a = r() * 3.14, ca = Math.cos(a), sa = Math.sin(a), e = 1.1 + r() * 0.7, box = 2 + r() * 1.6, tone = 0.42 + r() * 0.5 + (r() < 0.12 ? -0.24 : 0), hue = r(), up = 0.2 + R0 * 0.028, L = Math.ceil(R0 * e * 1.35);
    for (let j = -L; j <= L; j++) for (let i = -L; i <= L; i++) { const u = (i * ca + j * sa) / (R0 * e), v = (-i * sa + j * ca) / R0, d = Math.pow(Math.pow(Math.abs(u), box) + Math.pow(Math.abs(v), box), 1 / box); if (d > 1.3) continue; const o = ((Math.floor(Y) + j + S) % S) * S + (Math.floor(X) + i + S) % S; if (d > 1) { G[o] *= 0.62 + 0.38 * (d - 1) / 0.3; continue; } const dome = Math.sqrt(1 - d * d * 0.92); H[o] = Math.min(1, up * (0.35 + 0.65 * dome)); G[o] = tone * (0.72 + 0.28 * dome); B[o] = hue; }
    if (rest()) { yield; t = performance.now(); }
  }
  const at = (x, y) => H[((y + S) % S) * S + (x + S) % S], g = (v) => Math.max(0, Math.min(255, 127.5 + v * 127.5)); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (!x && !(y % 64)) yield; const i = y * S + x; px[i * 4] = Math.min(1, G[i]) * 255; px[i * 4 + 1] = B[i] * 255; px[i * 4 + 2] = g((at(x + 1, y) - at(x - 1, y)) * 2.2); px[i * 4 + 3] = g((at(x, y + 1) - at(x, y - 1)) * 2.2); }
  return { S, px };
}
export function* steps(size, done = null) {
  if (one) return one; const { S, px } = done || (yield* work(size)), T = new DataTexture(px, S, S, RGBAFormat); T.wrapS = T.wrapT = RepeatWrapping; T.magFilter = LinearFilter; T.minFilter = LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 8; T.needsUpdate = true; return (one = T);
}
export function build() { const g = steps(); for (;;) { const q = g.next(); if (q.done) return new MeshStandardMaterial({ map: q.value, roughness: 0.95 }); } }
