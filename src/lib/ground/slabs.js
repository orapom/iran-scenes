// The laying plan of a paving: which slab lies where, one after the other as a mason lays them, in courses of changing breadth, with pieces cut small, laid two in one course or reaching
// over into the next. Kept as a small table (one entry a cell of 10 cm, 51.2 m until it comes round again), from which the shader knows the slab under every point exactly: joints stay sharp
// at any nearness and no slab looks like its neighbour. Pure numbers: the same seed gives the same paving.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RepeatWrapping, RGBAFormat, RGIntegerFormat, UnsignedByteType, UnsignedIntType } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

export const CELLS = 512, CELL = 0.1;
const pick = (r, L) => { let s = 0; for (const [, w] of L) s += w; let u = r() * s; for (const [v, w] of L) if ((u -= w) <= 0) return v; return L[0][0]; };
// rows, lens: [cells of 10 cm, weight]; split: share of places where two narrow pieces share a course; over: share that reaches into the next course; tones: [light, red, blue, weight] as factors
export function layout({ rows, lens, split = 0.1, over = 0.06, tones, spread = 0.05, sawn = 0.06, flake = 0.2, along = 0.7, seed = 5 }) {
  const N = CELLS, r = rng(seed), own = new Int32Array(N * N).fill(-1), L = [];
  const put = (x, y, w, h) => { const t = pick(r, tones.map((q) => [q, q[3]])), k = 1 + (r() + r() - 1) * spread, id = L.length, s = r() < sawn; L.push({ x, y, w, h, l: t[0] * k * (s ? 0.86 : 1), r: t[1] * (s ? 1.02 : 1), b: t[2] * (s ? 0.965 : 1), up: r() < (w >= h ? along : 1 - along) ? 0 : 1, sawn: s ? 1 : 0, rub: r(), flake: r() < flake ? 0.35 + 0.65 * r() : r() * 0.08, n: (r() * 4096) | 0 }); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) own[((y + j) % N) * N + ((x + i) % N)] = id; }, taken = (x, y) => own[(y % N) * N + (x % N)] >= 0;
  for (let y = 0; y < N;) {
    let h = pick(r, rows); if (N - y - h < 3) h = N - y; const h2 = Math.min(6, N - y - h);
    const from = (r() * N) | 0;   // each course begins somewhere else, or the plan's own edge would show as one long joint
    for (let x = from; x < from + N;) {
      if (taken(x, y)) { x++; continue; }
      let free = 0, deep = h; while (x + free < from + N && !taken(x + free, y)) free++;
      let w = Math.min(free, pick(r, lens)); if (free - w < 3) w = free > 14 ? free - 5 : free;
      if (h > 5 && r() < split) { const a = Math.round(h * (0.35 + 0.3 * r())); put(x, y, w, a); let q = 0; while (q < w) { let v = Math.min(w - q, pick(r, lens)); if (w - q - v < 3) v = w - q; put(x + q, y + a, v, h - a); q += v; } } else { if (h2 > 3 && r() < over) deep = h + (r() < 0.5 ? h2 : Math.max(3, h2 - 2)); let ok = true; for (let i = 0; i < w && ok; i++) for (let j = 0; j < deep; j++) if (taken(x + i, y + j)) { ok = false; break; } put(x, y, w, ok ? deep : h); }
      x += w;
    }
    // what an earlier course left over above this one stays filled: only free cells are laid (loop above), so go on under it
    y += h;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (own[y * N + x] < 0) { let w = 1, h = 1; while (x + w < N && own[y * N + x + w] < 0 && w < 9) w++; while (y + h < N && h < 7 && own[(y + h) * N + x] < 0) h++; for (let i = 1; i < w; i++) for (let j = 0; j < h; j++) if (own[(y + j) * N + x + i] >= 0) w = i; put(x, y, w, h); }
  // whole stretches laid of another load: greyer here, warmer there, more come apart yonder, but always slab by slab
  const sm = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); }, nz = [1, 2, 3].map((k) => noise2(seed * 7 + k, 12)), at = (k, q) => { const v = fbm(nz[k], ((q.x + q.w / 2) / N * 12) % 12, (q.y + q.h / 2) / N * 12, 4); return (v - 0.5) * 1.7 + 0.5; };
  for (const q of L) { const g = sm(0.3, 0.55, at(0, q) + (r() - 0.5) * 0.14), w = sm(0.52, 0.72, at(1, q) + (r() - 0.5) * 0.3), f = 0.75 * sm(0.62, 0.86, at(2, q) + (r() - 0.5) * 0.45), c = [[0.9, 1.035], [0.92, 1.025], [0.955, 1]].map(([a, b]) => a + (b - a) * g), l = q.l * c[1] * (1 - 0.01 * w); q.r *= c[0] / c[1] * (1 + 0.03 * w); q.b *= c[2] / c[1] * (1 - 0.04 * w); q.l = l; q.flake = Math.max(q.flake, f); }
  const t = new Uint32Array(N * N * 2), far = new Uint8Array(N * N * 4), by = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = L[own[i]], ox = (x - q.x + N) % N, oy = (y - q.y + N) % N;
    t[i * 2] = ox | (oy << 5) | (q.w << 10) | (q.h << 15) | (q.n << 20); t[i * 2 + 1] = by(q.l * q.r) | (by(q.l) << 8) | (by(q.l * q.b) << 16) | (q.up << 24) | (q.sawn << 25) | (Math.round(q.rub * 7) << 26) | (Math.round(q.flake * 7) << 29);
    far[i * 4] = by(q.l * q.r); far[i * 4 + 1] = by(q.l); far[i * 4 + 2] = by(q.l * q.b); far[i * 4 + 3] = 255; }
  const tab = new DataTexture(t, N, N, RGIntegerFormat, UnsignedIntType); tab.internalFormat = 'RG32UI'; tab.minFilter = tab.magFilter = NearestFilter; tab.wrapS = tab.wrapT = RepeatWrapping; tab.needsUpdate = true;
  const tone = new DataTexture(far, N, N, RGBAFormat, UnsignedByteType); tone.wrapS = tone.wrapT = RepeatWrapping; tone.magFilter = LinearFilter; tone.minFilter = LinearMipmapLinearFilter; tone.generateMipmaps = true; tone.anisotropy = 4; tone.needsUpdate = true;
  return { tab, tone, slabs: L };
}
