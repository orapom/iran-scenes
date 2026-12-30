// The gorge limestone's close detail (b101, f151, f162), drawn in code: broken facets with cracks between them at two sizes, solution holes,
// grit. One tileable picture for the shader of cliff-material.js, laid on from three sides at two scales:
// R height (0..1), G dark: cracks and holes; B, A the height's slope across and up (0.5 level; 1: 40 heights a tile).
import { DataTexture, RGBAFormat, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter, MeshStandardMaterial } from 'three';
import { noise2, fbm, rng } from '../../../tex.js';

export const meta = {
  id: 'bishapur/gorge-rock-detail', name: { fa: 'شکست و ترک سنگ آهک تنگ چوگان', en: 'Facets and cracks of the gorge limestone' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 5, d: 1, h: 5 },
  sources: ['b101', 'f151', 'f162'], budget: { tris: 2 },
};
// cells of a tileable Voronoi, each with its own height and tilt: height and crack of the point (u, v in 0..1)
function cells(N, seed) {
  const r = rng(seed), C = Array.from({ length: N * N }, () => [r(), r(), r(), (r() - 0.5) * 1.6, (r() - 0.5) * 1.6]);
  return (u, v) => {
    const x = u * N, y = v * N, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, h = 0;
    for (let m = j - 1; m < j + 2; m++) for (let l = i - 1; l < i + 2; l++) { const c = C[((m % N + N) % N) * N + (l % N + N) % N], dx = x - l - c[0], dy = (y - m - c[1]) * 1.25, d = Math.sqrt(dx * dx + dy * dy); if (d < a) { b = a; a = d; h = c[2] + c[3] * dx + c[4] * dy; } else if (d < b) b = d; }
    return [h, b - a];
  };
}
// the picture's numbers, in steps: here, or beside the page (jobs.js)
export function* work(S = 1024) {
  const px = new Uint8ClampedArray(S * S * 4), H = new Float32Array(S * S), K = new Float32Array(S * S), O = new Float32Array(S * S), n1 = noise2(9501, 8), n2 = noise2(9502, 16), n3 = noise2(9503, 128), A = cells(5, 9504), B = cells(17, 9505), r = rng(9506); let t = performance.now();
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, wx = (fbm(n1, u * 8, v * 8, 4) - 0.5) * 0.16, wy = (fbm(n2, u * 16 + 0.5, v * 16, 3) - 0.5) * 0.12, p = A(u + wx, v + wy), q = B(u + wx * 0.7 + 0.31, v + wy * 0.7), m = fbm(n2, u * 16, v * 16, 4), rough = m > 0.5 ? 1 : 0.45, i = y * S + x;
      const c1 = Math.max(0, 1 - p[1] / 0.035), c2 = Math.max(0, 1 - q[1] / 0.07) * (m > 0.5 ? 0.75 : 0.15);
      H[i] = 0.16 + p[0] * 0.36 + q[0] * 0.17 * rough + (m - 0.5) * 0.35 + (n3(u * 128, v * 128) - 0.5) * 0.05; K[i] = Math.max(c1 * (0.45 + 0.55 * Math.min(1, m * 1.5)), c2);
    }
    if (performance.now() - t > 7) { yield; t = performance.now(); }
  }
  for (let k = 0; k < 520; k++) {   // holes: in swarms, wider than high, their upper edge sharp
    const cx = r(), cy = r(); if (fbm(n1, cx * 8, cy * 8, 2) < 0.46) continue; const R = 2 + Math.pow(r(), 3) * 17, X = cx * S, Y = cy * S;
    for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R * 1.5); i <= R * 1.5; i++) { const d = Math.hypot(i / 1.45, j) / R; if (d > 1) continue; const q = ((Math.floor(Y + j) + S) % S) * S + (Math.floor(X + i) + S) % S; O[q] = Math.max(O[q], Math.min(1, (1 - d) * 2.4)); }
  }
  yield; const Z = H.map((h, i) => h - O[i] * 0.25 - K[i] * 0.12), at = (x, y) => Z[((y + S) % S) * S + (x + S) % S];
  yield; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { if (!x && !(y % 64)) yield; const i = y * S + x, g = (v) => Math.max(0, Math.min(255, 127.5 + v * S / 2 * 127.5 / 40)); px[i * 4] = Z[i] * 255; px[i * 4 + 1] = Math.max(K[i], O[i] * 0.55) * 255; px[i * 4 + 2] = g(at(x + 1, y) - at(x - 1, y)); px[i * 4 + 3] = g(at(x, y + 1) - at(x, y - 1)); }
  return { S, px: new Uint8Array(px.buffer) };
}
// in steps, so that index.js can rest between them; done: the numbers, when they have been worked out already
export function* steps(size, done = null) {
  const { S, px } = done || (yield* work(size)), T = new DataTexture(px, S, S, RGBAFormat); T.wrapS = T.wrapT = RepeatWrapping; T.minFilter = LinearMipmapLinearFilter; T.magFilter = LinearFilter; T.generateMipmaps = true; T.anisotropy = 8; T.needsUpdate = true; return T;
}
let one = null;
export function rockTex(S) { if (one) return one; const g = steps(S); for (;;) { const q = g.next(); if (q.done) return (one = q.value); } }   // all at once (the part viewer)
export function build() { return new MeshStandardMaterial({ color: 0xffffff, map: rockTex(512), roughness: 0.95 }); }
