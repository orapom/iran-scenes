// The skins of stone and mud plaster at the size of a hand and smaller (scabs of crust, pits, tool marks, straw), for every material of the place: square tiles made once at the start, read by place on the face.
// Why: measured beside the photographs (places/persepolis-site/NOTES.md, "Contrast by size"), a real face has its strongest contrast at 1 to 4 cm and less and less above it, while clouds of noise have it the other way
// round, at 15 to 60 cm: that is what read as "blotchy" and "smooth" at once. So: crisp small relief from here, one tone a block, and no clouds.
// The shared tiles (src/lib/walls/relief.js) were tried first: their long bent hair cracks, right on a small rubble stone, look like drawn worms on a smooth block two metres long.
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType } from 'three';
import { rng } from '../../tex.js';

const N = 512, cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// px, py: how many cells across and up the tile (it wraps)
function field(seed, px, py, oct, gain = 0.55) {
  const o = new Float32Array(N * N); let a = 1, s = 0;
  for (let i = 0; i < oct; i++) { const X = px << i, Y = py << i; if (Math.max(X, Y) > 200) break; const r = rng(seed + i * 7), g = new Float32Array(X * Y); for (let k = 0; k < g.length; k++) g[k] = r();
    for (let y = 0; y < N; y++) { const v = y / N * Y, j = Math.floor(v), q = v - j, w = q * q * (3 - 2 * q), A = j * X, B = (j + 1) % Y * X; for (let x = 0; x < N; x++) { const u = x / N * X, c = Math.floor(u), p = u - c, t = p * p * (3 - 2 * p), d = (c + 1) % X, e = g[A + c] + (g[A + d] - g[A + c]) * t, f = g[B + c] + (g[B + d] - g[B + c]) * t; o[y * N + x] += a * (e + (f - e) * w); } }
    s += a; a *= gain; } for (let i = 0; i < o.length; i++) o[i] /= s; return o; }
// what lies lower or higher than its surroundings within R pixels (twice a box mean, wrapping): so the pits and the feet of the scabs are dark and no patch as a whole is
function local(h, R) { let a = h; for (let pass = 0; pass < 2; pass++) for (const [st, ln] of [[1, N], [N, 1]]) { const o = new Float32Array(N * N); for (let l = 0; l < N; l++) { const at = (k) => l * ln + ((k % N + N) % N) * st; let s = 0; for (let k = -R; k <= R; k++) s += a[at(k)]; for (let k = 0; k < N; k++) { o[at(k)] = s / (2 * R + 1); s += a[at(k + R + 1)] - a[at(k - R)]; } } a = o; } return h.map((v, i) => v - a[i]); }
function dots(h, n, r0, r1, d, seed) { const r = rng(seed); for (let k = 0; k < n; k++) { const x = r() * N, y = r() * N, R = r0 + (r1 - r0) * r() ** 3, e = d * (0.4 + 0.6 * r()), q = 0.6 + 0.8 * r(), c = Math.ceil(R * 1.5); for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) { const t = (i * i * q + j * j / q) / (R * R); if (t < 1) h[((Math.floor(y) + j + N) % N) * N + (Math.floor(x) + i + N) % N] += e * Math.sqrt(1 - t); } } }
function lines(h, n, l0, l1, d, seed, ang, spread, wide = 1) { const r = rng(seed); for (let k = 0; k < n; k++) { let x = r() * N, y = r() * N; const a = ang + (r() - 0.5) * spread, L = l0 + (l1 - l0) * r() ** 2, e = d * (0.4 + 0.6 * r()); for (let t = 0; t < L; t++) { const v = e * Math.min(1, t / 3, (L - t) / 3); for (let w = 0; w < wide + 1; w++) h[((y + w | 0) % N + N) % N * N + ((x + w * 0.6 | 0) % N + N) % N] += v * (w < wide ? 1 : 0.5); x += Math.cos(a); y += Math.sin(a); } } }
// slope of h (rg), how it lies to its surroundings (b), a second picture (a)
function layer(out, k, h, second, slope, unit) {
  const c = local(h, 9), o = k * N * N * 4;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = o + i * 4;
    out[q] = cl((h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N]) * slope + 0.5) * 255; out[q + 1] = cl((h[(y + 1) % N * N + x] - h[(y + N - 1) % N * N + x]) * slope + 0.5) * 255; out[q + 2] = cl(c[i] * unit + 0.5) * 255; out[q + 3] = cl(second[i]) * 255; }
}
let T = null;
export function skins() {
  if (T) return T; const out = new Uint8Array(N * N * 4 * 4);
  // 0 limestone weathered: its crust comes off in thin scabs with sharp low edges, one over the other, lying a little level; pits, rough grain where it is off
  { const g = field(3, 64, 64, 2, 0.7), g2 = field(5, 24, 32, 3, 0.7), h = new Float32Array(N * N), second = new Float32Array(N * N);
    const S = [[11, 5, 7, 0.52, 0.5], [23, 7, 9, 0.56, 0.42], [37, 11, 15, 0.57, 0.3], [41, 16, 22, 0.58, 0.22]].map(([s, x, y, t, d]) => [field(s, x, y, 5, 0.62), t, d]);
    for (let i = 0; i < h.length; i++) { let v = 0, off = 0; for (const [f, t, d] of S) { const w = sm(t - 0.012, t + 0.012, f[i] + (g[i] - 0.5) * 0.05); v -= d * w; off = Math.max(off, w * d * 2); } h[i] = v + (g[i] - 0.5) * (0.25 + 0.5 * off) + (g2[i] - 0.5) * (0.2 + 0.7 * off); second[i] = S[0][0][i] * 0.6 + S[1][0][i] * 0.4 + (g[i] - 0.5) * 0.05; }
    dots(h, 700, 1, 3, -0.45, 9); dots(h, 90, 2.5, 8, -0.9, 8); lines(h, 26, 20, 110, -0.5, 7, 0.05, 0.5); layer(out, 0, h, second, 0.9, 0.7); }
  // 1 limestone dressed flat: fine strokes of the toothed chisel in patches, each its own way; grain; a few pits
  { const g = field(53, 64, 64, 2, 0.8), h = new Float32Array(N * N), second = field(55, 4, 4, 5); for (let i = 0; i < h.length; i++) h[i] = (g[i] - 0.5) * 0.7;
    lines(h, 1500, 8, 26, -0.2, 57, 1.45, 0.5); lines(h, 700, 8, 22, 0.13, 58, 1.0, 0.6); dots(h, 260, 1, 2.4, -0.5, 59); dots(h, 14, 3, 7, -0.6, 60); layer(out, 1, h, second, 0.8, 0.7); }
  // 2 mud plaster with chopped straw: grit, straws and the marks they left, the hand's strokes
  { const g = field(63, 64, 64, 2, 0.8), b = field(65, 10, 26, 3, 0.6), h = new Float32Array(N * N), second = field(67, 5, 5, 5); for (let i = 0; i < h.length; i++) h[i] = (g[i] - 0.5) * 0.7 + (b[i] - 0.5) * 0.5;
    lines(h, 800, 5, 20, 0.35, 68, 0, 6.28); lines(h, 700, 5, 24, -0.4, 69, 0, 6.28); dots(h, 700, 1, 2.6, 0.35, 70); dots(h, 140, 1.5, 5, -0.6, 71); layer(out, 2, h, second, 0.8, 0.7); }
  // 3 limestone left rough from the pick, as on the sides once hidden in the mud brick: gouge beside gouge, 2 to 5 cm long, leaning a little from upright, ridges between them
  { const g = field(83, 64, 64, 2, 0.8), g2 = field(84, 20, 14, 3, 0.7), h = new Float32Array(N * N), second = field(87, 4, 4, 5), r = rng(85); for (let i = 0; i < h.length; i++) h[i] = (g[i] - 0.5) * 0.5 + (g2[i] - 0.5) * 0.9;
    for (let k = 0; k < 1300; k++) { const x = r() * N, y = r() * N, a = 1.35 + (r() - 0.5) * 1.5, big = r() ** 4, L = 5 + 8 * r() + 14 * big, w = 2.4 + 3 * r() + 7 * big, e = -(0.3 + 0.7 * r() + 0.9 * big), ca = Math.cos(a), sa = Math.sin(a), c = Math.ceil(L); for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) { const u = (i * ca + j * sa) / L, v = (j * ca - i * sa) / w, t = u * u + v * v; if (t < 1) { const q = ((Math.floor(y) + j + N) % N) * N + (Math.floor(x) + i + N) % N; h[q] = Math.min(h[q], e * (1 - t) * (0.75 + 0.25 * u) + 0.15); } } }
    layer(out, 3, h, second, 0.75, 0.62); }
  T = new DataArrayTexture(out, N, N, 4); T.format = RGBAFormat; T.type = UnsignedByteType; T.wrapS = T.wrapT = RepeatWrapping; T.minFilter = LinearMipmapLinearFilter; T.magFilter = LinearFilter; T.generateMipmaps = true; T.anisotropy = 8; T.needsUpdate = true; return T;
}
let U = null;
export const skinU = () => (U ??= { skT: { get value() { return skins(); }, set value(v) {} } });
// sk(layer, p, w, fw): p in metres on the face, w: the tile's width in metres, fw: metres a pixel. Gives slope (rg, about -1..1), height (b, about -0.5..0.5, 0 in the mean, dark pits low), a: a broad picture (0..1) with ragged edges when cut
export const SKIN_GLSL = `
#ifndef PSS_SKIN
#define PSS_SKIN
  uniform highp sampler2DArray skT;
  vec4 sk(float layer, vec2 p, float w, float fw) { vec4 t = textureLod(skT, vec3(p / w, layer), log2(max(fw * 512.0 / w, 1e-3))); return vec4(t.rg * 2.0 - 1.0, t.b - 0.5, t.a); }
#endif
`;
export const meta = {
  id: 'persepolis-site/stone-skin', name: { fa: 'پوست سنگ و کاهگل', en: 'The skin of stone and mud plaster' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#contrast-by-size'],
};
